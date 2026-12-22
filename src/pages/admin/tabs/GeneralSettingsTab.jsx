import React, { useState, useRef } from "react";
import { MessageCircle, Phone, PhoneCall } from "lucide-react";
import { adminAuthService } from "../../../utils/adminAuthService";
import { broadcastSettingsUpdate, getSettingValue } from "../../../utils/siteSettings";

const resolveSettingImg = (val, fallback = "") => {
  if (!val) return fallback;
  if (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("blob:") || val.startsWith("data:")) {
    return val;
  }
  if (val.startsWith("/")) {
    return val;
  }
  return `https://www.kingletbd.com/storage/images/${val}`;
};
export function GeneralSettingsTab({ settings, onSave, saving }) {
  // Navigation tabs
  const [activeVerticalTab, setActiveVerticalTab] = useState("footer_contact");
  const [activeFooterPill, setActiveFooterPill] = useState("basic");

  // Success notification banner
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);
  const [successBannerMsg, setSuccessBannerMsg] = useState("Data Updated Successfully.");

  // File input refs for direct JPG/PNG uploads
  const gatewayImgRef = useRef(null);
  const logoImgRef = useRef(null);
  const faviconImgRef = useRef(null);
  const loaderImgRef = useRef(null);
  const metaImgRef = useRef(null);

  // Uploading status
  const [uploadingField, setUploadingField] = useState(null);
  const [fileNameDisplay, setFileNameDisplay] = useState({});

  // Full settings state
  const [form, setForm] = useState({
    // Basic Information
    title: getSettingValue(settings, "title", "Kinglet Bangladesh Ltd"),
    home_page_title: getSettingValue(settings, "home_page_title", "Leading Furniture Store in Bangladesh"),
    site_tagline: getSettingValue(settings, "site_tagline", "10-Year Timber Guarantee • 100% Kiln-Seasoned Chittagong Mahogany & Oak Veneer"),
    primary_color: getSettingValue(settings, "primary_color", "#EC2226"),
    currency_symbol: getSettingValue(settings, "currency_symbol", "৳"),
    currency_direction: getSettingValue(settings, "currency_direction", "0"),
    decimal_separator: getSettingValue(settings, "decimal_separator", "."),
    thousand_separator: getSettingValue(settings, "thousand_separator", ","),
    copy_right: getSettingValue(
      settings,
      "copy_right",
      "Designed and Developed by Farhan Sami. Copyright©2026, All Rights Reserved."
    ),

    // Media
    logo: getSettingValue(settings, "logo", "https://www.kingletbd.com/storage/images/OM_1760884761NzeZb9h8.png"),
    favicon: getSettingValue(settings, "favicon", "https://www.kingletbd.com/storage/images/OM_17608847525DnZPuIu.png"),
    loader: getSettingValue(settings, "loader", "https://www.kingletbd.com/storage/images/OM_1761223679xWum3x0L.jpeg"),
    is_loader: getSettingValue(settings, "is_loader", "0"),
    feature_image: getSettingValue(settings, "feature_image", "1600622296topic.jpg"),

    // Seo
    meta_keywords: getSettingValue(
      settings,
      "meta_keywords",
      "Kinglet,Kinglet Bangladesh,Kinglet Furniture,Best Furniture Showroom in BD,Home Furniture,Office furniture"
    ),
    meta_description: getSettingValue(
      settings,
      "meta_description",
      "Kinglet Bangladesh ltd is no. 1 home furniture showroom in Bangladesh"
    ),
    meta_image: getSettingValue(settings, "meta_image", "OM_1753368121t7dN8oFl.jpg"),
    google_search_console_tag: getSettingValue(settings, "google_search_console_tag", ""),

    // Custom CSS
    custom_css: getSettingValue(settings, "custom_css", ""),

    // Scripts
    google_analytics_id: getSettingValue(settings, "google_analytics_id", "UA-106757798-1"),
    facebook_pixel: getSettingValue(settings, "facebook_pixel", ""),
    google_adsense: getSettingValue(settings, "google_adsense", ""),
    custom_header_script: getSettingValue(settings, "custom_header_script", ""),
    custom_footer_script: getSettingValue(settings, "custom_footer_script", ""),

    // Shop & Checkout
    min_price: getSettingValue(settings, "min_price", "0"),
    max_price: getSettingValue(settings, "max_price", "200000"),
    cod_security_advance_bdt: getSettingValue(settings, "cod_security_advance_bdt", "5000"),
    is_guest_checkout: getSettingValue(settings, "is_guest_checkout", "1"),
    is_single_checkout: getSettingValue(settings, "is_single_checkout", "1"),
    emi_tenures_available: getSettingValue(settings, "emi_tenures_available", "3,6,9,12,18,24,30,36"),
    emi_rates_json: getSettingValue(
      settings,
      "emi_rates_json",
      JSON.stringify([
        { tenure: 3, label: "3 Months", rate: 6.00 },
        { tenure: 6, label: "6 Months", rate: 6.50 },
        { tenure: 9, label: "9 Months", rate: 6.95 },
        { tenure: 12, label: "12 Months", rate: 9.29 },
        { tenure: 18, label: "18 Months", rate: 12.99 },
        { tenure: 24, label: "24 Months", rate: 18.34 },
        { tenure: 30, label: "30 Months", rate: 19.76 },
        { tenure: 36, label: "36 Months", rate: 24.22 },
      ])
    ),

    // Direct Hotlines & Contact Numbers
    primary_phone: getSettingValue(settings, "primary_phone", "+8801676900442"),
    whatsapp_number: getSettingValue(settings, "whatsapp_number", "+880 1898-878815"),

    // Footer & Contact Page - Basic
    footer_address: getSettingValue(
      settings,
      "footer_address",
      getSettingValue(settings, "showroom_address", "752/2, West Shewrapara, Begum Rokeya Sarani, Mirpur, Dhaka 1216")
    ),
    showroom_map_embed_url: getSettingValue(
      settings,
      "showroom_map_embed_url",
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1825.3615922927083!2d90.3720183670521!3d23.7928697473835!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c198e75b83db%3A0xc2d5ac170720c513!2sKinglet%20Furniture%20%26%20Interior!5e0!3m2!1sen!2sbd!4v1797932532561!5m2!1sen!2sbd"
    ),
    footer_phone: getSettingValue(
      settings,
      "footer_phone",
      getSettingValue(settings, "primary_phone", "+880 1898-878815, +880 1898-878816, 01676900442")
    ),
    footer_email: getSettingValue(
      settings,
      "footer_email",
      getSettingValue(settings, "primary_email", "info.kingletbd@gmail.com")
    ),
    footer_gateway_img: getSettingValue(
      settings,
      "footer_gateway_img",
      "https://www.kingletbd.com/storage/images/OM_1760886037KTtGSCGp.png"
    ),

    // Footer & Contact Page - Social Links
    facebook_url: getSettingValue(settings, "facebook_url", "https://www.facebook.com/kingletbd"),
    youtube_url: getSettingValue(settings, "youtube_url", "https://www.youtube.com/@kingletbd"),
    instagram_url: getSettingValue(settings, "instagram_url", "https://www.instagram.com/kingletbd"),
    twitter_url: getSettingValue(settings, "twitter_url", "https://twitter.com/kingletbd"),
    linkedin_url: getSettingValue(settings, "linkedin_url", "https://www.linkedin.com/company/kingletbd"),
    tiktok_url: getSettingValue(settings, "tiktok_url", "https://www.tiktok.com/@kingletbd"),

    // Footer & Contact Page - Working Days
    working_days_from_to: getSettingValue(settings, "working_days_from_to", "Everyday except Sunday"),
    friday_start: getSettingValue(settings, "friday_start", "9:00 AM"),
    friday_end: getSettingValue(settings, "friday_end", "10:00 PM"),
    satureday_start: getSettingValue(settings, "satureday_start", "10:00 AM"),
    satureday_end: getSettingValue(settings, "satureday_end", "08:00 PM"),
  });

  // Re-sync when settings prop updates
  const [prevSettings, setPrevSettings] = useState(settings);
  if (settings !== prevSettings) {
    setPrevSettings(settings);
    if (Array.isArray(settings) && settings.length > 0) {
      setForm((prev) => ({
        ...prev,
        title: getSettingValue(settings, "title", prev.title),
        home_page_title: getSettingValue(settings, "home_page_title", prev.home_page_title),
        site_tagline: getSettingValue(settings, "site_tagline", prev.site_tagline),
        primary_color: getSettingValue(settings, "primary_color", prev.primary_color),
        currency_symbol: getSettingValue(settings, "currency_symbol", prev.currency_symbol),
        currency_direction: getSettingValue(settings, "currency_direction", prev.currency_direction),
        decimal_separator: getSettingValue(settings, "decimal_separator", prev.decimal_separator),
        thousand_separator: getSettingValue(settings, "thousand_separator", prev.thousand_separator),
        copy_right: getSettingValue(settings, "copy_right", prev.copy_right),
        logo: getSettingValue(settings, "logo", prev.logo),
        favicon: getSettingValue(settings, "favicon", prev.favicon),
        loader: getSettingValue(settings, "loader", prev.loader),
        is_loader: getSettingValue(settings, "is_loader", prev.is_loader),
        feature_image: getSettingValue(settings, "feature_image", prev.feature_image),
        meta_keywords: getSettingValue(settings, "meta_keywords", prev.meta_keywords),
        meta_description: getSettingValue(settings, "meta_description", prev.meta_description),
        meta_image: getSettingValue(settings, "meta_image", prev.meta_image),
        google_search_console_tag: getSettingValue(settings, "google_search_console_tag", prev.google_search_console_tag),
        custom_css: getSettingValue(settings, "custom_css", prev.custom_css),
        google_analytics_id: getSettingValue(settings, "google_analytics_id", prev.google_analytics_id),
        facebook_pixel: getSettingValue(settings, "facebook_pixel", prev.facebook_pixel),
        google_adsense: getSettingValue(settings, "google_adsense", prev.google_adsense),
        custom_header_script: getSettingValue(settings, "custom_header_script", prev.custom_header_script),
        custom_footer_script: getSettingValue(settings, "custom_footer_script", prev.custom_footer_script),
        min_price: getSettingValue(settings, "min_price", prev.min_price),
        max_price: getSettingValue(settings, "max_price", prev.max_price),
        cod_security_advance_bdt: getSettingValue(settings, "cod_security_advance_bdt", prev.cod_security_advance_bdt),
        is_guest_checkout: getSettingValue(settings, "is_guest_checkout", prev.is_guest_checkout),
        is_single_checkout: getSettingValue(settings, "is_single_checkout", prev.is_single_checkout),
        emi_tenures_available: getSettingValue(settings, "emi_tenures_available", prev.emi_tenures_available || "3,6,9,12,18,24,30,36"),
        emi_rates_json: getSettingValue(settings, "emi_rates_json", prev.emi_rates_json),
        primary_phone: getSettingValue(settings, "primary_phone", prev.primary_phone || "+8801676900442"),
        whatsapp_number: getSettingValue(settings, "whatsapp_number", prev.whatsapp_number || "+880 1898-878815"),
        footer_address: getSettingValue(settings, "footer_address", prev.footer_address),
        showroom_map_embed_url: getSettingValue(settings, "showroom_map_embed_url", prev.showroom_map_embed_url),
        footer_phone: getSettingValue(settings, "footer_phone", prev.footer_phone),
        footer_email: getSettingValue(settings, "footer_email", prev.footer_email),
        footer_gateway_img: getSettingValue(settings, "footer_gateway_img", prev.footer_gateway_img),
        facebook_url: getSettingValue(settings, "facebook_url", prev.facebook_url),
        youtube_url: getSettingValue(settings, "youtube_url", prev.youtube_url),
        instagram_url: getSettingValue(settings, "instagram_url", prev.instagram_url),
        twitter_url: getSettingValue(settings, "twitter_url", prev.twitter_url),
        linkedin_url: getSettingValue(settings, "linkedin_url", prev.linkedin_url),
        tiktok_url: getSettingValue(settings, "tiktok_url", prev.tiktok_url),
        working_days_from_to: getSettingValue(settings, "working_days_from_to", prev.working_days_from_to),
        friday_start: getSettingValue(settings, "friday_start", prev.friday_start),
        friday_end: getSettingValue(settings, "friday_end", prev.friday_end),
        satureday_start: getSettingValue(settings, "satureday_start", prev.satureday_start),
        satureday_end: getSettingValue(settings, "satureday_end", prev.satureday_end),
      }));
    }
  }

  // Handle direct file upload (JPG/PNG/WebP) via /api/v1/admin/uploads
  const handleUploadImage = async (file, fieldKey) => {
    if (!file) return;
    setUploadingField(fieldKey);
    setFileNameDisplay((prev) => ({ ...prev, [fieldKey]: file.name }));

    try {
      const token = adminAuthService.getToken();
      const formData = new FormData();
      formData.append("image", file);
      formData.append("folder", "settings");

      const res = await fetch("/api/v1/admin/uploads", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const json = await res.json();
      if (json.success && (json.data?.url || json.data?.originalUrl)) {
        const uploadedUrl = json.data?.url || json.data?.originalUrl;
        setForm((prev) => ({ ...prev, [fieldKey]: uploadedUrl }));
        setSuccessBannerMsg("Image uploaded successfully! Remember to click Save Changes to persist.");
        setShowSuccessBanner(true);
      } else {
        alert(json.message || "Failed to upload image. Please try again.");
      }
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Failed to upload image. " + (err.message || ""));
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      const cleanPhone = (form.primary_phone || (form.footer_phone ? form.footer_phone.split(",")[0].trim() : "+8801676900442")).trim();
      const cleanWhatsapp = (form.whatsapp_number || "+880 1898-878815").trim();

      // Also map mirrored fields so storefront components reading showroom_address, primary_phone, etc. get updated
      const payload = {
        ...form,
        primary_phone: cleanPhone,
        whatsapp_number: cleanWhatsapp,
        showroom_address: form.footer_address,
        primary_email: form.footer_email,
        site_name: form.title,
        site_title: form.home_page_title,
      };

      await onSave(payload, "Data Updated Successfully.");

      // Broadcast update immediately to storefront and other windows
      broadcastSettingsUpdate(payload);

      // Direct background sync with /api/v1/admin/settings/contact
      try {
        const token = adminAuthService.getToken();
        if (token) {
          await fetch("/api/v1/admin/settings/contact", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              primary_phone: cleanPhone,
              whatsapp_number: cleanWhatsapp,
              footer_phone: form.footer_phone,
            }),
          });
        }
      } catch (err) {
        console.warn("Contact endpoint background sync:", err);
      }

      setSuccessBannerMsg("Contact hotlines and website data saved successfully! Storefront updated live.");
      setShowSuccessBanner(true);
      // Auto-hide banner after 5s or let user dismiss
      setTimeout(() => setShowSuccessBanner(false), 5000);
    } catch (err) {
      alert("Error saving settings: " + (err.message || ""));
    }
  };

  const verticalTabs = [
    { id: "basic", label: "Basic Information" },
    { id: "hotlines", label: "📞 WhatsApp & Call Desk" },
    { id: "media", label: "Media" },
    { id: "seo", label: "Seo" },
    { id: "custom_css", label: "Custom Css" },
    { id: "scripts", label: "Scripts" },
    { id: "shop", label: "Shop & Checkout Page" },
    { id: "footer_contact", label: "Footer & Contact Page" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%", maxWidth: "1280px" }}>
      {/* 1. TOP HEADER BAR */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          padding: "16px 24px",
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 700, color: "#1e293b", margin: 0 }}>
          {verticalTabs.find((t) => t.id === activeVerticalTab)?.label || "Basic Information"}
        </h2>
      </div>

      {/* 2. DISMISSIBLE GREEN SUCCESS BANNER */}
      {showSuccessBanner && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderLeft: "5px solid #22c55e",
            borderRadius: "6px",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            animation: "fadeIn 0.2s ease-in-out",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "13.5px", color: "#1e293b", fontWeight: 500 }}>
              {successBannerMsg}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowSuccessBanner(false)}
            aria-label="Dismiss message"
            style={{
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              fontSize: "18px",
              cursor: "pointer",
              lineHeight: 1,
              padding: "4px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 3. MAIN CARD: TWO-COLUMN CONFIGURATION */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          padding: "24px",
          boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          display: "flex",
          gap: "32px",
          alignItems: "flex-start",
        }}
      >
        {/* LEFT COLUMN: 7 VERTICAL MENU TABS */}
        <div
          style={{
            width: "220px",
            flexShrink: 0,
            border: "1px solid #e2e8f0",
            borderRadius: "6px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {verticalTabs.map((tab, idx) => {
            const isActive = activeVerticalTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveVerticalTab(tab.id);
                  setShowSuccessBanner(false);
                }}
                style={{
                  padding: "13px 16px",
                  fontSize: "13px",
                  fontWeight: isActive ? 600 : 500,
                  textAlign: "center",
                  background: isActive ? "#2563eb" : "#ffffff",
                  color: isActive ? "#ffffff" : "#334155",
                  border: "none",
                  borderBottom: idx < verticalTabs.length - 1 ? "1px solid #f1f5f9" : "none",
                  cursor: "pointer",
                  transition: "background 0.15s ease, color 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = "#f8fafc";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = "#ffffff";
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN: CONTENT CORRESPONDING TO ACTIVE TAB */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* TAB: WHATSAPP & DIRECT CALL HOTLINE MANAGEMENT */}
          {activeVerticalTab === "hotlines" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "860px" }}>
              <div style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: "10px", padding: "18px 20px" }}>
                <h3 style={{ margin: 0, fontSize: "15px", fontWeight: "800", color: "#0f172a", display: "flex", alignItems: "center", gap: "8px" }}>
                  <PhoneCall size={18} color="#2563eb" />
                  Website Contact Hotline & WhatsApp Concierge (হোয়াটসঅ্যাপ ও ডিরেক্ট কল নম্বর কনফিগারেশন)
                </h3>
                <p style={{ margin: "6px 0 0", fontSize: "12.5px", color: "#64748b", lineHeight: 1.5 }}>
                  এখানে আপনি প্রোডাক্ট পেজ এবং কুইক ভিউর <strong>হোয়াটসঅ্যাপ ভিডিও কল বাটন</strong> এবং <strong>ডিরেক্ট কল বাটন</strong>-এর নম্বর সরাসরি এডিট করতে পারবেন। সেভ করার সাথে সাথে ওয়েবসাইটের সব বাটনে নতুন নম্বর স্বয়ংক্রিয়ভাবে কার্যকর হয়ে যাবে।
                </p>
              </div>

              {/* 1. Direct Call Hotline */}
              <div style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "18px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
                  <Phone size={16} color="#0f172a" />
                  Direct Showroom Call Hotline (সরাসরি কল বাটন নম্বর) *
                </label>
                <p style={{ margin: "0 0 10px", fontSize: "12px", color: "#64748b" }}>
                  গ্রাহক প্রোডাক্ট পেজে <strong>&ldquo;Call: [নম্বর] / Direct Showroom Desk&rdquo;</strong> কালো বাটনে ক্লিক করলে এই নম্বরে সরাসরি ডায়াল (tel:) হবে।
                </p>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <input
                    type="text"
                    required
                    placeholder="+8801676900442"
                    value={form.primary_phone}
                    onChange={(e) => setForm({ ...form, primary_phone: e.target.value })}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      border: "1.5px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#0f172a",
                      boxSizing: "border-box",
                    }}
                  />
                  <a
                    href={`tel:${(form.primary_phone || "").replace(/\s+/g, "")}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "10px 16px",
                      background: "#0f172a",
                      color: "#ffffff",
                      borderRadius: "6px",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Phone size={14} /> Test Call Dial
                  </a>
                </div>
              </div>

              {/* 2. WhatsApp Official Concierge */}
              <div style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "18px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
                  <MessageCircle size={16} color="#16a34a" />
                  Official WhatsApp Hotline (শোরুম ভিডিও ও লাইভ চ্যাট হোয়াটসঅ্যাপ নম্বর) *
                </label>
                <p style={{ margin: "0 0 10px", fontSize: "12px", color: "#64748b" }}>
                  গ্রাহক <strong>&ldquo;Ask for Showroom Video / Live WhatsApp Video &amp; Cam&rdquo;</strong> সবুজ বাটনে ক্লিক করলে এই নম্বরে প্রোডাক্টের নাম ও স্পেক সহ হোয়াটসঅ্যাপ চ্যাট ওপেন হবে।
                </p>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <input
                    type="text"
                    required
                    placeholder="+880 1898-878815"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      border: "1.5px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#0f172a",
                      boxSizing: "border-box",
                    }}
                  />
                  <a
                    href={`https://wa.me/${(form.whatsapp_number || "").replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "10px 16px",
                      background: "#16a34a",
                      color: "#ffffff",
                      borderRadius: "6px",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <MessageCircle size={14} /> Test WhatsApp
                  </a>
                </div>
              </div>

              {/* 3. Footer Multi-Phone Numbers */}
              <div style={{ background: "#ffffff", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "18px" }}>
                <label style={{ display: "block", fontSize: "13.5px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
                  Store / Footer Comma-Separated Hotline List (হেডার ও ফুটার ফোন নম্বরসমূহ)
                </label>
                <p style={{ margin: "0 0 10px", fontSize: "12px", color: "#64748b" }}>
                  ওয়েবসাইটের একদম উপরে এবং নিচে ফুটারের যোগাযোগের তালিকায় প্রদর্শিত নম্বরসমূহ (কমা দিয়ে একাধিক নম্বর দেওয়া যায়)।
                </p>
                <input
                  type="text"
                  placeholder="+880 1898-878815, +880 1898-878816, 01676900442"
                  value={form.footer_phone}
                  onChange={(e) => setForm({ ...form, footer_phone: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1.5px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "13px",
                    color: "#1e293b",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* 4. LIVE BUTTONS PREVIEW AS SEEN ON STOREFRONT */}
              <div style={{ background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "10px", padding: "20px" }}>
                <div style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.5px", color: "#64748b", marginBottom: "12px" }}>
                  👁️ Live Storefront Product Page Preview (প্রোডাক্ট পেজে যেভাবে দেখাবে)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", maxWidth: "600px" }}>
                  {/* WhatsApp Emerald Button */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      background: "linear-gradient(135deg, #25D366 0%, #1ea952 100%)",
                      color: "#ffffff",
                      height: "48px",
                      borderRadius: "12px",
                      padding: "0 14px",
                      boxShadow: "0 4px 14px rgba(37, 211, 102, 0.35)",
                    }}
                  >
                    <MessageCircle size={18} fill="#ffffff" color="#25D366" />
                    <div style={{ textAlign: "left", lineHeight: 1.15 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 800 }}>Ask for Showroom Video</div>
                      <div style={{ fontSize: "10.5px", fontWeight: 600, opacity: 0.9 }}>Live WhatsApp Video & Cam</div>
                    </div>
                  </div>

                  {/* Dark Call Button */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                      color: "#ffffff",
                      height: "48px",
                      borderRadius: "12px",
                      padding: "0 14px",
                      boxShadow: "0 4px 14px rgba(15, 23, 42, 0.25)",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                    }}
                  >
                    <Phone size={16} strokeWidth={2.4} />
                    <div style={{ textAlign: "left", lineHeight: 1.15 }}>
                      <div style={{ fontSize: "12.5px", fontWeight: 800 }}>
                        Call: {form.primary_phone || "+8801676900442"}
                      </div>
                      <div style={{ fontSize: "10.5px", color: "#94a3b8", fontWeight: 600 }}>Direct Showroom Desk</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SAVE BUTTON */}
              <div>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "12px 36px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: 700,
                    cursor: saving ? "wait" : "pointer",
                    boxShadow: "0 2px 8px rgba(37, 99, 235, 0.25)",
                  }}
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 7: FOOTER & CONTACT PAGE (Default active as in screenshot) */}
          {activeVerticalTab === "footer_contact" && (
            <div>
              {/* 3 HORIZONTAL PILLS */}
              <div style={{ display: "flex", gap: "12px", marginBottom: "28px" }}>
                {[
                  { id: "basic", label: "Basic" },
                  { id: "social", label: "Social Link" },
                  { id: "working_days", label: "Working Days" },
                ].map((pill) => {
                  const isPillActive = activeFooterPill === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setActiveFooterPill(pill.id)}
                      style={{
                        padding: "8px 32px",
                        borderRadius: "9999px",
                        fontSize: "13px",
                        fontWeight: 600,
                        border: "none",
                        cursor: "pointer",
                        background: isPillActive ? "#2563eb" : "#f1f5f9",
                        color: isPillActive ? "#ffffff" : "#475569",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (!isPillActive) e.currentTarget.style.background = "#e2e8f0";
                      }}
                      onMouseLeave={(e) => {
                        if (!isPillActive) e.currentTarget.style.background = "#f1f5f9";
                      }}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {/* Bank Credit Card EMI Schedule & Rates Configuration */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "10px",
                  padding: "18px 20px",
                  marginTop: "8px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "800", color: "#0f172a", display: "flex", alignItems: "center", gap: "6px" }}>
                      💳 Bank Credit Card EMI Schedule & Charges (ইএমআই রেট কনফিগারেশন)
                    </h4>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
                      Configure official bank convenience charge percentages per tenure. Changes automatically sync to live website calculators.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultRates = [
                        { tenure: 3, label: "3 Months", rate: 6.00 },
                        { tenure: 6, label: "6 Months", rate: 6.50 },
                        { tenure: 9, label: "9 Months", rate: 6.95 },
                        { tenure: 12, label: "12 Months", rate: 9.29 },
                        { tenure: 18, label: "18 Months", rate: 12.99 },
                        { tenure: 24, label: "24 Months", rate: 18.34 },
                        { tenure: 30, label: "30 Months", rate: 19.76 },
                        { tenure: 36, label: "36 Months", rate: 24.22 },
                      ];
                      setForm((prev) => ({
                        ...prev,
                        emi_tenures_available: "3,6,9,12,18,24,30,36",
                        emi_rates_json: JSON.stringify(defaultRates),
                      }));
                    }}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      fontSize: "11.5px",
                      fontWeight: "700",
                      color: "#475569",
                      cursor: "pointer",
                    }}
                  >
                    Reset to Official Schedule
                  </button>
                </div>

                {/* Rates Table */}
                {(() => {
                  let parsedPlans = [];
                  try {
                    parsedPlans = JSON.parse(form.emi_rates_json || "[]");
                  } catch {
                    parsedPlans = [];
                  }
                  if (!Array.isArray(parsedPlans) || parsedPlans.length === 0) {
                    parsedPlans = [
                      { tenure: 3, label: "3 Months", rate: 6.00 },
                      { tenure: 6, label: "6 Months", rate: 6.50 },
                      { tenure: 9, label: "9 Months", rate: 6.95 },
                      { tenure: 12, label: "12 Months", rate: 9.29 },
                      { tenure: 18, label: "18 Months", rate: 12.99 },
                      { tenure: 24, label: "24 Months", rate: 18.34 },
                      { tenure: 30, label: "30 Months", rate: 19.76 },
                      { tenure: 36, label: "36 Months", rate: 24.22 },
                    ];
                  }

                  const handleRateChange = (tenure, newRate) => {
                    const updated = parsedPlans.map((p) =>
                      p.tenure === tenure ? { ...p, rate: Number(newRate) || 0 } : p
                    );
                    setForm((prev) => ({
                      ...prev,
                      emi_rates_json: JSON.stringify(updated),
                    }));
                  };

                  return (
                    <div style={{ overflowX: "auto", background: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <table style={{ width: "100%", fontSize: "12.5px", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ background: "#f1f5f9", textAlign: "left", borderBottom: "1.5px solid #e2e8f0" }}>
                            <th style={{ padding: "8px 12px", color: "#334155" }}>Tenure (মেয়াদ)</th>
                            <th style={{ padding: "8px 12px", color: "#334155" }}>Bank Charge Rate (%)</th>
                            <th style={{ padding: "8px 12px", color: "#334155" }}>Sample Calc (৳50,000 Order)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {parsedPlans.map((plan) => {
                            const feeAmt = Math.round(50000 * (plan.rate / 100));
                            const total = 50000 + feeAmt;
                            const monthly = Math.round(total / plan.tenure);
                            return (
                              <tr key={plan.tenure} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "8px 12px", fontWeight: "700", color: "#0f172a" }}>
                                  {plan.label || `${plan.tenure} Months`}
                                </td>
                                <td style={{ padding: "8px 12px" }}>
                                  <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={plan.rate}
                                      onChange={(e) => handleRateChange(plan.tenure, e.target.value)}
                                      style={{
                                        width: "90px",
                                        padding: "6px 8px",
                                        borderRadius: "6px",
                                        border: "1px solid #cbd5e1",
                                        fontWeight: "700",
                                        color: "#ec2226",
                                        fontSize: "13px",
                                      }}
                                    />
                                    <span style={{ fontWeight: "700", color: "#64748b" }}>%</span>
                                  </div>
                                </td>
                                <td style={{ padding: "8px 12px", color: "#475569", fontSize: "11.5px" }}>
                                  Fee: +৳{feeAmt.toLocaleString()} • Total: ৳{total.toLocaleString()} • <strong>৳{monthly.toLocaleString()}/mo</strong>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}

                <div style={{ marginTop: "10px" }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>
                    Active Tenures (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={form.emi_tenures_available}
                    onChange={(e) => setForm({ ...form, emi_tenures_available: e.target.value })}
                    style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* PILL 1: BASIC */}
              {activeFooterPill === "basic" && (
                <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "780px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                      Store Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.footer_address}
                      onChange={(e) => setForm({ ...form, footer_address: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#1e293b",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                      Showroom Interactive Google Maps Embed URL (or &lt;iframe&gt;)
                    </label>
                    <input
                      type="text"
                      value={form.showroom_map_embed_url || ""}
                      onChange={(e) => setForm({ ...form, showroom_map_embed_url: e.target.value })}
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "12.5px",
                        fontFamily: "monospace",
                        color: "#1e293b",
                        boxSizing: "border-box",
                      }}
                    />
                    <span style={{ display: "block", marginTop: "4px", fontSize: "11.5px", color: "#64748b" }}>
                      Paste a Google Maps Embed URL or full iframe code — syncs live to the Footer map and Showrooms page map.
                    </span>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                      Store Phone Number (Footer & Header) *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.footer_phone}
                      onChange={(e) => setForm({ ...form, footer_phone: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#1e293b",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                        Direct Call Hotline (সরাসরি কল বাটন নম্বর) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="+8801676900442"
                        value={form.primary_phone}
                        onChange={(e) => setForm({ ...form, primary_phone: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "13px",
                          color: "#1e293b",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                        Official WhatsApp Number (হোয়াটসঅ্যাপ নম্বর) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="+8801676900442"
                        value={form.whatsapp_number}
                        onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "13px",
                          color: "#1e293b",
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                      Store Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.footer_email}
                      onChange={(e) => setForm({ ...form, footer_email: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "13px",
                        color: "#1e293b",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  {/* CURRENT GATEWAY IMAGE & BROWSE UPLOAD */}
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "8px" }}>
                      Current Gateway Image
                    </label>

                    {/* IMAGE PREVIEW BOX */}
                    <div
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: "6px",
                        padding: "16px",
                        maxWidth: "340px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "#ffffff",
                        minHeight: "100px",
                      }}
                    >
                      <img
                        src={resolveSettingImg(form.footer_gateway_img, "https://www.kingletbd.com/storage/images/OM_1760886037KTtGSCGp.png")}
                        alt="Gateway Preview"
                        style={{
                          maxWidth: "321px",
                          maxHeight: "80px",
                          objectFit: "contain",
                          display: "block",
                        }}
                        onError={(e) => {
                          e.currentTarget.src = "/assets/authentic-cards-gateway.png";
                        }}
                      />
                    </div>

                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "6px", marginBottom: "10px" }}>
                      Image Size Should Be 321 x 31.
                    </div>

                    {/* UPLOAD IMAGE / BROWSE BUTTON */}
                    <div style={{ display: "flex", maxWidth: "420px" }}>
                      <input
                        type="text"
                        readOnly
                        placeholder="Upload Image..."
                        value={fileNameDisplay.footer_gateway_img || (form.footer_gateway_img ? form.footer_gateway_img.split("/").pop() : "")}
                        style={{
                          flex: 1,
                          padding: "9px 12px",
                          border: "1px solid #cbd5e1",
                          borderRight: "none",
                          borderTopLeftRadius: "6px",
                          borderBottomLeftRadius: "6px",
                          background: "#f8fafc",
                          fontSize: "13px",
                          color: "#64748b",
                        }}
                      />
                      <button
                        type="button"
                        disabled={uploadingField === "footer_gateway_img"}
                        onClick={() => gatewayImgRef.current && gatewayImgRef.current.click()}
                        style={{
                          padding: "9px 20px",
                          background: "#e2e8f0",
                          border: "1px solid #cbd5e1",
                          borderTopRightRadius: "6px",
                          borderBottomRightRadius: "6px",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#334155",
                          cursor: "pointer",
                        }}
                      >
                        {uploadingField === "footer_gateway_img" ? "Uploading..." : "Browse"}
                      </button>
                      <input
                        type="file"
                        ref={gatewayImgRef}
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleUploadImage(e.target.files[0], "footer_gateway_img");
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <button
                      type="submit"
                      disabled={saving}
                      style={{
                        padding: "10px 32px",
                        background: "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13.5px",
                        fontWeight: 600,
                        cursor: saving ? "wait" : "pointer",
                      }}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}

              {/* PILL 2: SOCIAL LINK */}
              {activeFooterPill === "social" && (
                <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "780px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Facebook Page URL</label>
                    <input
                      type="url"
                      value={form.facebook_url}
                      onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>YouTube Channel URL</label>
                    <input
                      type="text"
                      value={form.youtube_url}
                      onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Instagram Profile URL</label>
                    <input
                      type="url"
                      value={form.instagram_url}
                      onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>WhatsApp Hotline / Order Number</label>
                    <input
                      type="text"
                      value={form.whatsapp_number}
                      onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Twitter / X URL</label>
                    <input
                      type="url"
                      value={form.twitter_url}
                      onChange={(e) => setForm({ ...form, twitter_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>LinkedIn Company URL</label>
                    <input
                      type="url"
                      value={form.linkedin_url}
                      onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>TikTok URL</label>
                    <input
                      type="url"
                      value={form.tiktok_url}
                      onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <button
                      type="submit"
                      disabled={saving}
                      style={{
                        padding: "10px 32px",
                        background: "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13.5px",
                        fontWeight: 600,
                        cursor: saving ? "wait" : "pointer",
                      }}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}

              {/* PILL 3: WORKING DAYS */}
              {activeFooterPill === "working_days" && (
                <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "780px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                      Working Days (Summary Text) *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.working_days_from_to}
                      onChange={(e) => setForm({ ...form, working_days_from_to: e.target.value })}
                      style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                        Friday Hours - Start Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.friday_start}
                        onChange={(e) => setForm({ ...form, friday_start: e.target.value })}
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                        Friday Hours - End Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.friday_end}
                        onChange={(e) => setForm({ ...form, friday_end: e.target.value })}
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                        Saturday to Thursday - Start Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.satureday_start}
                        onChange={(e) => setForm({ ...form, satureday_start: e.target.value })}
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                        Saturday to Thursday - End Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.satureday_end}
                        onChange={(e) => setForm({ ...form, satureday_end: e.target.value })}
                        style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <button
                      type="submit"
                      disabled={saving}
                      style={{
                        padding: "10px 32px",
                        background: "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "13.5px",
                        fontWeight: 600,
                        cursor: saving ? "wait" : "pointer",
                      }}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 1: BASIC INFORMATION */}
          {activeVerticalTab === "basic" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "780px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Brand / Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Primary Theme Color
                  </label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="color"
                      value={form.primary_color || "#EC2226"}
                      onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                      style={{ width: "40px", height: "40px", border: "1px solid #cbd5e1", borderRadius: "6px", padding: 0, cursor: "pointer" }}
                    />
                    <input
                      type="text"
                      value={form.primary_color}
                      onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                      style={{ flex: 1, padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Home Page Browser Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.home_page_title}
                  onChange={(e) => setForm({ ...form, home_page_title: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Brand Tagline / Timber Guarantee
                </label>
                <input
                  type="text"
                  value={form.site_tagline}
                  onChange={(e) => setForm({ ...form, site_tagline: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "14px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Currency Symbol</label>
                  <input
                    type="text"
                    value={form.currency_symbol}
                    onChange={(e) => setForm({ ...form, currency_symbol: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Currency Direction</label>
                  <select
                    value={form.currency_direction}
                    onChange={(e) => setForm({ ...form, currency_direction: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box", background: "#ffffff" }}
                  >
                    <option value="0">Left (৳ 100)</option>
                    <option value="1">Right (100 ৳)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Decimal Separator</label>
                  <input
                    type="text"
                    value={form.decimal_separator}
                    onChange={(e) => setForm({ ...form, decimal_separator: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Thousand Separator</label>
                  <input
                    type="text"
                    value={form.thousand_separator}
                    onChange={(e) => setForm({ ...form, thousand_separator: e.target.value })}
                    style={{ width: "100%", padding: "9px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* Direct Hotlines quick view in Basic */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1.5px solid #e2e8f0" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
                    📞 Direct Call Hotline (সরাসরি কল বাটন নম্বর) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+8801676900442"
                    value={form.primary_phone}
                    onChange={(e) => setForm({ ...form, primary_phone: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box", background: "#ffffff" }}
                  />
                  <span style={{ fontSize: "11px", color: "#64748b" }}>Product page call button dial</span>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#1e293b", marginBottom: "6px" }}>
                    💬 WhatsApp Hotline (হোয়াটসঅ্যাপ নম্বর) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+880 1898-878815"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box", background: "#ffffff" }}
                  />
                  <span style={{ fontSize: "11px", color: "#64748b" }}>Showroom video WhatsApp button</span>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Copyright Text
                </label>
                <textarea
                  rows={3}
                  value={form.copy_right}
                  onChange={(e) => setForm({ ...form, copy_right: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box", resize: "vertical" }}
                />
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: MEDIA */}
          {activeVerticalTab === "media" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "780px" }}>
              {/* LOGO */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Current Logo</label>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "6px", padding: "16px", maxWidth: "260px", background: "#f8fafc", minHeight: "70px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img
                    src={resolveSettingImg(form.logo)}
                    alt="Logo"
                    style={{ maxWidth: "160px", maxHeight: "55px", objectFit: "contain" }}
                    onError={(e) => { e.currentTarget.src = "/assets/kinglet-logo.svg"; }}
                  />
                </div>
                <div style={{ fontSize: "12px", color: "#64748b", margin: "6px 0 8px" }}>Image Size Should Be 160 x 55.</div>
                <div style={{ display: "flex", maxWidth: "420px" }}>
                  <input
                    type="text"
                    readOnly
                    placeholder="Upload Image..."
                    value={fileNameDisplay.logo || (form.logo ? form.logo.split("/").pop() : "")}
                    style={{ flex: 1, padding: "9px 12px", border: "1px solid #cbd5e1", borderRight: "none", borderTopLeftRadius: "6px", borderBottomLeftRadius: "6px", background: "#f8fafc", fontSize: "13px" }}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === "logo"}
                    onClick={() => logoImgRef.current && logoImgRef.current.click()}
                    style={{ padding: "9px 20px", background: "#e2e8f0", border: "1px solid #cbd5e1", borderTopRightRadius: "6px", borderBottomRightRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                  >
                    {uploadingField === "logo" ? "Uploading..." : "Browse"}
                  </button>
                  <input type="file" ref={logoImgRef} accept="image/*" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "logo")} />
                </div>
              </div>

              {/* FAVICON */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Current Favicon</label>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px", maxWidth: "90px", background: "#f8fafc", minHeight: "70px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img
                    src={resolveSettingImg(form.favicon)}
                    alt="Favicon"
                    style={{ maxWidth: "60px", maxHeight: "60px", objectFit: "contain" }}
                    onError={(e) => { e.currentTarget.src = "/favicon.ico"; }}
                  />
                </div>
                <div style={{ fontSize: "12px", color: "#64748b", margin: "6px 0 8px" }}>Image Size Should Be 60 x 60.</div>
                <div style={{ display: "flex", maxWidth: "420px" }}>
                  <input
                    type="text"
                    readOnly
                    placeholder="Upload Image..."
                    value={fileNameDisplay.favicon || (form.favicon ? form.favicon.split("/").pop() : "")}
                    style={{ flex: 1, padding: "9px 12px", border: "1px solid #cbd5e1", borderRight: "none", borderTopLeftRadius: "6px", borderBottomLeftRadius: "6px", background: "#f8fafc", fontSize: "13px" }}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === "favicon"}
                    onClick={() => faviconImgRef.current && faviconImgRef.current.click()}
                    style={{ padding: "9px 20px", background: "#e2e8f0", border: "1px solid #cbd5e1", borderTopRightRadius: "6px", borderBottomRightRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                  >
                    {uploadingField === "favicon" ? "Uploading..." : "Browse"}
                  </button>
                  <input type="file" ref={faviconImgRef} accept="image/*" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "favicon")} />
                </div>
              </div>

              {/* PRELOADER */}
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Current Loader Image</label>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: "6px", padding: "12px", maxWidth: "90px", background: "#f8fafc", minHeight: "70px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <img
                    src={resolveSettingImg(form.loader)}
                    alt="Loader"
                    style={{ maxWidth: "60px", maxHeight: "60px", objectFit: "contain" }}
                  />
                </div>
                <div style={{ fontSize: "12px", color: "#64748b", margin: "6px 0 8px" }}>Image Size Should Be 60 x 60.</div>
                <div style={{ display: "flex", maxWidth: "420px" }}>
                  <input
                    type="text"
                    readOnly
                    placeholder="Upload Image..."
                    value={fileNameDisplay.loader || (form.loader ? form.loader.split("/").pop() : "")}
                    style={{ flex: 1, padding: "9px 12px", border: "1px solid #cbd5e1", borderRight: "none", borderTopLeftRadius: "6px", borderBottomLeftRadius: "6px", background: "#f8fafc", fontSize: "13px" }}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === "loader"}
                    onClick={() => loaderImgRef.current && loaderImgRef.current.click()}
                    style={{ padding: "9px 20px", background: "#e2e8f0", border: "1px solid #cbd5e1", borderTopRightRadius: "6px", borderBottomRightRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                  >
                    {uploadingField === "loader" ? "Uploading..." : "Browse"}
                  </button>
                  <input type="file" ref={loaderImgRef} accept="image/*" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "loader")} />
                </div>

                <div style={{ marginTop: "12px" }}>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#334155", marginBottom: "4px" }}>Loader Status</label>
                  <select
                    value={form.is_loader}
                    onChange={(e) => setForm({ ...form, is_loader: e.target.value })}
                    style={{ width: "200px", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff" }}
                  >
                    <option value="0">Inactive (0)</option>
                    <option value="1">Active (1)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: SEO */}
          {activeVerticalTab === "seo" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "780px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Meta Keywords
                </label>
                <textarea
                  rows={3}
                  value={form.meta_keywords}
                  onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Meta Description
                </label>
                <textarea
                  rows={4}
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Google Search Console Verification Tag / Content Token
                </label>
                <input
                  type="text"
                  placeholder="e.g. google-site-verification=abcdef12345"
                  value={form.google_search_console_tag}
                  onChange={(e) => setForm({ ...form, google_search_console_tag: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>Meta Share Image</label>
                <div style={{ display: "flex", maxWidth: "420px" }}>
                  <input
                    type="text"
                    readOnly
                    placeholder="Upload Image..."
                    value={fileNameDisplay.meta_image || (form.meta_image ? form.meta_image.split("/").pop() : "")}
                    style={{ flex: 1, padding: "9px 12px", border: "1px solid #cbd5e1", borderRight: "none", borderTopLeftRadius: "6px", borderBottomLeftRadius: "6px", background: "#f8fafc", fontSize: "13px" }}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === "meta_image"}
                    onClick={() => metaImgRef.current && metaImgRef.current.click()}
                    style={{ padding: "9px 20px", background: "#e2e8f0", border: "1px solid #cbd5e1", borderTopRightRadius: "6px", borderBottomRightRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                  >
                    {uploadingField === "meta_image" ? "Uploading..." : "Browse"}
                  </button>
                  <input type="file" ref={metaImgRef} accept="image/*" style={{ display: "none" }} onChange={(e) => e.target.files?.[0] && handleUploadImage(e.target.files[0], "meta_image")} />
                </div>
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: CUSTOM CSS */}
          {activeVerticalTab === "custom_css" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "780px" }}>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "12px 16px", borderRadius: "6px", fontSize: "12.5px", color: "#475569" }}>
                💡 <strong>Dynamic CSS Injection:</strong> Any custom CSS styles written here will be instantly injected into the storefront <code style={{ background: "#e2e8f0", padding: "2px 4px", borderRadius: "4px" }}>&lt;head&gt;</code> tag in real time across the website.
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Custom CSS Editor
                </label>
                <textarea
                  rows={14}
                  placeholder="/* e.g. .kinglet-authentic-footer { background: #0f172a !important; } */"
                  value={form.custom_css}
                  onChange={(e) => setForm({ ...form, custom_css: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "14px",
                    fontFamily: "'Courier New', Courier, monospace",
                    fontSize: "13px",
                    background: "#0f172a",
                    color: "#38bdf8",
                    border: "1px solid #334155",
                    borderRadius: "6px",
                    boxSizing: "border-box",
                    lineHeight: "1.5",
                  }}
                />
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: SCRIPTS */}
          {activeVerticalTab === "scripts" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "780px" }}>
              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Google Analytics Measurement ID (GA4) / Tracking ID
                </label>
                <input
                  type="text"
                  placeholder="UA-106757798-1 or G-XXXXXXXXXX"
                  value={form.google_analytics_id}
                  onChange={(e) => setForm({ ...form, google_analytics_id: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Facebook Pixel Script / Tag
                </label>
                <textarea
                  rows={4}
                  placeholder="<!-- Meta Pixel Code -->"
                  value={form.facebook_pixel}
                  onChange={(e) => setForm({ ...form, facebook_pixel: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Google AdSense Code
                </label>
                <textarea
                  rows={3}
                  value={form.google_adsense}
                  onChange={(e) => setForm({ ...form, google_adsense: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 6: SHOP & CHECKOUT PAGE */}
          {activeVerticalTab === "shop" && (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "780px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Minimum Catalog Filter Price (৳)
                  </label>
                  <input
                    type="number"
                    value={form.min_price}
                    onChange={(e) => setForm({ ...form, min_price: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Maximum Catalog Filter Price (৳)
                  </label>
                  <input
                    type="number"
                    value={form.max_price}
                    onChange={(e) => setForm({ ...form, max_price: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                  Mandatory COD Security Advance Amount (৳ BDT)
                </label>
                <input
                  type="number"
                  value={form.cod_security_advance_bdt}
                  onChange={(e) => setForm({ ...form, cod_security_advance_bdt: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
                <span style={{ fontSize: "11.5px", color: "#64748b", marginTop: "4px", display: "block" }}>
                  Advance deposit required via bKash / Bank transfer before factory dispatch for Cash on Delivery orders.
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Guest Checkout
                  </label>
                  <select
                    value={form.is_guest_checkout}
                    onChange={(e) => setForm({ ...form, is_guest_checkout: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff", boxSizing: "border-box" }}
                  >
                    <option value="1">Enabled</option>
                    <option value="0">Disabled (Requires Login)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
                    Single Page Checkout
                  </label>
                  <select
                    value={form.is_single_checkout}
                    onChange={(e) => setForm({ ...form, is_single_checkout: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#ffffff", boxSizing: "border-box" }}
                  >
                    <option value="1">Enabled (One-Step Frictionless)</option>
                    <option value="0">Disabled (Multi-Step)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: "12px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 32px",
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    cursor: saving ? "wait" : "pointer",
                  }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// 2. HOME NOTICE SCROLLER TAB
// ----------------------------------------------------------------------
