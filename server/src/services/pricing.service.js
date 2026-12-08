import prisma from "../db/prisma.js";

function parseCsvSet(value) {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizePhoneTail(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[-\s+()]/g, "");
  return cleaned.startsWith("88") ? cleaned.slice(2) : cleaned;
}

/**
 * Determine whether a product currently carries a promotional discount.
 */
export function isProductPromotionalDiscounted(product) {
  if (!product) return false;
  const hasLowerSalePrice = Boolean(product.oldPrice && product.oldPrice > product.basePrice);
  const hasPromoType = Boolean(product.discountType && product.discountType !== "NO_DISCOUNT");
  return hasLowerSalePrice || hasPromoType;
}

/**
 * Determine whether a product item is eligible for an additional coupon discount.
 */
export function isProductCouponEligible(product, coupon) {
  if (!product) return true;
  if (coupon?.allowDiscountedProducts) {
    return product.isCouponEligible !== false;
  }
  if (product.isCouponEligible === false) return false;
  if (isProductPromotionalDiscounted(product)) return false;
  return true;
}

export const pricingService = {
  /**
   * Evaluate coupon applicability & compute server-authoritative discount amount.
   * Rejects coupon stacking on discounted/ineligible items unless permitted.
   */
  async evaluateCoupon({
    code,
    items = [],
    dbProducts = [],
    orderTotal = 0,
    customerPhone = null,
    customerId = null,
  }) {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) {
      return { valid: false, status: 400, message: "Coupon code is required." };
    }

    const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (!coupon || !coupon.isActive) {
      return { valid: false, status: 404, message: "Invalid or expired promotional coupon code." };
    }

    const now = new Date();
    if (now < new Date(coupon.startDate)) {
      return {
        valid: false,
        status: 400,
        message: `This coupon is not active yet. Begins on ${new Date(coupon.startDate).toLocaleDateString()}.`,
      };
    }

    if (now > new Date(coupon.endDate)) {
      return { valid: false, status: 400, message: "This promo coupon has expired." };
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return {
        valid: false,
        status: 400,
        message: "This promo code has reached its maximum global redemption limit.",
      };
    }

    const numericOrderTotal = Number(orderTotal || 0);
    if (numericOrderTotal < Number(coupon.minOrderValue || 0)) {
      return {
        valid: false,
        status: 400,
        message: `Minimum order amount / subtotal of ৳${Number(coupon.minOrderValue).toLocaleString()} required for this coupon.`,
      };
    }

    const formattedPhone = normalizePhoneTail(customerPhone);

    // Per-customer usage enforcement
    if (formattedPhone || customerId) {
      const orConds = [];
      if (formattedPhone) orConds.push({ customerPhone: formattedPhone });
      if (customerId) orConds.push({ customerId });

      const userUsagesCount = await prisma.couponUsage.count({
        where: {
          couponId: coupon.id,
          OR: orConds,
        },
      });

      if (userUsagesCount >= (coupon.perCustomerLimit || 1)) {
        return {
          valid: false,
          status: 400,
          message: `You have already redeemed this promo coupon (${coupon.perCustomerLimit} time limit per customer).`,
        };
      }

      if (coupon.firstOrderOnly) {
        const orderConds = [];
        if (formattedPhone) orderConds.push({ customerPhone: formattedPhone });
        if (customerId) orderConds.push({ customerId });
        const priorOrder = await prisma.order.findFirst({
          where: {
            OR: orderConds,
            orderStatus: { notIn: ["CANCELLED", "FAILED"] },
          },
        });
        if (priorOrder) {
          return {
            valid: false,
            status: 400,
            message: "This promotional coupon is exclusively valid for a customer's first order.",
          };
        }
      }
    }

    // Load matched DB products if caller only passed item identifiers
    let resolvedProducts = dbProducts;
    if ((!resolvedProducts || resolvedProducts.length === 0) && items.length > 0) {
      const ids = items.map((i) => String(i.productId));
      resolvedProducts = await prisma.product.findMany({
        where: {
          OR: [
            { id: { in: ids } },
            { sku: { in: ids } },
            { slug: { in: ids } },
            ...ids.map((id) => ({ sku: { endsWith: `-${id}` } })),
          ],
        },
        include: { variants: true },
      });
    }

    const allowedCats = parseCsvSet(coupon.applicableCategoryIds);
    const allowedProds = parseCsvSet(coupon.applicableProductIds);
    const excludedCats = parseCsvSet(coupon.excludedCategoryIds);
    const excludedProds = parseCsvSet(coupon.excludedProductIds);

    if (items.length === 0 && (allowedCats.length > 0 || allowedProds.length > 0)) {
      return {
        valid: false,
        status: 400,
        message: "Cart items are required to validate this promotional coupon.",
      };
    }

    // Build category ancestry lookup when category rules are active
    let catParentMap = null;
    if (allowedCats.length > 0 || excludedCats.length > 0) {
      const allCats = await prisma.category.findMany({
        select: { id: true, parentId: true },
      });
      catParentMap = new Map(allCats.map((c) => [c.id, c.parentId]));
    }
    const getCatAncestry = (cid) => {
      if (!cid) return [];
      const chain = [];
      let curr = cid;
      let guard = 0;
      while (curr && guard++ < 10) {
        chain.push(curr);
        curr = catParentMap?.get(curr) || null;
      }
      return chain;
    };

    let eligibleSubtotal = numericOrderTotal;

    if (items.length > 0) {
      const itemEvaluations = items.map((item) => {
        const prod = resolvedProducts.find(
          (p) =>
            p.id === String(item.productId) ||
            p.sku === String(item.productId) ||
            p.slug === String(item.productId) ||
            (p.sku && p.sku.endsWith(`-${item.productId}`))
        );

        if (!prod) {
          return {
            prod: null,
            lineTotal: 0,
            isExcluded: false,
            matchesCategoryScope: false,
            matchesProductScope: false,
            promoEligible: false,
            eligible: false,
          };
        }

        const catId = prod.categoryId || item.categoryId || null;
        const catChain = getCatAncestry(catId);
        const prodId = prod.id;
        const qty = Math.max(1, Number(item.quantity || 1));

        let unitPrice = Number(prod.basePrice);
        if (item.variantId && prod.variants) {
          const variant = prod.variants.find((v) => v.id === item.variantId);
          if (variant) unitPrice = Number(variant.finalPrice);
        }

        const lineTotal = unitPrice * qty;

        const isExcluded =
          excludedProds.includes(prodId) ||
          catChain.some((cid) => excludedCats.includes(cid));

        const matchesCategoryScope =
          allowedCats.length === 0 || catChain.some((cid) => allowedCats.includes(cid));

        const matchesProductScope =
          allowedProds.length === 0 || allowedProds.includes(prodId);

        const promoEligible = isProductCouponEligible(prod, coupon);

        return {
          prod,
          lineTotal,
          isExcluded,
          matchesCategoryScope,
          matchesProductScope,
          promoEligible,
          eligible: !isExcluded && matchesCategoryScope && matchesProductScope && promoEligible,
        };
      });

      const eligibleItems = itemEvaluations.filter((e) => e.eligible);
      const allDiscountedOrIneligible =
        itemEvaluations.length > 0 && itemEvaluations.every((e) => !e.promoEligible);

      if (allDiscountedOrIneligible) {
        return {
          valid: false,
          status: 400,
          message:
            "কুপন শুধুমাত্র ফিক্সড প্রাইসের (Regular Price) পণ্যে প্রযোজ্য। ডিসকাউন্ট থাকা পণ্যে কুপন ব্যবহার করা যাবে না।",
        };
      }

      if (eligibleItems.length === 0) {
        return {
          valid: false,
          status: 400,
          message: "This coupon is not valid for the selected products or categories in your cart.",
        };
      }

      eligibleSubtotal = eligibleItems.reduce((sum, e) => sum + e.lineTotal, 0);
    }

    let discount = 0;
    if (coupon.discountType === "PERCENT" || coupon.discountType === "PERCENTAGE") {
      discount = Math.round((eligibleSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    discount = Math.min(discount, eligibleSubtotal);
    const newTotal = Math.max(0, numericOrderTotal - discount);

    return {
      valid: true,
      coupon,
      eligibleSubtotal,
      discount,
      newTotal,
      normalizedPhone: formattedPhone,
    };
  },
};

export default pricingService;
