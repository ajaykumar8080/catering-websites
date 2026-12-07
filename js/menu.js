// ==========================================================================
// menu.js — Full Food Menu Page (food-menu.html)
// Supports URL ?category= filtering, live per-category dish counts, instant
// search, smooth pagination for 1,380+ dishes, and localStorage Quote Shortlist.
// ==========================================================================

import { MEAL_CATEGORIES } from './data.js';
import { ICONS, escapeHtml, persistShortlist, state } from './store.js';

const PAGE_BATCH_SIZE = 60;

export function renderFullMenuPage() {
  const container = document.getElementById('menu-items-container');
  if (!container) return;

  const available = state.menuItems.filter((item) => item.available);
  const query = state.menuSearch.trim().toLowerCase();

  // Compute live per-category counts respecting current cuisine, dietary & search filters
  const baseMatches = available.filter((item) => {
    if (state.menuCuisine !== 'All' && item.cuisine !== state.menuCuisine) return false;
    if (state.menuDietary !== 'All' && item.dietary !== state.menuDietary) return false;
    if (
      query &&
      !item.name.toLowerCase().includes(query) &&
      !item.description.toLowerCase().includes(query) &&
      !item.cuisine.toLowerCase().includes(query) &&
      !item.category.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  const catCounts = { All: baseMatches.length };
  for (const cat of MEAL_CATEGORIES) catCounts[cat] = 0;
  for (const item of baseMatches) {
    if (catCounts[item.category] !== undefined) {
      catCounts[item.category] += 1;
    }
  }

  const filtered =
    state.menuCategory === 'All'
      ? baseMatches
      : baseMatches.filter((item) => item.category === state.menuCategory);

  const visibleItems = filtered.slice(0, state.menuVisibleCount);
  const remainingCount = Math.max(0, filtered.length - visibleItems.length);

  // Update active states & live counts for Meal Category tabs
  document.querySelectorAll('[data-menu-cat]').forEach((btn) => {
    const cat = btn.getAttribute('data-menu-cat') || 'All';
    const active = cat === state.menuCategory;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    const label = cat === 'All' ? 'All Meals' : cat;
    const count = catCounts[cat] ?? 0;
    btn.textContent = `${label} (${count})`;
  });

  document.querySelectorAll('[data-menu-cuisine]').forEach((btn) => {
    const active = btn.getAttribute('data-menu-cuisine') === state.menuCuisine;
    btn.classList.toggle('active-brand', active);
  });

  document.querySelectorAll('[data-menu-diet]').forEach((btn) => {
    const active = btn.getAttribute('data-menu-diet') === state.menuDietary;
    btn.classList.toggle('active-dark', active);
  });

  // Sync search clear button & dish count
  const searchInput = document.getElementById('menu-search-input');
  if (searchInput instanceof HTMLInputElement && searchInput.value !== state.menuSearch) {
    searchInput.value = state.menuSearch;
  }

  const clearBtn = document.getElementById('menu-search-clear');
  if (clearBtn) clearBtn.classList.toggle('hidden', !state.menuSearch);

  const countLabel = document.getElementById('menu-count-label');
  if (countLabel) {
    countLabel.innerHTML = `Showing <strong style="color:var(--text-900);">${visibleItems.length}</strong> of <strong style="color:var(--text-900);">${filtered.length}</strong> matching dishes (${available.length} total)`;
  }

  const hasFilters =
    state.menuCategory !== 'All' ||
    state.menuCuisine !== 'All' ||
    state.menuDietary !== 'All' ||
    query.length > 0;

  const resetBtn = document.getElementById('menu-reset-btn');
  if (resetBtn) resetBtn.classList.toggle('hidden', !hasFilters);

  // Update Shortlist Banner (links straight to index.html#contact)
  const banner = document.getElementById('menu-shortlist-banner');
  if (banner) {
    if (state.shortlist.length === 0) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
    } else {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div style="min-width:0;">
          <div class="tabular-nums" style="font-size:14px;font-weight:600;color:var(--text-900);">
            ${state.shortlist.length} ${state.shortlist.length === 1 ? 'dish' : 'dishes'} shortlisted for your enquiry
          </div>
          <p class="truncate" style="margin-top:4px;font-size:12px;color:var(--text-600);">
            ${escapeHtml(state.shortlist.join(' · '))}
          </p>
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex-shrink:0;">
          <button type="button" data-action="clear-shortlist" style="background:none;border:none;font-size:12px;font-weight:500;color:var(--text-600);">Clear</button>
          <a href="/index.html#contact" class="btn btn-primary">Request Quote for Selected</a>
        </div>
      `;
    }
  }

  // Render Dish Cards or Empty State
  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="margin-top:32px;padding:48px 24px;text-align:center;border:1px solid var(--border-200);border-radius:var(--radius-lg);background:var(--surface-50);">
        <h2 style="font-size:18px;font-weight:600;color:var(--text-900);">No dishes match your current filters</h2>
        <p style="margin-top:6px;font-size:14px;color:var(--text-600);">Try clearing a filter or contact us directly—we also prepare custom regional menus on request.</p>
        <button type="button" class="btn btn-primary" style="margin-top:18px;" data-action="reset-menu-filters">Show All Dishes</button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="menu-grid">
      ${visibleItems
        .map((item) => {
          const isAdded = state.shortlist.includes(item.name);
          const isVeg = item.dietary === 'Veg';
          return `
            <article class="dish-card ${isAdded ? 'selected' : ''}">
              <div>
                <div class="dish-top">
                  <div class="meta-line">
                    <span style="font-weight:500;color:var(--text-700);">${escapeHtml(item.cuisine)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(item.category)}</span>
                    ${
                      item.signature
                        ? `<span aria-hidden="true">·</span><span style="color:var(--brand-700);font-weight:500;">Signature</span>`
                        : ''
                    }
                  </div>
                  <span class="diet-mark">
                    <span class="diet-box ${isVeg ? '' : 'non-veg'}" aria-hidden="true"><span class="diet-dot"></span></span>
                    <span>${escapeHtml(item.dietary)}</span>
                  </span>
                </div>
                <h2 class="dish-name">${escapeHtml(item.name)}</h2>
                <p class="dish-desc">${escapeHtml(item.description)}</p>
              </div>

              <div class="dish-footer">
                <span style="font-size:12px;color:var(--text-500);">Available for bulk &amp; live counters</span>
                <button type="button" class="btn-quote-toggle ${isAdded ? 'added' : ''}" data-toggle-dish="${escapeHtml(item.name)}">
                  ${isAdded ? `${ICONS.check}<span>Added</span>` : `${ICONS.plus}<span>Add to Quote</span>`}
                </button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
    ${
      remainingCount > 0
        ? `
          <div style="margin-top:32px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;">
            <button type="button" class="btn btn-primary" data-action="load-more-menu">
              Load More Dishes (${Math.min(PAGE_BATCH_SIZE, remainingCount)} more)
            </button>
            <button type="button" class="btn btn-outline" data-action="show-all-menu">
              Show All ${filtered.length} Dishes
            </button>
          </div>
        `
        : ''
    }
  `;
}

export function initMenuSection() {
  // Check URL query param (?category=Breakfast, Lunch, etc.)
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('category');
  if (urlCat && MEAL_CATEGORIES.includes(urlCat)) {
    state.menuCategory = urlCat;
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const catBtn = target.closest('[data-menu-cat]');
    if (catBtn) {
      state.menuCategory = catBtn.getAttribute('data-menu-cat') || 'All';
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
      return;
    }

    const cuisineBtn = target.closest('[data-menu-cuisine]');
    if (cuisineBtn) {
      state.menuCuisine = cuisineBtn.getAttribute('data-menu-cuisine') || 'All';
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
      return;
    }

    const dietBtn = target.closest('[data-menu-diet]');
    if (dietBtn) {
      state.menuDietary = dietBtn.getAttribute('data-menu-diet') || 'All';
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
      return;
    }

    const dishBtn = target.closest('[data-toggle-dish]');
    if (dishBtn) {
      const dishName = dishBtn.getAttribute('data-toggle-dish');
      if (!dishName) return;
      state.shortlist = state.shortlist.includes(dishName)
        ? state.shortlist.filter((d) => d !== dishName)
        : [...state.shortlist, dishName];
      persistShortlist();
      renderFullMenuPage();
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'clear-menu-search') {
      state.menuSearch = '';
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
    } else if (action === 'reset-menu-filters') {
      state.menuCategory = 'All';
      state.menuCuisine = 'All';
      state.menuDietary = 'All';
      state.menuSearch = '';
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
    } else if (action === 'load-more-menu') {
      state.menuVisibleCount += PAGE_BATCH_SIZE;
      renderFullMenuPage();
    } else if (action === 'show-all-menu') {
      state.menuVisibleCount = state.menuItems.length;
      renderFullMenuPage();
    } else if (action === 'clear-shortlist') {
      state.shortlist = [];
      persistShortlist();
      renderFullMenuPage();
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.id === 'menu-search-input') {
      state.menuSearch = target.value;
      state.menuVisibleCount = PAGE_BATCH_SIZE;
      renderFullMenuPage();
    }
  });

  renderFullMenuPage();
}
