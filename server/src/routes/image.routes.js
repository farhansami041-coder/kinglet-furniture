import express from "express";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import prisma from "../db/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { storageService } from "../services/storage.service.js";
import { imageProcessor } from "../services/imageProcessor.service.js";
import { videoProcessor } from "../services/videoProcessor.service.js";
import { sendSuccess, sendError } from "../utils/response.js";
import cache from "../utils/cache.js";

const router = express.Router();
const requireImageAdmin = [requireAuth, requireRole(["SUPER_ADMIN", "ADMIN", "STORE_MANAGER"])];

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const VIDEO_MIME_MAP = {
  "video/mp4": { ext: "mp4", contentType: "video/mp4" },
  "video/webm": { ext: "webm", contentType: "video/webm" },
  "video/ogg": { ext: "ogg", contentType: "video/ogg" },
  "video/quicktime": { ext: "mov", contentType: "video/mp4" },
  "video/x-m4v": { ext: "m4v", contentType: "video/mp4" },
};

const VIDEO_EXT_MAP = {
  ".mp4": { ext: "mp4", contentType: "video/mp4" },
  ".webm": { ext: "webm", contentType: "video/webm" },
  ".ogg": { ext: "ogg", contentType: "video/ogg" },
  ".mov": { ext: "mov", contentType: "video/mp4" },
  ".m4v": { ext: "m4v", contentType: "video/mp4" },
};

const resolveBannerMediaSpec = (file) => {
  const mime = String(file?.mimetype || "").toLowerCase();
  const ext = path.extname(String(file?.originalname || "")).toLowerCase();

  if (IMAGE_MIME_TYPES.has(mime)) {
    return { kind: "image", contentType: mime };
  }
  if (VIDEO_MIME_MAP[mime]) {
    return { kind: "video", ...VIDEO_MIME_MAP[mime] };
  }
  if ((mime === "application/octet-stream" || !mime) && VIDEO_EXT_MAP[ext]) {
    return { kind: "video", ...VIDEO_EXT_MAP[ext] };
  }
  return null;
};

const validateVideoSignature = (headerBuf) => {
  if (!headerBuf || headerBuf.length < 12) {
    throw new Error("Corrupted or invalid video file received.");
  }
  // ISO Base Media (MP4 / MOV / M4V): ftyp / wide / free / mdat / moov at byte 4..8
  const boxType = headerBuf.subarray(4, 8).toString("ascii");
  const isMp4Family = ["ftyp", "wide", "free", "mdat", "moov"].includes(boxType);
  // WebM / Matroska EBML header: 1A 45 DF A3
  const isWebm =
    headerBuf[0] === 0x1a &&
    headerBuf[1] === 0x45 &&
    headerBuf[2] === 0xdf &&
    headerBuf[3] === 0xa3;
  // Ogg header: OggS
  const isOgg = headerBuf.subarray(0, 4).toString("ascii") === "OggS";

  if (!isMp4Family && !isWebm && !isOgg) {
    throw new Error(
      "Corrupted or invalid video file header. Please upload a valid MP4, WebM, MOV, or OGG video."
    );
  }
};

// Memory storage for product multi-image Sharp batching (15MB per image)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    if (IMAGE_MIME_TYPES.has(String(file.mimetype || "").toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type "${file.mimetype}". Allowed types: JPEG, PNG, WebP, AVIF.`));
    }
  },
});

