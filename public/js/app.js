import { EN } from "./i18n/en.js";
import { AR } from "./i18n/ar.js";
import { refreshClientConfig } from "./config-client.js";
import {
  renderAboutView,
  renderContactPageShell,
  renderCustomJewelleryPageShell,
  renderCustomShapePageShell,
  renderFaqView,
  renderFindDiamondPageShell,
  renderFloatingWhatsApp,
  renderFooter,
  renderHeader,
  renderHomeView,
  renderLabGrownDiamondsView,
  renderLegalView,
  renderNaturalDiamondsView,
  renderNotFoundView,
} from "./views.js";
import {
  mountContactForm,
  mountCustomJewelleryForm,
  mountCustomShapeForm,
  mountFindDiamondWizard,
} from "./forms.js";

const LANG_STORAGE_KEY = "dar_almas_lang";

function detectInitialLang() {
  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (urlLang === "ar" || urlLang === "en") return urlLang;
  try {
    const stored = sessionStorage.getItem(LANG_STORAGE_KEY);
    if (stored === "ar" || stored === "en") return stored;
  } catch {
    // Ignore storage restriction
  }
  return "en";
}

let currentLang = detectInitialLang();

function getDict() {
  return currentLang === "ar" ? AR : EN;
}

function applyDocumentDirection(t) {
  document.documentElement.lang = t.lang;
  document.documentElement.dir = t.dir;
  const skip = document.getElementById("skip-link");
  if (skip) skip.textContent = t.skipToContent;
}

function getNormalizedPath(pathname) {
  return pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
}

function getTitleForRoute(path, t) {
  const brand = t.brandName;
  switch (path) {
    case "/":
      return t.lang === "ar"
        ? `${brand} — ألماس طبيعي ومختبري وأشكال مخصصة | دبي`
        : `${brand} — Natural, Lab-Grown & Custom-Shaped Diamonds | Dubai`;
    case "/natural-diamonds":
      return `${t.nav.natural} — ${brand}`;
    case "/lab-grown-diamonds":
      return `${t.nav.labGrown} — ${brand}`;
    case "/find-a-diamond":
      return `${t.nav.findDiamond} — ${brand}`;
    case "/custom-shape-diamonds":
      return `${t.nav.customShapes} — ${brand}`;
    case "/custom-jewellery":
      return `${t.nav.customJewellery} — ${brand}`;
    case "/about":
      return `${t.nav.about} — ${brand}`;
    case "/contact":
      return `${t.nav.contact} — ${brand}`;
    case "/faq":
      return `${t.nav.faq} — ${brand}`;
    case "/privacy-policy":
      return `${t.nav.privacy} — ${brand}`;
    case "/terms":
      return `${t.nav.terms} — ${brand}`;
    default:
      return brand;
  }
}

function closeMobileDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-drawer-backdrop");
  const toggle = document.getElementById("mobile-menu-open");
  if (!drawer || !backdrop) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("is-open");
  setTimeout(() => {
    if (!backdrop.classList.contains("is-open")) backdrop.hidden = true;
  }, 280);
  toggle?.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

function openMobileDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-drawer-backdrop");
  const toggle = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");
  if (!drawer || !backdrop) return;
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    backdrop.classList.add("is-open");
    drawer.classList.add("is-open");
  });
  drawer.setAttribute("aria-hidden", "false");
  toggle?.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function bindShellInteractions() {
  // Language switcher buttons
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang === "ar" ? "ar" : "en";
      if (nextLang === currentLang) return;
      currentLang = nextLang;
      try {
        sessionStorage.setItem(LANG_STORAGE_KEY, currentLang);
      } catch {
        // Ignore
      }
      renderRoute(window.location.pathname, window.location.search, false);
    });
  });

  // Desktop Custom Designs dropdown
  const dropdown = document.getElementById("custom-designs-dropdown");
  const trigger = document.getElementById("custom-designs-trigger");
  if (dropdown && trigger) {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
    });
    dropdown.addEventListener("mouseenter", () => {
      dropdown.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    });
    dropdown.addEventListener("mouseleave", () => {
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    });
  }

  // Mobile drawer
  document.getElementById("mobile-menu-open")?.addEventListener("click", openMobileDrawer);
  document.getElementById("mobile-menu-close")?.addEventListener("click", closeMobileDrawer);
  document.getElementById("mobile-drawer-backdrop")?.addEventListener("click", closeMobileDrawer);
}

function bindFaqAccordion() {
  const container = document.getElementById("faq-accordion");
  if (!container) return;
  container.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const isOpen = item?.classList.toggle("is-open") ?? false;
      btn.setAttribute("aria-expanded", String(isOpen));
      if (panel) panel.hidden = !isOpen;
    });
  });
}

function getDescriptionForRoute(path, t) {
  switch (path) {
    case "/natural-diamonds":
      return t.naturalPage.lead;
    case "/lab-grown-diamonds":
      return t.labGrownPage.lead;
    case "/find-a-diamond":
      return t.finder.lead;
    case "/custom-shape-diamonds":
      return t.customShapePage.lead;
    case "/custom-jewellery":
      return t.customJewelleryPage.lead;
    case "/about":
      return t.aboutPage.lead;
    case "/contact":
      return t.contactPage.lead;
    case "/faq":
      return t.faqPage.lead;
    case "/privacy-policy":
      return t.privacyPage.lead;
    case "/terms":
      return t.termsPage.lead;
    default:
      return t.home.heroLead;
  }
}

