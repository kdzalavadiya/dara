import { getServerConfig } from "./config.ts";
import { getGoogleAccessToken } from "./google-auth.ts";
import { sanitizeForSheet } from "./validation.ts";

/**
 * Exact sheet tab names & columns matching the Dar Almas specification.
 */
export const SHEET_TABS = {
  DIAMOND: "Diamond Enquiries",
  CUSTOM_SHAPE: "Custom Shape Requests",
  CUSTOM_JEWELLERY: "Custom Jewellery Enquiries",
  CONTACT: "Contact Enquiries",
} as const;

export type SheetTabName = (typeof SHEET_TABS)[keyof typeof SHEET_TABS];

export interface SheetSaveResult {
  ok: true;
  storageMode: "google-sheets-api" | "google-apps-script" | "local-dev";
}

export interface SheetSaveFailure {
  ok: false;
  code: "NOT_CONFIGURED" | "UPSTREAM_ERROR";
  message: string;
}

export async function appendEnquiryRow(
  tabName: SheetTabName,
  rowValues: string[],
  enquiryId: string,
): Promise<SheetSaveResult | SheetSaveFailure> {
  const cfg = getServerConfig();
  const safeRow = rowValues.map((v) => sanitizeForSheet(v));

  // Option A: Google Sheets API v4 (Service Account JWT)
  if (cfg.spreadsheetId && cfg.serviceAccountEmail && cfg.serviceAccountPrivateKey) {
    try {
      const token = await getGoogleAccessToken(["https://www.googleapis.com/auth/spreadsheets"]);
      const range = encodeURIComponent(`'${tabName}'!A1`);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [safeRow],
        }),
      });

      if (!res.ok) {
        console.error(`[sheets] Google Sheets API error HTTP ${res.status} for ${enquiryId}`);
        return {
          ok: false,
          code: "UPSTREAM_ERROR",
          message: "Unable to save your enquiry right now. Please try again or contact us on WhatsApp.",
        };
      }
      return { ok: true, storageMode: "google-sheets-api" };
    } catch (err) {
      console.error("[sheets] Sheets API exception:", err instanceof Error ? err.message : "unknown error");
      return {
        ok: false,
        code: "UPSTREAM_ERROR",
        message: "Unable to save your enquiry right now. Please try again or contact us on WhatsApp.",
      };
    }
  }

  // Option B: Google Apps Script Web App Webhook (authenticated via shared secret)
  if (cfg.appsScriptWebhookUrl) {
    try {
      const res = await fetch(cfg.appsScriptWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: cfg.appsScriptSharedSecret,
          tabName,
          enquiryId,
          row: safeRow,
        }),
      });

      if (!res.ok) {
        console.error(`[sheets] Apps Script webhook HTTP ${res.status} for ${enquiryId}`);
        return {
          ok: false,
          code: "UPSTREAM_ERROR",
          message: "Unable to save your enquiry right now. Please try again or contact us on WhatsApp.",
        };
      }
      const data = await res.json().catch(() => null);
      if (data && data.ok === false) {
        console.error(`[sheets] Apps Script returned ok:false for ${enquiryId}`);
        return {
          ok: false,
          code: "UPSTREAM_ERROR",
          message: "Unable to save your enquiry right now. Please try again or contact us on WhatsApp.",
        };
      }
      return { ok: true, storageMode: "google-apps-script" };
    } catch (err) {
      console.error("[sheets] Apps Script exception:", err instanceof Error ? err.message : "unknown error");
      return {
        ok: false,
        code: "UPSTREAM_ERROR",
        message: "Unable to save your enquiry right now. Please try again or contact us on WhatsApp.",
      };
    }
  }

  // Explicit Local Development Mode ONLY (never enabled by default in production)
  if (cfg.allowLocalDevStorage) {
    try {
      await Deno.mkdir("./data", { recursive: true });
      const entry = JSON.stringify({
        tabName,
        enquiryId,
        recordedAt: new Date().toISOString(),
        row: safeRow,
      });
      await Deno.writeTextFile("./data/enquiries-dev.jsonl", `${entry}\n`, { append: true, create: true });
      if (cfg.debugLogs) {
        console.log(`[sheets:local-dev] Saved ${enquiryId} to ./data/enquiries-dev.jsonl`);
      }
      return { ok: true, storageMode: "local-dev" };
    } catch (err) {
      console.error("[sheets:local-dev] Write failed:", err instanceof Error ? err.message : "unknown error");
      return {
        ok: false,
        code: "UPSTREAM_ERROR",
        message: "Local development storage write failed.",
      };
    }
  }

  return {
    ok: false,
    code: "NOT_CONFIGURED",
    message:
      "The online enquiry sheet is not connected yet. Your details have not been discarded — please retry once configured or contact Dar Almas directly on WhatsApp.",
  };
}