// Disk temp storage for banner media (supports high-res videos up to 500MB + 25MB images)
const bannerMediaUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, os.tmpdir()),
    filename: (req, file, cb) => {
      const rand = crypto.randomBytes(8).toString("hex");
      const safeExt = path.extname(file.originalname || "").replace(/[^a-zA-Z0-9.]/g, "").slice(0, 10);
      cb(null, `kinglet-banner-${Date.now()}-${rand}${safeExt}`);
    },
  }),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit for high-bitrate / 4K-8K hero videos
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const spec = resolveBannerMediaSpec(file);
    if (spec) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Invalid file type "${file.mimetype}". Allowed types: MP4, WebM, MOV, OGG video or JPG, PNG, WebP, AVIF image.`
        )
      );
    }
  },
});

/**
 * GET /api/v1/admin/uploads/storage-status
 * Report whether uploads are running on Cloud S3/R2 or Local Persistent Storage
 */
router.get("/storage-status", ...requireImageAdmin, (req, res) => {
  return sendSuccess(res, storageService.getStatus());
});

/**
 * POST /api/v1/admin/uploads and /api/v1/admin/uploads/banner
 * Handles high-resolution image (up to 4K WebP) AND lossless high-res video (MP4/WebM/MOV/OGG up to 250MB) uploads
 */
const handleGeneralUpload = async (req, res, next) => {
  let tempFilePath = null;
  let processedVideoPath = null;
  try {
    let file = req.file;
    if (!file && req.files) {
      if (Array.isArray(req.files) && req.files.length > 0) {
        file = req.files[0];
      } else if (typeof req.files === "object") {
        const firstKey = Object.keys(req.files)[0];
        if (firstKey && req.files[firstKey].length > 0) {
          file = req.files[firstKey][0];
        }
      }
    }

    if (!file) {
      return sendError(res, "Please select an image or video file to upload.", 400);
    }

    tempFilePath = file.path || null;
    const spec = resolveBannerMediaSpec(file);
    if (!spec) {
      return sendError(
        res,
        "Unsupported media format. Please upload MP4/WebM/MOV/OGG video or JPG/PNG/WebP image.",
        400
      );
    }

    const rawFolder = req.body.folder || "banners";
    const folder = String(rawFolder).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "banners";

    if (spec.kind === "video") {
      // Read ONLY first 32 bytes for header check so 200-500MB files never consume excess RAM
      let headerBuf;
      if (tempFilePath) {
        const fh = await fs.promises.open(tempFilePath, "r");
        try {
          headerBuf = Buffer.alloc(32);
          await fh.read(headerBuf, 0, 32, 0);
        } finally {
          await fh.close();
        }
      } else {
        headerBuf = file.buffer.subarray(0, 32);
      }

      validateVideoSignature(headerBuf);

      // Ensure disk input path exists for FFmpeg conversion (H.264 yuv420p +faststart, auto-upscale <1080p)
      let sourcePathForFfmpeg = tempFilePath;
      if (!sourcePathForFfmpeg && file.buffer) {
        sourcePathForFfmpeg = path.join(os.tmpdir(), `kinglet-src-${Date.now()}.${spec.ext}`);
        tempFilePath = sourcePathForFfmpeg;
        await fs.promises.writeFile(sourcePathForFfmpeg, file.buffer);
      }

      const converted = await videoProcessor.processToHighResWebMp4(sourcePathForFfmpeg);
      processedVideoPath = converted.outputPath;

      const timestamp = Date.now();
      const randomHex = crypto.randomBytes(6).toString("hex");
      const baseName =
        String(file.originalname || "hero-video")
          .toLowerCase()
          .replace(/\.[^/.]+$/, "")
          .replace(/[^a-z0-9_-]+/g, "-")
          .slice(0, 36) || "hero-video";

      const storageKey = `${folder}/videos/${timestamp}-${randomHex}-${baseName}.mp4`;
      const videoUrl = await storageService.uploadFile(storageKey, processedVideoPath, "video/mp4");

      return sendSuccess(
        res,
        {
          url: videoUrl,
          originalUrl: videoUrl,
          mediaType: "video",
          mimeType: "video/mp4",
          storageKey,
          width: converted.width,
          height: converted.height,
          originalWidth: converted.originalWidth,
          originalHeight: converted.originalHeight,
          upscaled: converted.upscaled,
          fileName: `${baseName}.mp4`,
          fileSize: converted.fileSize,
        },
        `Video converted to crisp ${converted.width}x${converted.height} web H.264 (+faststart)!`,
        201
      );
    }

    if (file.size > 25 * 1024 * 1024) {
      return sendError(res, "Image file size cannot exceed 25MB.", 413);
    }

    const fileBuffer = tempFilePath ? await fs.promises.readFile(tempFilePath) : file.buffer;

    const altText = req.body.altText || req.body.title || "Homepage Hero Banner";
    const processed = await imageProcessor.processAndUpload({
      buffer: fileBuffer,
      productId: folder,
      originalName: file.originalname,
      altText,
    });

    const primaryBannerUrl =
      folder.toLowerCase().includes("banner")
        ? processed.originalUrl || processed.largeUrl || processed.url
        : processed.largeUrl || processed.originalUrl || processed.url;

    return sendSuccess(
      res,
      {
        url: primaryBannerUrl,
        originalUrl: processed.originalUrl,
        largeUrl: processed.largeUrl,
        mediumUrl: processed.mediumUrl,
        smallUrl: processed.smallUrl,
        thumbnailUrl: processed.thumbnailUrl,
        mediaType: "image",
        mimeType: "image/webp",
        storageKey: processed.storageKey,
        width: processed.width,
        height: processed.height,
        fileName: file.originalname,
        fileSize: file.size,
      },
      "High-resolution image uploaded and optimized successfully!",
      201
    );
  } catch (err) {
    next(err);
  } finally {
    if (tempFilePath) {
      fs.promises.unlink(tempFilePath).catch(() => {});
    }
    if (processedVideoPath) {
      fs.promises.unlink(processedVideoPath).catch(() => {});
    }
  }
};

router.post("/banner", ...requireImageAdmin, bannerMediaUpload.any(), handleGeneralUpload);
router.post("/", ...requireImageAdmin, bannerMediaUpload.any(), handleGeneralUpload);

/**
 * POST /api/v1/admin/uploads/product-images
 * Upload, validate magic bytes, generate 4 responsive WebP variants, and persist
 */
router.post("/product-images", ...requireImageAdmin, upload.array("images", 10), async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) {
      return sendError(res, "Please select at least one image file to upload.", 400);
    }

    const { productId, altText } = req.body;

    let targetProduct = null;
    let existingImagesCount = 0;

    if (productId && productId !== "draft") {
      targetProduct = await prisma.product.findUnique({
        where: { id: productId },
        include: { images: true },
      });
      if (!targetProduct) {
        return sendError(res, `Product with ID ${productId} not found.`, 404);
      }
      existingImagesCount = targetProduct.images.length;
    }

    const results = [];

    // Process each image sequentially to maintain exact order
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate & Process Sharp Responsive Pipeline
      const processed = await imageProcessor.processAndUpload({
        buffer: file.buffer,
        productId: productId || "draft",
        originalName: file.originalname,
        altText: altText || `${targetProduct ? targetProduct.name : "Kinglet Furniture"} - View ${existingImagesCount + i + 1}`,
      });

      // If tied to an existing product in DB, persist record
      if (targetProduct) {
        const hasHero = targetProduct.images.some((img) => img.isHero);
        const shouldBeHero = !hasHero && i === 0;

        const dbImage = await prisma.productImage.create({
          data: {
            productId: targetProduct.id,
            url: processed.url,
            thumbnailUrl: processed.thumbnailUrl,
            smallUrl: processed.smallUrl,
            mediumUrl: processed.mediumUrl,
            largeUrl: processed.largeUrl,
            storageKey: processed.storageKey,
            width: processed.width,
            height: processed.height,
            fileSize: processed.fileSize,
            mimeType: processed.mimeType,
            altText: processed.altText,
            displayOrder: existingImagesCount + i,
            isHero: shouldBeHero,
          },
        });

        results.push(dbImage);
      } else {
        // Returned for draft product form (client will attach upon product creation)
        results.push({
          ...processed,
          displayOrder: i,
          isHero: i === 0,
        });
      }
    }

    // Audit log & cache invalidation if attached to a product
    if (targetProduct) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: "PRODUCT_IMAGES_UPLOADED",
          module: "products",
          targetId: targetProduct.id,
          diffJson: JSON.stringify({ uploadedCount: results.length }),
        },
      });
      cache.invalidatePrefix("products");
    }

    return sendSuccess(
      res,
      results,
      `Successfully processed and stored ${results.length} image(s) with high-fidelity WebP variants.`,
      201
    );
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/v1/admin/products/:productId/images/reorder
 * Reorder gallery images & sync primary hero image (index 0)
 */
router.put("/products/:productId/images/reorder", ...requireImageAdmin, async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { imageIds } = req.body; // Array of image IDs in desired order

    if (!imageIds || !Array.isArray(imageIds)) {
      return sendError(res, "Array of image IDs is required.", 400);
    }

    await prisma.$transaction([
      prisma.productImage.updateMany({ where: { productId }, data: { isHero: false } }),
      ...imageIds.map((id, index) =>
        prisma.productImage.update({
          where: { id, productId },
          data: { displayOrder: index, isHero: index === 0 },
        })
      ),
    ]);

    cache.invalidatePrefix("products");
    return sendSuccess(res, null, "Image gallery reordered successfully!");
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/v1/admin/products/:productId/images/:imageId/set-hero
 * Designate primary hero image & promote to displayOrder 0
 */
router.put("/products/:productId/images/:imageId/set-hero", ...requireImageAdmin, async (req, res, next) => {
  try {
    const { productId, imageId } = req.params;

    const allImages = await prisma.productImage.findMany({
      where: { productId },
      orderBy: { displayOrder: "asc" },
    });
    const reordered = [
      ...allImages.filter((img) => img.id === imageId),
      ...allImages.filter((img) => img.id !== imageId),
    ];

    await prisma.$transaction(
      reordered.map((img, idx) =>
        prisma.productImage.update({
          where: { id: img.id, productId },
          data: { isHero: img.id === imageId, displayOrder: idx },
        })
      )
    );

    cache.invalidatePrefix("products");
    return sendSuccess(res, null, "Primary hero image updated successfully!");
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/v1/admin/products/:productId/images/:imageId
 * Update alt text or display properties
 */
router.put("/products/:productId/images/:imageId", ...requireImageAdmin, async (req, res, next) => {
  try {
    const { productId, imageId } = req.params;
    const { altText, displayOrder } = req.body;

    const updated = await prisma.productImage.update({
      where: { id: imageId, productId },
      data: {
        altText: altText !== undefined ? altText : undefined,
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : undefined,
      },
    });

    cache.invalidatePrefix("products");
    return sendSuccess(res, updated, "Image metadata updated successfully!");
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/v1/admin/products/:productId/images/:imageId
 * Safe deletion: Deletes database record AND purges all 5 storage objects
 */
router.delete("/products/:productId/images/:imageId", ...requireImageAdmin, async (req, res, next) => {
  try {
    const { productId, imageId } = req.params;

    const image = await prisma.productImage.findUnique({
      where: { id: imageId, productId },
    });

    if (!image) {
      return sendError(res, "Image not found.", 404);
    }

    // 1. Purge all responsive variants from storage to prevent orphaned objects
    if (image.storageKey) {
      await imageProcessor.deleteImageVariants(image.storageKey);
    }

    // 2. Delete database record
    await prisma.productImage.delete({
      where: { id: imageId },
    });

    // 3. If deleted image was hero, promote remaining image
    if (image.isHero) {
      const remaining = await prisma.productImage.findFirst({
        where: { productId },
        orderBy: { displayOrder: "asc" },
      });
      if (remaining) {
        await prisma.productImage.update({
          where: { id: remaining.id },
          data: { isHero: true, displayOrder: 0 },
        });
      }
    }

    cache.invalidatePrefix("products");
    return sendSuccess(res, null, "Image and all responsive storage variants safely deleted.");
  } catch (err) {
    next(err);
  }
});

export default router;

