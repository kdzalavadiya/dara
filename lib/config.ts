import { getEnv, getEnvBool, getEnvNumber } from "./env.ts";

/**
 * Central business & contact configuration for Dar Almas Jewellery.
 * Missing details stay empty/placeholders — never invent phone numbers,
 * unit numbers, opening hours, emails, social URLs, or claims.
 */
export interface PublicConfig {
  brandName: string;
  brandNameAr: string;
  logoPath: string;
  siteUrl: string;
  whatsappConfigured: boolean;
  whatsappNumber: string; // Digits only when configured, empty string otherwise
  whatsappPlaceholder: string;
  contactEmail: string;
  dubaiBuilding: string;
  dubaiBuildingAr: string;
  dubaiOfficeUnit: string;
  dubaiOpeningHours: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
  maxUploadMb: number;
  acceptedUploadExtensions: string[];
  defaultLanguage: "en" | "ar";
  localDevStorageEnabled: boolean;
  sheetsConfigured: boolean;
  driveUploadConfigured: boolean;
  notificationsConfigured: boolean;
}

export function sanitizeWhatsAppDigits(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes("{{") || trimmed.includes("}}")) return "";
  const digits = trimmed.replace(/\D/g, "");
  // Practical international phone length bounds (E.164 max 15 digits)
  if (digits.length < 7 || digits.length > 15) return "";
  return digits;
}

function isSafeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

function isSafeAssetPath(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/assets/") && !trimmed.includes("..")) {
    return trimmed;
  }
  return "";
}

export function getPublicConfig(): PublicConfig {
  const rawWa = getEnv("WHATSAPP_NUMBER", "{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}");
  const waDigits = sanitizeWhatsAppDigits(rawWa);

  const siteUrlRaw = getEnv("SITE_URL", getEnv("NEXT_PUBLIC_SITE_URL", "http://127.0.0.1:8080"));
  const siteUrl = siteUrlRaw.replace(/\/+$/, "");

  const hasServiceAccountSheets = Boolean(
    getEnv("GOOGLE_SHEETS_SPREADSHEET_ID") &&
      getEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL") &&
      getEnv("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"),
  );
  const hasAppsScript = Boolean(getEnv("GOOGLE_APPS_SCRIPT_WEBHOOK_URL"));

  return {
    brandName: "Dar Almas Jewellery",
    brandNameAr: "دار الماس للمجوهرات",
    logoPath: isSafeAssetPath(getEnv("BRAND_LOGO_PATH", "")),
    siteUrl,
    whatsappConfigured: waDigits.length > 0,
    whatsappNumber: waDigits,
    whatsappPlaceholder: "{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}",
    contactEmail: getEnv("CONTACT_EMAIL", "").trim(),
    dubaiBuilding: "Mariyam Building, Dubai",
    dubaiBuildingAr: "مبنى مريم، دبي",
    dubaiOfficeUnit: getEnv("DUBAI_OFFICE_UNIT", "").trim(),
    dubaiOpeningHours: getEnv("DUBAI_OPENING_HOURS", "").trim(),
    socialLinks: {
      instagram: isSafeHttpsUrl(getEnv("SOCIAL_INSTAGRAM_URL", "")),
      facebook: isSafeHttpsUrl(getEnv("SOCIAL_FACEBOOK_URL", "")),
      linkedin: isSafeHttpsUrl(getEnv("SOCIAL_LINKEDIN_URL", "")),
    },
    maxUploadMb: Math.min(getEnvNumber("MAX_UPLOAD_MB", 8), 20),
    acceptedUploadExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
    defaultLanguage: "en",
    localDevStorageEnabled: getEnvBool("ALLOW_LOCAL_DEV_STORAGE", false),
    sheetsConfigured: hasServiceAccountSheets || hasAppsScript,
    driveUploadConfigured: Boolean(
      getEnv("GOOGLE_DRIVE_UPLOAD_FOLDER_ID") &&
        getEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL") &&
        getEnv("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"),
    ),
    notificationsConfigured: Boolean(
      getEnv("NOTIFICATION_WEBHOOK_URL") && getEnv("ENQUIRY_NOTIFICATION_EMAIL"),
    ),
  };
}

export function getServerConfig() {
  return {
    port: getEnvNumber("PORT", 8080),
    host: getEnv("HOST", "127.0.0.1"),
    debugLogs: getEnvBool("DEBUG_LOGS", false),
    spreadsheetId: getEnv("GOOGLE_SHEETS_SPREADSHEET_ID", "").trim(),
    serviceAccountEmail: getEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL", "").trim(),
    serviceAccountPrivateKey: getEnv("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY", "").trim(),
    appsScriptWebhookUrl: getEnv("GOOGLE_APPS_SCRIPT_WEBHOOK_URL", "").trim(),
    appsScriptSharedSecret: getEnv("GOOGLE_APPS_SCRIPT_SHARED_SECRET", "").trim(),
    googleDriveFolderId: getEnv("GOOGLE_DRIVE_UPLOAD_FOLDER_ID", "").trim(),
    privateUploadDir: getEnv("PRIVATE_UPLOAD_DIR", "./data/uploads").trim(),
    maxUploadBytes: Math.min(getEnvNumber("MAX_UPLOAD_MB", 8), 20) * 1024 * 1024,
    adminAccessToken: getEnv("ADMIN_ACCESS_TOKEN", "").trim(),
    notificationEmail: getEnv("ENQUIRY_NOTIFICATION_EMAIL", "").trim(),
    notificationWebhookUrl: getEnv("NOTIFICATION_WEBHOOK_URL", "").trim(),
    allowLocalDevStorage: getEnvBool("ALLOW_LOCAL_DEV_STORAGE", false),
  };
}
