// ==========================================================================
// store.js — Shared App State, LocalStorage & WhatsApp Message Builders
// ==========================================================================

import {
  COMPANY_INFO,
  INITIAL_ENQUIRIES,
  INITIAL_MENU_ITEMS,
  INITIAL_SERVICES,
} from './data.js';
import {
  INITIAL_EVENT_PACKAGES,
  INITIAL_OCCASIONS,
} from './event-packages-data.js';

export const STORAGE_KEYS = {
  menu: 'flavorland_menu_v2',
  services: 'flavorland_services_v2',
  enquiries: 'flavorland_enquiries_v1',
  shortlist: 'flavorland_shortlist_v1',
  occasions: 'flavorland_occasions_v2',
  packages: 'flavorland_packages_v2',
  packageQuote: 'flavorland_package_quote_v1',
  quotePackages: 'flavorland_quote_packages_v1',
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

export function removeStore(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

// Reusable Inline SVG Icons
export const ICONS = {
  arrowLeft:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  arrowRight:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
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
  phone:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  whatsapp:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  whatsappLogo:
    '<svg width="28" height="28" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.47 1.72 6.41L3.1 29.06l6.82-1.79a12.76 12.76 0 0 0 6.08 1.54h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.73 12.73 0 0 0 16.004 3.2Zm0 23.44h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.05 1.06 1.08-3.95-.25-.4a10.6 10.6 0 0 1-1.63-5.64c0-5.86 4.77-10.63 10.65-10.63 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.12 7.52c0 5.87-4.78 10.63-10.63 10.63Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.02 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.31 3.31.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z"/></svg>',
  edit:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>',
  trash:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  reset:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
  sliders:
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>',
  star:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"/></svg>',
  chevLeft:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  chevRight:
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  menuBars:
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
};

// Shared App State (synced across all HTML pages via localStorage)
export const state = {
  view: document.body?.dataset?.page || 'home',
  mobileOpen: false,
  waWidgetOpen: false,

  // Data persisted in localStorage
  menuItems: loadStore(STORAGE_KEYS.menu, INITIAL_MENU_ITEMS),
  services: loadStore(STORAGE_KEYS.services, INITIAL_SERVICES),
  enquiries: loadStore(STORAGE_KEYS.enquiries, INITIAL_ENQUIRIES),
  shortlist: loadStore(STORAGE_KEYS.shortlist, []),
  occasions: loadStore(STORAGE_KEYS.occasions, INITIAL_OCCASIONS),
  eventPackages: loadStore(STORAGE_KEYS.packages, INITIAL_EVENT_PACKAGES),
  packageQuote: loadStore(STORAGE_KEYS.packageQuote, null),
  quotePackages: loadStore(STORAGE_KEYS.quotePackages, []),
  servicesCustomized: hasStoredData(STORAGE_KEYS.services),

  // Contact state
  prefilledService: INITIAL_SERVICES[0].title,
  quoteIndex: 0,

  // Full Menu page filters
  menuCategory: 'All',
  menuCuisine: 'All',
  menuDietary: 'All',
  menuSearch: '',
  menuVisibleCount: 60,

  // Full Gallery page state
  galleryCategory: 'All',
  lightboxIndex: null,

  // Admin dashboard state
  adminTab: 'enquiries',
  adminStatusFilter: 'All',
  adminMenuSearch: '',
  adminMenuVisibleCount: 60,
  adminConfirmReset: false,
  adminMenuFormOpen: false,
  adminEditingMenuId: null,
  adminServiceFormOpen: false,
  adminEditingServiceId: null,
  // Admin Event Packages & Occasions state
  adminOccasionFormOpen: false,
  adminEditingOccasionId: null,
  adminPackageFormOpen: false,
  adminEditingPackageId: null,
  adminPackageOccasionFilter: 'All',
  adminPackageDishSearch: '',
  adminPackageDraftDishIds: [],
  adminOccasionImageDataUrl: '',
  adminPackageImageDataUrl: '',
};

export function persistAll() {
  saveStore(STORAGE_KEYS.menu, state.menuItems);
  saveStore(STORAGE_KEYS.services, state.services);
  saveStore(STORAGE_KEYS.enquiries, state.enquiries);
  saveStore(STORAGE_KEYS.shortlist, state.shortlist);
  saveStore(STORAGE_KEYS.occasions, state.occasions);
  saveStore(STORAGE_KEYS.packages, state.eventPackages);
}

export function persistShortlist() {
  saveStore(STORAGE_KEYS.shortlist, state.shortlist);
}

export function persistPackageQuote(quoteObj) {
  state.packageQuote = quoteObj;
  if (quoteObj) {
    saveStore(STORAGE_KEYS.packageQuote, quoteObj);
  } else {
    removeStore(STORAGE_KEYS.packageQuote);
  }
}

export function persistQuotePackages(list) {
  state.quotePackages = Array.isArray(list) ? list : [];
  saveStore(STORAGE_KEYS.quotePackages, state.quotePackages);
  // Keep latest packageQuote synced for single-package consumers
  persistPackageQuote(
    state.quotePackages.length > 0
      ? state.quotePackages[state.quotePackages.length - 1]
      : null
  );
}

// Build a pre-filled WhatsApp enquiry link asking about a specific catering service
export function buildServiceWhatsappLink(serviceTitle, recipientDigits, recipientName) {
  const digits = recipientDigits || COMPANY_INFO.primaryWhatsappDigits;
  const greeting = recipientName
    ? `Hello ${recipientName},`
    : 'Hello Flavor Land Food Solutions,';
  const lines = [
    greeting,
    `I would like to enquire about *${serviceTitle}* services.`,
    'Please share your Veg / Non-Veg menu options, per-plate pricing, and availability.',
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

// Build a pre-filled WhatsApp enquiry link from Contact Form & Event Package details
export function buildWhatsappLink(data = {}, recipientDigits) {
  const digits = recipientDigits || COMPANY_INFO.primaryWhatsappDigits;
  const service = data.serviceType || state.prefilledService;
  const quoteList =
    Array.isArray(data.quotePackages) && data.quotePackages.length > 0
      ? data.quotePackages
      : state.quotePackages.length > 0
        ? state.quotePackages
        : data.packageQuote || state.packageQuote
          ? [data.packageQuote || state.packageQuote]
          : [];

  const firstPkg = quoteList[0] || null;
  const allDishNames =
    data.selectedDishes && data.selectedDishes.length > 0
      ? data.selectedDishes
      : Array.from(
          new Set(
            quoteList.flatMap((q) =>
              (q.dishEntries || []).length > 0
                ? q.dishEntries.map((e) =>
                    e.qty && e.qty > 1 ? `${e.name} (x${e.qty})` : e.name
                  )
                : q.dishNames || []
            )
          )
        );

  const packageSummaryLines = quoteList.map((q, idx) => {
    const qtyCount = q.dishNames ? q.dishNames.length : 0;
    const est = q.estimatedTotal ? ` · Est. ${q.estimatedTotal}` : '';
    return `${idx + 1}. ${q.packageName} (${q.occasionName} · ${q.dietaryPreference} · ${q.guestCount} · ${qtyCount} dishes${est})`;
  });

  const lines = [
    'Hello Flavor Land Food Solutions,',
    quoteList.length > 1
      ? `I would like a catering quotation for *${quoteList.length} Event Packages*:`
      : firstPkg?.occasionName
        ? `I would like a catering quotation for *${firstPkg.occasionName}* (${firstPkg.packageName || service}).`
        : `I would like to enquire about *${service}* services.`,
    ...packageSummaryLines,
    data.name ? `Name: ${data.name}` : null,
    data.phone ? `Phone: ${data.phone}` : null,
    firstPkg?.mealTypes?.length ? `Meal Type: ${firstPkg.mealTypes.join(', ')}` : null,
    data.eventDate || firstPkg?.eventDate
      ? `Event / Start Date: ${data.eventDate || firstPkg?.eventDate}`
      : null,
    data.eventLocation || firstPkg?.eventLocation
      ? `Event Location: ${data.eventLocation || firstPkg?.eventLocation}`
      : null,
    data.guestCount || firstPkg?.guestCount
      ? `Estimated Guests: ${data.guestCount || firstPkg?.guestCount}`
      : null,
    allDishNames.length > 0
      ? `Selected Dishes (${allDishNames.length}): ${allDishNames.slice(0, 30).join(', ')}${allDishNames.length > 30 ? ` + ${allDishNames.length - 30} more` : ''}`
      : null,
    data.message ? `Details / Special Notes: ${data.message}` : null,
    'Please share your menu review and catering quotation.',
  ].filter(Boolean);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}
