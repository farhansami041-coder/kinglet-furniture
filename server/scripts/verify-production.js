import "dotenv/config";
import prisma from "../src/db/prisma.js";
import { settingsService } from "../src/services/settings.service.js";

const STRICT = process.argv.includes("--strict");
let failures = 0;
let warnings = 0;

function pass(msg) {
  console.log(`  PASS: ${msg}`);
}
function warn(msg) {
  console.warn(`  WARN: ${msg}`);
  warnings++;
}
function fail(msg) {
  console.error(`  FAIL: ${msg}`);
  failures++;
}

async function run() {
  console.log("Kinglet Production Readiness Preflight Check\n");

  const nodeEnv = process.env.NODE_ENV || "development";
  if (nodeEnv === "production") pass(`NODE_ENV=${nodeEnv}`);
  else warn(`NODE_ENV is '${nodeEnv}' (set 'production' before deploy)`);

  const jwtSecret = process.env.JWT_SECRET || "";
  if (jwtSecret.length >= 32 && !jwtSecret.includes("change-this") && !jwtSecret.includes("default")) {
    pass("JWT_SECRET length >= 32 and non-default");
  } else {
    fail("JWT_SECRET is missing, too short (<32 chars), or uses a default placeholder");
  }

  const webhookSecret = process.env.STEADFAST_WEBHOOK_SECRET || process.env.COURIER_WEBHOOK_SECRET || "";
  if (webhookSecret.length >= 16) pass("Courier webhook secret configured");
  else warn("STEADFAST_WEBHOOK_SECRET / COURIER_WEBHOOK_SECRET not set (required in production)");

  const originCfg = process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || "";
  if (originCfg && !originCfg.includes("*")) {
    pass(`CORS/Client origin configured: ${originCfg}`);
  } else {
    warn("CORS_ORIGIN / CLIENT_ORIGIN should specify explicit allowed production domain(s)");
  }

  const sslStoreId = process.env.SSLCOMMERZ_STORE_ID || "";
  const sslStorePass = process.env.SSLCOMMERZ_STORE_PASSWORD || "";
  const sslSandbox = process.env.SSLCOMMERZ_IS_SANDBOX !== "false";
  if (sslStoreId && !sslStoreId.startsWith("test_") && sslStorePass && !sslStorePass.startsWith("test_") && !sslSandbox) {
    pass("SSLCommerz live merchant credentials configured (sandbox disabled)");
  } else {
    warn("SSLCommerz still using test/sandbox settings");
  }

  const steadfastKey = process.env.STEADFAST_API_KEY || "";
  const steadfastSec = process.env.STEADFAST_SECRET_KEY || "";
  if (steadfastKey && steadfastSec) {
    pass("Steadfast courier API credentials configured");
  } else {
    warn("STEADFAST_API_KEY / STEADFAST_SECRET_KEY not set (dispatch running in simulated mode)");
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    pass("MySQL database reachable (SELECT 1)");

    const [adminCount, shippingCount, categoryCount, productCount] = await Promise.all([
      prisma.user.count({
        where: { isActive: true, roles: { some: { role: { name: "SUPER_ADMIN" } } } },
      }),
      prisma.shippingMethod.count({ where: { isActive: true } }),
      prisma.category.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true } }),
    ]);

    if (adminCount > 0) pass(`Active SUPER_ADMIN account(s): ${adminCount}`);
    else fail("No active SUPER_ADMIN user found in database");

    if (shippingCount > 0) pass(`Active shipping methods: ${shippingCount}`);
    else fail("No active shipping methods configured");

    if (categoryCount > 0 && productCount > 0) {
      pass(`Catalog seeded (${categoryCount} active categories, ${productCount} active products)`);
    } else {
      warn(`Catalog looks sparse (${categoryCount} categories, ${productCount} products)`);
    }

    const smtp = await settingsService.getSmtpConfig();
    if (smtp.user && smtp.pass && smtp.pass !== "your_app_password_here") {
      pass(`SMTP live credentials configured (${smtp.host}:${smtp.port})`);
    } else {
      warn("SMTP credentials not configured in DB/env (EmailService running in simulated mode)");
    }

    const sms = await settingsService.getSmsConfig();
    if (sms.apiKey) pass(`SMS gateway configured (${sms.provider})`);
    else warn("SMS API key not configured in DB/env (SmsService running in simulated mode)");
  } catch (err) {
    fail(`Database preflight error: ${err.message}`);
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\nSummary: ${failures} failure(s), ${warnings} warning(s).`);
  if (failures > 0 || (STRICT && warnings > 0)) {
    process.exit(1);
  }
}

run();
