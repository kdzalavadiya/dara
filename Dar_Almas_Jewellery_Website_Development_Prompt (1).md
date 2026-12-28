# Dar Almas Jewellery — Complete Website Development Prompt

## 1. Your role

Act as a senior UI/UX designer, luxury-brand web designer, frontend and backend developer, and technical architect. Build a complete, production-ready, responsive website for **Dar Almas Jewellery**.

Do not deliver only a mockup, static design, or a homepage concept. Build the complete website, including all required pages, customer enquiry flows, form validation, Google Sheets integration, image uploads, Arabic language support, responsive layouts, and setup documentation.

Before coding, inspect the project environment and choose a practical, maintainable technology stack that is supported by the environment. If a project already exists, preserve its working structure and improve it rather than unnecessarily replacing it.

If a required business detail is not provided, use a clearly marked configuration placeholder. Do not invent phone numbers, exact addresses, certifications, business claims, prices, inventory, delivery promises, or customer testimonials.

---

## 2. Business overview and positioning

**Brand:** Dar Almas Jewellery

**Primary business:** Supplying and selling diamonds.

**Secondary business:** Custom-made jewellery.

Dar Almas Jewellery supplies:

- Natural diamonds.
- Lab-grown diamonds, including CVD and HPHT where applicable.
- Certified diamonds.
- Non-certified diamonds.
- Standard diamond shapes and a wide range of sizes, colours and clarities.
- Fancy-colour diamonds.
- Custom-shaped diamonds made to a customer's requested design, subject to feasibility. Examples include animals, alphabets, initials, logos, symbols and other original shapes.
- Custom jewellery made to customer requirements. Jewellery is a secondary service and must not dominate the website.

The website must position Dar Almas primarily as a **diamond supplier**, not as a conventional online jewellery shop.

### Target customers

The business serves all of the following, with **Dubai and the UAE as the first-priority market**:

1. Individual and retail customers.
2. Jewellery manufacturers.
3. Diamond and jewellery wholesalers.
4. Jewellery retailers and dealers.
5. International diamond buyers.

The website should feel credible to experienced trade buyers while remaining easy for first-time retail customers to understand.

### Business operations

- Manufacturing facilities and stock are based in India.
- A customer collection and payment office is located at **Mariyam Building, Dubai**.
- Customers first contact Dar Almas through WhatsApp or submit a website enquiry.
- Dar Almas personally discusses the customer's requirements and provides suitable options, specifications, videos and prices.
- Once the customer confirms the selection, the diamond is shipped from India to the Dubai office.
- The customer visits the Dubai office to collect the diamond and make payment.
- Free collection from the Dubai office is the preferred option.
- Delivery to a customer's home, shop or other address can be arranged at an additional cost. Do not display an invented delivery fee.

Do not imply that all diamonds are physically available in Dubai immediately. Explain the process accurately: selected items can be arranged and shipped to the Dubai collection office after confirmation.

---

## 3. Website business model — important

This is **not a conventional e-commerce website**.

There must be:

- No shopping cart.
- No online checkout.
- No online payment gateway.
- No automatic purchase confirmation.
- No fake stock counters or fabricated availability.
- No automatically generated product prices unless real prices are supplied through a verified data source.

All purchases are discussed and confirmed personally through WhatsApp or direct contact with Dar Almas.

The main website conversion goal is to generate qualified diamond enquiries.

Every relevant page should make it easy to:
- Contact Dar Almas on WhatsApp.
- Submit a structured diamond enquiry.
- Request a custom-shaped diamond.
- Request custom jewellery.
- Ask about collection or address delivery.

WhatsApp contact details must be configurable in one central settings/configuration file. Use a placeholder such as `{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}` until the actual number is supplied. Do not invent a number.

---

## 4. Brand identity and visual direction

The customer will provide the official Dar Almas Jewellery logo as an image asset. Use that exact logo.

### Logo rules

- Do not redraw, recreate, reinterpret, crop, stretch, recolour or alter the logo.
- Preserve its original proportions and clear space.
- Use a transparent or clean light background version where available.
- If the supplied logo has a white background, place it on compatible light sections without making the background look like an obvious pasted rectangle.
- Do not generate a replacement logo or a new symbol.

### Visual identity

The logo establishes the visual direction:

