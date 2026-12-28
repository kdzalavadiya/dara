import { loadDotEnv } from "./lib/env.ts";
import { getPublicConfig, getServerConfig } from "./lib/config.ts";
import {
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredDataJson,
  findRouteMeta,
  SITE_ROUTES,
} from "./lib/seo.ts";
import {
  checkRateLimit,
  computeSubmissionFingerprint,
  findRecentDuplicate,
  recordRecentSubmission,
} from "./lib/rate-limit.ts";
import {
  generateReferenceId,
  validateContactEnquiry,
  validateCustomJewellery,
  validateCustomShape,
  validateDiamondEnquiry,
} from "./lib/validation.ts";
import { readPrivateUpload, validateAndStoreUpload } from "./lib/storage.ts";
import { appendEnquiryRow, SHEET_TABS } from "./lib/sheets.ts";
import { sendOptionalNotification } from "./lib/email.ts";

await loadDotEnv();

const PUBLIC_DIR = new URL("./public/", import.meta.url);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function getSecurityHeaders(contentType?: string): Headers {
  const headers = new Headers();
  if (contentType) headers.set("Content-Type", contentType);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "img-src 'self' data: blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "script-src 'self'",
      "connect-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  );
  return headers;
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  const headers = getSecurityHeaders("application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) headers.set(k, v);
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function getClientIp(req: Request, info?: Deno.ServeHandlerInfo): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  if (info?.remoteAddr && "hostname" in info.remoteAddr) {
    return info.remoteAddr.hostname;
  }
  return "local";
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

function getExtension(pathname: string): string {
  const idx = pathname.lastIndexOf(".");
  if (idx < 0) return "";
  return pathname.slice(idx).toLowerCase();
}

function isSafeRelativeAsset(pathname: string): boolean {
  if (!pathname.startsWith("/")) return false;
  if (pathname.includes("..") || pathname.includes("\\") || pathname.includes("\0")) return false;
  return true;
}

async function readStaticFile(pathname: string): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  if (!isSafeRelativeAsset(pathname)) return null;
  const rel = pathname.replace(/^\/+/, "");
  if (!rel || rel.startsWith("index.html")) return null;
  try {
    const fileUrl = new URL(rel, PUBLIC_DIR);
    // Ensure resolved URL stays strictly inside PUBLIC_DIR
    if (!fileUrl.href.startsWith(PUBLIC_DIR.href)) return null;
    const stat = await Deno.stat(fileUrl);
    if (!stat.isFile) return null;
    const bytes = await Deno.readFile(fileUrl);
    const ext = getExtension(rel);
    return {
      bytes,
      contentType: MIME_TYPES[ext] ?? "application/octet-stream",
    };
  } catch {
    return null;
  }
}

async function renderAppShell(pathname: string, url: URL, status = 200): Promise<Response> {
  const publicCfg = getPublicConfig();
  const route = findRouteMeta(pathname) ?? SITE_ROUTES[0];
  const langParam = url.searchParams.get("lang");
  const isAr = langParam === "ar";
  const lang = isAr ? "ar" : "en";
  const dir = isAr ? "rtl" : "ltr";

  const title = isAr ? route.titleAr : route.titleEn;
  const description = isAr ? route.descriptionAr : route.descriptionEn;
  const canonical = `${publicCfg.siteUrl}${route.path}`;
  const ogImage = `${publicCfg.siteUrl}/images/hero-diamonds.jpg`;
  const jsonLd = buildStructuredDataJson(publicCfg.siteUrl, route);

  const templateUrl = new URL("index.html", PUBLIC_DIR);
  let html = await Deno.readTextFile(templateUrl);

  html = html
    .replace(/<html\s+lang="[^"]*"\s+dir="[^"]*">/i, `<html lang="${lang}" dir="${dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/i,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`,
    )
    .replace(
      /<script\s+id="structured-data-json"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="structured-data-json" type="application/ld+json">${jsonLd}</script>`,
    )
    .replace(
      /<script\s+id="public-config-json"\s+type="application\/json">[\s\S]*?<\/script>/i,
      `<script id="public-config-json" type="application/json">${safeJsonForScript(publicCfg)}</script>`,
    );

  const headers = getSecurityHeaders("text/html; charset=utf-8");
  headers.set("Cache-Control", "no-cache");
  return new Response(html, { status, headers });
}

async function parseJsonBody(req: Request, maxBytes = 64 * 1024): Promise<Record<string, unknown> | null> {
  const len = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(len) && len > maxBytes) return null;
  try {
    const raw = await req.text();
    if (raw.length > maxBytes) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function handleMultipartForm(
  req: Request,
): Promise<{ fields: Record<string, unknown>; file: File | null } | { error: string; status: number }> {
  const cfg = getServerConfig();
  const maxBodyBytes = cfg.maxUploadBytes + 1024 * 1024;
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
    return {
      error: `Upload request exceeds the maximum allowed size (${Math.round(cfg.maxUploadBytes / (1024 * 1024))} MB).`,
      status: 413,
    };
  }

  try {
    const formData = await req.formData();
    const fields: Record<string, unknown> = {};
    let file: File | null = null;
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        if (value.size > 0 && value.name) {
          file = value;
        }
      } else {
        fields[key] = value;
      }
    }
    return { fields, file };
  } catch {
    return { error: "Could not read submitted form data. Please try again.", status: 400 };
  }
}

export async function handleRequest(req: Request, info?: Deno.ServeHandlerInfo): Promise<Response> {
  const url = new URL(req.url);
  const pathname = url.pathname;
  const method = req.method.toUpperCase();
  const publicCfg = getPublicConfig();

  // Dynamic SEO endpoints
  if (pathname === "/robots.txt" && (method === "GET" || method === "HEAD")) {
    const headers = getSecurityHeaders("text/plain; charset=utf-8");
    return new Response(method === "HEAD" ? null : buildRobotsTxt(publicCfg.siteUrl), { status: 200, headers });
  }
  if (pathname === "/sitemap.xml" && (method === "GET" || method === "HEAD")) {
    const headers = getSecurityHeaders("application/xml; charset=utf-8");
    return new Response(method === "HEAD" ? null : buildSitemapXml(publicCfg.siteUrl), { status: 200, headers });
  }

  // Public non-secret runtime configuration
  if (pathname === "/api/config" && (method === "GET" || method === "HEAD")) {
    if (method === "HEAD") {
      const headers = getSecurityHeaders("application/json; charset=utf-8");
      headers.set("Cache-Control", "no-store");
      return new Response(null, { status: 200, headers });
    }
    return jsonResponse(publicCfg);
  }

  // Health check
  if (pathname === "/api/health" && (method === "GET" || method === "HEAD")) {
    if (method === "HEAD") {
      const headers = getSecurityHeaders("application/json; charset=utf-8");
      headers.set("Cache-Control", "no-store");
      return new Response(null, { status: 200, headers });
    }
    return jsonResponse({ ok: true, status: "healthy", timestamp: new Date().toISOString() });
  }

  // Protected admin download endpoint for locally stored private reference files
  if (pathname.startsWith("/api/admin/uploads/") && method === "GET") {
    const serverCfg = getServerConfig();
    if (!serverCfg.adminAccessToken) {
      return jsonResponse({ ok: false, error: "Admin download endpoint is disabled." }, 403);
    }
    const authHeader = req.headers.get("authorization") ?? "";
    if (authHeader !== `Bearer ${serverCfg.adminAccessToken}`) {
      return jsonResponse({ ok: false, error: "Unauthorized." }, 401);
    }
    const fileId = pathname.slice("/api/admin/uploads/".length);
    const result = await readPrivateUpload(fileId);
    if (!result) {
      return jsonResponse({ ok: false, error: "File not found." }, 404);
    }
    const headers = getSecurityHeaders(result.mimeType);
    headers.set("Content-Disposition", `attachment; filename="${fileId}"`);
    headers.set("Cache-Control", "no-store");
    return new Response(new Uint8Array(result.bytes), { status: 200, headers });
  }

  // Rate limit all enquiry submission POST routes
  if (
    method === "POST" &&
    (pathname === "/api/enquiries" ||
      pathname === "/api/custom-shape" ||
      pathname === "/api/custom-jewellery" ||
      pathname === "/api/contact")
  ) {
    const ip = getClientIp(req, info);
    const rl = checkRateLimit(ip, 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return jsonResponse(
        {
          ok: false,
          error: "Too many enquiries sent in a short time. Please wait a few minutes and try again.",
        },
        429,
        { "Retry-After": String(rl.retryAfterSec) },
      );
    }
  }

  // 1) POST /api/enquiries — Find a Diamond
  if (pathname === "/api/enquiries" && method === "POST") {
    const body = await parseJsonBody(req);
    if (!body) {
      return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
    }

    const validation = validateDiamondEnquiry(body);
    if (!validation.ok || !validation.data) {
      return jsonResponse(
        {
          ok: false,
          error: "Please check the highlighted fields and try again.",
          errors: validation.errors,
        },
        400,
      );
    }

    const d = validation.data;
    const idempotencyKey = typeof body.idempotencyKey === "string" && body.idempotencyKey.length <= 120
      ? `idem:${body.idempotencyKey}`
      : `fp:diamond:${await computeSubmissionFingerprint({
        diamondType: d.diamondType,
        shapes: d.shapes,
        minCarat: d.minCarat,
        maxCarat: d.maxCarat,
        whatsappNumber: d.whatsappNumber,
        fullName: d.fullName,
      })}`;

    const duplicateRef = findRecentDuplicate(idempotencyKey);
    if (duplicateRef) {
      return jsonResponse(
        {
          ok: true,
          duplicate: true,
          referenceId: duplicateRef,
          message: "Your enquiry has already been received.",
        },
        200,
      );
    }

    const referenceId = generateReferenceId("DA");
    const timestamp = new Date().toISOString();

    const row = [
      referenceId,
      timestamp,
      d.enquiryType,
      d.diamondType,
      d.shapes.join(", "),
      d.customShapeDescription,
      d.minCarat,
      d.maxCarat,
      d.exactCarat,
      d.colours.join(", "),
      d.fancyColour,
      d.clarities.join(", "),
      d.cuts.join(", "),
      d.certification,
      d.preferredLab,
      d.quantityType,
      d.quantityDetail,
      d.noFixedBudget ? "Please advise / no fixed budget" : d.minBudget,
      d.noFixedBudget ? "" : d.maxBudget,
      d.currency,
      d.additionalRequirements,
      d.fullName,
      d.whatsappNumber,
      d.country,
      d.email,
      d.preferredContactMethod,
      d.consent ? "Yes" : "No",
      "New",
      "",
      d.sourcePage,
      "",
    ];

    const saveRes = await appendEnquiryRow(SHEET_TABS.DIAMOND, row, referenceId);
    if (!saveRes.ok) {
      return jsonResponse(
        {
          ok: false,
          code: saveRes.code,
          error: saveRes.message,
        },
        saveRes.code === "NOT_CONFIGURED" ? 503 : 502,
      );
    }

    recordRecentSubmission(idempotencyKey, referenceId);
    await sendOptionalNotification({
      enquiryId: referenceId,
      enquiryType: "Diamond Enquiry",
      customerName: d.fullName,
      country: d.country,
      timestamp,
    });

    return jsonResponse(
      {
        ok: true,
        referenceId,
        timestamp,
        storageMode: saveRes.storageMode,
        message:
          "Thank you for your diamond enquiry. Your request has been received. The Dar Almas team will review your requirements and contact you personally.",
      },
      201,
    );
  }

  // 2) POST /api/custom-shape — Custom Shape Request (with optional reference upload)
  if (pathname === "/api/custom-shape" && method === "POST") {
    const contentType = req.headers.get("content-type") ?? "";
    let fields: Record<string, unknown> = {};
    let uploadFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const parsed = await handleMultipartForm(req);
      if ("error" in parsed) {
        return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
      }
      fields = parsed.fields;
      uploadFile = parsed.file;
    } else {
      const parsedJson = await parseJsonBody(req);
      if (!parsedJson) {
        return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
      }
      fields = parsedJson;
    }

    const validation = validateCustomShape(fields);
    if (!validation.ok || !validation.data) {
      return jsonResponse(
        {
          ok: false,
          error: "Please check the highlighted fields and try again.",
          errors: validation.errors,
        },
        400,
      );
    }

    const d = validation.data;
    const idempotencyKey = typeof fields.idempotencyKey === "string" && fields.idempotencyKey.length <= 120
      ? `idem:${fields.idempotencyKey}`
      : `fp:shape:${await computeSubmissionFingerprint({
        fullName: d.fullName,
        whatsappNumber: d.whatsappNumber,
        designType: d.designType,
        designDescription: d.designDescription,
      })}`;

    const duplicateRef = findRecentDuplicate(idempotencyKey);
    if (duplicateRef) {
      return jsonResponse({ ok: true, duplicate: true, referenceId: duplicateRef }, 200);
    }

    const referenceId = generateReferenceId("DA-CS");
    const timestamp = new Date().toISOString();
    let uploadedRefLabel = "";

    if (uploadFile) {
      const uploadResult = await validateAndStoreUpload(uploadFile, referenceId);
      if (!uploadResult.ok) {
        return jsonResponse(
          {
            ok: false,
            error: uploadResult.error,
            errors: { referenceFile: uploadResult.error },
          },
          400,
        );
      }
      uploadedRefLabel = uploadResult.file.referenceLabel;
    }

    const row = [
      referenceId,
      timestamp,
      d.fullName,
      d.whatsappNumber,
      d.country,
      d.diamondType,
      d.designType,
      d.designDescription,
      d.approximateSize,
      d.quantity,
      d.colourClarityPreference,
      d.noFixedBudget ? "Please advise / no fixed budget" : d.budget,
      d.currency,
      uploadedRefLabel,
      d.additionalComments,
      d.consent ? "Yes" : "No",
      "New",
      "",
    ];

    const saveRes = await appendEnquiryRow(SHEET_TABS.CUSTOM_SHAPE, row, referenceId);
    if (!saveRes.ok) {
      return jsonResponse(
        { ok: false, code: saveRes.code, error: saveRes.message },
        saveRes.code === "NOT_CONFIGURED" ? 503 : 502,
      );
    }

    recordRecentSubmission(idempotencyKey, referenceId);
    await sendOptionalNotification({
      enquiryId: referenceId,
      enquiryType: "Custom Shape Request",
      customerName: d.fullName,
      country: d.country,
      timestamp,
    });

    return jsonResponse(
      {
        ok: true,
        referenceId,
        timestamp,
        storageMode: saveRes.storageMode,
        fileUploaded: Boolean(uploadedRefLabel),
        message:
          "Thank you for your custom shape request. Our team will review your design and feasibility details and contact you personally.",
      },
      201,
    );
  }

  // 3) POST /api/custom-jewellery — Custom Jewellery Enquiry (with optional reference upload)
  if (pathname === "/api/custom-jewellery" && method === "POST") {
    const contentType = req.headers.get("content-type") ?? "";
    let fields: Record<string, unknown> = {};
    let uploadFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const parsed = await handleMultipartForm(req);
      if ("error" in parsed) {
        return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
      }
      fields = parsed.fields;
      uploadFile = parsed.file;
    } else {
      const parsedJson = await parseJsonBody(req);
      if (!parsedJson) {
        return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
      }
      fields = parsedJson;
    }

    const validation = validateCustomJewellery(fields);
    if (!validation.ok || !validation.data) {
      return jsonResponse(
        {
          ok: false,
          error: "Please check the highlighted fields and try again.",
          errors: validation.errors,
        },
        400,
      );
    }

    const d = validation.data;
    const idempotencyKey = typeof fields.idempotencyKey === "string" && fields.idempotencyKey.length <= 120
      ? `idem:${fields.idempotencyKey}`
      : `fp:jewel:${await computeSubmissionFingerprint({
        fullName: d.fullName,
        whatsappNumber: d.whatsappNumber,
        jewelleryType: d.jewelleryType,
        designDescription: d.designDescription,
      })}`;

    const duplicateRef = findRecentDuplicate(idempotencyKey);
    if (duplicateRef) {
      return jsonResponse({ ok: true, duplicate: true, referenceId: duplicateRef }, 200);
    }

    const referenceId = generateReferenceId("DA-CJ");
    const timestamp = new Date().toISOString();
    let uploadedRefLabel = "";

    if (uploadFile) {
      const uploadResult = await validateAndStoreUpload(uploadFile, referenceId);
      if (!uploadResult.ok) {
        return jsonResponse(
          {
            ok: false,
            error: uploadResult.error,
            errors: { referenceFile: uploadResult.error },
          },
          400,
        );
      }
      uploadedRefLabel = uploadResult.file.referenceLabel;
    }

    const row = [
      referenceId,
      timestamp,
      d.fullName,
      d.whatsappNumber,
      d.country,
      d.jewelleryType,
      d.diamondPreference,
      d.designDescription,
      d.noFixedBudget ? "Please advise / no fixed budget" : d.budget,
      d.currency,
      uploadedRefLabel,
      d.additionalRequirements,
      d.consent ? "Yes" : "No",
      "New",
      "",
    ];

    const saveRes = await appendEnquiryRow(SHEET_TABS.CUSTOM_JEWELLERY, row, referenceId);
    if (!saveRes.ok) {
      return jsonResponse(
        { ok: false, code: saveRes.code, error: saveRes.message },
        saveRes.code === "NOT_CONFIGURED" ? 503 : 502,
      );
    }

    recordRecentSubmission(idempotencyKey, referenceId);
    await sendOptionalNotification({
      enquiryId: referenceId,
      enquiryType: "Custom Jewellery Enquiry",
      customerName: d.fullName,
      country: d.country,
      timestamp,
    });

    return jsonResponse(
      {
        ok: true,
        referenceId,
        timestamp,
        storageMode: saveRes.storageMode,
        fileUploaded: Boolean(uploadedRefLabel),
        message:
          "Thank you for your custom jewellery enquiry. The Dar Almas team will review your requirements and contact you personally.",
      },
      201,
    );
  }

  // 4) POST /api/contact — General Contact Enquiry
  if (pathname === "/api/contact" && method === "POST") {
    const body = await parseJsonBody(req);
    if (!body) {
      return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
    }

    const validation = validateContactEnquiry(body);
    if (!validation.ok || !validation.data) {
      return jsonResponse(
        {
          ok: false,
          error: "Please check the highlighted fields and try again.",
          errors: validation.errors,
        },
        400,
      );
    }

    const d = validation.data;
    const idempotencyKey = typeof body.idempotencyKey === "string" && body.idempotencyKey.length <= 120
      ? `idem:${body.idempotencyKey}`
      : `fp:contact:${await computeSubmissionFingerprint({
        fullName: d.fullName,
        whatsappNumber: d.whatsappNumber,
        message: d.message,
      })}`;

    const duplicateRef = findRecentDuplicate(idempotencyKey);
    if (duplicateRef) {
      return jsonResponse({ ok: true, duplicate: true, referenceId: duplicateRef }, 200);
    }

    const referenceId = generateReferenceId("DA-CT");
    const timestamp = new Date().toISOString();

    const row = [
      referenceId,
      timestamp,
      d.fullName,
      d.whatsappNumber,
      d.country,
      d.email,
      d.topic,
      d.message,
      d.consent ? "Yes" : "No",
      "New",
      "",
    ];

    const saveRes = await appendEnquiryRow(SHEET_TABS.CONTACT, row, referenceId);
    if (!saveRes.ok) {
      return jsonResponse(
        { ok: false, code: saveRes.code, error: saveRes.message },
        saveRes.code === "NOT_CONFIGURED" ? 503 : 502,
      );
    }

    recordRecentSubmission(idempotencyKey, referenceId);
    await sendOptionalNotification({
      enquiryId: referenceId,
      enquiryType: "Contact Enquiry",
      customerName: d.fullName,
      country: d.country,
      timestamp,
    });
    return jsonResponse(
      {
        ok: true,
        referenceId,
        timestamp,
        storageMode: saveRes.storageMode,
        message:
          "Thank you for contacting Dar Almas Jewellery. Your message has been received and our team will reply personally.",
      },
      201,
    );
  }

  // Unknown API route
  if (pathname.startsWith("/api/")) {
    return jsonResponse({ ok: false, error: "Endpoint not found." }, 404);
  }

  // Static files inside /public
  if (method === "GET" || method === "HEAD") {
    const ext = getExtension(pathname);
    if (ext) {
      const staticAsset = await readStaticFile(pathname);
      if (staticAsset) {
        const headers = getSecurityHeaders(staticAsset.contentType);
        if (pathname.startsWith("/images/") || pathname.startsWith("/assets/")) {
          headers.set("Cache-Control", "public, max-age=86400");
        } else {
          headers.set("Cache-Control", "public, max-age=300");
        }
        return new Response(method === "HEAD" ? null : new Uint8Array(staticAsset.bytes), { status: 200, headers });
      }
      return new Response("Not found", { status: 404, headers: getSecurityHeaders("text/plain; charset=utf-8") });
    }

    // Application page routes (clean URLs)
    const matched = findRouteMeta(pathname);
    if (matched) {
      return await renderAppShell(matched.path, url, 200);
    }
    return await renderAppShell("/", url, 404);
  }

  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}

if (import.meta.main) {
  const cfg = getServerConfig();
  console.log(`Dar Almas Jewellery server listening at http://${cfg.host}:${cfg.port}`);
  if (cfg.allowLocalDevStorage && !getPublicConfig().sheetsConfigured) {
    console.log("[info] Running with ALLOW_LOCAL_DEV_STORAGE=true (enquiries saved to ./data/enquiries-dev.jsonl).");
  }
  Deno.serve({ port: cfg.port, hostname: cfg.host }, (req, info) => handleRequest(req, info));
}
