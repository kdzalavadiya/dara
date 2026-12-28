import { escapeAttr, escapeHtml, renderWhatsAppAction } from "./whatsapp.js";
import { DIAMOND_SHAPE_LIST, shapeDiagramSvg } from "./shapes.js";
import { getClientConfig } from "./config-client.js";

/**
 * Pure brand mark renderer — displays the exact official logo image when
 * BRAND_LOGO_PATH is configured; otherwise renders a clean typographic wordmark
 * with NO invented symbol or fake diamond icon.
 */
export function renderBrandMark(t, { linkHome = true } = {}) {
  const cfg = getClientConfig();
  const inner = cfg.logoPath
    ? `<img src="${escapeAttr(cfg.logoPath)}" alt="${escapeAttr(t.brandName)}" class="brand-logo-img" />`
    : `<span class="brand-wordmark">
        <span class="brand-wordmark-main">${escapeHtml(t.brandWordMain)}</span>
        <span class="brand-wordmark-sub">${escapeHtml(t.brandWordSub)}</span>
      </span>`;

  if (!linkHome) {
    return `<div class="brand-mark">${inner}</div>`;
  }
  return `<a href="/" data-nav class="brand-mark" aria-label="${escapeAttr(t.brandName)}">${inner}</a>`;
}

export function renderHeader(t, currentPath) {
  const isCustomActive = currentPath === "/custom-shape-diamonds" || currentPath === "/custom-jewellery";
  return `
    <header class="site-header">
      <div class="container header-inner">
        ${renderBrandMark(t)}

        <nav class="desktop-nav" aria-label="Main navigation">
          <a href="/" data-nav class="nav-link ${currentPath === "/" ? "is-active" : ""}">${escapeHtml(t.nav.home)}</a>
          <a href="/natural-diamonds" data-nav class="nav-link ${currentPath === "/natural-diamonds" ? "is-active" : ""}">${escapeHtml(t.nav.natural)}</a>
          <a href="/lab-grown-diamonds" data-nav class="nav-link ${currentPath === "/lab-grown-diamonds" ? "is-active" : ""}">${escapeHtml(t.nav.labGrown)}</a>

          <div class="nav-dropdown" id="custom-designs-dropdown">
            <button
              type="button"
              class="nav-link ${isCustomActive ? "is-active" : ""}"
              id="custom-designs-trigger"
              aria-expanded="false"
              aria-haspopup="true"
            >
              <span>${escapeHtml(t.nav.customDesigns)}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="nav-dropdown-menu" role="menu">
              <a href="/custom-shape-diamonds" data-nav class="nav-dropdown-item" role="menuitem">
                <span class="nav-dropdown-title">${escapeHtml(t.nav.customShapes)}</span>
                <span class="nav-dropdown-note">${escapeHtml(t.nav.customShapesNote)}</span>
              </a>
              <a href="/custom-jewellery" data-nav class="nav-dropdown-item" role="menuitem">
                <span class="nav-dropdown-title">${escapeHtml(t.nav.customJewellery)}</span>
                <span class="nav-dropdown-note">${escapeHtml(t.nav.customJewelleryNote)}</span>
              </a>
            </div>
          </div>

          <a href="/about" data-nav class="nav-link ${currentPath === "/about" ? "is-active" : ""}">${escapeHtml(t.nav.about)}</a>
          <a href="/contact" data-nav class="nav-link ${currentPath === "/contact" ? "is-active" : ""}">${escapeHtml(t.nav.contact)}</a>
          <a href="/find-a-diamond" data-nav class="nav-link nav-link-featured ${currentPath === "/find-a-diamond" ? "is-active" : ""}">${escapeHtml(t.nav.findDiamond)}</a>
        </nav>

        <div class="header-actions">
          <div class="lang-switch" role="group" aria-label="Language switcher">
            <button type="button" class="lang-btn ${t.lang === "en" ? "is-active" : ""}" data-lang="en" aria-pressed="${t.lang === "en"}">EN</button>
            <span class="lang-sep" aria-hidden="true">|</span>
            <button type="button" class="lang-btn ${t.lang === "ar" ? "is-active" : ""}" data-lang="ar" aria-pressed="${t.lang === "ar"}">العربية</button>
          </div>

          ${renderWhatsAppAction({
            label: t.nav.whatsapp,
            message: t.waMessages.general,
            className: "btn btn-gold-outline btn-sm header-wa-btn",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
            compact: true,
          })}

          <button
            type="button"
            class="mobile-menu-toggle"
            id="mobile-menu-open"
            aria-label="${escapeAttr(t.nav.openMenu)}"
            aria-expanded="false"
            aria-controls="mobile-drawer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <line x1="3" y1="7" x2="21" y2="7"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="17" x2="21" y2="17"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div class="mobile-drawer-backdrop" id="mobile-drawer-backdrop" hidden></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation" aria-hidden="true">
      <div class="mobile-drawer-head">
        ${renderBrandMark(t)}
        <button type="button" class="mobile-menu-toggle" id="mobile-menu-close" aria-label="${escapeAttr(t.nav.closeMenu)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <line x1="5" y1="5" x2="19" y2="19"/>
            <line x1="19" y1="5" x2="5" y2="19"/>
          </svg>
        </button>
      </div>
      <nav class="mobile-nav-list">
        <a href="/" data-nav class="mobile-nav-link">${escapeHtml(t.nav.home)}</a>
        <a href="/natural-diamonds" data-nav class="mobile-nav-link">${escapeHtml(t.nav.natural)}</a>
        <a href="/lab-grown-diamonds" data-nav class="mobile-nav-link">${escapeHtml(t.nav.labGrown)}</a>
        <a href="/find-a-diamond" data-nav class="mobile-nav-link">${escapeHtml(t.nav.findDiamond)}</a>
        <a href="/custom-shape-diamonds" data-nav class="mobile-nav-link mobile-nav-sub">${escapeHtml(t.nav.customShapes)}</a>
        <a href="/custom-jewellery" data-nav class="mobile-nav-link mobile-nav-sub">${escapeHtml(t.nav.customJewellery)}</a>
        <a href="/about" data-nav class="mobile-nav-link">${escapeHtml(t.nav.about)}</a>
        <a href="/faq" data-nav class="mobile-nav-link">${escapeHtml(t.nav.faq)}</a>
        <a href="/contact" data-nav class="mobile-nav-link">${escapeHtml(t.nav.contact)}</a>
      </nav>
      <div class="mobile-drawer-foot">
        <div class="lang-switch" role="group" aria-label="Language switcher">
          <button type="button" class="lang-btn ${t.lang === "en" ? "is-active" : ""}" data-lang="en">EN</button>
          <span class="lang-sep" aria-hidden="true">|</span>
          <button type="button" class="lang-btn ${t.lang === "ar" ? "is-active" : ""}" data-lang="ar">العربية</button>
        </div>
        ${renderWhatsAppAction({
          label: t.nav.whatsappHeader,
          message: t.waMessages.general,
          className: "btn btn-primary",
          unconfiguredHint: t.waMessages.unconfiguredNotice,
        })}
      </div>
    </aside>
  `;
}

