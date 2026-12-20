import test from "node:test";
import assert from "node:assert/strict";
import { EMI_PLANS, BD_BANKS, calculateEmi } from "../src/utils/emiCalculator.js";
import { detectLanguage, getChatbotResponse } from "../src/utils/kingletChatbotBrain.js";
import {
  BRAND_INFO,
  NAV_CATEGORIES,
  PRODUCTS,
  BANGLADESH_DIVISIONS,
} from "../src/data/kingletData.js";

test("EMI calculator computes bank charges and installments accurately", () => {
  assert.equal(EMI_PLANS.length, 8);
  assert.ok(BD_BANKS.length >= 15);

  const calc9m = calculateEmi(50000, 9);
  assert.equal(calc9m.rate, 6.95);
  assert.equal(calc9m.bankCharge, 3475);
  assert.equal(calc9m.totalPayable, 53475);
  assert.equal(calc9m.monthlyInstallment, 5942);

  const zeroAmount = calculateEmi(-500, 12);
  assert.equal(zeroAmount.baseAmount, 0);
  assert.equal(zeroAmount.totalPayable, 0);
  assert.equal(zeroAmount.monthlyInstallment, 0);
});

test("AI Concierge detects English, Bangla, and Banglish and gives valid responses", () => {
  assert.equal(detectLanguage("খাটের দাম কত?"), "bangla");
  assert.equal(detectLanguage("bed er dam koto vai?"), "banglish");
  assert.equal(detectLanguage("What is your showroom address?"), "english");

  const emptyResp = getChatbotResponse("");
  assert.ok(emptyResp.reply.length > 10);
  assert.ok(Array.isArray(emptyResp.suggestions) && emptyResp.suggestions.length > 0);

  const woodResp = getChatbotResponse("what wood material do you use?");
  assert.match(woodResp.reply, /Mahogany|Oak|Wood|Timber/i);
});

test("Catalog data maintains unique SKUs, valid slugs, positive pricing, and 3-level categories", () => {
  assert.ok(NAV_CATEGORIES.length >= 7);
  assert.ok(PRODUCTS.length >= 80);
  assert.ok(BANGLADESH_DIVISIONS.some((d) => d.name.toLowerCase().includes("dhaka")));
  assert.ok(BRAND_INFO.name && BRAND_INFO.address);

  const seenSlugs = new Set();
  const seenSkus = new Set();
  for (const p of PRODUCTS) {
    assert.ok(p.name && p.slug, `Product missing name or slug: ${JSON.stringify(p)}`);
    assert.ok(Number(p.priceBDT) > 0, `Product ${p.slug} must have positive priceBDT`);
    assert.ok(!seenSlugs.has(p.slug), `Duplicate slug detected: ${p.slug}`);
    seenSlugs.add(p.slug);
    if (p.sku) {
      assert.ok(!seenSkus.has(p.sku), `Duplicate SKU detected: ${p.sku}`);
      seenSkus.add(p.sku);
    }
  }

  for (const cat of NAV_CATEGORIES) {
    assert.ok(cat.name && cat.slug, `Category missing name/slug`);
    assert.ok(Array.isArray(cat.subcategories), `Category ${cat.slug} must define subcategories array`);
  }
});
