import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Gift,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ExternalLink,
  Upload,
  X,
  Check,
  AlertTriangle,
  Image as ImageIcon,
  Save,
} from "lucide-react";
import { adminAuthService } from "../../../utils/adminAuthService";
import { getSettingValue } from "../../../utils/siteSettings";
import { parseOffersPageConfig } from "../../../utils/offersConfig";

const EMPTY_PKG_FORM = {
  id: "",
  title: "",
  category: "Bedroom Package",
  tag: "",
  description: "",
  priceBDT: "",
  oldPriceBDT: "",
  image: "",
  itemsText: "",
  isActive: true,
};

export function PackagesPageTab({ settings, onSave, saving }) {
  const [config, setConfig] = useState(() =>
    parseOffersPageConfig(getSettingValue(settings, "offers_page_config", ""))
  );

  // Hero banner image upload state
  const heroImgInputRef = useRef(null);
  const [heroUploading, setHeroUploading] = useState(false);

  // Package create/edit modal state
  const [isPkgModalOpen, setIsPkgModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [pkgForm, setPkgForm] = useState(EMPTY_PKG_FORM);
  const [pkgUploading, setPkgUploading] = useState(false);
  const [pkgUploadError, setPkgUploadError] = useState(null);
  const [showManualImgUrl, setShowManualImgUrl] = useState(false);
  const pkgImgInputRef = useRef(null);

  const persistConfig = (nextConfig, msg = "Bridal & Packages page saved successfully!") => {
    setConfig(nextConfig);
    onSave({ offers_page_config: JSON.stringify(nextConfig) }, msg);
  };

  const uploadAdminImage = async (file, folder = "packages") => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(String(file.type || "").toLowerCase())) {
      throw new Error("Please select a valid image file (JPG, PNG, WebP, or AVIF).");
    }
    if (file.size > 25 * 1024 * 1024) {
      throw new Error("Image file size exceeds 25MB limit.");
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);
    formData.append("title", file.name);

    const token = adminAuthService.getToken();
    const res = await fetch("/api/v1/admin/uploads/banner", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || "Image upload failed.");
    }
    return json.data?.originalUrl || json.data?.url || json.data?.largeUrl;
  };

  const handleHeroBgSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroUploading(true);
    try {
      const url = await uploadAdminImage(file, "packages");
      setConfig((prev) => ({ ...prev, heroBannerImage: url }));
    } catch (err) {
      alert(err.message || "Failed to upload hero background image.");
    } finally {
      setHeroUploading(false);
      e.target.value = "";
    }
  };

  const handlePkgImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPkgUploadError(null);
    setPkgUploading(true);
    const localPreview = URL.createObjectURL(file);
    setPkgForm((prev) => ({ ...prev, image: localPreview }));

    try {
      const uploadedUrl = await uploadAdminImage(file, "packages");
      setPkgForm((prev) => ({ ...prev, image: uploadedUrl }));
    } catch (err) {
      setPkgUploadError(err.message || "Failed to upload package image.");
    } finally {
      setPkgUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const openAddPackage = () => {
    setEditingIndex(null);
    setPkgUploadError(null);
    setShowManualImgUrl(false);
    setPkgForm(EMPTY_PKG_FORM);
    setIsPkgModalOpen(true);
  };

  const openEditPackage = (pkg, idx) => {
    setEditingIndex(idx);
    setPkgUploadError(null);
    setShowManualImgUrl(false);
    setPkgForm({
      id: pkg.id || "",
      title: pkg.title || "",
      category: pkg.category || "Bedroom Package",
      tag: pkg.tag || "",
      description: pkg.description || "",
      priceBDT: pkg.priceBDT !== undefined ? String(pkg.priceBDT) : "",
      oldPriceBDT: pkg.oldPriceBDT !== undefined && Number(pkg.oldPriceBDT) > 0 ? String(pkg.oldPriceBDT) : "",
      image: pkg.image || "",
      itemsText: Array.isArray(pkg.itemsIncluded) ? pkg.itemsIncluded.join("\n") : "",
      isActive: pkg.isActive !== false,
    });
    setIsPkgModalOpen(true);
  };

  const handleSavePackageModal = (e) => {
    e.preventDefault();
    if (pkgUploading) {
      alert("Please wait for the package image upload to finish.");
      return;
    }
    if (!pkgForm.image || pkgForm.image.startsWith("blob:")) {
      alert("Please upload a package product image (or enter an image URL) first.");
      return;
    }
    const priceNum = Number(pkgForm.priceBDT) || 0;
    const oldPriceNum = Number(pkgForm.oldPriceBDT) || 0;
    if (priceNum <= 0) {
      alert("Please enter a valid positive package price (BDT).");
      return;
    }

    const itemsIncluded = pkgForm.itemsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const slugId =
      pkgForm.id ||
      `${pkgForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32)}-${Date.now().toString(36)}`;

    const autoSavings =
      oldPriceNum > priceNum ? `Save ৳${(oldPriceNum - priceNum).toLocaleString()}` : "";

    const newPkg = {
      id: slugId,
      title: pkgForm.title.trim(),
      category: pkgForm.category.trim() || "Room Package",
      tag: pkgForm.tag.trim() || autoSavings || "Package Deal",
      description: pkgForm.description.trim(),
      priceBDT: priceNum,
      oldPriceBDT: oldPriceNum,
      image: pkgForm.image.trim(),
      itemsIncluded,
      isActive: pkgForm.isActive !== false,
    };

    const nextPackages = [...config.packages];
    if (editingIndex !== null && editingIndex >= 0 && editingIndex < nextPackages.length) {
      nextPackages[editingIndex] = newPkg;
    } else {
      nextPackages.push(newPkg);
    }

    persistConfig(
      { ...config, packages: nextPackages },
      editingIndex !== null ? "Package suite updated & published!" : "New package suite added & published!"
    );
    setIsPkgModalOpen(false);
    setEditingIndex(null);
    setPkgForm(EMPTY_PKG_FORM);
  };

  const handleDeletePackage = (idx) => {
    const target = config.packages[idx];
    if (!window.confirm(`Remove "${target?.title || "this package"}" from /offers?`)) return;
    const nextPackages = config.packages.filter((_, i) => i !== idx);
    persistConfig({ ...config, packages: nextPackages }, "Package removed from Bridal & Packages page.");
  };

  const handleTogglePackageActive = (idx) => {
    const nextPackages = config.packages.map((p, i) =>
      i === idx ? { ...p, isActive: p.isActive === false } : p
    );
    persistConfig({ ...config, packages: nextPackages }, "Package visibility updated.");
  };

  const handleMovePackage = (idx, dir) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= config.packages.length) return;
    const nextPackages = [...config.packages];
    [nextPackages[idx], nextPackages[swapIdx]] = [nextPackages[swapIdx], nextPackages[idx]];
    persistConfig({ ...config, packages: nextPackages }, "Package display order updated.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top Action Header */}
      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 4px", display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Gift size={19} style={{ color: "#ec2226" }} />
            Bridal & Furniture Packages Page (/offers)
          </h2>
          <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>
            Customize the full /offers campaign banner, headings, SEO metadata, and upload/manage bundle package suites.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <Link
            to="/offers"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "8px 14px",
              background: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              color: "#0f172a",
              fontSize: "12.5px",
              fontWeight: 700,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <ExternalLink size={14} /> View /offers Live
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistConfig(config, "All Bridal & Packages page settings saved!")}
            style={{
              padding: "9px 18px",
              background: saving ? "#94a3b8" : "#0f172a",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Save size={14} /> {saving ? "Saving..." : "Save Page Settings"}
          </button>
        </div>
      </div>

      {/* SECTION 1: TOP CAMPAIGN HERO & PAGE COPY SETTINGS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "20px" }}>
        {/* Left Column: Campaign Hero Banner */}
        <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f1f5f9", paddingBottom: "10px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              1. Top Hero Campaign Banner
            </h3>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: "#334155", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={config.heroEnabled !== false}
                onChange={(e) => setConfig({ ...config, heroEnabled: e.target.checked })}
              />
              Show Banner
            </label>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Top Pill Badge</label>
            <input
              type="text"
              value={config.heroBadge}
              onChange={(e) => setConfig({ ...config, heroBadge: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Main Hero Title (H1)</label>
            <input
              type="text"
              value={config.heroTitle}
              onChange={(e) => setConfig({ ...config, heroTitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Hero Subtitle / Campaign Summary</label>
            <textarea
              rows={2}
              value={config.heroSubtitle}
              onChange={(e) => setConfig({ ...config, heroSubtitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box", resize: "vertical" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Gradient Start Color</label>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <input
                  type="color"
                  value={config.heroBgStart || "#ec2226"}
                  onChange={(e) => setConfig({ ...config, heroBgStart: e.target.value })}
                  style={{ width: "36px", height: "34px", padding: "2px", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
                />
                <input
                  type="text"
                  value={config.heroBgStart || "#ec2226"}
                  onChange={(e) => setConfig({ ...config, heroBgStart: e.target.value })}
                  style={{ width: "100%", padding: "7px 9px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", fontFamily: "monospace" }}
                />
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Gradient End Color</label>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <input
                  type="color"
                  value={config.heroBgEnd || "#b91c1c"}
                  onChange={(e) => setConfig({ ...config, heroBgEnd: e.target.value })}
                  style={{ width: "36px", height: "34px", padding: "2px", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
                />
                <input
                  type="text"
                  value={config.heroBgEnd || "#b91c1c"}
                  onChange={(e) => setConfig({ ...config, heroBgEnd: e.target.value })}
                  style={{ width: "100%", padding: "7px 9px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", fontFamily: "monospace" }}
                />
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>
              Optional Hero Background Photo
            </label>
            <input
              ref={heroImgInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
              style={{ display: "none" }}
              onChange={handleHeroBgSelect}
            />
            <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={heroUploading}
                onClick={() => heroImgInputRef.current?.click()}
                style={{ padding: "7px 12px", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", color: "#0f172a" }}
              >
                <Upload size={13} /> {heroUploading ? "Uploading..." : "Upload Background Photo"}
              </button>
              {config.heroBannerImage && (
                <>
                  <span style={{ fontSize: "11px", color: "#16a34a", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Check size={13} /> Custom Photo Active
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, heroBannerImage: "" })}
                    style={{ padding: "5px 8px", background: "#fee2e2", border: "1px solid #fecaca", borderRadius: "6px", color: "#b91c1c", fontSize: "11px", fontWeight: 700, cursor: "pointer" }}
                  >
                    Clear Photo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Section Headings, Visibility & SEO */}
        <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a", margin: 0, borderBottom: "1px solid #f1f5f9", paddingBottom: "10px" }}>
            2. Section Headings, Layout & SEO
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Section Eyebrow Label</label>
              <input
                type="text"
                value={config.sectionEyebrow}
                onChange={(e) => setConfig({ ...config, sectionEyebrow: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Card Order CTA Text</label>
              <input
                type="text"
                value={config.ctaButtonText}
                onChange={(e) => setConfig({ ...config, ctaButtonText: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Packages Section Heading</label>
            <input
              type="text"
              value={config.sectionTitle}
              onChange={(e) => setConfig({ ...config, sectionTitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Packages Section Subtitle</label>
            <input
              type="text"
              value={config.sectionSubtitle}
              onChange={(e) => setConfig({ ...config, sectionSubtitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", padding: "6px 0" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12.5px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={config.showPackagesSection !== false}
                onChange={(e) => setConfig({ ...config, showPackagesSection: e.target.checked })}
              />
              Show Room Packages Grid
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12.5px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={config.showFlashSaleSection !== false}
                onChange={(e) => setConfig({ ...config, showFlashSaleSection: e.target.checked })}
              />
              Show Flash Sale Products Grid
            </label>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Flash Sale Section Title</label>
            <input
              type="text"
              value={config.flashSaleTitle}
              onChange={(e) => setConfig({ ...config, flashSaleTitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Page SEO Title</label>
            <input
              type="text"
              value={config.seoTitle}
              onChange={(e) => setConfig({ ...config, seoTitle: e.target.value })}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", boxSizing: "border-box" }}
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: PACKAGE SUITES / PRODUCTS MANAGER */}
      <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", margin: "0 0 3px" }}>
              3. Package Suites & Bundle Products ({config.packages.length})
            </h3>
            <span style={{ fontSize: "12.5px", color: "#64748b" }}>
              Upload package photos, edit bundle pricing & included furniture pieces, reorder, or remove packages anytime.
            </span>
          </div>
          <button
            type="button"
            onClick={openAddPackage}
            style={{
              padding: "9px 16px",
              background: "#ec2226",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Plus size={15} /> Add New Package Suite
          </button>
        </div>

        {config.packages.length === 0 ? (
          <div style={{ padding: "36px 20px", textAlign: "center", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "10px", color: "#475569" }}>
            <Gift size={28} style={{ color: "#94a3b8", marginBottom: "8px" }} />
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", marginBottom: "4px" }}>
              No Package Suites Configured
            </div>
            <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>
              Click <strong>+ Add New Package Suite</strong> above to upload and publish your first Bridal or Room Package.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
            {config.packages.map((pkg, idx) => (
              <div
                key={pkg.id || idx}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  overflow: "hidden",
                  background: pkg.isActive === false ? "#f8fafc" : "#ffffff",
                  opacity: pkg.isActive === false ? 0.72 : 1,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ position: "relative", height: "160px", background: "#0f172a" }}>
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/furniture-placeholder.svg";
                    }}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  {pkg.tag && (
                    <span style={{ position: "absolute", top: "10px", left: "10px", background: "#ec2226", color: "#fff", fontSize: "11px", fontWeight: 800, padding: "3px 8px", borderRadius: "5px" }}>
                      {pkg.tag}
                    </span>
                  )}
                  <span style={{ position: "absolute", top: "10px", right: "10px", background: pkg.isActive === false ? "#475569" : "#16a34a", color: "#fff", fontSize: "10px", fontWeight: 800, padding: "3px 8px", borderRadius: "5px" }}>
                    {pkg.isActive === false ? "HIDDEN" : "LIVE"}
                  </span>
                </div>

                <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px", flexGrow: 1, justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                      {pkg.category}
                    </div>
                    <h4 style={{ fontSize: "14.5px", fontWeight: 800, color: "#0f172a", margin: "2px 0 6px" }}>
                      {pkg.title}
                    </h4>
                    <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px", lineHeight: 1.45 }}>
                      {pkg.description}
                    </p>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                      <span style={{ fontSize: "17px", fontWeight: 900, color: "#ec2226" }}>
                        ৳{Number(pkg.priceBDT || 0).toLocaleString()}
                      </span>
                      {Number(pkg.oldPriceBDT) > Number(pkg.priceBDT) && (
                        <span style={{ fontSize: "12px", color: "#94a3b8", textDecoration: "line-through" }}>
                          ৳{Number(pkg.oldPriceBDT).toLocaleString()}
                        </span>
                      )}
                    </div>
                    {Array.isArray(pkg.itemsIncluded) && pkg.itemsIncluded.length > 0 && (
                      <div style={{ fontSize: "11px", color: "#64748b", marginTop: "6px" }}>
                        Includes {pkg.itemsIncluded.length} item(s): {pkg.itemsIncluded.slice(0, 2).join(", ")}
                        {pkg.itemsIncluded.length > 2 ? "..." : ""}
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", paddingTop: "8px", borderTop: "1px solid #f1f5f9", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => openEditPackage(pkg, idx)}
                      style={{ padding: "5px 10px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "5px", fontSize: "11.5px", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Pencil size={11} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePackageActive(idx)}
                      style={{ padding: "5px 9px", background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "5px", fontSize: "11.5px", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      {pkg.isActive === false ? <Eye size={11} /> : <EyeOff size={11} />}
                      {pkg.isActive === false ? "Show" : "Hide"}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePackage(idx, -1)}
                      title="Move Left / Up"
                      style={{ padding: "5px 7px", background: "#fff", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "5px", cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.45 : 1 }}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.packages.length - 1}
                      onClick={() => handleMovePackage(idx, 1)}
                      title="Move Right / Down"
                      style={{ padding: "5px 7px", background: "#fff", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "5px", cursor: idx === config.packages.length - 1 ? "not-allowed" : "pointer", opacity: idx === config.packages.length - 1 ? 0.45 : 1 }}
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePackage(idx)}
                      style={{ marginLeft: "auto", padding: "5px 9px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "5px", fontSize: "11.5px", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PACKAGE ADD / EDIT MODAL */}
      {isPkgModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "#ffffff", borderRadius: "14px", padding: "24px", width: "100%", maxWidth: "560px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.15)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "17px", fontWeight: 800, color: "#0f172a", margin: 0, display: "inline-flex", alignItems: "center", gap: "8px" }}>
                {editingIndex !== null ? <Pencil size={17} /> : <Plus size={18} />}
                {editingIndex !== null ? "Edit Furniture Package Suite" : "Add New Furniture Package Suite"}
              </h3>
              <button
                type="button"
                onClick={() => { setIsPkgModalOpen(false); setEditingIndex(null); }}
                aria-label="Close modal"
                style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: "4px" }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePackageModal} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {/* Image Upload */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 700, color: "#1e293b" }}>Package Suite Image *</label>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>JPG / PNG / WebP • Auto-4K WebP</span>
                </div>
                <input
                  ref={pkgImgInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
                  style={{ display: "none" }}
                  onChange={handlePkgImageSelect}
                />

                {pkgForm.image ? (
                  <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ position: "relative", height: "160px", background: "#0f172a" }}>
                      <img src={pkgForm.image} alt="Package preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      {pkgUploading && (
                        <div style={{ position: "absolute", inset: 0, background: "rgba(15,23,42,0.78)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", gap: "8px" }}>
                          <div style={{ width: "22px", height: "22px", border: "3px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                          <span style={{ fontSize: "12px", fontWeight: 700 }}>Uploading high-res image...</span>
                        </div>
                      )}
                    </div>
                    <div style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc" }}>
                      <button
                        type="button"
                        onClick={() => pkgImgInputRef.current?.click()}
                        style={{ padding: "5px 10px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "11.5px", fontWeight: 700, cursor: "pointer" }}
                      >
                        Replace Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setPkgForm({ ...pkgForm, image: "" })}
                        style={{ padding: "5px 10px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: "6px", fontSize: "11.5px", fontWeight: 700, cursor: "pointer" }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => pkgImgInputRef.current?.click()}
                    style={{ border: "2px dashed #cbd5e1", borderRadius: "10px", padding: "20px", textAlign: "center", cursor: "pointer", background: "#f8fafc" }}
                  >
                    <ImageIcon size={26} style={{ color: "#64748b", marginBottom: "6px" }} />
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>Click to Upload Package Photo from Computer</div>
                    <div style={{ fontSize: "11.5px", color: "#64748b" }}>Supports JPG, JPEG, PNG, WebP (Max 25MB)</div>
                  </div>
                )}

                {pkgUploadError && (
                  <div style={{ marginTop: "6px", fontSize: "12px", color: "#dc2626", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <AlertTriangle size={13} /> {pkgUploadError}
                  </div>
                )}

                <div style={{ marginTop: "6px" }}>
                  <button
                    type="button"
                    onClick={() => setShowManualImgUrl(!showManualImgUrl)}
                    style={{ background: "none", border: "none", padding: 0, fontSize: "11.5px", color: "#64748b", textDecoration: "underline", cursor: "pointer" }}
                  >
                    {showManualImgUrl ? "Hide manual URL input" : "Or paste image URL manually"}
                  </button>
                  {showManualImgUrl && (
                    <input
                      type="text"
                      value={pkgForm.image}
                      onChange={(e) => setPkgForm({ ...pkgForm, image: e.target.value })}
                      placeholder="https://... or /images/catalog/..."
                      style={{ marginTop: "6px", width: "100%", padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", boxSizing: "border-box" }}
                    />
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Package Suite Title *</label>
                <input
                  type="text"
                  required
                  value={pkgForm.title}
                  onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
                  placeholder="e.g. Royal Mahogany Bridal Bedroom Suite"
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Package Category</label>
                  <input
                    type="text"
                    value={pkgForm.category}
                    onChange={(e) => setPkgForm({ ...pkgForm, category: e.target.value })}
                    placeholder="e.g. Bedroom Package"
                    style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Savings / Offer Badge Tag</label>
                  <input
                    type="text"
                    value={pkgForm.tag}
                    onChange={(e) => setPkgForm({ ...pkgForm, tag: e.target.value })}
                    placeholder="Auto-calculated or e.g. Save ৳25,000"
                    style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Package Offer Price (BDT) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={pkgForm.priceBDT}
                    onChange={(e) => setPkgForm({ ...pkgForm, priceBDT: e.target.value })}
                    placeholder="e.g. 145000"
                    style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Regular / Old Price (BDT)</label>
                  <input
                    type="number"
                    min="0"
                    value={pkgForm.oldPriceBDT}
                    onChange={(e) => setPkgForm({ ...pkgForm, oldPriceBDT: e.target.value })}
                    placeholder="e.g. 170000"
                    style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>Suite Description</label>
                <textarea
                  rows={2}
                  value={pkgForm.description}
                  onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
                  placeholder="Describe the wood grade, design theme, and suite highlights..."
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "4px", color: "#334155" }}>
                  Pieces Included in this Suite (one item per line)
                </label>
                <textarea
                  rows={4}
                  value={pkgForm.itemsText}
                  onChange={(e) => setPkgForm({ ...pkgForm, itemsText: e.target.value })}
                  placeholder={"Grain Craft King Bed\nSunflora 4-Door Almirah\nTallinn Dressing Table & Stool\n2x Opulence Bedside Tables"}
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12.5px", boxSizing: "border-box", fontFamily: "inherit" }}
                />
              </div>

              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "12.5px", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={pkgForm.isActive !== false}
                  onChange={(e) => setPkgForm({ ...pkgForm, isActive: e.target.checked })}
                />
                Visible / Live on Storefront (/offers)
              </label>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => { setIsPkgModalOpen(false); setEditingIndex(null); }}
                  style={{ padding: "9px 14px", border: "1px solid #cbd5e1", background: "#fff", borderRadius: "7px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pkgUploading}
                  style={{ padding: "9px 18px", border: "none", background: pkgUploading ? "#94a3b8" : "#ec2226", color: "#fff", borderRadius: "7px", fontSize: "13px", fontWeight: 700, cursor: pkgUploading ? "not-allowed" : "pointer" }}
                >
                  {editingIndex !== null ? "Update Package" : "Publish Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
