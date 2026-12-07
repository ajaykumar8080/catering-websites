// ==========================================================================
// event-packages.js — Event Catering Suggestions & Event Packages Page
// 3-level flow with native URL & Browser/Mobile Back navigation:
//   1. All 32 Occasion Categories (searchable + group & dietary filters)
//   2. Occasion Packages List (Veg / Non-Veg / Both + Admin-configured budget filter,
//      full included dishes disclosure, View Full Menu, Customize Package, Add to Quote)
//   3. Individual Package Details (9-course menu, non-empty groups only)
//      + Interactive Package Customizer (add/remove dishes from 1,388-dish Food Menu,
//        per-dish quantity steppers, Veg/Non-Veg/Both, Meal Types, Guest Count,
//        live estimated quotation when Admin configures per-person rates)
//   4. Multi-Package Quotation Cart Bar + Review & Submit Enquiry Modal + WhatsApp
// ==========================================================================

import { HOSPITALITY_QUOTES, MEAL_CATEGORIES } from './data.js';
import {
  GUEST_COUNT_OPTIONS,
  computePackageDietary,
  resolvePackageMenu,
} from './event-packages-data.js';
import {
  ICONS,
  buildWhatsappLink,
  escapeHtml,
  persistAll,
  persistQuotePackages,
  persistShortlist,
  state,
} from './store.js';

const OCCASION_GROUPS = [
  { id: 'All', label: 'All Occasions' },
  {
    id: 'weddings',
    label: 'Weddings & Milestones',
    slugs: [
      'marriage-wedding',
      'wedding-reception',
      'engagement',
      'housewarming-gruhapravesam',
      'baby-shower-seemantham',
      'anniversary',
      'naming-ceremony',
      'cradle-ceremony',
    ],
  },
  {
    id: 'birthdays',
    label: 'Birthdays & Social',
    slugs: [
      'birthday-party',
      'kids-birthday-party',
      'family-get-together',
      'house-party',
      'bachelor-party',
      'retirement-party',
      'farewell-party',
    ],
  },
  {
    id: 'corporate',
    label: 'Corporate & Campus',
    slugs: [
      'corporate-events',
      'office-meetings',
      'college-functions',
      'school-functions',
      'graduation-party',
      'shop-opening-ceremony',
      'office-inauguration',
    ],
  },
  {
    id: 'festivals',
    label: 'Festivals & Traditional',
    slugs: [
      'religious-functions',
      'festival-celebrations',
      'diwali',
      'sankranti-pongal',
      'onam-sadya',
      'christmas-party',
      'new-year-party',
      'iftar-ramadan-party',
    ],
  },
  {
    id: 'outdoor',
    label: 'Outdoor & Large Scale',
    slugs: ['outdoor-catering', 'large-gatherings'],
  },
];

const MEAL_TYPE_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const DIETARY_OPTIONS = ['Veg', 'Non-Veg', 'Both'];
const BUDGET_FILTERS = [
  { id: 'All', label: 'All Budgets' },
  { id: 'under-400', label: 'Under ₹400 / person' },
  { id: '400-700', label: '₹400 – ₹700 / person' },
  { id: 'above-700', label: '₹700+ / person' },
];

// Local UI state for Event Packages page
const pkgUi = {
  occasionSlug: null,
  packageId: null,
  search: '',
  occasionGroup: 'All',
  directoryDietary: 'All',
  dietaryFilter: 'All',
  budgetFilter: 'All',

  // Customizer state (active when user opens a package or clicks "Customize Package")
  customizerOpen: false,
  customPackageId: null,
  selectedDishIds: [],
  dishQuantities: {},
  dietaryPreference: 'Veg',
  mealTypes: ['Lunch'],
  guestPreset: '100',
  customGuestCount: '',
  eventDate: '',
  eventLocation: '',
  specialRequirements: '',

  // Existing Food Menu picker filters inside customizer
  pickerSearch: '',
  pickerCategory: 'All',
  pickerDiet: 'All',
  pickerVisibleCount: 24,

  // Multi-Package Quote Modal & Toast
  quoteModalOpen: false,
  quoteFormError: '',
  quoteSubmittedEnquiry: null,
  toastMessage: '',
  toastTimer: null,
};

function formatNumber(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return String(n ?? '');
  return num.toLocaleString('en-IN');
}

function normalizeDietaryLabel(val) {
  if (val === 'Mixed' || val === 'Both') return 'Both';
  if (val === 'Non-Veg') return 'Non-Veg';
  return 'Veg';
}

