// ==========================================================================
// main.js — Flavor Land Food Solutions Entry Point
// Connects each section module to index.html cleanly.
// ==========================================================================

import { initNavigation } from './navigation.js';
import { initHeroSlideshow } from './hero.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { initMenuSection, renderFullMenuPage } from './menu.js';
import { initGallerySection, renderFullGalleryPage } from './gallery.js';
import { initContactSection } from './contact.js';
import { initAdminDashboard } from './admin.js';

// Set Footer Copyright Year
const yearEl = document.getElementById('footer-year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Initialize all section modules
initNavigation();
initHeroSlideshow();
syncCustomServicesToDOM();
renderFullServicesPage();
initMenuSection();
renderFullMenuPage();
initGallerySection();
renderFullGalleryPage();
initContactSection();
initAdminDashboard();