- Champagne / antique gold line art.
- Elegant black wordmark.
- White and warm ivory background.
- Refined serif typography.
- Minimal, geometric luxury styling.

Suggested starting palette (sample and adjust to the supplied logo asset):
- Warm ivory: `#FDFCF8`
- Clean white: `#FFFFFF`
- Deep charcoal: `#171717`
- Champagne gold: `#B99A45`
- Muted gold: `#C9AE68`
- Soft warm grey: `#77736B`
- Light border: `#E9E5DC`

Use gold as an accent, not as a large shiny gradient. Avoid a yellow-gold overload.

### Design character

Create a high-end, editorial diamond-house aesthetic:
- Spacious layouts.
- Strong typographic hierarchy.
- Restrained gold accents.
- Large, beautiful diamond and jewellery photography.
- Fine borders and subtle separators.
- Carefully balanced white space.
- Sophisticated, calm and trustworthy presentation.

### Avoid

- Generic jewellery-store templates.
- Overly flashy gold gradients.
- Excessive glitter, flares, lens effects or artificial sparkle.
- CGI-looking diamonds.
- Fake-looking luxury interiors.
- Busy backgrounds.
- Too many rounded cards.
- Excessive animations and scroll effects.
- Unnecessary icons and decorative elements.
- AI-generated-looking stock imagery.
- Countdown timers, fake scarcity, fake reviews or fabricated trust badges.

Photography should look like real professional jewellery and diamond studio photography. Prefer clean macro photography, realistic facets, natural reflections, accurate stone proportions and soft studio lighting. Do not distort diamonds or imply a stone has a grade or certification that has not been verified.

---

## 5. Sitemap and navigation

Build these pages or equivalent fully working routes:

1. **Home**
2. **Natural Diamonds**
3. **Lab-Grown Diamonds**
4. **Find a Diamond** — the main enquiry tool.
5. **Custom Shape Diamonds** — dedicated custom design enquiry with image upload.
6. **Custom Jewellery** — secondary service.
7. **About Dar Almas**
8. **Contact**
9. **FAQ**
10. **Privacy Policy**
11. **Terms / Enquiry and Collection Information**

Suggested desktop navigation:

- Home
- Natural Diamonds
- Lab-Grown Diamonds
- Find a Diamond
- Custom Designs
- About
- Contact

Make “Find a Diamond” visually prominent but elegant. Custom Jewellery can be nested under “Custom Designs” or shown as a secondary navigation item.

On mobile, provide a polished, accessible menu. Keep a visible WhatsApp contact action without obstructing content.

### Header

- Official logo on the left for English LTR layout.
- Navigation in the centre or right.
- Language switcher: EN | العربية.
- A refined WhatsApp enquiry action.
- Sticky header only if it remains compact and does not cover content.

### Footer

Include:
- Official brand logo.
- Short, accurate company introduction.
- Quick navigation.
- Natural diamonds and lab-grown diamonds links.
- Find a Diamond link.
- Custom design links.
- WhatsApp contact placeholder.
- Dubai collection office: Mariyam Building, Dubai.
- Language switcher.
- Privacy Policy and Terms.
- Social media links only when actual URLs are provided.

Do not invent social profiles or contact information.

---

## 6. Homepage requirements

Create a premium homepage that quickly explains what Dar Almas does and directs users to diamond enquiries.

### Section 1 — Hero

Use a refined, high-impact diamond photograph. The hero must clearly communicate that Dar Almas specialises in diamonds.

Suggested copy direction (you may refine the wording without inventing claims):

**Headline:** Discover the Diamond You Have in Mind

**Supporting text:** Explore natural and lab-grown diamonds, from classic shapes to distinctive custom designs. Share your requirements with Dar Almas and receive personal assistance.

Primary CTA: **Find Your Diamond**

Secondary CTA: **Chat on WhatsApp**

Do not make unverified claims such as “world's best”, “lowest prices”, “certified quality guaranteed” or “number one”.

### Section 2 — Main diamond categories

Present two prominent categories:
- Natural Diamonds
- Lab-Grown Diamonds

Each should have a relevant real-looking image, concise explanation and clear enquiry CTA.

### Section 3 — Find a Diamond

Introduce the guided diamond enquiry tool. Explain that customers can choose their specifications and the Dar Almas team will personally follow up.