function parseNumericPrice(priceText) {
  if (!priceText) return null;
  const cleaned = String(priceText).replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseGuestNumber(guestText) {
  const cleaned = String(guestText || '').replace(/,/g, '');
  const match = cleaned.match(/(\d+)/);
  if (!match) return null;
  const num = parseInt(match[1], 10);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function matchesBudget(priceText, budgetFilter) {
  if (budgetFilter === 'All') return true;
  const price = parseNumericPrice(priceText);
  if (price === null) return false;
  if (budgetFilter === 'under-400') return price < 400;
  if (budgetFilter === '400-700') return price >= 400 && price <= 700;
  if (budgetFilter === 'above-700') return price > 700;
  return true;
}

function getActiveOccasions() {
  return state.occasions.filter((o) => o.active !== false);
}

function getActivePackagesForOccasion(occasionId) {
  return state.eventPackages.filter(
    (p) => p.occasionId === occasionId && p.active !== false
  );
}

function findOccasionBySlug(slug) {
  return getActiveOccasions().find((o) => o.slug === slug) || null;
}

function findPackageById(id) {
  return state.eventPackages.find((p) => p.id === id && p.active !== false) || null;
}

function isPackageInQuote(packageId) {
  return state.quotePackages.some((q) => q.packageId === packageId);
}

function showToast(msg) {
  pkgUi.toastMessage = msg;
  if (pkgUi.toastTimer) window.clearTimeout(pkgUi.toastTimer);
  renderQuoteCartUI();
  pkgUi.toastTimer = window.setTimeout(() => {
    pkgUi.toastMessage = '';
    renderQuoteCartUI();
  }, 3200);
}

function readUrlIntoState() {
  const params = new URLSearchParams(window.location.search);
  const pkgParam = params.get('package');
  const occParam = params.get('occasion');
  const customizeParam = params.get('customize') === '1';

  if (pkgParam) {
    const foundPkg = findPackageById(pkgParam);
    if (foundPkg) {
      const occ = state.occasions.find((o) => o.id === foundPkg.occasionId);
      pkgUi.packageId = foundPkg.id;
      pkgUi.occasionSlug = occ ? occ.slug : occParam;
      if (pkgUi.customPackageId !== foundPkg.id) {
        initCustomizerForPackage(foundPkg);
      }
      pkgUi.customizerOpen = customizeParam;
      return;
    }
  }

  pkgUi.packageId = null;
  pkgUi.customizerOpen = false;
  if (occParam && findOccasionBySlug(occParam)) {
    pkgUi.occasionSlug = occParam;
  } else {
    pkgUi.occasionSlug = null;
  }
}

function initCustomizerForPackage(pkg) {
  const { dishes } = resolvePackageMenu(pkg.dishIds, state.menuItems);
  const resolvedDiet = normalizeDietaryLabel(
    computePackageDietary(dishes, pkg.dietary || 'Veg')
  );
  pkgUi.customPackageId = pkg.id;
  pkgUi.selectedDishIds = dishes.map((d) => d.id);
  pkgUi.dishQuantities = {};
  dishes.forEach((d) => {
    pkgUi.dishQuantities[d.id] = 1;
  });
  pkgUi.dietaryPreference = resolvedDiet;
  pkgUi.mealTypes =
    Array.isArray(pkg.mealTypes) && pkg.mealTypes.length > 0
      ? [...pkg.mealTypes]
      : ['Lunch'];

  // Pick nearest guest count preset >= minGuests
  const minG = Number(pkg.minGuests) || 50;
  const presetMatch =
    GUEST_COUNT_OPTIONS.find(
      (opt) => parseInt(opt.replace(/[^\d]/g, ''), 10) >= minG
    ) || '100';
  pkgUi.guestPreset = presetMatch;
  pkgUi.customGuestCount = '';
  pkgUi.eventDate = '';
  pkgUi.eventLocation = '';
  pkgUi.specialRequirements = '';
  pkgUi.pickerSearch = '';
  pkgUi.pickerCategory = 'All';
  pkgUi.pickerDiet = 'All';
  pkgUi.pickerVisibleCount = 24;
}

function navigatePackageUrl(
  { occasionSlug = null, packageId = null, customize = false },
  replace = false
) {
  const params = new URLSearchParams();
  if (occasionSlug) params.set('occasion', occasionSlug);
  if (packageId) params.set('package', packageId);
  if (packageId && customize) params.set('customize', '1');

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;

  try {
    if (replace) {
      window.history.replaceState({ flPkgView: true }, '', nextUrl);
    } else {
      window.history.pushState({ flPkgView: true }, '', nextUrl);
    }
  } catch {
    // Ignore history API restrictions
  }
}

function scrollToPageTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
}

function renderDietIndicator(rawDietary) {
  const dietary = normalizeDietaryLabel(rawDietary);
  if (dietary === 'Both') {
    return `
      <span class="diet-mark" title="Veg & Non-Veg (Both)">
        <span class="diet-box" aria-hidden="true"><span class="diet-dot"></span></span>
        <span class="diet-box non-veg" aria-hidden="true"><span class="diet-dot"></span></span>
        <span>Both</span>
      </span>
    `;
  }
  const isNonVeg = dietary === 'Non-Veg';
  return `
    <span class="diet-mark">
      <span class="diet-box ${isNonVeg ? 'non-veg' : ''}" aria-hidden="true"><span class="diet-dot"></span></span>
      <span>${escapeHtml(dietary)}</span>
    </span>
  `;
}

function buildQuoteEntryFromPackage(pkg, useCustomizerState = false) {
  const occ = state.occasions.find((o) => o.id === pkg.occasionId) || null;
  const activeDishIds =
    useCustomizerState && pkgUi.customPackageId === pkg.id
      ? pkgUi.selectedDishIds
      : pkg.dishIds;
  const { dishes } = resolvePackageMenu(activeDishIds, state.menuItems);
  const resolvedDiet = normalizeDietaryLabel(
    computePackageDietary(dishes, pkg.dietary)
  );

  const quantities =
    useCustomizerState && pkgUi.customPackageId === pkg.id
      ? pkgUi.dishQuantities
      : {};
  const dishEntries = dishes.map((d) => ({
    id: d.id,
    name: d.name,
    dietary: d.dietary,
    qty: Math.max(1, Number(quantities[d.id]) || 1),
  }));
  const dishNames = dishEntries.map((e) =>
    e.qty > 1 ? `${e.name} (x${e.qty})` : e.name
  );

  const defaultGuestPreset =
    GUEST_COUNT_OPTIONS.find(
      (opt) => parseInt(opt.replace(/[^\d]/g, ''), 10) >= (Number(pkg.minGuests) || 50)
    ) || '100';
  const effectiveGuestsRaw =
    useCustomizerState && pkgUi.customPackageId === pkg.id
      ? pkgUi.customGuestCount.trim() || pkgUi.guestPreset || defaultGuestPreset
      : defaultGuestPreset;
  const guestCountText = /guest/i.test(effectiveGuestsRaw)
    ? effectiveGuestsRaw
    : `${effectiveGuestsRaw} guests`;

  const perPersonPrice = parseNumericPrice(pkg.price);
  const numericGuests = parseGuestNumber(effectiveGuestsRaw);
  const estimatedTotal =
    perPersonPrice && numericGuests
      ? `₹${formatNumber(Math.round(perPersonPrice * numericGuests))}`
      : '';

  const isCustomized =
    useCustomizerState &&
    pkgUi.customPackageId === pkg.id &&
    (activeDishIds.length !== pkg.dishIds.length ||
      activeDishIds.some((id, idx) => id !== pkg.dishIds[idx]) ||
      dishEntries.some((e) => e.qty > 1));

  return {
    occasionId: occ?.id || pkg.occasionId,
    occasionSlug: occ?.slug || '',
    occasionName: occ?.name || 'Event Catering',
    defaultService: occ?.defaultService || 'Events & Social Gatherings',
    packageId: pkg.id,
    packageName: pkg.name,
    packagePrice:
      pkg.price && String(pkg.price).trim() ? String(pkg.price).trim() : '',
    estimatedTotal,
    dietaryPreference:
      useCustomizerState && pkgUi.customPackageId === pkg.id
        ? normalizeDietaryLabel(pkgUi.dietaryPreference)
        : resolvedDiet,
    mealTypes:
      useCustomizerState &&
      pkgUi.customPackageId === pkg.id &&
      pkgUi.mealTypes.length > 0
        ? [...pkgUi.mealTypes]
        : pkg.mealTypes || ['Lunch'],
    guestCount: guestCountText,
    eventDate: useCustomizerState ? pkgUi.eventDate.trim() : '',
    eventLocation: useCustomizerState ? pkgUi.eventLocation.trim() : '',
    specialRequirements: useCustomizerState
      ? pkgUi.specialRequirements.trim()
      : '',
    dishIds: dishes.map((d) => d.id),
    dishEntries,
    dishNames,
    customized: isCustomized,
    savedAt: new Date().toISOString(),
  };
}

function syncShortlistFromQuotePackages() {
  const mergedDishes = Array.from(
    new Set(state.quotePackages.flatMap((q) => q.dishNames || []))
  );
  state.shortlist = mergedDishes;
  persistShortlist();
}

function addOrUpdateQuotePackage(entry) {
  const existingIdx = state.quotePackages.findIndex(
    (q) => q.packageId === entry.packageId
  );
  const nextList = [...state.quotePackages];
  if (existingIdx >= 0) {
    nextList[existingIdx] = entry;
  } else {
    nextList.push(entry);
  }
  persistQuotePackages(nextList);
  syncShortlistFromQuotePackages();
}

function removeQuotePackageById(packageId) {
  const nextList = state.quotePackages.filter((q) => q.packageId !== packageId);
  persistQuotePackages(nextList);
  syncShortlistFromQuotePackages();
}

// ==========================================================================
// VIEW 1: ALL 32 OCCASION CATEGORIES DIRECTORY
// ==========================================================================
function renderOccasionsDirectory() {
  const occasions = getActiveOccasions();
  const activePackages = state.eventPackages.filter((p) => p.active !== false);
  const q = pkgUi.search.trim().toLowerCase();

  // Check if any package across the catalog has Admin-configured pricing
  const anyConfiguredPrice = activePackages.some(
    (p) => parseNumericPrice(p.price) !== null
  );

  const groupDef = OCCASION_GROUPS.find((g) => g.id === pkgUi.occasionGroup);
  const filteredOccasions = occasions.filter((occ) => {
    if (groupDef && groupDef.slugs && !groupDef.slugs.includes(occ.slug)) {
      return false;
    }
    const occPackages = activePackages.filter((p) => p.occasionId === occ.id);
    if (pkgUi.directoryDietary !== 'All') {
      const hasMatchingDiet = occPackages.some((p) => {
        const { dishes } = resolvePackageMenu(p.dishIds, state.menuItems);
        return (
          normalizeDietaryLabel(computePackageDietary(dishes, p.dietary)) ===
          pkgUi.directoryDietary
        );
      });
      if (!hasMatchingDiet) return false;
    }
    if (anyConfiguredPrice && pkgUi.budgetFilter !== 'All') {
      const hasMatchingBudget = occPackages.some((p) =>
        matchesBudget(p.price, pkgUi.budgetFilter)
      );
      if (!hasMatchingBudget) return false;
    }
    if (!q) return true;
    const inOccasion =
      occ.name.toLowerCase().includes(q) ||
      occ.tagline.toLowerCase().includes(q) ||
      occ.description.toLowerCase().includes(q);
    const inPackages = occPackages.some(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    return inOccasion || inPackages;
  });

  // Surface matching packages directly when searching
  const matchingPackages = q
    ? activePackages
        .filter((p) => {
          const textMatch =
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q);
          if (!textMatch) return false;
          if (pkgUi.directoryDietary !== 'All') {
            const { dishes } = resolvePackageMenu(p.dishIds, state.menuItems);
            if (
              normalizeDietaryLabel(computePackageDietary(dishes, p.dietary)) !==
              pkgUi.directoryDietary
            ) {
              return false;
            }
          }
          if (
            anyConfiguredPrice &&
            pkgUi.budgetFilter !== 'All' &&
            !matchesBudget(p.price, pkgUi.budgetFilter)
          ) {
            return false;
          }
          return true;
        })
        .slice(0, 6)
    : [];

  return `
    <a
      href="/index.html"
      class="btn-icon-back"
      data-action="go-back"
      aria-label="Go back"
      title="Back"
    >
      ${ICONS.arrowLeft}
    </a>

    <div class="section-head">
      <div class="section-head-text">
        <p class="kicker">Event Catering Suggestions &middot; Event Packages</p>
        <h1 class="section-title">Perfect Menus for Every Occasion</h1>
      </div>
      <p class="section-subtitle">
        Explore our specially curated catering menus for your celebrations and special moments.
        Choose from ${occasions.length} occasion categories and ${activePackages.length} customizable
        packages built from our ${state.menuItems.length.toLocaleString('en-IN')}-dish kitchen repertoire.
      </p>
    </div>

    <div class="pkg-controls">
      <div class="segmented-group on-surface" role="tablist" aria-label="Filter occasions by category">
        ${OCCASION_GROUPS.map(
          (g) => `
            <button
              type="button"
              role="tab"
              aria-selected="${pkgUi.occasionGroup === g.id ? 'true' : 'false'}"
              class="seg-btn ${pkgUi.occasionGroup === g.id ? 'active-brand' : ''}"
              data-occ-group="${escapeHtml(g.id)}"
            >
              ${escapeHtml(g.label)}
            </button>
          `
        ).join('')}
      </div>

      <div class="pkg-search-row">
        <div class="search-box pkg-search-box">
          <span class="search-icon">${ICONS.search}</span>
          <input
            id="pkg-occasion-search"
            type="text"
            class="search-input"
            value="${escapeHtml(pkgUi.search)}"
            placeholder="Search wedding, birthday, bachelor party, Iftar, Onam, corporate..."
            aria-label="Search event occasions and packages"
          />
          <button
            type="button"
            class="search-clear ${pkgUi.search ? '' : 'hidden'}"
            data-action="clear-pkg-search"
            aria-label="Clear search"
          >
            ${ICONS.close}
          </button>
        </div>

        <div class="pkg-dir-filters">
          <div class="segmented-group on-surface" aria-label="Filter by dietary type">
            ${['All', ...DIETARY_OPTIONS]
              .map(
                (d) => `
                  <button
                    type="button"
                    class="seg-btn ${pkgUi.directoryDietary === d ? 'active-brand' : ''}"
                    data-dir-diet="${d}"
                  >
                    ${d === 'All' ? 'All Diets' : d}
                  </button>
                `
              )
              .join('')}
          </div>

          ${
            anyConfiguredPrice
              ? `
                <select id="pkg-dir-budget" class="field-input pkg-budget-select" aria-label="Filter by budget per person">
                  ${BUDGET_FILTERS.map(
                    (b) =>
                      `<option value="${b.id}" ${pkgUi.budgetFilter === b.id ? 'selected' : ''}>${escapeHtml(b.label)}</option>`
                  ).join('')}
                </select>
              `
              : ''
          }
        </div>
      </div>

      <div class="pkg-count-meta tabular-nums">
        <span>Showing <strong>${filteredOccasions.length}</strong> of ${occasions.length} occasions</span>
        ${
          pkgUi.search ||
          pkgUi.occasionGroup !== 'All' ||
          pkgUi.directoryDietary !== 'All' ||
          pkgUi.budgetFilter !== 'All'
            ? `<button type="button" class="pkg-reset-link" data-action="reset-occ-filters">Reset Filters</button>`
            : ''
        }
      </div>
    </div>

    ${
      matchingPackages.length > 0
        ? `
          <div class="pkg-quick-matches">
            <div class="pkg-quick-matches-head">
              Matching Packages (${matchingPackages.length})
            </div>
            <div class="pkg-quick-matches-grid">
              ${matchingPackages
                .map((pkg) => {
                  const occ = occasions.find((o) => o.id === pkg.occasionId);
                  const { dishes } = resolvePackageMenu(pkg.dishIds, state.menuItems);
                  const diet = normalizeDietaryLabel(
                    computePackageDietary(dishes, pkg.dietary)
                  );
                  return `
                    <button
                      type="button"
                      class="pkg-quick-match-card"
                      data-open-package="${escapeHtml(pkg.id)}"
                    >
                      <div class="pkg-quick-match-occ">${escapeHtml(occ?.name || 'Event Package')}</div>
                      <div class="pkg-quick-match-name">${escapeHtml(pkg.name)}</div>
                      <div class="pkg-quick-match-meta tabular-nums">
                        ${escapeHtml(diet)} &middot; ${dishes.length} Dishes &middot; ${formatNumber(pkg.minGuests)}–${formatNumber(pkg.maxGuests)} Guests${pkg.price ? ` &middot; ${escapeHtml(pkg.price)}` : ''}
                      </div>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    ${
      filteredOccasions.length === 0
        ? `
          <div class="empty-state">
            <h2 style="font-size:18px;font-weight:700;color:var(--text-900);">No matching occasions found</h2>
            <p style="margin-top:6px;font-size:14px;color:var(--text-600);">
              Try clearing your search or switching back to All Occasions.
            </p>
            <button type="button" class="btn btn-primary" style="margin-top:16px;" data-action="reset-occ-filters">
              Show All ${occasions.length} Occasions
            </button>
          </div>
        `
        : `
          <div class="occasions-grid">
            ${filteredOccasions
              .map((occ) => {
                const occPkgs = getActivePackagesForOccasion(occ.id);
                const diets = new Set(
                  occPkgs.map((p) => {
                    const { dishes } = resolvePackageMenu(p.dishIds, state.menuItems);
                    return normalizeDietaryLabel(
                      computePackageDietary(dishes, p.dietary)
                    );
                  })
                );
                const dietSummary =
                  diets.has('Both') || (diets.has('Veg') && diets.has('Non-Veg'))
                    ? 'Veg, Non-Veg & Both'
                    : diets.has('Non-Veg')
                      ? 'Non-Veg Options'
                      : 'Pure Veg Options';

                return `
                  <article class="occasion-card" data-open-occasion="${escapeHtml(occ.slug)}" tabindex="0" role="button" aria-label="View packages for ${escapeHtml(occ.name)}">
                    <div class="occasion-card-media">
                      <img src="${escapeHtml(occ.image)}" alt="${escapeHtml(occ.name)} catering" loading="lazy" referrerpolicy="no-referrer" />
                    </div>
                    <div class="occasion-card-body">
                      <div class="meta-line tabular-nums">
                        <span class="meta-code">${occPkgs.length} ${occPkgs.length === 1 ? 'Package' : 'Packages'}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span>${escapeHtml(dietSummary)}</span>
                      </div>
                      <h2 class="occasion-card-title">${escapeHtml(occ.name)}</h2>
                      <p class="occasion-card-desc">${escapeHtml(occ.tagline)}</p>
                      <div class="occasion-card-link">
                        <span>Explore Packages</span>
                        ${ICONS.arrowRight}
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        `
    }
  `;
}

// ==========================================================================
// VIEW 2: PACKAGES INSIDE A SELECTED OCCASION
// ==========================================================================
function renderOccasionPackages(occasion) {
  const allOccPackages = getActivePackagesForOccasion(occasion.id);
  const enriched = allOccPackages.map((pkg) => {
    const { dishes, groups } = resolvePackageMenu(pkg.dishIds, state.menuItems);
    const dietary = normalizeDietaryLabel(
      computePackageDietary(dishes, pkg.dietary)
    );
    return { pkg, dishes, groups, dietary };
  });

  const hasAnyConfiguredPrice = enriched.some(
    ({ pkg }) => parseNumericPrice(pkg.price) !== null
  );

  const filtered = enriched.filter(({ pkg, dietary }) => {
    if (pkgUi.dietaryFilter !== 'All' && dietary !== pkgUi.dietaryFilter) {
      return false;
    }
    if (
      hasAnyConfiguredPrice &&
      pkgUi.budgetFilter !== 'All' &&
      !matchesBudget(pkg.price, pkgUi.budgetFilter)
    ) {
      return false;
    }
    return true;
  });

  return `
    <div class="pkg-top-nav">
      <button
        type="button"
        class="btn-icon-back"
        style="margin-bottom:0;"
        data-action="back-to-occasions"
        aria-label="Back to all occasions"
        title="Back"
      >
        ${ICONS.arrowLeft}
      </button>
      <div class="pkg-breadcrumb">
        <button type="button" class="pkg-crumb-link" data-action="back-to-occasions">Event Packages</button>
        <span aria-hidden="true">/</span>
        <span>${escapeHtml(occasion.name)}</span>
      </div>
    </div>

    <div class="occasion-hero">
      <div class="occasion-hero-media">
        <img src="${escapeHtml(occasion.image)}" alt="${escapeHtml(occasion.name)}" referrerpolicy="no-referrer" />
      </div>
      <div class="occasion-hero-content">
        <p class="kicker">Occasion Menu Suggestions</p>
        <h1 class="section-title">${escapeHtml(occasion.name)}</h1>
        <p class="occasion-hero-desc">${escapeHtml(occasion.description)}</p>
        <div class="occasion-hero-stats tabular-nums">
          <span><strong>${allOccPackages.length}</strong> Curated Packages</span>
          <span aria-hidden="true">&middot;</span>
          <span>100% Customizable from Food Menu</span>
          <span aria-hidden="true">&middot;</span>
          <span>25 to 1,500+ Guests</span>
        </div>
      </div>
    </div>

    <div class="pkg-list-toolbar">
      <div class="pkg-list-toolbar-left">
        <div class="segmented-group on-surface" aria-label="Filter packages by dietary type">
          ${['All', ...DIETARY_OPTIONS]
            .map(
              (diet) => `
                <button
                  type="button"
                  class="seg-btn ${pkgUi.dietaryFilter === diet ? 'active-brand' : ''}"
                  data-pkg-diet="${diet}"
                >
                  ${diet === 'All' ? `All Packages (${enriched.length})` : diet}
                </button>
              `
            )
            .join('')}
        </div>

        ${
          hasAnyConfiguredPrice
            ? `
              <select id="pkg-occ-budget" class="field-input pkg-budget-select" aria-label="Filter packages by budget">
                ${BUDGET_FILTERS.map(
                  (b) =>
                    `<option value="${b.id}" ${pkgUi.budgetFilter === b.id ? 'selected' : ''}>${escapeHtml(b.label)}</option>`
                ).join('')}
              </select>
            `
            : ''
        }
      </div>

      <a href="/food-menu.html" class="btn btn-outline">
        <span>Browse Full Food Menu</span>
        ${ICONS.arrowUpRight}
      </a>
    </div>

    ${
      filtered.length === 0
        ? `
          <div class="empty-state">
            <h2 style="font-size:18px;font-weight:700;color:var(--text-900);">No matching packages for this filter</h2>
            <p style="margin-top:6px;font-size:14px;color:var(--text-600);">
              Reset the filter or select any package and customize it with Vegetarian or Non-Vegetarian dishes from our Food Menu.
            </p>
            <button type="button" class="btn btn-primary" style="margin-top:16px;" data-action="reset-occ-pkg-filters">
              View All Packages
            </button>
          </div>
        `
        : `
          <div class="packages-grid">
            ${filtered
              .map(({ pkg, dishes, groups, dietary }) => {
                const sampleNames = dishes.slice(0, 6).map((d) => d.name);
                const moreCount = Math.max(0, dishes.length - sampleNames.length);
                const hasPrice = Boolean(pkg.price && String(pkg.price).trim());
                const inQuote = isPackageInQuote(pkg.id);

                return `
                  <article class="package-card ${pkg.featured ? 'featured' : ''}">
                    <div class="package-card-media">
                      <img src="${escapeHtml(pkg.image || occasion.image)}" alt="${escapeHtml(pkg.name)}" loading="lazy" referrerpolicy="no-referrer" />
                    </div>
                    <div class="package-card-body">
                      <div class="package-card-top">
                        <div class="meta-line tabular-nums">
                          ${
                            pkg.featured
                              ? `<span class="meta-code">Featured</span><span aria-hidden="true">&middot;</span>`
                              : ''
                          }
                          <span>${dishes.length} Dishes</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>${formatNumber(pkg.minGuests)}–${formatNumber(pkg.maxGuests)} Guests</span>
                        </div>
                        ${renderDietIndicator(dietary)}
                      </div>

                      <h2 class="package-card-title">${escapeHtml(pkg.name)}</h2>
                      <p class="package-card-desc">${escapeHtml(pkg.description)}</p>

                      <div class="package-price-line tabular-nums">
                        ${
                          hasPrice
                            ? `Estimated Price: <strong>${escapeHtml(pkg.price)}</strong>`
                            : `<span style="color:var(--text-500);font-weight:500;">Custom Quotation on Request</span>`
                        }
                      </div>

                      <div class="package-preview-courses">
                        <div class="package-preview-label">
                          Included Dishes (${dishes.length} items across ${groups.length} courses):
                        </div>
                        <p class="package-preview-dishes">
                          ${escapeHtml(sampleNames.join(', '))}${moreCount > 0 ? ` + ${moreCount} more` : ''}
                        </p>
                        ${
                          moreCount > 0
                            ? `
                              <details class="pkg-card-disclosure">
                                <summary>Show complete list of ${dishes.length} dishes</summary>
                                <ul class="pkg-card-dish-list">
                                  ${dishes
                                    .map(
                                      (d) => `
                                        <li>
                                          <span class="diet-box ${d.dietary === 'Non-Veg' ? 'non-veg' : ''}" aria-hidden="true"><span class="diet-dot"></span></span>
                                          <span>${escapeHtml(d.name)}</span>
                                        </li>
                                      `
                                    )
                                    .join('')}
                                </ul>
                              </details>
                            `
                            : ''
                        }
                      </div>

                      <div class="package-card-actions package-card-actions-3">
                        <button type="button" class="btn btn-primary" data-open-package="${escapeHtml(pkg.id)}">
                          <span>View Full Menu</span>
                          ${ICONS.arrowRight}
                        </button>
                        <button type="button" class="btn btn-soft" data-customize-package="${escapeHtml(pkg.id)}">
                          ${ICONS.sliders}
                          <span>Customize</span>
                        </button>
                        <button
                          type="button"
                          class="btn ${inQuote ? 'btn-soft' : 'btn-outline'} pkg-card-quote-btn"
                          data-quick-add-quote="${escapeHtml(pkg.id)}"
                        >
                          ${inQuote ? `${ICONS.check}<span>Added to Quote</span>` : `${ICONS.plus}<span>Add to Quote</span>`}
                        </button>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        `
    }
  `;
}

// ==========================================================================
// VIEW 3: INDIVIDUAL PACKAGE DETAILS + INTERACTIVE CUSTOMIZER
// ==========================================================================
function renderPackageDetail(pkg, occasion) {
  const activeDishIds =
    pkgUi.customPackageId === pkg.id ? pkgUi.selectedDishIds : pkg.dishIds;
  const { dishes, groups } = resolvePackageMenu(activeDishIds, state.menuItems);
  const dietary = normalizeDietaryLabel(
    computePackageDietary(dishes, pkg.dietary)
  );
  const hasPrice = Boolean(pkg.price && String(pkg.price).trim());
  const perPersonRate = parseNumericPrice(pkg.price);
  const effectiveGuests = pkgUi.customGuestCount.trim() || pkgUi.guestPreset;
  const numericGuests = parseGuestNumber(effectiveGuests);
  const liveEstimatedTotal =
    perPersonRate && numericGuests
      ? `₹${formatNumber(Math.round(perPersonRate * numericGuests))}`
      : '';
  const hasQtyEdits = Object.values(pkgUi.dishQuantities).some(
    (q) => Number(q) > 1
  );
  const isModified =
    activeDishIds.length !== pkg.dishIds.length ||
    activeDishIds.some((id, idx) => id !== pkg.dishIds[idx]) ||
    hasQtyEdits;
  const inQuote = isPackageInQuote(pkg.id);

  return `
    <div class="pkg-top-nav">
      <button
        type="button"
        class="btn-icon-back"
        style="margin-bottom:0;"
        data-action="back-to-occasion-list"
        aria-label="Back to ${escapeHtml(occasion?.name || 'Event Packages')}"
        title="Back"
      >
        ${ICONS.arrowLeft}
      </button>
      <div class="pkg-breadcrumb">
        <button type="button" class="pkg-crumb-link" data-action="back-to-occasions">Event Packages</button>
        <span aria-hidden="true">/</span>
        ${
          occasion
            ? `<button type="button" class="pkg-crumb-link" data-action="back-to-occasion-list">${escapeHtml(occasion.name)}</button><span aria-hidden="true">/</span>`
            : ''
        }
        <span>${escapeHtml(pkg.name)}</span>
      </div>
    </div>

    <!-- Package Hero Showcase -->
    <div class="pkg-detail-hero">
      <div class="pkg-detail-image">
        <img src="${escapeHtml(pkg.image || occasion?.image || '')}" alt="${escapeHtml(pkg.name)}" referrerpolicy="no-referrer" />
      </div>

      <div class="pkg-detail-summary">
        <div class="pkg-detail-kicker-row">
          <span class="kicker">${escapeHtml(occasion?.name || 'Event Package')}</span>
          ${renderDietIndicator(dietary)}
        </div>

        <h1 class="pkg-detail-title">${escapeHtml(pkg.name)}</h1>
        <p class="pkg-detail-desc">${escapeHtml(pkg.description)}</p>

        <dl class="pkg-spec-grid tabular-nums">
          <div class="pkg-spec-item">
            <dt>Total Dishes</dt>
            <dd>${dishes.length} ${dishes.length === 1 ? 'Dish' : 'Dishes'}${isModified ? ' (Customized)' : ''}</dd>
          </div>
          <div class="pkg-spec-item">
            <dt>Menu Type</dt>
            <dd>${escapeHtml(dietary)}</dd>
          </div>
          <div class="pkg-spec-item">
            <dt>Guest Capacity</dt>
            <dd>${formatNumber(pkg.minGuests)} – ${formatNumber(pkg.maxGuests)} Guests</dd>
          </div>
          ${
            hasPrice
              ? `
                <div class="pkg-spec-item">
                  <dt>Estimated Rate</dt>
                  <dd style="color:var(--brand-700);">${escapeHtml(pkg.price)}</dd>
                </div>
              `
              : `
                <div class="pkg-spec-item">
                  <dt>Meal Suitability</dt>
                  <dd>${escapeHtml((pkg.mealTypes || ['Lunch']).join(' / '))}</dd>
                </div>
              `
          }
        </dl>

        <div class="pkg-detail-actions">
          <button
            type="button"
            class="btn ${pkgUi.customizerOpen ? 'btn-soft' : 'btn-outline'} btn-lg"
            data-action="toggle-customizer"
          >
            ${ICONS.sliders}
            <span>${pkgUi.customizerOpen ? 'Hide Customizer' : 'Customize Package'}</span>
          </button>

          <button
            type="button"
            class="btn btn-primary btn-lg"
            data-action="add-package-to-quote"
          >
            ${inQuote ? ICONS.check : ICONS.plus}
            <span>${inQuote ? 'Update Quote & Review' : 'Add to Quote'}</span>
            ${ICONS.arrowRight}
          </button>
        </div>

        <p class="pkg-detail-note">
          Every dish below comes from our live Food Menu. You can add one or multiple packages to
          your quotation list and submit a catering enquiry — final pricing is confirmed based on
          guest count, venue, and service setup.
        </p>
      </div>
    </div>

    ${
      pkgUi.customizerOpen
        ? renderCustomizerPanel(pkg, occasion, dishes, groups, liveEstimatedTotal)
        : ''
    }

    <!-- Complete Categorized Package Menu (Shows ONLY categories with dishes) -->
    <section class="pkg-courses-section" aria-label="Package food items by course">
      <div class="pkg-courses-head">
        <div>
          <p class="kicker">Complete Package Menu</p>
          <h2 class="pkg-courses-title">
            ${isModified ? 'Your Customized Menu Selection' : 'Included Dishes by Course'}
            <span class="tabular-nums" style="color:var(--text-500);font-weight:500;font-size:16px;">(${dishes.length} items)</span>
          </h2>
        </div>
        ${
          isModified
            ? `
              <button type="button" class="btn btn-outline" data-action="reset-custom-dishes">
                ${ICONS.reset}
                <span>Reset to Default Package</span>
              </button>
            `
            : `
              <button type="button" class="btn btn-soft" data-action="open-customizer-scroll">
                ${ICONS.sliders}
                <span>Add or Remove Dishes</span>
              </button>
            `
        }
      </div>

      ${
        groups.length === 0
          ? `
            <div class="empty-state" style="margin-top:20px;">
              <p style="font-size:14px;color:var(--text-600);">No dishes selected yet. Use Customize Package to add dishes from our Food Menu.</p>
              <button type="button" class="btn btn-primary" style="margin-top:12px;" data-action="reset-custom-dishes">
                Restore Package Dishes
              </button>
            </div>
          `
          : `
            <div class="pkg-courses-grid">
              ${groups
                .map(
                  (grp) => `
                    <div class="pkg-course-card">
                      <div class="pkg-course-card-head">
                        <h3>${escapeHtml(grp.course)}</h3>
                        <span class="pkg-course-count tabular-nums">${grp.dishes.length}</span>
                      </div>
                      <ul class="pkg-course-list">
                        ${grp.dishes
                          .map((dish) => {
                            const isNonVeg = dish.dietary === 'Non-Veg';
                            const qty = Math.max(
                              1,
                              Number(pkgUi.dishQuantities[dish.id]) || 1
                            );
                            return `
                              <li class="pkg-course-item">
                                <div class="pkg-course-item-main">
                                  <span class="diet-box ${isNonVeg ? 'non-veg' : ''}" title="${escapeHtml(dish.dietary)}" aria-label="${escapeHtml(dish.dietary)}">
                                    <span class="diet-dot"></span>
                                  </span>
                                  <div>
                                    <div class="pkg-course-dish-name">${escapeHtml(dish.name)}</div>
                                    <div class="pkg-course-dish-meta">${escapeHtml(dish.cuisine)}${qty > 1 ? ` · Portion x${qty}` : ''}</div>
                                  </div>
                                </div>
                                ${
                                  pkgUi.customizerOpen
                                    ? `
                                      <div class="pkg-course-item-controls">
                                        <div class="qty-stepper tabular-nums" aria-label="Serving quantity for ${escapeHtml(dish.name)}">
                                          <button type="button" class="qty-btn" data-qty-dec="${escapeHtml(dish.id)}" aria-label="Decrease quantity">−</button>
                                          <span class="qty-val">${qty}</span>
                                          <button type="button" class="qty-btn" data-qty-inc="${escapeHtml(dish.id)}" aria-label="Increase quantity">+</button>
                                        </div>
                                        <button
                                          type="button"
                                          class="pkg-dish-remove-btn"
                                          data-custom-remove-dish="${escapeHtml(dish.id)}"
                                          aria-label="Remove ${escapeHtml(dish.name)}"
                                          title="Remove dish"
                                        >
                                          ${ICONS.close}
                                        </button>
                                      </div>
                                    `
                                    : ''
                                }
                              </li>
                            `;
                          })
                          .join('')}
                      </ul>
                    </div>
                  `
                )
                .join('')}
            </div>
          `
      }

      <div class="pkg-bottom-cta">
        <div>
          <div class="pkg-bottom-cta-title">Ready to request a quotation for this menu?</div>
          <div class="pkg-bottom-cta-sub tabular-nums">
            ${escapeHtml(pkg.name)} &middot; ${dishes.length} Dishes &middot; ${escapeHtml(effectiveGuests)} Guests${liveEstimatedTotal ? ` &middot; Est. ${escapeHtml(liveEstimatedTotal)}` : ''}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          ${
            !pkgUi.customizerOpen
              ? `
                <button type="button" class="btn btn-outline" data-action="open-customizer-scroll">
                  ${ICONS.sliders}
                  <span>Customize Package</span>
                </button>
              `
              : ''
          }
          <button type="button" class="btn btn-primary btn-lg" data-action="add-package-to-quote">
            <span>${inQuote ? 'Update Quote & Review' : 'Add to Quote & Review'}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    </section>
  `;
}

// ==========================================================================
// INTERACTIVE PACKAGE CUSTOMIZER (REUSES EXISTING 1,388-DISH FOOD MENU)
// ==========================================================================
function renderCustomizerPanel(
  pkg,
  occasion,
  resolvedDishes,
  resolvedGroups,
  liveEstimatedTotal
) {
  const selectedSet = new Set(pkgUi.selectedDishIds);
  const q = pkgUi.pickerSearch.trim().toLowerCase();

  const availableMenu = state.menuItems.filter((item) => {
    if (!item.available) return false;
    if (
      pkgUi.pickerCategory !== 'All' &&
      item.category !== pkgUi.pickerCategory
    ) {
      return false;
    }
    if (pkgUi.pickerDiet !== 'All' && item.dietary !== pkgUi.pickerDiet) {
      return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.cuisine.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const visiblePickerItems = availableMenu.slice(0, pkgUi.pickerVisibleCount);
  const effectiveGuests = pkgUi.customGuestCount.trim() || pkgUi.guestPreset;

  return `
    <section id="pkg-customizer-panel" class="pkg-customizer" aria-label="Customize event package">
      <div class="pkg-customizer-head">
        <div>
          <p class="kicker">Interactive Package Customizer</p>
          <h2 class="pkg-customizer-title">Tailor "${escapeHtml(pkg.name)}" to Your Event</h2>
        </div>
        <button type="button" class="icon-btn" data-action="toggle-customizer" aria-label="Close customizer">
          ${ICONS.close}
        </button>
      </div>

      <div class="pkg-customizer-grid">
        <!-- Left Column: Event Preferences & Live Summary -->
        <div class="pkg-customizer-col">
          <div class="pkg-custom-block">
            <label class="field-label">1. Dietary Preference</label>
            <div class="segmented-group" role="group" aria-label="Choose dietary preference">
              ${DIETARY_OPTIONS.map(
                (opt) => `
                  <button
                    type="button"
                    class="seg-btn ${pkgUi.dietaryPreference === opt ? 'active-brand' : ''}"
                    data-custom-diet="${opt}"
                  >
                    ${opt === 'Both' ? 'Both (Veg & Non-Veg)' : opt}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="pkg-custom-block">
            <label class="field-label">2. Meal Type (select one or more)</label>
            <div class="segmented-group" role="group" aria-label="Choose meal types">
              ${MEAL_TYPE_OPTIONS.map(
                (mt) => `
                  <button
                    type="button"
                    class="seg-btn ${pkgUi.mealTypes.includes(mt) ? 'active-dark' : ''}"
                    data-custom-meal="${mt}"
                  >
                    ${mt}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="pkg-custom-block">
            <label class="field-label">3. Estimated Guest Count</label>
            <div class="guest-presets-grid tabular-nums">
              ${GUEST_COUNT_OPTIONS.map(
                (cnt) => `
                  <button
                    type="button"
                    class="guest-preset-btn ${!pkgUi.customGuestCount.trim() && pkgUi.guestPreset === cnt ? 'active' : ''}"
                    data-custom-guest="${cnt}"
                  >
                    ${cnt}
                  </button>
                `
              ).join('')}
            </div>
            <div style="margin-top:10px;">
              <input
                id="pkg-custom-guest-input"
                type="text"
                class="field-input"
                value="${escapeHtml(pkgUi.customGuestCount)}"
                placeholder="Or type exact custom guest count (e.g., 140 guests)"
                aria-label="Custom guest count"
              />
            </div>
          </div>

          <div class="pkg-custom-block form-grid-2">
            <div>
              <label for="pkg-custom-date" class="field-label">4. Event Date (Optional)</label>
              <input
                id="pkg-custom-date"
                type="date"
                class="field-input"
                value="${escapeHtml(pkgUi.eventDate)}"
              />
            </div>
            <div>
              <label for="pkg-custom-location" class="field-label">5. Event Location (Optional)</label>
              <input
                id="pkg-custom-location"
                type="text"
                class="field-input"
                value="${escapeHtml(pkgUi.eventLocation)}"
                placeholder="e.g., Electronic City, Whitefield, HSR..."
              />
            </div>
          </div>

          <div class="pkg-custom-block">
            <label for="pkg-custom-notes" class="field-label">6. Special Food Requests (Optional)</label>
            <textarea
              id="pkg-custom-notes"
              rows="2"
              class="field-input"
              placeholder="Live counters, Jain / no onion-garlic meals, banana leaf service, spice levels..."
            >${escapeHtml(pkgUi.specialRequirements)}</textarea>
          </div>

          <!-- Selected Menu Summary & Estimated Quotation -->
          <div class="pkg-final-review">
            <div class="pkg-final-review-head">
              <div>
                <div style="font-weight:700;font-size:14px;color:var(--text-900);">
                  Live Customized Menu (${resolvedDishes.length} Dishes)
                </div>
                <div class="tabular-nums" style="font-size:12px;color:var(--text-600);margin-top:2px;">
                  ${escapeHtml(occasion?.name || '')} &middot; ${escapeHtml(pkgUi.dietaryPreference)} &middot; ${escapeHtml(pkgUi.mealTypes.join(', '))} &middot; ${escapeHtml(effectiveGuests)} Guests
                </div>
              </div>
              <button type="button" class="pkg-reset-link" data-action="reset-custom-dishes">
                Reset Dishes
              </button>
            </div>

            ${
              liveEstimatedTotal
                ? `
                  <div class="pkg-estimate-banner tabular-nums">
                    <div>
                      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--brand-700);">
                        Estimated Quotation (${escapeHtml(pkg.price)} × ${escapeHtml(effectiveGuests)} guests)
                      </div>
                      <div style="font-size:12px;color:var(--text-600);margin-top:2px;">
                        Indicative estimate only; final pricing confirmed after menu review.
                      </div>
                    </div>
                    <div class="pkg-estimate-amount">${escapeHtml(liveEstimatedTotal)}</div>
                  </div>
                `
                : `
                  <div class="pkg-estimate-note">
                    Custom quotation will be prepared by our catering coordinators based on your final dish selection and guest count.
                  </div>
                `
            }

            <div class="pkg-final-chips">
              ${
                resolvedGroups.length === 0
                  ? `<span style="font-size:13px;color:var(--text-500);">No dishes selected. Add dishes from the Food Menu on the right.</span>`
                  : resolvedDishes
                      .map((d) => {
                        const qty = Math.max(
                          1,
                          Number(pkgUi.dishQuantities[d.id]) || 1
                        );
                        return `
                          <button
                            type="button"
                            class="shortlist-chip"
                            data-custom-remove-dish="${escapeHtml(d.id)}"
                            title="Remove ${escapeHtml(d.name)}"
                          >
                            <span>${escapeHtml(d.name)}${qty > 1 ? ` ×${qty}` : ''}</span>
                            ${ICONS.close}
                          </button>
                        `;
                      })
                      .join('')
              }
            </div>

            <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">
              <button type="button" class="btn btn-primary btn-lg" data-action="add-package-to-quote">
                <span>Add Customized Package to Quote</span>
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>
        </div>

        <!-- Right Column: Add Dishes Directly From Existing Food Menu -->
        <div class="pkg-customizer-col">
          <div class="pkg-picker-card">
            <div class="pkg-picker-head">
              <div>
                <h3 style="font-size:16px;font-weight:700;color:var(--text-900);">
                  Add Dishes from Existing Food Menu
                </h3>
                <p style="font-size:12px;color:var(--text-600);margin-top:2px;">
                  Search our full ${state.menuItems.filter((m) => m.available).length.toLocaleString('en-IN')}-dish catalogue to add dishes or adjust quantities in the course cards below.
                </p>
              </div>
            </div>

            <div class="pkg-picker-filters">
              <div class="search-box" style="max-width:none;">
                <span class="search-icon">${ICONS.search}</span>
                <input
                  id="pkg-picker-search"
                  type="text"
                  class="search-input"
                  value="${escapeHtml(pkgUi.pickerSearch)}"
                  placeholder="Search biryani, paneer, dosa, sweet, starter..."
                  aria-label="Search existing food menu dishes"
                />
                <button
                  type="button"
                  class="search-clear ${pkgUi.pickerSearch ? '' : 'hidden'}"
                  data-action="clear-picker-search"
                  aria-label="Clear dish search"
                >
                  ${ICONS.close}
                </button>
              </div>

              <div class="pkg-picker-selects">
                <select id="pkg-picker-cat" class="field-input" aria-label="Filter by meal category">
                  <option value="All" ${pkgUi.pickerCategory === 'All' ? 'selected' : ''}>All Categories</option>
                  ${MEAL_CATEGORIES.map(
                    (c) =>
                      `<option value="${escapeHtml(c)}" ${pkgUi.pickerCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
                  ).join('')}
                </select>

                <select id="pkg-picker-diet" class="field-input" aria-label="Filter by Veg or Non-Veg">
                  <option value="All" ${pkgUi.pickerDiet === 'All' ? 'selected' : ''}>Veg &amp; Non-Veg</option>
                  <option value="Veg" ${pkgUi.pickerDiet === 'Veg' ? 'selected' : ''}>Veg Only</option>
                  <option value="Non-Veg" ${pkgUi.pickerDiet === 'Non-Veg' ? 'selected' : ''}>Non-Veg Only</option>
                </select>
              </div>
            </div>

            <div class="pkg-picker-count tabular-nums">
              Showing ${visiblePickerItems.length} of ${availableMenu.length.toLocaleString('en-IN')} matching dishes
            </div>

            <div class="pkg-picker-list">
              ${
                visiblePickerItems.length === 0
                  ? `<div style="padding:28px;text-align:center;font-size:13px;color:var(--text-500);">No dishes matched your search.</div>`
                  : visiblePickerItems
                      .map((dish) => {
                        const isAdded = selectedSet.has(dish.id);
                        const isNonVeg = dish.dietary === 'Non-Veg';
                        return `
                          <div class="pkg-picker-row ${isAdded ? 'added' : ''}">
                            <div class="pkg-picker-row-info">
                              <span class="diet-box ${isNonVeg ? 'non-veg' : ''}" aria-hidden="true">
                                <span class="diet-dot"></span>
                              </span>
                              <div style="min-width:0;">
                                <div class="pkg-picker-row-name">${escapeHtml(dish.name)}</div>
                                <div class="pkg-picker-row-meta">
                                  ${escapeHtml(dish.cuisine)} &middot; ${escapeHtml(dish.category)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              class="btn-quote-toggle ${isAdded ? 'added' : ''}"
                              data-custom-toggle-dish="${escapeHtml(dish.id)}"
                            >
                              ${isAdded ? `${ICONS.check}<span>Added</span>` : `${ICONS.plus}<span>Add</span>`}
                            </button>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>

            ${
              availableMenu.length > pkgUi.pickerVisibleCount
                ? `
                  <div class="pkg-picker-more">
                    <button type="button" class="btn btn-outline" style="width:100%;" data-action="load-more-picker">
                      Load More Dishes (${(availableMenu.length - pkgUi.pickerVisibleCount).toLocaleString('en-IN')} remaining)
                    </button>
                  </div>
                `
                : ''
            }
          </div>
        </div>
      </div>
    </section>
  `;
}

// ==========================================================================
// MULTI-PACKAGE QUOTATION CART BAR & REVIEW / ENQUIRY MODAL
// ==========================================================================
function syncModalScrollLock() {
  const locked = pkgUi.quoteModalOpen;
  document.documentElement.classList.toggle('pkg-modal-lock', locked);
  document.body.classList.toggle('pkg-modal-lock', locked);
}

function renderQuoteCartUI() {
  const cartRoot = document.getElementById('quote-cart-root');
  if (!cartRoot) return;

  const list = state.quotePackages;
  const totalDishes = list.reduce(
    (sum, q) => sum + (Array.isArray(q.dishNames) ? q.dishNames.length : 0),
    0
  );

  const toastHTML = pkgUi.toastMessage
    ? `<div class="pkg-toast" role="status" aria-live="polite">${ICONS.check}<span>${escapeHtml(pkgUi.toastMessage)}</span></div>`
    : '';

  const barHTML =
    list.length > 0 && !pkgUi.quoteModalOpen
      ? `
        <div class="pkg-quote-bar" role="region" aria-label="Selected event packages for quotation">
          <div class="pkg-quote-bar-info">
            <span class="pkg-quote-bar-count tabular-nums">${list.length}</span>
            <div>
              <div class="pkg-quote-bar-title">
                ${list.length} ${list.length === 1 ? 'Event Package' : 'Event Packages'} in Your Quote
              </div>
              <div class="pkg-quote-bar-sub tabular-nums">
                ${totalDishes} total dishes selected &middot; Add more or submit enquiry
              </div>
            </div>
          </div>
          <div class="pkg-quote-bar-actions">
            <button type="button" class="btn btn-primary" data-quote-action="open-modal">
              <span>Review &amp; Submit Quote</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      `
      : '';

  let modalHTML = '';
  if (pkgUi.quoteModalOpen) {
    const submitted = pkgUi.quoteSubmittedEnquiry;
    const firstPkg = list[0] || null;
    const defaultEventType =
      list.length > 1
        ? Array.from(new Set(list.map((q) => q.occasionName))).join(' + ')
        : firstPkg?.occasionName || 'Event Catering';
    const defaultGuests = firstPkg?.guestCount || '';
    const defaultDate = firstPkg?.eventDate || '';
    const defaultLocation = firstPkg?.eventLocation || '';
    const defaultNotes = list
      .map((q) => q.specialRequirements)
      .filter(Boolean)
      .join(' | ');

    const waHref = buildWhatsappLink({
      serviceType: defaultEventType,
      eventDate: defaultDate,
      eventLocation: defaultLocation,
      guestCount: defaultGuests,
      message: defaultNotes,
      quotePackages: list,
    });

    modalHTML = `
      <div class="pkg-quote-modal-backdrop" data-quote-action="close-modal">
        <div class="pkg-quote-modal" role="dialog" aria-modal="true" aria-labelledby="pkg-quote-modal-title">
          <div class="pkg-quote-modal-head">
            <div>
              <p class="kicker">Catering Quotation Request</p>
              <h2 id="pkg-quote-modal-title" class="pkg-quote-modal-title">
                ${submitted ? `Thank You, ${escapeHtml(submitted.name)}!` : `Your Selected Event Packages (${list.length})`}
              </h2>
            </div>
            <button type="button" class="icon-btn" data-quote-action="close-modal" aria-label="Close quotation modal">
              ${ICONS.close}
            </button>
          </div>

          <div class="pkg-quote-modal-body">
            ${
              submitted
                ? `
                  <div class="pkg-quote-thankyou">
                    <div class="pkg-ty-badge">${ICONS.check}<span>Quotation Enquiry Recorded &middot; ${escapeHtml(submitted.id)}</span></div>
                    <p style="margin-top:12px;font-size:15px;color:var(--text-700);line-height:1.6;">
                      We have received your catering quotation request for <strong>${escapeHtml(submitted.serviceType)}</strong>.
                      Our Flavor Land catering team will review your menu selection and contact you on
                      <strong class="mono">${escapeHtml(submitted.phone)}</strong> with a detailed quotation.
                    </p>
                    <p style="margin-top:10px;font-size:13px;color:var(--text-500);">
                      Note: This is a quotation enquiry — booking is finalized only after menu &amp; availability confirmation with our team.
                    </p>
                    <blockquote class="pkg-ty-quote">
                      “${escapeHtml(HOSPITALITY_QUOTES[state.quoteIndex % HOSPITALITY_QUOTES.length])}”
                    </blockquote>
                    <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;">
                      <a href="${buildWhatsappLink(submitted)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-lg">
                        ${ICONS.whatsapp}
                        <span>Send Enquiry on WhatsApp</span>
                      </a>
                      <button type="button" class="btn btn-outline btn-lg" data-quote-action="close-modal">
                        Continue Browsing Packages
                      </button>
                    </div>
                  </div>
                `
                : list.length === 0
                  ? `
                    <div style="padding:32px 16px;text-align:center;">
                      <p style="font-size:15px;color:var(--text-600);">No event packages selected yet.</p>
                      <button type="button" class="btn btn-primary" style="margin-top:14px;" data-quote-action="close-modal">
                        Browse Event Packages
                      </button>
                    </div>
                  `
                  : `
                    <div class="pkg-quote-modal-grid">
                      <!-- Left: Selected Packages Review -->
                      <div class="pkg-quote-items-col">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
                          <div style="font-size:13px;font-weight:700;color:var(--text-900);">
                            Selected Packages (${list.length})
                          </div>
                          <button type="button" class="pkg-reset-link" data-quote-action="clear-all-quotes">
                            Clear all
                          </button>
                        </div>

                        <div class="pkg-quote-items-list">
                          ${list
                            .map(
                              (q) => `
                                <div class="pkg-quote-item-card">
                                  <div class="pkg-quote-item-head">
                                    <div>
                                      <div class="pkg-quote-item-occ">${escapeHtml(q.occasionName)}</div>
                                      <div class="pkg-quote-item-name">${escapeHtml(q.packageName)}${q.customized ? ' (Customized)' : ''}</div>
                                    </div>
                                    <button
                                      type="button"
                                      class="icon-btn danger"
                                      data-quote-remove="${escapeHtml(q.packageId)}"
                                      aria-label="Remove ${escapeHtml(q.packageName)}"
                                      title="Remove package"
                                    >
                                      ${ICONS.trash}
                                    </button>
                                  </div>
                                  <div class="pkg-quote-item-meta tabular-nums">
                                    <span>${escapeHtml(q.dietaryPreference)}</span>
                                    <span aria-hidden="true">&middot;</span>
                                    <span>${escapeHtml(q.guestCount)}</span>
                                    <span aria-hidden="true">&middot;</span>
                                    <span>${q.dishNames.length} Dishes</span>
                                    ${q.estimatedTotal ? `<span aria-hidden="true">&middot;</span><strong style="color:var(--brand-700);">Est. ${escapeHtml(q.estimatedTotal)}</strong>` : ''}
                                  </div>
                                  <div class="pkg-quote-item-dishes">
                                    ${escapeHtml(q.dishNames.slice(0, 12).join(', '))}${q.dishNames.length > 12 ? ` + ${q.dishNames.length - 12} more dishes` : ''}
                                  </div>
                                </div>
                              `
                            )
                            .join('')}
                        </div>

                        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
                          <button type="button" class="btn btn-soft" data-quote-action="add-another">
                            ${ICONS.plus}
                            <span>Add Another Package</span>
                          </button>
                          <a href="/index.html#contact" class="pkg-reset-link" style="font-size:12px;">
                            Open full Contact Us page
                          </a>
                        </div>
                      </div>

                      <!-- Right: Customer Enquiry Form -->
                      <form id="pkg-quote-enquiry-form" class="pkg-quote-form-col form-stack">
                        <div class="form-grid-2">
                          <div>
                            <label for="pq-name" class="field-label">Your Name *</label>
                            <input id="pq-name" name="name" type="text" required class="field-input" placeholder="Full Name" />
                          </div>
                          <div>
                            <label for="pq-phone" class="field-label">Phone Number *</label>
                            <input id="pq-phone" name="phone" type="tel" required class="field-input" placeholder="+91 98765 43210" />
                          </div>
                        </div>

                        <div class="form-grid-2">
                          <div>
                            <label for="pq-event-type" class="field-label">Event Type *</label>
                            <input id="pq-event-type" name="eventType" type="text" required class="field-input" value="${escapeHtml(defaultEventType)}" />
                          </div>
                          <div>
                            <label for="pq-guests" class="field-label">Estimated Guest Count</label>
                            <input id="pq-guests" name="guestCount" type="text" class="field-input" value="${escapeHtml(defaultGuests)}" placeholder="e.g., 200 guests" />
                          </div>
                        </div>

                        <div class="form-grid-2">
                          <div>
                            <label for="pq-date" class="field-label">Event Date</label>
                            <input id="pq-date" name="eventDate" type="date" class="field-input" value="${escapeHtml(defaultDate)}" />
                          </div>
                          <div>
                            <label for="pq-location" class="field-label">Event Location / Area</label>
                            <input id="pq-location" name="eventLocation" type="text" class="field-input" value="${escapeHtml(defaultLocation)}" placeholder="e.g., Electronic City, Whitefield..." />
                          </div>
                        </div>

                        <div>
                          <label for="pq-notes" class="field-label">Special Food Requests / Notes</label>
                          <textarea id="pq-notes" name="message" rows="2" class="field-input" placeholder="Live counters, banana leaf setup, Jain options, timing...">${escapeHtml(defaultNotes)}</textarea>
                        </div>

                        ${
                          pkgUi.quoteFormError
                            ? `<div class="form-error">${escapeHtml(pkgUi.quoteFormError)}</div>`
                            : ''
                        }

                        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
                          <button type="submit" class="btn btn-primary btn-lg" style="flex:1;">
                            <span>Submit Quotation Enquiry</span>
                            ${ICONS.arrowRight}
                          </button>
                          <a
                            id="pkg-quote-wa-btn"
                            href="${waHref}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-soft btn-lg"
                          >
                            ${ICONS.whatsapp}
                            <span>Send on WhatsApp</span>
                          </a>
                        </div>
                      </form>
                    </div>
                  `
            }
          </div>
        </div>
      </div>
    `;
  }

  cartRoot.innerHTML = `${toastHTML}${barHTML}${modalHTML}`;
  syncModalScrollLock();
}

function syncQuoteModalWhatsappHref() {
  const form = document.getElementById('pkg-quote-enquiry-form');
  const waBtn = document.getElementById('pkg-quote-wa-btn');
  if (!(form instanceof HTMLFormElement) || !(waBtn instanceof HTMLAnchorElement)) {
    return;
  }
  const fd = new FormData(form);
  waBtn.href = buildWhatsappLink({
    name: String(fd.get('name') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    serviceType: String(fd.get('eventType') || '').trim(),
    eventDate: String(fd.get('eventDate') || '').trim(),
    eventLocation: String(fd.get('eventLocation') || '').trim(),
    guestCount: String(fd.get('guestCount') || '').trim(),
    message: String(fd.get('message') || '').trim(),
    quotePackages: state.quotePackages,
  });
}

// ==========================================================================
// MAIN RENDER & EVENT HANDLERS
// ==========================================================================
export function renderEventPackagesPage() {
  const root = document.getElementById('event-packages-root');
  if (!root) return;

  if (pkgUi.packageId) {
    const pkg = findPackageById(pkgUi.packageId);
    if (pkg) {
      const occ = state.occasions.find((o) => o.id === pkg.occasionId) || null;
      root.innerHTML = renderPackageDetail(pkg, occ);
      renderQuoteCartUI();
      return;
    }
  }

  if (pkgUi.occasionSlug) {
    const occ = findOccasionBySlug(pkgUi.occasionSlug);
    if (occ) {
      root.innerHTML = renderOccasionPackages(occ);
      renderQuoteCartUI();
      return;
    }
  }

  root.innerHTML = renderOccasionsDirectory();
  renderQuoteCartUI();
}

function handleAddCurrentPackageToQuote() {
  const pkg = findPackageById(pkgUi.packageId);
  if (!pkg) return;
  const entry = buildQuoteEntryFromPackage(pkg, true);
  addOrUpdateQuotePackage(entry);
  pkgUi.quoteSubmittedEnquiry = null;
  pkgUi.quoteFormError = '';
  pkgUi.quoteModalOpen = true;
  renderEventPackagesPage();
}

export function initEventPackagesPage() {
  const root = document.getElementById('event-packages-root');
  if (!root) return;

  readUrlIntoState();
  renderEventPackagesPage();

  // Handle browser/mobile Back & Forward smoothly across Occasions -> Packages -> Detail
  window.addEventListener('popstate', () => {
    pkgUi.quoteModalOpen = false;
    readUrlIntoState();
    renderEventPackagesPage();
    scrollToPageTop();
  });

  // Close Quote Modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pkgUi.quoteModalOpen) {
      pkgUi.quoteModalOpen = false;
      pkgUi.quoteSubmittedEnquiry = null;
      renderQuoteCartUI();
    }
  });

  // Keyboard accessibility for occasion cards
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const occCard = target.closest('[data-open-occasion]');
    if (occCard) {
      e.preventDefault();
      const slug = occCard.getAttribute('data-open-occasion');
      if (slug) {
        pkgUi.occasionSlug = slug;
        pkgUi.packageId = null;
        pkgUi.dietaryFilter = 'All';
        pkgUi.budgetFilter = 'All';
        pkgUi.customizerOpen = false;
        navigatePackageUrl({ occasionSlug: slug });
        renderEventPackagesPage();
        scrollToPageTop();
      }
    }
  });

  // Click delegation inside #event-packages-root
  root.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Quick Add to Quote directly from a Package Card
    const quickAddBtn = target.closest('[data-quick-add-quote]');
    if (quickAddBtn) {
      const pkgId = quickAddBtn.getAttribute('data-quick-add-quote');
      const pkg = findPackageById(pkgId);
      if (!pkg) return;
      const entry = buildQuoteEntryFromPackage(pkg, false);
      addOrUpdateQuotePackage(entry);
      renderEventPackagesPage();
      showToast(`"${pkg.name}" added to your quotation list.`);
      return;
    }

    // Open an Occasion card
    const occEl = target.closest('[data-open-occasion]');
    if (occEl) {
      const slug = occEl.getAttribute('data-open-occasion');
      if (!slug) return;
      pkgUi.occasionSlug = slug;
      pkgUi.packageId = null;
      pkgUi.dietaryFilter = 'All';
      pkgUi.budgetFilter = 'All';
      pkgUi.customizerOpen = false;
      navigatePackageUrl({ occasionSlug: slug });
      renderEventPackagesPage();
      scrollToPageTop();
      return;
    }

    // Open Package Detail directly
    const pkgEl = target.closest('[data-open-package]');
    if (pkgEl) {
      const pkgId = pkgEl.getAttribute('data-open-package');
      const pkg = findPackageById(pkgId);
      if (!pkg) return;
      const occ = state.occasions.find((o) => o.id === pkg.occasionId);
      pkgUi.packageId = pkg.id;
      pkgUi.occasionSlug = occ?.slug || pkgUi.occasionSlug;
      initCustomizerForPackage(pkg);
      pkgUi.customizerOpen = false;
      navigatePackageUrl({ occasionSlug: pkgUi.occasionSlug, packageId: pkg.id });
      renderEventPackagesPage();
      scrollToPageTop();
      return;
    }

    // Open Package Detail straight into Customize mode
    const custPkgEl = target.closest('[data-customize-package]');
    if (custPkgEl) {
      const pkgId = custPkgEl.getAttribute('data-customize-package');
      const pkg = findPackageById(pkgId);
      if (!pkg) return;
      const occ = state.occasions.find((o) => o.id === pkg.occasionId);
      pkgUi.packageId = pkg.id;
      pkgUi.occasionSlug = occ?.slug || pkgUi.occasionSlug;
      initCustomizerForPackage(pkg);
      pkgUi.customizerOpen = true;
      navigatePackageUrl({
        occasionSlug: pkgUi.occasionSlug,
        packageId: pkg.id,
        customize: true,
      });
      renderEventPackagesPage();
      window.requestAnimationFrame(() => {
        document
          .getElementById('pkg-customizer-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    // Occasion group filter tabs
    const groupBtn = target.closest('[data-occ-group]');
    if (groupBtn) {
      pkgUi.occasionGroup = groupBtn.getAttribute('data-occ-group') || 'All';
      renderEventPackagesPage();
      return;
    }

    // Directory dietary filter
    const dirDietBtn = target.closest('[data-dir-diet]');
    if (dirDietBtn) {
      pkgUi.directoryDietary = dirDietBtn.getAttribute('data-dir-diet') || 'All';
      renderEventPackagesPage();
      return;
    }

    // Occasion packages dietary filter
    const dietBtn = target.closest('[data-pkg-diet]');
    if (dietBtn) {
      pkgUi.dietaryFilter = dietBtn.getAttribute('data-pkg-diet') || 'All';
      renderEventPackagesPage();
      return;
    }

    // Customizer dietary preference toggle
    const customDietBtn = target.closest('[data-custom-diet]');
    if (customDietBtn) {
      const chosen = customDietBtn.getAttribute('data-custom-diet') || 'Veg';
      pkgUi.dietaryPreference = chosen;
      if (chosen === 'Veg') {
        pkgUi.pickerDiet = 'Veg';
      } else if (chosen === 'Non-Veg') {
        pkgUi.pickerDiet = 'Non-Veg';
      } else {
        pkgUi.pickerDiet = 'All';
      }
      renderEventPackagesPage();
      return;
    }

    // Customizer meal type multi-toggle
    const customMealBtn = target.closest('[data-custom-meal]');
    if (customMealBtn) {
      const meal = customMealBtn.getAttribute('data-custom-meal');
      if (!meal) return;
      if (pkgUi.mealTypes.includes(meal)) {
        if (pkgUi.mealTypes.length > 1) {
          pkgUi.mealTypes = pkgUi.mealTypes.filter((m) => m !== meal);
        }
      } else {
        pkgUi.mealTypes = [...pkgUi.mealTypes, meal];
      }
      renderEventPackagesPage();
      return;
    }

    // Customizer guest preset buttons
    const guestBtn = target.closest('[data-custom-guest]');
    if (guestBtn) {
      pkgUi.guestPreset = guestBtn.getAttribute('data-custom-guest') || '100';
      pkgUi.customGuestCount = '';
      renderEventPackagesPage();
      return;
    }

    // Per-dish quantity stepper +/-
    const qtyIncBtn = target.closest('[data-qty-inc]');
    if (qtyIncBtn) {
      const id = qtyIncBtn.getAttribute('data-qty-inc');
      if (!id) return;
      const cur = Math.max(1, Number(pkgUi.dishQuantities[id]) || 1);
      pkgUi.dishQuantities[id] = Math.min(20, cur + 1);
      renderEventPackagesPage();
      return;
    }

    const qtyDecBtn = target.closest('[data-qty-dec]');
    if (qtyDecBtn) {
      const id = qtyDecBtn.getAttribute('data-qty-dec');
      if (!id) return;
      const cur = Math.max(1, Number(pkgUi.dishQuantities[id]) || 1);
      pkgUi.dishQuantities[id] = Math.max(1, cur - 1);
      renderEventPackagesPage();
      return;
    }

    // Toggle dish from existing Food Menu picker
    const toggleDishBtn = target.closest('[data-custom-toggle-dish]');
    if (toggleDishBtn) {
      const id = toggleDishBtn.getAttribute('data-custom-toggle-dish');
      if (!id) return;
      if (pkgUi.selectedDishIds.includes(id)) {
        pkgUi.selectedDishIds = pkgUi.selectedDishIds.filter((d) => d !== id);
        delete pkgUi.dishQuantities[id];
      } else {
        pkgUi.selectedDishIds = [...pkgUi.selectedDishIds, id];
        pkgUi.dishQuantities[id] = 1;
      }
      renderEventPackagesPage();
      return;
    }

    // Remove dish chip / course row
    const removeDishBtn = target.closest('[data-custom-remove-dish]');
    if (removeDishBtn) {
      const id = removeDishBtn.getAttribute('data-custom-remove-dish');
      if (!id) return;
      pkgUi.selectedDishIds = pkgUi.selectedDishIds.filter((d) => d !== id);
      delete pkgUi.dishQuantities[id];
      renderEventPackagesPage();
      return;
    }

    // Named actions
    const actionBtn = target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');

    if (action === 'back-to-occasions') {
      pkgUi.occasionSlug = null;
      pkgUi.packageId = null;
      pkgUi.customizerOpen = false;
      navigatePackageUrl({});
      renderEventPackagesPage();
      scrollToPageTop();
    } else if (action === 'back-to-occasion-list') {
      pkgUi.packageId = null;
      pkgUi.customizerOpen = false;
      navigatePackageUrl({ occasionSlug: pkgUi.occasionSlug });
      renderEventPackagesPage();
      scrollToPageTop();
    } else if (action === 'clear-pkg-search') {
      pkgUi.search = '';
      renderEventPackagesPage();
    } else if (action === 'reset-occ-filters') {
      pkgUi.search = '';
      pkgUi.occasionGroup = 'All';
      pkgUi.directoryDietary = 'All';
      pkgUi.budgetFilter = 'All';
      renderEventPackagesPage();
    } else if (action === 'reset-occ-pkg-filters') {
      pkgUi.dietaryFilter = 'All';
      pkgUi.budgetFilter = 'All';
      renderEventPackagesPage();
    } else if (action === 'toggle-customizer') {
      pkgUi.customizerOpen = !pkgUi.customizerOpen;
      renderEventPackagesPage();
      if (pkgUi.customizerOpen) {
        window.requestAnimationFrame(() => {
          document
            .getElementById('pkg-customizer-panel')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    } else if (action === 'open-customizer-scroll') {
      pkgUi.customizerOpen = true;
      renderEventPackagesPage();
      window.requestAnimationFrame(() => {
        document
          .getElementById('pkg-customizer-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (action === 'reset-custom-dishes') {
      const pkg = findPackageById(pkgUi.packageId);
      if (pkg) {
        pkgUi.selectedDishIds = [...pkg.dishIds];
        pkgUi.dishQuantities = {};
        pkg.dishIds.forEach((id) => {
          pkgUi.dishQuantities[id] = 1;
        });
        renderEventPackagesPage();
      }
    } else if (action === 'clear-picker-search') {
      pkgUi.pickerSearch = '';
      pkgUi.pickerVisibleCount = 24;
      renderEventPackagesPage();
    } else if (action === 'load-more-picker') {
      pkgUi.pickerVisibleCount += 24;
      renderEventPackagesPage();
    } else if (action === 'add-package-to-quote') {
      handleAddCurrentPackageToQuote();
    }
  });

  // Live input handlers inside #event-packages-root
  root.addEventListener('input', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    if (
      target.id === 'pkg-occasion-search' &&
      target instanceof HTMLInputElement
    ) {
      const pos = target.selectionStart || target.value.length;
      pkgUi.search = target.value;
      renderEventPackagesPage();
      const restored = document.getElementById('pkg-occasion-search');
      if (restored instanceof HTMLInputElement) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
      return;
    }

    if (
      target.id === 'pkg-picker-search' &&
      target instanceof HTMLInputElement
    ) {
      const pos = target.selectionStart || target.value.length;
      pkgUi.pickerSearch = target.value;
      pkgUi.pickerVisibleCount = 24;
      renderEventPackagesPage();
      const restored = document.getElementById('pkg-picker-search');
      if (restored instanceof HTMLInputElement) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
      return;
    }

    if (
      target.id === 'pkg-custom-guest-input' &&
      target instanceof HTMLInputElement
    ) {
      pkgUi.customGuestCount = target.value;
      root.querySelectorAll('.guest-preset-btn').forEach((btn) => {
        btn.classList.toggle(
          'active',
          !pkgUi.customGuestCount.trim() &&
            btn.getAttribute('data-custom-guest') === pkgUi.guestPreset
        );
      });
      return;
    }

    if (target.id === 'pkg-custom-date' && target instanceof HTMLInputElement) {
      pkgUi.eventDate = target.value;
      return;
    }

    if (
      target.id === 'pkg-custom-location' &&
      target instanceof HTMLInputElement
    ) {
      pkgUi.eventLocation = target.value;
      return;
    }

    if (
      target.id === 'pkg-custom-notes' &&
      target instanceof HTMLTextAreaElement
    ) {
      pkgUi.specialRequirements = target.value;
    }
  });

  root.addEventListener('change', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLSelectElement)) return;

    if (target.id === 'pkg-picker-cat') {
      pkgUi.pickerCategory = target.value;
      pkgUi.pickerVisibleCount = 24;
      renderEventPackagesPage();
    } else if (target.id === 'pkg-picker-diet') {
      pkgUi.pickerDiet = target.value;
      pkgUi.pickerVisibleCount = 24;
      renderEventPackagesPage();
    } else if (target.id === 'pkg-dir-budget' || target.id === 'pkg-occ-budget') {
      pkgUi.budgetFilter = target.value;
      renderEventPackagesPage();
    }
  });

  // Event delegation for Multi-Package Quote Cart Bar & Modal (#quote-cart-root)
  const cartRoot = document.getElementById('quote-cart-root');
  if (cartRoot) {
    cartRoot.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      // Close when clicking the backdrop itself (not inside the modal box)
      if (
        target.classList.contains('pkg-quote-modal-backdrop') &&
        target.getAttribute('data-quote-action') === 'close-modal'
      ) {
        pkgUi.quoteModalOpen = false;
        pkgUi.quoteSubmittedEnquiry = null;
        renderQuoteCartUI();
        return;
      }

      const remBtn = target.closest('[data-quote-remove]');
      if (remBtn) {
        const pkgId = remBtn.getAttribute('data-quote-remove');
        if (pkgId) {
          removeQuotePackageById(pkgId);
          renderEventPackagesPage();
        }
        return;
      }

      const actBtn = target.closest('[data-quote-action]');
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-quote-action');

      if (act === 'open-modal') {
        pkgUi.quoteSubmittedEnquiry = null;
        pkgUi.quoteFormError = '';
        pkgUi.quoteModalOpen = true;
        renderQuoteCartUI();
      } else if (act === 'close-modal') {
        pkgUi.quoteModalOpen = false;
        pkgUi.quoteSubmittedEnquiry = null;
        renderQuoteCartUI();
      } else if (act === 'add-another') {
        pkgUi.quoteModalOpen = false;
        pkgUi.packageId = null;
        pkgUi.customizerOpen = false;
        navigatePackageUrl({ occasionSlug: pkgUi.occasionSlug });
        renderEventPackagesPage();
        scrollToPageTop();
      } else if (act === 'clear-all-quotes') {
        persistQuotePackages([]);
        syncShortlistFromQuotePackages();
        pkgUi.quoteModalOpen = false;
        renderEventPackagesPage();
      }
    });

    cartRoot.addEventListener('input', () => {
      syncQuoteModalWhatsappHref();
    });

    cartRoot.addEventListener('submit', (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement) || form.id !== 'pkg-quote-enquiry-form') {
        return;
      }
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const eventType = String(fd.get('eventType') || '').trim() || 'Event Catering';
      const eventDate = String(fd.get('eventDate') || '').trim() || 'Flexible';
      const eventLocation = String(fd.get('eventLocation') || '').trim();
      const guestCount =
        String(fd.get('guestCount') || '').trim() || 'To be discussed';
      const notes = String(fd.get('message') || '').trim();

      if (name.length < 2) {
        pkgUi.quoteFormError = 'Please enter your full name.';
        renderQuoteCartUI();
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        pkgUi.quoteFormError = 'Please enter a valid 10-digit mobile number.';
        renderQuoteCartUI();
        return;
      }

      const now = new Date();
      const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(now.getDate()).padStart(2, '0')} ${String(
        now.getHours()
      ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const selectedPackagesCopy = structuredClone(state.quotePackages);
      const allDishNames = Array.from(
        new Set(selectedPackagesCopy.flatMap((q) => q.dishNames || []))
      );
      const pkgSummaryText = selectedPackagesCopy
        .map(
          (q) =>
            `${q.packageName} (${q.occasionName}, ${q.dietaryPreference}, ${q.guestCount}, ${q.dishNames.length} dishes${q.estimatedTotal ? `, Est. ${q.estimatedTotal}` : ''})`
        )
        .join(' | ');

      const newEnquiry = {
        id: `ENQ-${Math.floor(1042 + Math.random() * 8900)}`,
        name,
        phone,
        email: '',
        serviceType: eventType,
        eventDate,
        eventLocation,
        guestCount,
        selectedDishes: allDishNames,
        quotePackages: selectedPackagesCopy,
        message:
          notes ||
          `Event Package Quotation Request: ${pkgSummaryText || eventType}`,
        status: 'New',
        createdAt,
      };

      state.enquiries = [newEnquiry, ...state.enquiries];
      state.quoteIndex = (state.quoteIndex + 1) % HOSPITALITY_QUOTES.length;
      persistQuotePackages([]);
      state.shortlist = [];
      persistAll();

      pkgUi.quoteFormError = '';
      pkgUi.quoteSubmittedEnquiry = newEnquiry;
      renderEventPackagesPage();
    });
  }
}
