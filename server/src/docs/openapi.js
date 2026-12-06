/**
 * OpenAPI 3.0 Specification & Lightweight Interactive Swagger UI for Kinglet Furniture API
 */

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Kinglet Furniture & Interior — Enterprise E-Commerce API",
    version: "1.0.0",
    description:
      "Production REST API powering Kinglet Bangladesh Ltd (https://www.kingletbd.com) storefront, checkout, inventory, RBAC admin, payments, courier dispatch, CMS, and SEO.",
    contact: {
      name: "Kinglet Bangladesh Ltd",
      email: "info.kingletbd@gmail.com",
    },
  },
  servers: [
    { url: "/api/v1", description: "Primary v1 API Gateway" },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  tags: [
    { name: "Auth", description: "Registration, Login, Refresh Token Rotation, Password Reset, RBAC" },
    { name: "Catalog", description: "Products, Categories, Attributes, Filters, Related Products" },
    { name: "Cart & Coupons", description: "Shopping Cart, Revalidation, Coupon & Discount Engine" },
    { name: "Orders & Tracking", description: "ACID Checkout, Idempotency, 6-Step Factory Tracking" },
    { name: "Payments", description: "SSLCommerz, bKash, Nagad, Bank EMI, COD Advance & Webhooks" },
    { name: "Customer Hub", description: "Profile, Addresses, Order History, Wishlist, Notifications" },
    { name: "Admin ERP", description: "Protected RBAC Operations: Products, Inventory, Orders, CMS, SEO, Reports, Backups" },
  ],
  paths: {
    "/auth/register": { post: { tags: ["Auth"], summary: "Register customer account & issue JWT + Refresh Token" } },
    "/auth/login": { post: { tags: ["Auth"], summary: "Authenticate customer or admin & record LoginHistory" } },
    "/auth/refresh": { post: { tags: ["Auth"], summary: "Rotate refresh token with reuse-detection security" } },
    "/auth/logout": { post: { tags: ["Auth"], summary: "Revoke active refresh token session" } },
    "/auth/forgot-password": { post: { tags: ["Auth"], summary: "Request password reset verification token" } },
    "/auth/reset-password": { post: { tags: ["Auth"], summary: "Complete password reset using token" } },
    "/products": { get: { tags: ["Catalog"], summary: "Paginated product catalog with category, wood, price, placement filters" } },
    "/products/{slug}": { get: { tags: ["Catalog"], summary: "Product detail by slug or ID with variants, reviews & related items" } },
    "/products/{idOrSlug}/related": { get: { tags: ["Catalog"], summary: "Get related furniture recommendations" } },
    "/products/filters/attributes": { get: { tags: ["Catalog"], summary: "Filter attributes, wood types, price bounds" } },
    "/categories": { get: { tags: ["Catalog"], summary: "Hierarchical 3-level category tree with active product counts" } },
    "/cart": { get: { tags: ["Cart & Coupons"], summary: "Retrieve or initialize session/customer cart" } },
    "/cart/items": { post: { tags: ["Cart & Coupons"], summary: "Add product/variant to cart with stock check" } },
    "/cart/revalidate": { post: { tags: ["Cart & Coupons"], summary: "Server-authoritative cart pricing and live stock verification" } },
    "/coupons/validate": { post: { tags: ["Cart & Coupons"], summary: "Evaluate coupon eligibility (excludes discounted products unless permitted)" } },
    "/orders": { post: { tags: ["Orders & Tracking"], summary: "Atomic ACID checkout with idempotency, stock reservation & coupon enforcement" } },
    "/orders/shipping-methods": { get: { tags: ["Orders & Tracking"], summary: "List active location-based delivery methods" } },
    "/orders/track/{orderNumber}": { get: { tags: ["Orders & Tracking"], summary: "Public privacy-masked order milestone tracker" } },
    "/payments/config": { get: { tags: ["Payments"], summary: "Public checkout & COD advance configuration" } },
    "/payments/initiate": { post: { tags: ["Payments"], summary: "Initiate SSLCommerz / Sandbox payment session" } },
    "/payments/submit-transaction": { post: { tags: ["Payments"], summary: "Submit manual bKash/Nagad/Bank TrxID for verification" } },
    "/customers/profile": {
      get: { tags: ["Customer Hub"], security: [{ BearerAuth: [] }], summary: "Get customer profile & lifetime stats" },
      put: { tags: ["Customer Hub"], security: [{ BearerAuth: [] }], summary: "Update profile & default delivery address" },
    },
    "/customers/addresses": {
      get: { tags: ["Customer Hub"], security: [{ BearerAuth: [] }], summary: "List saved delivery addresses" },
      post: { tags: ["Customer Hub"], security: [{ BearerAuth: [] }], summary: "Create delivery address" },
    },
    "/customers/orders": { get: { tags: ["Customer Hub"], security: [{ BearerAuth: [] }], summary: "Customer authenticated order history" } },
    "/admin/dashboard/stats": { get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Real-time KPIs, revenue metrics & sales trend" } },
    "/admin/reports/analytics": { get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Executive financial, coupon & best-seller analytics" } },
    "/admin/products": {
      get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Admin product catalog listing" },
      post: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Create furniture product" },
    },
    "/admin/products/{id}": {
      put: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Update product pricing & specs" },
      delete: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Delete/archive product (requires products:delete permission)" },
    },
    "/admin/orders": { get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Manage customer orders" } },
    "/admin/orders/{id}/status": { put: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Transition order status with state machine & audit trail" } },
    "/admin/inventory": { get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Live stock & reservation overview" } },
    "/admin/inventory/adjust": { post: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Adjust stock with immutable StockMovement ledger" } },
    "/admin/coupons": {
      get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "List all promotional coupons" },
      post: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Create coupon with product/category/stacking rules" },
    },
    "/admin/settings": {
      get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Get dynamic CMS & storefront configuration" },
      put: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Update storefront settings & broadcast changes" },
    },
    "/admin/seo/matrix": { get: { tags: ["Admin ERP"], security: [{ BearerAuth: [] }], summary: "Full SEO metadata coverage matrix" } },
  },
};

export function renderSwaggerHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Kinglet Furniture API Documentation (OpenAPI 3.0)</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; }
    .topbar { background: #ec2226 !important; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function() {
      SwaggerUIBundle({
        url: "/api/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        presets: [SwaggerUIBundle.presets.apis]
      });
    };
  </script>
</body>
</html>`;
}
