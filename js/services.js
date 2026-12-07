// ==========================================================================
// services.js — Full Services Page & Admin Service Sync
// ==========================================================================

import { IMAGES } from './data.js';
import { ICONS, escapeHtml, state } from './store.js';

// Render all active services on services.html
export function renderFullServicesPage() {
  const grid = document.getElementById('services-full-grid');
  if (!grid) return;

  const activeServices = state.services.filter((s) => s.active);
  grid.innerHTML = activeServices
    .map((srv) => {
      const detailHref = srv.href || '/services.html';
      const enquireHref = `/index.html?service=${encodeURIComponent(srv.title)}#contact`;
      return `
        <article class="service-card">
          <a href="${escapeHtml(detailHref)}" class="card-media" aria-label="Explore ${escapeHtml(srv.title)}">
            <img src="${escapeHtml(srv.image || IMAGES.heroBuffet)}" alt="${escapeHtml(srv.title)}" referrerpolicy="no-referrer" />
          </a>
          <div class="service-full-body">
            <div>
              <div class="meta-line">
                <span class="mono meta-code">${escapeHtml(srv.code)}</span>
                <span aria-hidden="true">·</span>
                <span class="truncate">${escapeHtml(srv.shortTag)}</span>
              </div>
              <h2 class="service-title">
                <a href="${escapeHtml(detailHref)}">${escapeHtml(srv.title)}</a>
              </h2>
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
              <a href="${escapeHtml(detailHref)}" class="link-action">
                <span>View Details</span>
                ${ICONS.arrowRight}
              </a>
              <a href="${enquireHref}" class="link-action">
                <span>Enquire</span>
                ${ICONS.arrowUpRight}
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

// Sync Home preview cards and Contact dropdown ONLY when Admin edits services
export function syncCustomServicesToDOM() {
  if (!state.servicesCustomized) return;

  const activeServices = state.services.filter((s) => s.active);

  const homeGrid = document.getElementById('home-services-grid');
  if (homeGrid) {
    homeGrid.innerHTML = activeServices
      .map(
        (srv) => `
          <a href="${escapeHtml(srv.href || '/services.html')}" class="service-card">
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
          </a>
        `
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
