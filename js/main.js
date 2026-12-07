// ==========================================================================
// main.js — Flavor Land Food Solutions Multi-Page Entry Point
// Automatically initializes the modules needed for whichever HTML page is open.
// ==========================================================================

import { state } from './store.js';
import { initNavigation } from './navigation.js';
import { initWhatsappWidget } from './whatsapp-widget.js';
import { initHeroSlideshow } from './hero.js';
import { initBrandIntro } from './intro.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { initMenuSection } from './menu.js';
import { initEventPackagesPage } from './event-packages.js';
import { initGallerySection } from './gallery.js';
import { initContactSection } from './contact.js';
import { initAdminDashboard, renderAdminDashboard } from './admin.js';

// Set Footer Copyright Year on every page
const yearEl = document.getElementById('footer-year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Shared modules across all pages
initNavigation();
syncCustomServicesToDOM();
initWhatsappWidget();

// Page-specific modules based on <body data-page="...">
if (state.view === 'home') {
  initBrandIntro();
  initHeroSlideshow();
  initContactSection();
} else if (state.view === 'services') {
  renderFullServicesPage();
} else if (state.view === 'menu') {
  initMenuSection();
} else if (state.view === 'packages') {
  initEventPackagesPage();
} else if (state.view === 'gallery') {
  initGallerySection();
} else if (state.view === 'admin') {
  initAdminDashboard();
  renderAdminDashboard();
}
