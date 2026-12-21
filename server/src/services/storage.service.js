import fs from "fs";
import path from "path";
import { S3Client, PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";

// Determine if valid cloud S3/R2 credentials are provided
const isCloudStorage = Boolean(
  process.env.S3_BUCKET &&
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY
);

let s3Client = null;
if (isCloudStorage) {
  s3Client = new S3Client({
    region: process.env.AWS_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined, // Supports Cloudflare R2 / MinIO / GCS
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

// Local Persistent Object Storage Directory (persisted, not temporary)
const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), "storage/objects");

// Ensure base storage directory exists
if (!fs.existsSync(LOCAL_STORAGE_ROOT)) {
  fs.mkdirSync(LOCAL_STORAGE_ROOT, { recursive: true });
}

export const storageService = {
  isCloud() {
    return isCloudStorage;
  },

  getStatus() {
    return {
      provider: isCloudStorage ? "cloud_s3_compatible" : "persistent_local_object_store",
      bucket: process.env.S3_BUCKET || null,
      region: process.env.AWS_REGION || (isCloudStorage ? "auto" : "local"),
      endpoint: process.env.S3_ENDPOINT || null,
      localStoragePath: LOCAL_STORAGE_ROOT,
      maxFileSizeBytes: 25 * 1024 * 1024, // 25MB images
      maxVideoSizeBytes: 500 * 1024 * 1024, // 500MB high-res hero videos
      allowedFormats: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
        "video/mp4",
        "video/webm",
        "video/ogg",
        "video/quicktime",
      ],
    };
  },

  /**
   * Resolve and strictly contain storage keys within LOCAL_STORAGE_ROOT (prevents path traversal)
   */
  _sanitizeAndContainKey(key) {
    const raw = String(key || "").replace(/\\/g, "/").replace(/^\/+/, "");
    const parts = raw.split("/").filter((seg) => seg && seg !== "." && seg !== "..");
    const sanitizedKey = parts.join("/");
    if (!sanitizedKey) {
      throw new Error("Invalid storage key.");
    }
    const targetFilePath = path.resolve(LOCAL_STORAGE_ROOT, sanitizedKey);
    if (!targetFilePath.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
      throw new Error("Path traversal detected in storage key.");
    }
    return { sanitizedKey, targetFilePath };
  },

  /**
   * Upload buffer to Object Storage (S3 / R2 or Local Persistent Store)
   */
  async uploadObject(key, buffer, contentType = "image/webp") {
    const { sanitizedKey, targetFilePath } = this._sanitizeAndContainKey(key);

    if (isCloudStorage && s3Client) {
      const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: sanitizedKey,
        Body: buffer,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      });

      await s3Client.send(command);

      const publicBase = process.env.S3_PUBLIC_BASE_URL
        ? process.env.S3_PUBLIC_BASE_URL.replace(/\/+$/, "")
        : `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com`;

      return `${publicBase}/${sanitizedKey}`;
    }

    // Local Persistent Object Storage Driver
    const targetDir = path.dirname(targetFilePath);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    await fs.promises.writeFile(targetFilePath, buffer);

    // Return URL served via static route
    return `/storage/objects/${sanitizedKey}`;
  },

  /**
   * Stream/copy a local file directly to Object Storage without loading hundreds of MB into RAM
   */
  async uploadFile(key, sourceFilePath, contentType = "video/mp4") {
    const { sanitizedKey, targetFilePath } = this._sanitizeAndContainKey(key);

    if (isCloudStorage && s3Client) {
      const stream = fs.createReadStream(sourceFilePath);
      const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: sanitizedKey,
        Body: stream,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      });

      await s3Client.send(command);

      const publicBase = process.env.S3_PUBLIC_BASE_URL
        ? process.env.S3_PUBLIC_BASE_URL.replace(/\/+$/, "")
        : `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com`;

      return `${publicBase}/${sanitizedKey}`;
    }

    const targetDir = path.dirname(targetFilePath);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    await fs.promises.copyFile(sourceFilePath, targetFilePath);
    return `/storage/objects/${sanitizedKey}`;
  },

  /**
   * Delete single object from storage
   */
  async deleteObject(key) {
    if (!key) return;
    let sanitizedKey;
    let targetFilePath;
    try {
      ({ sanitizedKey, targetFilePath } = this._sanitizeAndContainKey(key));
    } catch {
      return;
    }

    if (isCloudStorage && s3Client) {
      try {
        await s3Client.send(
          new DeleteObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: sanitizedKey,
          })
        );
      } catch (err) {
        console.warn(`[StorageService] Failed to delete remote object: ${sanitizedKey}`, err.message);
      }
      return;
    }

    // Local Persistent File Deletion
    if (fs.existsSync(targetFilePath)) {
      try {
        await fs.promises.unlink(targetFilePath);
      } catch (err) {
        console.warn(`[StorageService] Failed to delete local object: ${targetFilePath}`, err.message);
      }
    }
  },

  /**
   * Batch delete multiple objects (e.g. all responsive variants for an image)
   */
  async deleteObjects(keys) {
    if (!keys || !Array.isArray(keys) || keys.length === 0) return;

    if (isCloudStorage && s3Client) {
      try {
        await s3Client.send(
          new DeleteObjectsCommand({
            Bucket: process.env.S3_BUCKET,
            Delete: {
              Objects: keys.map((k) => ({ Key: k.replace(/\\/g, "/").replace(/^\/+/, "") })),
            },
          })
        );
      } catch (err) {
        console.warn("[StorageService] Failed to batch delete remote objects", err.message);
      }
      return;
    }

    // Local batch deletion
    await Promise.all(keys.map((k) => this.deleteObject(k)));
  },
};

