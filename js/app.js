// ==========================================================================
// Flavor Land Food Solutions — Pure Vanilla JavaScript Application
// ==========================================================================

import {
  COMPANY_INFO,
  COMPLIANCE_STANDARDS,
  CUISINES,
  GALLERY_ITEMS,
  HERO_SLIDES,
  HOSPITALITY_QUOTES,
  IMAGES,
  INITIAL_ENQUIRIES,
  INITIAL_MENU_ITEMS,
  INITIAL_SERVICES,
  MEAL_CATEGORIES,
  STRENGTHS,
  TEAM_MEMBERS,
} from './data.js';

const STORAGE_KEYS = {
  menu: 'flavorland_menu_v1',
  services: 'flavorland_services_v2',
  enquiries: 'flavorland_enquiries_v1',
};

// Safe HTML escaping to prevent raw HTML injection
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function saveStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// Inline SVG Icons (no external icon library needed)
const ICONS = {
  arrowRight:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  arrowLeft:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  arrowUpRight:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
  check:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  plus:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  close:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  search:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  phone:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  whatsapp:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  pin:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
  clock:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  send:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>',
  checkCircle:
    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  quote:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/></svg>',
  edit:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>',
  trash:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  reset:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
  chevLeft:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  chevRight:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
};

const BRAND_EMBLEM_SVG = `
  <svg viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" class="brand-emblem" aria-hidden="true">
    <path d="M11 39.5C7 41.2 5 43.3 5 45.5C5 49.8 17.1 53 32 53C46.9 53 59 49.8 59 45.5C59 43.3 57 41.2 53 39.5" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M21 46.2C24.5 47.1 28.2 47.6 32 47.6C35.8 47.6 39.5 47.1 43 46.2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M16.5 9.5C13.2 12.6 13.8 18.8 18.2 22.8C20.5 24.9 23.4 25.8 25.7 25.4L44.2 43.4C45.3 44.5 47.1 44.5 48.2 43.4C49.3 42.3 49.3 40.5 48.2 39.4L29.6 21.5C30 19.2 29.1 16.3 27 14C23.1 9.6 19.3 6.9 16.5 9.5Z" fill="currentColor"/>
    <path d="M44.5 7.5L38.3 13.7C36.6 15.4 36.1 17.9 36.9 20L16 39.5C14.9 40.6 14.9 42.4 16 43.5C17.1 44.6 18.9 44.6 20 43.5L40.5 23.6C42.6 24.4 45.1 23.9 46.8 22.2L53 16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M47.4 10.4L41.8 16M50.2 13.2L44.6 18.8" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
  </svg>
`;

// Application State
const state = {
  view: 'home', // 'home' | 'services' | 'menu' | 'gallery' | 'about' | 'admin'
  heroIndex: 0,
  heroTimer: null,
  mobileOpen: false,

  menuItems: loadStore(STORAGE_KEYS.menu, INITIAL_MENU_ITEMS),
  services: loadStore(STORAGE_KEYS.services, INITIAL_SERVICES),
  enquiries: loadStore(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES),

  shortlist: [],
  prefilledService: INITIAL_SERVICES[0].title,

  // Menu page filters
  menuCategory: 'All',
  menuCuisine: 'All',
  menuDietary: 'All',
  menuSearch: '',

  // Gallery page state
  galleryCategory: 'All',
  lightboxIndex: null,

  // Contact form state
  contactSubmitted: null,
  quoteIndex: 0,
  contactError: '',

  // Admin state
  adminTab: 'enquiries', // 'enquiries' | 'menu' | 'services'
  adminStatusFilter: 'All',
  adminMenuSearch: '',
  adminConfirmReset: false,
  adminMenuFormOpen: false,
  adminEditingMenuId: null,
  adminServiceFormOpen: false,
  adminEditingServiceId: null,
};

function persistAll() {
  saveStore(STORAGE_KEYS.menu, state.menuItems);
  saveStore(STORAGE_KEYS.services, state.services);
  saveStore(STORAGE_KEYS.enquiries, state.enquiries);
}

function buildWhatsappLink(data = {}) {
  const lines = [
    'Hello Flavor Land Food Solutions,',
    `Name: ${data.name || 'Prospective Client'}`,
    data.phone ? `Phone: ${data.phone}` : null,
    `Service: ${data.serviceType || state.prefilledService}`,
    data.eventDate ? `Event / Start Date: ${data.eventDate}` : null,
    data.guestCount ? `Estimated Guests: ${data.guestCount}` : null,
    data.selectedDishes && data.selectedDishes.length > 0
      ? `Selected Dishes: ${data.selectedDishes.join(', ')}`
      : null,
    data.message ? `Notes: ${data.message}` : null,
  ].filter(Boolean);

  return `https://wa.me/${COMPANY_INFO.primaryWhatsappDigits}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}

// ==========================================================================
// Navigation & Slideshow Helpers
// ==========================================================================

function setView(view, options = {}) {
  if (view === 'menu') {
    state.menuCategory = options.category || 'All';
  }
  state.view = view;
  state.mobileOpen = false;
  state.lightboxIndex = null;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateToContact(serviceTitle) {
  if (serviceTitle) {
    state.prefilledService = serviceTitle;
    state.contactSubmitted = null;
  }
  state.mobileOpen = false;

  if (state.view !== 'home') {
    state.view = 'home';
    renderApp();
    window.setTimeout(() => {
      document
        .getElementById('contact')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return;
  }

  renderContactSection();
  document
    .getElementById('contact')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function startHeroAutoplay() {
  if (state.heroTimer) window.clearInterval(state.heroTimer);
  state.heroTimer = window.setInterval(() => {
    if (state.view !== 'home') return;
    state.heroIndex = (state.heroIndex + 1) % HERO_SLIDES.length;
    updateHeroSlideDOM();
  }, 4500);
}

function updateHeroSlideDOM() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  const numEl = document.getElementById('hero-slide-num');
  const capEl = document.getElementById('hero-slide-caption');

  slides.forEach((el, idx) => {
    el.classList.toggle('active', idx === state.heroIndex);
    el.setAttribute('aria-hidden', idx === state.heroIndex ? 'false' : 'true');
  });
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === state.heroIndex);
    dot.setAttribute('aria-selected', idx === state.heroIndex ? 'true' : 'false');
  });
  if (numEl) {
    numEl.textContent = `0${state.heroIndex + 1}/0${HERO_SLIDES.length}`;
  }
  if (capEl) {
    capEl.textContent = HERO_SLIDES[state.heroIndex].caption;
  }
}

// ==========================================================================
// Rendering Functions
// ==========================================================================

function updateHeaderUI() {
  document.querySelectorAll('[data-nav-view]').forEach((btn) => {
    const view = btn.getAttribute('data-nav-view');
    btn.classList.toggle('active', view === state.view);
  });

  const drawer = document.getElementById('mobile-drawer');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  if (drawer) {
    drawer.classList.toggle('hidden', !state.mobileOpen);
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', state.mobileOpen ? 'true' : 'false');
    toggleBtn.innerHTML = state.mobileOpen
      ? ICONS.close
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';
  }
}

function renderHeroHTML() {
  const activeSlide = HERO_SLIDES[state.heroIndex];
  const waHref = `https://wa.me/${COMPANY_INFO.primaryWhatsappDigits}?text=${encodeURIComponent(
    'Hello Flavor Land Food Solutions, I would like to enquire about catering services.'
  )}`;

  return `
    <section id="home" class="bg-white">
      <div class="hero-banner">
        ${HERO_SLIDES.map(
          (slide, idx) => `
            <div class="hero-slide ${idx === state.heroIndex ? 'active' : ''}" aria-hidden="${
              idx === state.heroIndex ? 'false' : 'true'
            }">
              <img src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.alt)}" referrerpolicy="no-referrer" />
            </div>
          `
        ).join('')}
        <div class="hero-scrim" aria-hidden="true"></div>

        <div class="hero-content">
          <div class="container">
            <div class="hero-copy">
              <p class="hero-kicker">Flavor Land Food Solutions · Taste the Joy</p>
              <h1 class="hero-title">Hygienic Catering Crafted for Corporates, Campuses &amp; Celebrations</h1>
              <p class="hero-desc">
                From daily corporate cafeterias and industrial canteens to grand weddings, college campuses,
                and outdoor feasts—we deliver authentic South Indian, North Indian, and Chinese cuisine
                from our Electronic City Phase 2 central kitchen.
              </p>

              <div class="hero-actions">
                <button type="button" class="btn btn-primary btn-lg" data-action="go-contact">
                  <span>Request Catering Quote</span>
                  ${ICONS.arrowRight}
                </button>
                <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost-dark btn-lg">
                  ${ICONS.whatsapp}
                  <span>WhatsApp Enquiry</span>
                </a>
                <button type="button" class="hero-text-link" data-action="open-menu">
                  Browse Full Menu
                </button>
              </div>
            </div>

            <div class="hero-controls-bar">
              <div class="hero-slide-caption">
                <span id="hero-slide-num" class="mono hero-slide-num">0${state.heroIndex + 1}/0${HERO_SLIDES.length}</span>
                <span id="hero-slide-caption">${escapeHtml(activeSlide.caption)}</span>
              </div>

              <div class="hero-controls">
                <div class="hero-dots" role="tablist" aria-label="Hero showcase slides">
                  ${HERO_SLIDES.map(
                    (slide, idx) => `
                      <button
                        type="button"
                        role="tab"
                        aria-selected="${idx === state.heroIndex ? 'true' : 'false'}"
                        aria-label="Slide ${idx + 1}: ${escapeHtml(slide.caption)}"
                        class="hero-dot ${idx === state.heroIndex ? 'active' : ''}"
                        data-hero-dot="${idx}"
                      ></button>
                    `
                  ).join('')}
                </div>
                <button type="button" class="hero-arrow" data-hero-nav="prev" aria-label="Previous banner photo">
                  ${ICONS.chevLeft}
                </button>
                <button type="button" class="hero-arrow" data-hero-nav="next" aria-label="Next banner photo">
                  ${ICONS.chevRight}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="proof-strip">
        <div class="container">
          <div class="proof-grid">
            <div>
              <div class="proof-value tabular-nums">50 – 5,000+</div>
              <div class="proof-label">Daily &amp; Event Guest Capacity</div>
            </div>
            <div>
              <div class="proof-value">4 Cuisines</div>
              <div class="proof-label">South Indian, North Indian, Indian &amp; Chinese</div>
            </div>
            <div>
              <div class="proof-value">Veg &amp; Non-Veg</div>
              <div class="proof-label">Dedicated Hygienic Preparation Zones</div>
            </div>
            <div>
              <div class="proof-value">5-S Standards</div>
              <div class="proof-label">Electronic City Phase 2, Bengaluru</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderServicesPreviewHTML() {
  const activeServices = state.services.filter((s) => s.active);
  return `
    <section id="services" class="section bg-white border-bottom">
      <div class="container">
        <div class="section-head-sm">
          <div class="section-head-text">
            <p class="kicker">Our Services &amp; Industries We Serve</p>
            <h2 class="section-title">Catering Built for Every Industry &amp; Celebration</h2>
          </div>
          <button type="button" class="btn btn-primary" data-action="open-services">
            <span>Explore More</span>
            ${ICONS.arrowRight}
          </button>
        </div>

        <div class="services-grid">
          ${activeServices
            .map(
              (srv) => `
                <button type="button" class="service-card" data-action="open-services">
                  <div class="card-media">
                    <img src="${escapeHtml(srv.image || IMAGES.heroBuffet)}" alt="${escapeHtml(srv.title)}" referrerpolicy="no-referrer" />
                  </div>
                  <div class="service-preview-body">
                    <div class="meta-line">
                      <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                      <span aria-hidden="true">·</span>
                      <span class="truncate">${escapeHtml(srv.shortTag)}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(srv.title)}</h3>
                  </div>
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderMenuPreviewHTML() {
  const cats = ['All', ...MEAL_CATEGORIES];
  return `
    <section id="menu" class="section-compact bg-surface border-bottom">
      <div class="container">
        <div class="section-head">
          <div class="section-head-text">
            <p class="kicker">Food Menu</p>
            <h2 class="section-title">Multi-Cuisine Menus Across Every Meal &amp; Celebration</h2>
          </div>
          <p class="section-subtitle">
            Explore our Vegetarian and Non-Vegetarian repertoire spanning South Indian, North Indian,
            classic Indian, and Indo-Chinese dishes. Select a meal category to view all dishes and build
            your catering quote.
          </p>
        </div>

        <div class="menu-preview-bar">
          <div class="segmented-group on-surface" aria-label="Browse menu by meal category">
            ${cats
              .map(
                (cat) => `
                  <button type="button" class="seg-btn" data-open-menu-cat="${escapeHtml(cat)}">
                    ${cat === 'All' ? 'All Meals' : escapeHtml(cat)}
                  </button>
                `
              )
              .join('')}
          </div>

          <button type="button" class="btn btn-primary" data-action="open-menu">
            <span>Explore More</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    </section>
  `;
}

