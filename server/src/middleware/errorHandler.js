import { ZodError } from "zod";
import multer from "multer";
import { sendError } from "../utils/response.js";

export function errorHandler(err, req, res, _next) {
  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    return sendError(res, "Validation failed", 422, formattedErrors);
  }

  // Handle Multer upload errors & file filter errors
  if (err instanceof multer.MulterError) {
    const code = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const msg =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file exceeds the allowed size limit (500MB for hero videos, 25MB for images)."
        : err.message || "File upload error.";
    return sendError(res, msg, code);
  }
  if (
    typeof err.message === "string" &&
    (err.message.startsWith("Invalid file type") ||
      err.message.startsWith("Unsupported image format") ||
      err.message.startsWith("Image resolution") ||
      err.message.startsWith("Corrupted or invalid"))
  ) {
    return sendError(res, err.message, 400);
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return sendError(res, "Malformed JSON payload.", 400);
  }

  // Handle Prisma unique constraint violations (P2002) - target can be array (PG) or string (MySQL)
  if (err.code === "P2002") {
    const rawTarget = err.meta?.target;
    const target = Array.isArray(rawTarget) ? rawTarget.join(", ") : String(rawTarget || "field");
    return sendError(res, `A record with this ${target} already exists.`, 409);
  }

  // Handle Prisma foreign key constraint violations (P2003)
  if (err.code === "P2003") {
    return sendError(res, "Operation violates a relational reference constraint.", 409);
  }

  // Handle Prisma record not found (P2025)
  if (err.code === "P2025") {
    return sendError(res, "The requested record was not found.", 404);
  }

  // Generic fallback
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  if (process.env.NODE_ENV === "development") {
    console.error("❌ API Error:", err);
  }

  return sendError(
    res,
    statusCode === 500 && process.env.NODE_ENV === "production"
      ? "An unexpected internal server error occurred."
      : message,
    statusCode
  );
}

export function notFoundHandler(req, res) {
  return sendError(res, `Endpoint not found: ${req.method} ${req.originalUrl}`, 404);
}

