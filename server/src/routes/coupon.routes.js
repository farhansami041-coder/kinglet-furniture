import express from "express";
import { z } from "zod";
import prisma from "../db/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { pricingService } from "../services/pricing.service.js";

const router = express.Router();

/**
 * POST /api/v1/coupons/validate
 * Public / Checkout endpoint: Server-side validation with abuse prevention & discount rules
 */
router.post("/validate", async (req, res, next) => {
  try {
    const schema = z.object({
      code: z.string().min(1, "Coupon code is required"),
      orderTotal: z.number().optional(),
      orderSubtotal: z.number().optional(),
      customerPhone: z.string().optional().nullable(),
      items: z.array(z.object({
        productId: z.string(),
        variantId: z.string().optional().nullable(),
        categoryId: z.string().optional().nullable(),
        quantity: z.number().optional(),
        unitPrice: z.number().optional(),
      })).optional(),
    }).transform((v) => ({
      ...v,
      orderTotal: Number(v.orderTotal ?? v.orderSubtotal ?? 0),
    }));

    const { code, orderTotal, customerPhone, items = [] } = schema.parse(req.body);

    const evaluation = await pricingService.evaluateCoupon({
      code,
      items,
      orderTotal,
      customerPhone,
    });

    if (!evaluation.valid) {
      return sendError(res, evaluation.message, evaluation.status || 400);
    }

    const { coupon, discount, newTotal } = evaluation;

    return sendSuccess(res, {
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: discount,
      discountAmountBDT: discount,
      newTotal,
      message: `Coupon "${coupon.code}" applied! You saved ৳${discount.toLocaleString()}`,
    });
  } catch (err) {
    next(err);
  }
});

// -------------------------------------------------------------
// ADMIN COUPON MANAGEMENT (PROTECTED RBAC)
// -------------------------------------------------------------

/**
 * GET /api/v1/admin/coupons
 */
router.get(
  "/admin/coupons",
  requireAuth,
  requireRole(["SUPER_ADMIN", "ADMIN", "STORE_MANAGER"]),
  async (req, res, next) => {
    try {
      const coupons = await prisma.coupon.findMany({
        include: {
          _count: { select: { usages: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      return sendSuccess(res, coupons);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/v1/admin/coupons
 */
router.post(
  "/admin/coupons",
  requireAuth,
  requireRole(["SUPER_ADMIN", "ADMIN"]),
  async (req, res, next) => {
    try {
      const schema = z.object({
        code: z.string().min(2, "Coupon code is required").transform((c) => c.toUpperCase()),
        discountType: z.enum(["PERCENT", "PERCENTAGE", "FLAT_BDT", "FIXED"]).transform((t) => (t === "PERCENTAGE" ? "PERCENT" : t === "FIXED" ? "FLAT_BDT" : t)),
        discountValue: z.number().positive("Discount value must be positive"),
        minOrderValue: z.number().optional(),
        minOrderAmountBDT: z.number().optional(),
        maxDiscount: z.number().optional().nullable(),
        maxDiscountBDT: z.number().optional().nullable(),
        startDate: z.string().or(z.date()),
        endDate: z.string().or(z.date()),
        usageLimit: z.number().int().min(1).default(100),
        perCustomerLimit: z.number().int().min(1).default(1),
        applicableCategoryIds: z.string().optional().nullable(),
        applicableProductIds: z.string().optional().nullable(),
        excludedCategoryIds: z.string().optional().nullable(),
        excludedProductIds: z.string().optional().nullable(),
        firstOrderOnly: z.boolean().default(false),
        allowDiscountedProducts: z.boolean().default(false),
        isActive: z.boolean().default(true),
      }).transform((val) => ({
        code: val.code,
        discountType: val.discountType,
        discountValue: val.discountValue,
        minOrderValue: val.minOrderValue ?? val.minOrderAmountBDT ?? 0,
        maxDiscount: val.maxDiscount ?? val.maxDiscountBDT ?? null,
        startDate: val.startDate,
        endDate: val.endDate,
        usageLimit: val.usageLimit,
        perCustomerLimit: val.perCustomerLimit,
        applicableCategoryIds: val.applicableCategoryIds,
        applicableProductIds: val.applicableProductIds,
        excludedCategoryIds: val.excludedCategoryIds,
        excludedProductIds: val.excludedProductIds,
        firstOrderOnly: val.firstOrderOnly,
        allowDiscountedProducts: val.allowDiscountedProducts,
        isActive: val.isActive,
      }));

      const data = schema.parse(req.body);

      const existing = await prisma.coupon.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        return sendError(res, `Coupon code "${data.code}" already exists.`, 409);
      }

      const created = await prisma.coupon.create({
        data: {
          ...data,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
        },
      });

      return sendSuccess(res, created, "Coupon created successfully!", 201);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PUT /api/v1/admin/coupons/:id
 */
router.put(
  "/admin/coupons/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "ADMIN"]),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const schema = z.object({
        code: z.string().min(2).optional().transform((c) => (c ? c.toUpperCase() : undefined)),
        discountType: z
          .enum(["PERCENT", "PERCENTAGE", "FLAT_BDT", "FIXED"])
          .optional()
          .transform((t) => (t === "PERCENTAGE" ? "PERCENT" : t === "FIXED" ? "FLAT_BDT" : t)),
        discountValue: z.number().positive().optional(),
        minOrderValue: z.number().min(0).optional(),
        minOrderAmountBDT: z.number().min(0).optional(),
        maxDiscount: z.number().optional().nullable(),
        maxDiscountBDT: z.number().optional().nullable(),
        startDate: z.string().or(z.date()).optional(),
        endDate: z.string().or(z.date()).optional(),
        usageLimit: z.number().int().min(1).optional(),
        perCustomerLimit: z.number().int().min(1).optional(),
        applicableCategoryIds: z.string().optional().nullable(),
        applicableProductIds: z.string().optional().nullable(),
        excludedCategoryIds: z.string().optional().nullable(),
        excludedProductIds: z.string().optional().nullable(),
        firstOrderOnly: z.boolean().optional(),
        allowDiscountedProducts: z.boolean().optional(),
        isActive: z.boolean().optional(),
      });

      const parsed = schema.parse(req.body);
      const { minOrderAmountBDT, maxDiscountBDT, ...rest } = parsed;
      const updateData = {
        ...rest,
        ...(minOrderAmountBDT !== undefined && rest.minOrderValue === undefined
          ? { minOrderValue: minOrderAmountBDT }
          : {}),
        ...(maxDiscountBDT !== undefined && rest.maxDiscount === undefined
          ? { maxDiscount: maxDiscountBDT }
          : {}),
        startDate: rest.startDate ? new Date(rest.startDate) : undefined,
        endDate: rest.endDate ? new Date(rest.endDate) : undefined,
      };

      const updated = await prisma.coupon.update({
        where: { id },
        data: updateData,
      });

      return sendSuccess(res, updated, "Coupon updated successfully!");
    } catch (err) {
      next(err);
    }
  }
);

/**
 * DELETE /api/v1/admin/coupons/:id
 */
router.delete(
  "/admin/coupons/:id",
  requireAuth,
  requireRole(["SUPER_ADMIN", "ADMIN"]),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      await prisma.coupon.delete({ where: { id } });
      return sendSuccess(res, null, "Coupon deleted successfully");
    } catch (err) {
      next(err);
    }
  }
);

export default router;
