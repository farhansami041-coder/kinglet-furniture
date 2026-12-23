import rateLimit from "express-rate-limit";

// Only bypass rate limiters under dedicated automated test NODE_ENV
const isTestOrBypass = () => process.env.NODE_ENV === "test";

/**
 * 1. General API Rate Limiter
 * 1000 requests per 15 minutes per IP
 */
export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again after 15 minutes.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 2. Sensitive Authentication Rate Limiter
 * Guards login, registration, and password reset endpoints against brute-force attacks
 * 40 attempts per 15 minutes per IP
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again in 15 minutes.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 3. Checkout & Payment Rate Limiter
 * Guards order creation and payment initiation against automated abuse and race conditions
 * 40 requests per 15 minutes per IP
 */
export const checkoutRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Checkout rate limit exceeded. Please wait a moment before trying again.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 4. Customer Support & Tickets Rate Limiter
 * Guards contact forms and ticket submission against spam bot abuse
 * 30 requests per 15 minutes per IP
 */
export const supportRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Support submission rate limit reached. Please call our hotline directly if urgent.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 5. Product Reviews Rate Limiter
 * 30 submissions per 15 minutes per IP
 */
export const reviewRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Too many review submissions from this network. Please try again later.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 6. Strict Sensitive Auth Action Limiter (Login, OTP, Forgot/Reset Password)
 * 12 attempts per 15 minutes per IP
 */
export const strictAuthActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Too many authentication attempts. Please wait 15 minutes before trying again.",
    timestamp: new Date().toISOString(),
  },
});

/**
 * 7. Order Lookup & Payment Status Anti-Enumeration Limiter
 * 30 lookups per 15 minutes per IP
 */
export const orderLookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestOrBypass,
  message: {
    success: false,
    message: "Too many order lookup requests. Please wait a few minutes before retrying.",
    timestamp: new Date().toISOString(),
  },
});

