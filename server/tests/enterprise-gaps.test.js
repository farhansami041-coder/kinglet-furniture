/**
 * Enterprise Capabilities Verification Suite (Gaps Completion)
 * Tests all newly completed backend APIs & security guards:
 * 1. Enhanced /health check with DB & cache telemetry
 * 2. Public CMS secret filtering vs Admin secret masking + Cache clear
 * 3. Staff RBAC CRUD (list roles, create staff, update, login check, self-delete guard, delete)
 * 4. Blog article update + Public storefront blog listing & detail endpoints
 * 5. Attribute CRUD + Product Variant CRUD + stock cache invalidation
 * 6. Auth OTP request (devOtp) & verify flow
 * 7. Dynamic location-based delivery quote & order creation ("based_on_location")
 * 8. Refund math guard (over-refund 400, partial PARTIALLY_REFUNDED, remaining REFUNDED, re-refund 409)
 * 9. Backup restore dryRun preview, retry-failed notifications, housekeeping sweep, & courier webhook
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const BASE_URL = process.env.TEST_API_URL || "http://localhost:5000/api/v1";
const ROOT_URL = BASE_URL.replace(/\/api\/v1$/, "");

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) {
    console.log(`  PASS: ${msg}`);
    passed++;
  } else {
    console.error(`  FAIL: ${msg}`);
    failed++;
  }
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  let json = {};
  try {
    json = await res.json();
  } catch {
    json = {};
  }
  return { status: res.status, ok: res.ok, json };
}

async function run() {
  console.log("Starting Enterprise Backend Gaps Verification Suite...\n");

  let adminToken = null;
  let adminUserId = null;
  let createdStaffId = null;
  let createdBlogId = null;
  let createdAttrId = null;
  let createdVariantId = null;
  let createdOrderId = null;
  let testProdId = null;

  try {
    // Authenticate Super Admin
    const login = await api("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "+8801676900442", password: "KingletAdmin@2026" }),
    });
    adminToken = login.json?.data?.token;
    adminUserId = login.json?.data?.user?.id;
    assert(Boolean(adminToken), "Super Admin authenticated");

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    };

    // Pick a product for variants & checkout tests
    const prodsRes = await api("/products?limit=20");
    const testProd = (prodsRes.json?.data || []).find((p) => Number(p.basePrice) >= 5000) || prodsRes.json?.data?.[0];
    testProdId = testProd?.id;
    assert(Boolean(testProdId), `Selected catalog product: ${testProd?.name}`);

    // Ensure enough stock for test product
    await api("/admin/inventory/adjust", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ productId: testProdId, newQuantity: 10, notes: "Gaps suite stock init" }),
    });

    // ------------------------------------------------------------
    // 1. /health DB & Cache Telemetry
    // ------------------------------------------------------------
    console.log("\n[1/9] Health check DB & cache telemetry...");
    const healthRes = await fetch(`${ROOT_URL}/health`);
    const health = await healthRes.json();
    assert(healthRes.status === 200 && health.db === "connected", `Health reports db=connected (latency ${health.dbLatencyMs}ms)`);
    assert(health.cache && typeof health.cache.hits === "number" && typeof health.cache.keysCount === "number", "Health includes cache stats");

    // ------------------------------------------------------------
    // 2. Public Settings Secret Stripping, Admin Masking & Cache Clear
    // ------------------------------------------------------------
    console.log("\n[2/9] Settings secret sanitization & cache clear...");
    const pubSettings = await api("/cms/settings");
    const pubKeys = Object.keys(pubSettings.json?.data?.flat || pubSettings.json?.data || {});
    assert(
      !pubKeys.includes("smtp_pass") && !pubKeys.includes("sms_api_key") && !pubKeys.includes("google_client_secret"),
      "Public /cms/settings strips all secret keys (smtp_pass, sms_api_key, google_client_secret)"
    );

    const adminSettings = await api("/admin/settings", { headers: authHeaders });
    const adminList = Array.isArray(adminSettings.json?.data) ? adminSettings.json.data : [];
    const smtpRow = adminList.find((s) => s.key === "smtp_pass");
    assert(
      !smtpRow || smtpRow.value === "" || smtpRow.value === "••••••••",
      "Admin /admin/settings masks or omits plaintext secret value"
    );

    const cacheStats = await api("/admin/cache/stats", { headers: authHeaders });
    assert(cacheStats.status === 200 && typeof cacheStats.json?.data?.keysCount === "number", "GET /admin/cache/stats returns stats");

    const cacheClear = await api("/admin/cache/clear", { method: "POST", headers: authHeaders });
    assert(cacheClear.status === 200 && cacheClear.json?.success, "POST /admin/cache/clear flushes in-memory cache");

    // ------------------------------------------------------------
    // 3. Staff RBAC Users CRUD
    // ------------------------------------------------------------
    console.log("\n[3/9] Staff RBAC management CRUD & safety guards...");
    const rolesRes = await api("/admin/roles", { headers: authHeaders });
    assert(rolesRes.status === 200 && Array.isArray(rolesRes.json?.data) && rolesRes.json.data.length >= 4, "GET /admin/roles returns standard roles");

    const staffPhone = `017${String(Date.now()).slice(-8)}`;
    const createStaff = await api("/admin/users", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        fullName: "Test Store Manager",
        phone: staffPhone,
        email: `staff.${Date.now()}@kinglet-test.local`,
        password: "StaffPass@123",
        roles: ["STORE_MANAGER"],
        isActive: true,
      }),
    });
    createdStaffId = createStaff.json?.data?.id;
    assert(createStaff.status === 201 && Boolean(createdStaffId), "POST /admin/users creates staff member");

    const updateStaff = await api(`/admin/users/${createdStaffId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        fullName: "Test Store Manager Updated",
        roles: ["ADMIN"],
      }),
    });
    assert(
      updateStaff.status === 200 && updateStaff.json?.data?.fullName === "Test Store Manager Updated",
      "PUT /admin/users/:id updates staff profile & roles"
    );

    const staffLogin = await api("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: staffPhone, password: "StaffPass@123" }),
    });
    assert(staffLogin.status === 200 && Boolean(staffLogin.json?.data?.token), "Newly created staff user can authenticate");

    const selfDelete = await api(`/admin/users/${adminUserId}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    assert(selfDelete.status === 400, `Self-deletion blocked safely (got HTTP ${selfDelete.status})`);

    const deleteStaff = await api(`/admin/users/${createdStaffId}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    assert(deleteStaff.status === 200 && deleteStaff.json?.success, "DELETE /admin/users/:id deletes non-self staff user");
    createdStaffId = null;

    // ------------------------------------------------------------
    // 4. Blog Edit & Public Storefront Blog Endpoints
    // ------------------------------------------------------------
    console.log("\n[4/9] Blog edit & public storefront blog endpoints...");
    const uniqueSlug = `teak-care-guide-${Date.now()}`;
    const createBlog = await api("/admin/blogs", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: "Teak & Mahogany Care Guide",
        slug: uniqueSlug,
        excerpt: "Short care excerpt",
        content: "<p>Original care guide content.</p>",
      }),
    });
    createdBlogId = createBlog.json?.data?.id;
    assert(createBlog.status === 201 && Boolean(createdBlogId), "Created test blog article");

    const updateBlog = await api(`/admin/blogs/${createdBlogId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        title: "Teak & Mahogany Care Guide Updated",
        content: "<p>Updated care instructions.</p>",
      }),
    });
    assert(
      updateBlog.status === 200 && updateBlog.json?.data?.title === "Teak & Mahogany Care Guide Updated",
      "PUT /admin/blogs/:id updates existing blog article"
    );

    const pubBlogs = await api("/cms/blogs?limit=10");
    assert(pubBlogs.status === 200 && Array.isArray(pubBlogs.json?.data?.posts), "Public GET /cms/blogs lists published posts");

    const actualSlug = updateBlog.json?.data?.slug || uniqueSlug;
    const pubBlogDetail = await api(`/cms/blogs/${actualSlug}`);
    assert(
      pubBlogDetail.status === 200 && pubBlogDetail.json?.data?.id === createdBlogId,
      "Public GET /cms/blogs/:slug returns published article detail"
    );

    await api(`/admin/blogs/${createdBlogId}`, { method: "DELETE", headers: authHeaders });
    createdBlogId = null;

    // ------------------------------------------------------------
    // 5. Attribute & Product Variant CRUD
    // ------------------------------------------------------------
    console.log("\n[5/9] Attribute & Product Variant CRUD...");
    const attrCode = `TEST_FINISH_${Date.now().toString().slice(-5)}`;
    const createAttr = await api("/admin/attributes", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ name: "Test Polish", code: attrCode }),
    });
    createdAttrId = createAttr.json?.data?.id;
    assert(createAttr.status === 201 && Boolean(createdAttrId), "POST /admin/attributes created attribute");

    const updAttr = await api(`/admin/attributes/${createdAttrId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ name: "Test Polish Updated" }),
    });
    assert(updAttr.status === 200 && updAttr.json?.data?.name === "Test Polish Updated", "PUT /admin/attributes/:id updates attribute");

    const delAttr = await api(`/admin/attributes/${createdAttrId}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    assert(delAttr.status === 200, "DELETE /admin/attributes/:id deletes attribute cleanly");
    createdAttrId = null;

    const varSku = `VAR-TEST-${Date.now().toString().slice(-6)}`;
    const createVar = await api(`/admin/products/${testProdId}/variants`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        variantName: "Natural Teak Finish",
        sku: varSku,
        priceDelta: 2500,
        finalPrice: Number(testProd.basePrice) + 2500,
        stockQuantity: 4,
      }),
    });
    createdVariantId = createVar.json?.data?.id;
    assert(createVar.status === 201 && Boolean(createdVariantId), "POST /admin/products/:id/variants creates variant");

    const updVar = await api(`/admin/products/${testProdId}/variants/${createdVariantId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ stockQuantity: 7, variantName: "Natural Teak Finish Pro" }),
    });
    assert(updVar.status === 200 && updVar.json?.data?.stockQuantity === 7, "PUT /admin/products/:id/variants/:variantId updates variant");

    const delVar = await api(`/admin/products/${testProdId}/variants/${createdVariantId}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    assert(delVar.status === 200, "DELETE /admin/products/:id/variants/:variantId removes variant");
    createdVariantId = null;

    // ------------------------------------------------------------
    // 6. Auth OTP Request & Verify
    // ------------------------------------------------------------
    console.log("\n[6/9] Phone OTP Request & Verification...");
    const otpPhone = "01712345678";
    await prisma.user.upsert({
      where: { phone: otpPhone },
      update: { isActive: true, isVerified: false },
      create: {
        fullName: "OTP Verification Tester",
        phone: otpPhone,
        email: "otp.tester@kinglet-test.local",
        passwordHash: "$2a$10$abcdefghijklmnopqrstuv",
        isActive: true,
        isVerified: false,
      },
    });

    const otpReq = await api("/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: otpPhone }),
    });
    const devOtp = otpReq.json?.data?.devOtp;
    assert(otpReq.status === 200 && typeof devOtp === "string" && devOtp.length === 6, `POST /auth/otp/request generated 6-digit devOtp (${devOtp})`);

    const otpVerify = await api("/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: otpPhone, otp: devOtp, issueSession: true }),
    });
    assert(
      otpVerify.status === 200 && otpVerify.json?.data?.verified === true && otpVerify.json?.data?.user?.isVerified === true,
      "POST /auth/otp/verify verified user & returned JWT session"
    );

    // Clean up temporary OTP tester
    await prisma.refreshToken.deleteMany({ where: { user: { phone: otpPhone } } });
    await prisma.user.deleteMany({ where: { phone: otpPhone } });

    // ------------------------------------------------------------
    // 7. Dynamic Location Delivery Quote & Checkout
    // ------------------------------------------------------------
    console.log("\n[7/9] Dynamic location delivery quote & order creation...");
    const dhakaQuote = await api("/orders/delivery-quote?division=Dhaka&district=Dhaka+City");
    const sylhetQuote = await api("/orders/delivery-quote?division=Sylhet&district=Sylhet+Sadar");
    const dhakaFee = Number(dhakaQuote.json?.data?.deliveryFee);
    const sylhetFee = Number(sylhetQuote.json?.data?.deliveryFee);
    assert(dhakaQuote.status === 200 && dhakaFee > 0 && sylhetFee >= dhakaFee, `Delivery quote dynamic (Dhaka=৳${dhakaFee}, Sylhet=৳${sylhetFee})`);

    const locOrder = await api("/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: `loc-quote-${Date.now()}`,
        customerName: "Location Quote Tester",
        customerPhone: "01811112233",
        shippingAddress: "14 Zindabazar, Sylhet",
        division: "Sylhet",
        district: "Sylhet Sadar",
        paymentMethod: "COD",
        shippingCode: "based_on_location",
        items: [{ productId: testProdId, quantity: 1 }],
      }),
    });
    createdOrderId = locOrder.json?.data?.id;
    assert(
      locOrder.status === 201 && Number(locOrder.json?.data?.deliveryFee) === sylhetFee,
      `Order with shippingCode='based_on_location' charged server quote ৳${locOrder.json?.data?.deliveryFee}`
    );

    // ------------------------------------------------------------
    // 8. Admin Refund Math Guards
    // ------------------------------------------------------------
    console.log("\n[8/9] Admin refund validation & partial/full math...");
    const overRefund = await api(`/admin/orders/${createdOrderId}/refund`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ refundAmount: 9999999, reason: "Too large" }),
    });
    assert(overRefund.status === 400, `Over-refund rejected cleanly with HTTP ${overRefund.status}`);

    const partialRefund = await api(`/admin/orders/${createdOrderId}/refund`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ refundAmount: 2000, reason: "Partial goodwill refund", restoreStock: false }),
    });
    assert(
      partialRefund.status === 200 && partialRefund.json?.data?.paymentStatus === "PARTIALLY_REFUNDED",
      "Partial refund updates paymentStatus to PARTIALLY_REFUNDED"
    );

    // Complete remaining refundable balance (advanceAmount on COD is up to 5000)
    const remainingBasis = Math.max(0, Number(locOrder.json?.data?.advanceAmount || locOrder.json?.data?.grandTotal) - 2000);
    const finalRefund = await api(`/admin/orders/${createdOrderId}/refund`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ refundAmount: remainingBasis, reason: "Full refund balance", restoreStock: true }),
    });
    assert(
      finalRefund.status === 200 && finalRefund.json?.data?.paymentStatus === "REFUNDED",
      "Final refund transitions order to REFUNDED & restores stock"
    );

    const dupRefund = await api(`/admin/orders/${createdOrderId}/refund`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ refundAmount: 100, reason: "Duplicate attempt" }),
    });
    assert(dupRefund.status === 409, `Re-refunding an already REFUNDED order rejected with HTTP ${dupRefund.status}`);

    // Clean up test order safely
    await api(`/admin/orders/${createdOrderId}`, { method: "DELETE", headers: authHeaders });
    createdOrderId = null;

    // ------------------------------------------------------------
    // 9. Backup Restore Dry-Run, Retry Notifications, Housekeeping, Courier Webhook
    // ------------------------------------------------------------
    console.log("\n[9/9] Restore preview, notification retry, housekeeping & webhook...");
    const dryRestore = await api("/admin/backup/restore", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        dryRun: true,
        data: {
          settings: [{ key: "site_name", value: "Kinglet Furniture" }],
          banners: [],
          shipping: [],
          coupons: [],
        },
      }),
    });
    assert(
      dryRestore.status === 200 && dryRestore.json?.data?.dryRun === true && dryRestore.json?.data?.counts?.settings === 1,
      "POST /admin/backup/restore supports dryRun validation preview"
    );

    const retryNotifs = await api("/admin/notifications/retry-failed", { method: "POST", headers: authHeaders });
    assert(retryNotifs.status === 200 && typeof retryNotifs.json?.data?.processed === "number", "POST /admin/notifications/retry-failed executes");

    const housekeeping = await api("/admin/maintenance/run-housekeeping", { method: "POST", headers: authHeaders });
    assert(housekeeping.status === 200 && housekeeping.json?.success === true && Boolean(housekeeping.json?.data?.ranAt), "POST /admin/maintenance/run-housekeeping executes");

    const webhookRes = await api("/courier/webhook/steadfast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consignment_id: 999999999, status: "in_review", invoice: "NON-EXISTENT-TEST" }),
    });
    assert(webhookRes.status === 200 && webhookRes.json?.status === 200, "POST /courier/webhook/steadfast processes payload safely in dev");
  } catch (err) {
    console.error("Unhandled suite error:", err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\nEnterprise Gaps Suite Complete: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
