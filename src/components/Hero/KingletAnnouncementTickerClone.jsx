import React from "react";
import { Sparkles } from "lucide-react";

export default function KingletAnnouncementTickerClone() {
  return (
    <div className="news" style={{ background: "#111827", color: "#ffffff", padding: "8px 0", fontSize: "12px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
      <div className="container" style={{ maxWidth: "1420px", margin: "0 auto", padding: "0 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
          <span style={{ color: "#ec2226", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "5px" }}>
            <Sparkles size={13} /> FLASH SALE:
          </span>
          <span>Enjoy Nationwide Delivery &amp; Professional Carpenter Assembly on all Handcrafted Suites! Call Hotline: <strong>+880 1898-878815</strong></span>
        </div>
      </div>
    </div>
  );
}
