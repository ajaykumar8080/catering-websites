// ==========================================================================
// navigation.js — Multi-Page Scroll Control, Mobile Drawer & Back Navigation
// - Reloading ANY page always scrolls cleanly to the top (never jumping to
//   #contact or retaining old scroll position).
// - Clicking Home / Flavor Land logo on the Home page cleanly refreshes back
//   to the top of Home.
// - Subpage Back icon buttons step back through browser history to Home.
// - Opening the Header mobile menu locks all background interaction until
//   closed (via close button, backdrop tap, Escape, or Back button).
// ==========================================================================

import { ICONS, state } from './store.js';
import { syncOverlayLock } from './overlay.js';
import { closeWhatsappWidget } from './whatsapp-widget.js';

let toastTimer = null;

function isPageReload() {
  try {
    const entries = window.performance?.getEntriesByType?.('navigation');
    if (entries && entries.length > 0 && entries[0].type === 'reload') {
      return true;
    }
    // Legacy Safari/WebView fallback
    if (window.performance?.navigation?.type === 1) {
      return true;
    }
  } catch {
    // Ignore performance API restrictions
  }
  return false;
}

function forceScrollTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  window.requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  });
}

function stripHashFromUrl() {
  try {
    const clean = window.location.pathname + window.location.search;
    window.history.replaceState(window.history.state, '', clean);
  } catch {
    // Ignore history API restrictions
  }
}

function scrollToContactCleanly() {
  const contactEl = document.getElementById('contact');
  if (contactEl) {
    contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (window.location.hash) {
    stripHashFromUrl();
  }
}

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
    toggleBtn.setAttribute(
      'aria-label',
      state.mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    toggleBtn.innerHTML = state.mobileOpen ? ICONS.close : ICONS.menuBars;
  }
  syncOverlayLock(state.mobileOpen ? 'nav' : state.waWidgetOpen ? 'whatsapp' : null);
}

export function openMobileDrawer() {
  if (state.mobileOpen) return;
  if (state.waWidgetOpen) {
    closeWhatsappWidget(true);
  }
  state.mobileOpen = true;
  try {
    window.history.pushState(
      { flOverlay: 'mobile-nav' },
      '',
      window.location.pathname + window.location.search
    );
  } catch {
    // Ignore history restrictions
  }
  updateMobileDrawer();
}

export function closeMobileDrawer(fromPopstate = false) {
  if (!state.mobileOpen) return;
  state.mobileOpen = false;
  updateMobileDrawer();
  if (!fromPopstate && window.history.state?.flOverlay === 'mobile-nav') {
    window.history.back();
  }
}

export function initNavigation() {
  const page = state.view;
  const reloaded = isPageReload();

  // 1. Always control scroll restoration so reloads start cleanly at the top
  try {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  } catch {
    // Ignore restrictions
  }

  if (reloaded) {
    // On ANY page reload, clear #hash (such as #contact) and jump to the top
    if (window.location.hash) {
      stripHashFromUrl();
    }
    forceScrollTop();
    window.addEventListener('load', forceScrollTop, { once: true });
  } else if (page === 'home' && window.location.hash === '#contact') {
    // Cross-page jump to Contact Us: scroll there, then clean URL hash so future
    // reloads land at the top of Home instead of jumping back to Contact Us.
    window.requestAnimationFrame(() => {
      scrollToContactCleanly();
    });
  } else if (!window.location.hash) {
    forceScrollTop();
  }

  // Ensure bfcache restores never stay locked behind a stale overlay
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      state.mobileOpen = false;
      state.waWidgetOpen = false;
      updateMobileDrawer();
    }
  });

  // 2. Unified click handler for Mobile Drawer, Home refresh, Contact scroll & Back icon
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Header mobile menu toggle button
    if (target.closest('#mobile-menu-toggle')) {
      if (state.mobileOpen) closeMobileDrawer(false);
      else openMobileDrawer();
      return;
    }

    // Icon-only Back symbol on subpages
    const backBtn = target.closest('[data-action="go-back"]');
    if (backBtn) {
      e.preventDefault();
      if (state.mobileOpen) closeMobileDrawer(true);
      const cameFromSameOrigin =
        document.referrer &&
        document.referrer.startsWith(window.location.origin) &&
        window.history.length > 1;
      if (cameFromSameOrigin) {
        window.history.back();
      } else {
        window.location.href = '/index.html';
      }
      return;
    }

    // Intercept links to #contact while already on Home so URL never retains #contact
    const link = target.closest('a[href]');
    if (link instanceof HTMLAnchorElement) {
      const rawHref = link.getAttribute('href') || '';

      if (
        page === 'home' &&
        (rawHref === '#contact' || rawHref === '/index.html#contact')
      ) {
        e.preventDefault();
        if (state.mobileOpen) closeMobileDrawer(false);
        window.requestAnimationFrame(() => {
          scrollToContactCleanly();
        });
        return;
      }

      // Clicking Home / Brand Logo while already on Home: refresh cleanly to top of Home
      if (
        page === 'home' &&
        (rawHref === '/index.html' || rawHref === '/' || rawHref === 'index.html')
      ) {
        e.preventDefault();
        if (state.mobileOpen) closeMobileDrawer(true);
        stripHashFromUrl();
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        if (window.location.search) {
          window.location.href = '/index.html';
        } else {
          window.location.reload();
        }
        return;
      }

      // Close mobile drawer when clicking any other navigation link inside it
      if (state.mobileOpen && link.closest('#mobile-drawer')) {
        state.mobileOpen = false;
        updateMobileDrawer();
      }
    }
  });

  // 3. Close mobile menu on backdrop click, Escape key, or desktop viewport resize
  window.addEventListener('fl:close-overlays', () => {
    if (state.mobileOpen) {
      closeMobileDrawer(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.mobileOpen) {
      closeMobileDrawer(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && state.mobileOpen) {
      closeMobileDrawer(false);
    }
  });

  // 4. Set up clean browser/mobile Back navigation guards
  try {
    const cleanUrl = window.location.pathname + window.location.search;
    if (page === 'home') {
      if (!window.history.state || !window.history.state.flHomeGuard) {
        window.history.replaceState({ flHomeRoot: true }, '', cleanUrl);
        window.history.pushState({ flHomeGuard: true }, '', cleanUrl);
      }
    } else {
      const cameFromSameOrigin =
        document.referrer &&
        document.referrer.startsWith(window.location.origin) &&
        window.history.length > 1;

      if (!cameFromSameOrigin && !window.history.state?.flSubpageGuard) {
        window.history.replaceState({ flGoHomeOnBack: true }, '', cleanUrl);
        window.history.pushState({ flSubpageGuard: true }, '', cleanUrl);
      }
    }
  } catch {
    // Ignore history API restrictions in sandboxed contexts
  }

  // 5. Handle Mobile & Chrome Back button presses via popstate
  window.addEventListener('popstate', (e) => {
    // First priority: close Mobile menu if open
    if (state.mobileOpen) {
      closeMobileDrawer(true);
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
