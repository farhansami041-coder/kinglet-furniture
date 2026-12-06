import fs from "fs";
import path from "path";

const LOG_DIR = path.resolve(process.cwd(), "logs");

function ensureLogDir() {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
  } catch {
    // Non-fatal in read-only environments
  }
}

function writeLogEntry(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(Object.keys(meta).length > 0 ? { meta } : {}),
  };

  const line = JSON.stringify(entry) + "\n";
  ensureLogDir();

  try {
    fs.appendFileSync(path.join(LOG_DIR, "combined.log"), line);
    if (level === "ERROR" || level === "WARN") {
      fs.appendFileSync(path.join(LOG_DIR, "error.log"), line);
    }
  } catch {
    // Fallback gracefully if log directory is unwritable
  }

  return entry;
}

export const logger = {
  info(message, meta = {}) {
    const entry = writeLogEntry("INFO", message, meta);
    if (process.env.NODE_ENV !== "test") {
      console.log(`[INFO] ${entry.timestamp} - ${message}`, Object.keys(meta).length ? meta : "");
    }
  },
  warn(message, meta = {}) {
    const entry = writeLogEntry("WARN", message, meta);
    console.warn(`[WARN] ${entry.timestamp} - ${message}`, Object.keys(meta).length ? meta : "");
  },
  error(message, meta = {}) {
    const entry = writeLogEntry("ERROR", message, meta);
    console.error(`[ERROR] ${entry.timestamp} - ${message}`, Object.keys(meta).length ? meta : "");
  },
  audit(action, actorId, meta = {}) {
    writeLogEntry("AUDIT", action, { actorId, ...meta });
  },
};

export default logger;
