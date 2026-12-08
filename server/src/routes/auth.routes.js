import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../db/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { notificationService } from "../services/notification.service.js";

const router = express.Router();
const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === "production"
    ? (() => {
        throw new Error("FATAL: JWT_SECRET environment variable must be set in production.");
      })()
    : "kinglet_dev_jwt_secret_key_change_in_prod");
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const REFRESH_TOKEN_DAYS = Number(process.env.REFRESH_TOKEN_DAYS || 30);

function hashTokenValue(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function hashRefreshToken(token) {
  return hashTokenValue(token);
}

function issueAccessToken(user) {
  return jwt.sign(
    { userId: user.id, phone: user.phone, roles: user.roles.map((r) => r.role.name) },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function issueRefreshToken(userId, req) {
  const rawToken = crypto.randomBytes(48).toString("hex");
  const tokenHash = hashRefreshToken(rawToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress: req.ip || null,
      userAgent: req.headers["user-agent"] || null,
    },
  });

  return rawToken;
}

// Validation Schemas
const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    phone: z.string().min(8, "Valid phone number is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    email: z.string().email("Invalid email address").optional().or(z.literal("")).nullable(),
    address: z.string().optional().nullable(),
    division: z.string().optional().nullable(),
    district: z.string().optional().nullable(),
    thana: z.string().optional().nullable(),
  })
  .transform((v) => {
    let raw = (v.phone || "").replace(/[-\s+()]/g, "");
    if (raw.startsWith("880")) raw = "0" + raw.slice(3);
    else if (!raw.startsWith("0")) raw = "0" + raw;

    return {
      fullName: v.fullName.trim(),
      phone: raw,
      password: String(v.password).trim(),
      email: v.email && v.email.trim() ? v.email.trim() : null,
      address: v.address && v.address.trim() ? v.address.trim() : null,
      division: v.division && v.division.trim() ? v.division.trim() : "Dhaka",
      district: v.district && v.district.trim() ? v.district.trim() : "Dhaka City",
      thana: v.thana && v.thana.trim() ? v.thana.trim() : "Mirpur",
    };
  });

const loginSchema = z.object({
  phone: z.string().min(1, "Phone number is required"),
  password: z.string().min(1, "Password is required"),
});

/**
 * POST /api/v1/auth/register
 */
router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    if (!/^01[3-9]\d{8}$/.test(data.phone)) {
      return sendError(
        res,
        "Please enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX).",
        400
      );
    }

    // Check if a registered User account already exists with this phone or email
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: data.phone },
          { phone: "+88" + data.phone },
          { phone: "88" + data.phone },
          ...(data.email ? [{ email: data.email }] : []),
        ],
      },
    });

    if (existingUser) {
      return sendError(
        res,
        "An account with this phone number or email already exists. Please sign in below.",
        409
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    // Get or ensure customer role exists
    let customerRole = await prisma.role.findUnique({
      where: { name: "CUSTOMER" },
    });
    if (!customerRole) {
      customerRole = await prisma.role.create({
        data: {
          name: "CUSTOMER",
          description: "Standard registered furniture buyer",
        },
      });
    }

    // Check if an existing Customer record exists (from a previous guest order or inquiry)
    const existingCustomer = await prisma.customer.findUnique({
      where: { phone: data.phone },
    });

    // Create the User record
    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        passwordHash,
        roles: {
          create: {
            roleId: customerRole.id,
          },
        },
      },
      include: {
        roles: { include: { role: true } },
      },
    });

    // Link or create the Customer profile safely
    let customer = null;
    if (existingCustomer) {
      customer = await prisma.customer.update({
        where: { id: existingCustomer.id },
        data: {
          userId: user.id,
          fullName: data.fullName,
          email: data.email || existingCustomer.email || null,
        },
      });
    } else {
      customer = await prisma.customer.create({
        data: {
          userId: user.id,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
        },
      });
    }

    // If delivery address provided, record in address book
    if (data.address) {
      await prisma.customerAddress.create({
        data: {
          customerId: customer.id,
          recipientName: data.fullName,
          phone: data.phone,
          division: data.division,
          district: data.district,
          thana: data.thana,
          streetAddress: data.address,
          isDefault: true,
        },
      });
    }

    // Retroactively link any past orders placed with this phone number to the newly created customer profile
    await prisma.order.updateMany({
      where: {
        customerPhone: data.phone,
        customerId: null,
      },
      data: {
        customerId: customer.id,
      },
    });

    const token = issueAccessToken(user);
    const refreshToken = await issueRefreshToken(user.id, req);

    return sendSuccess(
      res,
      {
        token,
        refreshToken,
        user: {
          id: user.id,
          fullName: user.fullName,
          phone: user.phone,
          email: user.email,
          roles: user.roles.map((r) => r.role.name),
          role: user.roles[0]?.role.name || "CUSTOMER",
        },
      },
      "Account registered successfully! Welcome to Kinglet Furniture.",
      201
    );
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/login
 */
