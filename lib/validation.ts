/**
 * Server-side validation & spreadsheet formula-injection sanitization
 * for all Dar Almas Jewellery enquiry forms.
 */

export const DIAMOND_TYPES = ["Natural Diamond", "Lab-Grown Diamond", "Either / Open to Suggestions"] as const;
export const DIAMOND_SHAPES = [
  "Round",
  "Oval",
  "Pear",
  "Emerald",
  "Princess",
  "Cushion",
  "Radiant",
  "Asscher",
  "Marquise",
  "Heart",
  "Other / Custom Shape",
] as const;
export const COLOUR_OPTIONS = [
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K–Z / Other",
  "Fancy colour",
  "No preference",
] as const;
export const CLARITY_OPTIONS = [
  "FL",
  "IF",
  "VVS1",
  "VVS2",
  "VS1",
  "VS2",
  "SI1",
  "SI2",
  "I1 / Other",
  "No preference",
] as const;
export const CUT_OPTIONS = [
  "Ideal",
  "Excellent",
  "Very Good",
  "Good",
  "No preference",
] as const;
export const CERTIFICATION_OPTIONS = ["Certified", "Non-certified", "Either / No preference"] as const;
export const LAB_OPTIONS = ["GIA", "IGI", "HRD", "Other / No preference"] as const;
export const QUANTITY_TYPES = ["One diamond", "Multiple diamonds", "Matched pair / parcel", "Other"] as const;
export const CURRENCIES = ["AED", "USD", "INR"] as const;
export const CONTACT_METHODS = ["WhatsApp", "Email", "Either"] as const;
export const CUSTOM_SHAPE_DESIGN_TYPES = [
  "Animal",
  "Alphabet / initial",
  "Logo",
  "Symbol",
  "Personalised design",
  "Other",
] as const;
export const JEWELLERY_TYPES = [
  "Ring",
  "Pendant",
  "Earrings",
  "Bracelet",
  "Necklace",
  "Other custom piece",
] as const;

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: Record<string, string>;
}

export function cleanText(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  // Strip ASCII control characters except standard newlines/tabs
  // deno-lint-ignore no-control-regex
  const stripped = value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
  return stripped.slice(0, maxLen);
}

/**
 * Prevent spreadsheet formula injection (CSV/Google Sheets injection).
 * Any cell beginning with =, +, -, @, tab, or carriage return is prefixed with `'`.
 */
export function sanitizeForSheet(value: unknown): string {
  const str = typeof value === "string" ? value : value == null ? "" : String(value);
  if (!str) return "";
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Sensible international phone validation without overly strict country rules.
 * Accepts spaces, hyphens, parentheses, leading `+`, dots, and 7-15 digits.
 */
export function isValidInternationalPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidEmail(raw: string): boolean {
  if (!raw) return true; // Optional in forms unless explicitly required
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim()) && raw.trim().length <= 254;
}

export function parseOptionalPositiveNumber(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 100_000_000) return NaN;
  return n;
}

function asArrayOfStrings(raw: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(raw)) return [];
  const allowedSet = new Set(allowed);
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && allowedSet.has(item) && !out.includes(item)) {
      out.push(item);
    }
  }
  return out;
}

export interface DiamondEnquiryPayload {
  enquiryType: string;
  diamondType: string;
  shapes: string[];
  customShapeDescription: string;
  minCarat: string;
  maxCarat: string;
  exactCarat: string;
  colours: string[];
  fancyColour: string;
  clarities: string[];
  cuts: string[];
  certification: string;
  preferredLab: string;
  quantityType: string;
  quantityDetail: string;
  noFixedBudget: boolean;
  minBudget: string;
  maxBudget: string;
  currency: string;
  additionalRequirements: string;
  fullName: string;
  whatsappNumber: string;
  country: string;
  email: string;
  preferredContactMethod: string;
  consent: boolean;
  sourcePage: string;
  websiteHoneypot: string;
}

