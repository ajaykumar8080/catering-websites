// ==========================================================================
// admin.js — Administration Dashboard
// Manage Enquiries, Event Packages, Event Occasions, Menu Items & Services.
// All edits persist in localStorage and update the public site immediately.
// ==========================================================================

import {
  CUISINES,
  IMAGES,
  INITIAL_ENQUIRIES,
  INITIAL_MENU_ITEMS,
  INITIAL_SERVICES,
  MEAL_CATEGORIES,
} from './data.js';
import {
  INITIAL_EVENT_PACKAGES,
  INITIAL_OCCASIONS,
  computePackageDietary,
  resolvePackageMenu,
} from './event-packages-data.js';
import {
  ICONS,
  STORAGE_KEYS,
  escapeHtml,
  persistAll,
  state,
} from './store.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { renderFullMenuPage } from './menu.js';
import { renderEventPackagesPage } from './event-packages.js';

const IMAGE_PRESET_OPTIONS = [
  { label: 'Grand Wedding Banquet', url: IMAGES.wedding },
  { label: 'Wedding Reception Buffet', url: IMAGES.galleryWedding },
  { label: 'Engagement Buffet', url: IMAGES.occasionEngagement },
  { label: 'Birthday Party Feast', url: IMAGES.birthday },
  { label: 'Bachelor Party Spread', url: IMAGES.occasionBachelor },
  { label: 'Baby Shower / Seemantham', url: IMAGES.occasionBabyShower },
  { label: 'Housewarming / Traditional Feast', url: IMAGES.southIndian },
  { label: 'Iftar / Ramadan Feast', url: IMAGES.occasionIftar },
  { label: 'Corporate Catering Setup', url: IMAGES.corporate },
  { label: 'Executive Buffet', url: IMAGES.heroBuffet },
  { label: 'Campus & College Dining', url: IMAGES.campus },
  { label: 'Outdoor Live Counters', url: IMAGES.outdoor },
  { label: 'North Indian Curry Feast', url: IMAGES.northIndian },
  { label: 'Indo-Chinese Live Wok', url: IMAGES.chinese },
  { label: 'Social Gatherings Spread', url: IMAGES.events },
];

const MEAL_TYPE_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `occasion-${Date.now()}`;
}

function readAndCompressImageFile(file, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const rawDataUrl = String(reader.result || '');
    const img = new Image();
    img.onload = () => {
      const maxWidth = 880;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        try {
          callback(canvas.toDataURL('image/jpeg', 0.8));
          return;
        } catch {
          // Fallback to raw data URL
        }
      }
      callback(rawDataUrl);
    };
    img.onerror = () => callback(rawDataUrl);
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

