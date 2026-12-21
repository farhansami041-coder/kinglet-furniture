import { ROOM_PACKAGES } from "../data/kingletData";

export const DEFAULT_OFFERS_PAGE_CONFIG = {
  heroEnabled: true,
  heroBadge: "Seasonal Festival & Bridal Campaign 2026",
  heroTitle: "Kinglet Exclusive Furniture Packages & Deals",
  heroSubtitle:
    "Save up to ৳25,000 on handcrafted seasoned Mahogany & Oak suites, zero-interest 12-month EMI, and safe doorstep delivery across Dhaka.",
  heroBgStart: "#ec2226",
  heroBgEnd: "#b91c1c",
  heroBannerImage: "",

  showPackagesSection: true,
  sectionEyebrow: "Room Packages",
  sectionTitle: "Complete Home Bridal & Living Packages",
  sectionSubtitle:
    "Harmonious designer suites curated for modern apartments at bundled package discounts.",
  ctaButtonText: "Order Package Suite",

  showFlashSaleSection: true,
  flashSaleTitle: "Current Flash Sale Products (Limited Time)",

  seoTitle: "Furniture Packages & Special Deals in Bangladesh | Kinglet",
  seoDescription:
    "Save up to ৳25,000 on handcrafted seasoned Mahogany & Oak Veneer bedroom and living packages, zero-interest 12-month EMI, and safe doorstep delivery across Dhaka.",

  packages: ROOM_PACKAGES.map((pkg) => ({ ...pkg, isActive: true })),
};

/**
 * Parse raw JSON/object `offers_page_config` setting merged cleanly with defaults.
 * Preserves an explicit empty `packages: []` array when admin intentionally deletes all packages.
 */
export function parseOffersPageConfig(rawValue) {
  if (!rawValue) {
    return {
      ...DEFAULT_OFFERS_PAGE_CONFIG,
      packages: DEFAULT_OFFERS_PAGE_CONFIG.packages.map((p) => ({ ...p })),
    };
  }
  try {
    const parsed = typeof rawValue === "string" ? JSON.parse(rawValue) : rawValue;
    if (!parsed || typeof parsed !== "object") {
      return {
        ...DEFAULT_OFFERS_PAGE_CONFIG,
        packages: DEFAULT_OFFERS_PAGE_CONFIG.packages.map((p) => ({ ...p })),
      };
    }
    return {
      ...DEFAULT_OFFERS_PAGE_CONFIG,
      ...parsed,
      packages: Array.isArray(parsed.packages)
        ? parsed.packages.map((p, idx) => ({
            id: p.id || `pkg-${idx + 1}`,
            title: p.title || "Untitled Furniture Package",
            category: p.category || "Room Package",
            tag: p.tag || "",
            description: p.description || "",
            priceBDT: Number(p.priceBDT) || 0,
            oldPriceBDT: Number(p.oldPriceBDT) || 0,
            image: p.image || "/images/furniture-placeholder.svg",
            itemsIncluded: Array.isArray(p.itemsIncluded) ? p.itemsIncluded : [],
            isActive: p.isActive !== false,
          }))
        : DEFAULT_OFFERS_PAGE_CONFIG.packages.map((p) => ({ ...p })),
    };
  } catch {
    return {
      ...DEFAULT_OFFERS_PAGE_CONFIG,
      packages: DEFAULT_OFFERS_PAGE_CONFIG.packages.map((p) => ({ ...p })),
    };
  }
}
