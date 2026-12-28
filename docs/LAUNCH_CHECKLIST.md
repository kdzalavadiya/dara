# Dar Almas Jewellery — Pre-Launch Checklist

No business facts were invented during development. Complete each item below before making the website publicly accessible:

- [ ] **Official logo asset** — Supply transparent PNG/SVG logo at `public/assets/logo.png` (or `.svg`) and set `BRAND_LOGO_PATH`.
- [ ] **Official WhatsApp number** — Replace placeholder `{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}` by setting `WHATSAPP_NUMBER` in `.env`.
- [ ] **Production site URL** — Set `SITE_URL` in `.env` for canonical links, Open Graph URLs, `robots.txt`, and `sitemap.xml`.
- [ ] **Exact Dubai office details** — Confirm whether to publish exact office/unit number (`DUBAI_OFFICE_UNIT`), street address, and map coordinates at Mariyam Building, Dubai.
- [ ] **Dubai office opening hours** — Set `DUBAI_OPENING_HOURS` once officially confirmed.
- [ ] **Business email address** — Set `CONTACT_EMAIL` if an official public email should be displayed.
- [ ] **Social media URLs** — Set `SOCIAL_INSTAGRAM_URL`, `SOCIAL_FACEBOOK_URL`, `SOCIAL_LINKEDIN_URL` only for real official accounts.
- [ ] **Final Arabic translation review** — Have a native Arabic speaker review `public/js/i18n/ar.js` for brand tone and exact UAE trade terminology.
- [ ] **Privacy Policy & Terms legal review** — Replace `{{PRIVACY_CONTACT_DETAILS}}` in `en.js` and `ar.js` and complete legal review.
- [ ] **Google Sheets workbook** — Create the 4 tabs (`Diamond Enquiries`, `Custom Shape Requests`, `Custom Jewellery Enquiries`, `Contact Enquiries`) and configure Service Account credentials or Apps Script webhook.
- [ ] **Secure file storage** — Configure `GOOGLE_DRIVE_UPLOAD_FOLDER_ID` (recommended) or `PRIVATE_UPLOAD_DIR` + `ADMIN_ACCESS_TOKEN`.
- [ ] **Disable local dev storage** — Ensure `ALLOW_LOCAL_DEV_STORAGE=false` in production.
- [ ] **Product photography review** — Replace illustrative studio photographs in `public/images/` whenever approved real brand photography is ready (note: current images are explicitly captioned as illustrative).
- [ ] **Verified policies** — Add any confirmed return, warranty, shipping timeframe, tax/duty, or accepted payment-method statements once approved by the business.