CTA: **Start Your Diamond Request**

### Section 4 — Beyond Standard Shapes

Show that customers may enquire about distinctive custom-shaped diamonds, such as:
- Animals.
- Letters and initials.
- Logos and symbols.
- Personalised or original designs.

Make it clear that feasibility and production details are confirmed after reviewing the customer's reference and requirements.

CTA: **Request a Custom Shape**

### Section 5 — Custom Jewellery (secondary)

Show a smaller, elegant section for custom jewellery. Mention that jewellery can be discussed according to the customer's design and requirements. Do not let this section visually outweigh diamond sales.

CTA: **Discuss Custom Jewellery**

### Section 6 — How it works

Show a simple four-step process:

1. **Share your requirements** — Browse the website and submit a diamond request or contact Dar Almas on WhatsApp.
2. **Personal consultation** — Dar Almas discusses the requirements and shares suitable options, specifications, videos and pricing.
3. **Confirmation and arrangement** — Once the customer confirms the selection, the diamond is arranged for shipment to the Dubai office.
4. **Collect and pay in Dubai** — The customer visits the Mariyam Building office to collect the item and make payment.

Do not imply that the customer pays online.

### Section 7 — India manufacturing, Dubai collection

Explain the operating model accurately:
- Manufacturing and stock in India.
- Customer collection and payment at Mariyam Building, Dubai.
- Free office collection is preferred.
- Address delivery may be arranged at an additional cost.

Avoid unsupported claims about manufacturing capacity, years in business, origin guarantees or shipping time.

### Section 8 — Final CTA

Encourage customers to submit their requirements or contact Dar Almas personally.

---

## 7. Natural Diamonds page

Create a dedicated, informative page for natural diamonds.

Explain that customers can enquire about:
- Different shapes.
- Different carat weights and sizes.
- Colour grades.
- Clarity grades.
- Certified and non-certified options.
- Fancy colours, where available.
- Single-stone and multiple-stone requirements.

Possible shape options to display as examples:
- Round
- Oval
- Pear
- Emerald
- Princess
- Cushion
- Radiant
- Asscher
- Marquise
- Heart
- Other / custom

Do not claim every example is currently in stock.

Include a prominent CTA to open the Find a Diamond form with “Natural” preselected.

Certification information:
- Allow customers to request certified or non-certified diamonds.
- Do not imply that a non-certified diamond has a certificate.
- Do not display GIA, IGI, HRD or any other certification logo as an endorsement unless the business has permission and the specific claim is accurate.
- Never create fake certificate images or certificate numbers.

---

## 8. Lab-Grown Diamonds page

Create a dedicated page explaining that Dar Almas supplies lab-grown diamonds.

Where relevant, allow customers to enquire about:
- CVD.
- HPHT.
- Different shapes.
- Carat weights.
- Colours.
- Clarities.
- Certified and non-certified options.
- Quantity and budget.

Explain lab-grown diamonds accurately and neutrally. Do not describe them as natural diamonds. Do not make unsupported environmental, ethical, resale-value or price-comparison claims.

Include a CTA to open Find a Diamond with “Lab-Grown” preselected.

---

## 9. Main feature — Find a Diamond enquiry tool

This is one of the most important features of the entire website.

Build a polished, easy-to-use, multi-step or well-organised form. It must work well on desktop and mobile.

Page heading:

**Find a Diamond**

Suggested introduction:

“Tell us what you are looking for. Select your preferred diamond specifications and our team will personally contact you to discuss suitable options and pricing.”

### Form fields

#### A. Diamond type
Required single selection:
- Natural Diamond
- Lab-Grown Diamond
- Either / Open to Suggestions

#### B. Shape
Allow a selection of:
- Round
- Oval
- Pear
- Emerald
- Princess
- Cushion
- Radiant
- Asscher
- Marquise
- Heart
- Other / Custom Shape

Allow multi-select if customers may request more than one shape.

If “Other / Custom Shape” is selected, reveal a text field for the requested shape and a link to the Custom Shape Request page.

#### C. Carat / size
Provide:
- Minimum carat.
- Maximum carat.
- Optional exact carat or free-text size requirement.

Do not force users to choose both a minimum and maximum if they only know an approximate size.

#### D. Colour
For standard colour grades, provide a clear selectable range:
- D
- E
- F
- G
- H
- I
- J
- K–Z / Other