router.post("/login", async (req, res, next) => {
  try {
    const { phone, password } = loginSchema.parse(req.body);
    const cleanPhone = phone.trim().replace(/[-\s]/g, "");

    // Normalize phone variants for Bangladeshi numbers: 01XXXXXXXXX <-> +8801XXXXXXXXX
    const phoneVariants = [cleanPhone];
    if (cleanPhone.startsWith("+880")) {
      phoneVariants.push("0" + cleanPhone.slice(4));
      phoneVariants.push(cleanPhone.slice(3));
    } else if (cleanPhone.startsWith("880")) {
      phoneVariants.push("0" + cleanPhone.slice(3));
      phoneVariants.push("+" + cleanPhone);
    } else if (cleanPhone.startsWith("01")) {
      phoneVariants.push("+88" + cleanPhone);
      phoneVariants.push("88" + cleanPhone);
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...phoneVariants.map((p) => ({ phone: p })),
          { email: cleanPhone },
        ],
      },
      include: {
        roles: { include: { role: true } },
        customer: true,
      },
    });

    if (!user) {
      await prisma.loginHistory.create({
        data: {
          identifier: cleanPhone,
          success: false,
          failureReason: "User not found",
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        },
      }).catch(() => {});
      return sendError(res, "Invalid phone number or password.", 401);
    }

    if (!user.isActive) {
      await prisma.loginHistory.create({
        data: {
          userId: user.id,
          identifier: cleanPhone,
          success: false,
          failureReason: "Account deactivated",
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        },
      }).catch(() => {});
      return sendError(res, "Your account has been deactivated. Please contact support.", 403);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await prisma.loginHistory.create({
        data: {
          userId: user.id,
          identifier: cleanPhone,
          success: false,
          failureReason: "Invalid password",
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        },
      }).catch(() => {});
      return sendError(res, "Invalid phone number or password.", 401);
    }

    // Update last login and log audit entry
    await Promise.all([
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      prisma.loginHistory.create({
        data: {
          userId: user.id,
          identifier: cleanPhone,
          success: true,
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        },
      }),
    ]);

    const token = issueAccessToken(user);
    const refreshToken = await issueRefreshToken(user.id, req);

    return sendSuccess(
      res,
      {
        token,
        refreshToken,
        user: {
          id: user.id,
          fullName: user.fullName,
          phone: user.phone,
          email: user.email,
          roles: user.roles.map((r) => r.role.name),
          role: user.roles[0]?.role.name || "CUSTOMER",
        },
      },
      "Logged in successfully!"
    );
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/v1/auth/me
 */
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        roles: { include: { role: true } },
        customer: {
          include: {
            addresses: true,
          },
        },
      },
    });

    if (!user) {
      return sendError(res, "User not found.", 404);
    }

    return sendSuccess(res, {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      roles: user.roles.map((r) => r.role.name),
      role: user.roles[0]?.role.name || "CUSTOMER",
      customer: user.customer,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/v1/auth/profile
 */
router.put("/profile", requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      fullName: z.string().min(2, "Full name must be at least 2 characters").optional(),
      email: z.string().email("Invalid email address").optional().or(z.literal("")).nullable(),
    });
    const parsed = schema.parse(req.body || {});
    const cleanFullName = parsed.fullName ? parsed.fullName.trim() : undefined;
    const cleanEmail = parsed.email !== undefined ? (parsed.email && parsed.email.trim() ? parsed.email.trim() : null) : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: req.user.id },
        data: {
          fullName: cleanFullName,
          email: cleanEmail,
        },
        include: {
          roles: { include: { role: true } },
          customer: true,
        },
      });

      if (user.customer) {
        await tx.customer.update({
          where: { id: user.customer.id },
          data: {
            fullName: cleanFullName ?? user.customer.fullName,
            email: cleanEmail !== undefined ? cleanEmail : user.customer.email,
          },
        });
      }

      return user;
    });

    return sendSuccess(
      res,
      {
        id: updated.id,
        fullName: updated.fullName,
        phone: updated.phone,
        email: updated.email,
        roles: updated.roles.map((r) => r.role.name),
      },
      "Profile updated successfully!"
    );
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/addresses
 */