export function renderAdminDashboard() {
  const root = document.getElementById('admin-dashboard-root');
  if (!root) return;

  const newCount = state.enquiries.filter((e) => e.status === 'New').length;
  const activeServicesCount = state.services.filter((s) => s.active).length;
  const activePackagesCount = state.eventPackages.filter(
    (p) => p.active !== false
  ).length;
  const activeOccasionsCount = state.occasions.filter(
    (o) => o.active !== false
  ).length;

  const filteredEnquiries =
    state.adminStatusFilter === 'All'
      ? state.enquiries
      : state.enquiries.filter((e) => e.status === state.adminStatusFilter);

  const mq = state.adminMenuSearch.trim().toLowerCase();
  const filteredMenu = !mq
    ? state.menuItems
    : state.menuItems.filter(
        (m) =>
          m.name.toLowerCase().includes(mq) ||
          m.cuisine.toLowerCase().includes(mq) ||
          m.category.toLowerCase().includes(mq) ||
          m.dietary.toLowerCase().includes(mq)
      );

  const editMenu = state.adminEditingMenuId
    ? state.menuItems.find((m) => m.id === state.adminEditingMenuId)
    : null;
  const editService = state.adminEditingServiceId
    ? state.services.find((s) => s.id === state.adminEditingServiceId)
    : null;
  const editOccasion = state.adminEditingOccasionId
    ? state.occasions.find((o) => o.id === state.adminEditingOccasionId)
    : null;
  const editPackage = state.adminEditingPackageId
    ? state.eventPackages.find((p) => p.id === state.adminEditingPackageId)
    : null;

  let tabBodyHTML = '';

  // ------------------------------------------------------------------------
  // TAB 1: CUSTOMER & PACKAGE QUOTATION ENQUIRIES
  // ------------------------------------------------------------------------
  if (state.adminTab === 'enquiries') {
    tabBodyHTML = `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;color:var(--text-900);">Customer, Event Package &amp; Corporate Enquiries</h2>
          <div class="segmented-group">
            ${['All', 'New', 'Contacted', 'Confirmed']
              .map(
                (st) => `
                  <button type="button" class="seg-btn ${state.adminStatusFilter === st ? 'active' : ''}" data-admin-status="${st}">
                    ${st}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        ${
          filteredEnquiries.length === 0
            ? `<div style="padding:48px;text-align:center;font-size:14px;color:var(--text-500);">No enquiries found for this filter.</div>`
            : filteredEnquiries
                .map((enq) => {
                  const digits = enq.phone.replace(/\D/g, '');
                  const waHref = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(
                    `Hello ${enq.name}, thank you for contacting Flavor Land Food Solutions regarding ${enq.serviceType}.`
                  )}`;
                  const quotePkgs = Array.isArray(enq.quotePackages)
                    ? enq.quotePackages
                    : [];
                  return `
                    <div class="enquiry-row">
                      <div>
                        <div class="mono" style="font-size:12px;color:var(--text-500);">${escapeHtml(enq.id)} · ${escapeHtml(enq.createdAt)}</div>
                        <h3 style="margin-top:6px;font-size:18px;font-weight:700;color:var(--text-900);">${escapeHtml(enq.name)}</h3>
                        <div class="mono" style="margin-top:4px;font-size:13px;color:var(--text-700);">${escapeHtml(enq.phone)}</div>
                        ${enq.email ? `<div style="font-size:12px;color:var(--text-500);margin-top:2px;">${escapeHtml(enq.email)}</div>` : ''}
                      </div>
                      <div style="font-size:14px;">
                        <div style="font-weight:600;color:var(--text-900);">${escapeHtml(enq.serviceType)}</div>
                        <div class="tabular-nums" style="margin-top:4px;font-size:12px;color:var(--text-500);">
                          Date: ${escapeHtml(enq.eventDate)} · Guests: ${escapeHtml(enq.guestCount)}${enq.eventLocation ? ` · Location: ${escapeHtml(enq.eventLocation)}` : ''}
                        </div>
                        <p style="margin-top:8px;color:var(--text-700);line-height:1.55;">${escapeHtml(enq.message)}</p>
                        ${
                          quotePkgs.length > 0
                            ? `
                              <div class="admin-enq-packages">
                                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--brand-700);">
                                  Requested Event Packages (${quotePkgs.length})
                                </div>
                                ${quotePkgs
                                  .map(
                                    (qp) => `
                                      <div style="margin-top:4px;font-size:12px;color:var(--text-800);">
                                        <strong>${escapeHtml(qp.packageName)}</strong> (${escapeHtml(qp.occasionName)} · ${escapeHtml(qp.dietaryPreference)} · ${escapeHtml(qp.guestCount)} · ${(qp.dishNames || []).length} dishes${qp.estimatedTotal ? ` · Est. ${escapeHtml(qp.estimatedTotal)}` : ''})
                                      </div>
                                    `
                                  )
                                  .join('')}
                              </div>
                            `
                            : ''
                        }
                        ${
                          enq.selectedDishes && enq.selectedDishes.length > 0
                            ? `<p style="margin-top:6px;font-size:12px;color:var(--brand-700);">Selected Dishes (${enq.selectedDishes.length}): ${escapeHtml(enq.selectedDishes.slice(0, 14).join(', '))}${enq.selectedDishes.length > 14 ? ` + ${enq.selectedDishes.length - 14} more` : ''}</p>`
                            : ''
                        }
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;">
                        <select class="field-input" style="width:auto;padding:7px 10px;font-size:12px;font-weight:600;" data-enquiry-status="${escapeHtml(enq.id)}" aria-label="Status for ${escapeHtml(enq.name)}">
                          <option value="New" ${enq.status === 'New' ? 'selected' : ''}>Status: New</option>
                          <option value="Contacted" ${enq.status === 'Contacted' ? 'selected' : ''}>Status: Contacted</option>
                          <option value="Confirmed" ${enq.status === 'Confirmed' ? 'selected' : ''}>Status: Confirmed</option>
                        </select>
                        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-soft" style="padding:7px 12px;font-size:12px;">
                          ${ICONS.whatsapp}
                          <span>WhatsApp</span>
                        </a>
                        <button type="button" class="icon-btn danger" data-delete-enquiry="${escapeHtml(enq.id)}" aria-label="Delete enquiry">
                          ${ICONS.trash}
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </section>
    `;

  // ------------------------------------------------------------------------
  // TAB 2: EVENT PACKAGES MANAGEMENT
  // ------------------------------------------------------------------------
  } else if (state.adminTab === 'packages') {
    const filteredPackages = state.eventPackages.filter((pkg) => {
      if (
        state.adminPackageOccasionFilter !== 'All' &&
        pkg.occasionId !== state.adminPackageOccasionFilter
      ) {
        return false;
      }
      return true;
    });

    const draftDishSet = new Set(state.adminPackageDraftDishIds);
    const dishQuery = state.adminPackageDishSearch.trim().toLowerCase();
    const dishPickerResults = state.menuItems
      .filter((m) => {
        if (!dishQuery) return true;
        return (
          m.name.toLowerCase().includes(dishQuery) ||
          m.cuisine.toLowerCase().includes(dishQuery) ||
          m.category.toLowerCase().includes(dishQuery)
        );
      })
      .slice(0, 40);

    const previewPkgImg =
      state.adminPackageImageDataUrl ||
      editPackage?.image ||
      IMAGES.wedding;
    const draftResolvedDishes = state.adminPackageDraftDishIds
      .map((id) => state.menuItems.find((m) => m.id === id))
      .filter(Boolean);

    tabBodyHTML = `
      ${
        state.adminPackageFormOpen
          ? `
            <form id="admin-package-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editPackage ? 'Edit Event Package' : 'Add New Event Package'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-package-form" aria-label="Close form">${ICONS.close}</button>
              </div>

              <div class="form-grid-3">
                <div>
                  <label class="field-label">Occasion Category *</label>
                  <select name="occasionId" required class="field-input">
                    ${state.occasions
                      .map(
                        (o) =>
                          `<option value="${escapeHtml(o.id)}" ${(editPackage?.occasionId || (state.adminPackageOccasionFilter !== 'All' ? state.adminPackageOccasionFilter : state.occasions[0]?.id)) === o.id ? 'selected' : ''}>${escapeHtml(o.name)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label">Package Name *</label>
                  <input name="name" type="text" required class="field-input" value="${escapeHtml(editPackage?.name || '')}" placeholder="e.g., Grand Royal Wedding Buffet" />
                </div>
                <div>
                  <label class="field-label">Dietary Label</label>
                  <select name="dietary" class="field-input">
                    ${['Veg', 'Non-Veg', 'Both']
                      .map((d) => {
                        const cur =
                          editPackage?.dietary === 'Mixed'
                            ? 'Both'
                            : editPackage?.dietary || 'Veg';
                        return `<option value="${d}" ${cur === d ? 'selected' : ''}>${d}</option>`;
                      })
                      .join('')}
                  </select>
                </div>
              </div>

              <div class="form-grid-3">
                <div>
                  <label class="field-label">Min Guests</label>
                  <input name="minGuests" type="number" min="10" class="field-input" value="${escapeHtml(editPackage?.minGuests ?? 50)}" />
                </div>
                <div>
                  <label class="field-label">Max Guests</label>
                  <input name="maxGuests" type="number" min="10" class="field-input" value="${escapeHtml(editPackage?.maxGuests ?? 500)}" />
                </div>
                <div>
                  <label class="field-label">Price per Person (Optional)</label>
                  <input name="price" type="text" class="field-input" value="${escapeHtml(editPackage?.price || '')}" placeholder="e.g., ₹450 / person (blank = Custom Quote)" />
                </div>
              </div>

              <div>
                <label class="field-label">Short Description</label>
                <textarea name="description" rows="2" class="field-input" placeholder="Describe this catering package...">${escapeHtml(editPackage?.description || '')}</textarea>
              </div>

              <div class="form-grid-2">
                <div>
                  <label class="field-label">Package Image (Upload or Select Preset)</label>
                  <div class="admin-img-preview-row">
                    <img src="${escapeHtml(previewPkgImg)}" alt="Package preview" class="admin-img-thumb" />
                    <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
                      <input type="file" id="admin-pkg-image-file" accept="image/*" class="field-input" style="padding:6px 10px;font-size:12px;" />
                      <select name="imagePreset" id="admin-pkg-image-preset" class="field-input" style="font-size:12px;">
                        <option value="">Keep current / uploaded image</option>
                        ${IMAGE_PRESET_OPTIONS.map(
                          (opt) =>
                            `<option value="${escapeHtml(opt.url)}" ${previewPkgImg === opt.url ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
                        ).join('')}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label class="field-label">Meal Suitability</label>
                  <div style="display:flex;flex-wrap:wrap;gap:14px;padding-top:8px;font-size:13px;">
                    ${MEAL_TYPE_OPTIONS.map((mt) => {
                      const checked = (editPackage?.mealTypes || ['Lunch', 'Dinner']).includes(mt);
                      return `
                        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                          <input type="checkbox" name="mealTypes" value="${mt}" ${checked ? 'checked' : ''} />
                          <span>${mt}</span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>

              <!-- Live Food Menu Dish Picker for Package -->
              <div class="admin-pkg-dish-picker">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                  <div style="font-size:13px;font-weight:700;color:var(--text-900);">
                    Included Dishes from Food Menu (${draftResolvedDishes.length} selected)
                  </div>
                  <div class="search-box" style="max-width:280px;">
                    <span class="search-icon">${ICONS.search}</span>
                    <input
                      id="admin-pkg-dish-search"
                      type="text"
                      class="search-input"
                      value="${escapeHtml(state.adminPackageDishSearch)}"
                      placeholder="Search dishes to add/remove..."
                    />
                  </div>
                </div>

                ${
                  draftResolvedDishes.length > 0
                    ? `
                      <div class="shortlist-chips" style="margin-top:10px;max-height:110px;overflow-y:auto;">
                        ${draftResolvedDishes
                          .map(
                            (d) => `
                              <button type="button" class="shortlist-chip" data-admin-toggle-pkg-dish="${escapeHtml(d.id)}" title="Remove ${escapeHtml(d.name)}">
                                <span>${escapeHtml(d.name)}</span>
                                ${ICONS.close}
                              </button>
                            `
                          )
                          .join('')}
                      </div>
                    `
                    : `<p style="margin-top:8px;font-size:12px;color:var(--text-500);">No dishes selected yet. Click + Add below to build this package menu.</p>`
                }

                <div class="admin-pkg-dish-list">
                  ${dishPickerResults
                    .map((dish) => {
                      const added = draftDishSet.has(dish.id);
                      return `
                        <div class="pkg-picker-row ${added ? 'added' : ''}">
                          <div class="pkg-picker-row-info">
                            <span class="diet-box ${dish.dietary === 'Non-Veg' ? 'non-veg' : ''}" aria-hidden="true"><span class="diet-dot"></span></span>
                            <div>
                              <div class="pkg-picker-row-name">${escapeHtml(dish.name)}</div>
                              <div class="pkg-picker-row-meta">${escapeHtml(dish.cuisine)} · ${escapeHtml(dish.category)}</div>
                            </div>
                          </div>
                          <button type="button" class="btn-quote-toggle ${added ? 'added' : ''}" data-admin-toggle-pkg-dish="${escapeHtml(dish.id)}">
                            ${added ? `${ICONS.check}<span>Added</span>` : `${ICONS.plus}<span>Add</span>`}
                          </button>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>

              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <div style="display:flex;gap:18px;font-size:14px;">
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="featured" type="checkbox" ${editPackage?.featured ? 'checked' : ''} />
                    <span>Featured Package</span>
                  </label>
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="active" type="checkbox" ${editPackage ? (editPackage.active !== false ? 'checked' : '') : 'checked'} />
                    <span>Active on Public Website</span>
                  </label>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-package-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editPackage ? 'Save Package Changes' : 'Add Event Package'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;">Event Packages (${filteredPackages.length})</h2>
          <select id="admin-pkg-occ-filter" class="field-input" style="max-width:280px;" aria-label="Filter packages by occasion">
            <option value="All" ${state.adminPackageOccasionFilter === 'All' ? 'selected' : ''}>All 32+ Occasions (${state.eventPackages.length})</option>
            ${state.occasions
              .map((o) => {
                const cnt = state.eventPackages.filter((p) => p.occasionId === o.id).length;
                return `<option value="${escapeHtml(o.id)}" ${state.adminPackageOccasionFilter === o.id ? 'selected' : ''}>${escapeHtml(o.name)} (${cnt})</option>`;
              })
              .join('')}
          </select>
        </div>

        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Occasion</th>
                <th>Dishes / Diet</th>
                <th>Guests / Price</th>
                <th>Status</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPackages
                .map((pkg) => {
                  const occ = state.occasions.find((o) => o.id === pkg.occasionId);
                  const { dishes } = resolvePackageMenu(pkg.dishIds, state.menuItems);
                  const diet = computePackageDietary(dishes, pkg.dietary);
                  const isActive = pkg.active !== false;
                  return `
                    <tr>
                      <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                          <img src="${escapeHtml(pkg.image || occ?.image || IMAGES.wedding)}" alt="" class="admin-img-thumb" style="width:52px;height:40px;" />
                          <div>
                            <div style="font-weight:600;color:var(--text-900);">${escapeHtml(pkg.name)}</div>
                            <div style="font-size:11px;color:var(--text-500);">${pkg.featured ? 'Featured · ' : ''}${escapeHtml((pkg.mealTypes || ['Lunch']).join(', '))}</div>
                          </div>
                        </div>
                      </td>
                      <td style="font-size:13px;color:var(--text-700);">${escapeHtml(occ?.name || '—')}</td>
                      <td class="tabular-nums" style="font-size:12px;">
                        <div style="font-weight:600;color:var(--text-900);">${dishes.length} Dishes</div>
                        <div style="color:${diet === 'Veg' ? 'var(--brand-700)' : diet === 'Non-Veg' ? 'var(--danger-700)' : 'var(--text-600)'};font-weight:600;">${escapeHtml(diet)}</div>
                      </td>
                      <td class="tabular-nums" style="font-size:12px;">
                        <div>${pkg.minGuests}–${pkg.maxGuests} Guests</div>
                        <div style="color:${pkg.price ? 'var(--brand-700)' : 'var(--text-500)'};font-weight:${pkg.price ? '700' : '400'};">
                          ${pkg.price ? escapeHtml(pkg.price) : 'Custom Quote'}
                        </div>
                      </td>
                      <td>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          <button type="button" class="btn ${isActive ? 'btn-soft' : 'btn-outline'}" style="padding:4px 10px;font-size:11px;" data-toggle-pkg-active="${escapeHtml(pkg.id)}">
                            ${isActive ? 'Active' : 'Disabled'}
                          </button>
                          <button type="button" class="btn ${pkg.featured ? 'btn-soft' : 'btn-outline'}" style="padding:4px 8px;font-size:11px;" data-toggle-pkg-featured="${escapeHtml(pkg.id)}" title="Toggle featured">
                            ${pkg.featured ? '★ Featured' : '☆ Feature'}
                          </button>
                        </div>
                      </td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="icon-btn" data-edit-package="${escapeHtml(pkg.id)}" aria-label="Edit ${escapeHtml(pkg.name)}">${ICONS.edit}</button>
                        <button type="button" class="icon-btn danger" data-delete-package="${escapeHtml(pkg.id)}" aria-label="Delete ${escapeHtml(pkg.name)}">${ICONS.trash}</button>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

  // ------------------------------------------------------------------------
  // TAB 3: EVENT OCCASION CATEGORIES MANAGEMENT
  // ------------------------------------------------------------------------
  } else if (state.adminTab === 'occasions') {
    const previewOccImg =
      state.adminOccasionImageDataUrl ||
      editOccasion?.image ||
      IMAGES.wedding;

    tabBodyHTML = `
      ${
        state.adminOccasionFormOpen
          ? `
            <form id="admin-occasion-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editOccasion ? 'Edit Event Occasion' : 'Add New Event Occasion'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-occasion-form" aria-label="Close form">${ICONS.close}</button>
              </div>

              <div class="form-grid-3">
                <div>
                  <label class="field-label">Occasion Name *</label>
                  <input name="name" type="text" required class="field-input" value="${escapeHtml(editOccasion?.name || '')}" placeholder="e.g., Sangeet Night / Naming Ceremony" />
                </div>
                <div>
                  <label class="field-label">Short Tagline *</label>
                  <input name="tagline" type="text" required class="field-input" value="${escapeHtml(editOccasion?.tagline || '')}" placeholder="e.g., Vibrant evening snacks & grand dinner spreads" />
                </div>
                <div>
                  <label class="field-label">Linked Catering Service</label>
                  <select name="defaultService" class="field-input">
                    ${state.services
                      .map(
                        (s) =>
                          `<option value="${escapeHtml(s.title)}" ${(editOccasion?.defaultService || state.services[0]?.title) === s.title ? 'selected' : ''}>${escapeHtml(s.title)}</option>`
                      )
                      .join('')}
                  </select>
                </div>
              </div>

              <div>
                <label class="field-label">Description</label>
                <textarea name="description" rows="2" class="field-input" placeholder="Describe catering options for this occasion...">${escapeHtml(editOccasion?.description || '')}</textarea>
              </div>

              <div>
                <label class="field-label">Occasion Image (Upload or Select Preset)</label>
                <div class="admin-img-preview-row">
                  <img src="${escapeHtml(previewOccImg)}" alt="Occasion preview" class="admin-img-thumb" />
                  <div style="flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
                    <input type="file" id="admin-occ-image-file" accept="image/*" class="field-input" style="padding:6px 10px;font-size:12px;" />
                    <select name="imagePreset" id="admin-occ-image-preset" class="field-input" style="font-size:12px;">
                      <option value="">Keep current / uploaded image</option>
                      ${IMAGE_PRESET_OPTIONS.map(
                        (opt) =>
                          `<option value="${escapeHtml(opt.url)}" ${previewOccImg === opt.url ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
                      ).join('')}
                    </select>
                  </div>
                </div>
              </div>

              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:14px;cursor:pointer;">
                  <input name="active" type="checkbox" ${editOccasion ? (editOccasion.active !== false ? 'checked' : '') : 'checked'} />
                  <span>Active on Public Website</span>
                </label>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-occasion-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editOccasion ? 'Save Occasion Changes' : 'Add Occasion'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;">Event Occasion Categories (${state.occasions.length})</h2>
          <span style="font-size:13px;color:var(--text-500);">Active: ${activeOccasionsCount} / ${state.occasions.length}</span>
        </div>
        ${state.occasions
          .map((occ) => {
            const pkgCount = state.eventPackages.filter(
              (p) => p.occasionId === occ.id
            ).length;
            const isActive = occ.active !== false;
            return `
              <div style="padding:16px 20px;border-bottom:1px solid var(--border-200);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <div style="display:flex;align-items:center;gap:14px;max-width:740px;">
                  <img src="${escapeHtml(occ.image)}" alt="${escapeHtml(occ.name)}" class="admin-img-thumb" />
                  <div>
                    <div class="meta-line tabular-nums">
                      <span class="meta-code">${pkgCount} ${pkgCount === 1 ? 'Package' : 'Packages'}</span>
                      <span aria-hidden="true">·</span>
                      <span>${escapeHtml(occ.defaultService)}</span>
                    </div>
                    <h3 style="margin-top:4px;font-size:16px;font-weight:700;color:var(--text-900);">${escapeHtml(occ.name)}</h3>
                    <p style="margin-top:2px;font-size:13px;color:var(--text-600);">${escapeHtml(occ.tagline)}</p>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <button type="button" class="btn ${isActive ? 'btn-soft' : 'btn-outline'}" style="padding:6px 12px;font-size:12px;" data-toggle-occ-active="${escapeHtml(occ.id)}">
                    ${isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button type="button" class="icon-btn" data-edit-occasion="${escapeHtml(occ.id)}" aria-label="Edit ${escapeHtml(occ.name)}">${ICONS.edit}</button>
                  <button type="button" class="icon-btn danger" data-delete-occasion="${escapeHtml(occ.id)}" aria-label="Delete ${escapeHtml(occ.name)}">${ICONS.trash}</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </section>
    `;

  // ------------------------------------------------------------------------
  // TAB 4: MENU ITEMS MANAGEMENT
  // ------------------------------------------------------------------------
  } else if (state.adminTab === 'menu') {
    tabBodyHTML = `
      ${
        state.adminMenuFormOpen
          ? `
            <form id="admin-menu-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editMenu ? 'Edit Menu Dish' : 'Add New Menu Dish'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-menu-form" aria-label="Close form">${ICONS.close}</button>
              </div>
              <div class="form-grid-4">
                <div>
                  <label class="field-label">Dish Name *</label>
                  <input name="name" type="text" required class="field-input" value="${escapeHtml(editMenu?.name || '')}" placeholder="e.g., Hyderabadi Chicken Biryani" />
                </div>
                <div>
                  <label class="field-label">Cuisine</label>
                  <select name="cuisine" class="field-input">
                    ${CUISINES.map(
                      (c) =>
                        `<option value="${c}" ${(editMenu?.cuisine || 'South Indian') === c ? 'selected' : ''}>${c}</option>`
                    ).join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label">Meal Category</label>
                  <select name="category" class="field-input">
                    ${MEAL_CATEGORIES.map(
                      (c) =>
                        `<option value="${c}" ${(editMenu?.category || 'Lunch') === c ? 'selected' : ''}>${c}</option>`
                    ).join('')}
                  </select>
                </div>
                <div>
                  <label class="field-label">Dietary</label>
                  <select name="dietary" class="field-input">
                    <option value="Veg" ${(editMenu?.dietary || 'Veg') === 'Veg' ? 'selected' : ''}>Veg</option>
                    <option value="Non-Veg" ${editMenu?.dietary === 'Non-Veg' ? 'selected' : ''}>Non-Veg</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="field-label">Description</label>
                <input name="description" type="text" class="field-input" value="${escapeHtml(editMenu?.description || '')}" placeholder="Short appetizing description..." />
              </div>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <div style="display:flex;gap:18px;font-size:14px;">
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="signature" type="checkbox" ${editMenu?.signature ? 'checked' : ''} />
                    <span>Signature Dish</span>
                  </label>
                  <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                    <input name="available" type="checkbox" ${editMenu ? (editMenu.available ? 'checked' : '') : 'checked'} />
                    <span>Visible on Website</span>
                  </label>
                </div>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-menu-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editMenu ? 'Save Changes' : 'Add Dish'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;">Menu Catalog (${filteredMenu.length})</h2>
          <div class="search-box" style="max-width:280px;">
            <span class="search-icon">${ICONS.search}</span>
            <input id="admin-menu-search" type="text" class="search-input" value="${escapeHtml(state.adminMenuSearch)}" placeholder="Filter menu by name or cuisine..." />
          </div>
        </div>
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Dish Name</th>
                <th>Cuisine</th>
                <th>Meal</th>
                <th>Dietary</th>
                <th>Visibility</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredMenu
                .slice(0, state.adminMenuVisibleCount)
                .map(
                  (item) => `
                    <tr>
                      <td>
                        <div style="font-weight:600;color:var(--text-900);">${escapeHtml(item.name)}</div>
                        <div class="truncate" style="font-size:12px;color:var(--text-500);max-width:380px;">${escapeHtml(item.description)}</div>
                      </td>
                      <td>${escapeHtml(item.cuisine)}</td>
                      <td>${escapeHtml(item.category)}</td>
                      <td style="font-size:12px;font-weight:600;color:${item.dietary === 'Veg' ? 'var(--brand-700)' : 'var(--danger-700)'};">${escapeHtml(item.dietary)}</td>
                      <td>
                        <button type="button" class="btn ${item.available ? 'btn-soft' : 'btn-outline'}" style="padding:4px 10px;font-size:12px;" data-toggle-menu-avail="${escapeHtml(item.id)}">
                          ${item.available ? 'Visible' : 'Hidden'}
                        </button>
                      </td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="icon-btn" data-edit-menu="${escapeHtml(item.id)}" aria-label="Edit ${escapeHtml(item.name)}">${ICONS.edit}</button>
                        <button type="button" class="icon-btn danger" data-delete-menu="${escapeHtml(item.id)}" aria-label="Delete ${escapeHtml(item.name)}">${ICONS.trash}</button>
                      </td>
                    </tr>
                  `
                )
                .join('')}
            </tbody>
          </table>
        </div>
        ${
          filteredMenu.length > state.adminMenuVisibleCount
            ? `
              <div style="padding:16px 20px;border-top:1px solid var(--border-200);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;background:var(--surface-50);">
                <span style="font-size:13px;color:var(--text-600);">Showing ${state.adminMenuVisibleCount} of ${filteredMenu.length} dishes</span>
                <button type="button" class="btn btn-outline" data-action="load-more-admin-menu">Load 60 More</button>
              </div>
            `
            : ''
        }
      </section>
    `;

  // ------------------------------------------------------------------------
  // TAB 5: CATERING SERVICES MANAGEMENT
  // ------------------------------------------------------------------------
  } else {
    tabBodyHTML = `
      ${
        state.adminServiceFormOpen
          ? `
            <form id="admin-service-form" class="admin-form-card form-stack">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h2 style="font-size:18px;font-weight:700;">${editService ? 'Edit Catering Service' : 'Add New Catering Service'}</h2>
                <button type="button" class="icon-btn" data-action="close-admin-service-form" aria-label="Close form">${ICONS.close}</button>
              </div>
              <div class="form-grid-3">
                <div>
                  <label class="field-label">Service Title *</label>
                  <input name="title" type="text" required class="field-input" value="${escapeHtml(editService?.title || '')}" placeholder="e.g., Festive & Pooja Catering" />
                </div>
                <div>
                  <label class="field-label">Short Descriptor</label>
                  <input name="shortTag" type="text" class="field-input" value="${escapeHtml(editService?.shortTag || '')}" placeholder="e.g., Traditional Pure Veg Feasts" />
                </div>
                <div>
                  <label class="field-label">Guest Capacity</label>
                  <input name="capacity" type="text" class="field-input" value="${escapeHtml(editService?.capacity || '')}" placeholder="e.g., 50 to 1,000 guests" />
                </div>
              </div>
              <div class="form-grid-2">
                <div>
                  <label class="field-label">Description</label>
                  <textarea name="description" rows="3" class="field-input">${escapeHtml(editService?.description || '')}</textarea>
                </div>
                <div>
                  <label class="field-label">Key Highlights (one per line)</label>
                  <textarea name="highlightsText" rows="3" class="field-input">${escapeHtml((editService?.highlights || []).join('\n'))}</textarea>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:14px;cursor:pointer;">
                  <input name="active" type="checkbox" ${editService ? (editService.active ? 'checked' : '') : 'checked'} />
                  <span>Active on Public Website</span>
                </label>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-outline" data-action="close-admin-service-form">Cancel</button>
                  <button type="submit" class="btn btn-primary">${editService ? 'Save Changes' : 'Add Service'}</button>
                </div>
              </div>
            </form>
          `
          : ''
      }

      <section class="admin-panel">
        ${state.services
          .map(
            (srv) => `
              <div style="padding:20px;border-bottom:1px solid var(--border-200);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
                <div style="max-width:740px;">
                  <div class="meta-line">
                    <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(srv.shortTag)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(srv.capacity)}</span>
                  </div>
                  <h3 style="margin-top:4px;font-size:18px;font-weight:700;color:var(--text-900);">${escapeHtml(srv.title)}</h3>
                  <p style="margin-top:4px;font-size:13px;color:var(--text-600);">${escapeHtml(srv.description)}</p>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <button type="button" class="btn ${srv.active ? 'btn-soft' : 'btn-outline'}" style="padding:6px 12px;font-size:12px;" data-toggle-srv-active="${escapeHtml(srv.id)}">
                    ${srv.active ? 'Active' : 'Paused'}
                  </button>
                  <button type="button" class="icon-btn" data-edit-service="${escapeHtml(srv.id)}" aria-label="Edit ${escapeHtml(srv.title)}">${ICONS.edit}</button>
                  <button type="button" class="icon-btn danger" data-delete-service="${escapeHtml(srv.id)}" aria-label="Delete ${escapeHtml(srv.title)}">${ICONS.trash}</button>
                </div>
              </div>
            `
          )
          .join('')}
      </section>
    `;
  }

  let primaryAddButton = '';
  if (state.adminTab === 'menu') {
    primaryAddButton = `<button type="button" class="btn btn-primary" data-action="open-add-menu">${ICONS.plus}<span>Add Menu Item</span></button>`;
  } else if (state.adminTab === 'services') {
    primaryAddButton = `<button type="button" class="btn btn-primary" data-action="open-add-service">${ICONS.plus}<span>Add Service</span></button>`;
  } else if (state.adminTab === 'packages') {
    primaryAddButton = `<button type="button" class="btn btn-primary" data-action="open-add-package">${ICONS.plus}<span>Add Event Package</span></button>`;
  } else if (state.adminTab === 'occasions') {
    primaryAddButton = `<button type="button" class="btn btn-primary" data-action="open-add-occasion">${ICONS.plus}<span>Add Occasion Category</span></button>`;
  }

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:24px;border-bottom:1px solid var(--border-200);">
      <div>
        <a href="/index.html" class="btn-icon-back" data-action="go-back" aria-label="Go back" title="Back">
          ${ICONS.arrowLeft}
        </a>
        <h1 class="section-title" style="margin-top:0;">Administration Dashboard</h1>
        <p style="margin-top:4px;font-size:14px;color:var(--text-600);">
          Manage Flavor Land Food Solutions enquiries, event packages, occasion categories, food menu items, and services.
        </p>
      </div>
      <div>
        ${
          state.adminConfirmReset
            ? `
              <div style="display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--border-300);border-radius:var(--radius-md);padding:6px 12px;font-size:12px;">
                <span>Restore defaults?</span>
                <button type="button" class="btn" style="padding:4px 10px;font-size:12px;background:var(--danger-700);color:#fff;" data-action="confirm-reset-data">Confirm</button>
                <button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:12px;" data-action="cancel-reset-data">Cancel</button>
              </div>
            `
            : `
              <button type="button" class="btn btn-outline" style="font-size:12px;" data-action="ask-reset-data">
                ${ICONS.reset}
                <span>Reset Demo Data</span>
              </button>
            `
        }
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Enquiries (${newCount} New)</div>
        <div class="kpi-value tabular-nums">${state.enquiries.length}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Event Packages</div>
        <div class="kpi-value tabular-nums" style="color:var(--brand-700);">${activePackagesCount} / ${state.eventPackages.length}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Occasions &middot; Menu Dishes</div>
        <div class="kpi-value tabular-nums">${activeOccasionsCount} &middot; ${state.menuItems.length}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Active Services</div>
        <div class="kpi-value tabular-nums">${activeServicesCount} / ${state.services.length}</div>
      </div>
    </div>

    <div style="margin-top:24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
      <div class="segmented-group on-surface" role="tablist">
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'enquiries' ? 'active-brand' : ''}" data-admin-tab="enquiries">Enquiries (${state.enquiries.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'packages' ? 'active-brand' : ''}" data-admin-tab="packages">Event Packages (${state.eventPackages.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'occasions' ? 'active-brand' : ''}" data-admin-tab="occasions">Occasions (${state.occasions.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'menu' ? 'active-brand' : ''}" data-admin-tab="menu">Menu Items (${state.menuItems.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'services' ? 'active-brand' : ''}" data-admin-tab="services">Services (${state.services.length})</button>
      </div>
      ${primaryAddButton}
    </div>

    ${tabBodyHTML}
  `;
}

export function initAdminDashboard() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const tabBtn = target.closest('[data-admin-tab]');
    if (tabBtn) {
      state.adminTab = tabBtn.getAttribute('data-admin-tab') || 'enquiries';
      renderAdminDashboard();
      return;
    }

    const statusBtn = target.closest('[data-admin-status]');
    if (statusBtn) {
      state.adminStatusFilter =
        statusBtn.getAttribute('data-admin-status') || 'All';
      renderAdminDashboard();
      return;
    }

    const delEnq = target.closest('[data-delete-enquiry]');
    if (delEnq) {
      const id = delEnq.getAttribute('data-delete-enquiry');
      state.enquiries = state.enquiries.filter((enq) => enq.id !== id);
      persistAll();
      renderAdminDashboard();
      return;
    }

    // Event Package actions
    const togglePkgActive = target.closest('[data-toggle-pkg-active]');
    if (togglePkgActive) {
      const id = togglePkgActive.getAttribute('data-toggle-pkg-active');
      state.eventPackages = state.eventPackages.map((p) =>
        p.id === id ? { ...p, active: p.active === false } : p
      );
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    const togglePkgFeat = target.closest('[data-toggle-pkg-featured]');
    if (togglePkgFeat) {
      const id = togglePkgFeat.getAttribute('data-toggle-pkg-featured');
      state.eventPackages = state.eventPackages.map((p) =>
        p.id === id ? { ...p, featured: !p.featured } : p
      );
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    const editPkgBtn = target.closest('[data-edit-package]');
    if (editPkgBtn) {
      const id = editPkgBtn.getAttribute('data-edit-package');
      const found = state.eventPackages.find((p) => p.id === id);
      if (found) {
        state.adminEditingPackageId = found.id;
        state.adminPackageDraftDishIds = [...found.dishIds];
        state.adminPackageImageDataUrl = found.image || '';
        state.adminPackageDishSearch = '';
        state.adminPackageFormOpen = true;
        renderAdminDashboard();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const delPkgBtn = target.closest('[data-delete-package]');
    if (delPkgBtn) {
      const id = delPkgBtn.getAttribute('data-delete-package');
      state.eventPackages = state.eventPackages.filter((p) => p.id !== id);
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    const togglePkgDishBtn = target.closest('[data-admin-toggle-pkg-dish]');
    if (togglePkgDishBtn) {
      const id = togglePkgDishBtn.getAttribute('data-admin-toggle-pkg-dish');
      if (!id) return;
      if (state.adminPackageDraftDishIds.includes(id)) {
        state.adminPackageDraftDishIds = state.adminPackageDraftDishIds.filter(
          (d) => d !== id
        );
      } else {
        state.adminPackageDraftDishIds = [...state.adminPackageDraftDishIds, id];
      }
      renderAdminDashboard();
      return;
    }

    // Event Occasion actions
    const toggleOccActive = target.closest('[data-toggle-occ-active]');
    if (toggleOccActive) {
      const id = toggleOccActive.getAttribute('data-toggle-occ-active');
      state.occasions = state.occasions.map((o) =>
        o.id === id ? { ...o, active: o.active === false } : o
      );
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    const editOccBtn = target.closest('[data-edit-occasion]');
    if (editOccBtn) {
      const id = editOccBtn.getAttribute('data-edit-occasion');
      const found = state.occasions.find((o) => o.id === id);
      if (found) {
        state.adminEditingOccasionId = found.id;
        state.adminOccasionImageDataUrl = found.image || '';
        state.adminOccasionFormOpen = true;
        renderAdminDashboard();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const delOccBtn = target.closest('[data-delete-occasion]');
    if (delOccBtn) {
      const id = delOccBtn.getAttribute('data-delete-occasion');
      state.occasions = state.occasions.filter((o) => o.id !== id);
      state.eventPackages = state.eventPackages.filter(
        (p) => p.occasionId !== id
      );
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    // Menu Item actions
    const toggleMenu = target.closest('[data-toggle-menu-avail]');
    if (toggleMenu) {
      const id = toggleMenu.getAttribute('data-toggle-menu-avail');
      state.menuItems = state.menuItems.map((m) =>
        m.id === id ? { ...m, available: !m.available } : m
      );
      persistAll();
      renderAdminDashboard();
      renderFullMenuPage();
      return;
    }

    const editMenuBtn = target.closest('[data-edit-menu]');
    if (editMenuBtn) {
      state.adminEditingMenuId = editMenuBtn.getAttribute('data-edit-menu');
      state.adminMenuFormOpen = true;
      renderAdminDashboard();
      return;
    }

    const delMenuBtn = target.closest('[data-delete-menu]');
    if (delMenuBtn) {
      const id = delMenuBtn.getAttribute('data-delete-menu');
      state.menuItems = state.menuItems.filter((m) => m.id !== id);
      persistAll();
      renderAdminDashboard();
      renderFullMenuPage();
      return;
    }

    // Service actions
    const toggleSrv = target.closest('[data-toggle-srv-active]');
    if (toggleSrv) {
      const id = toggleSrv.getAttribute('data-toggle-srv-active');
      state.services = state.services.map((s) =>
        s.id === id ? { ...s, active: !s.active } : s
      );
      state.servicesCustomized = true;
      persistAll();
      syncCustomServicesToDOM();
      renderFullServicesPage();
      renderAdminDashboard();
      return;
    }

    const editSrvBtn = target.closest('[data-edit-service]');
    if (editSrvBtn) {
      state.adminEditingServiceId = editSrvBtn.getAttribute('data-edit-service');
      state.adminServiceFormOpen = true;
      renderAdminDashboard();
      return;
    }

    const delSrvBtn = target.closest('[data-delete-service]');
    if (delSrvBtn) {
      const id = delSrvBtn.getAttribute('data-delete-service');
      state.services = state.services.filter((s) => s.id !== id);
      state.servicesCustomized = true;
      persistAll();
      syncCustomServicesToDOM();
      renderFullServicesPage();
      renderAdminDashboard();
      return;
    }

    // Named actions
    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'open-add-menu') {
      state.adminEditingMenuId = null;
      state.adminMenuFormOpen = true;
      renderAdminDashboard();
    } else if (action === 'close-admin-menu-form') {
      state.adminEditingMenuId = null;
      state.adminMenuFormOpen = false;
      renderAdminDashboard();
    } else if (action === 'open-add-service') {
      state.adminEditingServiceId = null;
      state.adminServiceFormOpen = true;
      renderAdminDashboard();
    } else if (action === 'close-admin-service-form') {
      state.adminEditingServiceId = null;
      state.adminServiceFormOpen = false;
      renderAdminDashboard();
    } else if (action === 'open-add-package') {
      state.adminEditingPackageId = null;
      state.adminPackageDraftDishIds = [];
      state.adminPackageImageDataUrl = IMAGES.wedding;
      state.adminPackageDishSearch = '';
      state.adminPackageFormOpen = true;
      renderAdminDashboard();
    } else if (action === 'close-admin-package-form') {
      state.adminEditingPackageId = null;
      state.adminPackageFormOpen = false;
      state.adminPackageDraftDishIds = [];
      renderAdminDashboard();
    } else if (action === 'open-add-occasion') {
      state.adminEditingOccasionId = null;
      state.adminOccasionImageDataUrl = IMAGES.events;
      state.adminOccasionFormOpen = true;
      renderAdminDashboard();
    } else if (action === 'close-admin-occasion-form') {
      state.adminEditingOccasionId = null;
      state.adminOccasionFormOpen = false;
      renderAdminDashboard();
    } else if (action === 'load-more-admin-menu') {
      state.adminMenuVisibleCount += 60;
      renderAdminDashboard();
    } else if (action === 'ask-reset-data') {
      state.adminConfirmReset = true;
      renderAdminDashboard();
    } else if (action === 'cancel-reset-data') {
      state.adminConfirmReset = false;
      renderAdminDashboard();
    } else if (action === 'confirm-reset-data') {
      state.menuItems = structuredClone(INITIAL_MENU_ITEMS);
      state.services = structuredClone(INITIAL_SERVICES);
      state.enquiries = structuredClone(INITIAL_ENQUIRIES);
      state.occasions = structuredClone(INITIAL_OCCASIONS);
      state.eventPackages = structuredClone(INITIAL_EVENT_PACKAGES);
      state.servicesCustomized = true;
      state.adminConfirmReset = false;
      try {
        localStorage.removeItem(STORAGE_KEYS.menu);
        localStorage.removeItem(STORAGE_KEYS.services);
        localStorage.removeItem(STORAGE_KEYS.enquiries);
        localStorage.removeItem(STORAGE_KEYS.occasions);
        localStorage.removeItem(STORAGE_KEYS.packages);
      } catch {
        // Ignore storage errors
      }
      syncCustomServicesToDOM();
      renderFullServicesPage();
      renderFullMenuPage();
      renderEventPackagesPage();
      renderAdminDashboard();
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target;

    if (
      target instanceof HTMLSelectElement &&
      target.hasAttribute('data-enquiry-status')
    ) {
      const id = target.getAttribute('data-enquiry-status');
      state.enquiries = state.enquiries.map((enq) =>
        enq.id === id ? { ...enq, status: target.value } : enq
      );
      persistAll();
      renderAdminDashboard();
      return;
    }

    if (target instanceof HTMLSelectElement && target.id === 'admin-pkg-occ-filter') {
      state.adminPackageOccasionFilter = target.value;
      renderAdminDashboard();
      return;
    }

    if (target instanceof HTMLSelectElement && target.id === 'admin-pkg-image-preset') {
      if (target.value) {
        state.adminPackageImageDataUrl = target.value;
        const thumb = document.querySelector('#admin-package-form .admin-img-thumb');
        if (thumb instanceof HTMLImageElement) thumb.src = target.value;
      }
      return;
    }

    if (target instanceof HTMLSelectElement && target.id === 'admin-occ-image-preset') {
      if (target.value) {
        state.adminOccasionImageDataUrl = target.value;
        const thumb = document.querySelector('#admin-occasion-form .admin-img-thumb');
        if (thumb instanceof HTMLImageElement) thumb.src = target.value;
      }
      return;
    }

    if (target instanceof HTMLInputElement && target.id === 'admin-pkg-image-file') {
      const file = target.files && target.files[0];
      if (!file) return;
      readAndCompressImageFile(file, (dataUrl) => {
        state.adminPackageImageDataUrl = dataUrl;
        const thumb = document.querySelector('#admin-package-form .admin-img-thumb');
        if (thumb instanceof HTMLImageElement) thumb.src = dataUrl;
      });
      return;
    }

    if (target instanceof HTMLInputElement && target.id === 'admin-occ-image-file') {
      const file = target.files && target.files[0];
      if (!file) return;
      readAndCompressImageFile(file, (dataUrl) => {
        state.adminOccasionImageDataUrl = dataUrl;
        const thumb = document.querySelector('#admin-occasion-form .admin-img-thumb');
        if (thumb instanceof HTMLImageElement) thumb.src = dataUrl;
      });
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.id === 'admin-menu-search') {
      const pos = target.selectionStart || target.value.length;
      state.adminMenuSearch = target.value;
      renderAdminDashboard();
      const restored = document.getElementById('admin-menu-search');
      if (restored instanceof HTMLInputElement) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
      return;
    }

    if (target.id === 'admin-pkg-dish-search') {
      const pos = target.selectionStart || target.value.length;
      state.adminPackageDishSearch = target.value;
      renderAdminDashboard();
      const restored = document.getElementById('admin-pkg-dish-search');
      if (restored instanceof HTMLInputElement) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;

    if (form.id === 'admin-package-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const occasionId = String(fd.get('occasionId') || '').trim();
      if (!name || !occasionId) return;

      const mealTypes = fd.getAll('mealTypes').map(String);
      const minGuests = Math.max(10, Number(fd.get('minGuests')) || 50);
      const maxGuests = Math.max(minGuests, Number(fd.get('maxGuests')) || 500);
      const price = String(fd.get('price') || '').trim();
      const occ = state.occasions.find((o) => o.id === occasionId);
      const presetImg = String(fd.get('imagePreset') || '').trim();
      const image =
        state.adminPackageImageDataUrl ||
        presetImg ||
        occ?.image ||
        IMAGES.wedding;

      const payload = {
        occasionId,
        name,
        description:
          String(fd.get('description') || '').trim() ||
          'Curated event catering menu prepared fresh by Flavor Land Food Solutions.',
        image,
        dietary: String(fd.get('dietary') || 'Veg'),
        mealTypes: mealTypes.length > 0 ? mealTypes : ['Lunch'],
        minGuests,
        maxGuests,
        price,
        featured: fd.get('featured') === 'on',
        active: fd.get('active') === 'on',
        dishIds: [...state.adminPackageDraftDishIds],
      };

      if (state.adminEditingPackageId) {
        state.eventPackages = state.eventPackages.map((p) =>
          p.id === state.adminEditingPackageId ? { ...p, ...payload } : p
        );
      } else {
        state.eventPackages = [
          { id: `pkg-${Date.now()}`, ...payload },
          ...state.eventPackages,
        ];
      }

      state.adminPackageFormOpen = false;
      state.adminEditingPackageId = null;
      state.adminPackageDraftDishIds = [];
      state.adminPackageImageDataUrl = '';
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    if (form.id === 'admin-occasion-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      if (!name) return;

      const presetImg = String(fd.get('imagePreset') || '').trim();
      const image = state.adminOccasionImageDataUrl || presetImg || IMAGES.events;

      const payload = {
        name,
        tagline:
          String(fd.get('tagline') || '').trim() ||
          'Curated menus tailored for your celebration',
        description:
          String(fd.get('description') || '').trim() ||
          'Authentic South Indian, North Indian, and Indo-Chinese catering menus prepared fresh.',
        defaultService:
          String(fd.get('defaultService') || '').trim() ||
          'Events & Social Gatherings',
        image,
        active: fd.get('active') === 'on',
      };

      if (state.adminEditingOccasionId) {
        state.occasions = state.occasions.map((o) =>
          o.id === state.adminEditingOccasionId ? { ...o, ...payload } : o
        );
      } else {
        const baseSlug = slugify(name);
        const slugExists = state.occasions.some((o) => o.slug === baseSlug);
        const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
        state.occasions = [
          ...state.occasions,
          { id: slug, slug, ...payload },
        ];
      }

      state.adminOccasionFormOpen = false;
      state.adminEditingOccasionId = null;
      state.adminOccasionImageDataUrl = '';
      persistAll();
      renderEventPackagesPage();
      renderAdminDashboard();
      return;
    }

    if (form.id === 'admin-menu-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      if (!name) return;

      const payload = {
        name,
        cuisine: String(fd.get('cuisine') || 'South Indian'),
        category: String(fd.get('category') || 'Lunch'),
        dietary: String(fd.get('dietary') || 'Veg'),
        description:
          String(fd.get('description') || '').trim() ||
          'Prepared fresh by Flavor Land Food Solutions chefs.',
        signature: fd.get('signature') === 'on',
        available: fd.get('available') === 'on',
      };

      if (state.adminEditingMenuId) {
        state.menuItems = state.menuItems.map((m) =>
          m.id === state.adminEditingMenuId ? { ...m, ...payload } : m
        );
      } else {
        state.menuItems = [
          { id: `m-${Date.now()}`, ...payload },
          ...state.menuItems,
        ];
      }
      state.adminMenuFormOpen = false;
      state.adminEditingMenuId = null;
      persistAll();
      renderFullMenuPage();
      renderAdminDashboard();
      return;
    }

    if (form.id === 'admin-service-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      if (!title) return;

      const highlights = String(fd.get('highlightsText') || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title,
        shortTag:
          String(fd.get('shortTag') || '').trim() || 'Custom Catering Program',
        capacity:
          String(fd.get('capacity') || '').trim() || '50 to 1,000+ guests',
        description:
          String(fd.get('description') || '').trim() ||
          'End-to-end hygienic catering service managed by Flavor Land Food Solutions.',
        highlights:
          highlights.length > 0
            ? highlights
            : ['Customized Veg & Non-Veg menus', 'Trained serving crew'],
        active: fd.get('active') === 'on',
      };

      if (state.adminEditingServiceId) {
        state.services = state.services.map((s) =>
          s.id === state.adminEditingServiceId ? { ...s, ...payload } : s
        );
      } else {
        const nextCode = String(state.services.length + 1).padStart(2, '0');
        state.services = [
          ...state.services,
          {
            id: `srv-${Date.now()}`,
            code: nextCode,
            image: IMAGES.heroBuffet,
            ...payload,
          },
        ];
      }
      state.servicesCustomized = true;
      state.adminServiceFormOpen = false;
      state.adminEditingServiceId = null;
      persistAll();
      syncCustomServicesToDOM();
      renderFullServicesPage();
      renderAdminDashboard();
    }
  });
}
