// ==========================================================================
// navigation.js — Multi-Page Mobile Drawer & Browser/Phone Back Protection
// - Moving between HTML pages uses real browser history so Back returns step
//   by step all the way to the Home page (index.html).
// - Pressing Back closes open overlays (Gallery Lightbox, WhatsApp popup,
//   Mobile menu) before leaving a page.
// - On Home (index.html), Back returns smoothly to the top of Home and guards
//   against accidentally closing the website until the user closes the tab/app.
// ==========================================================================

import { ICONS, state } from './store.js';
import { closeWhatsappWidget } from './whatsapp-widget.js';

let toastTimer = null;

function showNavToast(message) {
  let el = document.getElementById('fl-nav-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fl-nav-toast';
    el.className = 'nav-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.remove('hidden');

  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el?.classList.add('hidden');
  }, 2200);
}

export function updateMobileDrawer() {
  const drawer = document.getElementById('mobile-drawer');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  if (drawer) {
    drawer.classList.toggle('hidden', !state.mobileOpen);
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', state.mobileOpen ? 'true' : 'false');
    toggleBtn.innerHTML = state.mobileOpen ? ICONS.close : ICONS.menuBars;
  }
}

export function initNavigation() {
  const page = state.view;

  // 1. Mobile drawer toggle & closing when a link is clicked
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.closest('#mobile-menu-toggle')) {
      state.mobileOpen = !state.mobileOpen;
      if (state.mobileOpen) {
        try {
          window.history.pushState({ flOverlay: 'mobile-nav' }, '', window.location.href);
        } catch {
          // Ignore history restrictions
        }
      }
      updateMobileDrawer();
      return;
    }

    if (state.mobileOpen && target.closest('#mobile-drawer a')) {
      state.mobileOpen = false;
      updateMobileDrawer();
    }
  });

  // 2. Set up clean browser/mobile Back navigation guards
  try {
    if (page === 'home') {
      // Establish a Home root sentinel so pressing Back at Home scrolls cleanly
      // to top instead of unexpectedly closing the website.
      if (!window.history.state || !window.history.state.flHomeGuard) {
        const cleanUrl = window.location.pathname + window.location.search + window.location.hash;
        window.history.replaceState({ flHomeRoot: true }, '', cleanUrl);
        window.history.pushState({ flHomeGuard: true }, '', cleanUrl);
      }
    } else {
      // If user opened a subpage directly (no previous internal site page),
      // seed a fallback state so pressing Back returns them to index.html (Home).
      const cameFromSameOrigin =
        document.referrer &&
        document.referrer.startsWith(window.location.origin) &&
        window.history.length > 1;

      if (!cameFromSameOrigin && !window.history.state?.flSubpageGuard) {
        window.history.replaceState({ flGoHomeOnBack: true }, '', window.location.href);
        window.history.pushState({ flSubpageGuard: true }, '', window.location.href);
      }
    }
  } catch {
    // Ignore history API restrictions in sandboxed contexts
  }

  // 3. Handle Mobile & Chrome Back button presses via popstate
  window.addEventListener('popstate', (e) => {
    // First priority: close Mobile menu if open
    if (state.mobileOpen) {
      state.mobileOpen = false;
      updateMobileDrawer();
      return;
    }

    // Second priority: close WhatsApp quick-chat popup if open
    if (state.waWidgetOpen) {
      closeWhatsappWidget(true);
      return;
    }

    // Third priority: close Gallery lightbox if open
    if (state.lightboxIndex !== null) {
      state.lightboxIndex = null;
      const lb = document.getElementById('lightbox-root');
      if (lb) lb.innerHTML = '';
      return;
    }

    // Subpage direct-landing fallback: pressing Back takes user cleanly to Home
    if (page !== 'home' && e.state?.flGoHomeOnBack) {
      window.location.href = '/index.html';
      return;
    }

    // Home page root protection: stay on Home and scroll smoothly to top
    if (page === 'home' && e.state?.flHomeRoot) {
      if (window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        showNavToast('You are on the Home page');
      }
      try {
        window.history.pushState(
          { flHomeGuard: true },
          '',
          window.location.pathname + window.location.search
        );
      } catch {
        // Ignore history restrictions
      }
    }
  });

  updateMobileDrawer();
}