export function validateDiamondEnquiry(input: Record<string, unknown>): ValidationResult<DiamondEnquiryPayload> {
  const errors: Record<string, string> = {};

  const honeypot = cleanText(input.website, 200);
  if (honeypot) {
    return { ok: false, errors: { form: "Submission could not be accepted." } };
  }

  const diamondType = cleanText(input.diamondType, 80);
  if (!(DIAMOND_TYPES as readonly string[]).includes(diamondType)) {
    errors.diamondType = "Please select a diamond type.";
  }

  const shapes = asArrayOfStrings(input.shapes, DIAMOND_SHAPES);
  const customShapeDescription = cleanText(input.customShapeDescription, 500);
  if (shapes.includes("Other / Custom Shape") && !customShapeDescription) {
    errors.customShapeDescription = "Please describe the custom shape you have in mind.";
  }

  const minCaratNum = parseOptionalPositiveNumber(input.minCarat);
  const maxCaratNum = parseOptionalPositiveNumber(input.maxCarat);
  if (Number.isNaN(minCaratNum)) errors.minCarat = "Minimum carat must be a valid positive number.";
  if (Number.isNaN(maxCaratNum)) errors.maxCarat = "Maximum carat must be a valid positive number.";
  if (
    minCaratNum !== null &&
    maxCaratNum !== null &&
    !Number.isNaN(minCaratNum) &&
    !Number.isNaN(maxCaratNum) &&
    minCaratNum > maxCaratNum
  ) {
    errors.maxCarat = "Maximum carat should be greater than or equal to minimum carat.";
  }
  const exactCarat = cleanText(input.exactCarat, 120);

  // Accept either array or single string for colour/clarity
  const rawColours = Array.isArray(input.colours)
    ? input.colours
    : typeof input.colours === "string" && input.colours
    ? [input.colours]
    : [];
  const colours = asArrayOfStrings(rawColours, COLOUR_OPTIONS);
  const fancyColour = cleanText(input.fancyColour, 200);
  if (colours.includes("Fancy colour") && !fancyColour) {
    errors.fancyColour = "Please enter your preferred fancy colour (for example: pink, blue, yellow).";
  }

  const rawClarities = Array.isArray(input.clarities)
    ? input.clarities
    : typeof input.clarities === "string" && input.clarities
    ? [input.clarities]
    : [];
  const clarities = asArrayOfStrings(rawClarities, CLARITY_OPTIONS);

  const rawCuts = Array.isArray(input.cuts)
    ? input.cuts
    : typeof input.cuts === "string" && input.cuts
    ? [input.cuts]
    : [];
  const cuts = asArrayOfStrings(rawCuts, CUT_OPTIONS);

  const certification = cleanText(input.certification, 80);
  if (!(CERTIFICATION_OPTIONS as readonly string[]).includes(certification)) {
    errors.certification = "Please select a certification preference.";
  }

  let preferredLab = cleanText(input.preferredLab, 80);
  if (certification === "Non-certified") {
    preferredLab = "";
  } else if (preferredLab && !(LAB_OPTIONS as readonly string[]).includes(preferredLab)) {
    preferredLab = "Other / No preference";
  }

  const quantityType = cleanText(input.quantityType, 80);
  if (quantityType && !(QUANTITY_TYPES as readonly string[]).includes(quantityType)) {
    errors.quantityType = "Please select a valid quantity option.";
  }
  const quantityDetail = cleanText(input.quantityDetail, 200);

  const noFixedBudget = input.noFixedBudget === true || input.noFixedBudget === "true";
  const minBudgetNum = noFixedBudget ? null : parseOptionalPositiveNumber(input.minBudget);
  const maxBudgetNum = noFixedBudget ? null : parseOptionalPositiveNumber(input.maxBudget);
  if (Number.isNaN(minBudgetNum)) errors.minBudget = "Minimum budget must be a valid positive number.";
  if (Number.isNaN(maxBudgetNum)) errors.maxBudget = "Maximum budget must be a valid positive number.";
  if (
    minBudgetNum !== null &&
    maxBudgetNum !== null &&
    !Number.isNaN(minBudgetNum) &&
    !Number.isNaN(maxBudgetNum) &&
    minBudgetNum > maxBudgetNum
  ) {
    errors.maxBudget = "Maximum budget should be greater than or equal to minimum budget.";
  }

  const currencyRaw = cleanText(input.currency, 10) || "AED";
  const currency = (CURRENCIES as readonly string[]).includes(currencyRaw) ? currencyRaw : "AED";

  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) {
    errors.fullName = "Please enter your full name.";
  }

  const whatsappNumber = cleanText(input.whatsappNumber, 40);
  if (!isValidInternationalPhone(whatsappNumber)) {
    errors.whatsappNumber = "Please enter a valid WhatsApp number including country code.";
  }

  const country = cleanText(input.country, 120);
  if (!country) {
    errors.country = "Please enter your country or location.";
  }

  const email = cleanText(input.email, 254);
  if (email && !isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const methodRaw = cleanText(input.preferredContactMethod, 40);
  const preferredContactMethod = (CONTACT_METHODS as readonly string[]).includes(methodRaw) ? methodRaw : "";

  const consent = input.consent === true || input.consent === "true" || input.consent === "on";
  if (!consent) {
    errors.consent = "Please confirm that Dar Almas Jewellery may contact you about this enquiry.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      enquiryType: cleanText(input.enquiryType, 60) || "Find a Diamond",
      diamondType,
      shapes,
      customShapeDescription,
      minCarat: minCaratNum === null ? "" : String(minCaratNum),
      maxCarat: maxCaratNum === null ? "" : String(maxCaratNum),
      exactCarat,
      colours,
      fancyColour: colours.includes("Fancy colour") ? fancyColour : "",
      clarities,
      cuts,
      certification,
      preferredLab,
      quantityType,
      quantityDetail,
      noFixedBudget,
      minBudget: noFixedBudget || minBudgetNum === null ? "" : String(minBudgetNum),
      maxBudget: noFixedBudget || maxBudgetNum === null ? "" : String(maxBudgetNum),
      currency,
      additionalRequirements: cleanText(input.additionalRequirements, 1500),
      fullName,
      whatsappNumber,
      country,
      email,
      preferredContactMethod,
      consent: true,
      sourcePage: cleanText(input.sourcePage, 120) || "/find-a-diamond",
      websiteHoneypot: "",
    },
  };
}

