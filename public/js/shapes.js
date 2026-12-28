/**
 * Minimalist geometric fine-line SVG diamond cut diagrams.
 * Used solely for shape reference & selection (not a brand logo).
 */
export const DIAMOND_SHAPE_LIST = [
  { key: "Round", slug: "round" },
  { key: "Oval", slug: "oval" },
  { key: "Pear", slug: "pear" },
  { key: "Emerald", slug: "emerald" },
  { key: "Princess", slug: "princess" },
  { key: "Cushion", slug: "cushion" },
  { key: "Radiant", slug: "radiant" },
  { key: "Asscher", slug: "asscher" },
  { key: "Marquise", slug: "marquise" },
  { key: "Heart", slug: "heart" },
  { key: "Other / Custom Shape", slug: "custom" },
];

export function shapeDiagramSvg(key) {
  const s = 'fill="none" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round"';
  switch (key) {
    case "Round":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <circle cx="24" cy="24" r="18"/>
        <polygon points="24,12 32.5,15.5 36,24 32.5,32.5 24,36 15.5,32.5 12,24 15.5,15.5"/>
        <line x1="24" y1="6" x2="24" y2="12"/><line x1="24" y1="36" x2="24" y2="42"/>
        <line x1="6" y1="24" x2="12" y2="24"/><line x1="36" y1="24" x2="42" y2="24"/>
        <line x1="11.3" y1="11.3" x2="15.5" y2="15.5"/><line x1="32.5" y1="32.5" x2="36.7" y2="36.7"/>
        <line x1="36.7" y1="11.3" x2="32.5" y2="15.5"/><line x1="15.5" y1="32.5" x2="11.3" y2="36.7"/>
      </svg>`;
    case "Oval":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <ellipse cx="24" cy="24" rx="13.5" ry="18.5"/>
        <ellipse cx="24" cy="24" rx="7.5" ry="11.5"/>
        <line x1="24" y1="5.5" x2="24" y2="12.5"/><line x1="24" y1="35.5" x2="24" y2="42.5"/>
        <line x1="10.5" y1="24" x2="16.5" y2="24"/><line x1="31.5" y1="24" x2="37.5" y2="24"/>
        <line x1="14.5" y1="12" x2="18.7" y2="15.8"/><line x1="33.5" y1="12" x2="29.3" y2="15.8"/>
        <line x1="14.5" y1="36" x2="18.7" y2="32.2"/><line x1="33.5" y1="36" x2="29.3" y2="32.2"/>
      </svg>`;
    case "Pear":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <path d="M24 6 C24 6 37 22 37 30 A13 13 0 0 1 11 30 C11 22 24 6 24 6 Z"/>
        <path d="M24 14 C24 14 31.5 24 31.5 29.5 A7.5 7.5 0 0 1 16.5 29.5 C16.5 24 24 14 24 14 Z"/>
        <line x1="24" y1="6" x2="24" y2="14"/><line x1="24" y1="37" x2="24" y2="43"/>
        <line x1="11" y1="30" x2="16.5" y2="29.5"/><line x1="37" y1="30" x2="31.5" y2="29.5"/>
      </svg>`;
    case "Emerald":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <polygon points="15,6 33,6 38,11 38,37 33,42 15,42 10,37 10,11"/>
        <polygon points="17.5,11 30.5,11 33.5,14 33.5,34 30.5,37 17.5,37 14.5,34 14.5,14"/>
        <polygon points="19.5,15.5 28.5,15.5 30,17 30,31 28.5,32.5 19.5,32.5 18,31 18,17"/>
        <line x1="15" y1="6" x2="19.5" y2="15.5"/><line x1="33" y1="6" x2="28.5" y2="15.5"/>
        <line x1="38" y1="11" x2="30" y2="17"/><line x1="10" y1="11" x2="18" y2="17"/>
        <line x1="15" y1="42" x2="19.5" y2="32.5"/><line x1="33" y1="42" x2="28.5" y2="32.5"/>
        <line x1="38" y1="37" x2="30" y2="31"/><line x1="10" y1="37" x2="18" y2="31"/>
      </svg>`;
    case "Princess":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <rect x="9" y="9" width="30" height="30"/>
        <polygon points="24,13 35,24 24,35 13,24"/>
        <line x1="9" y1="9" x2="39" y2="39"/><line x1="39" y1="9" x2="9" y2="39"/>
      </svg>`;
    case "Cushion":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <rect x="9" y="9" width="30" height="30" rx="8.5" ry="8.5"/>
        <rect x="15" y="15" width="18" height="18" rx="4.5" ry="4.5"/>
        <line x1="11.5" y1="11.5" x2="16.5" y2="16.5"/><line x1="36.5" y1="11.5" x2="31.5" y2="16.5"/>
        <line x1="11.5" y1="36.5" x2="16.5" y2="31.5"/><line x1="36.5" y1="36.5" x2="31.5" y2="31.5"/>
        <line x1="24" y1="9" x2="24" y2="15"/><line x1="24" y1="33" x2="24" y2="39"/>
        <line x1="9" y1="24" x2="15" y2="24"/><line x1="33" y1="24" x2="39" y2="24"/>
      </svg>`;
    case "Radiant":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <polygon points="15,6 33,6 38,11 38,37 33,42 15,42 10,37 10,11"/>
        <polygon points="18,12 30,12 33,15 33,33 30,36 18,36 15,33 15,15"/>
        <line x1="15" y1="6" x2="33" y2="42"/><line x1="33" y1="6" x2="15" y2="42"/>
        <line x1="10" y1="24" x2="38" y2="24"/>
      </svg>`;
    case "Asscher":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <polygon points="15.5,8 32.5,8 40,15.5 40,32.5 32.5,40 15.5,40 8,32.5 8,15.5"/>
        <polygon points="18,13 30,13 35,18 35,30 30,35 18,35 13,30 13,18"/>
        <polygon points="20,17 28,17 31,20 31,28 28,31 20,31 17,28 17,20"/>
        <line x1="15.5" y1="8" x2="20" y2="17"/><line x1="32.5" y1="8" x2="28" y2="17"/>
        <line x1="40" y1="15.5" x2="31" y2="20"/><line x1="8" y1="15.5" x2="17" y2="20"/>
        <line x1="15.5" y1="40" x2="20" y2="31"/><line x1="32.5" y1="40" x2="28" y2="31"/>
        <line x1="40" y1="32.5" x2="31" y2="28"/><line x1="8" y1="32.5" x2="17" y2="28"/>
      </svg>`;
    case "Marquise":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <path d="M24 4 Q39 24 24 44 Q9 24 24 4 Z"/>
        <path d="M24 12 Q32.5 24 24 36 Q15.5 24 24 12 Z"/>
        <line x1="24" y1="4" x2="24" y2="12"/><line x1="24" y1="36" x2="24" y2="44"/>
        <line x1="16.5" y1="24" x2="19.5" y2="24"/><line x1="28.5" y1="24" x2="31.5" y2="24"/>
      </svg>`;
    case "Heart":
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <path d="M24 41 C24 41 7 30 7 18 A8.5 8.5 0 0 1 24 14 A8.5 8.5 0 0 1 41 18 C41 30 24 41 24 41 Z"/>
        <path d="M24 34 C24 34 12.5 26 12.5 19 A5 5 0 0 1 24 16.5 A5 5 0 0 1 35.5 19 C35.5 26 24 34 24 34 Z"/>
        <line x1="24" y1="14" x2="24" y2="41"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 48 48" aria-hidden="true" ${s}>
        <polygon points="24,6 31,18 43,24 31,30 24,42 17,30 5,24 17,18"/>
        <polygon points="24,16 28,24 24,32 20,24"/>
        <line x1="24" y1="6" x2="24" y2="16"/><line x1="24" y1="32" x2="24" y2="42"/>
      </svg>`;
  }
}
