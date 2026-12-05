// ==========================================================================
// navigation.js — Page Switching, Mobile Drawer & Contact Scrolling
// Shows or hides the section views defined in index.html.
// ==========================================================================

import { ICONS, state } from './store.js';
import { renderFullServicesPage } from './services.js';
import { renderFullMenuPage } from './menu.js';
import { renderFullGalleryPage, renderLightbox } from './gallery.js';
import { prefillContactService } from './contact.js';
import { renderAdminDashboard } from './admin.js';

const VIEW_IDS = {
  home: 'view-home',
  services: 'view-services',
  menu: 'view-menu',
  gallery: 'view-gallery',
  about: 'view-about',
  admin: 'view-admin',
};

function updateHeaderAndDrawer() {
  document.querySelectorAll('[data-nav-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-nav-view') === state.view);
  });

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

export function showView(viewName, options = {}) {
  if (!VIEW_IDS[viewName]) return;

  if (viewName === 'menu') {
    state.menuCategory = options.category || 'All';
  }

  state.view = viewName;
  state.mobileOpen = false;
  state.lightboxIndex = null;
  renderLightbox();

  // Show only the selected page section in index.html
  Object.entries(VIEW_IDS).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', key !== viewName);
  });

  updateHeaderAndDrawer();

  // Refresh dynamic page content when opened
  if (viewName === 'services') renderFullServicesPage();
  if (viewName === 'menu') renderFullMenuPage();
  if (viewName === 'gallery') renderFullGalleryPage();
  if (viewName === 'admin') renderAdminDashboard();

  if (!options.skipScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function navigateToContact(serviceTitle) {
  if (serviceTitle) {
    prefillContactService(serviceTitle);
  }
  state.mobileOpen = false;

  if (state.view !== 'home') {
    showView('home', { skipScroll: true });
    window.setTimeout(() => {
      document
        .getElementById('contact')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return;
  }

  updateHeaderAndDrawer();
  document
    .getElementById('contact')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function initNavigation() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Header / Footer view links
    const navBtn = target.closest('[data-nav-view]');
    if (navBtn) {
      showView(navBtn.getAttribute('data-nav-view'));
      return;
    }

    // Mobile drawer toggle
    if (target.closest('#mobile-menu-toggle')) {
      state.mobileOpen = !state.mobileOpen;
      updateHeaderAndDrawer();
      return;
    }

    // Home Menu preview meal buttons
    const openMenuCat = target.closest('[data-open-menu-cat]');
    if (openMenuCat) {
      showView('menu', { category: openMenuCat.getAttribute('data-open-menu-cat') });
      return;
    }

    // Service card "Enquire" button
    const enquireSrv = target.closest('[data-enquire-service]');
    if (enquireSrv) {
      navigateToContact(enquireSrv.getAttribute('data-enquire-service'));
      return;
    }

    // General navigation actions
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'go-home') showView('home');
    else if (action === 'open-services') showView('services');
    else if (action === 'open-menu') showView('menu');
    else if (action === 'open-gallery') showView('gallery');
    else if (action === 'open-about') showView('about');
    else if (action === 'go-contact') navigateToContact();
  });

  updateHeaderAndDrawer();
}