export function renderFooter(t) {
  const cfg = getClientConfig();
  const year = String(new Date().getUTCFullYear());
  const officeLines = t.footer.officeText.split("\n").map((line) => escapeHtml(line)).join("<br />");

  const socialItems = [];
  if (cfg.socialLinks?.instagram) {
    socialItems.push(`<a href="${escapeAttr(cfg.socialLinks.instagram)}" target="_blank" rel="noopener noreferrer" class="footer-link">Instagram</a>`);
  }
  if (cfg.socialLinks?.facebook) {
    socialItems.push(`<a href="${escapeAttr(cfg.socialLinks.facebook)}" target="_blank" rel="noopener noreferrer" class="footer-link">Facebook</a>`);
  }
  if (cfg.socialLinks?.linkedin) {
    socialItems.push(`<a href="${escapeAttr(cfg.socialLinks.linkedin)}" target="_blank" rel="noopener noreferrer" class="footer-link">LinkedIn</a>`);
  }

  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            ${renderBrandMark(t)}
            <p class="footer-intro">${escapeHtml(t.footer.intro)}</p>
            ${
              cfg.whatsappConfigured
                ? renderWhatsAppAction({
                    label: t.nav.whatsappHeader,
                    message: t.waMessages.general,
                    className: "link-editorial",
                  })
                : `<span class="wa-dev-pill">${escapeHtml(t.footer.waPlaceholderLabel)}</span>`
            }
          </div>

          <div>
            <h2 class="footer-heading">${escapeHtml(t.footer.colDiamonds)}</h2>
            <ul class="footer-links">
              <li><a href="/natural-diamonds" data-nav class="footer-link">${escapeHtml(t.nav.natural)}</a></li>
              <li><a href="/lab-grown-diamonds" data-nav class="footer-link">${escapeHtml(t.nav.labGrown)}</a></li>
              <li><a href="/find-a-diamond" data-nav class="footer-link">${escapeHtml(t.nav.findDiamond)}</a></li>
              <li><a href="/custom-shape-diamonds" data-nav class="footer-link">${escapeHtml(t.nav.customShapes)}</a></li>
              <li><a href="/custom-jewellery" data-nav class="footer-link">${escapeHtml(t.nav.customJewellery)}</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-heading">${escapeHtml(t.footer.colCompany)}</h2>
            <ul class="footer-links">
              <li><a href="/" data-nav class="footer-link">${escapeHtml(t.nav.home)}</a></li>
              <li><a href="/about" data-nav class="footer-link">${escapeHtml(t.nav.about)}</a></li>
              <li><a href="/faq" data-nav class="footer-link">${escapeHtml(t.nav.faq)}</a></li>
              <li><a href="/contact" data-nav class="footer-link">${escapeHtml(t.nav.contact)}</a></li>
              ${socialItems.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </div>

          <div>
            <h2 class="footer-heading">${escapeHtml(t.footer.colOffice)}</h2>
            <p class="footer-office-note">${officeLines}</p>
            <div style="margin-top: 1.15rem;">
              <div class="lang-switch" role="group" aria-label="Footer language switcher">
                <button type="button" class="lang-btn ${t.lang === "en" ? "is-active" : ""}" data-lang="en">EN</button>
                <span class="lang-sep" aria-hidden="true">|</span>
                <button type="button" class="lang-btn ${t.lang === "ar" ? "is-active" : ""}" data-lang="ar">العربية</button>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span>${escapeHtml(t.footer.rights.replace("{YEAR}", year))}</span>
          <div class="footer-legal-links">
            <a href="/privacy-policy" data-nav class="footer-link">${escapeHtml(t.nav.privacy)}</a>
            <a href="/terms" data-nav class="footer-link">${escapeHtml(t.nav.terms)}</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}

export function renderFloatingWhatsApp(t) {
  return renderWhatsAppAction({
    label: t.nav.whatsapp,
    message: t.waMessages.general,
    className: "floating-wa",
    unconfiguredHint: t.waMessages.unconfiguredNotice,
    compact: true,
  });
}

function renderShapesIndex(t, presetType = "") {
  const typeQuery = presetType ? `type=${encodeURIComponent(presetType)}&` : "";
  return `
    <div class="shapes-index" role="list">
      ${DIAMOND_SHAPE_LIST.map((shape) => {
        const href =
          shape.key === "Other / Custom Shape" && !presetType
            ? "/custom-shape-diamonds"
            : `/find-a-diamond?${typeQuery}shape=${encodeURIComponent(shape.slug)}`;
        return `
          <a href="${href}" data-nav class="shape-tile" role="listitem">
            ${shapeDiagramSvg(shape.key)}
            <span class="shape-tile-label">${escapeHtml(t.shapes[shape.key] || shape.key)}</span>
          </a>
        `;
      }).join("")}
    </div>
  `;
}

/* ==========================================================================
   Page Views
   ========================================================================== */

export function renderHomeView(t) {
  const h = t.home;
  return `
    <!-- Section 1: Hero -->
    <section class="hero">
      <div class="hero-media">
        <img
          src="/images/hero-diamonds.jpg"
          alt="Illustrative studio still life of loose colourless emerald, round brilliant, and oval diamonds on warm travertine stone"
          class="hero-img"
          width="1344"
          height="756"
          fetchpriority="high"
        />
        <div class="hero-veil" aria-hidden="true"></div>
        <div class="container">
          <div class="hero-content">
            <span class="eyebrow">${escapeHtml(h.heroEyebrow)}</span>
            <h1 class="h-hero">${escapeHtml(h.heroTitle)}</h1>
            <p class="lead">${escapeHtml(h.heroLead)}</p>
            <div class="hero-actions">
              <a href="/find-a-diamond" data-nav class="btn btn-primary">${escapeHtml(h.heroPrimaryCta)}</a>
              ${renderWhatsAppAction({
                label: h.heroSecondaryCta,
                message: t.waMessages.general,
                className: "btn btn-outline",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
            </div>
          </div>
        </div>
      </div>
      <div class="hero-meta-bar">
        <div class="container hero-meta-inner">
          <div class="hero-meta-item">
            <span class="hero-meta-label">${escapeHtml(h.meta1Label)}</span>
            <span class="hero-meta-value">${escapeHtml(h.meta1Value)}</span>
          </div>
          <div class="hero-meta-item">
            <span class="hero-meta-label">${escapeHtml(h.meta2Label)}</span>
            <span class="hero-meta-value">${escapeHtml(h.meta2Value)}</span>
          </div>
          <div class="hero-meta-item">
            <span class="hero-meta-label">${escapeHtml(h.meta3Label)}</span>
            <span class="hero-meta-value">${escapeHtml(h.meta3Value)}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Natural Diamonds -->
    <section class="section">
      <div class="container">
        <div class="split-asymmetric-rev">
          <figure>
            <a href="/natural-diamonds" data-nav class="media-frame media-frame-3x4" style="display: block;">
              <img
                src="/images/natural-diamonds.jpg"
                alt="Loose natural colourless diamonds inside a folded white parcel paper with gemologist tweezers"
                width="864"
                height="1152"
                loading="lazy"
                decoding="async"
              />
            </a>
            <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
          </figure>
          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <span class="eyebrow">${escapeHtml(h.plate1Label)}</span>
            <h2 class="h-section">${escapeHtml(h.plate1Title)}</h2>
            <p class="lead">${escapeHtml(h.plate1Copy)}</p>
            <div class="spec-list" style="margin-top: 0.25rem;">
              <div class="spec-row"><span class="spec-label">${escapeHtml(t.naturalPage.spec1Label)}</span><span class="spec-value">${escapeHtml(t.naturalPage.spec1Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(t.naturalPage.spec5Label)}</span><span class="spec-value">${escapeHtml(t.naturalPage.spec5Value)}</span></div>
            </div>
            <div class="hero-actions">
              <a href="/find-a-diamond?type=natural" data-nav class="btn btn-primary">${escapeHtml(h.plate1Cta)}</a>
              <a href="/natural-diamonds" data-nav class="link-editorial" style="align-self: center;">
                <span>${escapeHtml(h.plate1Explore)}</span>
                <span class="dir-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 3: Lab-Grown Diamonds (CVD & HPHT) -->
    <section class="section section-white">
      <div class="container">
        <div class="split-asymmetric">
          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <span class="eyebrow">${escapeHtml(h.plate2Label)}</span>
            <h2 class="h-section">${escapeHtml(h.plate2Title)}</h2>
            <p class="lead">${escapeHtml(h.plate2Copy)}</p>
            <div class="spec-list" style="margin-top: 0.25rem;">
              <div class="spec-row"><span class="spec-label">${escapeHtml(t.labGrownPage.spec1Label)}</span><span class="spec-value">${escapeHtml(t.labGrownPage.spec1Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(t.labGrownPage.spec4Label)}</span><span class="spec-value">${escapeHtml(t.labGrownPage.spec4Value)}</span></div>
            </div>
            <div class="hero-actions">
              <a href="/find-a-diamond?type=lab-grown" data-nav class="btn btn-primary">${escapeHtml(h.plate2Cta)}</a>
              <a href="/lab-grown-diamonds" data-nav class="link-editorial" style="align-self: center;">
                <span>${escapeHtml(h.plate2Explore)}</span>
                <span class="dir-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <figure>
            <a href="/lab-grown-diamonds" data-nav class="media-frame media-frame-3x4" style="display: block;">
              <img
                src="/images/lab-grown-diamonds.jpg"
                alt="Precision-cut loose lab-grown colourless diamonds arranged on pale honed plaster stone"
                width="864"
                height="1152"
                loading="lazy"
                decoding="async"
              />
            </a>
            <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Section 4 & 5: Find a Diamond + Diamond Shapes -->
    <section class="section section-paper">
      <div class="container">
        <div class="section-header-row">
          <div class="section-header-copy">
            <span class="eyebrow">${escapeHtml(h.finderEyebrow)}</span>
            <h2 class="h-section">${escapeHtml(h.finderTitle)}</h2>
            <p class="lead">${escapeHtml(h.finderLead)}</p>
          </div>
          <a href="/find-a-diamond" data-nav class="btn btn-primary">${escapeHtml(h.finderCta)}</a>
        </div>

        <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.75rem; margin-bottom: 1.15rem;">
          <h3 class="h-sub">${escapeHtml(h.shapesTitle)}</h3>
          <p class="muted" style="font-size: 0.85rem;">${escapeHtml(h.shapeIndexNote)}</p>
        </div>
        ${renderShapesIndex(t)}
      </div>
    </section>

    <!-- Section 6: Custom Shape Diamonds (Dark Editorial Monograph Band) -->
    <section class="section section-dark">
      <div class="container">
        <div class="split-asymmetric">
          <div style="display: flex; flex-direction: column; gap: 1.25rem;">
            <span class="eyebrow">${escapeHtml(h.customShapeEyebrow)}</span>
            <h2 class="h-section">${escapeHtml(h.customShapeTitle)}</h2>
            <p class="lead">${escapeHtml(h.customShapeLead)}</p>

            <div class="motifs-strip">
              <div class="motif-item">
                <span class="motif-title">${escapeHtml(h.motif1Title)}</span>
                <span class="motif-note">${escapeHtml(h.motif1Note)}</span>
              </div>
              <div class="motif-item">
                <span class="motif-title">${escapeHtml(h.motif2Title)}</span>
                <span class="motif-note">${escapeHtml(h.motif2Note)}</span>
              </div>
              <div class="motif-item">
                <span class="motif-title">${escapeHtml(h.motif3Title)}</span>
                <span class="motif-note">${escapeHtml(h.motif3Note)}</span>
              </div>
              <div class="motif-item">
                <span class="motif-title">${escapeHtml(h.motif4Title)}</span>
                <span class="motif-note">${escapeHtml(h.motif4Note)}</span>
              </div>
            </div>

            <div class="hero-actions" style="padding-top: 0.5rem;">
              <a href="/custom-shape-diamonds" data-nav class="btn btn-primary">${escapeHtml(h.customShapeCta)}</a>
              ${renderWhatsAppAction({
                label: h.heroSecondaryCta,
                message: t.waMessages.customShape,
                className: "btn btn-outline",
                unconfiguredHint: t.waMessages.unconfiguredNotice,
              })}
            </div>
          </div>

          <figure>
            <div class="media-frame media-frame-16x9">
              <img
                src="/images/custom-shapes.jpg"
                alt="Overhead atelier view of graphite facet sketches, brass loupe, dividers, and loose diamonds on dark slate"
                width="1344"
                height="756"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- Section 7: Custom Jewellery (Intentionally Secondary & Understated) -->
    <section class="section-sm section-white">
      <div class="container">
        <div class="split-asymmetric">
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <span class="eyebrow">${escapeHtml(h.jewelleryEyebrow)}</span>
            <h2 class="h-sub">${escapeHtml(h.jewelleryTitle)}</h2>
            <p class="lead" style="font-size: 0.96rem;">${escapeHtml(h.jewelleryCopy)}</p>
            <div style="padding-top: 0.45rem;">
              <a href="/custom-jewellery" data-nav class="link-editorial">
                <span>${escapeHtml(h.jewelleryCta)}</span>
                <span class="dir-arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <div class="spec-list" aria-label="${escapeAttr(t.customJewelleryPage.categoriesLabel)}">
            ${t.customJewelleryPage.categories
              .map(
                (cat, idx) => `
              <div class="spec-row" style="padding-block: 0.72rem; grid-template-columns: 44px 1fr;">
                <span class="spec-label num-tabular" style="color: var(--gold-accent);">0${idx + 1}</span>
                <span class="spec-value" style="font-family: var(--font-display); font-size: 1.18rem;">${escapeHtml(cat)}</span>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>
      </div>
    </section>

    <!-- Section 8: Why Choose Dar Almas Jewellery -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">${escapeHtml(h.whyEyebrow)}</span>
          <h2 class="h-section">${escapeHtml(h.whyTitle)}</h2>
          <p class="lead">${escapeHtml(h.whyLead)}</p>
        </div>

        <div class="pillars-grid">
          ${h.whyItems
            .map(
              (item, idx) => `
            <article class="pillar-cell">
              <span class="pillar-num num-tabular">0${idx + 1}</span>
              <h3 class="pillar-title">${escapeHtml(item.title)}</h3>
              <p class="pillar-copy">${escapeHtml(item.copy)}</p>
            </article>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- Section 9: Dubai Collection & Purchasing Process (5-Step Ledger + India/Dubai) -->
    <section class="section section-paper">
      <div class="container">
        <div class="section-header-row">
          <div class="section-header-copy">
            <span class="eyebrow">${escapeHtml(h.processEyebrow)}</span>
            <h2 class="h-section">${escapeHtml(h.processTitle)}</h2>
            <p class="lead">${escapeHtml(h.processLead)}</p>
          </div>
          <a href="/contact" data-nav class="btn btn-outline">${escapeHtml(h.opsCta)}</a>
        </div>

        <div class="process-grid-5" style="margin-bottom: 2.75rem;">
          <div class="process-step">
            <span class="process-num num-tabular">01</span>
            <h3 class="process-title">${escapeHtml(h.step1Title)}</h3>
            <p class="process-copy">${escapeHtml(h.step1Copy)}</p>
          </div>
          <div class="process-step">
            <span class="process-num num-tabular">02</span>
            <h3 class="process-title">${escapeHtml(h.step2Title)}</h3>
            <p class="process-copy">${escapeHtml(h.step2Copy)}</p>
          </div>
          <div class="process-step">
            <span class="process-num num-tabular">03</span>
            <h3 class="process-title">${escapeHtml(h.step3Title)}</h3>
            <p class="process-copy">${escapeHtml(h.step3Copy)}</p>
          </div>
          <div class="process-step">
            <span class="process-num num-tabular">04</span>
            <h3 class="process-title">${escapeHtml(h.step4Title)}</h3>
            <p class="process-copy">${escapeHtml(h.step4Copy)}</p>
          </div>
          <div class="process-step">
            <span class="process-num num-tabular">05</span>
            <h3 class="process-title">${escapeHtml(h.step5Title)}</h3>
            <p class="process-copy">${escapeHtml(h.step5Copy)}</p>
          </div>
        </div>

        <div class="ops-ledger" style="margin-bottom: 2.5rem;">
          <div class="ops-col">
            <span class="ops-tag">${escapeHtml(h.opsIndiaTag)}</span>
            <h3 class="h-sub">${escapeHtml(h.opsIndiaTitle)}</h3>
            <p class="plate-copy">${escapeHtml(h.opsIndiaBody)}</p>
          </div>
          <div class="ops-col">
            <span class="ops-tag">${escapeHtml(h.opsDubaiTag)}</span>
            <h3 class="h-sub">${escapeHtml(h.opsDubaiTitle)}</h3>
            <p class="plate-copy">${escapeHtml(h.opsDubaiBody)}</p>
          </div>
        </div>

        <figure>
          <div class="media-frame media-frame-16x9">
            <img
              src="/images/dubai-atelier.jpg"
              alt="Calm minimalist diamond viewing desk with parcel papers, loupe, and soft daylight through linen curtains"
              width="1344"
              height="756"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
        </figure>
      </div>
    </section>

    <!-- Section 10: Final Contact CTA -->
    <section class="section">
      <div class="container-narrow" style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1.25rem;">
        <span class="eyebrow">${escapeHtml(h.finalEyebrow)}</span>
        <h2 class="h-section">${escapeHtml(h.finalTitle)}</h2>
        <p class="lead" style="margin-inline: auto;">${escapeHtml(h.finalLead)}</p>
        <div class="hero-actions" style="justify-content: center;">
          <a href="/find-a-diamond" data-nav class="btn btn-primary">${escapeHtml(h.finalPrimary)}</a>
          ${renderWhatsAppAction({
            label: h.finalSecondary,
            message: t.waMessages.general,
            className: "btn btn-outline",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
          })}
        </div>
      </div>
    </section>
  `;
}

export function renderNaturalDiamondsView(t) {
  const p = t.naturalPage;
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(p.title)}</h1>
        <p class="lead">${escapeHtml(p.lead)}</p>
        <div class="hero-actions">
          <a href="/find-a-diamond?type=natural" data-nav class="btn btn-primary">${escapeHtml(p.ctaPrimary)}</a>
          ${renderWhatsAppAction({
            label: p.ctaSecondary,
            message: t.waMessages.natural,
            className: "btn btn-outline",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
          })}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-asymmetric-rev split-2-top">
        <figure>
          <div class="media-frame media-frame-3x4">
            <img src="/images/natural-diamonds.jpg" alt="Loose colourless natural diamonds inside folded parcel paper" width="864" height="1152" loading="lazy" decoding="async" />
          </div>
          <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
        </figure>

        <div style="display: flex; flex-direction: column; gap: 2rem;">
          <div>
            <h2 class="h-sub" style="margin-bottom: 1.25rem;">${escapeHtml(p.specTitle)}</h2>
            <div class="spec-list">
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec1Label)}</span><span class="spec-value">${escapeHtml(p.spec1Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec2Label)}</span><span class="spec-value">${escapeHtml(p.spec2Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec3Label)}</span><span class="spec-value">${escapeHtml(p.spec3Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec4Label)}</span><span class="spec-value">${escapeHtml(p.spec4Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec5Label)}</span><span class="spec-value">${escapeHtml(p.spec5Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec6Label)}</span><span class="spec-value">${escapeHtml(p.spec6Value)}</span></div>
            </div>
          </div>

          <div class="notice-bar">
            <strong style="display: block; color: var(--ink-primary); margin-bottom: 0.35rem;">${escapeHtml(p.certNoteTitle)}</strong>
            ${escapeHtml(p.certNoteBody)}
          </div>
        </div>
      </div>
    </section>

    <section class="section section-paper">
      <div class="container">
        <div class="section-header">
          <h2 class="h-sub">${escapeHtml(p.shapesTitle)}</h2>
          <p class="lead" style="font-size: 0.95rem;">${escapeHtml(p.shapesNote)}</p>
        </div>
        ${renderShapesIndex(t, "natural")}
      </div>
    </section>
  `;
}

export function renderLabGrownDiamondsView(t) {
  const p = t.labGrownPage;
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(p.title)}</h1>
        <p class="lead">${escapeHtml(p.lead)}</p>
        <div class="hero-actions">
          <a href="/find-a-diamond?type=lab-grown" data-nav class="btn btn-primary">${escapeHtml(p.ctaPrimary)}</a>
          ${renderWhatsAppAction({
            label: p.ctaSecondary,
            message: t.waMessages.labGrown,
            className: "btn btn-outline",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
          })}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-asymmetric-rev split-2-top">
        <figure>
          <div class="media-frame media-frame-3x4">
            <img src="/images/lab-grown-diamonds.jpg" alt="Precision-cut loose lab-grown diamonds on warm grey plaster stone" width="864" height="1152" loading="lazy" decoding="async" />
          </div>
          <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
        </figure>

        <div style="display: flex; flex-direction: column; gap: 2rem;">
          <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            <h2 class="h-sub">${escapeHtml(p.aboutTitle)}</h2>
            <p class="plate-copy">${escapeHtml(p.aboutP1)}</p>
            <p class="plate-copy">${escapeHtml(p.aboutP2)}</p>
          </div>

          <div>
            <h2 class="h-sub" style="margin-bottom: 1.25rem;">${escapeHtml(p.specTitle)}</h2>
            <div class="spec-list">
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec1Label)}</span><span class="spec-value">${escapeHtml(p.spec1Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec2Label)}</span><span class="spec-value">${escapeHtml(p.spec2Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec3Label)}</span><span class="spec-value">${escapeHtml(p.spec3Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec4Label)}</span><span class="spec-value">${escapeHtml(p.spec4Value)}</span></div>
              <div class="spec-row"><span class="spec-label">${escapeHtml(p.spec5Label)}</span><span class="spec-value">${escapeHtml(p.spec5Value)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-paper">
      <div class="container">
        <div class="section-header">
          <h2 class="h-sub">${escapeHtml(p.shapesTitle)}</h2>
          <p class="lead" style="font-size: 0.95rem;">${escapeHtml(p.shapesNote)}</p>
        </div>
        ${renderShapesIndex(t, "lab-grown")}
      </div>
    </section>
  `;
}