Also allow:
- Fancy colour.
- No preference.

If “Fancy colour” is selected, reveal a field for the preferred colour (for example, pink, blue, yellow, red or other). These are examples, not a promise of availability.

#### E. Clarity
Provide:
- FL
- IF
- VVS1
- VVS2
- VS1
- VS2
- SI1
- SI2
- I1 / Other
- No preference

Use correct standard spelling and clear labels.

#### F. Certification
Required or clearly selectable:
- Certified
- Non-certified
- Either / No preference

Do not imply that every stone is certified.

#### G. Certificate preference / laboratory
Show only when “Certified” or “Either” is selected:
- GIA
- IGI
- HRD
- Other / No preference

These are customer preferences only. Do not imply a specific laboratory certificate is guaranteed.

#### H. Quantity
- One diamond.
- Multiple diamonds.
- Matched pair / parcel.
- Other.

Allow a number or explanatory text when applicable.

#### I. Budget
Allow:
- Minimum budget (optional).
- Maximum budget (optional).
- Currency selection, with AED as the default for the Dubai-first audience.
- “Please advise / no fixed budget” option.

Support AED and, if practical, USD and INR. Do not invent prices.

#### J. Additional requirements
A free-text field for measurements, cut preferences, fluorescence, symmetry, polish, matching requirements or any other details. These are optional.

#### K. Customer contact details
Required:
- Full name.
- WhatsApp number with country code.
- Country / location.
Optional:
- Email address.
- Preferred contact method.

Default the market context to UAE only if the user selects it or it is clearly presented as a selectable option. Do not silently infer a customer's location.

#### L. Consent
Include a clear checkbox allowing Dar Almas to contact the customer about this enquiry. Link to the Privacy Policy.

### Form behaviour

- Validate required fields.
- Validate email and phone formats sensibly, but do not reject valid international numbers because of overly strict country-specific rules.
- Display helpful inline validation messages.
- Preserve entered values if the user goes back between steps.
- Show a review step before submission.
- Prevent accidental duplicate submissions.
- Display a clear success message only after the server confirms the enquiry was saved.
- On failure, display a helpful error and allow retry without losing the form data.
- Do not claim that a request has been received if the backend has not confirmed it.
- Use accessible labels, keyboard navigation and focus states.

### Submission result

On successful submission:
1. Save the complete enquiry to Google Sheets.
2. Create a unique enquiry reference ID.
3. Save a submission timestamp.
4. Display a confirmation message with the reference ID.
5. Provide a WhatsApp follow-up action if the customer wants to contact Dar Almas immediately.

Suggested confirmation:

“Thank you for your diamond enquiry. Your request has been received. The Dar Almas team will review your requirements and contact you personally.”

Do not promise a specific response time unless the business confirms one.

---

## 10. Custom Shape Diamonds page and image upload

This is a distinct and important service. It must not be buried inside the standard diamond form.

Page heading:

**A Diamond Shape of Your Own**

Suggested copy:

“Have a unique idea in mind? Share your design with Dar Almas. We can discuss custom-shaped diamond concepts such as animals, alphabets, initials, logos, symbols and other personalised designs.”

### Custom shape form fields

- Customer full name.
- WhatsApp number with country code.
- Country / location.
- Natural, lab-grown or open to suggestions.
- Desired design type:
  - Animal.
  - Alphabet / initial.
  - Logo.
  - Symbol.
  - Personalised design.
  - Other.
- Description of the requested design.
- Approximate size or carat, if known.
- Quantity.
- Preferred colour / clarity, if known.
- Budget and currency, optional.
- Reference image / drawing upload.
- Additional comments.
- Consent to be contacted.

### Image upload requirements

Customers must be able to upload a reference photograph, sketch, drawing or logo.

- Support common formats such as JPG, JPEG, PNG and PDF. WebP may be supported if practical.
- Display a preview before submission.
- Allow users to remove or replace an attachment.
- Apply sensible file size limits and explain them in the UI.
- Validate MIME type and extension on the server.
- Use secure file storage. Do not expose private uploaded files through public, guessable URLs.
- Store the file reference or secure link in the Google Sheet, along with the enquiry reference ID.
- If the upload fails, do not silently submit a request without telling the customer.
- Provide clear privacy information explaining that the image is shared with Dar Almas to assess the requested design.
- Never execute or render uploaded files as code.

