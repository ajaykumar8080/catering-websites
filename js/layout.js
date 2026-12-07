// ==========================================================================
// layout.js — Shared Corporate Header (with Dropdowns), Mobile Accordion
// Drawer & Refined Executive Footer rendered consistently on every page.
// ==========================================================================

import { COMPANY_INFO, NAV_STRUCTURE, TEAM_MEMBERS } from './data.js';
import { escapeHtml, state } from './store.js';

const BRAND_SVG = `
  <svg viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" class="brand-emblem" aria-hidden="true">
    <path d="M11 39.5C7 41.2 5 43.3 5 45.5C5 49.8 17.1 53 32 53C46.9 53 59 49.8 59 45.5C59 43.3 57 41.2 53 39.5" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" />
    <path d="M21 46.2C24.5 47.1 28.2 47.6 32 47.6C35.8 47.6 39.5 47.1 43 46.2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
    <path d="M16.5 9.5C13.2 12.6 13.8 18.8 18.2 22.8C20.5 24.9 23.4 25.8 25.7 25.4L44.2 43.4C45.3 44.5 47.1 44.5 48.2 43.4C49.3 42.3 49.3 40.5 48.2 39.4L29.6 21.5C30 19.2 29.1 16.3 27 14C23.1 9.6 19.3 6.9 16.5 9.5Z" fill="currentColor" />
    <path d="M44.5 7.5L38.3 13.7C36.6 15.4 36.1 17.9 36.9 20L16 39.5C14.9 40.6 14.9 42.4 16 43.5C17.1 44.6 18.9 44.6 20 43.5L40.5 23.6C42.6 24.4 45.1 23.9 46.8 22.2L53 16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M47.4 10.4L41.8 16M50.2 13.2L44.6 18.8" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" />
  </svg>
`;

const CHEVRON_DOWN = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="nav-caret" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
`;

const MENU_BARS = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </svg>
`;

const WA_ICON = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
`;

const PHONE_ICON = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
`;

