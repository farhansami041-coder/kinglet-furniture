import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Gift, ArrowRight, Check } from "lucide-react";
import { PRODUCTS } from "../data/kingletData";
import { productService } from "../utils/productService";
import { useContactSettings } from "../utils/siteSettings";
import { parseOffersPageConfig } from "../utils/offersConfig";
import KingletProductCardImage from "../components/Products/KingletProductCardImage";
import KingletSEO from "../components/Common/KingletSEO";

export default function OffersPage({ onAddToCart }) {
  const navigate = useNavigate();
  const { cleanWhatsapp } = useContactSettings();
  const [saleProducts, setSaleProducts] = useState(() => PRODUCTS.filter((p) => Boolean(p.isOffer)));
  const [liveProducts, setLiveProducts] = useState(PRODUCTS);

  const [rawSettings, setRawSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kinglet_site_settings") || "{}");
    } catch {
      return {};
    }
  });

  // Sync page content & packages live from backend CMS settings
  useEffect(() => {
    let isMounted = true;
    const handleSettingsUpdate = (e) => {
      if (e?.detail) setRawSettings(e.detail);
    };
    const handleStorage = (e) => {
      if (e.key === "kinglet_site_settings" && e.newValue) {
        try {
          setRawSettings(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("kinglet_settings_updated", handleSettingsUpdate);
    window.addEventListener("storage", handleStorage);

    fetch(`/api/v1/cms/settings?ts=${Date.now()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (isMounted && json?.success && json?.data) {
          setRawSettings(json.data);
          try {
            localStorage.setItem("kinglet_site_settings", JSON.stringify(json.data));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => null);

    return () => {
      isMounted = false;
      window.removeEventListener("kinglet_settings_updated", handleSettingsUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const pageConfig = useMemo(
    () => parseOffersPageConfig(rawSettings?.offers_page_config),
    [rawSettings?.offers_page_config]
  );

  const visiblePackages = useMemo(
    () => pageConfig.packages.filter((p) => p.isActive !== false),
    [pageConfig.packages]
  );

  useEffect(() => {
    let isMounted = true;
    const fetchLiveProducts = () => {
      productService.getProducts({ limit: 250 }).then((res) => {
        if (isMounted && res.products && res.products.length > 0) {
          setLiveProducts(res.products);
          const markedOffers = res.products.filter((p) => Boolean(p.isOffer));
          setSaleProducts(markedOffers);
        }
      });
    };

    fetchLiveProducts();

    const handleUpdate = () => fetchLiveProducts();
    window.addEventListener("kinglet:products-updated", handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("kinglet:products-updated", handleUpdate);
    };
  }, []);

  const heroBgStyle = pageConfig.heroBannerImage
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.72) 0%, rgba(185, 28, 28, 0.65) 100%), url(${pageConfig.heroBannerImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        background: `linear-gradient(135deg, ${pageConfig.heroBgStart || "#ec2226"} 0%, ${
          pageConfig.heroBgEnd || "#b91c1c"
        } 100%)`,
      };

  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh", paddingBottom: "70px" }}>
      <KingletSEO
        title={pageConfig.seoTitle}
        description={pageConfig.seoDescription}
        keywords="furniture offers Bangladesh, bridal furniture package BD, wooden bedroom set discount, mahogany deals, Kinglet packages"
        canonicalUrl="https://www.kingletbd.com/offers"
      />

      {/* Customizable Hero Campaign Banner */}
      {pageConfig.heroEnabled !== false && (
        <div
          style={{
            ...heroBgStyle,
            color: "#ffffff",
            padding: "50px 0 45px",
            textAlign: "center",
          }}
        >
          <div className="container">
            {pageConfig.heroBadge && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.2)", padding: "4px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700", marginBottom: "12px" }}>
                <Gift size={14} /> {pageConfig.heroBadge}
              </div>
            )}
            <h1 style={{ fontSize: "36px", fontWeight: "900", margin: "0 0 10px", letterSpacing: "-0.5px" }}>
              {pageConfig.heroTitle}
            </h1>
            {pageConfig.heroSubtitle && (
              <p style={{ color: "rgba(255,255,255,0.9)", maxWidth: "600px", margin: "0 auto", fontSize: "15px" }}>
                {pageConfig.heroSubtitle}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="container" style={{ paddingTop: "40px" }}>
        {/* Curated Room & Bridal Packages */}
        {pageConfig.showPackagesSection !== false && (
          <div style={{ marginBottom: "50px" }}>
            <div style={{ textAlign: "center", marginBottom: "28px" }}>
              {pageConfig.sectionEyebrow && (
                <span style={{ color: "#ec2226", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>
                  {pageConfig.sectionEyebrow}
                </span>
              )}
              <h2 style={{ fontSize: "26px", fontWeight: "800", color: "#111827", margin: "6px 0" }}>
                {pageConfig.sectionTitle}
              </h2>
              {pageConfig.sectionSubtitle && (
                <p style={{ color: "#6b7280", fontSize: "14px", margin: 0 }}>
                  {pageConfig.sectionSubtitle}
                </p>
              )}
            </div>

            {visiblePackages.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center", background: "#ffffff", borderRadius: "12px", border: "1px dashed #cbd5e1", color: "#64748b" }}>
                No furniture packages are currently published. Check back soon or explore our individual offers below.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "25px" }}>
                {visiblePackages.map((pkg) => (
                  <div key={pkg.id} style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e5e7eb", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}>
                    <div style={{ position: "relative", height: "220px", overflow: "hidden" }}>
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        width="400"
                        height="220"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/furniture-placeholder.svg";
                        }}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      {pkg.tag && (
                        <span style={{ position: "absolute", top: "12px", left: "12px", background: "#ec2226", color: "#ffffff", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: "800" }}>
                          {pkg.tag}
                        </span>
                      )}
                    </div>

                    <div style={{ padding: "20px", display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-between" }}>
                      <div>
                        <span style={{ fontSize: "11px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase" }}>{pkg.category}</span>
                        <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#111827", margin: "4px 0 10px" }}>{pkg.title}</h3>
                        {pkg.description && (
                          <p style={{ fontSize: "13px", color: "#4b5563", margin: "0 0 14px", lineHeight: "1.5" }}>{pkg.description}</p>
                        )}

                        {Array.isArray(pkg.itemsIncluded) && pkg.itemsIncluded.length > 0 && (
                          <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "16px" }}>
                            <div style={{ fontSize: "11px", fontWeight: "700", color: "#0f172a", marginBottom: "6px" }}>Pieces Included in this Suite:</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                              {pkg.itemsIncluded.map((item, idx) => (
                                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#334155" }}>
                                  <Check size={13} color="#16a34a" /> {item}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "14px" }}>
                          <span style={{ fontSize: "24px", fontWeight: "900", color: "#ec2226" }}>৳{Number(pkg.priceBDT || 0).toLocaleString()}</span>
                          {Number(pkg.oldPriceBDT) > Number(pkg.priceBDT) && (
                            <span style={{ fontSize: "15px", color: "#9ca3af", textDecoration: "line-through" }}>৳{Number(pkg.oldPriceBDT).toLocaleString()}</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const matchedPieces = [];
                            for (const label of pkg.itemsIncluded || []) {
                              const token = label.toLowerCase().replace(/^2x\s+/, "").split(" ").slice(0, 2).join(" ");
                              const match = liveProducts.find(
                                (p) =>
                                  p.name?.toLowerCase().includes(token) &&
                                  !matchedPieces.some((m) => m.id === p.id)
                              );
                              if (match) matchedPieces.push(match);
                            }
                            if (matchedPieces.length > 0 && onAddToCart) {
                              matchedPieces.forEach((piece) => onAddToCart(piece, 1));
                              navigate("/checkout");
                              return;
                            }
                            window.open(
                              `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                                `Hello Kinglet Furniture! I would like to order the "${pkg.title}" (Package Offer: ৳${Number(pkg.priceBDT || 0).toLocaleString()}).`
                              )}`,
                              "_blank"
                            );
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "8px",
                            width: "100%",
                            height: "44px",
                            background: "#ec2226",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "8px",
                            fontSize: "14px",
                            fontWeight: "700",
                            cursor: "pointer",
                          }}
                        >
                          {pageConfig.ctaButtonText || "Order Package Suite"} <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Individual Discount Items */}
        {pageConfig.showFlashSaleSection !== false && (
          <div>
            <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#111827", marginBottom: "20px" }}>
              {pageConfig.flashSaleTitle}
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
              {saleProducts.map((p) => (
                <div key={p.id} style={{ background: "#ffffff", borderRadius: "10px", border: "1px solid #e5e7eb", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <KingletProductCardImage product={p} />
                  <div style={{ padding: "14px", display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: "11px", color: "#6b7280" }}>{p.woodType}</div>
                      <h4 style={{ fontSize: "14px", fontWeight: "700", margin: "4px 0 8px" }}>
                        <Link to={`/product/${p.slug}`} style={{ color: "#111827", textDecoration: "none" }}>{p.name}</Link>
                      </h4>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                        <span style={{ fontSize: "16px", fontWeight: "800", color: "#ec2226" }}>৳{Number(p.priceBDT).toLocaleString()}</span>
                        {p.oldPriceBDT && Number(p.oldPriceBDT) > Number(p.priceBDT) && (
                          <span style={{ fontSize: "12px", color: "#9ca3af", textDecoration: "line-through" }}>৳{Number(p.oldPriceBDT).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => onAddToCart(p)}
                      style={{ marginTop: "12px", width: "100%", background: "#ec2226", color: "#ffffff", border: "none", padding: "8px", borderRadius: "6px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