function renderGalleryPreviewHTML() {
  const photos = GALLERY_ITEMS.slice(0, 6);
  return `
    <section id="gallery" class="section bg-white">
      <div class="container">
        <div class="section-head-sm">
          <div class="section-head-text">
            <p class="kicker">Gallery &amp; Event Proof</p>
            <h2 class="section-title">Moments From Our Events, Buffets &amp; Kitchens</h2>
          </div>
          <button type="button" class="btn btn-primary" data-action="open-gallery">
            <span>Explore More</span>
            ${ICONS.arrowRight}
          </button>
        </div>

        <div class="gallery-photo-grid">
          ${photos
            .map(
              (item) => `
                <button type="button" class="gallery-photo-btn" data-action="open-gallery" aria-label="View ${escapeHtml(item.title)} in full gallery">
                  <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" referrerpolicy="no-referrer" />
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderAboutPreviewHTML() {
  return `
    <section id="about" class="section bg-surface border-top">
      <div class="container">
        <div class="split-grid">
          <div style="display:flex;flex-direction:column;justify-content:center;">
            <p class="kicker">About Us</p>
            <h2 class="section-title">Operational Strengths &amp; Site Standards</h2>
            <p style="margin-top:12px;font-size:15px;color:var(--text-600);line-height:1.6;">
              Headquartered in Electronic City Phase 2, Bengaluru,
              <strong style="color:var(--text-900);">Flavor Land Food Solutions</strong> delivers
              hygienic, flavor-rich catering backed by disciplined central kitchen workflows.
            </p>

            <div class="strengths-2col">
              ${STRENGTHS.map(
                (item) => `
                  <div>
                    <div class="mono" style="font-size:12px;color:var(--brand-700);font-weight:500;">${item.index}.</div>
                    <h3 style="margin-top:4px;font-size:16px;font-weight:600;color:var(--text-900);">${escapeHtml(item.title)}</h3>
                    <p style="margin-top:4px;font-size:13px;color:var(--text-600);line-height:1.55;">${escapeHtml(item.detail)}</p>
                  </div>
                `
              ).join('')}
            </div>

            <div style="margin-top:26px;">
              <button type="button" class="btn btn-primary" data-action="open-about">
                <span>Explore More</span>
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>

          <div>
            <div class="split-image">
              <img src="${escapeHtml(IMAGES.hygieneKitchen)}" alt="Flavor Land Food Solutions spotless commercial kitchen" referrerpolicy="no-referrer" />
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderContactInnerHTML() {
  const activeServices = state.services.filter((s) => s.active);
  const waHref = buildWhatsappLink({
    serviceType: state.prefilledService,
    selectedDishes: state.shortlist,
  });

  const rightPanelHTML = state.contactSubmitted
    ? `
      <div class="thankyou-card" role="status">
        <div class="thankyou-badge">${ICONS.checkCircle}</div>
        <p class="mono" style="margin-top:16px;font-size:12px;font-weight:500;color:var(--brand-700);">
          Enquiry Reference · ${escapeHtml(state.contactSubmitted.id)}
        </p>
        <h3 style="margin-top:6px;font-size:28px;font-weight:700;color:var(--text-900);">
          Thank You, ${escapeHtml(state.contactSubmitted.name)}!
        </h3>
        <p style="margin:10px auto 0;max-width:480px;font-size:14px;color:var(--text-600);line-height:1.6;">
          We have received your catering enquiry for
          <strong style="color:var(--text-900);">${escapeHtml(state.contactSubmitted.serviceType)}</strong>.
          Our team will reach out shortly on
          <span class="mono" style="color:var(--text-900);">${escapeHtml(state.contactSubmitted.phone)}</span>.
        </p>

        <div class="quote-box">
          <div style="color:var(--brand-600);display:flex;justify-content:center;">${ICONS.quote}</div>
          <blockquote class="quote-text">
            &ldquo;${escapeHtml(HOSPITALITY_QUOTES[state.quoteIndex])}&rdquo;
          </blockquote>
          <div style="margin-top:8px;font-size:12px;font-weight:600;color:var(--brand-700);">
            Flavor Land Food Solutions · Taste the Joy
          </div>
        </div>

        <div class="tabular-nums" style="margin-top:18px;font-size:12px;color:var(--text-500);display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
          <span>Date: ${escapeHtml(state.contactSubmitted.eventDate)}</span>
          <span aria-hidden="true">·</span>
          <span>Guests: ${escapeHtml(state.contactSubmitted.guestCount)}</span>
          ${
            state.contactSubmitted.selectedDishes.length > 0
              ? `<span aria-hidden="true">·</span><span>${state.contactSubmitted.selectedDishes.length} shortlisted dishes</span>`
              : ''
          }
        </div>

        <div style="margin-top:26px;display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
          <a href="${buildWhatsappLink(state.contactSubmitted)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            ${ICONS.whatsapp}
            <span>Share Details on WhatsApp</span>
          </a>
          <button type="button" class="btn btn-outline" data-action="reset-contact-form">
            Submit Another Enquiry
          </button>
        </div>
      </div>
    `
    : `
      <div class="contact-form-card">
        <div style="padding-bottom:14px;border-bottom:1px solid #f0f0f0;">
          <h3 style="font-size:20px;font-weight:700;color:var(--text-900);">Request Your Custom Catering Quote</h3>
          <p style="margin-top:4px;font-size:13px;color:var(--text-600);">
            Fill in your details below for a prompt callback and tailored menu proposal.
          </p>
        </div>

        ${state.contactError ? `<div class="alert-error" role="alert">${escapeHtml(state.contactError)}</div>` : ''}

        <form id="contact-enquiry-form" class="form-stack" style="margin-top:20px;" novalidate>
          <div class="form-grid-2">
            <div>
              <label for="enq-name" class="field-label">Your Name *</label>
              <input id="enq-name" name="name" type="text" required class="field-input" placeholder="Enter your full name" />
            </div>
            <div>
              <label for="enq-phone" class="field-label">Mobile Number *</label>
              <input id="enq-phone" name="phone" type="tel" required class="field-input" placeholder="+91 98XXX XXXXX" />
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label for="enq-email" class="field-label">Email Address</label>
              <input id="enq-email" name="email" type="email" class="field-input" placeholder="name@company.com" />
            </div>
            <div>
              <label for="enq-service" class="field-label">Catering Service *</label>
              <select id="enq-service" name="serviceType" class="field-input">
                ${activeServices
                  .map(
                    (srv) =>
                      `<option value="${escapeHtml(srv.title)}" ${
                        srv.title === state.prefilledService ? 'selected' : ''
                      }>${escapeHtml(srv.title)}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label for="enq-date" class="field-label">Event / Contract Start Date</label>
              <input id="enq-date" name="eventDate" type="date" class="field-input" />
            </div>
            <div>
              <label for="enq-guests" class="field-label">Estimated Guest / Head Count</label>
              <input id="enq-guests" name="guestCount" type="text" class="field-input" placeholder="e.g., 300 guests or 500 daily meals" />
            </div>
          </div>

          ${
            state.shortlist.length > 0
              ? `
                <div class="shortlist-box">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;color:var(--text-900);">
                    <span>Shortlisted Dishes (${state.shortlist.length})</span>
                    <button type="button" data-action="clear-shortlist" style="background:none;border:none;color:var(--text-500);font-size:12px;">Clear all</button>
                  </div>
                  <div class="shortlist-chips">
                    ${state.shortlist
                      .map(
                        (dish) => `
                          <button type="button" class="shortlist-chip" data-toggle-dish="${escapeHtml(dish)}" title="Remove dish">
                            <span>${escapeHtml(dish)}</span>
                            ${ICONS.close}
                          </button>
                        `
                      )
                      .join('')}
                  </div>
                </div>
              `
              : ''
          }

          <div>
            <label for="enq-message" class="field-label">Menu Preferences &amp; Event Notes</label>
            <textarea id="enq-message" name="message" rows="4" class="field-input" placeholder="Share Veg / Non-Veg preferences, meal timings (Breakfast, Lunch, Dinner, Snacks), venue area, or live counters..."></textarea>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:4px;">
            <button type="submit" class="btn btn-primary btn-lg">
              ${ICONS.send}
              <span>Submit Enquiry</span>
            </button>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-lg">
              ${ICONS.whatsapp}
              <span>Send via WhatsApp</span>
            </a>
          </div>
        </form>
      </div>
    `;

  return `
    <div class="container">
      <div class="section-head">
        <div class="section-head-text">
          <p class="kicker">Contact Us</p>
          <h2 class="section-title">Let&apos;s Plan Your Next Meal Contract or Celebration</h2>
        </div>
        <p class="section-subtitle">
          Speak directly with our leadership team or share your event details for a tailored
          Veg &amp; Non-Veg catering quotation.
        </p>
      </div>

      <div class="contact-grid">
        <div class="contact-dark-card">
          <div style="position:relative;z-index:1;">
            <div class="brand-full">
              ${BRAND_EMBLEM_SVG}
              <div>
                <div class="brand-full-title">FLAVORLAND</div>
                <div class="brand-full-tag">TASTE THE JOY</div>
              </div>
            </div>

            <p style="margin-top:16px;font-size:14px;color:var(--text-300);line-height:1.6;">
              From 50-guest family celebrations to 5,000-meal daily corporate campuses—our team responds
              promptly with custom menus and transparent pricing.
            </p>

            <div class="contact-info-list">
              <div class="contact-info-row">
                <div class="contact-icon-box">${ICONS.pin}</div>
                <div>
                  <div style="font-size:14px;font-weight:600;color:#ffffff;">Head Office &amp; Central Kitchen</div>
                  <p style="margin-top:3px;font-size:13px;color:var(--text-300);line-height:1.55;">
                    ${escapeHtml(COMPANY_INFO.addressLine1)}<br/>
                    ${escapeHtml(COMPANY_INFO.addressLine2)}
                  </p>
                </div>
              </div>

              <div class="contact-info-row">
                <div class="contact-icon-box">${ICONS.clock}</div>
                <div>
                  <div style="font-size:14px;font-weight:600;color:#ffffff;">Operating Hours</div>
                  <p style="margin-top:3px;font-size:13px;color:var(--text-300);">
                    Daily · 6:00 AM – 10:30 PM · Bengaluru &amp; Electronic City
                  </p>
                </div>
              </div>
            </div>

            <div class="desk-section">
              <div style="font-size:12px;font-weight:600;letter-spacing:0.03em;color:var(--brand-accent-light);">
                Direct Leadership Desk
              </div>
              <div class="desk-list">
                ${TEAM_MEMBERS.map(
                  (member) => `
                    <div class="desk-row">
                      <div>
                        <div style="font-family:var(--font-display);font-size:14px;font-weight:600;color:#ffffff;">
                          ${escapeHtml(member.name)}
                        </div>
                        <div style="font-size:12px;color:var(--text-400);">
                          ${escapeHtml(member.designation)}
                        </div>
                      </div>
                      <div class="desk-actions">
                        <a href="tel:${escapeHtml(member.phone.replace(/[^+\d]/g, ''))}" class="desk-phone mono">
                          <span style="color:var(--brand-accent-light);display:inline-flex;">${ICONS.phone}</span>
                          <span>${escapeHtml(member.phone)}</span>
                        </a>
                        <a
                          href="https://wa.me/${escapeHtml(member.whatsappDigits)}?text=${encodeURIComponent(
                            `Hello ${member.name}, I would like to enquire about catering services from Flavor Land Food Solutions.`
                          )}"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="WhatsApp ${escapeHtml(member.name)}"
                          class="desk-wa"
                        >
                          ${ICONS.whatsapp}
                        </a>
                      </div>
                    </div>
                  `
                ).join('')}
              </div>
            </div>
          </div>

          <div style="position:relative;z-index:1;margin-top:24px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.12);">
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-lg" style="width:100%;">
              ${ICONS.whatsapp}
              <span>Instant WhatsApp Enquiry</span>
            </a>
          </div>
        </div>

        <div class="contact-form-shell">
          ${rightPanelHTML}
        </div>
      </div>
    </div>
  `;
}

function renderContactSection() {
  const el = document.getElementById('contact');
  if (el) {
    el.innerHTML = renderContactInnerHTML();
  }
}

// ==========================================================================
// Dedicated Full Pages (Services, Food Menu, Gallery, About Us, Admin)
// ==========================================================================

function renderFullServicesPageHTML() {
  const activeServices = state.services.filter((s) => s.active);
  return `
    <div class="subpage-wrap bg-surface">
      <div class="container">
        <button type="button" class="btn-link-back" data-action="go-home">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </button>

        <div class="section-head">
          <div class="section-head-text">
            <p class="kicker">Our Services &amp; Industries We Serve</p>
            <h1 class="section-title">Comprehensive Catering Across Workplaces, Campuses &amp; Events</h1>
          </div>
          <p class="section-subtitle">
            Full-service hospitality covering IT parks, manufacturing units, weddings, social gatherings,
            birthdays, schools and colleges, outdoor venues, and turnkey cafeteria operations.
          </p>
        </div>

        <div class="services-grid">
          ${activeServices
            .map(
              (srv) => `
                <article class="service-card">
                  <div class="card-media">
                    <img src="${escapeHtml(srv.image || IMAGES.heroBuffet)}" alt="${escapeHtml(srv.title)}" referrerpolicy="no-referrer" />
                  </div>
                  <div class="service-full-body">
                    <div>
                      <div class="meta-line">
                        <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                        <span aria-hidden="true">·</span>
                        <span class="truncate">${escapeHtml(srv.shortTag)}</span>
                      </div>
                      <h2 class="service-title">${escapeHtml(srv.title)}</h2>
                      <p class="service-desc">${escapeHtml(srv.description)}</p>
                      <ul class="check-list">
                        ${(srv.highlights || [])
                          .map(
                            (pt) => `
                              <li>
                                <span class="check-icon">${ICONS.check}</span>
                                <span>${escapeHtml(pt)}</span>
                              </li>
                            `
                          )
                          .join('')}
                      </ul>
                    </div>

                    <div class="card-footer-row">
                      <span class="capacity-text tabular-nums truncate">${escapeHtml(srv.capacity)}</span>
                      <button type="button" class="link-action" data-enquire-service="${escapeHtml(srv.title)}">
                        <span>Enquire</span>
                        ${ICONS.arrowUpRight}
                      </button>
                    </div>
                  </div>
                </article>
              `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderFullMenuPageHTML() {
  const available = state.menuItems.filter((item) => item.available);
  const q = state.menuSearch.trim().toLowerCase();

  const filtered = available.filter((item) => {
    if (state.menuCategory !== 'All' && item.category !== state.menuCategory) return false;
    if (state.menuCuisine !== 'All' && item.cuisine !== state.menuCuisine) return false;
    if (state.menuDietary !== 'All' && item.dietary !== state.menuDietary) return false;
    if (
      q &&
      !item.name.toLowerCase().includes(q) &&
      !item.description.toLowerCase().includes(q) &&
      !item.cuisine.toLowerCase().includes(q) &&
      !item.category.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const hasFilters =
    state.menuCategory !== 'All' ||
    state.menuCuisine !== 'All' ||
    state.menuDietary !== 'All' ||
    q.length > 0;

  return `
    <div class="subpage-wrap bg-white">
      <div class="container">
        <button type="button" class="btn-link-back" data-action="go-home">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </button>

        <div class="section-head">
          <div class="section-head-text">
            <p class="kicker">Food Menu</p>
            <h1 class="section-title">Multi-Cuisine Menus Across Every Meal &amp; Celebration</h1>
          </div>
          <p class="section-subtitle">
            Explore our Vegetarian and Non-Vegetarian repertoire spanning South Indian, North Indian,
            classic Indian, and Indo-Chinese dishes. Select dishes below to include in your catering quote.
          </p>
        </div>

        <div class="menu-controls">
          <div class="segmented-group" role="tablist" aria-label="Filter menu by meal category">
            ${['All', ...MEAL_CATEGORIES]
              .map(
                (cat) => `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${state.menuCategory === cat ? 'true' : 'false'}"
                    class="seg-btn ${state.menuCategory === cat ? 'active' : ''}"
                    data-menu-cat="${escapeHtml(cat)}"
                  >
                    ${cat === 'All' ? 'All Meals' : escapeHtml(cat)}
                  </button>
                `
              )
              .join('')}
          </div>

          <div class="menu-filter-row">
            <div class="menu-filter-left">
              <div class="segmented-group" aria-label="Filter by cuisine">
                ${['All', ...CUISINES]
                  .map(
                    (c) => `
                      <button
                        type="button"
                        class="seg-btn ${state.menuCuisine === c ? 'active-brand' : ''}"
                        data-menu-cuisine="${escapeHtml(c)}"
                      >
                        ${c === 'All' ? 'All Cuisines' : escapeHtml(c)}
                      </button>
                    `
                  )
                  .join('')}
              </div>

              <div class="segmented-group" aria-label="Filter by dietary preference">
                ${['All', 'Veg', 'Non-Veg']
                  .map(
                    (d) => `
                      <button
                        type="button"
                        class="seg-btn ${state.menuDietary === d ? 'active-dark' : ''}"
                        data-menu-diet="${escapeHtml(d)}"
                      >
                        ${d === 'All' ? 'Veg & Non-Veg' : escapeHtml(d)}
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>

            <div class="search-box">
              <span class="search-icon">${ICONS.search}</span>
              <input
                id="menu-search-input"
                type="text"
                value="${escapeHtml(state.menuSearch)}"
                placeholder="Search biryani, dosa, paneer..."
                aria-label="Search menu dishes"
                class="search-input"
              />
              ${
                state.menuSearch
                  ? `<button type="button" class="search-clear" data-action="clear-menu-search" aria-label="Clear search">${ICONS.close}</button>`
                  : ''
              }
            </div>
          </div>

          <div class="menu-count-bar tabular-nums">
            <div>
              Showing <strong style="color:var(--text-900);">${filtered.length}</strong> of ${available.length} catering dishes
            </div>
            ${
              hasFilters
                ? `<button type="button" data-action="reset-menu-filters" style="background:none;border:none;color:var(--brand-700);font-weight:600;text-decoration:underline;text-underline-offset:3px;">Reset Filters</button>`
                : ''
            }
          </div>
        </div>

        ${
          state.shortlist.length > 0
            ? `
              <div class="shortlist-banner">
                <div style="min-width:0;">
                  <div class="tabular-nums" style="font-size:14px;font-weight:600;color:var(--text-900);">
                    ${state.shortlist.length} ${state.shortlist.length === 1 ? 'dish' : 'dishes'} shortlisted for your enquiry
                  </div>
                  <p class="truncate" style="margin-top:4px;font-size:12px;color:var(--text-600);">
                    ${escapeHtml(state.shortlist.join(' · '))}
                  </p>
                </div>
                <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
                  <button type="button" data-action="clear-shortlist" style="background:none;border:none;font-size:12px;font-weight:500;color:var(--text-600);">Clear</button>
                  <button type="button" class="btn btn-primary" data-action="go-contact">Request Quote for Selected</button>
                </div>
              </div>
            `
            : ''
        }

        ${
          filtered.length === 0
            ? `
              <div style="margin-top:32px;padding:48px 24px;text-align:center;border:1px solid var(--border-200);border-radius:var(--radius-lg);background:var(--surface-50);">
                <h2 style="font-size:18px;font-weight:600;color:var(--text-900);">No dishes match your current filters</h2>
                <p style="margin-top:6px;font-size:14px;color:var(--text-600);">Try clearing a filter or contact us directly—we also prepare custom regional menus on request.</p>
                <button type="button" class="btn btn-primary" style="margin-top:18px;" data-action="reset-menu-filters">Show All Dishes</button>
              </div>
            `
            : `
              <div class="menu-grid">
                ${filtered
                  .map((item) => {
                    const isAdded = state.shortlist.includes(item.name);
                    const isVeg = item.dietary === 'Veg';
                    return `
                      <article class="dish-card ${isAdded ? 'selected' : ''}">
                        <div>
                          <div class="dish-top">
                            <div class="meta-line">
                              <span style="font-weight:500;color:var(--text-700);">${escapeHtml(item.cuisine)}</span>
                              <span aria-hidden="true">·</span>
                              <span>${escapeHtml(item.category)}</span>
                              ${
                                item.signature
                                  ? `<span aria-hidden="true">·</span><span style="color:var(--brand-700);font-weight:500;">Signature</span>`
                                  : ''
                              }
                            </div>
                            <span class="diet-mark">
                              <span class="diet-box ${isVeg ? '' : 'non-veg'}" aria-hidden="true"><span class="diet-dot"></span></span>
                              <span>${escapeHtml(item.dietary)}</span>
                            </span>
                          </div>
                          <h2 class="dish-name">${escapeHtml(item.name)}</h2>
                          <p class="dish-desc">${escapeHtml(item.description)}</p>
                        </div>

                        <div class="dish-footer">
                          <span style="font-size:12px;color:var(--text-500);">Available for bulk &amp; live counters</span>
                          <button type="button" class="btn-quote-toggle ${isAdded ? 'added' : ''}" data-toggle-dish="${escapeHtml(item.name)}">
                            ${isAdded ? `${ICONS.check}<span>Added</span>` : `${ICONS.plus}<span>Add to Quote</span>`}
                          </button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            `
        }
      </div>
    </div>
  `;
}

function getVisibleGalleryItems() {
  if (state.galleryCategory === 'All') return GALLERY_ITEMS;
  return GALLERY_ITEMS.filter((g) => g.category === state.galleryCategory);
}

function renderFullGalleryPageHTML() {
  const categories = ['All', 'Event Proof', 'Food & Cuisine', 'Kitchen & Hygiene'];
  const items = getVisibleGalleryItems();

  return `
    <div class="subpage-wrap bg-surface">
      <div class="container">
        <button type="button" class="btn-link-back" data-action="go-home">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </button>

        <div class="section-head">
          <div class="section-head-text">
            <p class="kicker">Gallery &amp; Event Proof</p>
            <h1 class="section-title">Proven Events, Live Counters &amp; Culinary Execution</h1>
          </div>
          <div class="segmented-group on-surface" aria-label="Filter gallery">
            ${categories
              .map(
                (cat) => `
                  <button
                    type="button"
                    class="seg-btn ${state.galleryCategory === cat ? 'active-brand' : ''}"
                    data-gallery-cat="${escapeHtml(cat)}"
                  >
                    ${escapeHtml(cat)}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="gallery-full-grid">
          ${items
            .map(
              (item, idx) => `
                <button type="button" class="gallery-card" data-open-lightbox="${idx}">
                  <div class="card-media">
                    <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" referrerpolicy="no-referrer" />
                  </div>
                  <div class="gallery-card-body">
                    <div class="meta-line" style="flex-wrap:wrap;">
                      <span style="font-weight:600;color:var(--brand-700);">${escapeHtml(item.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span class="tabular-nums">${escapeHtml(item.eventMeta)}</span>
                    </div>
                    <h2 class="service-title">${escapeHtml(item.title)}</h2>
                    <p class="service-desc">${escapeHtml(item.caption)}</p>
                  </div>
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderFullAboutPageHTML() {
  return `
    <div class="subpage-wrap bg-white">
      <div class="container">
        <button type="button" class="btn-link-back" data-action="go-home">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </button>

        <div class="split-grid">
          <div style="display:flex;flex-direction:column;justify-content:center;">
            <p class="kicker">About Us</p>
            <h1 class="section-title">Quality-Driven Food Solutions Built on Hygiene and Consistency</h1>
            <p style="margin-top:16px;font-size:15px;color:var(--text-600);line-height:1.65;">
              Headquartered in Electronic City Phase 2, Bengaluru,
              <strong style="color:var(--text-900);">Flavor Land Food Solutions</strong> is a dedicated
              catering and institutional food-service partner serving corporate offices, manufacturing
              industries, educational campuses, weddings, and private celebrations.
            </p>
            <p style="margin-top:12px;font-size:15px;color:var(--text-600);line-height:1.65;">
              Our mission is straightforward: serve freshly prepared, nutritious, and deeply flavorful
              food at every scale—so organizations can focus on their teams and families can enjoy
              their celebrations without worry.
            </p>

            <div class="strengths-2col" style="padding-top:22px;border-top:1px solid var(--border-200);">
              <div>
                <h2 style="font-size:16px;font-weight:600;color:var(--text-900);">Our Mission</h2>
                <p style="margin-top:6px;font-size:14px;color:var(--text-600);line-height:1.6;">
                  Deliver wholesome, authentic Indian and multi-cuisine meals backed by transparent
                  sourcing, strict cleanliness, and warm hospitality.
                </p>
              </div>
              <div>
                <h2 style="font-size:16px;font-weight:600;color:var(--text-900);">Our Philosophy</h2>
                <p style="margin-top:6px;font-size:14px;color:var(--text-600);line-height:1.6;">
                  Client satisfaction and food-safety assurance come first at every touchpoint—from raw
                  produce inspection to the final serving counter.
                </p>
              </div>
            </div>
          </div>

          <div>
            <div class="split-image">
              <img src="${escapeHtml(IMAGES.hygieneKitchen)}" alt="Flavor Land Food Solutions spotless commercial kitchen" referrerpolicy="no-referrer" />
            </div>
          </div>
        </div>

        <div style="margin-top:40px;padding-top:40px;border-top:1px solid var(--border-200);">
          <div class="section-head">
            <h2 class="section-title" style="margin-top:0;">Operational Strengths &amp; Site Standards</h2>
            <p class="section-subtitle">
              Structured kitchen workflows designed for both daily institutional contracts and
              high-profile event catering.
            </p>
          </div>

          <div class="strengths-4col">
            ${STRENGTHS.map(
              (item) => `
                <div>
                  <div class="mono" style="font-size:12px;color:var(--brand-700);font-weight:500;">${item.index}.</div>
                  <h3 style="margin-top:6px;font-size:18px;font-weight:600;color:var(--text-900);">${escapeHtml(item.title)}</h3>
                  <p style="margin-top:8px;font-size:14px;color:var(--text-600);line-height:1.6;">${escapeHtml(item.detail)}</p>
                </div>
              `
            ).join('')}
          </div>
        </div>

        <div class="compliance-box">
          ${COMPLIANCE_STANDARDS.map(
            (std) => `
              <div>
                <div style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--text-900);">
                  ${escapeHtml(std.name)}
                </div>
                <div style="margin-top:4px;font-size:12px;color:var(--text-600);">
                  ${escapeHtml(std.note)}
                </div>
              </div>
            `
          ).join('')}
        </div>

        <div class="about-cta-banner">
          <div>
            <h2 style="font-size:22px;font-weight:700;color:#ffffff;">Schedule a Kitchen Walkthrough or Tasting Session</h2>
            <p style="margin-top:4px;font-size:14px;color:var(--text-300);">
              Visit our Electronic City Phase 2 central kitchen or speak with our leadership team to customize your meal plan.
            </p>
          </div>
          <button type="button" class="btn btn-primary btn-lg" data-action="go-contact">
            <span>Contact Us</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// Admin Dashboard Page
// ==========================================================================

function renderAdminPageHTML() {
  const newCount = state.enquiries.filter((e) => e.status === 'New').length;
  const activeServicesCount = state.services.filter((s) => s.active).length;

  const filteredEnquiries =
    state.adminStatusFilter === 'All'
      ? state.enquiries
      : state.enquiries.filter((e) => e.status === state.adminStatusFilter);

  const mq = state.adminMenuSearch.trim().toLowerCase();
  const filteredMenu = !mq
    ? state.menuItems
    : state.menuItems.filter(
        (m) =>
          m.name.toLowerCase().includes(mq) ||
          m.cuisine.toLowerCase().includes(mq) ||
          m.category.toLowerCase().includes(mq) ||
          m.dietary.toLowerCase().includes(mq)
      );

  const editMenu = state.adminEditingMenuId
    ? state.menuItems.find((m) => m.id === state.adminEditingMenuId)
    : null;
  const editService = state.adminEditingServiceId
    ? state.services.find((s) => s.id === state.adminEditingServiceId)
    : null;

  let tabBodyHTML = '';

  if (state.adminTab === 'enquiries') {
    tabBodyHTML = `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;color:var(--text-900);">Customer &amp; Corporate Enquiries</h2>
          <div class="segmented-group">
            ${['All', 'New', 'Contacted', 'Confirmed']
              .map(
                (st) => `
                  <button type="button" class="seg-btn ${state.adminStatusFilter === st ? 'active' : ''}" data-admin-status="${st}">
                    ${st}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        ${
          filteredEnquiries.length === 0
            ? `<div style="padding:48px;text-align:center;font-size:14px;color:var(--text-500);">No enquiries found for this filter.</div>`
            : filteredEnquiries
                .map((enq) => {
                  const digits = enq.phone.replace(/\D/g, '');
                  const waHref = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(
                    `Hello ${enq.name}, thank you for contacting Flavor Land Food Solutions regarding ${enq.serviceType}.`
                  )}`;
                  return `
                    <div class="enquiry-row">
                      <div>
                        <div class="mono" style="font-size:12px;color:var(--text-500);">${escapeHtml(enq.id)} · ${escapeHtml(enq.createdAt)}</div>
                        <h3 style="margin-top:6px;font-size:18px;font-weight:700;color:var(--text-900);">${escapeHtml(enq.name)}</h3>
                        <div class="mono" style="margin-top:4px;font-size:13px;color:var(--text-700);">${escapeHtml(enq.phone)}</div>
                        ${enq.email ? `<div style="font-size:12px;color:var(--text-500);margin-top:2px;">${escapeHtml(enq.email)}</div>` : ''}
                      </div>
                      <div style="font-size:14px;">
                        <div style="font-weight:600;color:var(--text-900);">${escapeHtml(enq.serviceType)}</div>
                        <div class="tabular-nums" style="margin-top:4px;font-size:12px;color:var(--text-500);">
                          Date: ${escapeHtml(enq.eventDate)} · Guests: ${escapeHtml(enq.guestCount)}
                        </div>
                        <p style="margin-top:8px;color:var(--text-700);line-height:1.55;">${escapeHtml(enq.message)}</p>
                        ${
                          enq.selectedDishes && enq.selectedDishes.length > 0
                            ? `<p style="margin-top:6px;font-size:12px;color:var(--brand-700);">Shortlisted: ${escapeHtml(enq.selectedDishes.join(', '))}</p>`
                            : ''
                        }
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;">
                        <select class="field-input" style="width:auto;padding:7px 10px;font-size:12px;font-weight:600;" data-enquiry-status="${escapeHtml(enq.id)}" aria-label="Status for ${escapeHtml(enq.name)}">
                          <option value="New" ${enq.status === 'New' ? 'selected' : ''}>Status: New</option>
                          <option value="Contacted" ${enq.status === 'Contacted' ? 'selected' : ''}>Status: Contacted</option>
                          <option value="Confirmed" ${enq.status === 'Confirmed' ? 'selected' : ''}>Status: Confirmed</option>
                        </select>
                        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-soft" style="padding:7px 12px;font-size:12px;">
                          ${ICONS.whatsapp}
                          <span>WhatsApp</span>
                        </a>
                        <button type="button" class="icon-btn danger" data-delete-enquiry="${escapeHtml(enq.id)}" aria-label="Delete enquiry">
                          ${ICONS.trash}
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </section>
    `;
  } else if (state.adminTab === 'menu') {
    tabBodyHTML = `
      ${
        state.adminMenuFormOpen
          ? `
            <form id="admin-menu-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editMenu ? 'Edit Menu Dish' : 'Add New Menu Dish'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-menu-form" aria-label="Close form">${ICONS.close}</button>
              </div>
              <div class="form-grid-4">
                <div>
                  <label class="field-label">Dish Name *</label>
                  <input name="name" type="text" required class="field-input" value="${escapeHtml(editMenu?.name || '')}" placeholder="e.g., Hyderabadi Chicken Biryani" />
                </div>
                <div>
                  <label class="field-label">Cuisine</label>
                  <select name="cuisine" class="field-input">
                    ${CUISINES.map(
                      (c) =>
                        `<option value="${c}" ${
                          (editMenu?.cuisine || 'South Indian') === c ? 'selected' : ''
                        }>${c}</option>`
                    ).join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label">Meal Category</label>
                  <select name="category" class="field-input">
                    ${MEAL_CATEGORIES.map(
                      (c) =>
                        `<option value="${c}" ${
                          (editMenu?.category || 'Lunch') === c ? 'selected' : ''
                        }>${c}</option>`
                    ).join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label">Dietary</label>
                  <select name="dietary" class="field-input">
                    <option value="Veg" ${(editMenu?.dietary || 'Veg') === 'Veg' ? 'selected' : ''}>Veg</option>
                    <option value="Non-Veg" ${editMenu?.dietary === 'Non-Veg' ? 'selected' : ''}>Non-Veg</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="field-label">Description</label>
                <input name="description" type="text" class="field-input" value="${escapeHtml(editMenu?.description || '')}" placeholder="Short appetizing description..." />
              </div>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <div style="display:flex;gap:18px;font-size:14px;">
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="signature" type="checkbox" ${editMenu?.signature ? 'checked' : ''} />
                    <span>Signature Dish</span>
                  </label>
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="available" type="checkbox" ${editMenu ? (editMenu.available ? 'checked' : '') : 'checked'} />
                    <span>Visible on Website</span>
                  </label>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-menu-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editMenu ? 'Save Changes' : 'Add Dish'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;">Menu Catalog (${filteredMenu.length})</h2>
          <div class="search-box" style="max-width:280px;">
            <span class="search-icon">${ICONS.search}</span>
            <input id="admin-menu-search" type="text" class="search-input" value="${escapeHtml(state.adminMenuSearch)}" placeholder="Filter menu by name or cuisine..." />
          </div>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Dish Name</th>
                <th>Cuisine</th>
                <th>Meal</th>
                <th>Dietary</th>
                <th>Visibility</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredMenu
                .map(
                  (item) => `
                    <tr>
                      <td>
                        <div style="font-weight:600;color:var(--text-900);">${escapeHtml(item.name)}</div>
                        <div class="truncate" style="font-size:12px;color:var(--text-500);max-width:380px;">${escapeHtml(item.description)}</div>
                      </td>
                      <td>${escapeHtml(item.cuisine)}</td>
                      <td>${escapeHtml(item.category)}</td>
                      <td style="font-size:12px;font-weight:600;color:${item.dietary === 'Veg' ? 'var(--brand-700)' : 'var(--danger-700)'};">${escapeHtml(item.dietary)}</td>
                      <td>
                        <button type="button" class="btn ${item.available ? 'btn-soft' : 'btn-outline'}" style="padding:4px 10px;font-size:12px;" data-toggle-menu-avail="${escapeHtml(item.id)}">
                          ${item.available ? 'Visible' : 'Hidden'}
                        </button>
                      </td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="icon-btn" data-edit-menu="${escapeHtml(item.id)}" aria-label="Edit ${escapeHtml(item.name)}">${ICONS.edit}</button>
                        <button type="button" class="icon-btn danger" data-delete-menu="${escapeHtml(item.id)}" aria-label="Delete ${escapeHtml(item.name)}">${ICONS.trash}</button>
                      </td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  } else {
    tabBodyHTML = `
      ${
        state.adminServiceFormOpen
          ? `
            <form id="admin-service-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editService ? 'Edit Catering Service' : 'Add New Catering Service'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-service-form" aria-label="Close form">${ICONS.close}</button>
              </div>
              <div class="form-grid-3">
                <div>
                  <label class="field-label">Service Title *</label>
                  <input name="title" type="text" required class="field-input" value="${escapeHtml(editService?.title || '')}" placeholder="e.g., Festive & Pooja Catering" />
                </div>
                <div>
                  <label class="field-label">Short Descriptor</label>
                  <input name="shortTag" type="text" class="field-input" value="${escapeHtml(editService?.shortTag || '')}" placeholder="e.g., Traditional Pure Veg Feasts" />
                </div>
                <div>
                  <label class="field-label">Guest Capacity</label>
                  <input name="capacity" type="text" class="field-input" value="${escapeHtml(editService?.capacity || '')}" placeholder="e.g., 50 to 1,000 guests" />
                </div>
              </div>
              <div class="form-grid-2">
                <div>
                  <label class="field-label">Description</label>
                  <textarea name="description" rows="3" class="field-input">${escapeHtml(editService?.description || '')}</textarea>
                </div>
                <div>
                  <label class="field-label">Key Highlights (one per line)</label>
                  <textarea name="highlightsText" rows="3" class="field-input">${escapeHtml((editService?.highlights || []).join('\n'))}</textarea>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:14px;cursor:pointer;">
                  <input name="active" type="checkbox" ${editService ? (editService.active ? 'checked' : '') : 'checked'} />
                  <span>Active on Public Website</span>
                </label>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-service-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editService ? 'Save Changes' : 'Add Service'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        ${state.services
          .map(
            (srv) => `
              <div style="padding:20px;border-bottom:1px solid var(--border-200);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
                <div style="max-width:740px;">
                  <div class="meta-line">
                    <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(srv.shortTag)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(srv.capacity)}</span>
                  </div>
                  <h3 style="margin-top:4px;font-size:18px;font-weight:700;color:var(--text-900);">${escapeHtml(srv.title)}</h3>
                  <p style="margin-top:4px;font-size:13px;color:var(--text-600);">${escapeHtml(srv.description)}</p>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <button type="button" class="btn ${srv.active ? 'btn-soft' : 'btn-outline'}" style="padding:6px 12px;font-size:12px;" data-toggle-srv-active="${escapeHtml(srv.id)}">
                    ${srv.active ? 'Active' : 'Paused'}
                  </button>
                  <button type="button" class="icon-btn" data-edit-service="${escapeHtml(srv.id)}" aria-label="Edit ${escapeHtml(srv.title)}">${ICONS.edit}</button>
                  <button type="button" class="icon-btn danger" data-delete-service="${escapeHtml(srv.id)}" aria-label="Delete ${escapeHtml(srv.title)}">${ICONS.trash}</button>
                </div>
              </div>
            `
          )
          .join('')}
      </section>
    `;
  }

  return `
    <div class="subpage-wrap bg-surface">
      <div class="container">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:24px;border-bottom:1px solid var(--border-200);">
          <div>
            <button type="button" class="btn-link-back" data-action="go-home">
              ${ICONS.arrowLeft}
              <span>Back to Website</span>
            </button>
            <h1 class="section-title" style="margin-top:0;">Administration Dashboard</h1>
            <p style="margin-top:4px;font-size:14px;color:var(--text-600);">
              Manage Flavor Land Food Solutions enquiries, food menu items, and catering services.
            </p>
          </div>
          <div>
            ${
              state.adminConfirmReset
                ? `
                  <div style="display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--border-300);border-radius:var(--radius-md);padding:6px 12px;font-size:12px;">
                    <span>Restore defaults?</span>
                    <button type="button" class="btn" style="padding:4px 10px;font-size:12px;background:var(--danger-700);color:#fff;" data-action="confirm-reset-data">Confirm</button>
                    <button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:12px;" data-action="cancel-reset-data">Cancel</button>
                  </div>
                `
                : `
                  <button type="button" class="btn btn-outline" style="font-size:12px;" data-action="ask-reset-data">
                    ${ICONS.reset}
                    <span>Reset Demo Data</span>
                  </button>
                `
            }
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div style="font-size:12px;color:var(--text-500);font-weight:500;">Total Enquiries</div>
            <div class="kpi-value tabular-nums">${state.enquiries.length}</div>
          </div>
          <div class="kpi-card">
            <div style="font-size:12px;color:var(--text-500);font-weight:500;">New Enquiries</div>
            <div class="kpi-value tabular-nums" style="color:var(--brand-700);">${newCount}</div>
          </div>
          <div class="kpi-card">
            <div style="font-size:12px;color:var(--text-500);font-weight:500;">Menu Dishes</div>
            <div class="kpi-value tabular-nums">${state.menuItems.length}</div>
          </div>
          <div class="kpi-card">
            <div style="font-size:12px;color:var(--text-500);font-weight:500;">Active Services</div>
            <div class="kpi-value tabular-nums">${activeServicesCount} / ${state.services.length}</div>
          </div>
        </div>

        <div style="margin-top:24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
          <div class="segmented-group on-surface" role="tablist">
            <button type="button" role="tab" class="seg-btn ${state.adminTab === 'enquiries' ? 'active-brand' : ''}" data-admin-tab="enquiries">Enquiries (${state.enquiries.length})</button>
            <button type="button" role="tab" class="seg-btn ${state.adminTab === 'menu' ? 'active-brand' : ''}" data-admin-tab="menu">Menu Items (${state.menuItems.length})</button>
            <button type="button" role="tab" class="seg-btn ${state.adminTab === 'services' ? 'active-brand' : ''}" data-admin-tab="services">Services (${state.services.length})</button>
          </div>
          ${
            state.adminTab === 'menu'
              ? `<button type="button" class="btn btn-primary" data-action="open-add-menu">${ICONS.plus}<span>Add Menu Item</span></button>`
              : state.adminTab === 'services'
                ? `<button type="button" class="btn btn-primary" data-action="open-add-service">${ICONS.plus}<span>Add Service</span></button>`
                : ''
          }
        </div>

        ${tabBodyHTML}
      </div>
    </div>
  `;
}

function renderLightbox() {
  const root = document.getElementById('lightbox-root');
  if (!root) return;
  if (state.lightboxIndex === null) {
    root.innerHTML = '';
    return;
  }
  const items = getVisibleGalleryItems();
  const item = items[state.lightboxIndex];
  if (!item) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML = `
    <div class="lightbox-backdrop" data-action="close-lightbox" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)}">
      <div class="lightbox-modal" data-stop-prop="true">
        <div class="lightbox-head">
          <div style="min-width:0;">
            <div style="font-size:12px;color:var(--text-400);">
              ${escapeHtml(item.category)} · ${escapeHtml(item.eventMeta)} · ${state.lightboxIndex + 1} / ${items.length}
            </div>
            <div class="truncate" style="font-family:var(--font-display);font-size:16px;font-weight:600;">
              ${escapeHtml(item.title)}
            </div>
          </div>
          <button type="button" class="hero-arrow" data-action="close-lightbox" aria-label="Close preview">${ICONS.close}</button>
        </div>
        <div class="lightbox-stage">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" referrerpolicy="no-referrer" />
          ${
            items.length > 1
              ? `
                <button type="button" class="lightbox-nav prev" data-lightbox-nav="prev" aria-label="Previous image">${ICONS.chevLeft}</button>
                <button type="button" class="lightbox-nav next" data-lightbox-nav="next" aria-label="Next image">${ICONS.chevRight}</button>
              `
              : ''
          }
        </div>
        <div class="lightbox-caption">${escapeHtml(item.caption)}</div>
      </div>
    </div>
  `;
}

function renderFooterServices() {
  const ul = document.getElementById('footer-services-list');
  if (!ul) return;
  const activeServices = state.services.filter((s) => s.active).slice(0, 7);
  ul.innerHTML = activeServices
    .map(
      (srv) =>
        `<li><button type="button" class="footer-link" data-action="open-services">${escapeHtml(srv.title)}</button></li>`
    )
    .join('');
}

function renderApp() {
  const main = document.getElementById('app-main');
  if (!main) return;

  updateHeaderUI();
  renderFooterServices();

  if (state.view === 'services') {
    main.innerHTML = renderFullServicesPageHTML();
  } else if (state.view === 'menu') {
    main.innerHTML = renderFullMenuPageHTML();
  } else if (state.view === 'gallery') {
    main.innerHTML = renderFullGalleryPageHTML();
  } else if (state.view === 'about') {
    main.innerHTML = renderFullAboutPageHTML();
  } else if (state.view === 'admin') {
    main.innerHTML = renderAdminPageHTML();
  } else {
    main.innerHTML = `
      ${renderHeroHTML()}
      ${renderServicesPreviewHTML()}
      ${renderMenuPreviewHTML()}
      ${renderGalleryPreviewHTML()}
      ${renderAboutPreviewHTML()}
      <section id="contact" class="section bg-white border-top">
        ${renderContactInnerHTML()}
      </section>
    `;
  }

  renderLightbox();
}

// ==========================================================================
// Event Delegation & Handlers
// ==========================================================================

document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;

  // Prevent lightbox backdrop close when clicking inside modal
  if (target.closest('[data-stop-prop]') && !target.closest('[data-action="close-lightbox"]')) {
    const lightboxNav = target.closest('[data-lightbox-nav]');
    if (lightboxNav) {
      const items = getVisibleGalleryItems();
      const dir = lightboxNav.getAttribute('data-lightbox-nav');
      state.lightboxIndex =
        dir === 'next'
          ? (state.lightboxIndex + 1) % items.length
          : (state.lightboxIndex - 1 + items.length) % items.length;
      renderLightbox();
    }
    return;
  }

  // Top nav & footer view links
  const navBtn = target.closest('[data-nav-view]');
  if (navBtn) {
    setView(navBtn.getAttribute('data-nav-view'));
    return;
  }

  // Mobile menu toggle
  if (target.closest('#mobile-menu-toggle')) {
    state.mobileOpen = !state.mobileOpen;
    updateHeaderUI();
    return;
  }

  // Hero slideshow dots & arrows
  const dotBtn = target.closest('[data-hero-dot]');
  if (dotBtn) {
    state.heroIndex = Number(dotBtn.getAttribute('data-hero-dot')) || 0;
    updateHeroSlideDOM();
    startHeroAutoplay();
    return;
  }

  const heroNavBtn = target.closest('[data-hero-nav]');
  if (heroNavBtn) {
    const dir = heroNavBtn.getAttribute('data-hero-nav');
    state.heroIndex =
      dir === 'next'
        ? (state.heroIndex + 1) % HERO_SLIDES.length
        : (state.heroIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;
    updateHeroSlideDOM();
    startHeroAutoplay();
    return;
  }

  // Open menu with specific category from Home preview
  const openMenuCat = target.closest('[data-open-menu-cat]');
  if (openMenuCat) {
    setView('menu', { category: openMenuCat.getAttribute('data-open-menu-cat') });
    return;
  }

  // Menu filters
  const menuCatBtn = target.closest('[data-menu-cat]');
  if (menuCatBtn) {
    state.menuCategory = menuCatBtn.getAttribute('data-menu-cat');
    renderApp();
    return;
  }

  const menuCuisineBtn = target.closest('[data-menu-cuisine]');
  if (menuCuisineBtn) {
    state.menuCuisine = menuCuisineBtn.getAttribute('data-menu-cuisine');
    renderApp();
    return;
  }

  const menuDietBtn = target.closest('[data-menu-diet]');
  if (menuDietBtn) {
    state.menuDietary = menuDietBtn.getAttribute('data-menu-diet');
    renderApp();
    return;
  }

  // Toggle dish in quote shortlist
  const toggleDishBtn = target.closest('[data-toggle-dish]');
  if (toggleDishBtn) {
    const dishName = toggleDishBtn.getAttribute('data-toggle-dish');
    if (state.shortlist.includes(dishName)) {
      state.shortlist = state.shortlist.filter((d) => d !== dishName);
    } else {
      state.shortlist = [...state.shortlist, dishName];
    }
    renderApp();
    return;
  }

  // Enquire specific service from Services page
  const enquireSrvBtn = target.closest('[data-enquire-service]');
  if (enquireSrvBtn) {
    navigateToContact(enquireSrvBtn.getAttribute('data-enquire-service'));
    return;
  }

  // Gallery category & lightbox
  const galCatBtn = target.closest('[data-gallery-cat]');
  if (galCatBtn) {
    state.galleryCategory = galCatBtn.getAttribute('data-gallery-cat');
    state.lightboxIndex = null;
    renderApp();
    return;
  }

  const openLbBtn = target.closest('[data-open-lightbox]');
  if (openLbBtn) {
    state.lightboxIndex = Number(openLbBtn.getAttribute('data-open-lightbox'));
    renderLightbox();
    return;
  }

  // Admin tabs & actions
  const adminTabBtn = target.closest('[data-admin-tab]');
  if (adminTabBtn) {
    state.adminTab = adminTabBtn.getAttribute('data-admin-tab');
    renderApp();
    return;
  }

  const adminStatusBtn = target.closest('[data-admin-status]');
  if (adminStatusBtn) {
    state.adminStatusFilter = adminStatusBtn.getAttribute('data-admin-status');
    renderApp();
    return;
  }

  const delEnqBtn = target.closest('[data-delete-enquiry]');
  if (delEnqBtn) {
    const id = delEnqBtn.getAttribute('data-delete-enquiry');
    state.enquiries = state.enquiries.filter((item) => item.id !== id);
    persistAll();
    renderApp();
    return;
  }

  const toggleMenuAvail = target.closest('[data-toggle-menu-avail]');
  if (toggleMenuAvail) {
    const id = toggleMenuAvail.getAttribute('data-toggle-menu-avail');
    state.menuItems = state.menuItems.map((m) =>
      m.id === id ? { ...m, available: !m.available } : m
    );
    persistAll();
    renderApp();
    return;
  }

  const editMenuBtn = target.closest('[data-edit-menu]');
  if (editMenuBtn) {
    state.adminEditingMenuId = editMenuBtn.getAttribute('data-edit-menu');
    state.adminMenuFormOpen = true;
    renderApp();
    return;
  }

  const delMenuBtn = target.closest('[data-delete-menu]');
  if (delMenuBtn) {
    const id = delMenuBtn.getAttribute('data-delete-menu');
    state.menuItems = state.menuItems.filter((m) => m.id !== id);
    persistAll();
    renderApp();
    return;
  }

  const toggleSrvActive = target.closest('[data-toggle-srv-active]');
  if (toggleSrvActive) {
    const id = toggleSrvActive.getAttribute('data-toggle-srv-active');
    state.services = state.services.map((s) =>
      s.id === id ? { ...s, active: !s.active } : s
    );
    persistAll();
    renderApp();
    return;
  }

  const editSrvBtn = target.closest('[data-edit-service]');
  if (editSrvBtn) {
    state.adminEditingServiceId = editSrvBtn.getAttribute('data-edit-service');
    state.adminServiceFormOpen = true;
    renderApp();
    return;
  }

  const delSrvBtn = target.closest('[data-delete-service]');
  if (delSrvBtn) {
    const id = delSrvBtn.getAttribute('data-delete-service');
    state.services = state.services
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, code: String(idx + 1).padStart(2, '0') }));
    persistAll();
    renderApp();
    return;
  }

  // General data-action handlers
  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  const action = actionBtn.getAttribute('data-action');

  switch (action) {
    case 'go-home':
      setView('home');
      break;
    case 'go-contact':
      navigateToContact();
      break;
    case 'open-services':
      setView('services');
      break;
    case 'open-menu':
      setView('menu');
      break;
    case 'open-gallery':
      setView('gallery');
      break;
    case 'open-about':
      setView('about');
      break;
    case 'close-lightbox':
      state.lightboxIndex = null;
      renderLightbox();
      break;
    case 'clear-shortlist':
      state.shortlist = [];
      renderApp();
      break;
    case 'clear-menu-search':
      state.menuSearch = '';
      renderApp();
      break;
    case 'reset-menu-filters':
      state.menuCategory = 'All';
      state.menuCuisine = 'All';
      state.menuDietary = 'All';
      state.menuSearch = '';
      renderApp();
      break;
    case 'reset-contact-form':
      state.contactSubmitted = null;
      state.contactError = '';
      renderContactSection();
      break;
    case 'open-add-menu':
      state.adminEditingMenuId = null;
      state.adminMenuFormOpen = true;
      renderApp();
      break;
    case 'close-admin-menu-form':
      state.adminMenuFormOpen = false;
      state.adminEditingMenuId = null;
      renderApp();
      break;
    case 'open-add-service':
      state.adminEditingServiceId = null;
      state.adminServiceFormOpen = true;
      renderApp();
      break;
    case 'close-admin-service-form':
      state.adminServiceFormOpen = false;
      state.adminEditingServiceId = null;
      renderApp();
      break;
    case 'ask-reset-data':
      state.adminConfirmReset = true;
      renderApp();
      break;
    case 'cancel-reset-data':
      state.adminConfirmReset = false;
      renderApp();
      break;
    case 'confirm-reset-data':
      state.menuItems = structuredClone(INITIAL_MENU_ITEMS);
      state.services = structuredClone(INITIAL_SERVICES);
      state.enquiries = structuredClone(INITIAL_ENQUIRIES);
      state.shortlist = [];
      state.adminConfirmReset = false;
      persistAll();
      renderApp();
      break;
    default:
      break;
  }
});

// Input & Select Listeners
document.addEventListener('input', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.id === 'menu-search-input') {
    const cursorPos = target.selectionStart;
    state.menuSearch = target.value;
    renderApp();
    const restored = document.getElementById('menu-search-input');
    if (restored instanceof HTMLInputElement) {
      restored.focus();
      if (cursorPos !== null) restored.setSelectionRange(cursorPos, cursorPos);
    }
  } else if (target.id === 'admin-menu-search') {
    const cursorPos = target.selectionStart;
    state.adminMenuSearch = target.value;
    renderApp();
    const restored = document.getElementById('admin-menu-search');
    if (restored instanceof HTMLInputElement) {
      restored.focus();
      if (cursorPos !== null) restored.setSelectionRange(cursorPos, cursorPos);
    }
  }
});

document.addEventListener('change', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLSelectElement)) return;

  const enqId = target.getAttribute('data-enquiry-status');
  if (enqId) {
    state.enquiries = state.enquiries.map((item) =>
      item.id === enqId ? { ...item, status: target.value } : item
    );
    persistAll();
    renderApp();
  }
});

// Form Submissions (Contact Enquiry, Admin Menu Form, Admin Service Form)
document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === 'contact-enquiry-form') {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const serviceType = String(fd.get('serviceType') || state.prefilledService);
    const eventDate = String(fd.get('eventDate') || '').trim() || 'Flexible';
    const guestCount =
      String(fd.get('guestCount') || '').trim() || 'To be discussed';
    const message =
      String(fd.get('message') || '').trim() ||
      `Enquiry regarding ${serviceType} with Flavor Land Food Solutions.`;

    if (name.length < 2) {
      state.contactError = 'Please enter your full name.';
      renderContactSection();
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      state.contactError = 'Please enter a valid 10-digit mobile number.';
      renderContactSection();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      state.contactError =
        'Please enter a valid email address or leave it blank.';
      renderContactSection();
      return;
    }

    const now = new Date();
    const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newEnquiry = {
      id: `ENQ-${Math.floor(1042 + Math.random() * 8900)}`,
      name,
      phone,
      email,
      serviceType,
      eventDate,
      guestCount,
      selectedDishes: [...state.shortlist],
      message,
      status: 'New',
      createdAt,
    };

    state.enquiries = [newEnquiry, ...state.enquiries];
    state.contactError = '';
    state.contactSubmitted = newEnquiry;
    state.quoteIndex = (state.quoteIndex + 1) % HOSPITALITY_QUOTES.length;
    state.shortlist = [];
    persistAll();
    renderContactSection();
    return;
  }

  if (form.id === 'admin-menu-form') {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    if (!name) return;

    const payload = {
      name,
      cuisine: String(fd.get('cuisine') || 'South Indian'),
      category: String(fd.get('category') || 'Lunch'),
      dietary: String(fd.get('dietary') || 'Veg'),
      description:
        String(fd.get('description') || '').trim() ||
        'Prepared fresh by Flavor Land Food Solutions chefs.',
      signature: fd.get('signature') === 'on',
      available: fd.get('available') === 'on',
    };

    if (state.adminEditingMenuId) {
      state.menuItems = state.menuItems.map((m) =>
        m.id === state.adminEditingMenuId ? { ...m, ...payload } : m
      );
    } else {
      state.menuItems = [{ id: `m-${Date.now()}`, ...payload }, ...state.menuItems];
    }
    state.adminMenuFormOpen = false;
    state.adminEditingMenuId = null;
    persistAll();
    renderApp();
    return;
  }

  if (form.id === 'admin-service-form') {
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;

    const highlights = String(fd.get('highlightsText') || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title,
      shortTag: String(fd.get('shortTag') || '').trim() || 'Custom Catering Program',
      capacity: String(fd.get('capacity') || '').trim() || '50 to 1,000+ guests',
      description:
        String(fd.get('description') || '').trim() ||
        'End-to-end hygienic catering service managed by Flavor Land Food Solutions.',
      highlights:
        highlights.length > 0
          ? highlights
          : ['Customized Veg & Non-Veg menus', 'Trained serving crew'],
      active: fd.get('active') === 'on',
    };

    if (state.adminEditingServiceId) {
      state.services = state.services.map((s) =>
        s.id === state.adminEditingServiceId ? { ...s, ...payload } : s
      );
    } else {
      const nextCode = String(state.services.length + 1).padStart(2, '0');
      state.services = [
        ...state.services,
        {
          id: `srv-${Date.now()}`,
          code: nextCode,
          image: IMAGES.heroBuffet,
          ...payload,
        },
      ];
    }
    state.adminServiceFormOpen = false;
    state.adminEditingServiceId = null;
    persistAll();
    renderApp();
  }
});

// Keyboard accessibility for Lightbox
window.addEventListener('keydown', (e) => {
  if (state.lightboxIndex === null) return;
  const items = getVisibleGalleryItems();
  if (e.key === 'Escape') {
    state.lightboxIndex = null;
    renderLightbox();
  } else if (e.key === 'ArrowRight') {
    state.lightboxIndex = (state.lightboxIndex + 1) % items.length;
    renderLightbox();
  } else if (e.key === 'ArrowLeft') {
    state.lightboxIndex = (state.lightboxIndex - 1 + items.length) % items.length;
    renderLightbox();
  }
});

// Initialize Copyright Year & Render App
const yearEl = document.getElementById('footer-year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

renderApp();
startHeroAutoplay();
