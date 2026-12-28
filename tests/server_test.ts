import { assert, assertEquals, assertMatch, assertStringIncludes } from "jsr:@std/assert@1";
import { handleRequest } from "../server.ts";
import { sanitizeForSheet, isValidInternationalPhone, validateDiamondEnquiry } from "../lib/validation.ts";
import { resetRateLimitState } from "../lib/rate-limit.ts";
import { sanitizeWhatsAppDigits } from "../lib/config.ts";
import { SITE_ROUTES } from "../lib/seo.ts";

// Minimal valid 1x1 PNG binary (magic bytes intact)
const VALID_PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
  0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
  0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

const TEST_UPLOAD_DIR = "./data/test-uploads";
const DEV_JSONL = "./data/enquiries-dev.jsonl";

Deno.test("sanitizeForSheet escapes spreadsheet formula injection prefixes", () => {
  assertEquals(sanitizeForSheet("=SUM(A1:A10)"), "'=SUM(A1:A10)");
  assertEquals(sanitizeForSheet("+cmd|' /C calc'!A0"), "'+cmd|' /C calc'!A0");
  assertEquals(sanitizeForSheet("-1+1"), "'-1+1");
  assertEquals(sanitizeForSheet("@RISK"), "'@RISK");
  assertEquals(sanitizeForSheet("Normal text"), "Normal text");
  assertEquals(sanitizeForSheet(""), "");
});

Deno.test("international phone validation accepts diverse formats and rejects invalid input", () => {
  assert(isValidInternationalPhone("+971 50 123 4567"));
  assert(isValidInternationalPhone("+44 (20) 7946 0958"));
  assert(isValidInternationalPhone("+91-98200-12345"));
  assert(isValidInternationalPhone("00971501234567"));
  assert(!isValidInternationalPhone("12345"));
  assert(!isValidInternationalPhone("abc-phone"));
  assert(!isValidInternationalPhone(""));
});

Deno.test("sanitizeWhatsAppDigits keeps placeholders safely disabled", () => {
  assertEquals(sanitizeWhatsAppDigits("{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}"), "");
  assertEquals(sanitizeWhatsAppDigits(""), "");
  assertEquals(sanitizeWhatsAppDigits("+971 50 123 4567"), "971501234567");
});

Deno.test("all 11 SSR routes render 200 with metadata, canonical, JSON-LD, and security headers", async () => {
  for (const route of SITE_ROUTES) {
    const req = new Request(`http://127.0.0.1:8080${route.path}`);
    const res = await handleRequest(req);
    assertEquals(res.status, 200, `Expected 200 for ${route.path}`);
    const html = await res.text();
    assertStringIncludes(html, 'lang="en" dir="ltr"');
    assertStringIncludes(html, 'rel="canonical"');
    assertStringIncludes(html, 'application/ld+json');
    assertStringIncludes(res.headers.get("X-Content-Type-Options") ?? "", "nosniff");
    assertStringIncludes(res.headers.get("X-Frame-Options") ?? "", "DENY");
  }
});

Deno.test("Arabic SSR query sets RTL attributes and Arabic title metadata", async () => {
  const req = new Request("http://127.0.0.1:8080/natural-diamonds?lang=ar");
  const res = await handleRequest(req);
  assertEquals(res.status, 200);
  const html = await res.text();
  assertStringIncludes(html, 'lang="ar" dir="rtl"');
  assertStringIncludes(html, "الألماس الطبيعي");
});