export interface CustomShapePayload {
  fullName: string;
  whatsappNumber: string;
  country: string;
  diamondType: string;
  designType: string;
  designDescription: string;
  approximateSize: string;
  quantity: string;
  colourClarityPreference: string;
  noFixedBudget: boolean;
  budget: string;
  currency: string;
  additionalComments: string;
  consent: boolean;
}

export function validateCustomShape(input: Record<string, unknown>): ValidationResult<CustomShapePayload> {
  const errors: Record<string, string> = {};

  if (cleanText(input.website, 200)) {
    return { ok: false, errors: { form: "Submission could not be accepted." } };
  }

  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) errors.fullName = "Please enter your full name.";

  const whatsappNumber = cleanText(input.whatsappNumber, 40);
  if (!isValidInternationalPhone(whatsappNumber)) {
    errors.whatsappNumber = "Please enter a valid WhatsApp number including country code.";
  }

  const country = cleanText(input.country, 120);
  if (!country) errors.country = "Please enter your country or location.";

  const diamondType = cleanText(input.diamondType, 80);
  if (!(DIAMOND_TYPES as readonly string[]).includes(diamondType)) {
    errors.diamondType = "Please select a diamond type preference.";
  }

  const designType = cleanText(input.designType, 80);
  if (!(CUSTOM_SHAPE_DESIGN_TYPES as readonly string[]).includes(designType)) {
    errors.designType = "Please select a design type.";
  }

  const designDescription = cleanText(input.designDescription, 2000);
  if (!designDescription || designDescription.length < 5) {
    errors.designDescription = "Please describe the custom diamond shape you have in mind.";
  }

  const noFixedBudget = input.noFixedBudget === true || input.noFixedBudget === "true";
  const budgetNum = noFixedBudget ? null : parseOptionalPositiveNumber(input.budget);
  if (Number.isNaN(budgetNum)) errors.budget = "Budget must be a valid positive number.";

  const currencyRaw = cleanText(input.currency, 10) || "AED";
  const currency = (CURRENCIES as readonly string[]).includes(currencyRaw) ? currencyRaw : "AED";

  const consent = input.consent === true || input.consent === "true" || input.consent === "on";
  if (!consent) {
    errors.consent = "Please confirm that Dar Almas Jewellery may contact you about this request.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      fullName,
      whatsappNumber,
      country,
      diamondType,
      designType,
      designDescription,
      approximateSize: cleanText(input.approximateSize, 150),
      quantity: cleanText(input.quantity, 100),
      colourClarityPreference: cleanText(input.colourClarityPreference, 200),
      noFixedBudget,
      budget: noFixedBudget || budgetNum === null ? "" : String(budgetNum),
      currency,
      additionalComments: cleanText(input.additionalComments, 1500),
      consent: true,
    },
  };
}

