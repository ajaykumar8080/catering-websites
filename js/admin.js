// ==========================================================================
// admin.js — Administration Dashboard (Enquiries, Menu Items & Services)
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
  ICONS,
  STORAGE_KEYS,
  escapeHtml,
  persistAll,
  state,
} from './store.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';
import { renderFullMenuPage } from './menu.js';

export function renderAdminDashboard() {
  const root = document.getElementById('admin-dashboard-root');
  if (!root) return;

  const newCount = state.enquiries.filter((e) => e.status === 'New').length;
  const activeServicesCount = state.services.filter((s) => s.active).length;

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

  let tabBodyHTML = '';

  if (state.adminTab === 'enquiries') {
    tabBodyHTML = `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <h2 style="font-size:18px;font-weight:700;color:var(--text-900);">Customer &amp; Corporate Enquiries</h2>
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
                          Date: ${escapeHtml(enq.eventDate)} · Guests: ${escapeHtml(enq.guestCount)}
                        </div>
                        <p style="margin-top:8px;color:var(--text-700);line-height:1.55;">${escapeHtml(enq.message)}</p>
                        ${
                          enq.selectedDishes && enq.selectedDishes.length > 0
                            ? `<p style="margin-top:6px;font-size:12px;color:var(--brand-700);">Shortlisted: ${escapeHtml(enq.selectedDishes.join(', '))}</p>`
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

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:24px;border-bottom:1px solid var(--border-200);">
      <div>
        <a href="/index.html" class="btn-icon-back" data-action="go-back" aria-label="Go back" title="Back">
          ${ICONS.arrowLeft}
        </a>
        <h1 class="section-title" style="margin-top:0;">Administration Dashboard</h1>
        <p style="margin-top:4px;font-size:14px;color:var(--text-600);">
          Manage Flavor Land Food Solutions enquiries, food menu items, and catering services.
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
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Total Enquiries</div>
        <div class="kpi-value tabular-nums">${state.enquiries.length}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">New Enquiries</div>
        <div class="kpi-value tabular-nums" style="color:var(--brand-700);">${newCount}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Menu Dishes</div>
        <div class="kpi-value tabular-nums">${state.menuItems.length}</div>
      </div>
      <div class="kpi-card">
        <div style="font-size:12px;color:var(--text-500);font-weight:500;">Active Services</div>
        <div class="kpi-value tabular-nums">${activeServicesCount} / ${state.services.length}</div>
      </div>
    </div>

    <div style="margin-top:24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
      <div class="segmented-group on-surface" role="tablist">
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'enquiries' ? 'active-brand' : ''}" data-admin-tab="enquiries">Enquiries (${state.enquiries.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'menu' ? 'active-brand' : ''}" data-admin-tab="menu">Menu Items (${state.menuItems.length})</button>
        <button type="button" role="tab" class="seg-btn ${state.adminTab === 'services' ? 'active-brand' : ''}" data-admin-tab="services">Services (${state.services.length})</button>
      </div>
      ${
        state.adminTab === 'menu'
          ? `<button type="button" class="btn btn-primary" data-action="open-add-menu">${ICONS.plus}<span>Add Menu Item</span></button>`
          : state.adminTab === 'services'
            ? `<button type="button" class="btn btn-primary" data-action="open-add-service">${ICONS.plus}<span>Add Service</span></button>`
            : ''
      }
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
      state.adminStatusFilter = statusBtn.getAttribute('data-admin-status') || 'All';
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
      state.servicesCustomized = true;
      state.adminConfirmReset = false;
      try {
        localStorage.removeItem(STORAGE_KEYS.menu);
        localStorage.removeItem(STORAGE_KEYS.services);
        localStorage.removeItem(STORAGE_KEYS.enquiries);
      } catch {
        // Ignore storage errors
      }
      syncCustomServicesToDOM();
      renderFullServicesPage();
      renderFullMenuPage();
      renderAdminDashboard();
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target;
    if (target instanceof HTMLSelectElement && target.hasAttribute('data-enquiry-status')) {
      const id = target.getAttribute('data-enquiry-status');
      state.enquiries = state.enquiries.map((enq) =>
        enq.id === id ? { ...enq, status: target.value } : enq
      );
      persistAll();
      renderAdminDashboard();
    }
  });

  document.addEventListener('input', (e) => {
    const target = e.target;
    if (target instanceof HTMLInputElement && target.id === 'admin-menu-search') {
      const pos = target.selectionStart || target.value.length;
      state.adminMenuSearch = target.value;
      renderAdminDashboard();
      const restored = document.getElementById('admin-menu-search');
      if (restored instanceof HTMLInputElement) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;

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
        state.menuItems = [{ id: `m-${Date.now()}`, ...payload }, ...state.menuItems];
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
        shortTag: String(fd.get('shortTag') || '').trim() || 'Custom Catering Program',
        capacity: String(fd.get('capacity') || '').trim() || '50 to 1,000+ guests',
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
