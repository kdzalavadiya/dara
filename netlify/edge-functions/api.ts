/**
 * Netlify Edge Function (Deno runtime) bridging all `/api/*`, `/robots.txt`,
 * and `/sitemap.xml` requests directly into the shared `handleRequest` handler.
 *
 * This eliminates the Netlify static-only backend gap so Google Sheets
 * submissions, optional webhook notifications, rate limiting, and Drive
 * uploads run natively on Netlify with zero duplicated backend logic.
 */
import { handleRequest } from "../../server.ts";

export default async function handler(req: Request, context: { ip?: string }): Promise<Response> {
  const headers = new Headers(req.headers);
  if (context?.ip && !headers.has("x-forwarded-for")) {
    headers.set("x-forwarded-for", context.ip);
  }
  const forwardedReq = new Request(req.url, {
    method: req.method,
    headers,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : req.body,
  });
  return await handleRequest(forwardedReq);
}
