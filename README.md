# Dar Almas Jewellery — Website

A complete bilingual (English + Arabic RTL), enquiry-first diamond sourcing website for **Dar Almas Jewellery**.

Built around India-based manufacturing and stock with customer collection and payment at **Mariyam Building, Dubai** — with **no shopping cart, no fake inventory, no invented prices, and no online checkout**.

---

## Project Structure

- `public/` — Complete frontend (HTML, CSS design system, ES modules, EN/AR dictionaries, illustrative studio diamond photography, `_redirects`, `robots.txt`, `sitemap.xml`)
- `lib/` — Shared backend logic (environment loader supporting Deno & Netlify Edge, central config, validation, spreadsheet formula escaping, Google Sheets API v4 / Apps Script, Google Drive / private local upload storage, rate limiting, SEO generators)
- `server.ts` — Deno 2 server providing SSR metadata injection, static serving, and all `/api/*` endpoints
- `netlify/edge-functions/api.ts` — Deno-powered Netlify Edge Function routing `/api/*`, `/sitemap.xml`, and `/robots.txt` through the exact same backend logic
- `tests/server_test.ts` — Automated Deno test suite
- `docs/` — Detailed guides (`SETUP.md`, `LAUNCH_CHECKLIST.md`, `TESTING.md`, `google-apps-script.gs`)

---

## Quick Start (Local Preview)

1. Install **Deno 2** (already available in this environment).
2. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
3. To test form submissions locally before connecting Google Sheets, set:
   ```env
   ALLOW_LOCAL_DEV_STORAGE=true
   ```
4. Start the server:
   ```powershell
   deno task start
   ```
5. Open `http://127.0.0.1:8080/`.

### Run Checks & Tests
```powershell
deno task check
deno task test
```

---

## Publishing the Website

### Option 1 — Netlify (Recommended if deploying from Git)
1. Push this entire repository to GitHub/GitLab.
2. In **Netlify → Add new site → Import an existing project**, select the repository.
   - Netlify automatically reads `netlify.toml` (`publish = "public"` + `[[edge_functions]]` for `/api/*`, `/sitemap.xml`, and `/robots.txt`).
3. In **Netlify → Site Settings → Environment Variables**, add the variables from `.env.example` (set `ALLOW_LOCAL_DEV_STORAGE=false`).
   - For file uploads on Netlify Edge, configure **Google Drive** (`GOOGLE_DRIVE_UPLOAD_FOLDER_ID` + service account) because serverless runtimes do not keep local disk files.

> **Important note about Netlify Drop (drag-and-drop):**
> Dragging and dropping **only the `public` folder** works for a quick **visual preview** (all pages, images, EN/AR RTL, routing via `_redirects`), **but Netlify Drop does not deploy Edge Functions or backend APIs**. Use Git deployment or Deno Deploy for live Google Sheets form submissions and uploads.

### Option 2 — Deno Deploy
1. Push the repository to GitHub.
2. Create a project on **Deno Deploy** and set the entrypoint to `server.ts`.
3. Add your environment variables in the Deno Deploy dashboard (`ALLOW_LOCAL_DEV_STORAGE=false`).

---

## Still Required Before Public Launch

See [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md) for the complete list. Key items:
- Official Dar Almas logo file (`public/assets/logo.png` or `.svg` → set `BRAND_LOGO_PATH`)
- Official WhatsApp number with country code (`WHATSAPP_NUMBER`)
- Production domain (`SITE_URL`)
- Google Sheets credentials (Service Account or Apps Script webhook) + exact headers in [docs/SETUP.md](docs/SETUP.md)
- Google Drive folder ID (`GOOGLE_DRIVE_UPLOAD_FOLDER_ID`) for customer reference uploads in serverless/cloud hosting
- Native Arabic review of `public/js/i18n/ar.js` and legal review of Privacy Policy / Terms
