// ==========================================================================
// store.js — Shared App State, LocalStorage & Helper Utilities
// ==========================================================================

import {
  COMPANY_INFO,
  INITIAL_ENQUIRIES,
  INITIAL_MENU_ITEMS,
  INITIAL_SERVICES,
} from './data.js';

export const STORAGE_KEYS = {
  menu: 'flavorland_menu_v1',
  services: 'flavorland_services_v2',
  enquiries: 'flavorland_enquiries_v1',
};

// Safely escape user-provided text before inserting into HTML
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hasStoredData(key) {
  try {
    return Boolean(localStorage.getItem(key));
  } catch {
    return false;
  }
}

export function loadStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

export function saveStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// Reusable Inline SVG Icons
export const ICONS = {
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
  whatsapp:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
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
  menuBars:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
};

// Shared App State
export const state = {
  view: 'home', // 'home' | 'services' | 'menu' | 'gallery' | 'about' | 'admin'
  mobileOpen: false,

  // Data persisted in localStorage
  menuItems: loadStore(STORAGE_KEYS.menu, INITIAL_MENU_ITEMS),
  services: loadStore(STORAGE_KEYS.services, INITIAL_SERVICES),
  enquiries: loadStore(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES),
  servicesCustomized: hasStoredData(STORAGE_KEYS.services),

  // Quote shortlist & Contact state
  shortlist: [],
  prefilledService: INITIAL_SERVICES[0].title,
  quoteIndex: 0,

  // Full Menu page filters
  menuCategory: 'All',
  menuCuisine: 'All',
  menuDietary: 'All',
  menuSearch: '',

  // Full Gallery page state
  galleryCategory: 'All',
  lightboxIndex: null,

  // Admin dashboard state
  adminTab: 'enquiries',
  adminStatusFilter: 'All',
  adminMenuSearch: '',
  adminConfirmReset: false,
  adminMenuFormOpen: false,
  adminEditingMenuId: null,
  adminServiceFormOpen: false,
  adminEditingServiceId: null,
};

export function persistAll() {
  saveStore(STORAGE_KEYS.menu, state.menuItems);
  saveStore(STORAGE_KEYS.services, state.services);
  saveStore(STORAGE_KEYS.enquiries, state.enquiries);
}

// Build a pre-filled WhatsApp enquiry URL
export function buildWhatsappLink(data = {}) {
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