Do not promise that every design can be manufactured. State that Dar Almas will review the design and confirm feasibility.

---

## 11. Custom Jewellery page

Custom jewellery is a secondary service. Keep the page elegant but less prominent than the diamond pages.

Show examples of possible jewellery categories:
- Rings.
- Pendants.
- Earrings.
- Bracelets.
- Necklaces.
- Other custom pieces.

Explain that customers can discuss a personalised jewellery design and diamond selection with Dar Almas.

Provide a custom jewellery enquiry form:
- Name.
- WhatsApp number.
- Country / location.
- Jewellery type.
- Natural or lab-grown diamond preference, if relevant.
- Design description.
- Approximate budget and currency, optional.
- Reference image upload, optional.
- Additional requirements.
- Contact consent.

Send this enquiry to the Google Sheets system as a separate enquiry type.

Do not invent metal options, production timelines, warranties, returns, or specific jewellery capabilities. If these are later confirmed, they can be added.

---

## 12. WhatsApp integration

WhatsApp is a primary contact channel.

Create a central configuration value:

`WHATSAPP_NUMBER = "{{WHATSAPP_NUMBER_WITH_COUNTRY_CODE}}"`

Use a standard WhatsApp click-to-chat URL with the number in international digits format (no spaces or plus sign in the URL number).

### Contextual WhatsApp messages

Each WhatsApp button should create a relevant prefilled message.

Examples:

**General contact**
“Hello Dar Almas Jewellery, I would like to know more about your diamonds.”

**Natural diamonds**
“Hello Dar Almas Jewellery, I am interested in natural diamonds. Please assist me with available options.”

**Lab-grown diamonds**
“Hello Dar Almas Jewellery, I am interested in lab-grown diamonds. Please assist me with available options.”

**Find a Diamond**
“Hello Dar Almas Jewellery, I have submitted a diamond enquiry. My reference number is [REFERENCE ID]. Please contact me.”

**Custom shape**
“Hello Dar Almas Jewellery, I would like to discuss a custom-shaped diamond design.”

**Custom jewellery**
“Hello Dar Almas Jewellery, I would like to discuss a custom jewellery requirement.”

Where possible, include the current page or enquiry reference in the message. URL-encode message text correctly.

Never send a WhatsApp message automatically. The customer must click the button and send the message themselves.

If the WhatsApp number is not yet configured, disable the action gracefully and show a clear placeholder in development mode. Do not expose a broken link.

---

## 13. Google Sheets enquiry management

All website enquiries must be saved to Google Sheets so the Dar Almas team can personally review and follow up.

Use a secure server-side integration. Never place Google service-account credentials, private API keys, access tokens or unrestricted sheet write credentials in frontend JavaScript.

### Preferred practical architecture

Use a backend endpoint or serverless function to validate and save enquiries to Google Sheets. Google Apps Script may be used as the receiving endpoint if implemented securely and documented. Choose the approach that best fits the actual deployment environment.

The frontend must submit to the backend, not directly to a publicly editable spreadsheet.

Use environment variables or a secure configuration mechanism for credentials and endpoints. Do not commit secrets to source control.

### Suggested Google Sheets structure

Use a single workbook with separate tabs:

#### Tab 1: `Diamond Enquiries`

Suggested columns:
- Enquiry ID
- Submission Date / Time
- Enquiry Type
- Diamond Type
- Shape(s)
- Custom Shape Description
- Minimum Carat
- Maximum Carat
- Exact Carat / Size
- Colour
- Fancy Colour
- Clarity
- Certification Preference
- Preferred Laboratory
- Quantity Type
- Quantity
- Minimum Budget
- Maximum Budget
- Currency
- Additional Requirements
- Customer Name
- WhatsApp Number
- Country / Location
- Email
- Preferred Contact Method
- Consent
- Status
- Uploaded File Reference
- Source Page
- Internal Notes

#### Tab 2: `Custom Shape Requests`

Suggested columns:
- Enquiry ID
- Submission Date / Time
- Customer Name
- WhatsApp Number
- Country / Location
- Diamond Type Preference
- Design Type
- Design Description
- Approximate Size
- Quantity
- Colour / Clarity Preference
- Budget
- Currency
- Uploaded Reference File
- Additional Comments
- Consent
- Status
- Internal Notes

