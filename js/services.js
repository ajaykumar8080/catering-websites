// ==========================================================================
// services.js — Full Services Page & Admin Service Sync
// ==========================================================================

import { IMAGES } from './data.js';
import { ICONS, escapeHtml, state } from './store.js';

// Render all active services on the Full Services page (#view-services)
export function renderFullServicesPage() {
  const grid = document.getElementById('services-full-grid');
  if (!grid) return;

  const activeServices = state.services.filter((s) => s.active);
  grid.innerHTML = activeServices
    .map(
      (srv) => `
        <article class="service-card">
          <div class="card-media">
            <img src="${escapeHtml(srv.image || IMAGES.heroBuffet)}" alt="${escapeHtml(srv.title)}" referrerpolicy="no-referrer" />
          </div>
          <div class="service-full-body">
            <div>
              <div class="meta-line">
                <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                <span aria-hidden="true">·</span>
                <span class="truncate">${escapeHtml(srv.shortTag)}</span>
              </div>
              <h2 class="service-title">${escapeHtml(srv.title)}</h2>
              <p class="service-desc">${escapeHtml(srv.description)}</p>
              <ul class="check-list">
                ${(srv.highlights || [])
                  .map(
                    (pt) => `
                      <li>
                        <span class="check-icon">${ICONS.check}</span>
                        <span>${escapeHtml(pt)}</span>
                      </li>
                    `
                  )
                  .join('')}
              </ul>
            </div>

            <div class="card-footer-row">
              <span class="capacity-text tabular-nums truncate">${escapeHtml(srv.capacity)}</span>
              <button type="button" class="link-action" data-enquire-service="${escapeHtml(srv.title)}">
                <span>Enquire</span>
                ${ICONS.arrowUpRight}
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join('');
}

// Sync Home preview cards, Footer list, and Contact dropdown ONLY when Admin edits services
// (So manual HTML edits in index.html remain untouched by default!)
export function syncCustomServicesToDOM() {
  if (!state.servicesCustomized) return;

  const activeServices = state.services.filter((s) => s.active);

  const homeGrid = document.getElementById('home-services-grid');
  if (homeGrid) {
    homeGrid.innerHTML = activeServices
      .map(
        (srv) => `
          <button type="button" class="service-card" data-action="open-services">
            <div class="card-media">
              <img src="${escapeHtml(srv.image || IMAGES.heroBuffet)}" alt="${escapeHtml(srv.title)}" referrerpolicy="no-referrer" />
            </div>
            <div class="service-preview-body">
              <div class="meta-line">
                <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                <span aria-hidden="true">·</span>
                <span class="truncate">${escapeHtml(srv.shortTag)}</span>
              </div>
              <h3 class="service-title">${escapeHtml(srv.title)}</h3>
            </div>
          </button>
        `
      )
      .join('');
  }

  const footerList = document.getElementById('footer-services-list');
  if (footerList) {
    footerList.innerHTML = activeServices
      .slice(0, 7)
      .map(
        (srv) =>
          `<li><button type="button" class="footer-link" data-action="open-services">${escapeHtml(srv.title)}</button></li>`
      )
      .join('');
  }

  const select = document.getElementById('enq-service');
  if (select instanceof HTMLSelectElement) {
    const prevValue = select.value || state.prefilledService;
    select.innerHTML = activeServices
      .map(
        (srv) =>
          `<option value="${escapeHtml(srv.title)}" ${
            srv.title === prevValue ? 'selected' : ''
          }>${escapeHtml(srv.title)}</option>`
      )
      .join('');
  }
}