function updateSeoMeta(path, t) {
  const title = getTitleForRoute(path, t);
  const desc = getDescriptionForRoute(path, t);
  const canonicalUrl = `${window.location.origin}${path}`;

  document.title = title;

  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  setMeta('meta[name="description"]', "content", desc);
  setMeta('link[rel="canonical"]', "href", canonicalUrl);
  setMeta('meta[property="og:title"]', "content", title);
  setMeta('meta[property="og:description"]', "content", desc);
  setMeta('meta[property="og:url"]', "content", canonicalUrl);
  setMeta('meta[name="twitter:title"]', "content", title);
  setMeta('meta[name="twitter:description"]', "content", desc);
}

function renderRoute(pathname, search = "", resetScroll = true, freshQuery = false) {
  const t = getDict();
  const path = getNormalizedPath(pathname);
  const queryParams = new URLSearchParams(search);

  applyDocumentDirection(t);
  updateSeoMeta(path, t);

  const headerRoot = document.getElementById("site-header-root");
  const mainRoot = document.getElementById("main-content");
  const footerRoot = document.getElementById("site-footer-root");
  const waRoot = document.getElementById("floating-whatsapp-root");

  if (headerRoot) headerRoot.innerHTML = renderHeader(t, path);
  if (footerRoot) footerRoot.innerHTML = renderFooter(t);
  if (waRoot) waRoot.innerHTML = renderFloatingWhatsApp(t);

  if (mainRoot) {
    let html = "";
    switch (path) {
      case "/":
        html = renderHomeView(t);
        break;
      case "/natural-diamonds":
        html = renderNaturalDiamondsView(t);
        break;
      case "/lab-grown-diamonds":
        html = renderLabGrownDiamondsView(t);
        break;
      case "/find-a-diamond":
        html = renderFindDiamondPageShell(t);
        break;
      case "/custom-shape-diamonds":
        html = renderCustomShapePageShell(t);
        break;
      case "/custom-jewellery":
        html = renderCustomJewelleryPageShell(t);
        break;
      case "/about":
        html = renderAboutView(t);
        break;
      case "/contact":
        html = renderContactPageShell(t);
        break;
      case "/faq":
        html = renderFaqView(t);
        break;
      case "/privacy-policy":
        html = renderLegalView(t, t.privacyPage);
        break;
      case "/terms":
        html = renderLegalView(t, t.termsPage);
        break;
      default:
        html = renderNotFoundView(t);
        break;
    }

    mainRoot.innerHTML = `<div class="page-enter">${html}</div>`;

    // Mount interactive modules
    const finderEl = document.getElementById("find-diamond-root");
    if (finderEl) {
      const hasPreset = queryParams.has("type") || queryParams.has("shape");
      mountFindDiamondWizard(finderEl, t, queryParams, freshQuery && hasPreset);
    }

    const customShapeEl = document.getElementById("custom-shape-root");
    if (customShapeEl) mountCustomShapeForm(customShapeEl, t);

    const customJewelEl = document.getElementById("custom-jewellery-root");
    if (customJewelEl) mountCustomJewelleryForm(customJewelEl, t);

    const contactEl = document.getElementById("contact-form-root");
    if (contactEl) mountContactForm(contactEl, t);

    bindFaqAccordion();
  }

  bindShellInteractions();

  if (resetScroll) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

export function navigateTo(href) {
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  closeMobileDrawer();
  window.history.pushState({}, "", url.pathname + url.search);
  renderRoute(url.pathname, url.search, true, true);
  const main = document.getElementById("main-content");
  main?.focus({ preventScroll: true });
}

// Global delegated navigation for `[data-nav]` links
document.addEventListener("click", (e) => {
  const anchor = e.target.closest("a[data-nav]");
  if (anchor && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    const href = anchor.getAttribute("href");
    if (href && href.startsWith("/")) {
      e.preventDefault();
      navigateTo(href);
    }
    return;
  }

  // Close open dropdown on outside click
  const dropdown = document.getElementById("custom-designs-dropdown");
  const trigger = document.getElementById("custom-designs-trigger");
  if (dropdown?.classList.contains("is-open") && !e.target.closest("#custom-designs-dropdown")) {
    dropdown.classList.remove("is-open");
    trigger?.setAttribute("aria-expanded", "false");
  }
});

// Close drawer/dropdown on Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMobileDrawer();
    const dropdown = document.getElementById("custom-designs-dropdown");
    const trigger = document.getElementById("custom-designs-trigger");
    if (dropdown?.classList.contains("is-open")) {
      dropdown.classList.remove("is-open");
      trigger?.setAttribute("aria-expanded", "false");
      trigger?.focus();
    }
  }
});

// Back/forward browser buttons
window.addEventListener("popstate", () => {
  renderRoute(window.location.pathname, window.location.search, true, false);
});

// Initial mount
renderRoute(window.location.pathname, window.location.search, false, true);

// Hydrate live runtime config (e.g., Netlify Edge Functions env vars) without blocking first paint
refreshClientConfig().then((changed) => {
  if (changed) {
    renderRoute(window.location.pathname, window.location.search, false, false);
  }
});