Deno.test("robots.txt, sitemap.xml, 404, and path traversal safety", async () => {
  const robots = await handleRequest(new Request("http://127.0.0.1:8080/robots.txt"));
  assertEquals(robots.status, 200);
  assertStringIncludes(await robots.text(), "Sitemap:");

  const sitemap = await handleRequest(new Request("http://127.0.0.1:8080/sitemap.xml"));
  assertEquals(sitemap.status, 200);
  const xml = await sitemap.text();
  assertStringIncludes(xml, "/find-a-diamond");
  assertStringIncludes(xml, "/custom-shape-diamonds");

  const notFound = await handleRequest(new Request("http://127.0.0.1:8080/does-not-exist"));
  assertEquals(notFound.status, 404);
  await notFound.text();

  const traversal = await handleRequest(new Request("http://127.0.0.1:8080/assets/../../.env"));
  assertEquals(traversal.status, 404);
  await traversal.text();
});

Deno.test("GET and HEAD /api/health and /api/config return safe non-secret responses", async () => {
  const prevWa = Deno.env.get("WHATSAPP_NUMBER");
  Deno.env.set("WHATSAPP_NUMBER", "{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}");
  try {
    const headHealth = await handleRequest(new Request("http://127.0.0.1:8080/api/health", { method: "HEAD" }));
    assertEquals(headHealth.status, 200);
    const headConfig = await handleRequest(new Request("http://127.0.0.1:8080/api/config", { method: "HEAD" }));
    assertEquals(headConfig.status, 200);

    const res = await handleRequest(new Request("http://127.0.0.1:8080/api/config"));
    assertEquals(res.status, 200);
    const cfg = await res.json();
    assertEquals(cfg.whatsappConfigured, false);
    assertEquals(cfg.whatsappNumber, "");
    assertEquals(cfg.dubaiBuilding, "Mariyam Building, Dubai");
    assertEquals("serviceAccountPrivateKey" in cfg, false);
    assertEquals("spreadsheetId" in cfg, false);
    assertEquals("driveUploadConfigured" in cfg, true);
    assertEquals("notificationsConfigured" in cfg, true);
  } finally {
    if (prevWa === undefined) Deno.env.delete("WHATSAPP_NUMBER");
    else Deno.env.set("WHATSAPP_NUMBER", prevWa);
  }
});

Deno.test("honest 503 failure when Google Sheets is not configured and local dev mode is off", async () => {
  resetRateLimitState();
  Deno.env.set("ALLOW_LOCAL_DEV_STORAGE", "false");
  Deno.env.delete("GOOGLE_SHEETS_SPREADSHEET_ID");
  Deno.env.delete("GOOGLE_APPS_SCRIPT_WEBHOOK_URL");

  const res = await handleRequest(
    new Request("http://127.0.0.1:8080/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        diamondType: "Natural Diamond",
        shapes: ["Round"],
        certification: "Certified",
        preferredLab: "GIA",
        fullName: "Test Buyer",
        whatsappNumber: "+971 50 555 0101",
        country: "UAE",
        consent: true,
        idempotencyKey: "no-sheet-key-1",
      }),
    }),
  );
  assertEquals(res.status, 503);
  const body = await res.json();
  assertEquals(body.ok, false);
  assertEquals(body.code, "NOT_CONFIGURED");
});

Deno.test("validation rejects missing/invalid fields and honeypot submissions", () => {
  const missing = validateDiamondEnquiry({});
  assertEquals(missing.ok, false);
  assert(Boolean(missing.errors.diamondType));
  assert(Boolean(missing.errors.certification));
  assert(Boolean(missing.errors.fullName));
  assert(Boolean(missing.errors.whatsappNumber));
  assert(Boolean(missing.errors.country));
  assert(Boolean(missing.errors.consent));

  const badCarat = validateDiamondEnquiry({
    diamondType: "Lab-Grown Diamond",
    minCarat: "2.5",
    maxCarat: "1.0",
    colours: ["Fancy colour"],
    fancyColour: "",
    certification: "Either / No preference",
    fullName: "Sara",
    whatsappNumber: "+971501234567",
    country: "UAE",
    email: "not-an-email",
    consent: true,
  });
  assertEquals(badCarat.ok, false);
  assert(Boolean(badCarat.errors.maxCarat));
  assert(Boolean(badCarat.errors.fancyColour));
  assert(Boolean(badCarat.errors.email));

  const spam = validateDiamondEnquiry({
    website: "https://spam.example",
    diamondType: "Natural Diamond",
    certification: "Certified",
    fullName: "Bot",
    whatsappNumber: "+971501234567",
    country: "UAE",
    consent: true,
  });
  assertEquals(spam.ok, false);
});

