// ==========================================================================
// navigation.js — Fixed Header Dropdowns, Scroll Polish, Mobile Drawer & Back Nav
// - Desktop dropdowns for Our Profile & Services work via hover, click, & keyboard
// - Fixed header + fixed mobile accordion drawer always open at ANY scroll depth
// - Reloading ANY page scrolls cleanly to the top
// - Clicking Home / Flavor Land logo on Home cleanly refreshes to top of Home
// - Subpage Back icon buttons step back through browser history to Home
// - Opening the Header mobile menu locks all background interaction until closed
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

function scrollToSectionCleanly(sectionId) {
  const targetEl = document.getElementById(sectionId);
  if (targetEl) {
    const headerHeight = 76;
    const top =
      targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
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

function syncHeaderScrollState() {
  const header = document.querySelector('header.site-header');
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 12);
}

function closeAllDesktopDropdowns() {
  document.querySelectorAll('.nav-dropdown.is-open').forEach((dd) => {
    dd.classList.remove('is-open');
    const btn = dd.querySelector('[data-dropdown-toggle]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}

export function updateMobileDrawer() {
  const drawer = document.getElementById('mobile-drawer');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  if (drawer) {
    drawer.classList.toggle('hidden', !state.mobileOpen);
    drawer.setAttribute('aria-hidden', state.mobileOpen ? 'false' : 'true');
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

  // 1. Control scroll restoration so reloads start cleanly at the top
  try {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  } catch {
    // Ignore restrictions
  }

  if (reloaded) {
    if (window.location.hash) {
      stripHashFromUrl();
    }
    forceScrollTop();
    window.addEventListener('load', forceScrollTop, { once: true });
  } else if (page === 'home' && window.location.hash === '#contact') {
    window.requestAnimationFrame(() => {
      scrollToSectionCleanly('contact');
    });
  } else if (!window.location.hash) {
    forceScrollTop();
  }

  syncHeaderScrollState();
  window.addEventListener('scroll', syncHeaderScrollState, { passive: true });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      state.mobileOpen = false;
      state.waWidgetOpen = false;
      closeAllDesktopDropdowns();
      updateMobileDrawer();
    }
  });

  // 2. Unified click handler for Desktop Dropdowns, Mobile Accordions, Drawer & Back Nav
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Desktop dropdown toggle button
    const ddToggle = target.closest('[data-dropdown-toggle]');
    if (ddToggle) {
      e.preventDefault();
      const parentDd = ddToggle.closest('.nav-dropdown');
      const wasOpen = parentDd?.classList.contains('is-open');
      closeAllDesktopDropdowns();
      if (parentDd && !wasOpen) {
        parentDd.classList.add('is-open');
        ddToggle.setAttribute('aria-expanded', 'true');
      }
      return;
    }

    // Close open desktop dropdowns when clicking outside them
    if (!target.closest('.nav-dropdown')) {
      closeAllDesktopDropdowns();
    }

    // Mobile drawer accordion toggle for Our Profile / Services
    const accBtn = target.closest('[data-mobile-acc]');
    if (accBtn) {
      e.preventDefault();
      const acc = accBtn.closest('.mobile-acc');
      const panel = acc?.querySelector('.mobile-acc-panel');
      if (acc && panel) {
        const nextOpen = !acc.classList.contains('is-open');
        acc.classList.toggle('is-open', nextOpen);
        panel.classList.toggle('hidden', !nextOpen);
        accBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      }
      return;
    }

    // Header mobile menu toggle button — works at EVERY scroll depth
    const toggleBtn = target.closest('#mobile-menu-toggle');
    if (toggleBtn) {
      e.preventDefault();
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

    // Intercept links to #contact while already on Home
    const link = target.closest('a[href]');
    if (link instanceof HTMLAnchorElement) {
      const rawHref = link.getAttribute('href') || '';

      if (
        page === 'home' &&
        (rawHref === '#contact' || rawHref === '/index.html#contact')
      ) {
        e.preventDefault();
        closeAllDesktopDropdowns();
        if (state.mobileOpen) {
          closeMobileDrawer(true);
        }
        window.requestAnimationFrame(() => {
          scrollToSectionCleanly('contact');
        });
        return;
      }

      // Clicking Home / Brand Logo while already on Home: refresh cleanly to top
      if (
        page === 'home' &&
        (rawHref === '/index.html' || rawHref === '/' || rawHref === 'index.html')
      ) {
        e.preventDefault();
        closeAllDesktopDropdowns();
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

      // Close drawer / dropdown when navigating to another page
      if (state.mobileOpen && link.closest('#mobile-drawer')) {
        state.mobileOpen = false;
        updateMobileDrawer();
      }
      closeAllDesktopDropdowns();
    }
  });

  // 3. Close overlays & dropdowns on backdrop click, Escape key, or desktop resize
  window.addEventListener('fl:close-overlays', () => {
    closeAllDesktopDropdowns();
    if (state.mobileOpen) {
      closeMobileDrawer(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDesktopDropdowns();
      if (state.mobileOpen) {
        closeMobileDrawer(false);
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1080 && state.mobileOpen) {
      closeMobileDrawer(false);
    }
  });

  // 4. Clean browser/mobile Back navigation guards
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
    if (state.mobileOpen) {
      closeMobileDrawer(true);
      return;
    }

    if (state.waWidgetOpen) {
      closeWhatsappWidget(true);
      return;
    }

    if (state.lightboxIndex !== null) {
      state.lightboxIndex = null;
      const lb = document.getElementById('lightbox-root');
      if (lb) lb.innerHTML = '';
      return;
    }

    if (page !== 'home' && e.state?.flGoHomeOnBack) {
      window.location.href = '/index.html';
      return;
    }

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