export interface CustomJewelleryPayload {
  fullName: string;
  whatsappNumber: string;
  country: string;
  jewelleryType: string;
  diamondPreference: string;
  designDescription: string;
  noFixedBudget: boolean;
  budget: string;
  currency: string;
  additionalRequirements: string;
  consent: boolean;
}

export function validateCustomJewellery(input: Record<string, unknown>): ValidationResult<CustomJewelleryPayload> {
  const errors: Record<string, string> = {};

  if (cleanText(input.website, 200)) {
    return { ok: false, errors: { form: "Submission could not be accepted." } };
  }

  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) errors.fullName = "Please enter your full name.";

  const whatsappNumber = cleanText(input.whatsappNumber, 40);
  if (!isValidInternationalPhone(whatsappNumber)) {
    errors.whatsappNumber = "Please enter a valid WhatsApp number including country code.";
  }

  const country = cleanText(input.country, 120);
  if (!country) errors.country = "Please enter your country or location.";

  const jewelleryType = cleanText(input.jewelleryType, 80);
  if (!(JEWELLERY_TYPES as readonly string[]).includes(jewelleryType)) {
    errors.jewelleryType = "Please select a jewellery type.";
  }

  const diamondPrefRaw = cleanText(input.diamondPreference, 80);
  const diamondPreference = [...DIAMOND_TYPES, "Not sure / Not applicable"].includes(diamondPrefRaw)
    ? diamondPrefRaw
    : "Not sure / Not applicable";

  const designDescription = cleanText(input.designDescription, 2000);
  if (!designDescription || designDescription.length < 5) {
    errors.designDescription = "Please describe the custom jewellery piece you would like to discuss.";
  }

  const noFixedBudget = input.noFixedBudget === true || input.noFixedBudget === "true";
  const budgetNum = noFixedBudget ? null : parseOptionalPositiveNumber(input.budget);
  if (Number.isNaN(budgetNum)) errors.budget = "Budget must be a valid positive number.";

  const currencyRaw = cleanText(input.currency, 10) || "AED";
  const currency = (CURRENCIES as readonly string[]).includes(currencyRaw) ? currencyRaw : "AED";

  const consent = input.consent === true || input.consent === "true" || input.consent === "on";
  if (!consent) {
    errors.consent = "Please confirm that Dar Almas Jewellery may contact you about this enquiry.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      fullName,
      whatsappNumber,
      country,
      jewelleryType,
      diamondPreference,
      designDescription,
      noFixedBudget,
      budget: noFixedBudget || budgetNum === null ? "" : String(budgetNum),
      currency,
      additionalRequirements: cleanText(input.additionalRequirements, 1500),
      consent: true,
    },
  };
}

export interface ContactEnquiryPayload {
  fullName: string;
  whatsappNumber: string;
  country: string;
  email: string;
  topic: string;
  message: string;
  consent: boolean;
}

export function validateContactEnquiry(input: Record<string, unknown>): ValidationResult<ContactEnquiryPayload> {
  const errors: Record<string, string> = {};

  if (cleanText(input.website, 200)) {
    return { ok: false, errors: { form: "Submission could not be accepted." } };
  }

  const fullName = cleanText(input.fullName, 150);
  if (!fullName || fullName.length < 2) errors.fullName = "Please enter your full name.";

  const whatsappNumber = cleanText(input.whatsappNumber, 40);
  if (!isValidInternationalPhone(whatsappNumber)) {
    errors.whatsappNumber = "Please enter a valid WhatsApp number including country code.";
  }

  const country = cleanText(input.country, 120);
  if (!country) errors.country = "Please enter your country or location.";

  const email = cleanText(input.email, 254);
  if (email && !isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const topic = cleanText(input.topic, 120) || "General Enquiry";
  const message = cleanText(input.message, 2000);
  if (!message || message.length < 5) {
    errors.message = "Please enter a short message explaining how we can assist you.";
  }

  const consent = input.consent === true || input.consent === "true" || input.consent === "on";
  if (!consent) {
    errors.consent = "Please confirm that Dar Almas Jewellery may contact you about this message.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      fullName,
      whatsappNumber,
      country,
      email,
      topic,
      message,
      consent: true,
    },
  };
}

export function generateReferenceId(prefix = "DA"): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const code = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join("");
  return `${prefix}-${y}${m}${d}-${code}`;
}
