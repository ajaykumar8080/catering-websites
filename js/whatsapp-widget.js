// ==========================================================================
// whatsapp-widget.js — Floating WhatsApp Quick-Chat Launcher (All Pages)
// Displays the WhatsApp icon in the bottom-right corner; clicking it opens
// a clean list of catering services so visitors can message directly on WhatsApp.
// ==========================================================================

import { COMPANY_INFO } from './data.js';
import {
  ICONS,
  buildServiceWhatsappLink,
  escapeHtml,
  state,
} from './store.js';

function renderWhatsappWidget() {
  const root = document.getElementById('whatsapp-widget-root');
  if (!root) return;

  const activeServices = state.services.filter((s) => s.active);
  const generalWaHref = `https://wa.me/${COMPANY_INFO.primaryWhatsappDigits}?text=${encodeURIComponent(
    'Hello Flavor Land Food Solutions,\nI would like to enquire about your catering services (Corporate, Industrial, Wedding, Events, Campus, or Outdoor Catering). Please share menu & pricing details.'
  )}`;

  root.innerHTML = `
    <div class="wa-widget" aria-live="polite">
      ${
        state.waWidgetOpen
          ? `
            <div class="wa-panel" role="dialog" aria-label="WhatsApp Catering Services Enquiry">
              <div class="wa-panel-head">
                <div class="wa-panel-brand">
                  <span class="wa-panel-avatar">${ICONS.whatsappLogo}</span>
                  <div style="min-width:0;">
                    <div class="wa-panel-title">Flavor Land WhatsApp</div>
                    <div class="wa-panel-sub">Select a service to message us directly</div>
                  </div>
                </div>
                <button type="button" class="wa-close-btn" data-action="close-wa-widget" aria-label="Close WhatsApp menu">
                  ${ICONS.close}
                </button>
              </div>

              <div class="wa-panel-body">
                <div class="wa-bubble">
                  Hello! Welcome to <strong>Flavor Land Food Solutions</strong>. Tap any catering service below to send us a direct WhatsApp message:
                </div>

                <div class="wa-service-list">
                  ${activeServices
                    .map(
                      (srv) => `
                        <a
                          href="${buildServiceWhatsappLink(srv.title)}"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="wa-service-item"
                        >
                          <span>${escapeHtml(srv.title)}</span>
                          ${ICONS.arrowUpRight}
                        </a>
                      `
                    )
                    .join('')}
                </div>
              </div>

              <div class="wa-panel-foot">
                <a href="tel:+919356077913" class="btn btn-outline">
                  ${ICONS.phone}
                  <span>Call Direct</span>
                </a>
                <a href="${generalWaHref}" target="_blank" rel="noopener noreferrer" class="btn btn-wa-green">
                  ${ICONS.whatsapp}
                  <span>Direct Chat</span>
                </a>
              </div>
            </div>
          `
          : ''
      }

      <button
        type="button"
        class="wa-fab"
        data-action="toggle-wa-widget"
        aria-label="${state.waWidgetOpen ? 'Close WhatsApp quick chat' : 'Chat on WhatsApp for catering services'}"
        aria-expanded="${state.waWidgetOpen ? 'true' : 'false'}"
      >
        ${state.waWidgetOpen ? ICONS.close : ICONS.whatsappLogo}
      </button>
    </div>
  `;
}

export function openWhatsappWidget(pushHistory = true) {
  if (state.waWidgetOpen) return;
  state.waWidgetOpen = true;
  if (pushHistory) {
    try {
      window.history.pushState({ flOverlay: 'whatsapp' }, '', window.location.href);
    } catch {
      // Ignore history restrictions
    }
  }
  renderWhatsappWidget();
}

export function closeWhatsappWidget(fromPopstate = false) {
  if (!state.waWidgetOpen) return;
  state.waWidgetOpen = false;
  renderWhatsappWidget();
  if (!fromPopstate && window.history.state?.flOverlay === 'whatsapp') {
    window.history.back();
  }
}

export function initWhatsappWidget() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'toggle-wa-widget') {
      if (state.waWidgetOpen) closeWhatsappWidget(false);
      else openWhatsappWidget(true);
    } else if (action === 'open-wa-widget') {
      openWhatsappWidget(true);
    } else if (action === 'close-wa-widget') {
      closeWhatsappWidget(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.waWidgetOpen) {
      closeWhatsappWidget(false);
    }
  });

  renderWhatsappWidget();
}
