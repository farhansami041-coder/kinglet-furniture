import React, { useState } from "react";
import { getSettingValue } from "../../../utils/siteSettings";
export function NoticeScrollerTab({ settings, onSave, saving }) {
  const [enabled, setEnabled] = useState(getSettingValue(settings, "notice_scroller_enabled", "true") === "true");
  const [text, setText] = useState(
    getSettingValue(
      settings,
      "notice_scroller_text",
      "✨ Winter Season Luxury Offer: Get up to 25% Off on Seasoned Solid Mahogany Bedroom Suites • 0% EMI across 18 Banks • Free Assembly in Dhaka • Call Hotline: +880 1898-878815"
    )
  );
  const [bg, setBg] = useState(getSettingValue(settings, "notice_scroller_bg", "#0f172a"));
  const [speed, setSpeed] = useState(getSettingValue(settings, "notice_scroller_speed", "28s"));

  const [prevNoticeSettings, setPrevNoticeSettings] = useState(settings);
  if (settings !== prevNoticeSettings) {
    setPrevNoticeSettings(settings);
    setEnabled(getSettingValue(settings, "notice_scroller_enabled", "true") === "true");
    setText(getSettingValue(settings, "notice_scroller_text", "✨ Winter Season Luxury Offer: Get up to 25% Off on Seasoned Solid Mahogany Bedroom Suites..."));
    setBg(getSettingValue(settings, "notice_scroller_bg", "#0f172a"));
    setSpeed(getSettingValue(settings, "notice_scroller_speed", "28s"));
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(
      {
        notice_scroller_enabled: enabled ? "true" : "false",
        notice_scroller_text: text,
        notice_scroller_bg: bg,
        notice_scroller_speed: speed,
      },
      "Notice Scroller updated successfully!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        📢 Home Notice Scroller
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Manage the animated announcement ticker running at the very top of Kinglet's storefront header.
      </p>

      {/* Live Preview Box */}
      <div style={{ marginBottom: "22px" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
          Live Storefront Header Preview:
        </span>
        <div style={{ background: bg, color: "#ffffff", padding: "8px 16px", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, overflow: "hidden", whiteSpace: "nowrap" }}>
          <div style={{ display: "inline-block", animation: "marquee 20s linear infinite" }}>
            {enabled ? text : "⚠️ Notice Scroller is currently disabled and hidden from storefront."}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "700px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <input
            type="checkbox"
            id="scroller-toggle"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#0f172a", cursor: "pointer" }}
          />
          <label htmlFor="scroller-toggle" style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
            Enable Top Notice Scroller on Storefront
          </label>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Announcement Ticker Text *
          </label>
          <textarea
            rows={3}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
              Background Color
            </label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                type="color"
                value={bg.startsWith("#") ? bg : "#0f172a"}
                onChange={(e) => setBg(e.target.value)}
                style={{ width: "40px", height: "36px", border: "none", cursor: "pointer", borderRadius: "4px" }}
              />
              <input
                type="text"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                style={{ flexGrow: 1, padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
              Animation Cycle Speed
            </label>
            <select
              value={speed}
              onChange={(e) => setSpeed(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff" }}
            >
              <option value="18s">Fast (18 seconds)</option>
              <option value="28s">Normal / Recommended (28 seconds)</option>
              <option value="40s">Slow (40 seconds)</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: "8px" }}>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Notice Scroller"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 3. MENU BUILDER TAB
// ----------------------------------------------------------------------
export function MenuBuilderTab({ settings, onSave, saving }) {
  const defaultMenu = [
    { label: "Home", url: "/" },
    { label: "Bed Room", url: "/category/bed-room" },
    { label: "Living Room", url: "/category/living-room" },
    { label: "Dining", url: "/category/dining" },
    { label: "Door", url: "/category/door" },
    { label: "Office", url: "/category/office" },
    { label: "Interior", url: "/interior" },
    { label: "Offers", url: "/offers" },
    { label: "Showrooms", url: "/showrooms" },
  ];

  const [items, setItems] = useState(() => {
    try {
      const raw = getSettingValue(settings, "site_navigation_menu", "");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return defaultMenu;
  });

  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newLabel.trim() || !newUrl.trim()) return;
    setItems([...items, { label: newLabel.trim(), url: newUrl.trim() }]);
    setNewLabel("");
    setNewUrl("");
  };

  const handleRemoveItem = (idx) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleMove = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setItems(copy);
  };

  const handleSave = () => {
    onSave({ site_navigation_menu: JSON.stringify(items) }, "Navigation menu updated successfully!");
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            📑 Header Menu Builder
          </h2>
          <span style={{ fontSize: "13px", color: "#64748b" }}>
            Add, reorder, and configure the links displayed in Kinglet's main navigation bar.
          </span>
        </div>
        <button
          onClick={() => setItems(defaultMenu)}
          style={{ padding: "6px 12px", border: "1px solid #cbd5e1", background: "#f8fafc", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
        >
          Reset to Defaults
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "600px", marginBottom: "20px" }}>
        {items.map((it, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 700, width: "16px" }}>{idx + 1}.</span>
              <strong style={{ fontSize: "13.5px", color: "#0f172a" }}>{it.label}</strong>
              <span style={{ fontSize: "11px", color: "#64748b", fontFamily: "monospace" }}>({it.url})</span>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                style={{ padding: "4px 8px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "11px", cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.4 : 1 }}
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                style={{ padding: "4px 8px", background: "#fff", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "11px", cursor: idx === items.length - 1 ? "default" : "pointer", opacity: idx === items.length - 1 ? 0.4 : 1 }}
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => handleRemoveItem(idx)}
                style={{ padding: "4px 8px", background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: "4px", fontSize: "11px", fontWeight: 700, cursor: "pointer", marginLeft: "4px" }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Link */}
      <form onSubmit={handleAddItem} style={{ display: "flex", gap: "10px", maxWidth: "600px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Menu Label (e.g. Dining Sets)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          style={{ flex: 1, padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
        />
        <input
          type="text"
          placeholder="Destination URL (e.g. /category/dining)"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          style={{ flex: 1, padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
        />
        <button
          type="submit"
          style={{ padding: "8px 16px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}
        >
          + Add Link
        </button>
      </form>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        style={{ padding: "10px 24px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
      >
        {saving ? "Saving Menu..." : "Save Navigation Menu"}
      </button>
    </div>
  );
}

// ----------------------------------------------------------------------
// 4. HOME PAGE SECTIONS TAB
// ----------------------------------------------------------------------
export function HomePageTab({ settings, onSave, saving }) {
  const [sections, setSections] = useState(() => {
    try {
      const raw = getSettingValue(settings, "home_page_sections", "");
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      showHeroSlider: true,
      showQuickCategories: true,
      showNewArrivals: true,
      showBorderlessShowcase: true,
      showWinterSale: true,
      showAuthorityBlock: true,
      newArrivalsHeading: "New Arrivals & Signature Collections",
      featuredHeading: "Signature Kiln-Seasoned Teak & Mahogany",
    };
  });

  const handleToggle = (key) => {
    setSections({ ...sections, [key]: !sections[key] });
  };

  const handleSave = () => {
    onSave({ home_page_sections: JSON.stringify(sections) }, "Homepage layout saved successfully!");
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🏠 Home Page Sections & Layout
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Control which sections appear on the homepage, customize section titles, and tailor the customer discovery flow.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "650px", marginBottom: "20px" }}>
        {[
          { key: "showHeroSlider", label: "Full-Bleed 4K Hero Slider", desc: "Top dynamic banner slider with CTA collection links" },
          { key: "showBorderlessShowcase", label: "Borderless 4-Card Visual Showcase", desc: "Curated category visual highlights" },
          { key: "showQuickCategories", label: "Quick Category Squircle Badges", desc: "Horizontal icon row for instant room filtering" },
          { key: "showNewArrivals", label: "New Arrivals & Signature Grid", desc: "Real-time product cards with add-to-cart & wood finish options" },
          { key: "showWinterSale", label: "Winter Clearance / Promo Banner", desc: "Promotional banner section" },
          { key: "showAuthorityBlock", label: "Bangladesh Buyers & Pricing Authority Block", desc: "Comprehensive SEO content, pricing index, and FAQs for Google #1 ranking" },
        ].map((sec) => (
          <div
            key={sec.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              background: sections[sec.key] ? "#f0fdf4" : "#f8fafc",
              border: `1px solid ${sections[sec.key] ? "#bbf7d0" : "#e2e8f0"}`,
              borderRadius: "8px",
            }}
          >
            <div>
              <strong style={{ fontSize: "13.5px", color: "#0f172a", display: "block" }}>{sec.label}</strong>
              <span style={{ fontSize: "12px", color: "#64748b" }}>{sec.desc}</span>
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(sections[sec.key])}
                onChange={() => handleToggle(sec.key)}
                style={{ width: "18px", height: "18px", accentColor: "#15803d", cursor: "pointer" }}
              />
            </label>
          </div>
        ))}
      </div>

      <div style={{ maxWidth: "650px", display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            New Arrivals Section Heading
          </label>
          <input
            type="text"
            value={sections.newArrivalsHeading || ""}
            onChange={(e) => setSections({ ...sections, newArrivalsHeading: e.target.value })}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
      >
        {saving ? "Saving..." : "Save Homepage Layout"}
      </button>
    </div>
  );
}

// ----------------------------------------------------------------------
// 5. VISIBILITY TAB
// ----------------------------------------------------------------------
export function VisibilityTab({ settings, onSave, saving }) {
  const [vis, setVis] = useState(() => {
    try {
      const raw = getSettingValue(settings, "site_feature_visibility", "");
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      enableWishlist: true,
      enableCompare: true,
      enableFloatingWhatsApp: true,
      enableEmiModal: true,
      enableCustomerReviews: true,
      enableCustomSizingModal: true,
      enableQuickView: true,
    };
  });

  const handleToggle = (k) => setVis({ ...vis, [k]: !vis[k] });

  const handleSave = () => {
    onSave({ site_feature_visibility: JSON.stringify(vis) }, "Visibility rules saved successfully!");
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        👁️ Storefront Features Visibility
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Enable or disable customer interactive widgets, floating concierge, and comparison drawers.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "620px", marginBottom: "20px" }}>
        {[
          { key: "enableWishlist", label: "Wishlist Drawer & Heart Buttons", desc: "Allow shoppers to save pieces across sessions" },
          { key: "enableCompare", label: "Product Compare Drawer", desc: "Allow side-by-side dimension and timber comparisons" },
          { key: "enableFloatingWhatsApp", label: "Floating WhatsApp / Helpline Concierge", desc: "Pulsing 24/7 button on bottom right" },
          { key: "enableEmiModal", label: "Bank EMI Calculator on Product Pages", desc: "Monthly installment planner across 18 partner banks" },
          { key: "enableCustomerReviews", label: "Customer Reviews & Star Ratings", desc: "Display and allow review submissions" },
          { key: "enableCustomSizingModal", label: "Custom Dimensions Consultation Lead Modal", desc: "Allow bespoke room sizing inquiries" },
        ].map((it) => (
          <div
            key={it.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              background: vis[it.key] ? "#f0fdf4" : "#f8fafc",
              border: `1px solid ${vis[it.key] ? "#bbf7d0" : "#e2e8f0"}`,
              borderRadius: "8px",
            }}
          >
            <div>
              <strong style={{ fontSize: "13.5px", color: "#0f172a", display: "block" }}>{it.label}</strong>
              <span style={{ fontSize: "12px", color: "#64748b" }}>{it.desc}</span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(vis[it.key])}
              onChange={() => handleToggle(it.key)}
              style={{ width: "18px", height: "18px", accentColor: "#15803d", cursor: "pointer" }}
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
      >
        {saving ? "Saving..." : "Save Visibility Settings"}
      </button>
    </div>
  );
}

// ----------------------------------------------------------------------
// 6. STORAGE SETTINGS TAB
// ----------------------------------------------------------------------
