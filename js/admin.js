// ==========================================================================
// admin.js — Corporate Administration Dashboard
// Manage Customer Enquiries and Catering Services.
// All edits persist in localStorage and update the public site immediately.
// ==========================================================================

import {
  IMAGES,
  INITIAL_ENQUIRIES,
  INITIAL_SERVICES,
} from './data.js';
import {
  ICONS,
  STORAGE_KEYS,
  escapeHtml,
  persistAll,
  state,
} from './store.js';
import { renderFullServicesPage, syncCustomServicesToDOM } from './services.js';

export function renderAdminDashboard() {
  const root = document.getElementById('admin-dashboard-root');
  if (!root) return;

  const newCount = state.enquiries.filter((e) => e.status === 'New').length;
  const confirmedCount = state.enquiries.filter(
    (e) => e.status === 'Confirmed'
  ).length;
  const activeServicesCount = state.services.filter((s) => s.active).length;

  const filteredEnquiries =
    state.adminStatusFilter === 'All'
      ? state.enquiries
      : state.enquiries.filter((e) => e.status === state.adminStatusFilter);

  const editService = state.adminEditingServiceId
    ? state.services.find((s) => s.id === state.adminEditingServiceId)
    : null;

  let tabBodyHTML = '';

  // ------------------------------------------------------------------------
  // TAB 1: CUSTOMER & CORPORATE ENQUIRIES
  // ------------------------------------------------------------------------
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
  // TAB 2: CATERING SERVICES MANAGEMENT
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

  const primaryAddButton =
    state.adminTab === 'services'
      ? `<button type="button" class="btn btn-primary" data-action="open-add-service">${ICONS.plus}<span>Add Service</span></button>`
      : '';

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:24px;border-bottom:1px solid var(--border-200);">
      <div>
        <a href="/index.html" class="btn-icon-back" data-action="go-back" aria-label="Go back" title="Go back">
          ${ICONS.arrowLeft}
        </a>
        <p class="eyebrow" style="margin-top:10px;">Operations &amp; Content Panel</p>
        <h1 class="page-h1">Flavor Land Admin Dashboard</h1>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        ${
          state.adminConfirmReset
            ? `
              <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border:1px solid #fecaca;background:#fef2f2;border-radius:var(--radius-sm);font-size:12px;">
                <span style="color:var(--danger-700);font-weight:600;">Reset default data?</span>
                <button type="button" class="btn" style="background:var(--danger-700);color:#fff;padding:5px 10px;font-size:12px;" data-action="confirm-reset">Confirm</button>
                <button type="button" class="btn btn-outline" style="padding:5px 10px;font-size:12px;" data-action="cancel-reset">Cancel</button>
              </div>
            `
            : `
              <button type="button" class="btn btn-outline" data-action="ask-reset">
                ${ICONS.reset}
                <span>Reset Defaults</span>
              </button>
            `
        }
        ${primaryAddButton}
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Total Enquiries</div>
        <div class="kpi-value tabular-nums">${state.enquiries.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">New Enquiries</div>
        <div class="kpi-value tabular-nums" style="color:var(--brand-700);">${newCount}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Confirmed Bookings</div>
        <div class="kpi-value tabular-nums">${confirmedCount}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Active Services</div>
        <div class="kpi-value tabular-nums">${activeServicesCount} / ${state.services.length}</div>
      </div>
    </div>

    <div class="admin-tabs">
      <button type="button" class="admin-tab ${state.adminTab === 'enquiries' ? 'active' : ''}" data-admin-tab="enquiries">Enquiries (${state.enquiries.length})</button>
      <button type="button" class="admin-tab ${state.adminTab === 'services' ? 'active' : ''}" data-admin-tab="services">Catering Services (${state.services.length})</button>
    </div>

    ${tabBodyHTML}
  `;
}

export function initAdminDashboard() {
  const root = document.getElementById('admin-dashboard-root');
  if (!root) return;

  root.addEventListener('click', (e) => {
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

    const editSrv = target.closest('[data-edit-service]');
    if (editSrv) {
      state.adminEditingServiceId = editSrv.getAttribute('data-edit-service');
      state.adminServiceFormOpen = true;
      renderAdminDashboard();
      return;
    }

    const delSrv = target.closest('[data-delete-service]');
    if (delSrv) {
      const id = delSrv.getAttribute('data-delete-service');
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

    if (action === 'open-add-service') {
      state.adminEditingServiceId = null;
      state.adminServiceFormOpen = true;
      renderAdminDashboard();
    } else if (action === 'close-admin-service-form') {
      state.adminEditingServiceId = null;
      state.adminServiceFormOpen = false;
      renderAdminDashboard();
    } else if (action === 'ask-reset') {
      state.adminConfirmReset = true;
      renderAdminDashboard();
    } else if (action === 'cancel-reset') {
      state.adminConfirmReset = false;
      renderAdminDashboard();
    } else if (action === 'confirm-reset') {
      state.services = structuredClone(INITIAL_SERVICES);
      state.enquiries = structuredClone(INITIAL_ENQUIRIES);
      state.servicesCustomized = false;
      state.adminConfirmReset = false;
      try {
        localStorage.removeItem(STORAGE_KEYS.services);
        localStorage.removeItem(STORAGE_KEYS.enquiries);
      } catch {
        // Ignore storage errors
      }
      renderAdminDashboard();
    }
  });

  root.addEventListener('change', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const enqId = target.getAttribute('data-enquiry-status');
    if (enqId) {
      state.enquiries = state.enquiries.map((enq) =>
        enq.id === enqId ? { ...enq, status: target.value } : enq
      );
      persistAll();
      renderAdminDashboard();
    }
  });

  root.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id !== 'admin-service-form') return;

    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;

    const highlights = String(fd.get('highlightsText') || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title,
      shortTag: String(fd.get('shortTag') || '').trim() || 'Custom Catering',
      capacity: String(fd.get('capacity') || '').trim() || '50 to 1,000 guests',
      description:
        String(fd.get('description') || '').trim() ||
        'Tailored catering service delivered by Flavor Land Food Solutions.',
      highlights:
        highlights.length > 0
          ? highlights
          : ['Freshly prepared Veg & Non-Veg options'],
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
    state.adminEditingServiceId = null;
    state.adminServiceFormOpen = false;
    persistAll();
    syncCustomServicesToDOM();
    renderFullServicesPage();
    renderAdminDashboard();
  });
}
