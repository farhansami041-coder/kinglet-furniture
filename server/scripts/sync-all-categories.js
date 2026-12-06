/**
 * Sync Full 3-Level Category Hierarchy (Parent -> Subcategory -> Child Category)
 * Reads NAV_CATEGORIES from src/data/kingletData.js as the single source of truth,
 * preserves all existing product links, cleans up misplaced legacy records, and upserts
 * every parent, subcategory, and child category into MySQL via Prisma.
 */

import prisma from "../src/db/prisma.js";
import cache from "../src/utils/cache.js";
import { NAV_CATEGORIES } from "../../src/data/kingletData.js";

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Preserve existing child slugs that hold products when syncing canonical NAV_CATEGORIES names
const LEGACY_CHILD_SLUG_MAP = {
  "bed-room|bedside-table|2-drawer": "2-drawer-bedside",
  "living-room|center-table|glass-top": "glass-top",
  "living-room|shoe-rack|wooden-shoe-rack": "shoe-storage-rack",
  "living-room|dolona-cradle|wooden-dolona": "solid-wood-dolona",
  "dining|dining-table-set|marble-top-dining": "marble-top-dining",
  "dining|dining-table-set|round-shaped-dining": "round-dining-table",
  "dining|showcase|crockery-cabinet": "crockery-showcase",
};

const LEGACY_SUB_SLUG_MAP = {
  "living-room|dolona-cradle": "cradle-dolona",
  "living-room|corner": "corner-table",
};

async function getUniqueSlug(preferredSlug, ignoreCategoryId = null) {
  let candidate = preferredSlug || `cat-${Date.now()}`;
  let suffix = 1;
  while (true) {
    const existing = await prisma.category.findUnique({ where: { slug: candidate } });
    if (!existing || (ignoreCategoryId && existing.id === ignoreCategoryId)) {
      return candidate;
    }
    suffix += 1;
    candidate = `${preferredSlug}-${suffix}`;
  }
}