#### Tab 3: `Custom Jewellery Enquiries`

Suggested columns:
- Enquiry ID
- Submission Date / Time
- Customer Name
- WhatsApp Number
- Country / Location
- Jewellery Type
- Diamond Preference
- Design Description
- Budget
- Currency
- Uploaded Reference File
- Additional Requirements
- Consent
- Status
- Internal Notes

### Enquiry status

Use a simple status field that the business can update manually:
- New
- Contacted
- In Discussion
- Confirmed
- Closed

Do not build a customer-facing spreadsheet editor. The spreadsheet is for the Dar Almas team only.

### Notifications

At minimum, new enquiries must appear promptly in the Google Sheet. If email notifications are implemented, make the recipient configurable and optional. Do not invent an email address.

### Reliability and security

- Validate all fields server-side.
- Sanitize user input.
- Protect against spam and automated submissions with suitable rate limiting and/or CAPTCHA if appropriate.
- Do not allow formula injection in spreadsheet cells. Escape values beginning with characters such as `=`, `+`, `-` or `@` where needed.
- Apply file upload limits and validation.
- Use unique enquiry IDs.
- Log server errors without logging sensitive credentials.
- Do not expose sheet IDs or credentials in public client code.
- Make backend failures visible to the customer without losing their entered data.
- Include clear instructions for creating the spreadsheet and configuring access.

---

## 14. About page

Explain the business model in a polished, factual way.

Suggested content direction:

“Dar Almas Jewellery serves customers seeking natural and lab-grown diamonds, from classic diamond shapes to distinctive custom designs. With manufacturing and stock based in India and a customer collection office in Dubai, Dar Almas works directly with customers to understand their requirements, discuss suitable options and arrange collection.”

Include two clear location/service blocks:

**India — Manufacturing and Stock**
Manufacturing operations and diamond stock are based in India.

**Dubai — Customer Collection and Payment**
Customer collection and payment are handled at the Dar Almas office at Mariyam Building, Dubai.

Do not publish an exact street address, unit number, map pin, telephone number or opening hours until confirmed by the business.

---

## 15. Contact page and collection information

Include:
- WhatsApp contact action.
- Dubai office collection information.
- Address text: Mariyam Building, Dubai.
- Free office collection as the preferred option.
- Address delivery can be arranged for an additional charge.
- A contact enquiry form if useful.

Do not invent:
- Building unit or office number.
- Street address.
- Google Maps coordinates.
- Opening hours.
- Email address.
- Phone number.
- Delivery fees.
- Delivery time estimates.

Use placeholders in the configuration and clearly identify what needs to be completed before launch.

---

## 16. FAQ page

Create a useful FAQ page with accurate answers based only on the business details below. Use cautious language where details are not yet confirmed.

Suggested questions:

1. What types of diamonds does Dar Almas Jewellery offer?
   - Natural and lab-grown diamonds, including certified and non-certified options.

2. Do you offer custom-shaped diamonds?
   - Customers can share ideas or reference designs for shapes such as animals, alphabets, logos and other designs. Dar Almas reviews the request and confirms feasibility.

3. Can I request a specific diamond shape, colour, clarity or carat?
   - Yes. Customers can submit their preferred specifications through Find a Diamond.

4. Are all diamonds certified?
   - No. Certified and non-certified options are available. Customers should specify their preference.

5. Where is the manufacturing and stock based?
   - In India.

6. Where do customers collect their diamonds in Dubai?
   - At the Dar Almas customer collection office in Mariyam Building, Dubai.

7. Is office collection free?
   - Free office collection is the preferred option.

8. Can you deliver to my home or shop?
   - Address delivery may be arranged at an additional cost. The cost should be confirmed directly.

9. How do I place an order?
   - Contact Dar Almas through WhatsApp or submit a website enquiry. The team will discuss the requirements, provide details and confirm the next steps personally.

10. Can I pay online?
    - The current process is personal confirmation followed by collection and payment at the Dubai office. Do not suggest online payment is available.

11. Do you make custom jewellery?
    - Yes. Customers can enquire about jewellery made to their requirements. This is a secondary service.

Do not add unconfirmed return policies, warranty terms, shipping timelines, payment methods, taxes, duties or guarantees.

