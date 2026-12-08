/**
 * Custom Operational Error with explicit HTTP Status Code
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function createError(message, statusCode = 400) {
  return new AppError(message, statusCode);
}