export function initSharedLayout() {
  const page = state.view;
  const contactHref = page === 'home' ? '#contact' : '/index.html#contact';

  const isProfileActive = NAV_STRUCTURE.profile.some((item) => item.id === page);
  const isServicesActive =
    page === 'services' || NAV_STRUCTURE.services.some((item) => item.id === page);

  const header = document.querySelector('header.site-header');
  if (header) {
    header.innerHTML = `
      <div class="container header-inner">
        <a href="/index.html" class="brand-btn" aria-label="Flavor Land Food Solutions Home">
          ${BRAND_SVG}
          <span class="brand-wordmark">Flavor Land</span>
        </a>

        <nav class="nav-desktop" aria-label="Main navigation">
          <a href="/index.html" class="nav-link ${page === 'home' ? 'active' : ''}">Home</a>

          <div class="nav-dropdown" data-dropdown="profile">
            <button
              type="button"
              class="nav-link nav-dropdown-trigger ${isProfileActive ? 'active' : ''}"
              aria-expanded="false"
              aria-haspopup="true"
              data-dropdown-toggle="profile"
            >
              <span>Our Profile</span>
              ${CHEVRON_DOWN}
            </button>
            <div class="nav-dropdown-menu" role="menu" aria-label="Our Profile pages">
              ${NAV_STRUCTURE.profile
                .map(
                  (item) => `
                <a href="${item.href}" role="menuitem" class="nav-dropdown-item ${page === item.id ? 'active' : ''}">
                  ${escapeHtml(item.label)}
                </a>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="nav-dropdown" data-dropdown="services">
            <button
              type="button"
              class="nav-link nav-dropdown-trigger ${isServicesActive ? 'active' : ''}"
              aria-expanded="false"
              aria-haspopup="true"
              data-dropdown-toggle="services"
            >
              <span>Services</span>
              ${CHEVRON_DOWN}
            </button>
            <div class="nav-dropdown-menu nav-dropdown-menu-wide" role="menu" aria-label="Catering Services pages">
              ${NAV_STRUCTURE.services
                .map(
                  (item) => `
                <a href="${item.href}" role="menuitem" class="nav-dropdown-item ${page === item.id ? 'active' : ''}">
                  ${escapeHtml(item.label)}
                </a>
              `
                )
                .join('')}
            </div>
          </div>

          <a href="/site-operations.html" class="nav-link ${page === 'site-operations' ? 'active' : ''}">Site Operations</a>
          <a href="/gallery.html" class="nav-link ${page === 'gallery' ? 'active' : ''}">Gallery</a>
          <a href="/clients.html" class="nav-link ${page === 'clients' ? 'active' : ''}">Clients</a>
          <a href="/career.html" class="nav-link ${page === 'career' ? 'active' : ''}">Career</a>
        </nav>

        <div class="header-actions">
          <a href="${contactHref}" class="btn btn-primary header-cta">Contact Us</a>
          <button
            type="button"
            id="mobile-menu-toggle"
            class="mobile-toggle"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="mobile-drawer"
          >
            ${MENU_BARS}
          </button>
        </div>
      </div>
    `;
  }

  const drawer = document.getElementById('mobile-drawer');
  if (drawer) {
    drawer.innerHTML = `
      <nav class="mobile-nav" aria-label="Mobile navigation">
        <a href="/index.html" class="mobile-nav-link ${page === 'home' ? 'active' : ''}">Home</a>

        <div class="mobile-acc ${isProfileActive ? 'is-open' : ''}">
          <button
            type="button"
            class="mobile-nav-link mobile-acc-trigger ${isProfileActive ? 'active' : ''}"
            data-mobile-acc="profile"
            aria-expanded="${isProfileActive ? 'true' : 'false'}"
          >
            <span>Our Profile</span>
            ${CHEVRON_DOWN}
          </button>
          <div class="mobile-acc-panel ${isProfileActive ? '' : 'hidden'}">
            ${NAV_STRUCTURE.profile
              .map(
                (item) => `
              <a href="${item.href}" class="mobile-sub-link ${page === item.id ? 'active' : ''}">
                ${escapeHtml(item.label)}
              </a>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="mobile-acc ${isServicesActive ? 'is-open' : ''}">
          <button
            type="button"
            class="mobile-nav-link mobile-acc-trigger ${isServicesActive ? 'active' : ''}"
            data-mobile-acc="services"
            aria-expanded="${isServicesActive ? 'true' : 'false'}"
          >
            <span>Services</span>
            ${CHEVRON_DOWN}
          </button>
          <div class="mobile-acc-panel ${isServicesActive ? '' : 'hidden'}">
            ${NAV_STRUCTURE.services
              .map(
                (item) => `
              <a href="${item.href}" class="mobile-sub-link ${page === item.id ? 'active' : ''}">
                ${escapeHtml(item.label)}
              </a>
            `
              )
              .join('')}
          </div>
        </div>

        <a href="/site-operations.html" class="mobile-nav-link ${page === 'site-operations' ? 'active' : ''}">Site Operations</a>
        <a href="/gallery.html" class="mobile-nav-link ${page === 'gallery' ? 'active' : ''}">Gallery</a>
        <a href="/clients.html" class="mobile-nav-link ${page === 'clients' ? 'active' : ''}">Clients</a>
        <a href="/career.html" class="mobile-nav-link ${page === 'career' ? 'active' : ''}">Career</a>

        <div class="mobile-drawer-actions">
          <a href="${contactHref}" class="btn btn-primary" style="width: 100%">Contact Us</a>
          <a href="tel:+919356077913" class="btn btn-outline" style="width: 100%">Call +91-9356077913</a>
        </div>
      </nav>
    `;
  }

  const footer = document.querySelector('footer.site-footer');
  if (footer) {
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid-v2">
          <!-- Column 1: Brand, Head Office & Quick Direct Contact -->
          <div class="footer-brand-col">
            <a href="/index.html" class="brand-full" aria-label="Flavor Land Food Solutions Home">
              ${BRAND_SVG}
              <div>
                <div class="brand-full-title">FLAVORLAND</div>
                <div class="brand-full-tag">TASTE THE JOY</div>
              </div>
            </a>

            <p class="footer-brand-desc">
              Hygienic corporate, industrial, institutional, facility management, and outdoor catering
              delivered from our Electronic City Phase 2 central kitchen.
            </p>

            <div class="footer-meta-stack">
              <div class="footer-meta-row">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="footer-meta-icon" aria-hidden="true">
                  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>${escapeHtml(COMPANY_INFO.fullAddress)}</span>
              </div>
              <div class="footer-meta-row">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="footer-meta-icon" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Daily · 6:00 AM – 10:30 PM · Bengaluru</span>
              </div>
            </div>

            <div class="footer-quick-actions">
              <a href="tel:+919356077913" class="footer-pill-action">
                ${PHONE_ICON}
                <span>Call Direct</span>
              </a>
              <a href="${contactHref}" class="footer-pill-action footer-pill-primary">
                <span>Request Quote</span>
              </a>
            </div>
          </div>

          <!-- Column 2: Our Profile -->
          <div>
            <h3 class="footer-heading">Our Profile</h3>
            <ul class="footer-list">
              ${NAV_STRUCTURE.profile
                .map(
                  (item) => `
                <li><a href="${item.href}" class="footer-link">${escapeHtml(item.label)}</a></li>
              `
                )
                .join('')}
            </ul>
          </div>

          <!-- Column 3: Services & Company -->
          <div>
            <h3 class="footer-heading">Services &amp; Operations</h3>
            <ul class="footer-list">
              ${NAV_STRUCTURE.services
                .map(
                  (item) => `
                <li><a href="${item.href}" class="footer-link">${escapeHtml(item.label)}</a></li>
              `
                )
                .join('')}
              <li><a href="/site-operations.html" class="footer-link">Site Operations</a></li>
              <li><a href="/clients.html" class="footer-link">Clients</a></li>
              <li><a href="/career.html" class="footer-link">Career</a></li>
            </ul>
          </div>

          <!-- Column 4: Direct Leadership Desk -->
          <div>
            <h3 class="footer-heading">Leadership Desk</h3>
            <ul class="footer-desk-clean">
              ${TEAM_MEMBERS.map(
                (member) => `
                <li class="footer-desk-item">
                  <div>
                    <div class="footer-contact-name">${escapeHtml(member.name)}</div>
                    <div class="footer-contact-role">${escapeHtml(member.designation)}</div>
                    <a href="tel:${escapeHtml(member.phone.replace(/[^+\d]/g, ''))}" class="footer-contact-phone mono">
                      ${escapeHtml(member.phone)}
                    </a>
                  </div>
                  <a
                    href="https://wa.me/${escapeHtml(member.whatsappDigits)}?text=${encodeURIComponent(
                      `Hello ${member.name}, I would like to enquire about catering services from Flavor Land Food Solutions.`
                    )}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="footer-wa-btn"
                    aria-label="Message ${escapeHtml(member.name)} on WhatsApp"
                  >
                    ${WA_ICON}
                  </a>
                </li>
              `
              ).join('')}
            </ul>
            <div class="footer-utility-links">
              <a href="/gallery.html" class="footer-sub-link">Gallery</a>
              <span aria-hidden="true">·</span>
              <a href="/services.html" class="footer-sub-link">All Services</a>
              <span aria-hidden="true">·</span>
              <a href="/admin.html" class="footer-sub-link">Admin</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <div>&copy; <span id="footer-year">${year}</span> Flavor Land Food Solutions. All rights reserved.</div>
          <div>Electronic City Phase 2, Bengaluru &middot; FSSAI, ISO 22000, ISO 9001 &amp; HACCP Aligned</div>
        </div>
      </div>
    `;
  }
}