router.post("/addresses", requireAuth, async (req, res, next) => {
  try {
    const { recipientName, phone, division, district, thana, streetAddress, isDefault } = req.body;

    let customer = await prisma.customer.findUnique({
      where: { userId: req.user.id },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          userId: req.user.id,
          fullName: req.user.fullName,
          phone: req.user.phone,
        },
      });
    }

    if (isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.customerAddress.create({
      data: {
        customerId: customer.id,
        recipientName: recipientName || req.user.fullName,
        phone: phone || req.user.phone,
        division: division || "Dhaka",
        district: district || "Dhaka City",
        thana: thana || "Mirpur",
        streetAddress: streetAddress || "",
        isDefault: Boolean(isDefault),
      },
    });

    return sendSuccess(res, address, "Delivery address added!", 201);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/forgot-password
 * Initiates password reset by issuing secure token and dispatching notification
 */
router.post("/forgot-password", async (req, res, next) => {
  try {
    const schema = z.object({
      phone: z.string().optional(),
      phoneOrEmail: z.string().optional(),
    }).refine((d) => d.phone || d.phoneOrEmail, "Phone number or email is required");

    const parsed = schema.parse(req.body);
    const inputVal = (parsed.phone || parsed.phoneOrEmail).trim();
    const cleaned = inputVal.replace(/[-\s+]/g, "");
    const formatted = cleaned.startsWith("88") ? cleaned.slice(2) : cleaned;

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: formatted },
          { email: inputVal },
        ],
      },
    });

    if (!user) {
      // Uniform response to prevent account enumeration
      return sendSuccess(res, null, "If an account matches those details, password reset instructions have been dispatched.");
    }

    // Generate high-entropy cryptographic reset token & store SHA-256 hash
    const resetToken = crypto.randomBytes(6).toString("hex").toUpperCase();
    const resetTokenHash = hashTokenValue(resetToken);
    const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: resetTokenHash,
        resetTokenExpiresAt,
      },
    });

    await notificationService.notifyPasswordReset({ user, resetToken });

    const isDevOrTest = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
    return sendSuccess(
      res,
      isDevOrTest ? { phone: user.phone, resetToken } : null,
      "If an account matches those details, password reset instructions have been dispatched."
    );
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/reset-password
 * Completes password reset with token verification and bcrypt hashing
 */
router.post("/reset-password", async (req, res, next) => {
  try {
    const schema = z.object({
      phone: z.string().optional(),
      token: z.string().min(6, "Reset token is required"),
      newPassword: z.string().min(6, "New password must be at least 6 characters"),
    });

    const { phone, token, newPassword } = schema.parse(req.body);
    const tokenHash = hashTokenValue(token.trim());

    const whereClause = {
      resetToken: tokenHash,
      resetTokenExpiresAt: { gte: new Date() },
    };

    if (phone) {
      const cleaned = phone.replace(/[-\s+]/g, "");
      const formatted = cleaned.startsWith("88") ? cleaned.slice(2) : cleaned;
      whereClause.OR = [
        { phone: formatted },
        { email: phone.trim() },
      ];
    }

    const user = await prisma.user.findFirst({
      where: whereClause,
    });

    if (!user) {
      return sendError(res, "Invalid or expired password reset token.", 400);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetToken: null,
          resetTokenExpiresAt: null,
        },
      }),
      // Revoke all existing refresh sessions on password reset
      prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return sendSuccess(res, null, "Password reset successfully! You can now log in with your new password.");
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/refresh
 * Atomic Refresh Token Rotation with reuse-detection security
 */
router.post("/refresh", async (req, res, next) => {
  try {
    const schema = z.object({
      refreshToken: z.string().min(10, "Refresh token is required"),
    });
    const { refreshToken } = schema.parse(req.body);
    const tokenHash = hashRefreshToken(refreshToken);

    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: { roles: { include: { role: true } } },
        },
      },
    });

    if (!stored || !stored.user || !stored.user.isActive) {
      return sendError(res, "Invalid refresh token.", 401);
    }

    if (stored.revokedAt) {
      // Security: Refresh token reuse detected -> revoke all active sessions for this user
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return sendError(res, "Refresh token reuse detected. All sessions revoked.", 401);
    }

    if (new Date(stored.expiresAt) < new Date()) {
      return sendError(res, "Refresh token expired. Please sign in again.", 401);
    }

    const newRawRefresh = crypto.randomBytes(48).toString("hex");
    const newHash = hashRefreshToken(newRawRefresh);
    const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

    const rotated = await prisma.$transaction(async (tx) => {
      const claim = await tx.refreshToken.updateMany({
        where: { id: stored.id, revokedAt: null },
        data: { revokedAt: new Date(), replacedByToken: newHash },
      });
      if (claim.count === 0) {
        // Concurrent token reuse detected inside transaction -> revoke entire user session family
        await tx.refreshToken.updateMany({
          where: { userId: stored.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        return false;
      }
      await tx.refreshToken.create({
        data: {
          userId: stored.userId,
          tokenHash: newHash,
          expiresAt: newExpiresAt,
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        },
      });
      return true;
    });

    if (!rotated) {
      return sendError(res, "Refresh token reuse detected. All sessions revoked.", 401);
    }

    const newAccessToken = issueAccessToken(stored.user);

    return sendSuccess(res, {
      token: newAccessToken,
      refreshToken: newRawRefresh,
      user: {
        id: stored.user.id,
        fullName: stored.user.fullName,
        phone: stored.user.phone,
        email: stored.user.email,
        roles: stored.user.roles.map((r) => r.role.name),
      },
    }, "Token rotated successfully.");
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v1/auth/logout
 * Revoke active refresh token session cleanly
 */
router.post("/logout", async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken;
    if (refreshToken) {
      const tokenHash = hashRefreshToken(refreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return sendSuccess(res, null, "Logged out successfully.");
  } catch (err) {
    next(err);
  }
});

export default router;