---

## 17. Arabic and English language support

English is the primary language. Arabic is an additional language because Dubai and the UAE are the first-priority market.

Implement a proper language switcher:
- English (EN)
- العربية (AR)

### Requirements

- Translate all key navigation, buttons, form labels, validation messages, confirmation messages, FAQs and important page content.
- Arabic pages must use proper right-to-left (RTL) layout.
- Switch text alignment, navigation flow, form layout and directional icons appropriately for Arabic.
- Use an Arabic-compatible font with a professional appearance.
- Preserve the logo's original appearance and proportions.
- Ensure mixed Arabic/English text, phone numbers, diamond grades and carat values render correctly.
- Remember the customer's selected language during the current browsing session, where appropriate.
- Do not show machine-translated placeholder gibberish.
- If a complete professional Arabic translation cannot be provided for a particular section, flag it for human review rather than displaying broken or misleading content.

English must be the default language.

---

## 18. Responsive design and user experience

The website must be fully responsive and carefully tested at:
- Large desktop.
- Standard laptop.
- Tablet.
- Modern mobile phone.
- Small mobile phone.

### Mobile priorities

- Fast-loading hero and product photography.
- Easy-to-tap buttons.
- No horizontal overflow.
- Forms that are simple to complete.
- Multi-step form progress where helpful.
- Image upload that works on mobile.
- Clear WhatsApp contact access.
- Compact navigation.
- Readable type sizes.
- No obstructive popups.

Do not sacrifice the desktop design to make mobile work or vice versa. Design intentionally for both.

---

## 19. Accessibility

Follow practical WCAG 2.2 AA principles where possible:
- Semantic HTML.
- Keyboard-accessible navigation.
- Visible focus indicators.
- Correct form labels.
- Accessible validation and error announcements.
- Sufficient text/background contrast.
- Meaningful alt text for informative images.
- Decorative images marked appropriately.
- Buttons with clear accessible names.
- Do not communicate form status by colour alone.
- Respect reduced-motion preferences.

---

## 20. SEO and sharing

Implement:
- Descriptive page titles and meta descriptions.
- Clean, readable URLs.
- Canonical URLs where appropriate.
- Open Graph metadata.
- Social sharing image placeholders.
- XML sitemap.
- Robots.txt.
- Structured data only where accurate and appropriate.
- Descriptive image alt text.
- Fast, indexable page content.

Use Dubai/UAE relevance naturally in page content and metadata without keyword stuffing or claiming an unverified Dubai headquarters or manufacturing location.

Suggested search themes include:
- Natural diamonds in Dubai.
- Lab-grown diamonds in Dubai.
- Custom-shaped diamonds.
- Diamond supplier Dubai.
- Custom diamond enquiries.
- Custom jewellery Dubai.

Do not claim rankings, certifications or business attributes that have not been verified.

---

## 21. Performance and technical quality

- Optimise images and use modern formats such as WebP/AVIF where supported.
- Lazy-load below-the-fold imagery.
- Avoid unnecessary large JavaScript bundles.
- Use reusable components and maintainable code.
- Provide loading, success and error states.
- Avoid layout shifts.
- Use secure headers and HTTPS in deployment.
- Keep secrets out of client bundles and source control.
- Include error handling and useful server logs.
- Test every form and link.
- Do not leave dead buttons or decorative controls that appear functional.
- Do not use fake content to make unfinished features look complete.

---

## 22. Suggested technical implementation

Choose a stack appropriate to the execution environment. A modern React/Next.js implementation is acceptable if supported, but do not force a framework if the environment is already set up differently.

Recommended separation:
- Reusable frontend components.
- Separate English and Arabic translation dictionaries.
- Central brand and contact configuration.
- Server-side enquiry validation.
- Secure file storage for customer reference uploads.
- Google Sheets integration on the server.
- Environment variables for credentials.
- Clear deployment instructions.

Possible environment configuration (names are examples; adapt to the chosen stack):

```env
NEXT_PUBLIC_SITE_URL=
WHATSAPP_NUMBER=
GOOGLE_SHEETS_SPREADSHEET_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY=
GOOGLE_DRIVE_UPLOAD_FOLDER_ID=
ENQUIRY_NOTIFICATION_EMAIL=
```

