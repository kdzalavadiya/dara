import { getServerConfig } from "./config.ts";

/**
 * Optional enquiry notification hook.
 * Does NOT invent an email address. Only fires if explicitly configured.
 */
export async function sendOptionalNotification(summary: {
  enquiryId: string;
  enquiryType: string;
  customerName: string;
  country: string;
  timestamp: string;
}): Promise<void> {
  const cfg = getServerConfig();
  if (!cfg.notificationWebhookUrl || !cfg.notificationEmail) return;

  try {
    await fetch(cfg.notificationWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: cfg.notificationEmail,
        subject: `New ${summary.enquiryType}: ${summary.enquiryId}`,
        ...summary,
      }),
    });
  } catch (err) {
    console.error("[notify] Optional notification failed:", err instanceof Error ? err.message : "unknown error");
  }
}
