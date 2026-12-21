import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import ffmpegPath from "ffmpeg-static";

const FFMPEG_BIN = ffmpegPath || "ffmpeg";

function runFfmpeg(args, timeoutMs = 15 * 60 * 1000) {
  return new Promise((resolve, reject) => {
    const proc = spawn(FFMPEG_BIN, args, { windowsHide: true });
    let stderr = "";
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("Video conversion timed out while processing large file."));
    }, timeoutMs);

    proc.stderr.on("data", (chunk) => {
      // Keep bounded stderr tail for diagnostics/probing
      stderr = (stderr + chunk.toString()).slice(-16384);
    });

    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    proc.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stderr });
    });
  });
}

function parseProbeStderr(stderr) {
  const videoStreamMatch = stderr.match(/Stream\s+#0:\d+[^\n]*Video:\s*([^\r\n]+)/i);
  const audioStreamMatch = stderr.match(/Stream\s+#0:\d+[^\n]*Audio:/i);
  const dimMatch = videoStreamMatch?.[1]?.match(/,\s*(\d{2,5})x(\d{2,5})(?:[\s,[]|$)/);
  const codecMatch = videoStreamMatch?.[1]?.match(/^([a-zA-Z0-9_-]+)/);
  const fpsMatch = videoStreamMatch?.[1]?.match(/([\d.]+)\s*fps/i);

  const width = dimMatch ? Number(dimMatch[1]) : 0;
  const height = dimMatch ? Number(dimMatch[2]) : 0;
  const codec = codecMatch ? codecMatch[1].toLowerCase() : "unknown";
  const fps = fpsMatch ? Number(fpsMatch[1]) : 30;
  const hasAudio = Boolean(audioStreamMatch);

  return { width, height, codec, fps, hasAudio };
}

export const videoProcessor = {
  /**
   * Probe video metadata (dimensions, codec, fps, audio) using bundled ffmpeg
   */
  async probeVideo(inputPath) {
    const { stderr } = await runFfmpeg(["-hide_banner", "-i", inputPath], 30000);
    const meta = parseProbeStderr(stderr);
    if (!meta.width || !meta.height) {
      throw new Error("Could not read valid video stream dimensions. Ensure the file is a valid video.");
    }
    return meta;
  },

  /**
   * Convert any uploaded video (including 8K/4K HEVC/MOV or low-res 720p AI clips)
   * into an ultra-sharp, browser-universal H.264 MP4 (yuv420p, +faststart).
   * - Low-res sources (<1920px wide) are Lanczos-upscaled to crisp 1080p Full-HD with deblock/sharpen filters.
   * - High-res 4K/8K sources are normalized to crisp QHD (max 2560px wide) / 1080p H.264 so Chrome/Edge/Safari
   *   never display a black screen from unsupported HEVC (hvc1) profiles or trailing moov atoms.
   */
  async processToHighResWebMp4(inputPath) {
    const meta = await this.probeVideo(inputPath);
    const outPath = path.join(
      os.tmpdir(),
      `kinglet-web-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.mp4`
    );

    const isLowRes = meta.width < 1920;
    const isOversized = meta.width > 2560;

    // Build high-precision scaling + detail filter chain
    const filters = [];
    if (isLowRes) {
      // Upscale 480p/720p video to 1920px Full-HD width cleanly, smooth macroblocks, and crisp edges
      filters.push("hqdn3d=1.2:1.2:4:4");
      filters.push("scale=1920:-2:flags=lanczos");
      filters.push("unsharp=5:5:0.75:5:5:0.25");
    } else if (isOversized) {
      // Downscale 4K/8K cleanly via Lanczos to crisp 2K QHD (2560w) for universal hardware decode
      filters.push("scale=2560:-2:flags=lanczos");
    } else {
      // Ensure even dimensions for yuv420p H.264
      filters.push("scale=trunc(iw/2)*2:trunc(ih/2)*2");
    }
    filters.push("format=yuv420p");

    const targetFps = meta.fps > 60 ? 60 : 0;
    const args = [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      inputPath,
      "-map",
      "0:v:0",
      ...(meta.hasAudio ? ["-map", "0:a:0?"] : ["-an"]),
      "-vf",
      filters.join(","),
      ...(targetFps ? ["-r", String(targetFps)] : []),
      "-c:v",
      "libx264",
      "-preset",
      isOversized ? "veryfast" : "medium",
      "-crf",
      isLowRes ? "15" : "17",
      "-profile:v",
      "high",
      "-level:v",
      isOversized ? "5.1" : "4.2",
      "-pix_fmt",
      "yuv420p",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-colorspace",
      "bt709",
      ...(meta.hasAudio ? ["-c:a", "aac", "-b:a", "192k", "-ac", "2"] : []),
      "-movflags",
      "+faststart",
      outPath,
    ];

    const { code, stderr } = await runFfmpeg(args);
    if (code !== 0 || !fs.existsSync(outPath)) {
      fs.promises.unlink(outPath).catch(() => {});
      throw new Error(`Video conversion failed: ${stderr || `exit code ${code}`}`);
    }

    const outMeta = await this.probeVideo(outPath).catch(() => ({
      width: isLowRes ? 1920 : isOversized ? 2560 : meta.width,
      height: meta.height,
      codec: "h264",
    }));
    const stat = await fs.promises.stat(outPath);

    return {
      outputPath: outPath,
      fileSize: stat.size,
      width: outMeta.width,
      height: outMeta.height,
      originalWidth: meta.width,
      originalHeight: meta.height,
      originalCodec: meta.codec,
      upscaled: isLowRes,
    };
  },
};
