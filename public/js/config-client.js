/**
 * Reads safe, non-secret public runtime config injected by server.ts or
 * refreshed from `/api/config` (supports Netlify Edge Functions & static fallback).
 * Never contains API keys, sheet IDs, or private credentials.
 */
let cachedConfig = null;

export function getClientConfig() {
  if (cachedConfig) return cachedConfig;
  const el = document.getElementById("public-config-json");
  if (el && el.textContent) {
    try {
      cachedConfig = JSON.parse(el.textContent);
      return cachedConfig;
    } catch {
      // Fallback below
    }
  }
  cachedConfig = {
    brandName: "Dar Almas Jewellery",
    brandNameAr: "دار الماس للمجوهرات",
    logoPath: "",
    siteUrl: window.location.origin,
    whatsappConfigured: false,
    whatsappNumber: "",
    whatsappPlaceholder: "{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}",
    contactEmail: "",
    dubaiBuilding: "Mariyam Building, Dubai",
    dubaiBuildingAr: "مبنى مريم، دبي",
    dubaiOfficeUnit: "",
    dubaiOpeningHours: "",
    socialLinks: { instagram: "", facebook: "", linkedin: "" },
    maxUploadMb: 8,
    acceptedUploadExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
    defaultLanguage: "en",
    localDevStorageEnabled: false,
    sheetsConfigured: false,
    driveUploadConfigured: false,
    notificationsConfigured: false,
  };
  return cachedConfig;
}

/**
 * Fetches `/api/config` once on startup so Netlify Edge Functions (or any
 * live backend) can hydrate WHATSAPP_NUMBER, logo path, and office metadata
 * without re-rendering static HTML. Silently keeps embedded defaults if
 * deployed on static-only hosting.
 */
export async function refreshClientConfig() {
  try {
    const res = await fetch("/api/config", { headers: { Accept: "application/json" } });
    if (!res.ok) return false;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return false;
    const data = await res.json();
    if (!data || typeof data !== "object" || !data.brandName) return false;
    const prev = getClientConfig();
    const changed = JSON.stringify(prev) !== JSON.stringify(data);
    cachedConfig = data;
    return changed;
  } catch {
    return false;
  }
}