export function renderFindDiamondPageShell(t) {
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(t.finder.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(t.finder.title)}</h1>
        <p class="lead">${escapeHtml(t.finder.lead)}</p>
      </div>
    </section>
    <section class="section-sm section-paper">
      <div class="container-narrow">
        <div id="find-diamond-root"></div>
      </div>
    </section>
  `;
}

export function renderCustomShapePageShell(t) {
  const p = t.customShapePage;
  return `
    <section class="page-hero">
      <div class="container split-asymmetric">
        <div class="page-hero-inner">
          <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
          <h1 class="h-hero">${escapeHtml(p.title)}</h1>
          <p class="lead">${escapeHtml(p.lead)}</p>
          <div class="notice-bar">${escapeHtml(p.feasibilityNotice)}</div>
        </div>
        <figure>
          <div class="media-frame media-frame-16x9">
            <img src="/images/custom-shapes.jpg" alt="Graphite diamond facet sketches and jeweller tools on dark slate" width="1344" height="756" loading="eager" decoding="async" />
          </div>
        </figure>
      </div>
    </section>
    <section class="section-sm section-paper">
      <div class="container-narrow">
        <div id="custom-shape-root"></div>
      </div>
    </section>
  `;
}

export function renderCustomJewelleryPageShell(t) {
  const p = t.customJewelleryPage;
  return `
    <section class="page-hero">
      <div class="container split-asymmetric">
        <div class="page-hero-inner">
          <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
          <h1 class="h-section">${escapeHtml(p.title)}</h1>
          <p class="lead">${escapeHtml(p.lead)}</p>
          <p class="muted" style="font-size: 0.86rem;">${escapeHtml(p.scopeNote)}</p>
        </div>
        <div class="spec-list" aria-label="${escapeAttr(p.categoriesLabel)}">
          ${p.categories
            .map(
              (cat, idx) => `
            <div class="spec-row" style="padding-block: 0.72rem; grid-template-columns: 44px 1fr;">
              <span class="spec-label num-tabular" style="color: var(--gold-accent);">0${idx + 1}</span>
              <span class="spec-value" style="font-family: var(--font-display); font-size: 1.18rem;">${escapeHtml(cat)}</span>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
    <section class="section-sm section-paper">
      <div class="container-narrow">
        <div id="custom-jewellery-root"></div>
      </div>
    </section>
  `;
}

export function renderAboutView(t) {
  const p = t.aboutPage;
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(p.title)}</h1>
        <p class="lead">${escapeHtml(p.lead)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div style="max-width: 68ch; margin-bottom: 3rem;">
          <h2 class="h-sub" style="margin-bottom: 0.85rem;">${escapeHtml(p.whoTitle)}</h2>
          <p class="lead" style="font-size: 1rem;">${escapeHtml(p.whoBody)}</p>
        </div>

        <div class="ops-ledger" style="margin-bottom: 2.5rem;">
          <div class="ops-col">
            <span class="ops-tag">${escapeHtml(t.common.indiaLabel)}</span>
            <h2 class="h-sub">${escapeHtml(p.indiaTitle)}</h2>
            <p class="plate-copy">${escapeHtml(p.indiaBody)}</p>
          </div>
          <div class="ops-col">
            <span class="ops-tag">${escapeHtml(t.common.dubaiLabel)}</span>
            <h2 class="h-sub">${escapeHtml(p.dubaiTitle)}</h2>
            <p class="plate-copy">${escapeHtml(p.dubaiBody)}</p>
          </div>
        </div>

        <div class="notice-bar" style="margin-bottom: 2.5rem;">
          <strong style="display: block; color: var(--ink-primary); margin-bottom: 0.3rem;">${escapeHtml(p.noticeTitle)}</strong>
          ${escapeHtml(p.noticeBody)}
        </div>

        <figure style="margin-bottom: 2.5rem;">
          <div class="media-frame media-frame-16x9">
            <img src="/images/dubai-atelier.jpg" alt="Minimalist private diamond viewing table with parcel papers and loupe" width="1344" height="756" loading="lazy" decoding="async" />
          </div>
          <figcaption class="media-caption">${escapeHtml(t.common.illustrativeCaption)}</figcaption>
        </figure>

        <div class="hero-actions">
          <a href="/find-a-diamond" data-nav class="btn btn-primary">${escapeHtml(p.ctaPrimary)}</a>
          <a href="/contact" data-nav class="btn btn-outline">${escapeHtml(p.ctaSecondary)}</a>
        </div>
      </div>
    </section>
  `;
}

export function renderContactPageShell(t) {
  const p = t.contactPage;
  const cfg = getClientConfig();
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(p.title)}</h1>
        <p class="lead">${escapeHtml(p.lead)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container split-asymmetric-rev split-2-top">
        <div style="display: flex; flex-direction: column; gap: 2rem;">
          <div class="wizard-shell" style="padding: 1.85rem;">
            <h2 class="h-sub" style="margin-bottom: 0.6rem;">${escapeHtml(p.waCardTitle)}</h2>
            <p class="plate-copy" style="margin-bottom: 1.15rem;">${escapeHtml(p.waCardBody)}</p>
            ${renderWhatsAppAction({
              label: t.nav.whatsappHeader,
              message: t.waMessages.general,
              className: "btn btn-primary",
              unconfiguredHint: t.waMessages.unconfiguredNotice,
            })}
            ${
              !cfg.whatsappConfigured
                ? `<p class="field-hint" style="margin-top: 0.85rem;">${escapeHtml(p.waUnconfiguredNote)}</p>`
                : ""
            }
          </div>

          <div>
            <h2 class="h-sub" style="margin-bottom: 1rem;">${escapeHtml(p.officeTitle)}</h2>
            <div class="spec-list">
              <div class="spec-row">
                <span class="spec-label">${escapeHtml(p.officeAddressLabel)}</span>
                <span class="spec-value">${escapeHtml(p.officeAddressValue)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-label">${escapeHtml(p.officeUnitLabel)}</span>
                <span class="spec-value muted">${escapeHtml(cfg.dubaiOfficeUnit || p.officeUnitPending)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-label">${escapeHtml(p.officeHoursLabel)}</span>
                <span class="spec-value muted">${escapeHtml(cfg.dubaiOpeningHours || p.officeHoursPending)}</span>
              </div>
              <div class="spec-row">
                <span class="spec-label">${escapeHtml(p.emailLabel)}</span>
                <span class="spec-value ${cfg.contactEmail ? "" : "muted"}">
                  ${
                    cfg.contactEmail
                      ? `<a href="mailto:${escapeAttr(cfg.contactEmail)}" class="link-editorial ltr-isolate">${escapeHtml(cfg.contactEmail)}</a>`
                      : escapeHtml(p.emailPending)
                  }
                </span>
              </div>
              <div class="spec-row">
                <span class="spec-label">${escapeHtml(p.collectionLabel)}</span>
                <span class="spec-value">${escapeHtml(p.collectionValue)}</span>
              </div>
            </div>
          </div>
        </div>

        <div id="contact-form-root"></div>
      </div>
    </section>
  `;
}

export function renderFaqView(t) {
  const p = t.faqPage;
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(p.eyebrow)}</span>
        <h1 class="h-hero">${escapeHtml(p.title)}</h1>
        <p class="lead">${escapeHtml(p.lead)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container-narrow">
        <div class="faq-list" id="faq-accordion">
          ${p.items
            .map(
              (item, idx) => `
            <div class="faq-item ${idx === 0 ? "is-open" : ""}">
              <button
                type="button"
                class="faq-trigger"
                aria-expanded="${idx === 0 ? "true" : "false"}"
                aria-controls="faq-panel-${idx}"
                id="faq-btn-${idx}"
              >
                <span>${escapeHtml(item.q)}</span>
                <span class="faq-plus" aria-hidden="true">+</span>
              </button>
              <div class="faq-panel" id="faq-panel-${idx}" role="region" aria-labelledby="faq-btn-${idx}" ${idx === 0 ? "" : "hidden"}>
                ${escapeHtml(item.a)}
              </div>
            </div>
          `,
            )
            .join("")}
        </div>

        <div class="hero-actions" style="margin-top: 2.75rem;">
          <a href="/find-a-diamond" data-nav class="btn btn-primary">${escapeHtml(t.nav.findDiamond)}</a>
          ${renderWhatsAppAction({
            label: t.nav.whatsappHeader,
            message: t.waMessages.general,
            className: "btn btn-outline",
            unconfiguredHint: t.waMessages.unconfiguredNotice,
          })}
        </div>
      </div>
    </section>
  `;
}

export function renderLegalView(t, pageData) {
  return `
    <section class="page-hero">
      <div class="container page-hero-inner">
        <span class="eyebrow">${escapeHtml(pageData.eyebrow)}</span>
        <h1 class="h-section">${escapeHtml(pageData.title)}</h1>
        <p class="lead">${escapeHtml(pageData.lead)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container-narrow">
        <div class="prose">
          ${pageData.sections
            .map(
              (sec) => `
            <section>
              <h2>${escapeHtml(sec.h)}</h2>
              <p>${escapeHtml(sec.p)}</p>
            </section>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

export function renderNotFoundView(t) {
  return `
    <section class="section">
      <div class="container-narrow" style="text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1.25rem;">
        <span class="eyebrow">404</span>
        <h1 class="h-section">${t.lang === "ar" ? "الصفحة غير موجودة" : "Page Not Found"}</h1>
        <p class="lead">${t.lang === "ar" ? "لم نتمكن من العثور على الصفحة التي تبحث عنها." : "The page you requested could not be found."}</p>
        <a href="/" data-nav class="btn btn-primary">${escapeHtml(t.common.backHome)}</a>
      </div>
    </section>
  `;
}
