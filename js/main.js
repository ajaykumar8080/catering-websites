// ==========================================================================
// main.js — Flavor Land Food Solutions Multi-Page Entry Point
// Initializes shared header/footer layout, navigation, WhatsApp launcher,
// and page-specific modules based on <body data-page="...">.
// ==========================================================================

import { state } from './store.js';
import { initSharedLayout } from './layout.js';
import { initNavigation } from './navigation.js';
import { initWhatsappWidget } from './whatsapp-widget.js';
import { initHeroSlideshow } from './hero.js';
import { initBrandIntro } from './intro.js';
import { initNewsEventsCarousel, initCareerForm } from './home-extras.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { initGallerySection } from './gallery.js';
import { initContactSection } from './contact.js';
import { initAdminDashboard, renderAdminDashboard } from './admin.js';

// 1. Render shared header (with dropdowns), mobile accordion drawer & corporate footer
initSharedLayout();

// 2. Shared interactive modules across all pages
initNavigation();
syncCustomServicesToDOM();
initWhatsappWidget();

// 3. Page-specific modules based on <body data-page="...">
if (state.view === 'home') {
  initBrandIntro();
  initHeroSlideshow();
  initNewsEventsCarousel();
  initContactSection();
} else if (state.view === 'services') {
  renderFullServicesPage();
} else if (state.view === 'gallery') {
  initGallerySection();
} else if (state.view === 'career') {
  initCareerForm();
} else if (state.view === 'admin') {
  initAdminDashboard();
  renderAdminDashboard();
}