async function runSync() {
  console.log("🚀 Starting Full 3-Level Category Hierarchy Sync from NAV_CATEGORIES...\n");

  // Step 1: Pre-migration fixes for legacy misplaced/renamed categories with products
  // 1a. Temporarily free slug "divan" if occupied by legacy childcat-divan under Sofa Set
  const legacyChildDivan = await prisma.category.findUnique({ where: { id: "childcat-divan" } });
  if (legacyChildDivan && legacyChildDivan.slug === "divan") {
    await prisma.category.update({
      where: { id: "childcat-divan" },
      data: { slug: "divan-legacy-temp", displayOrder: 99 },
    });
  }

  // 1b. Migrate legacy subcat slugs ("cradle-dolona" -> "dolona-cradle", "corner-table" -> "corner")
  for (const [key, oldSlug] of Object.entries(LEGACY_SUB_SLUG_MAP)) {
    const [, newSlug] = key.split("|");
    const legacySub = await prisma.category.findUnique({ where: { slug: oldSlug } });
    const conflict = await prisma.category.findUnique({ where: { slug: newSlug } });
    if (legacySub && !conflict) {
      await prisma.category.update({
        where: { id: legacySub.id },
        data: { slug: newSlug },
      });
    }
  }

  let totalRoots = 0;
  let totalSubs = 0;
  let totalChildren = 0;

  // Step 2: Upsert all Level 1 (Root), Level 2 (Subcategory), Level 3 (Child Category)
  for (let rIdx = 0; rIdx < NAV_CATEGORIES.length; rIdx++) {
    const rootDef = NAV_CATEGORIES[rIdx];
    const rootOrder = rIdx + 1;

    let root = await prisma.category.findUnique({ where: { slug: rootDef.slug } });
    if (root) {
      root = await prisma.category.update({
        where: { id: root.id },
        data: {
          name: rootDef.name,
          description: rootDef.description || root.description,
          parentId: null,
          displayOrder: rootOrder,
          isActive: true,
        },
      });
    } else {
      root = await prisma.category.create({
        data: {
          id: `cat-${rootDef.id}`,
          name: rootDef.name,
          slug: rootDef.slug,
          description: rootDef.description || null,
          parentId: null,
          displayOrder: rootOrder,
          isActive: true,
        },
      });
    }
    totalRoots += 1;

    const subs = rootDef.subcategories || [];
    for (let sIdx = 0; sIdx < subs.length; sIdx++) {
      const subDef = subs[sIdx];
      const subOrder = sIdx + 1;
      const baseSubSlug = subDef.slug || slugify(subDef.name);

      // Find if subcategory already exists under this root
      const existingUnderRoot = await prisma.category.findMany({
        where: { parentId: root.id },
      });
      let sub = existingUnderRoot.find(
        (c) =>
          c.slug === baseSubSlug ||
          c.slug === `${rootDef.slug}-${baseSubSlug}` ||
          c.name.toLowerCase().trim() === subDef.name.toLowerCase().trim()
      );

      if (sub) {
        sub = await prisma.category.update({
          where: { id: sub.id },
          data: {
            name: subDef.name,
            parentId: root.id,
            displayOrder: subOrder,
            isActive: true,
          },
        });
      } else {
        // Check if baseSubSlug is free globally; if not, namespace with root slug
        const slugTaken = await prisma.category.findUnique({ where: { slug: baseSubSlug } });
        const finalSubSlug = await getUniqueSlug(
          slugTaken ? `${rootDef.slug}-${baseSubSlug}` : baseSubSlug
        );
        sub = await prisma.category.create({
          data: {
            name: subDef.name,
            slug: finalSubSlug,
            parentId: root.id,
            displayOrder: subOrder,
            isActive: true,
          },
        });
      }
      totalSubs += 1;

      const children = subDef.children || [];
      for (let cIdx = 0; cIdx < children.length; cIdx++) {
        const childName = typeof children[cIdx] === "string" ? children[cIdx] : children[cIdx].name;
        const childOrder = cIdx + 1;
        const rawChildSlug = slugify(childName);
        const mappedSlug = LEGACY_CHILD_SLUG_MAP[`${rootDef.slug}|${baseSubSlug}|${rawChildSlug}`] || rawChildSlug;

        const existingUnderSub = await prisma.category.findMany({
          where: { parentId: sub.id },
        });

        let child = existingUnderSub.find(
          (c) =>
            c.slug === mappedSlug ||
            c.slug === rawChildSlug ||
            c.slug === `${sub.slug}-${rawChildSlug}` ||
            c.slug === `${rootDef.slug}-${sub.slug}-${rawChildSlug}` ||
            c.name.toLowerCase().trim() === childName.toLowerCase().trim()
        );

        if (child) {
          child = await prisma.category.update({
            where: { id: child.id },
            data: {
              name: childName,
              parentId: sub.id,
              displayOrder: childOrder,
              isActive: true,
            },
          });
        } else {
          const slugTaken = await prisma.category.findUnique({ where: { slug: mappedSlug } });
          const candidateSlug = slugTaken ? `${sub.slug}-${rawChildSlug}` : mappedSlug;
          const finalChildSlug = await getUniqueSlug(candidateSlug);
          child = await prisma.category.create({
            data: {
              name: childName,
              slug: finalChildSlug,
              parentId: sub.id,
              displayOrder: childOrder,
              isActive: true,
            },
          });
        }
        totalChildren += 1;
      }
    }
  }

  // Step 3: Reassign Gobi Model Diven from legacy "childcat-divan" to "Living Room > Divan > Fabric Divan"
  if (legacyChildDivan) {
    const fabricDivan = await prisma.category.findFirst({
      where: {
        slug: { in: ["fabric-divan", "divan-fabric-divan"] },
        parent: { slug: "divan" },
      },
    });
    if (fabricDivan) {
      const moved = await prisma.product.updateMany({
        where: { categoryId: legacyChildDivan.id },
        data: { categoryId: fabricDivan.id },
      });
      if (moved.count > 0) {
        console.log(`🔁 Reassigned ${moved.count} product(s) from legacy childcat-divan to Fabric Divan (${fabricDivan.id}).`);
      }
    }
    const remaining = await prisma.product.count({ where: { categoryId: legacyChildDivan.id } });
    if (remaining === 0) {
      await prisma.category.delete({ where: { id: legacyChildDivan.id } });
      console.log("🧹 Removed obsolete misplaced childcat-divan under Sofa Set.");
    }
  }

  cache.invalidatePrefix("categories");
  cache.invalidatePrefix("products");
  cache.invalidatePrefix("filters");

  const finalCount = await prisma.category.count();
  console.log(`\n✅ Category Sync Complete!`);
  console.log(`   - Level 1 Root Categories: ${totalRoots}`);
  console.log(`   - Level 2 Subcategories:   ${totalSubs}`);
  console.log(`   - Level 3 Child Categories: ${totalChildren}`);
  console.log(`   - Total DB Category rows:  ${finalCount} (including any extra legacy child buckets with active products)\n`);
}

runSync()
  .catch((err) => {
    console.error("❌ Category Sync Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