Deno.test("end-to-end enquiries, duplicate guard, formula escaping, and upload security in local-dev mode", async () => {
  resetRateLimitState();
  Deno.env.set("ALLOW_LOCAL_DEV_STORAGE", "true");
  Deno.env.set("PRIVATE_UPLOAD_DIR", TEST_UPLOAD_DIR);
  Deno.env.delete("ADMIN_ACCESS_TOKEN");

  // 1. Natural diamond enquiry + formula injection attempt
  const natRes = await handleRequest(
    new Request("http://127.0.0.1:8080/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        diamondType: "Natural Diamond",
        shapes: ["Emerald", "Oval"],
        minCarat: "1.0",
        maxCarat: "2.0",
        colours: ["D", "E"],
        clarities: ["VVS1"],
        cuts: ["Ideal", "Excellent"],
        certification: "Certified",
        preferredLab: "GIA",
        quantityType: "One diamond",
        currency: "AED",
        additionalRequirements: "=1+1 test note",
        fullName: "Amina Al Test",
        whatsappNumber: "+971 50 111 2233",
        country: "United Arab Emirates",
        consent: true,
        idempotencyKey: "e2e-nat-1",
      }),
    }),
  );
  assertEquals(natRes.status, 201);
  const natJson = await natRes.json();
  assertEquals(natJson.ok, true);
  assertEquals(natJson.storageMode, "local-dev");
  assertMatch(natJson.referenceId, /^DA-\d{8}-[A-F0-9]{6}$/);

  // 2. Duplicate submission returns same reference ID
  const dupRes = await handleRequest(
    new Request("http://127.0.0.1:8080/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({
        diamondType: "Natural Diamond",
        shapes: ["Emerald", "Oval"],
        certification: "Certified",
        fullName: "Amina Al Test",
        whatsappNumber: "+971 50 111 2233",
        country: "United Arab Emirates",
        consent: true,
        idempotencyKey: "e2e-nat-1",
      }),
    }),
  );
  assertEquals(dupRes.status, 200);
  const dupJson = await dupRes.json();
  assertEquals(dupJson.duplicate, true);
  assertEquals(dupJson.referenceId, natJson.referenceId);

  // Verify formula injection escaped and Cut field saved in JSONL
  const savedRaw = await Deno.readTextFile(DEV_JSONL);
  assertStringIncludes(savedRaw, "'=1+1 test note");
  assertStringIncludes(savedRaw, "Ideal, Excellent");

  // 3. Lab-grown diamond enquiry
  const labRes = await handleRequest(
    new Request("http://127.0.0.1:8080/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({
        diamondType: "Lab-Grown Diamond",
        shapes: ["Pear"],
        certification: "Non-certified",
        preferredLab: "GIA", // must be cleared server-side when Non-certified
        noFixedBudget: true,
        fullName: "Rohan Mehta",
        whatsappNumber: "+91-98200-11223",
        country: "India",
        consent: true,
        idempotencyKey: "e2e-lab-1",
      }),
    }),
  );
  assertEquals(labRes.status, 201);
  await labRes.json();

  // 4. Custom shape request WITHOUT image
  const csNoImg = await handleRequest(
    new Request("http://127.0.0.1:8080/api/custom-shape", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
      body: JSON.stringify({
        fullName: "Tariq",
        whatsappNumber: "+971504445566",
        country: "UAE",
        diamondType: "Either / Open to Suggestions",
        designType: "Alphabet / initial",
        designDescription: "Minimalist geometric letter A cut with step facets",
        consent: true,
        idempotencyKey: "e2e-cs-noimg",
      }),
    }),
  );
  assertEquals(csNoImg.status, 201);
  const csNoImgJson = await csNoImg.json();
  assertEquals(csNoImgJson.fileUploaded, false);
  assertMatch(csNoImgJson.referenceId, /^DA-CS-/);

  // 5. Custom shape request WITH valid PNG upload
  const fdValid = new FormData();
  fdValid.append("fullName", "Noor");
  fdValid.append("whatsappNumber", "+971507778899");
  fdValid.append("country", "UAE");
  fdValid.append("diamondType", "Natural Diamond");
  fdValid.append("designType", "Symbol");
  fdValid.append("designDescription", "Crest emblem outline matching attached sketch");
  fdValid.append("consent", "true");
  fdValid.append("idempotencyKey", "e2e-cs-img");
  fdValid.append("referenceFile", new File([VALID_PNG_BYTES], "sketch.png", { type: "image/png" }));

  const csImg = await handleRequest(
    new Request("http://127.0.0.1:8080/api/custom-shape", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.4" },
      body: fdValid,
    }),
  );
  assertEquals(csImg.status, 201);
  const csImgJson = await csImg.json();
  assertEquals(csImgJson.fileUploaded, true);

  // 6. Custom shape request WITH forged magic bytes MUST fail 400
  const fdForged = new FormData();
  fdForged.append("fullName", "Test Forged");
  fdForged.append("whatsappNumber", "+971507778899");
  fdForged.append("country", "UAE");
  fdForged.append("diamondType", "Natural Diamond");
  fdForged.append("designType", "Logo");
  fdForged.append("designDescription", "Attempting invalid upload");
  fdForged.append("consent", "true");
  fdForged.append("idempotencyKey", "e2e-cs-forged");
  fdForged.append(
    "referenceFile",
    new File([new TextEncoder().encode("<script>alert(1)</script>")], "fake.png", { type: "image/png" }),
  );
  const csForged = await handleRequest(
    new Request("http://127.0.0.1:8080/api/custom-shape", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.5" },
      body: fdForged,
    }),
  );
  assertEquals(csForged.status, 400);
  await csForged.json();

  // 7. Custom jewellery enquiry
  const cjRes = await handleRequest(
    new Request("http://127.0.0.1:8080/api/custom-jewellery", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.6" },
      body: JSON.stringify({
        fullName: "Layla",
        whatsappNumber: "+971509990011",
        country: "UAE",
        jewelleryType: "Pendant",
        diamondPreference: "Natural Diamond",
        designDescription: "Simple oval solitaire pendant discussion",
        consent: true,
        idempotencyKey: "e2e-cj-1",
      }),
    }),
  );
  assertEquals(cjRes.status, 201);
  const cjJson = await cjRes.json();
  assertMatch(cjJson.referenceId, /^DA-CJ-/);

  // 8. Contact enquiry
  const ctRes = await handleRequest(
    new Request("http://127.0.0.1:8080/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.7" },
      body: JSON.stringify({
        fullName: "Omar",
        whatsappNumber: "+971502223344",
        country: "UAE",
        topic: "Collection & Delivery Information",
        message: "Asking about office collection at Mariyam Building.",
        consent: true,
        idempotencyKey: "e2e-ct-1",
      }),
    }),
  );
  assertEquals(ctRes.status, 201);
  const ctJson = await ctRes.json();
  assertMatch(ctJson.referenceId, /^DA-CT-/);

  // 9. Admin upload endpoint is disabled without token
  const adminRes = await handleRequest(new Request("http://127.0.0.1:8080/api/admin/uploads/fake.png"));
  assertEquals(adminRes.status, 403);
  await adminRes.json();

  // Clean up test data artifacts
  await Deno.remove("./data", { recursive: true }).catch(() => {});
});
