# Dar Almas Jewellery — Setup & Deployment Guide

This project is a complete full-stack **Deno 2 + TypeScript** website with zero heavy external runtime dependencies, server-rendered SEO metadata, clean URLs, bilingual EN/AR (RTL) support, secure server-side form validation, private file uploads, WhatsApp click-to-chat integration, and Google Sheets persistence.

---

## 1. Local Development

### Prerequisites
- **Deno 2.x** (verified on `deno 2.9.8` in this workspace)

### Quick Start
1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. For local previewing of enquiry submissions **before** Google Sheets is connected, set:
   ```env
   ALLOW_LOCAL_DEV_STORAGE=true
   ```
   *(Submissions are written to `./data/enquiries-dev.jsonl` and clearly labelled as `local-dev` mode. Set this back to `false` in production so enquiries only report success when saved to Google Sheets.)*
3. Start the server:
   ```powershell
   deno task start
   ```
   *(Or `deno task dev` for auto-reload.)*
4. Open `http://127.0.0.1:8080`.

### Run Checks & Tests
```powershell
deno task check
deno task test
```

---

## 2. Official Brand Logo Setup

Per brand guidelines, **no replacement logo or symbol has been invented**.

1. Place the official Dar Almas Jewellery logo inside `public/assets/` (for example `public/assets/logo.png` or `public/assets/logo.svg`).
   - Prefer a transparent or clean light/ivory background version.
   - Do not crop, stretch, recolour, or alter the asset.
2. Set in `.env`:
   ```env
   BRAND_LOGO_PATH=/assets/logo.png
   ```
3. Restart the server. The exact image automatically renders in the header, mobile drawer, and footer.

---

## 3. WhatsApp Configuration

Set the official business number in digits with country code (no `+` or spaces required; punctuation is automatically stripped):

```env
WHATSAPP_NUMBER=9715XXXXXXXX
```

Until configured, all WhatsApp buttons are gracefully disabled with a clear tooltip/placeholder so no broken links appear.

---

## 4. Google Sheets Setup & Exact Column Headers

Create a single Google Sheet workbook with these **4 exact tab names** and copy row 1 headers verbatim:

### Tab 1: `Diamond Enquiries`
```
Enquiry ID | Submission Date / Time | Enquiry Type | Diamond Type | Shape(s) | Custom Shape Description | Minimum Carat | Maximum Carat | Exact Carat / Size | Colour | Fancy Colour | Clarity | Cut Preference | Certification Preference | Preferred Laboratory | Quantity Type | Quantity | Minimum Budget | Maximum Budget | Currency | Additional Requirements | Customer Name | WhatsApp Number | Country / Location | Email | Preferred Contact Method | Consent | Status | Uploaded File Reference | Source Page | Internal Notes
```

### Tab 2: `Custom Shape Requests`
```
Enquiry ID | Submission Date / Time | Customer Name | WhatsApp Number | Country / Location | Diamond Type Preference | Design Type | Design Description | Approximate Size | Quantity | Colour / Clarity Preference | Budget | Currency | Uploaded Reference File | Additional Comments | Consent | Status | Internal Notes
```

### Tab 3: `Custom Jewellery Enquiries`
```
Enquiry ID | Submission Date / Time | Customer Name | WhatsApp Number | Country / Location | Jewellery Type | Diamond Preference | Design Description | Budget | Currency | Uploaded Reference File | Additional Requirements | Consent | Status | Internal Notes
```

### Tab 4: `Contact Enquiries`
```
Enquiry ID | Submission Date / Time | Customer Name | WhatsApp Number | Country / Location | Email | Topic | Message | Consent | Status | Internal Notes
```

Use the **Status** column manually (`New`, `Contacted`, `In Discussion`, `Confirmed`, `Closed`).

### Option A — Google Sheets API v4 via Service Account (Recommended)
1. In Google Cloud Console, enable **Google Sheets API** (and **Google Drive API** if storing uploads in Drive).
2. Create a Service Account and generate a JSON key.
3. Share your Google Sheet with the service account email (`client_email`) as **Editor**.
4. Set in `.env` (server-side only — never expose in client code):
   ```env
   GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
   GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ALLOW_LOCAL_DEV_STORAGE=false
   ```

### Option B — Google Apps Script Webhook
1. Open the spreadsheet → **Extensions → Apps Script**.
2. Paste the contents of `docs/google-apps-script.gs`.
3. In **Project Settings → Script Properties**, add `SHARED_SECRET` with a strong random value.
4. Deploy as **Web app** (Execute as: Me, Who has access: Anyone).
5. Set in `.env`:
   ```env
   GOOGLE_APPS_SCRIPT_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   GOOGLE_APPS_SCRIPT_SHARED_SECRET=same_random_value
   ALLOW_LOCAL_DEV_STORAGE=false
   ```

---

## 5. Secure Reference File Storage Setup

Customer sketches, photos, logos, and PDFs uploaded via **Custom Shape Diamonds** or **Custom Jewellery** are validated server-side for:
- Allowed extensions: `.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`
- MIME type match
- Binary magic bytes verification
- Size limit (`MAX_UPLOAD_MB`, default `8` MB)

### Option A — Private Google Drive Folder (Recommended for Cloud/Stateless Hosting)
1. Create a private folder in Google Drive.
2. Share it with your Service Account email as **Editor**.
3. Set in `.env`:
   ```env
   GOOGLE_DRIVE_UPLOAD_FOLDER_ID=your_folder_id
   ```
   The Drive file ID and original filename are saved inside the sheet row (`drive:<id> (<filename>)`).

### Option B — Private Local Disk Directory
When Google Drive is not configured, files are written outside `/public` to `PRIVATE_UPLOAD_DIR` (default `./data/uploads`) using non-guessable UUID filenames. To download files over HTTP, set a strong `ADMIN_ACCESS_TOKEN` and call:
```http
GET /api/admin/uploads/<fileId>
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

---

## 6. Deployment

Deploy to any HTTPS-enabled Deno 2 host (e.g., **Deno Deploy**, a VPS with systemd/Caddy/Nginx, or a Docker container running `denoland/deno:alpine`):

- Set `HOST=0.0.0.0`, `PORT=8080`, `SITE_URL=https://your-production-domain.com`.
- Set `ALLOW_LOCAL_DEV_STORAGE=false`.
- Ensure HTTPS termination and keep `.env` outside source control.
- Verify `/api/health`, `/robots.txt`, `/sitemap.xml`, and one test enquiry on each form tab.
