# Dar Almas Jewellery — Testing Matrix

Run the automated test suite at any time:

```powershell
deno task check
deno task test
```

## Verified Flows (Automated in `tests/server_test.ts`)

1. All 11 SSR page routes return HTTP `200`, accurate `<title>`, `<meta name="description">`, canonical URL, Open Graph tags, JSON-LD, and security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`).
2. Dynamic `/robots.txt` and `/sitemap.xml` list all 11 clean routes.
3. Missing/unknown route returns HTTP `404` cleanly.
4. Directory traversal attempts (`/../server.ts`, `/assets/../../.env`) are blocked.
5. Arabic route (`?lang=ar`) returns `<html lang="ar" dir="rtl">` and Arabic metadata.
6. `GET /api/config` exposes only safe non-secret values (no private keys or spreadsheet IDs).
7. Missing Google Sheets configuration honestly returns `503 NOT_CONFIGURED` (never fakes success!).
8. `Find a Diamond` submission validation:
   - Natural diamond enquiry succeeds with unique `DA-...` reference ID.
   - Lab-grown diamond enquiry succeeds.
   - Either / no-preference selection succeeds.
   - Missing/invalid required fields return `400` with per-field errors.
   - International phone formats (`+971 50 123 4567`, `+44 (20) 7946 0958`, `+91-98200-12345`) are accepted.
   - Duplicate submission within idempotency window returns the same reference ID (`duplicate: true`).
   - Spreadsheet formula-injection values (`=SUM(A1)`, `+cmd`, `@RISK`, `-1+1`) are escaped with a leading `'`.
9. `Custom Shape Diamonds` submission:
   - Without image succeeds (`DA-CS-...`).
   - With valid PNG magic-byte image succeeds and saves outside `/public`.
   - With forged/invalid file content (e.g. text renamed to `.png`) is rejected with `400`.
   - Unsupported extension (`.exe` / `.html`) is rejected with `400`.
10. `Custom Jewellery` enquiry succeeds (`DA-CJ-...`) into separate sheet tab.
11. `Contact` enquiry succeeds (`DA-CT-...`) into separate sheet tab.
12. Protected admin upload download returns `403` when disabled / `401` when unauthorized.
13. Honeypot bot field rejects silent spam submissions.
14. Missing WhatsApp configuration keeps `whatsappConfigured: false` cleanly without inventing a number.

## Manual Visual & Browser QA Recommended After Launch Configuration
- Verify official logo asset proportions on light ivory header/footer.
- Test EN ↔ AR toggle and RTL alignment on mobile (375px), tablet (768px), laptop (1280px), and large desktop (1600px).
- Test real Google Sheets live append and real Google Drive upload after filling `.env`.
- Test live WhatsApp click-to-chat deep link encoding on iOS and Android once `WHATSAPP_NUMBER` is set.
