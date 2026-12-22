export const DEFAULT_SHOWROOM_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1825.3615922927083!2d90.3720183670521!3d23.7928697473835!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c198e75b83db%3A0xc2d5ac170720c513!2sKinglet%20Furniture%20%26%20Interior!5e0!3m2!1sen!2sbd!4v1797932532561!5m2!1sen!2sbd";

export const DEFAULT_SHOWROOM_DIRECT_MAP_URL =
  "https://maps.google.com/?q=Kinglet+Furniture+%26+Interior,+752/2+West+Shewrapara,+Mirpur,+Dhaka";

/**
 * Extract clean src URL whether the admin pasted an <iframe> tag or a direct Google Maps embed/search URL.
 * Also dynamically adapts to custom showroom addresses when no custom embed URL is supplied.
 */
export function resolveGoogleMapsEmbedUrl(rawInput = "", fallbackAddress = "") {
  const trimmed = String(rawInput || "").trim();
  if (trimmed) {
    const iframeMatch = trimmed.match(/src=["']([^"']+)["']/i);
    const candidate = (iframeMatch ? iframeMatch[1] : trimmed).trim();
    if (/^https:\/\/(www\.)?google\.[^/]+\/maps/i.test(candidate)) {
      if (candidate.includes("/maps/embed") || candidate.includes("output=embed")) {
        return candidate;
      }
      return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackAddress || "Kinglet Furniture & Interior Mirpur Dhaka")}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
    }
  }

  const addr = String(fallbackAddress || "").trim();
  const isDefaultShewrapara =
    !addr || (/752\/2/i.test(addr) && /shewrapara/i.test(addr));

  if (isDefaultShewrapara) {
    return DEFAULT_SHOWROOM_EMBED_URL;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(addr)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}

/**
 * Build an external Google Maps click-through link matching the configured address or map embed.
 */
export function resolveGoogleMapsDirectUrl(fallbackAddress = "") {
  const addr = String(fallbackAddress || "").trim();
  if (!addr || (/752\/2/i.test(addr) && /shewrapara/i.test(addr))) {
    return DEFAULT_SHOWROOM_DIRECT_MAP_URL;
  }
  return `https://maps.google.com/?q=${encodeURIComponent(addr)}`;
}
