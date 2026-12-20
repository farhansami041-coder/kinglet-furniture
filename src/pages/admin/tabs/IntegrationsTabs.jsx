import React, { useState } from "react";
import { adminAuthService } from "../../../utils/adminAuthService";
import { getSettingValue } from "../../../utils/siteSettings";
export function StorageSettingsTab({ settings, onSave, saving }) {
  const [driver, setDriver] = useState(getSettingValue(settings, "storage_driver", "local"));
  const [maxMb, setMaxMb] = useState(getSettingValue(settings, "max_upload_size_mb", "15"));

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        storage_driver: driver,
        max_upload_size_mb: String(maxMb),
      },
      "Storage configurations updated!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        💾 Storage & Asset Upload Engine
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Configure persistent product image storage, automated WebP compression, and upload limits.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "600px" }}>
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Storage Driver</label>
          <select
            value={driver}
            onChange={(e) => setDriver(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#fff" }}
          >
            <option value="local">Persistent Local Object Storage (/storage/objects) • Active</option>
            <option value="s3">Amazon S3 / Cloudflare R2 Compatible</option>
          </select>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Max Image Upload Limit (MB)</label>
          <input
            type="number"
            min="2"
            max="50"
            value={maxMb}
            onChange={(e) => setMaxMb(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px", color: "#475569" }}>
          ⚡ <strong>Sharp Automated WebP Pipeline:</strong> All uploaded furniture images are automatically converted to high-performance WebP formats, reducing page load size by ~70% while preserving timber grain fidelity.
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Storage Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 7. SOCIAL LOGIN TAB
// ----------------------------------------------------------------------
export function SocialLoginTab({ settings, onSave, saving }) {
  const [googleEnabled, setGoogleEnabled] = useState(getSettingValue(settings, "google_login_enabled", "false") === "true");
  const [googleClientId, setGoogleClientId] = useState(getSettingValue(settings, "google_client_id", ""));
  const [facebookEnabled, setFacebookEnabled] = useState(getSettingValue(settings, "facebook_login_enabled", "false") === "true");
  const [facebookAppId, setFacebookAppId] = useState(getSettingValue(settings, "facebook_app_id", ""));

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        google_login_enabled: googleEnabled ? "true" : "false",
        google_client_id: googleClientId,
        facebook_login_enabled: facebookEnabled ? "true" : "false",
        facebook_app_id: facebookAppId,
      },
      "Social login credentials updated!"
    );
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        🔑 Social Login & OAuth
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Allow customers to quickly log in and synchronize their furniture wishlist via Google or Facebook.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "650px" }}>
        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <strong style={{ fontSize: "14px", color: "#0f172a" }}>Google OAuth 2.0 Login</strong>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={googleEnabled}
                onChange={(e) => setGoogleEnabled(e.target.checked)}
                style={{ width: "16px", height: "16px", accentColor: "#0f172a" }}
              />
              Active
            </label>
          </div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Google Client ID</label>
          <input
            type="text"
            placeholder="e.g. 123456789-xxxx.apps.googleusercontent.com"
            value={googleClientId}
            onChange={(e) => setGoogleClientId(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <strong style={{ fontSize: "14px", color: "#0f172a" }}>Facebook Login</strong>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={facebookEnabled}
                onChange={(e) => setFacebookEnabled(e.target.checked)}
                style={{ width: "16px", height: "16px", accentColor: "#0f172a" }}
              />
              Active
            </label>
          </div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Facebook App ID</label>
          <input
            type="text"
            placeholder="e.g. 987654321098765"
            value={facebookAppId}
            onChange={(e) => setFacebookAppId(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save Social Login"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 8. EMAIL SETTINGS TAB
// ----------------------------------------------------------------------
export function EmailSettingsTab({ settings, onSave, saving }) {
  const [form, setForm] = useState({
    smtp_host: getSettingValue(settings, "smtp_host", "smtp.gmail.com"),
    smtp_port: getSettingValue(settings, "smtp_port", "587"),
    smtp_user: getSettingValue(settings, "smtp_user", "info.kingletbd@gmail.com"),
    smtp_pass: getSettingValue(settings, "smtp_pass", ""),
    smtp_from_name: getSettingValue(settings, "smtp_from_name", "Kinglet Furniture & Interior"),
    smtp_encryption: getSettingValue(settings, "smtp_encryption", "tls"),
  });
  const [testEmail, setTestEmail] = useState("");
  const [testStatus, setTestStatus] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    onSave(form, "Email SMTP settings updated!");
  };

  const handleSendTestEmail = async () => {
    if (!testEmail.trim()) return;
    setTestStatus("Sending...");
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/settings/test-email", {
        method: "POST",
        body: JSON.stringify({ to: testEmail.trim() }),
      });
      setTestStatus(res.message || "Test email sent!");
    } catch (err) {
      setTestStatus("Failed: " + err.message);
    }
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        ✉️ Outgoing Email (SMTP) Settings
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Configure mail delivery for official PDF invoices and order confirmation receipts.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>SMTP Host</label>
            <input
              type="text"
              required
              value={form.smtp_host}
              onChange={(e) => setForm({ ...form, smtp_host: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Port</label>
            <input
              type="text"
              required
              value={form.smtp_port}
              onChange={(e) => setForm({ ...form, smtp_port: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Sender Name</label>
            <input
              type="text"
              required
              value={form.smtp_from_name}
              onChange={(e) => setForm({ ...form, smtp_from_name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Encryption</label>
            <select
              value={form.smtp_encryption}
              onChange={(e) => setForm({ ...form, smtp_encryption: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#fff" }}
            >
              <option value="tls">TLS (Port 587)</option>
              <option value="ssl">SSL (Port 465)</option>
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Sender Email Account</label>
            <input
              type="email"
              required
              value={form.smtp_user}
              onChange={(e) => setForm({ ...form, smtp_user: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>SMTP App Password / Token</label>
            <input
              type="password"
              placeholder="Enter SMTP password (•••••••• = saved)"
              value={form.smtp_pass}
              onChange={(e) => setForm({ ...form, smtp_pass: e.target.value })}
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
            {saving ? "Saving..." : "Save Email Settings"}
          </button>
        </div>

        <div style={{ marginTop: "8px", paddingTop: "16px", borderTop: "1px dashed #cbd5e1", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="email"
            placeholder="Send verification email to..."
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            style={{ flexGrow: 1, minWidth: "220px", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
          />
          <button
            type="button"
            onClick={handleSendTestEmail}
            style={{ padding: "8px 16px", background: "#ec2226", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 700, cursor: "pointer" }}
          >
            Send Test Email
          </button>
          {testStatus && <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>{testStatus}</span>}
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 9. SMS SETTINGS TAB
// ----------------------------------------------------------------------
export function SmsSettingsTab({ settings, onSave, saving }) {
  const [provider, setProvider] = useState(getSettingValue(settings, "sms_provider", "mim_sms"));
  const [senderId, setSenderId] = useState(getSettingValue(settings, "sms_sender_id", "KINGLET"));
  const [apiKey, setApiKey] = useState(getSettingValue(settings, "sms_api_key", ""));
  const [orderTemplate, setOrderTemplate] = useState(
    getSettingValue(
      settings,
      "sms_order_placed_template",
      "Dear {customer_name}, your Kinglet Furniture order {order_number} has been received. Track live: https://www.kingletbd.com/track-order?code={tracking_code}"
    )
  );
  const [testPhone, setTestPhone] = useState("");
  const [testStatus, setTestStatus] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    onSave(
      {
        sms_provider: provider,
        sms_sender_id: senderId,
        sms_api_key: apiKey,
        sms_order_placed_template: orderTemplate,
      },
      "SMS gateway configuration updated!"
    );
  };

  const handleSendTestSms = async () => {
    if (!testPhone.trim()) return;
    setTestStatus("Sending...");
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/settings/test-sms", {
        method: "POST",
        body: JSON.stringify({ phone: testPhone.trim() }),
      });
      setTestStatus(res.message || "Test SMS processed!");
    } catch (err) {
      setTestStatus("Failed: " + err.message);
    }
  };

  return (
    <div style={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "24px" }}>
      <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px" }}>
        📱 SMS Gateway & Order Notifications
      </h2>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px" }}>
        Configure Bangladeshi SMS gateways to automatically dispatch tracking codes upon checkout and delivery.
      </p>

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "650px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>SMS Gateway</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", background: "#fff" }}
            >
              <option value="mim_sms">MIM SMS (Bangladeshi Direct Route)</option>
              <option value="greenweb">Greenweb Bangladesh</option>
              <option value="ssl_wireless">SSL Wireless Telemetry</option>
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>Sender ID (BTRC Masking)</label>
            <input
              type="text"
              required
              value={senderId}
              onChange={(e) => setSenderId(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>SMS Gateway API Key / Token</label>
          <input
            type="password"
            placeholder="Enter SMS API key (•••••••• = saved)"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
            Order Placed Customer SMS Template
          </label>
          <textarea
            rows={3}
            required
            value={orderTemplate}
            onChange={(e) => setOrderTemplate(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px", boxSizing: "border-box" }}
          />
          <span style={{ fontSize: "11px", color: "#64748b", display: "block", marginTop: "4px" }}>
            Supported tags: <code>{"{customer_name}"}</code>, <code>{"{order_number}"}</code>, <code>{"{tracking_code}"}</code>
          </span>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "10px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", fontWeight: 700, cursor: saving ? "wait" : "pointer" }}
          >
            {saving ? "Saving..." : "Save SMS Settings"}
          </button>
        </div>

        <div style={{ marginTop: "8px", paddingTop: "16px", borderTop: "1px dashed #cbd5e1", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="tel"
            placeholder="Test BD phone (e.g. 017XXXXXXXX)"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            style={{ flexGrow: 1, minWidth: "220px", padding: "8px 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
          />
          <button
            type="button"
            onClick={handleSendTestSms}
            style={{ padding: "8px 16px", background: "#ec2226", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 700, cursor: "pointer" }}
          >
            Send Test SMS
          </button>
          {testStatus && <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>{testStatus}</span>}
        </div>
      </form>
    </div>
  );
}

// ----------------------------------------------------------------------
// 10. ANNOUNCEMENT TAB
// ----------------------------------------------------------------------
