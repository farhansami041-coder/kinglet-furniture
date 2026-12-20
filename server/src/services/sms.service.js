import { settingsService } from "./settings.service.js";

/**
 * Kinglet Furniture - Bangladeshi SMS Gateway Integration Service
 * Supports official Bangladeshi SMS Gateways (Greenweb, BulkSMS BD, MIM SMS, SSL Wireless)
 * dynamically reading DB settings with env fallback and graceful simulation mode.
 */

class SmsService {
  constructor() {
    this.provider = process.env.SMS_PROVIDER || "GREENWEB";
    this.apiKey = process.env.SMS_API_KEY || null;
    this.senderId = process.env.SMS_SENDER_ID || "KINGLET";
  }

  async resolveConfig() {
    try {
      const cfg = await settingsService.getSmsConfig();
      this.provider = cfg.provider || this.provider;
      this.apiKey = cfg.apiKey || process.env.SMS_API_KEY || null;
      this.senderId = cfg.senderId || process.env.SMS_SENDER_ID || "KINGLET";
      return cfg;
    } catch {
      return {
        provider: this.provider,
        apiKey: this.apiKey,
        senderId: this.senderId,
        orderPlacedTemplate: "",
      };
    }
  }

  isConfigured() {
    return Boolean(this.apiKey);
  }

  /**
   * Normalize Bangladeshi mobile numbers to standard formats
   */
  normalizePhone(phone) {
    if (!phone) return null;
    let clean = phone.replace(/[^0-9]/g, "");
    if (clean.startsWith("880")) {
      clean = clean.slice(2);
    }
    if (clean.length === 10 && clean.startsWith("1")) {
      clean = "0" + clean;
    }
    if (/^01[3-9]\d{8}$/.test(clean)) {
      return clean;
    }
    return null;
  }

  /**
   * 1. Send Order Confirmation SMS
   */
  async sendOrderConfirmationSms({ customerName, customerPhone, orderNumber, grandTotal }) {
    const cfg = await this.resolveConfig();
    const formattedAmount = Number(grandTotal).toLocaleString();
    let message;
    if (cfg.orderPlacedTemplate && cfg.orderPlacedTemplate.trim().length > 10) {
      message = cfg.orderPlacedTemplate
        .replace(/\{customer_name\}/g, customerName || "Customer")
        .replace(/\{order_number\}/g, orderNumber)
        .replace(/\{tracking_code\}/g, orderNumber)
        .replace(/\{grand_total\}/g, formattedAmount);
    } else {
      message = `Kinglet Furniture: Thank you ${customerName}! Order ${orderNumber} (BDT ৳${formattedAmount}) is confirmed. Track production: https://www.kingletbd.com/track-order?code=${orderNumber}`;
    }
    return await this.sendSms({ recipient: customerPhone, message, event: "ORDER_CONFIRMATION" });
  }

  /**
   * 2. Send Status Change SMS
   */
  async sendStatusChangeSms({ customerPhone, orderNumber, newStatus, comment }) {
    const readableStatus = newStatus.replace(/_/g, " ");
    const message = `Kinglet Furniture: Order ${orderNumber} is now ${readableStatus}.${comment ? ` (${comment})` : ""} Track: https://www.kingletbd.com/track-order?code=${orderNumber}`;
    return await this.sendSms({ recipient: customerPhone, message, event: "STATUS_CHANGE" });
  }

  /**
   * 3. Send Payment Received Confirmation SMS
   */
  async sendPaymentReceivedSms({ customerPhone, orderNumber, amount, transactionRef }) {
    const formattedAmount = Number(amount).toLocaleString();
    const message = `Kinglet Payment: ৳${formattedAmount} received for Order ${orderNumber}. Ref: ${transactionRef}. Thank you!`;
    return await this.sendSms({ recipient: customerPhone, message, event: "PAYMENT_RECEIVED" });
  }

  /**
   * 4. Dispatch SMS via Gateway
   */
  async sendSms({ recipient, message, event = "GENERIC" }) {
    const normalizedPhone = this.normalizePhone(recipient);
    if (!normalizedPhone) {
      return { success: false, reason: `Invalid Bangladeshi mobile number: ${recipient}`, status: "FAILED" };
    }

    await this.resolveConfig();

    if (!this.isConfigured()) {
      console.log(`[SmsService:Simulated] To: ${normalizedPhone} | Event: [${event}] | Msg: "${message}"`);
      return {
        success: true,
        simulated: true,
        recipient: normalizedPhone,
        provider: "SIMULATION_SANDBOX",
        status: "CONFIG_REQUIRED",
      };
    }

    try {
      let response;
      const prov = String(this.provider || "GREENWEB").toUpperCase();
      if (prov === "GREENWEB") {
        const url = `https://api.greenweb.com.bd/api.php?token=${encodeURIComponent(this.apiKey)}&to=${encodeURIComponent(normalizedPhone)}&message=${encodeURIComponent(message)}`;
        response = await fetch(url, { method: "GET" });
      } else if (prov === "BULKSMSBD") {
        const url = "http://bulksmsbd.net/api/smsapi";
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: this.apiKey,
            senderid: this.senderId,
            number: normalizedPhone,
            message,
          }),
        });
      } else if (prov === "MIM_SMS") {
        response = await fetch(process.env.SMS_ENDPOINT || "https://api.mimsms.com/api/SmsSending/SMS", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
          body: JSON.stringify({
            SenderName: this.senderId || "KINGLET",
            TransactionType: "T",
            MobileNumber: normalizedPhone,
            Message: message,
          }),
        });
      } else {
        response = await fetch(process.env.SMS_ENDPOINT || "https://api.sms-gateway.com/send", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
          body: JSON.stringify({ to: normalizedPhone, text: message, sender: this.senderId }),
        });
      }

      const resText = await response.text();
      return {
        success: response.ok,
        provider: this.provider,
        response: resText,
        status: response.ok ? "SENT" : "FAILED",
      };
    } catch (err) {
      console.error("[SmsService:Error]", err.message);
      return {
        success: false,
        error: err.message,
        provider: this.provider,
        status: "FAILED",
      };
    }
  }
}

export const smsService = new SmsService();

