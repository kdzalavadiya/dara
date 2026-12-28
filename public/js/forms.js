import { getClientConfig } from "./config-client.js";
import { DIAMOND_SHAPE_LIST, shapeDiagramSvg } from "./shapes.js";
import { escapeAttr, escapeHtml, renderWhatsAppAction } from "./whatsapp.js";

/**
 * Interactive Enquiry Forms:
 * 1) Find a Diamond (5-step wizard with full state preservation, preselection, review step & backend confirmation)
 * 2) Custom Shape Request (with drag/drop image upload, live preview, replace/remove, server validation)
 * 3) Custom Jewellery Enquiry (secondary service, optional reference upload)
 * 4) General Contact Form
 */

const COLOUR_OPTIONS = ["D", "E", "F", "G", "H", "I", "J", "K–Z / Other", "Fancy colour", "No preference"];
const CLARITY_OPTIONS = ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1 / Other", "No preference"];
const CUT_OPTIONS = ["Ideal", "Excellent", "Very Good", "Good", "No preference"];
const CERT_OPTIONS = ["Certified", "Non-certified", "Either / No preference"];
const LAB_OPTIONS = ["GIA", "IGI", "HRD", "Other / No preference"];
const QUANTITY_OPTIONS = ["One diamond", "Multiple diamonds", "Matched pair / parcel", "Other"];
const CURRENCIES = ["AED", "USD", "INR"];
const CONTACT_METHODS = ["WhatsApp", "Email", "Either"];
const DESIGN_TYPES = ["Animal", "Alphabet / initial", "Logo", "Symbol", "Personalised design", "Other"];
const JEWELLERY_TYPES = ["Ring", "Pendant", "Earrings", "Bracelet", "Necklace", "Other custom piece"];
const ALLOWED_EXT = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidPhone(raw) {
  const s = (raw || "").trim();
  if (!s || !/^[+\d\s().-]+$/.test(s)) return false;
  const digits = s.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function isValidEmail(raw) {
  const s = (raw || "").trim();
  if (!s) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function announce(msg) {
  const el = document.getElementById("toast-region");
  if (el) {
    el.textContent = "";
    requestAnimationFrame(() => {
      el.textContent = msg;
    });
  }
}

/* ==========================================================================
   1) Find a Diamond Multi-Step Wizard
   ========================================================================== */

let finderDraft = null;
let customShapeDraft = null;
let customJewelleryDraft = null;
let contactDraft = null;

function buildFinderWhatsAppSummary(state, t, refId = "") {
  const lines = [
    refId
      ? t.waMessages.findRef.replace("{REF}", refId)
      : "Hello Dar Almas Jewellery, I would like to enquire about a diamond with these details:",
  ];
  if (state.diamondType) lines.push(`Type: ${state.diamondType}`);
  if (state.shapes.length) {
    lines.push(
      `Shape(s): ${state.shapes.join(", ")}${state.customShapeDescription ? ` (${state.customShapeDescription})` : ""}`,
    );
  }
  const carat = [state.minCarat, state.maxCarat].filter(Boolean).join("–");
  if (carat || state.exactCarat) {
    lines.push(`Carat: ${carat || ""}${state.exactCarat ? ` (${state.exactCarat})` : ""}`.trim());
  }
  if (state.colours.length) {
    lines.push(`Colour: ${state.colours.join(", ")}${state.fancyColour ? ` (${state.fancyColour})` : ""}`);
  }
  if (state.clarities.length) lines.push(`Clarity: ${state.clarities.join(", ")}`);
  if (state.cuts.length) lines.push(`Cut: ${state.cuts.join(", ")}`);
  if (state.certification) {
    lines.push(`Certification: ${state.certification}${state.preferredLab ? ` (${state.preferredLab})` : ""}`);
  }
  if (state.quantityType) {
    lines.push(`Quantity: ${state.quantityType}${state.quantityDetail ? ` — ${state.quantityDetail}` : ""}`);
  }
  if (state.noFixedBudget) {
    lines.push("Budget: Please advise");
  } else if (state.minBudget || state.maxBudget) {
    lines.push(`Budget: ${state.minBudget || "—"}–${state.maxBudget || "—"} ${state.currency}`);
  }
  if (state.fullName) lines.push(`Name: ${state.fullName}`);
  if (state.country) lines.push(`Location: ${state.country}`);
  return lines.join("\n");
}

function createDefaultFinderState(queryParams) {
  const typeParam = (queryParams.get("type") || "").toLowerCase();
  let diamondType = "";
  if (typeParam === "natural") diamondType = "Natural Diamond";
  else if (typeParam === "lab-grown" || typeParam === "lab") diamondType = "Lab-Grown Diamond";
  else if (typeParam === "either") diamondType = "Either / Open to Suggestions";

  const shapeParam = (queryParams.get("shape") || "").toLowerCase();
  const matchedShape = DIAMOND_SHAPE_LIST.find((s) => s.slug === shapeParam);

  return {
    step: 0,
    diamondType,
    shapes: matchedShape ? [matchedShape.key] : [],
    customShapeDescription: "",
    minCarat: "",
    maxCarat: "",
    exactCarat: "",
    colours: [],
    fancyColour: "",
    clarities: [],
    cuts: [],
    certification: "",
    preferredLab: "",
    quantityType: "One diamond",
    quantityDetail: "",
    noFixedBudget: false,
    minBudget: "",
    maxBudget: "",
    currency: "AED",
    additionalRequirements: "",
    fullName: "",
    whatsappNumber: "",
    country: "",
    email: "",
    preferredContactMethod: "WhatsApp",
    consent: false,
    website: "", // honeypot
    idempotencyKey: createIdempotencyKey(),
    errors: {},
    submitError: "",
    submitting: false,
    submitted: null,
  };
}

export function mountFindDiamondWizard(root, t, queryParams, forceResetFromQuery = false) {
  if (!finderDraft || forceResetFromQuery) {
    finderDraft = createDefaultFinderState(queryParams);
  }
  const state = finderDraft;

  function validateStep(stepIndex) {
    const errs = {};
    const v = t.validation;

    if (stepIndex === 0) {
      if (!state.diamondType) errs.diamondType = v.diamondType;
      if (state.shapes.includes("Other / Custom Shape") && !state.customShapeDescription.trim()) {
        errs.customShapeDescription = v.customShapeDescription;
      }
    }
    if (stepIndex === 1) {
      const minC = state.minCarat !== "" ? Number(state.minCarat) : null;
      const maxC = state.maxCarat !== "" ? Number(state.maxCarat) : null;
      if (minC !== null && (!Number.isFinite(minC) || minC < 0)) errs.minCarat = v.positiveNumber;
      if (maxC !== null && (!Number.isFinite(maxC) || maxC < 0)) errs.maxCarat = v.positiveNumber;
      if (minC !== null && maxC !== null && Number.isFinite(minC) && Number.isFinite(maxC) && minC > maxC) {
        errs.maxCarat = v.maxLessMin;
      }
      if (state.colours.includes("Fancy colour") && !state.fancyColour.trim()) {
        errs.fancyColour = v.fancyColour;
      }
      if (!state.certification) errs.certification = v.certification;
    }
    if (stepIndex === 2) {
      if (!state.noFixedBudget) {
        const minB = state.minBudget !== "" ? Number(state.minBudget) : null;
        const maxB = state.maxBudget !== "" ? Number(state.maxBudget) : null;
        if (minB !== null && (!Number.isFinite(minB) || minB < 0)) errs.minBudget = v.positiveNumber;
        if (maxB !== null && (!Number.isFinite(maxB) || maxB < 0)) errs.maxBudget = v.positiveNumber;
        if (minB !== null && maxB !== null && Number.isFinite(minB) && Number.isFinite(maxB) && minB > maxB) {
          errs.maxBudget = v.maxLessMin;
        }
      }
    }
    if (stepIndex === 3) {
      if (!state.fullName.trim() || state.fullName.trim().length < 2) errs.fullName = v.fullName;
      if (!isValidPhone(state.whatsappNumber)) errs.whatsappNumber = v.whatsappNumber;
      if (!state.country.trim()) errs.country = v.country;
      if (state.email.trim() && !isValidEmail(state.email)) errs.email = v.email;
      if (!state.consent) errs.consent = v.consent;
    }
    return errs;
  }

  function renderError(key) {
    const msg = state.errors[key];
    return msg ? `<span class="field-error" role="alert">⚠ ${escapeHtml(msg)}</span>` : "";
  }

  function render() {
    const f = t.finder;

    if (state.submitted) {
      const refId = state.submitted.referenceId;
      const waMsg = buildFinderWhatsAppSummary(state, t, refId);
      root.innerHTML = `
        <div class="wizard-shell">
          <div class="notice-success" role="status">
            <h2 class="h-sub" style="margin-bottom: 0.65rem;">${escapeHtml(f.successTitle)}</h2>
            <p style="font-size: 0.96rem; line-height: 1.65;">${escapeHtml(f.successBody)}</p>
            <div class="ref-box">
              <span class="field-hint">${escapeHtml(f.refLabel)}:</span>
              <span class="ref-code ltr-isolate">${escapeHtml(refId)}</span>
            </div>
            ${
              state.submitted.storageMode === "local-dev"
                ? `<p class="field-hint" style="margin-bottom: 1rem;">${escapeHtml(f.localDevNote)}</p>`
                : ""
            }
            <div class="hero-actions">
              ${renderWhatsAppAction({
                label: t.common.whatsappFollowUp,
                message: waMsg,
                className: "btn btn-primary",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
              <button type="button" class="btn btn-outline" id="finder-new-btn">${escapeHtml(t.common.newRequest)}</button>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#finder-new-btn")?.addEventListener("click", () => {
        finderDraft = createDefaultFinderState(new URLSearchParams());
        mountFindDiamondWizard(root, t, new URLSearchParams(), false);
      });
      return;
    }

    const progressHtml = `
      <div class="wizard-progress" role="tablist" aria-label="Enquiry steps">
        ${f.steps
          .map(
            (label, i) => `
          <button
            type="button"
            class="wizard-step-btn ${i === state.step ? "is-current" : i < state.step ? "is-done" : ""}"
            data-jump-step="${i}"
            ${i > state.step ? "disabled" : ""}
            aria-current="${i === state.step ? "step" : "false"}"
          >
            <span class="wizard-step-num num-tabular">0${i + 1}</span>
            <span class="wizard-step-label">${escapeHtml(label)}</span>
          </button>
        `,
          )
          .join("")}
      </div>
    `;

    let bodyHtml = "";

    if (state.step === 0) {
      bodyHtml = `
        <h2 class="h-sub">${escapeHtml(f.step1Heading)}</h2>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.55rem;">${escapeHtml(f.diamondTypeLabel)} <span class="req-mark">*</span></legend>
          <div class="choice-grid">
            ${["Natural Diamond", "Lab-Grown Diamond", "Either / Open to Suggestions"]
              .map((val) => {
                const copy = t.diamondTypes[val];
                const selected = state.diamondType === val;
                return `
                  <button type="button" class="choice-card ${selected ? "is-selected" : ""}" data-diamond-type="${escapeAttr(val)}" aria-pressed="${selected}">
                    <span class="choice-card-title">${escapeHtml(copy.title)}</span>
                    <span class="choice-card-sub">${escapeHtml(copy.sub)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
          ${renderError("diamondType")}
        </fieldset>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.35rem;">${escapeHtml(f.shapesLabel)}</legend>
          <p class="field-hint" style="margin-bottom: 0.65rem;">${escapeHtml(f.shapesHint)}</p>
          <div class="shape-select-grid">
            ${DIAMOND_SHAPE_LIST.map((s) => {
              const selected = state.shapes.includes(s.key);
              return `
                <button type="button" class="shape-pick ${selected ? "is-selected" : ""}" data-shape-pick="${escapeAttr(s.key)}" aria-pressed="${selected}">
                  ${shapeDiagramSvg(s.key)}
                  <span>${escapeHtml(t.shapes[s.key] || s.key)}</span>
                </button>
              `;
            }).join("")}
          </div>
        </fieldset>

        ${
          state.shapes.includes("Other / Custom Shape")
            ? `
          <div class="reveal-box">
            <div class="field">
              <label class="field-label" for="fd-custom-shape">${escapeHtml(f.customShapeDescLabel)} <span class="req-mark">*</span></label>
              <input id="fd-custom-shape" class="input" type="text" value="${escapeAttr(state.customShapeDescription)}" placeholder="${escapeAttr(f.customShapeDescPlaceholder)}" aria-invalid="${Boolean(state.errors.customShapeDescription)}" />
              ${renderError("customShapeDescription")}
            </div>
            <a href="/custom-shape-diamonds" data-nav class="link-editorial" style="font-size: 0.84rem;">${escapeHtml(f.customShapeLinkText)}</a>
          </div>
        `
            : ""
        }
      `;
    } else if (state.step === 1) {
      bodyHtml = `
        <h2 class="h-sub">${escapeHtml(f.step2Heading)}</h2>

        <div class="field">
          <span class="field-label">${escapeHtml(f.caratLabel)}</span>
          <span class="field-hint">${escapeHtml(f.caratHint)}</span>
          <div class="form-grid-3" style="margin-top: 0.25rem;">
            <div class="field">
              <label class="field-label" for="fd-min-carat">${escapeHtml(f.minCarat)}</label>
              <input id="fd-min-carat" class="input ltr-isolate" type="number" step="0.01" min="0" inputmode="decimal" value="${escapeAttr(state.minCarat)}" placeholder="e.g. 0.50" aria-invalid="${Boolean(state.errors.minCarat)}" />
              ${renderError("minCarat")}
            </div>
            <div class="field">
              <label class="field-label" for="fd-max-carat">${escapeHtml(f.maxCarat)}</label>
              <input id="fd-max-carat" class="input ltr-isolate" type="number" step="0.01" min="0" inputmode="decimal" value="${escapeAttr(state.maxCarat)}" placeholder="e.g. 2.00" aria-invalid="${Boolean(state.errors.maxCarat)}" />
              ${renderError("maxCarat")}
            </div>
            <div class="field">
              <label class="field-label" for="fd-exact-carat">${escapeHtml(f.exactCarat)}</label>
              <input id="fd-exact-carat" class="input" type="text" value="${escapeAttr(state.exactCarat)}" placeholder="${escapeAttr(f.exactCaratPlaceholder)}" />
            </div>
          </div>
        </div>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.3rem;">${escapeHtml(f.colourLabel)}</legend>
          <span class="field-hint" style="margin-bottom: 0.45rem;">${escapeHtml(f.colourHint)}</span>
          <div class="choice-grid-auto">
            ${COLOUR_OPTIONS.map((c) => {
              const selected = state.colours.includes(c);
              const label = c === "No preference" ? t.common.noPreference : c;
              return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-colour-pick="${escapeAttr(c)}" aria-pressed="${selected}"><span class="${c.length <= 4 ? "ltr-isolate" : ""}">${escapeHtml(label)}</span></button>`;
            }).join("")}
          </div>
        </fieldset>

        ${
          state.colours.includes("Fancy colour")
            ? `
          <div class="reveal-box">
            <div class="field">
              <label class="field-label" for="fd-fancy-colour">${escapeHtml(f.fancyColourLabel)} <span class="req-mark">*</span></label>
              <input id="fd-fancy-colour" class="input" type="text" value="${escapeAttr(state.fancyColour)}" placeholder="${escapeAttr(f.fancyColourPlaceholder)}" aria-invalid="${Boolean(state.errors.fancyColour)}" />
              ${renderError("fancyColour")}
            </div>
          </div>
        `
            : ""
        }

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.45rem;">${escapeHtml(f.clarityLabel)}</legend>
          <div class="choice-grid-auto">
            ${CLARITY_OPTIONS.map((c) => {
              const selected = state.clarities.includes(c);
              const label = c === "No preference" ? t.common.noPreference : c;
              return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-clarity-pick="${escapeAttr(c)}" aria-pressed="${selected}"><span class="${c !== "No preference" ? "ltr-isolate" : ""}">${escapeHtml(label)}</span></button>`;
            }).join("")}
          </div>
        </fieldset>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.3rem;">${escapeHtml(f.cutLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></legend>
          <span class="field-hint" style="margin-bottom: 0.45rem;">${escapeHtml(f.cutHint)}</span>
          <div class="choice-grid-auto">
            ${CUT_OPTIONS.map((c) => {
              const selected = state.cuts.includes(c);
              const label = c === "No preference" ? t.common.noPreference : c;
              return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-cut-pick="${escapeAttr(c)}" aria-pressed="${selected}">${escapeHtml(label)}</button>`;
            }).join("")}
          </div>
        </fieldset>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.3rem;">${escapeHtml(f.certificationLabel)} <span class="req-mark">*</span></legend>
          <span class="field-hint" style="margin-bottom: 0.45rem;">${escapeHtml(f.certNote)}</span>
          <div class="choice-grid">
            ${CERT_OPTIONS.map((opt) => {
              const selected = state.certification === opt;
              return `<button type="button" class="choice-card ${selected ? "is-selected" : ""}" data-cert-pick="${escapeAttr(opt)}" aria-pressed="${selected}"><span class="choice-card-title">${escapeHtml(t.certificationLabels[opt] || opt)}</span></button>`;
            }).join("")}
          </div>
          ${renderError("certification")}
        </fieldset>

        ${
          state.certification === "Certified" || state.certification === "Either / No preference"
            ? `
          <div class="reveal-box">
            <span class="field-label">${escapeHtml(f.preferredLabLabel)}</span>
            <span class="field-hint">${escapeHtml(f.preferredLabHint)}</span>
            <div class="choice-grid-auto">
              ${LAB_OPTIONS.map((lab) => {
                const selected = state.preferredLab === lab;
                return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-lab-pick="${escapeAttr(lab)}" aria-pressed="${selected}">${escapeHtml(t.labLabels[lab] || lab)}</button>`;
              }).join("")}
            </div>
          </div>
        `
            : ""
        }
      `;
    } else if (state.step === 2) {
      bodyHtml = `
        <h2 class="h-sub">${escapeHtml(f.step3Heading)}</h2>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.45rem;">${escapeHtml(f.quantityTypeLabel)}</legend>
          <div class="choice-grid-auto">
            ${QUANTITY_OPTIONS.map((q) => {
              const selected = state.quantityType === q;
              return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-qty-pick="${escapeAttr(q)}" aria-pressed="${selected}">${escapeHtml(t.quantityLabels[q] || q)}</button>`;
            }).join("")}
          </div>
        </fieldset>

        <div class="field">
          <label class="field-label" for="fd-qty-detail">${escapeHtml(f.quantityDetailLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
          <input id="fd-qty-detail" class="input" type="text" value="${escapeAttr(state.quantityDetail)}" placeholder="${escapeAttr(f.quantityDetailPlaceholder)}" />
        </div>

        <div class="field">
          <span class="field-label">${escapeHtml(f.budgetLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></span>
          <label class="check-row" style="margin-block: 0.35rem 0.5rem;">
            <input id="fd-no-budget" type="checkbox" ${state.noFixedBudget ? "checked" : ""} />
            <span>${escapeHtml(t.common.pleaseAdvise)}</span>
          </label>
          ${
            !state.noFixedBudget
              ? `
            <div class="form-grid-3">
              <div class="field">
                <label class="field-label" for="fd-min-budget">${escapeHtml(f.minBudget)}</label>
                <input id="fd-min-budget" class="input ltr-isolate" type="number" min="0" step="any" inputmode="decimal" value="${escapeAttr(state.minBudget)}" aria-invalid="${Boolean(state.errors.minBudget)}" />
                ${renderError("minBudget")}
              </div>
              <div class="field">
                <label class="field-label" for="fd-max-budget">${escapeHtml(f.maxBudget)}</label>
                <input id="fd-max-budget" class="input ltr-isolate" type="number" min="0" step="any" inputmode="decimal" value="${escapeAttr(state.maxBudget)}" aria-invalid="${Boolean(state.errors.maxBudget)}" />
                ${renderError("maxBudget")}
              </div>
              <div class="field">
                <label class="field-label" for="fd-currency">${escapeHtml(f.currencyLabel)}</label>
                <select id="fd-currency" class="select">
                  ${CURRENCIES.map((cur) => `<option value="${cur}" ${state.currency === cur ? "selected" : ""}>${cur}</option>`).join("")}
                </select>
              </div>
            </div>
          `
              : ""
          }
        </div>

        <div class="field">
          <label class="field-label" for="fd-additional">${escapeHtml(f.additionalLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
          <textarea id="fd-additional" class="textarea" placeholder="${escapeAttr(f.additionalPlaceholder)}">${escapeHtml(state.additionalRequirements)}</textarea>
        </div>
      `;
    } else if (state.step === 3) {
      bodyHtml = `
        <h2 class="h-sub">${escapeHtml(f.step4Heading)}</h2>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="fd-name">${escapeHtml(f.fullNameLabel)} <span class="req-mark">*</span></label>
            <input id="fd-name" class="input" type="text" autocomplete="name" value="${escapeAttr(state.fullName)}" aria-invalid="${Boolean(state.errors.fullName)}" />
            ${renderError("fullName")}
          </div>

          <div class="field">
            <label class="field-label" for="fd-wa">${escapeHtml(f.whatsappLabel)} <span class="req-mark">*</span></label>
            <input id="fd-wa" class="input ltr-isolate" type="tel" autocomplete="tel" placeholder="${escapeAttr(f.whatsappPlaceholder)}" value="${escapeAttr(state.whatsappNumber)}" aria-invalid="${Boolean(state.errors.whatsappNumber)}" />
            ${renderError("whatsappNumber")}
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="fd-country">${escapeHtml(f.countryLabel)} <span class="req-mark">*</span></label>
            <input id="fd-country" class="input" type="text" autocomplete="country-name" placeholder="${escapeAttr(f.countryPlaceholder)}" value="${escapeAttr(state.country)}" aria-invalid="${Boolean(state.errors.country)}" />
            ${renderError("country")}
          </div>

          <div class="field">
            <label class="field-label" for="fd-email">${escapeHtml(f.emailLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
            <input id="fd-email" class="input ltr-isolate" type="email" autocomplete="email" value="${escapeAttr(state.email)}" aria-invalid="${Boolean(state.errors.email)}" />
            ${renderError("email")}
          </div>
        </div>

        <fieldset class="field" style="border: 0; padding: 0; margin: 0;">
          <legend class="field-label" style="margin-bottom: 0.45rem;">${escapeHtml(f.contactMethodLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></legend>
          <div class="choice-grid-auto">
            ${CONTACT_METHODS.map((m) => {
              const selected = state.preferredContactMethod === m;
              return `<button type="button" class="chip-btn ${selected ? "is-selected" : ""}" data-method-pick="${escapeAttr(m)}" aria-pressed="${selected}">${escapeHtml(t.contactMethodLabels[m] || m)}</button>`;
            }).join("")}
          </div>
        </fieldset>

        <div class="field">
          <label class="check-row">
            <input id="fd-consent" type="checkbox" ${state.consent ? "checked" : ""} aria-invalid="${Boolean(state.errors.consent)}" />
            <span>
              ${escapeHtml(t.common.consentLabelStart)}<a href="/privacy-policy" data-nav class="link-editorial" style="font-size: inherit; display: inline;">${escapeHtml(t.common.privacyLinkText)}</a>${escapeHtml(t.common.consentLabelEnd)}
            </span>
          </label>
          ${renderError("consent")}
        </div>

        <div class="hp-field" aria-hidden="true">
          <label>Leave empty <input id="fd-website" type="text" tabindex="-1" autocomplete="off" value="${escapeAttr(state.website)}" /></label>
        </div>
      `;
    } else {
      const caratText = [
        state.minCarat ? `${state.minCarat}` : "",
        state.maxCarat ? `${state.maxCarat}` : "",
      ].filter(Boolean).join(" – ") + (state.exactCarat ? ` (${state.exactCarat})` : "");
      const budgetText = state.noFixedBudget
        ? t.common.pleaseAdvise
        : state.minBudget || state.maxBudget
        ? `${state.minBudget || "—"} – ${state.maxBudget || "—"} ${state.currency}`
        : f.emptyVal;

      const rows = [
        [f.diamondTypeLabel, t.diamondTypes[state.diamondType]?.title || state.diamondType],
        [
          f.shapesLabel,
          state.shapes.length
            ? state.shapes.map((s) => t.shapes[s] || s).join(", ") +
              (state.customShapeDescription ? ` — ${state.customShapeDescription}` : "")
            : f.emptyVal,
        ],
        [f.caratLabel, caratText.trim() || f.emptyVal],
        [
          f.colourLabel,
          state.colours.length
            ? state.colours.join(", ") + (state.fancyColour ? ` (${state.fancyColour})` : "")
            : f.emptyVal,
        ],
        [f.clarityLabel, state.clarities.length ? state.clarities.join(", ") : f.emptyVal],
        [f.cutLabel, state.cuts.length ? state.cuts.join(", ") : f.emptyVal],
        [
          f.certificationLabel,
          (t.certificationLabels[state.certification] || state.certification) +
            (state.preferredLab ? ` · ${t.labLabels[state.preferredLab] || state.preferredLab}` : ""),
        ],
        [
          f.quantityTypeLabel,
          (t.quantityLabels[state.quantityType] || state.quantityType) +
            (state.quantityDetail ? ` — ${state.quantityDetail}` : ""),
        ],
        [f.budgetLabel, budgetText],
        [f.additionalLabel, state.additionalRequirements || f.emptyVal],
        [f.fullNameLabel, state.fullName],
        [f.whatsappLabel, `<span class="ltr-isolate">${escapeHtml(state.whatsappNumber)}</span>`, true],
        [f.countryLabel, state.country],
        [f.emailLabel, state.email ? `<span class="ltr-isolate">${escapeHtml(state.email)}</span>` : f.emptyVal, true],
      ];

      bodyHtml = `
        <h2 class="h-sub">${escapeHtml(f.step5Heading)}</h2>
        <div class="review-table">
          ${rows
            .map(
              ([k, v, raw]) => `
            <div class="review-row">
              <span class="review-key">${escapeHtml(k)}</span>
              <span class="review-val">${raw ? v : escapeHtml(v)}</span>
            </div>
          `,
            )
            .join("")}
        </div>
        <p class="notice-bar">${escapeHtml(f.reviewNotice)}</p>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.85rem;">
          ${renderWhatsAppAction({
            label: f.sendViaWaDetails,
            message: buildFinderWhatsAppSummary(state, t, ""),
            className: "btn btn-gold-outline btn-sm",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
          })}
        </div>
      `;
    }

    root.innerHTML = `
      <form class="wizard-shell" id="find-diamond-form" novalidate>
        ${progressHtml}
        ${
          state.submitError
            ? `<div class="notice-error" role="alert" style="margin-bottom: 1.5rem;">
                <strong>${escapeHtml(f.errorHeading)}</strong><br />
                ${escapeHtml(state.submitError)}<br />
                <span style="font-size: 0.84rem;">${escapeHtml(f.errorPreserved)}</span>
                <div class="wa-fallback-box">
                  <span style="font-size: 0.84rem;">${escapeHtml(f.waFallbackCopy)}</span>
                  ${renderWhatsAppAction({
                    label: f.sendViaWaDetails,
                    message: buildFinderWhatsAppSummary(state, t, ""),
                    className: "btn btn-outline btn-sm",
                    unconfiguredHint: t.waMessages.unconfiguredNotice,
                  })}
                </div>
              </div>`
            : ""
        }
        <div class="form-panel">${bodyHtml}</div>
        <div class="wizard-nav">
          ${
            state.step > 0
              ? `<button type="button" class="btn btn-outline" id="fd-prev">${escapeHtml(t.common.back)}</button>`
              : `<span></span>`
          }
          ${
            state.step < 4
              ? `<button type="button" class="btn btn-primary" id="fd-next">${escapeHtml(state.step === 3 ? t.common.review : t.common.next)}</button>`
              : `<button type="submit" class="btn btn-primary" id="fd-submit" ${state.submitting ? "disabled" : ""}>
                  ${state.submitting ? `<span class="btn-spinner" aria-hidden="true"></span><span>${escapeHtml(t.common.submitting)}</span>` : escapeHtml(state.submitError ? t.common.retry : t.common.submit)}
                </button>`
          }
        </div>
      </form>
    `;

    bindEvents();
  }

  function syncInputs() {
    const q = (sel) => root.querySelector(sel);
    if (q("#fd-custom-shape")) state.customShapeDescription = q("#fd-custom-shape").value;
    if (q("#fd-min-carat")) state.minCarat = q("#fd-min-carat").value;
    if (q("#fd-max-carat")) state.maxCarat = q("#fd-max-carat").value;
    if (q("#fd-exact-carat")) state.exactCarat = q("#fd-exact-carat").value;
    if (q("#fd-fancy-colour")) state.fancyColour = q("#fd-fancy-colour").value;
    if (q("#fd-qty-detail")) state.quantityDetail = q("#fd-qty-detail").value;
    if (q("#fd-no-budget")) state.noFixedBudget = q("#fd-no-budget").checked;
    if (q("#fd-min-budget")) state.minBudget = q("#fd-min-budget").value;
    if (q("#fd-max-budget")) state.maxBudget = q("#fd-max-budget").value;
    if (q("#fd-currency")) state.currency = q("#fd-currency").value;
    if (q("#fd-additional")) state.additionalRequirements = q("#fd-additional").value;
    if (q("#fd-name")) state.fullName = q("#fd-name").value;
    if (q("#fd-wa")) state.whatsappNumber = q("#fd-wa").value;
    if (q("#fd-country")) state.country = q("#fd-country").value;
    if (q("#fd-email")) state.email = q("#fd-email").value;
    if (q("#fd-consent")) state.consent = q("#fd-consent").checked;
    if (q("#fd-website")) state.website = q("#fd-website").value;
  }

  function bindEvents() {
    root.querySelectorAll("[data-jump-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        const target = Number(btn.dataset.jumpStep);
        if (target <= state.step) {
          state.step = target;
          state.errors = {};
          render();
        }
      });
    });

    root.querySelectorAll("[data-diamond-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        state.diamondType = btn.dataset.diamondType;
        delete state.errors.diamondType;
        render();
      });
    });

    root.querySelectorAll("[data-shape-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        const val = btn.dataset.shapePick;
        if (state.shapes.includes(val)) {
          state.shapes = state.shapes.filter((x) => x !== val);
        } else {
          state.shapes = [...state.shapes, val];
        }
        render();
      });
    });

    root.querySelectorAll("[data-colour-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        const val = btn.dataset.colourPick;
        if (val === "No preference") {
          state.colours = state.colours.includes(val) ? [] : ["No preference"];
        } else {
          state.colours = state.colours.filter((x) => x !== "No preference");
          if (state.colours.includes(val)) state.colours = state.colours.filter((x) => x !== val);
          else state.colours = [...state.colours, val];
        }
        render();
      });
    });

    root.querySelectorAll("[data-clarity-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        const val = btn.dataset.clarityPick;
        if (val === "No preference") {
          state.clarities = state.clarities.includes(val) ? [] : ["No preference"];
        } else {
          state.clarities = state.clarities.filter((x) => x !== "No preference");
          if (state.clarities.includes(val)) state.clarities = state.clarities.filter((x) => x !== val);
          else state.clarities = [...state.clarities, val];
        }
        render();
      });
    });

    root.querySelectorAll("[data-cut-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        const val = btn.dataset.cutPick;
        if (val === "No preference") {
          state.cuts = state.cuts.includes(val) ? [] : ["No preference"];
        } else {
          state.cuts = state.cuts.filter((x) => x !== "No preference");
          if (state.cuts.includes(val)) state.cuts = state.cuts.filter((x) => x !== val);
          else state.cuts = [...state.cuts, val];
        }
        render();
      });
    });

    root.querySelectorAll("[data-cert-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        state.certification = btn.dataset.certPick;
        if (state.certification === "Non-certified") state.preferredLab = "";
        delete state.errors.certification;
        render();
      });
    });

    root.querySelectorAll("[data-lab-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        state.preferredLab = btn.dataset.labPick;
        render();
      });
    });

    root.querySelectorAll("[data-qty-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        state.quantityType = btn.dataset.qtyPick;
        render();
      });
    });

    root.querySelectorAll("[data-method-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        syncInputs();
        state.preferredContactMethod = btn.dataset.methodPick;
        render();
      });
    });

    root.querySelector("#fd-no-budget")?.addEventListener("change", () => {
      syncInputs();
      render();
    });

    root.querySelector("#fd-prev")?.addEventListener("click", () => {
      syncInputs();
      state.step = Math.max(0, state.step - 1);
      state.errors = {};
      render();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    root.querySelector("#fd-next")?.addEventListener("click", () => {
      syncInputs();
      const errs = validateStep(state.step);
      if (Object.keys(errs).length > 0) {
        state.errors = errs;
        render();
        const firstErr = root.querySelector('[aria-invalid="true"]');
        if (firstErr) firstErr.focus();
        announce(Object.values(errs)[0]);
        return;
      }
      state.errors = {};
      state.step = Math.min(4, state.step + 1);
      render();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    root.querySelector("#find-diamond-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.submitting) return;
      syncInputs();
      state.submitting = true;
      state.submitError = "";
      render();

      try {
        const res = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enquiryType: "Find a Diamond",
            diamondType: state.diamondType,
            shapes: state.shapes,
            customShapeDescription: state.customShapeDescription,
            minCarat: state.minCarat,
            maxCarat: state.maxCarat,
            exactCarat: state.exactCarat,
            colours: state.colours,
            fancyColour: state.fancyColour,
            clarities: state.clarities,
            cuts: state.cuts,
            certification: state.certification,
            preferredLab: state.preferredLab,
            quantityType: state.quantityType,
            quantityDetail: state.quantityDetail,
            noFixedBudget: state.noFixedBudget,
            minBudget: state.minBudget,
            maxBudget: state.maxBudget,
            currency: state.currency,
            additionalRequirements: state.additionalRequirements,
            fullName: state.fullName,
            whatsappNumber: state.whatsappNumber,
            country: state.country,
            email: state.email,
            preferredContactMethod: state.preferredContactMethod,
            consent: state.consent,
            sourcePage: window.location.pathname + window.location.search,
            website: state.website,
            idempotencyKey: state.idempotencyKey,
          }),
        });

        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          state.submitting = false;
          state.submitError = data?.error || t.validation.networkError;
          if (data?.errors) {
            state.errors = data.errors;
          }
          render();
          announce(state.submitError);
          return;
        }

        state.submitting = false;
        state.submitted = data;
        render();
        announce(`${t.finder.successTitle} ${data.referenceId}`);
      } catch {
        state.submitting = false;
        state.submitError = t.validation.networkError;
        render();
        announce(t.validation.networkError);
      }
    });
  }

  render();
}

/* ==========================================================================
   Shared Upload Widget Helper
   ========================================================================== */

function validateClientFile(file, t) {
  const cfg = getClientConfig();
  const name = file.name.toLowerCase();
  const dot = name.lastIndexOf(".");
  const ext = dot >= 0 ? name.slice(dot) : "";
  if (!ALLOWED_EXT.includes(ext)) {
    return t.validation.badFileType;
  }
  const maxBytes = cfg.maxUploadMb * 1024 * 1024;
  if (file.size > maxBytes) {
    return t.validation.fileTooLarge.replace("{MAX}", String(cfg.maxUploadMb));
  }
  return null;
}

function renderUploadBlock(idPrefix, fileState, label, hint, ctaText, errMsg, t) {
  const hasFile = Boolean(fileState.file);
  return `
    <div class="field">
      <label class="field-label" for="${idPrefix}-file">${escapeHtml(label)}</label>
      <span class="field-hint">${escapeHtml(hint)}</span>
      ${
        hasFile
          ? `
        <div class="upload-preview">
          ${
            fileState.previewUrl
              ? `<img src="${escapeAttr(fileState.previewUrl)}" alt="Reference preview" class="upload-thumb" />`
              : `<div class="upload-thumb">PDF</div>`
          }
          <div class="upload-meta">
            <div class="upload-name">${escapeHtml(fileState.file.name)}</div>
            <div class="upload-size ltr-isolate">${escapeHtml(formatFileSize(fileState.file.size))}</div>
          </div>
          <div class="upload-actions">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              ${escapeHtml(t.common.replace)}
              <input id="${idPrefix}-file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" class="sr-only" />
            </label>
            <button type="button" class="btn btn-outline btn-sm" id="${idPrefix}-remove">${escapeHtml(t.common.remove)}</button>
          </div>
        </div>
      `
          : `
        <div class="dropzone" id="${idPrefix}-dropzone">
          <input id="${idPrefix}-file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" class="dropzone-input" aria-label="${escapeAttr(label)}" />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" style="color: var(--gold-accent);" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          <span style="font-size: 0.9rem; color: var(--ink-primary); font-weight: 500;">${escapeHtml(ctaText)}</span>
          <span class="field-hint">JPG · JPEG · PNG · WebP · PDF</span>
        </div>
      `
      }
      ${errMsg ? `<span class="field-error" role="alert">⚠ ${escapeHtml(errMsg)}</span>` : ""}
    </div>
  `;
}

function attachUploadListeners(root, idPrefix, fileState, onUpdate, t) {
  const input = root.querySelector(`#${idPrefix}-file`);
  const dropzone = root.querySelector(`#${idPrefix}-dropzone`);
  const removeBtn = root.querySelector(`#${idPrefix}-remove`);

  function setFile(file) {
    if (!file) return;
    const err = validateClientFile(file, t);
    if (err) {
      fileState.error = err;
      onUpdate();
      return;
    }
    if (fileState.previewUrl) {
      URL.revokeObjectURL(fileState.previewUrl);
      fileState.previewUrl = "";
    }
    fileState.file = file;
    fileState.error = "";
    if (file.type.startsWith("image/")) {
      fileState.previewUrl = URL.createObjectURL(file);
    }
    onUpdate();
  }

  input?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  });

  if (dropzone) {
    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
      });
    });
    dropzone.addEventListener("drop", (e) => {
      const f = e.dataTransfer?.files?.[0];
      if (f) setFile(f);
    });
  }

  removeBtn?.addEventListener("click", () => {
    if (fileState.previewUrl) {
      URL.revokeObjectURL(fileState.previewUrl);
      fileState.previewUrl = "";
    }
    fileState.file = null;
    fileState.error = "";
    onUpdate();
  });
}

/* ==========================================================================
   2) Custom Shape Request Form
   ========================================================================== */

export function mountCustomShapeForm(root, t) {
  const cfg = getClientConfig();
  if (!customShapeDraft) {
    customShapeDraft = {
      fullName: "",
      whatsappNumber: "",
      country: "",
      diamondType: "Either / Open to Suggestions",
      designType: "Alphabet / initial",
      designDescription: "",
      approximateSize: "",
      quantity: "",
      colourClarityPreference: "",
      noFixedBudget: false,
      budget: "",
      currency: "AED",
      additionalComments: "",
      consent: false,
      website: "",
      idempotencyKey: createIdempotencyKey(),
      upload: { file: null, previewUrl: "", error: "" },
      errors: {},
      submitError: "",
      submitting: false,
      submitted: null,
    };
  }
  const state = customShapeDraft;

  function err(k) {
    return state.errors[k] ? `<span class="field-error" role="alert">⚠ ${escapeHtml(state.errors[k])}</span>` : "";
  }

  function sync() {
    const q = (id) => root.querySelector(id);
    if (q("#cs-name")) state.fullName = q("#cs-name").value;
    if (q("#cs-wa")) state.whatsappNumber = q("#cs-wa").value;
    if (q("#cs-country")) state.country = q("#cs-country").value;
    if (q("#cs-type")) state.diamondType = q("#cs-type").value;
    if (q("#cs-design-type")) state.designType = q("#cs-design-type").value;
    if (q("#cs-desc")) state.designDescription = q("#cs-desc").value;
    if (q("#cs-size")) state.approximateSize = q("#cs-size").value;
    if (q("#cs-qty")) state.quantity = q("#cs-qty").value;
    if (q("#cs-cc")) state.colourClarityPreference = q("#cs-cc").value;
    if (q("#cs-no-budget")) state.noFixedBudget = q("#cs-no-budget").checked;
    if (q("#cs-budget")) state.budget = q("#cs-budget").value;
    if (q("#cs-currency")) state.currency = q("#cs-currency").value;
    if (q("#cs-comments")) state.additionalComments = q("#cs-comments").value;
    if (q("#cs-consent")) state.consent = q("#cs-consent").checked;
    if (q("#cs-website")) state.website = q("#cs-website").value;
  }

  function render() {
    const p = t.customShapePage;
    if (state.submitted) {
      const refId = state.submitted.referenceId;
      root.innerHTML = `
        <div class="wizard-shell">
          <div class="notice-success" role="status">
            <h2 class="h-sub" style="margin-bottom: 0.65rem;">${escapeHtml(p.successTitle)}</h2>
            <p>${escapeHtml(p.successBody)}</p>
            <div class="ref-box">
              <span class="field-hint">${escapeHtml(t.finder.refLabel)}:</span>
              <span class="ref-code ltr-isolate">${escapeHtml(refId)}</span>
            </div>
            <div class="hero-actions">
              ${renderWhatsAppAction({
                label: t.common.whatsappFollowUp,
                message: t.waMessages.customShapeRef.replace("{REF}", refId),
                className: "btn btn-primary",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
              <button type="button" class="btn btn-outline" id="cs-reset">${escapeHtml(t.common.newRequest)}</button>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#cs-reset")?.addEventListener("click", () => {
        customShapeDraft = null;
        mountCustomShapeForm(root, t);
      });
      return;
    }

    root.innerHTML = `
      <form class="wizard-shell form-panel" id="custom-shape-form" novalidate>
        <h2 class="h-sub">${escapeHtml(p.formTitle)}</h2>
        ${
          state.submitError
            ? `<div class="notice-error" role="alert"><strong>${escapeHtml(t.finder.errorHeading)}</strong><br />${escapeHtml(state.submitError)}<br /><span style="font-size:0.84rem;">${escapeHtml(t.finder.errorPreserved)}</span></div>`
            : ""
        }

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cs-name">${escapeHtml(t.finder.fullNameLabel)} <span class="req-mark">*</span></label>
            <input id="cs-name" class="input" type="text" autocomplete="name" value="${escapeAttr(state.fullName)}" aria-invalid="${Boolean(state.errors.fullName)}" />
            ${err("fullName")}
          </div>
          <div class="field">
            <label class="field-label" for="cs-wa">${escapeHtml(t.finder.whatsappLabel)} <span class="req-mark">*</span></label>
            <input id="cs-wa" class="input ltr-isolate" type="tel" autocomplete="tel" placeholder="${escapeAttr(t.finder.whatsappPlaceholder)}" value="${escapeAttr(state.whatsappNumber)}" aria-invalid="${Boolean(state.errors.whatsappNumber)}" />
            ${err("whatsappNumber")}
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cs-country">${escapeHtml(t.finder.countryLabel)} <span class="req-mark">*</span></label>
            <input id="cs-country" class="input" type="text" value="${escapeAttr(state.country)}" aria-invalid="${Boolean(state.errors.country)}" />
            ${err("country")}
          </div>
          <div class="field">
            <label class="field-label" for="cs-type">${escapeHtml(t.finder.diamondTypeLabel)} <span class="req-mark">*</span></label>
            <select id="cs-type" class="select">
              ${["Natural Diamond", "Lab-Grown Diamond", "Either / Open to Suggestions"]
                .map((v) => `<option value="${escapeAttr(v)}" ${state.diamondType === v ? "selected" : ""}>${escapeHtml(t.diamondTypes[v].title)}</option>`)
                .join("")}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="cs-design-type">${escapeHtml(p.designTypeLabel)} <span class="req-mark">*</span></label>
          <select id="cs-design-type" class="select">
            ${DESIGN_TYPES.map((v) => `<option value="${escapeAttr(v)}" ${state.designType === v ? "selected" : ""}>${escapeHtml(t.designTypeLabels[v] || v)}</option>`).join("")}
          </select>
        </div>

        <div class="field">
          <label class="field-label" for="cs-desc">${escapeHtml(p.designDescLabel)} <span class="req-mark">*</span></label>
          <textarea id="cs-desc" class="textarea" placeholder="${escapeAttr(p.designDescPlaceholder)}" aria-invalid="${Boolean(state.errors.designDescription)}">${escapeHtml(state.designDescription)}</textarea>
          ${err("designDescription")}
        </div>

        <div class="form-grid-3">
          <div class="field">
            <label class="field-label" for="cs-size">${escapeHtml(p.approxSizeLabel)}</label>
            <input id="cs-size" class="input" type="text" placeholder="${escapeAttr(p.approxSizePlaceholder)}" value="${escapeAttr(state.approximateSize)}" />
          </div>
          <div class="field">
            <label class="field-label" for="cs-qty">${escapeHtml(p.quantityLabel)}</label>
            <input id="cs-qty" class="input" type="text" placeholder="${escapeAttr(p.quantityPlaceholder)}" value="${escapeAttr(state.quantity)}" />
          </div>
          <div class="field">
            <label class="field-label" for="cs-cc">${escapeHtml(p.colourClarityLabel)}</label>
            <input id="cs-cc" class="input" type="text" placeholder="${escapeAttr(p.colourClarityPlaceholder)}" value="${escapeAttr(state.colourClarityPreference)}" />
          </div>
        </div>

        <div class="field">
          <span class="field-label">${escapeHtml(p.budgetLabel)}</span>
          <label class="check-row" style="margin-block: 0.25rem 0.4rem;">
            <input id="cs-no-budget" type="checkbox" ${state.noFixedBudget ? "checked" : ""} />
            <span>${escapeHtml(t.common.pleaseAdvise)}</span>
          </label>
          ${
            !state.noFixedBudget
              ? `<div class="form-grid-2">
                  <input id="cs-budget" class="input ltr-isolate" type="number" min="0" step="any" inputmode="decimal" value="${escapeAttr(state.budget)}" placeholder="${escapeAttr(t.finder.minBudget)}" />
                  <select id="cs-currency" class="select">${CURRENCIES.map((c) => `<option value="${c}" ${state.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select>
                </div>`
              : ""
          }
        </div>

        ${renderUploadBlock(
          "cs",
          state.upload,
          p.uploadLabel,
          p.uploadHint.replace("{MAX}", String(cfg.maxUploadMb)),
          p.uploadCta,
          state.upload.error || state.errors.referenceFile,
          t,
        )}

        <div class="field">
          <label class="field-label" for="cs-comments">${escapeHtml(p.commentsLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
          <textarea id="cs-comments" class="textarea">${escapeHtml(state.additionalComments)}</textarea>
        </div>

        <div class="field">
          <label class="check-row">
            <input id="cs-consent" type="checkbox" ${state.consent ? "checked" : ""} aria-invalid="${Boolean(state.errors.consent)}" />
            <span>${escapeHtml(t.common.consentLabelStart)}<a href="/privacy-policy" data-nav class="link-editorial" style="font-size:inherit;display:inline;">${escapeHtml(t.common.privacyLinkText)}</a>${escapeHtml(t.common.consentLabelEnd)}</span>
          </label>
          ${err("consent")}
        </div>

        <div class="hp-field" aria-hidden="true">
          <label>Leave empty <input id="cs-website" type="text" tabindex="-1" autocomplete="off" value="${escapeAttr(state.website)}" /></label>
        </div>

        <div class="wizard-nav">
          <span class="field-hint">${escapeHtml(t.finder.reviewNotice)}</span>
          <button type="submit" class="btn btn-primary" ${state.submitting ? "disabled" : ""}>
            ${state.submitting ? `<span class="btn-spinner" aria-hidden="true"></span><span>${escapeHtml(t.common.submitting)}</span>` : escapeHtml(p.submitCta)}
          </button>
        </div>
      </form>
    `;

    attachUploadListeners(root, "cs", state.upload, () => {
      sync();
      render();
    }, t);

    root.querySelector("#cs-no-budget")?.addEventListener("change", () => {
      sync();
      render();
    });

    root.querySelector("#custom-shape-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.submitting) return;
      sync();

      const errs = {};
      if (!state.fullName.trim() || state.fullName.trim().length < 2) errs.fullName = t.validation.fullName;
      if (!isValidPhone(state.whatsappNumber)) errs.whatsappNumber = t.validation.whatsappNumber;
      if (!state.country.trim()) errs.country = t.validation.country;
      if (!state.designDescription.trim() || state.designDescription.trim().length < 5) {
        errs.designDescription = t.validation.designDescription;
      }
      if (!state.consent) errs.consent = t.validation.consent;
      if (state.upload.error) errs.referenceFile = state.upload.error;

      if (Object.keys(errs).length > 0) {
        state.errors = errs;
        render();
        root.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      state.errors = {};
      state.submitting = true;
      state.submitError = "";
      render();

      try {
        const fd = new FormData();
        fd.append("fullName", state.fullName);
        fd.append("whatsappNumber", state.whatsappNumber);
        fd.append("country", state.country);
        fd.append("diamondType", state.diamondType);
        fd.append("designType", state.designType);
        fd.append("designDescription", state.designDescription);
        fd.append("approximateSize", state.approximateSize);
        fd.append("quantity", state.quantity);
        fd.append("colourClarityPreference", state.colourClarityPreference);
        fd.append("noFixedBudget", String(state.noFixedBudget));
        fd.append("budget", state.budget);
        fd.append("currency", state.currency);
        fd.append("additionalComments", state.additionalComments);
        fd.append("consent", String(state.consent));
        fd.append("website", state.website);
        fd.append("idempotencyKey", state.idempotencyKey);
        if (state.upload.file) {
          fd.append("referenceFile", state.upload.file);
        }

        const res = await fetch("/api/custom-shape", { method: "POST", body: fd });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          state.submitting = false;
          state.submitError = data?.error || t.validation.networkError;
          if (data?.errors) state.errors = data.errors;
          render();
          announce(state.submitError);
          return;
        }
        state.submitting = false;
        state.submitted = data;
        render();
      } catch {
        state.submitting = false;
        state.submitError = t.validation.networkError;
        render();
      }
    });
  }

  render();
}

/* ==========================================================================
   3) Custom Jewellery Enquiry Form
   ========================================================================== */

export function mountCustomJewelleryForm(root, t) {
  const cfg = getClientConfig();
  if (!customJewelleryDraft) {
    customJewelleryDraft = {
      fullName: "",
      whatsappNumber: "",
      country: "",
      jewelleryType: "Ring",
      diamondPreference: "Not sure / Not applicable",
      designDescription: "",
      noFixedBudget: false,
      budget: "",
      currency: "AED",
      additionalRequirements: "",
      consent: false,
      website: "",
      idempotencyKey: createIdempotencyKey(),
      upload: { file: null, previewUrl: "", error: "" },
      errors: {},
      submitError: "",
      submitting: false,
      submitted: null,
    };
  }
  const state = customJewelleryDraft;

  function err(k) {
    return state.errors[k] ? `<span class="field-error" role="alert">⚠ ${escapeHtml(state.errors[k])}</span>` : "";
  }

  function sync() {
    const q = (id) => root.querySelector(id);
    if (q("#cj-name")) state.fullName = q("#cj-name").value;
    if (q("#cj-wa")) state.whatsappNumber = q("#cj-wa").value;
    if (q("#cj-country")) state.country = q("#cj-country").value;
    if (q("#cj-type")) state.jewelleryType = q("#cj-type").value;
    if (q("#cj-diamond")) state.diamondPreference = q("#cj-diamond").value;
    if (q("#cj-desc")) state.designDescription = q("#cj-desc").value;
    if (q("#cj-no-budget")) state.noFixedBudget = q("#cj-no-budget").checked;
    if (q("#cj-budget")) state.budget = q("#cj-budget").value;
    if (q("#cj-currency")) state.currency = q("#cj-currency").value;
    if (q("#cj-additional")) state.additionalRequirements = q("#cj-additional").value;
    if (q("#cj-consent")) state.consent = q("#cj-consent").checked;
    if (q("#cj-website")) state.website = q("#cj-website").value;
  }

  function render() {
    const p = t.customJewelleryPage;
    if (state.submitted) {
      const refId = state.submitted.referenceId;
      root.innerHTML = `
        <div class="wizard-shell">
          <div class="notice-success" role="status">
            <h2 class="h-sub" style="margin-bottom: 0.65rem;">${escapeHtml(p.successTitle)}</h2>
            <p>${escapeHtml(p.successBody)}</p>
            <div class="ref-box">
              <span class="field-hint">${escapeHtml(t.finder.refLabel)}:</span>
              <span class="ref-code ltr-isolate">${escapeHtml(refId)}</span>
            </div>
            <div class="hero-actions">
              ${renderWhatsAppAction({
                label: t.common.whatsappFollowUp,
                message: t.waMessages.customJewelleryRef.replace("{REF}", refId),
                className: "btn btn-primary",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
              <button type="button" class="btn btn-outline" id="cj-reset">${escapeHtml(t.common.newRequest)}</button>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#cj-reset")?.addEventListener("click", () => {
        customJewelleryDraft = null;
        mountCustomJewelleryForm(root, t);
      });
      return;
    }

    root.innerHTML = `
      <form class="wizard-shell form-panel" id="custom-jewellery-form" novalidate>
        <h2 class="h-sub">${escapeHtml(p.formTitle)}</h2>
        ${
          state.submitError
            ? `<div class="notice-error" role="alert"><strong>${escapeHtml(t.finder.errorHeading)}</strong><br />${escapeHtml(state.submitError)}<br /><span style="font-size:0.84rem;">${escapeHtml(t.finder.errorPreserved)}</span></div>`
            : ""
        }

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cj-name">${escapeHtml(t.finder.fullNameLabel)} <span class="req-mark">*</span></label>
            <input id="cj-name" class="input" type="text" autocomplete="name" value="${escapeAttr(state.fullName)}" aria-invalid="${Boolean(state.errors.fullName)}" />
            ${err("fullName")}
          </div>
          <div class="field">
            <label class="field-label" for="cj-wa">${escapeHtml(t.finder.whatsappLabel)} <span class="req-mark">*</span></label>
            <input id="cj-wa" class="input ltr-isolate" type="tel" autocomplete="tel" placeholder="${escapeAttr(t.finder.whatsappPlaceholder)}" value="${escapeAttr(state.whatsappNumber)}" aria-invalid="${Boolean(state.errors.whatsappNumber)}" />
            ${err("whatsappNumber")}
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cj-country">${escapeHtml(t.finder.countryLabel)} <span class="req-mark">*</span></label>
            <input id="cj-country" class="input" type="text" value="${escapeAttr(state.country)}" aria-invalid="${Boolean(state.errors.country)}" />
            ${err("country")}
          </div>
          <div class="field">
            <label class="field-label" for="cj-type">${escapeHtml(p.typeLabel)} <span class="req-mark">*</span></label>
            <select id="cj-type" class="select">
              ${JEWELLERY_TYPES.map((v) => `<option value="${escapeAttr(v)}" ${state.jewelleryType === v ? "selected" : ""}>${escapeHtml(t.jewelleryTypeLabels[v] || v)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="cj-diamond">${escapeHtml(p.diamondPrefLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
          <select id="cj-diamond" class="select">
            <option value="Not sure / Not applicable" ${state.diamondPreference === "Not sure / Not applicable" ? "selected" : ""}>${escapeHtml(p.diamondPrefNotSure)}</option>
            ${["Natural Diamond", "Lab-Grown Diamond", "Either / Open to Suggestions"]
              .map((v) => `<option value="${escapeAttr(v)}" ${state.diamondPreference === v ? "selected" : ""}>${escapeHtml(t.diamondTypes[v].title)}</option>`)
              .join("")}
          </select>
        </div>

        <div class="field">
          <label class="field-label" for="cj-desc">${escapeHtml(p.designDescLabel)} <span class="req-mark">*</span></label>
          <textarea id="cj-desc" class="textarea" placeholder="${escapeAttr(p.designDescPlaceholder)}" aria-invalid="${Boolean(state.errors.designDescription)}">${escapeHtml(state.designDescription)}</textarea>
          ${err("designDescription")}
        </div>

        <div class="field">
          <span class="field-label">${escapeHtml(p.budgetLabel)}</span>
          <label class="check-row" style="margin-block: 0.25rem 0.4rem;">
            <input id="cj-no-budget" type="checkbox" ${state.noFixedBudget ? "checked" : ""} />
            <span>${escapeHtml(t.common.pleaseAdvise)}</span>
          </label>
          ${
            !state.noFixedBudget
              ? `<div class="form-grid-2">
                  <input id="cj-budget" class="input ltr-isolate" type="number" min="0" step="any" inputmode="decimal" value="${escapeAttr(state.budget)}" />
                  <select id="cj-currency" class="select">${CURRENCIES.map((c) => `<option value="${c}" ${state.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select>
                </div>`
              : ""
          }
        </div>

        ${renderUploadBlock(
          "cj",
          state.upload,
          p.uploadLabel,
          t.customShapePage.uploadHint.replace("{MAX}", String(cfg.maxUploadMb)),
          t.customShapePage.uploadCta,
          state.upload.error || state.errors.referenceFile,
          t,
        )}

        <div class="field">
          <label class="field-label" for="cj-additional">${escapeHtml(p.additionalLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
          <textarea id="cj-additional" class="textarea">${escapeHtml(state.additionalRequirements)}</textarea>
        </div>

        <div class="field">
          <label class="check-row">
            <input id="cj-consent" type="checkbox" ${state.consent ? "checked" : ""} aria-invalid="${Boolean(state.errors.consent)}" />
            <span>${escapeHtml(t.common.consentLabelStart)}<a href="/privacy-policy" data-nav class="link-editorial" style="font-size:inherit;display:inline;">${escapeHtml(t.common.privacyLinkText)}</a>${escapeHtml(t.common.consentLabelEnd)}</span>
          </label>
          ${err("consent")}
        </div>

        <div class="hp-field" aria-hidden="true">
          <label>Leave empty <input id="cj-website" type="text" tabindex="-1" autocomplete="off" value="${escapeAttr(state.website)}" /></label>
        </div>

        <div class="wizard-nav">
          <span></span>
          <button type="submit" class="btn btn-primary" ${state.submitting ? "disabled" : ""}>
            ${state.submitting ? `<span class="btn-spinner" aria-hidden="true"></span><span>${escapeHtml(t.common.submitting)}</span>` : escapeHtml(p.submitCta)}
          </button>
        </div>
      </form>
    `;

    attachUploadListeners(root, "cj", state.upload, () => {
      sync();
      render();
    }, t);

    root.querySelector("#cj-no-budget")?.addEventListener("change", () => {
      sync();
      render();
    });

    root.querySelector("#custom-jewellery-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.submitting) return;
      sync();

      const errs = {};
      if (!state.fullName.trim() || state.fullName.trim().length < 2) errs.fullName = t.validation.fullName;
      if (!isValidPhone(state.whatsappNumber)) errs.whatsappNumber = t.validation.whatsappNumber;
      if (!state.country.trim()) errs.country = t.validation.country;
      if (!state.designDescription.trim() || state.designDescription.trim().length < 5) {
        errs.designDescription = t.validation.designDescription;
      }
      if (!state.consent) errs.consent = t.validation.consent;

      if (Object.keys(errs).length > 0) {
        state.errors = errs;
        render();
        root.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      state.errors = {};
      state.submitting = true;
      state.submitError = "";
      render();

      try {
        const fd = new FormData();
        fd.append("fullName", state.fullName);
        fd.append("whatsappNumber", state.whatsappNumber);
        fd.append("country", state.country);
        fd.append("jewelleryType", state.jewelleryType);
        fd.append("diamondPreference", state.diamondPreference);
        fd.append("designDescription", state.designDescription);
        fd.append("noFixedBudget", String(state.noFixedBudget));
        fd.append("budget", state.budget);
        fd.append("currency", state.currency);
        fd.append("additionalRequirements", state.additionalRequirements);
        fd.append("consent", String(state.consent));
        fd.append("website", state.website);
        fd.append("idempotencyKey", state.idempotencyKey);
        if (state.upload.file) {
          fd.append("referenceFile", state.upload.file);
        }

        const res = await fetch("/api/custom-jewellery", { method: "POST", body: fd });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          state.submitting = false;
          state.submitError = data?.error || t.validation.networkError;
          if (data?.errors) state.errors = data.errors;
          render();
          return;
        }
        state.submitting = false;
        state.submitted = data;
        render();
      } catch {
        state.submitting = false;
        state.submitError = t.validation.networkError;
        render();
      }
    });
  }

  render();
}

/* ==========================================================================
   4) Contact Form
   ========================================================================== */

export function mountContactForm(root, t) {
  if (!contactDraft) {
    contactDraft = {
      fullName: "",
      whatsappNumber: "",
      country: "",
      email: "",
      topic: t.contactPage.topics[0],
      message: "",
      consent: false,
      website: "",
      idempotencyKey: createIdempotencyKey(),
      errors: {},
      submitError: "",
      submitting: false,
      submitted: null,
    };
  }
  const state = contactDraft;

  function err(k) {
    return state.errors[k] ? `<span class="field-error" role="alert">⚠ ${escapeHtml(state.errors[k])}</span>` : "";
  }

  function sync() {
    const q = (id) => root.querySelector(id);
    if (q("#ct-name")) state.fullName = q("#ct-name").value;
    if (q("#ct-wa")) state.whatsappNumber = q("#ct-wa").value;
    if (q("#ct-country")) state.country = q("#ct-country").value;
    if (q("#ct-email")) state.email = q("#ct-email").value;
    if (q("#ct-topic")) state.topic = q("#ct-topic").value;
    if (q("#ct-message")) state.message = q("#ct-message").value;
    if (q("#ct-consent")) state.consent = q("#ct-consent").checked;
    if (q("#ct-website")) state.website = q("#ct-website").value;
  }

  function render() {
    const p = t.contactPage;
    if (state.submitted) {
      const refId = state.submitted.referenceId;
      root.innerHTML = `
        <div class="wizard-shell">
          <div class="notice-success" role="status">
            <h2 class="h-sub" style="margin-bottom: 0.65rem;">${escapeHtml(p.successTitle)}</h2>
            <p>${escapeHtml(p.successBody)}</p>
            <div class="ref-box">
              <span class="field-hint">${escapeHtml(t.finder.refLabel)}:</span>
              <span class="ref-code ltr-isolate">${escapeHtml(refId)}</span>
            </div>
            <div class="hero-actions">
              ${renderWhatsAppAction({
                label: t.common.whatsappFollowUp,
                message: t.waMessages.contactRef.replace("{REF}", refId),
                className: "btn btn-primary",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
              <button type="button" class="btn btn-outline" id="ct-reset">${escapeHtml(t.common.newRequest)}</button>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#ct-reset")?.addEventListener("click", () => {
        contactDraft = null;
        mountContactForm(root, t);
      });
      return;
    }

    root.innerHTML = `
      <form class="wizard-shell form-panel" id="contact-form" novalidate>
        <h2 class="h-sub">${escapeHtml(p.formTitle)}</h2>
        ${
          state.submitError
            ? `<div class="notice-error" role="alert"><strong>${escapeHtml(t.finder.errorHeading)}</strong><br />${escapeHtml(state.submitError)}</div>`
            : ""
        }
        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="ct-name">${escapeHtml(t.finder.fullNameLabel)} <span class="req-mark">*</span></label>
            <input id="ct-name" class="input" type="text" autocomplete="name" value="${escapeAttr(state.fullName)}" aria-invalid="${Boolean(state.errors.fullName)}" />
            ${err("fullName")}
          </div>
          <div class="field">
            <label class="field-label" for="ct-wa">${escapeHtml(t.finder.whatsappLabel)} <span class="req-mark">*</span></label>
            <input id="ct-wa" class="input ltr-isolate" type="tel" autocomplete="tel" placeholder="${escapeAttr(t.finder.whatsappPlaceholder)}" value="${escapeAttr(state.whatsappNumber)}" aria-invalid="${Boolean(state.errors.whatsappNumber)}" />
            ${err("whatsappNumber")}
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="ct-country">${escapeHtml(t.finder.countryLabel)} <span class="req-mark">*</span></label>
            <input id="ct-country" class="input" type="text" value="${escapeAttr(state.country)}" aria-invalid="${Boolean(state.errors.country)}" />
            ${err("country")}
          </div>
          <div class="field">
            <label class="field-label" for="ct-email">${escapeHtml(t.finder.emailLabel)} <span class="muted">(${escapeHtml(t.common.optional)})</span></label>
            <input id="ct-email" class="input ltr-isolate" type="email" autocomplete="email" value="${escapeAttr(state.email)}" aria-invalid="${Boolean(state.errors.email)}" />
            ${err("email")}
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="ct-topic">${escapeHtml(p.topicLabel)}</label>
          <select id="ct-topic" class="select">
            ${p.topics.map((tp) => `<option value="${escapeAttr(tp)}" ${state.topic === tp ? "selected" : ""}>${escapeHtml(tp)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="ct-message">${escapeHtml(p.messageLabel)} <span class="req-mark">*</span></label>
          <textarea id="ct-message" class="textarea" placeholder="${escapeAttr(p.messagePlaceholder)}" aria-invalid="${Boolean(state.errors.message)}">${escapeHtml(state.message)}</textarea>
          ${err("message")}
        </div>
        <div class="field">
          <label class="check-row">
            <input id="ct-consent" type="checkbox" ${state.consent ? "checked" : ""} aria-invalid="${Boolean(state.errors.consent)}" />
            <span>${escapeHtml(t.common.consentLabelStart)}<a href="/privacy-policy" data-nav class="link-editorial" style="font-size:inherit;display:inline;">${escapeHtml(t.common.privacyLinkText)}</a>${escapeHtml(t.common.consentLabelEnd)}</span>
          </label>
          ${err("consent")}
        </div>
        <div class="hp-field" aria-hidden="true">
          <label>Leave empty <input id="ct-website" type="text" tabindex="-1" autocomplete="off" value="${escapeAttr(state.website)}" /></label>
        </div>
        <div class="wizard-nav">
          <span></span>
          <button type="submit" class="btn btn-primary" ${state.submitting ? "disabled" : ""}>
            ${state.submitting ? `<span class="btn-spinner" aria-hidden="true"></span><span>${escapeHtml(t.common.submitting)}</span>` : escapeHtml(p.submitCta)}
          </button>
        </div>
      </form>
    `;

    root.querySelector("#contact-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.submitting) return;
      sync();

      const errs = {};
      if (!state.fullName.trim() || state.fullName.trim().length < 2) errs.fullName = t.validation.fullName;
      if (!isValidPhone(state.whatsappNumber)) errs.whatsappNumber = t.validation.whatsappNumber;
      if (!state.country.trim()) errs.country = t.validation.country;
      if (state.email.trim() && !isValidEmail(state.email)) errs.email = t.validation.email;
      if (!state.message.trim() || state.message.trim().length < 5) errs.message = t.validation.message;
      if (!state.consent) errs.consent = t.validation.consent;

      if (Object.keys(errs).length > 0) {
        state.errors = errs;
        render();
        root.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      state.errors = {};
      state.submitting = true;
      state.submitError = "";
      render();

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: state.fullName,
            whatsappNumber: state.whatsappNumber,
            country: state.country,
            email: state.email,
            topic: state.topic,
            message: state.message,
            consent: state.consent,
            website: state.website,
            idempotencyKey: state.idempotencyKey,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          state.submitting = false;
          state.submitError = data?.error || t.validation.networkError;
          if (data?.errors) state.errors = data.errors;
          render();
          return;
        }
        state.submitting = false;
        state.submitted = data;
        render();
      } catch {
        state.submitting = false;
        state.submitError = t.validation.networkError;
        render();
      }
    });
  }

  render();
}