Never put private service-account credentials in a `NEXT_PUBLIC_` variable or frontend source. If using Google Apps Script, document the deployment permissions and secure request validation. Do not assume a publicly exposed Apps Script endpoint is secure by itself.

If the hosting platform cannot safely support the chosen backend, explain the limitation and propose a compatible secure architecture rather than pretending the integration works.

---

## 23. Content and data integrity rules

These rules are mandatory:

- Never invent diamond stock or availability.
- Never invent prices.
- Never invent customer reviews or testimonials.
- Never invent certifications, certificate numbers or laboratory partnerships.
- Never invent years of experience, production capacity or sales figures.
- Never invent office hours, exact office number, phone number or email.
- Never invent delivery times, delivery prices or guarantees.
- Never claim every custom shape can be manufactured.
- Clearly distinguish natural diamonds from lab-grown diamonds.
- Clearly distinguish certified from non-certified diamonds.
- Clearly describe Dubai as the collection and payment office and India as the manufacturing/stock location.
- Use placeholders for missing details and list them in the handover documentation.

All sample diamonds and images must be clearly treated as illustrative, not live inventory.

---

## 24. Final deliverables

Deliver a complete working project, not only a design preview.

Include:

1. All source code.
2. All pages and reusable components.
3. Responsive styling.
4. English and Arabic translations with RTL.
5. Working Find a Diamond form.
6. Working Custom Shape Request form with secure image upload.
7. Working Custom Jewellery enquiry form.
8. Secure Google Sheets integration.
9. WhatsApp click-to-chat integration.
10. Central configuration for business details.
11. Environment variable example file with no real secrets.
12. Google Sheets setup instructions and exact column headers.
13. File upload/storage setup instructions.
14. Local development instructions.
15. Deployment instructions.
16. A checklist of business details that must be supplied before launch.
17. Testing instructions and a list of tested flows.

### Required testing

Test at least:

- Desktop and mobile navigation.
- English and Arabic language switching.
- RTL layout.
- Natural diamond enquiry submission.
- Lab-grown diamond enquiry submission.
- Either / no-preference selections.
- Custom shape request with an image.
- Custom shape request without an image.
- Custom jewellery enquiry.
- Invalid and missing form fields.
- International phone number entry.
- Google Sheets success response.
- Google Sheets failure response.
- File upload failure.
- Duplicate submission prevention.
- WhatsApp links and prefilled message encoding.
- Missing WhatsApp configuration.
- Keyboard navigation and visible focus.

Do not mark a feature as complete unless it has actually been implemented and tested.

---

## 25. Missing business information — use placeholders, do not guess

Create a clearly visible setup checklist for these details:

- Official WhatsApp number with country code.
- Exact Dubai office address, office/unit number and map location (if the business wants these published).
- Dubai office opening hours.
- Business email address, if any.
- Official social media URLs, if any.
- Final approved Arabic translations.
- Privacy policy contact details and legal review.
- Preferred Google Sheets account and spreadsheet.
- Secure upload storage configuration.
- Final logo asset supplied by the customer.
- Real product photography and any approved catalogue/inventory data.
- Any verified certification, shipping, payment, return or warranty statements the business wants to publish.

Do not block development on details that can safely remain configurable placeholders. Do block public launch of a feature if it would otherwise show a broken or misleading contact action.

---

## 26. Design acceptance criteria

The finished website should look like a distinctive, premium diamond business with a coherent identity based on the supplied Dar Almas Jewellery logo.

A successful result must:

- Make diamond selling the unmistakable primary focus.
- Make Natural Diamonds and Lab-Grown Diamonds easy to discover.
- Make Find a Diamond the main conversion feature.
- Explain custom-shaped diamond requests clearly.
- Keep custom jewellery secondary.
- Clearly explain the India manufacturing/stock and Dubai collection/payment model.
- Make free Dubai office collection prominent while allowing paid address delivery enquiries.
- Make WhatsApp the primary direct contact method.
- Save enquiries reliably to Google Sheets.
- Support image uploads for custom designs.
- Support English and properly laid-out Arabic.
- Feel authentic, premium, restrained and trustworthy.
- Avoid the generic AI-generated website appearance.
- Work correctly on desktop and mobile.

**Build the website to this specification. Make sensible design and technical decisions where details are not specified, but never invent business facts. Deliver the complete implementation and setup guide.**
