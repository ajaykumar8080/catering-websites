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
import { initNewsEventsCarousel, initCareerForm, initLocationMap } from './home-extras.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { initGallerySection } from './gallery.js';
import { initContactSection } from './contact.js';
import { initAdminDashboard, renderAdminDashboard } from './admin.js';
import { initScrollAnimations } from './animations.js';

const safeRun = (fn) => {
  try {
    fn();
  } catch (err) {
    console.error('[FlavorLand init]', err);
  }
};

// 0. Ensure 2-second brand intro dismisses reliably on initial Home launch
if (state.view === 'home') {
  safeRun(initBrandIntro);
}

// 1. Render shared header (with dropdowns), mobile accordion drawer & corporate footer
safeRun(initSharedLayout);

// 2. Shared interactive modules across all pages
safeRun(initNavigation);
safeRun(syncCustomServicesToDOM);
safeRun(initWhatsappWidget);
safeRun(initScrollAnimations);

// 3. Page-specific modules based on <body data-page="...">
if (state.view === 'home') {
  safeRun(initHeroSlideshow);
  safeRun(initNewsEventsCarousel);
  safeRun(initContactSection);
  safeRun(initLocationMap);
} else if (state.view === 'services') {
  safeRun(renderFullServicesPage);
} else if (state.view === 'gallery') {
  safeRun(initGallerySection);
} else if (state.view === 'career') {
  safeRun(initCareerForm);
} else if (state.view === 'admin') {
  safeRun(initAdminDashboard);
  safeRun(renderAdminDashboard);
}
