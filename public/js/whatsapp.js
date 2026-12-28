import { getClientConfig } from "./config-client.js";

/**
 * Contextual WhatsApp click-to-chat URL builder.
 * Never opens automatically — user clicks to send.
 * Gracefully returns null when WHATSAPP_NUMBER is not yet configured.
 */
export function buildWhatsAppUrl(message) {
  const cfg = getClientConfig();
  if (!cfg.whatsappConfigured || !cfg.whatsappNumber) {
    return null;
  }
  const encoded = encodeURIComponent(message || "Hello Dar Almas Jewellery, I would like to know more about your diamonds.");
  return `https://wa.me/${cfg.whatsappNumber}?text=${encoded}`;
}

export function renderWhatsAppAction({
  label,
  message,
  className = "btn btn-outline",
  unconfiguredHint = "",
  compact = false,
  id = "",
}) {
  const url = buildWhatsAppUrl(message);
  const idAttr = id ? ` id="${escapeAttr(id)}"` : "";
  const icon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;

  if (url) {
    return `<a${idAttr} href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" class="${escapeAttr(className)}">${icon}<span>${escapeHtml(label)}</span></a>`;
  }

  const titleText = unconfiguredHint || "WhatsApp number pending configuration ({{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}})";
  if (compact) {
    return `<button${idAttr} type="button" class="${escapeAttr(className)} is-disabled" disabled aria-disabled="true" title="${escapeAttr(titleText)}">${icon}<span>${escapeHtml(label)}</span></button>`;
  }
  return `<button${idAttr} type="button" class="${escapeAttr(className)} is-disabled" disabled aria-disabled="true" title="${escapeAttr(titleText)}">${icon}<span>${escapeHtml(label)}</span></button>`;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeAttr(str) {
  return escapeHtml(str);
}
