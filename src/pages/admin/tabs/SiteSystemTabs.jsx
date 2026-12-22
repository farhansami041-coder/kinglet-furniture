import React, { useState } from "react";
import { adminAuthService } from "../../../utils/adminAuthService";
import { getSettingValue } from "../../../utils/siteSettings";
export function AnnouncementTab({ settings, onSave, saving }) {
  const [enabled, setEnabled] = useState(getSettingValue(settings, "announcement_enabled", "false") === "true");
  const [title, setTitle] = useState(getSettingValue(settings, "announcement_title", "🎉 Exclusive Winter Bridal Furniture Packages"));
  const [message, setMessage] = useState(
    getSettingValue(
      settings,
      "announcement_message",
      "Visit our Mirpur Flagship Experience Hub or order online to get instant flat 10% cash discount & 10-year replacement warranty on solid mahogany bedroom sets!"
    )
  );
  const [btnText, setBtnText] = useState(getSettingValue(settings, "announcement_button_text", "Explore Bridal Offers →"));
  const [btnUrl, setBtnUrl] = useState(getSettingValue(settings, "announcement_button_url", "/offers"));

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        announcement_enabled: enabled ? "true" : "false",
        announcement_title: title,
        announcement_message: message,
        announcement_button_text: btnText,
        announcement_button_url: btnUrl,
      },
      "Announcement popup updated!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🎉 Promotional Announcement Modal
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Display an attractive promotional popup modal when visitors arrive on Kinglet's storefront.
      </p>

      {/* Live Preview */}
      <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "20px", maxWidth: "550px" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
          Live Customer Popup Preview:
        </span>
        <div style={{ background: "#fff", padding: "18px", borderRadius: "10px", border: "2px solid #ef4444", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }}>
          <h4 style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>{title}</h4>
          <p style={{ fontSize: "12.5px", color: "#475569", margin: "0 0 14px", lineHeight: "1.4" }}>{message}</p>
          <div style={{ display: "inline-block", padding: "8px 16px", background: "#ec2226", color: "#fff", borderRadius: "6px", fontSize: "12px", fontWeight: 700 }}>
            {btnText}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <input
            type="checkbox"
            id="announcement-toggle"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#0f172a", cursor: "pointer" }}
          />
          <label htmlFor="announcement-toggle" style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
            Enable Promotional Announcement Popup on Storefront
          </label>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Modal Headline</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Offer Description</label>
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>CTA Button Text</label>
            <input
              type="text"
              required
              value={btnText}
              onChange={(e) => setBtnText(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Destination URL</label>
            <input
              type="text"
              required
              value={btnUrl}
              onChange={(e) => setBtnUrl(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Announcement"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 11. COOKIES ALERT TAB
// ----------------------------------------------------------------------
export function CookiesAlertTab({ settings, onSave, saving }) {
  const [enabled, setEnabled] = useState(getSettingValue(settings, "cookies_alert_enabled", "true") === "true");
  const [msg, setMsg] = useState(
    getSettingValue(
      settings,
      "cookies_alert_message",
      "We use essential cookies and kiln-seasoning telemetry to ensure you get the best handcrafted timber shopping experience."
    )
  );
  const [btnText, setBtnText] = useState(getSettingValue(settings, "cookies_alert_button_text", "Accept & Continue"));

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        cookies_alert_enabled: enabled ? "true" : "false",
        cookies_alert_message: msg,
        cookies_alert_button_text: btnText,
      },
      "Cookie consent notice updated!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🍪 Cookies & Privacy Consent Alert
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Configure the bottom cookie consent banner shown to first-time storefront visitors.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <input
            type="checkbox"
            id="cookie-toggle"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#0f172a", cursor: "pointer" }}
          />
          <label htmlFor="cookie-toggle" style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
            Enable Cookie Consent Banner on Storefront
          </label>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Cookie Notice Message
          </label>
          <textarea
            rows={3}
            required
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Button Label
          </label>
          <input
            type="text"
            required
            value={btnText}
            onChange={(e) => setBtnText(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Cookie Alert"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 12. MAINTAINANCE TAB
// ----------------------------------------------------------------------
export function MaintenanceTab({ settings, onSave, saving }) {
  const [enabled, setEnabled] = useState(getSettingValue(settings, "maintenance_mode_enabled", "false") === "true");
  const [msg, setMsg] = useState(
    getSettingValue(
      settings,
      "maintenance_message",
      "We are currently upgrading Kinglet's timber catalog and online showroom. We will be back online shortly. For urgent inquiries, call: +880 1898-878815."
    )
  );

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        maintenance_mode_enabled: enabled ? "true" : "false",
        maintenance_message: msg,
      },
      "Maintenance mode setting updated!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🛠️ Website Maintenance Mode
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Temporarily lock the customer storefront during timber catalog upgrades or factory maintenance.
      </p>

      {enabled && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "14px 18px", borderRadius: "8px", color: "#991b1b", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "20px" }}>⚠️</span>
          <div>
            <strong>MAINTENANCE MODE IS CURRENTLY ACTIVE!</strong>
            <p style={{ margin: "2px 0 0", fontSize: "12px" }}>
              Public storefront visitors are currently seeing the maintenance notice screen. Authenticated administrators can still access the platform.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <input
            type="checkbox"
            id="maintenance-toggle"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#ef4444", cursor: "pointer" }}
          />
          <label htmlFor="maintenance-toggle" style={{ fontSize: "13px", fontWeight: 700, color: enabled ? "#dc2626" : "#0f172a", cursor: "pointer" }}>
            Enable Maintenance Mode (Halt Customer Access)
          </label>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Customer Maintenance Notice Message
          </label>
          <textarea
            rows={4}
            required
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: enabled ? "#dc2626" : "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Updating..." : "Save Maintenance Status"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 13. SITEMAP TAB
// ----------------------------------------------------------------------
export function SitemapTab() {
  const [regenerating, setRegenerating] = useState(false);
  const [status, setStatus] = useState(null);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/seo/sitemap/regenerate", { method: "POST" });
      setStatus(`✓ Success! Sitemap regenerated with ${res.data?.sizeBytes ? Math.round(res.data.sizeBytes / 1024) + " KB" : "107+ URLs"}`);
    } catch (err) {
      alert("Failed to regenerate sitemap: " + err.message);
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🗺️ XML Sitemap & Google Indexing
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Manage XML sitemaps containing all products, categories, and high-resolution Google image extensions.
      </p>

      {status && (
        <div style={{ padding: "12px 18px", background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", borderRadius: "8px", fontSize: "13px", fontWeight: 700, marginBottom: "20px" }}>
          {status}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <strong style={{ fontSize: "14px", color: "#0f172a", display: "block", marginBottom: "4px" }}>
            Production Live Sitemap URL:
          </strong>
          <a
            href="https://www.kingletbd.com/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: "13px", color: "#ec2226", fontWeight: 700, textDecoration: "none" }}
          >
            https://www.kingletbd.com/sitemap.xml ↗
          </a>
        </div>

        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <strong style={{ fontSize: "14px", color: "#0f172a", display: "block", marginBottom: "4px" }}>
            Google Merchant Center Product Feed:
          </strong>
          <a
            href="/api/v1/seo/google-merchant-feed.xml"
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: "13px", color: "#0f172a", fontWeight: 700, textDecoration: "none" }}
          >
            /api/v1/seo/google-merchant-feed.xml ↗
          </a>
        </div>

        <div>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            style={{ padding: "10px 24px", background: "#ec2226", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: regenerating ? "wait" : "pointer" }}
          >
            {regenerating ? "Regenerating Sitemap..." : "🚀 1-Click Regenerate Live Sitemap"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 14. SCHEMA TAB
// ----------------------------------------------------------------------
export function SchemaTab({ settings, onSave, saving }) {
  const [form, setForm] = useState({
    schema_org_type: getSettingValue(settings, "schema_org_type", "FurnitureStore"),
    schema_brand_name: getSettingValue(settings, "schema_brand_name", "Kinglet Bangladesh Ltd"),
    schema_geo_latitude: getSettingValue(settings, "schema_geo_latitude", "23.7915"),
    schema_geo_longitude: getSettingValue(settings, "schema_geo_longitude", "90.3734"),
    schema_opening_hours: getSettingValue(settings, "schema_opening_hours", "Mo-Sa 09:00-22:00"),
    schema_rating_value: getSettingValue(settings, "schema_rating_value", "4.9"),
    schema_review_count: getSettingValue(settings, "schema_review_count", "428"),
  });

  const handleSave = (e) => {
    e.preventDefault();
    onSave(form, "Schema.org structured data updated!");
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🏷️ Schema.org Structured Data & Rich Snippets
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Configure Google Knowledge Graph entity properties, Mirpur GPS coordinates, and aggregate star ratings.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Schema Type</label>
            <input
              type="text"
              required
              value={form.schema_org_type}
              onChange={(e) => setForm({ ...form, schema_org_type: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Official Brand Entity Name</label>
            <input
              type="text"
              required
              value={form.schema_brand_name}
              onChange={(e) => setForm({ ...form, schema_brand_name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Mirpur Hub Latitude</label>
            <input
              type="text"
              required
              value={form.schema_geo_latitude}
              onChange={(e) => setForm({ ...form, schema_geo_latitude: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Mirpur Hub Longitude</label>
            <input
              type="text"
              required
              value={form.schema_geo_longitude}
              onChange={(e) => setForm({ ...form, schema_geo_longitude: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Aggregate Rating (1 - 5)</label>
            <input
              type="text"
              required
              value={form.schema_rating_value}
              onChange={(e) => setForm({ ...form, schema_rating_value: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Verified Reviews Count</label>
            <input
              type="text"
              required
              value={form.schema_review_count}
              onChange={(e) => setForm({ ...form, schema_review_count: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Schema Data"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 15. ROBOTS.TXT TAB
// ----------------------------------------------------------------------
export function RobotsTab({ settings, onSave, saving }) {
  const defaultRobots = `# Kinglet Bangladesh Ltd - Production Robots.txt for Search Engine Crawlers
# Official Canonical Domain: https://www.kingletbd.com/

User-agent: *
Allow: /
Allow: /category/
Allow: /product/
Allow: /flash-sale
Allow: /offers
Allow: /interior
Allow: /showrooms
Allow: /warranty-care
Allow: /faq
Allow: /about-us
Allow: /privacy-policy
Allow: /warranty-terms
Allow: /exchange-return
Allow: /delivery
Allow: /care-maintenance
Allow: /contact

# Private User Sessions, Cart & Checkout (Disallow indexing)
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /order-confirmation
Disallow: /order-confirmation/
Disallow: /account
Disallow: /login
Disallow: /register
Disallow: /track-order

# Internal parameter filters & search queries to avoid duplicate content
Disallow: /*?search=*
Disallow: /*&search=*

# XML Sitemap
Sitemap: https://www.kingletbd.com/sitemap.xml
`;

  const [content, setContent] = useState(getSettingValue(settings, "custom_robots_txt", defaultRobots));

  const handleSave = (e) => {
    e.preventDefault();
    onSave({ custom_robots_txt: content }, "Robots.txt directives published!");
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            🤖 Robots.txt Code Editor
          </h2>
          <span style={{ fontSize: "13px", color: "#64748b" }}>
            Directly edit and publish crawler indexing directives for Googlebot, Bingbot, and social crawlers.
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
            style={{ padding: "6px 12px", border: "1px solid #cbd5e1", background: "#f8fafc", borderRadius: "6px", fontSize: "12px", fontWeight: 600, textDecoration: "none", color: "#0f172a" }}
          >
            View Live /robots.txt ↗
          </a>
          <button
            type="button"
            onClick={() => setContent(defaultRobots)}
            style={{ padding: "6px 12px", border: "1px solid #cbd5e1", background: "#fff", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
          >
            Reset Default Rules
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <textarea
          rows={16}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ width: "100%", padding: "14px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "13px", fontFamily: "monospace", boxSizing: "border-box", background: "#0f172a", color: "#f8fafc", lineHeight: "1.5" }}
        />

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save & Publish Robots.txt"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 16. LANGUAGE TAB
// ----------------------------------------------------------------------
export function LanguageTab({ settings, onSave, saving }) {
  const [lang, setLang] = useState(getSettingValue(settings, "default_language", "en"));
  const [translit, setTranslit] = useState(getSettingValue(settings, "enable_bengali_transliteration", "true") === "true");

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        default_language: lang,
        enable_bengali_transliteration: translit ? "true" : "false",
      },
      "Language preferences saved!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🌐 Language & Localization
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Set primary storefront language and manage bilingual timber terminology (Bangla & English).
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Default Storefront Language
          </label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#fff" }}
          >
            <option value="en">English (Default Luxury Ergonomic)</option>
            <option value="bn">বাংলা (Bengali Storefront)</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <input
            type="checkbox"
            id="translit-toggle"
            checked={translit}
            onChange={(e) => setTranslit(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#0f172a", cursor: "pointer" }}
          />
          <label htmlFor="translit-toggle" style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
            Enable Bilingual Timber Transliteration (e.g. মেহগনি, কালো জাম কাঠ, চিটাগাং সেগুন)
          </label>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Language Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

