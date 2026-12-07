// ==========================================================================
// contact.js — Contact Us Form, Selected Event Packages Review,
// Direct Call/WhatsApp Sync & Thank You Card
// Reads ?service= query param, state.quotePackages, and state.shortlist.
// ==========================================================================

import { HOSPITALITY_QUOTES } from './data.js';
import {
  ICONS,
  buildServiceWhatsappLink,
  buildWhatsappLink,
  escapeHtml,
  persistAll,
  persistQuotePackages,
  persistShortlist,
  state,
} from './store.js';

function getCurrentFormValues() {
  const form = document.getElementById('contact-enquiry-form');
  if (!(form instanceof HTMLFormElement)) {
    return {
      serviceType: state.prefilledService,
      selectedDishes: state.shortlist,
      quotePackages: state.quotePackages,
    };
  }
  const fd = new FormData(form);
  return {
    name: String(fd.get('name') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    serviceType: String(fd.get('serviceType') || state.prefilledService),
    eventDate: String(fd.get('eventDate') || '').trim(),
    eventLocation: String(fd.get('eventLocation') || '').trim(),
    guestCount: String(fd.get('guestCount') || '').trim(),
    message: String(fd.get('message') || '').trim(),
    selectedDishes: state.shortlist,
    quotePackages: state.quotePackages,
  };
}

export function syncContactWhatsappLinks() {
  const values = getCurrentFormValues();
  state.prefilledService = values.serviceType || state.prefilledService;

  const formWa = document.getElementById('contact-form-wa-btn');
  if (formWa instanceof HTMLAnchorElement) {
    formWa.href = buildWhatsappLink(values);
  }

  // Update each leadership WhatsApp icon to ask about the selected service
  document.querySelectorAll('[data-wa-leader]').forEach((el) => {
    if (!(el instanceof HTMLAnchorElement)) return;
    const digits = el.getAttribute('data-wa-leader');
    const leaderName = el.getAttribute('data-wa-leader-name');
    if (digits) {
      el.href = buildServiceWhatsappLink(
        state.prefilledService,
        digits,
        leaderName || undefined
      );
    }
  });
}

export function renderContactPackageReview() {
  const reviewBox = document.getElementById('contact-package-review');
  if (!reviewBox) return;

  const list =
    state.quotePackages.length > 0
      ? state.quotePackages
      : state.packageQuote
        ? [state.packageQuote]
        : [];

  if (list.length === 0) {
    reviewBox.classList.add('hidden');
    reviewBox.innerHTML = '';
    return;
  }

  reviewBox.classList.remove('hidden');
  reviewBox.innerHTML = `
    <div class="contact-pkg-review-head">
      <div>
        <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--brand-700);">
          Selected Event ${list.length === 1 ? 'Package' : `Packages (${list.length})`}
        </div>
        <div style="margin-top:2px;font-size:14px;font-weight:700;color:var(--text-900);">
          ${escapeHtml(list.map((q) => q.packageName).join(' + '))}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <a href="/event-packages.html" style="font-size:12px;font-weight:600;color:var(--brand-700);text-decoration:underline;">
          Add / Edit
        </a>
        <button type="button" data-action="clear-quote-packages" style="background:none;border:none;color:var(--text-500);font-size:12px;">
          Remove all
        </button>
      </div>
    </div>

    <div style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">
      ${list
        .map(
          (q) => `
            <div style="padding:10px 12px;border-radius:var(--radius-md);background:#fff;border:1px solid var(--brand-200);">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <div style="font-size:12px;font-weight:700;color:var(--text-900);">
                    ${escapeHtml(q.packageName)}${q.customized ? ' (Customized)' : ''}
                  </div>
                  <div class="tabular-nums" style="font-size:11px;color:var(--text-600);margin-top:2px;">
                    ${escapeHtml(q.occasionName)} &middot; ${escapeHtml(q.dietaryPreference)} &middot; ${escapeHtml(q.guestCount)} &middot; ${(q.dishNames || []).length} Dishes${q.estimatedTotal ? ` &middot; Est. ${escapeHtml(q.estimatedTotal)}` : ''}
                  </div>
                </div>
                <button type="button" data-remove-contact-pkg="${escapeHtml(q.packageId)}" style="background:none;border:none;color:var(--text-500);padding:2px;" aria-label="Remove ${escapeHtml(q.packageName)}">
                  ${ICONS.close}
                </button>
              </div>
              ${
                q.dishNames && q.dishNames.length > 0
                  ? `
                    <div class="contact-pkg-review-dishes" style="margin-top:8px;padding-top:8px;">
                      ${escapeHtml(q.dishNames.slice(0, 10).join(', '))}${q.dishNames.length > 10 ? ` + ${q.dishNames.length - 10} more` : ''}
                    </div>
                  `
                  : ''
              }
            </div>
          `
        )
        .join('')}
    </div>
  `;
}

export function renderContactShortlist() {
  const box = document.getElementById('contact-shortlist-box');
  const countEl = document.getElementById('contact-shortlist-count');
  const chipsEl = document.getElementById('contact-shortlist-chips');

  if (box && countEl && chipsEl) {
    if (state.shortlist.length === 0) {
      box.classList.add('hidden');
      chipsEl.innerHTML = '';
    } else {
      box.classList.remove('hidden');
      countEl.textContent = `Shortlisted Dishes (${state.shortlist.length})`;
      chipsEl.innerHTML = state.shortlist
        .map(
          (dish) => `
            <button type="button" class="shortlist-chip" data-toggle-dish="${escapeHtml(dish)}" title="Remove dish">
              <span>${escapeHtml(dish)}</span>
              ${ICONS.close}
            </button>
          `
        )
        .join('');
    }
  }

  renderContactPackageReview();
  syncContactWhatsappLinks();
}

export function showContactForm() {
  const formCard = document.getElementById('contact-form-card');
  const thankYouCard = document.getElementById('contact-thankyou-card');
  const errorBox = document.getElementById('contact-error');

  if (formCard) formCard.classList.remove('hidden');
  if (thankYouCard) thankYouCard.classList.add('hidden');
  if (errorBox) {
    errorBox.classList.add('hidden');
    errorBox.textContent = '';
  }
}

function showContactError(message) {
  const errorBox = document.getElementById('contact-error');
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function showThankYouCard(enquiry) {
  const formCard = document.getElementById('contact-form-card');
  const thankYouCard = document.getElementById('contact-thankyou-card');
  if (!formCard || !thankYouCard) return;

  const quote = HOSPITALITY_QUOTES[state.quoteIndex % HOSPITALITY_QUOTES.length];
  state.quoteIndex = (state.quoteIndex + 1) % HOSPITALITY_QUOTES.length;

  const refEl = document.getElementById('ty-ref');
  const headingEl = document.getElementById('ty-heading');
  const serviceEl = document.getElementById('ty-service');
  const phoneEl = document.getElementById('ty-phone');
  const quoteEl = document.getElementById('ty-quote');
  const metaEl = document.getElementById('ty-meta');
  const waBtn = document.getElementById('ty-wa-btn');

  if (refEl) refEl.textContent = `Enquiry Reference · ${enquiry.id}`;
  if (headingEl) headingEl.textContent = `Thank You, ${enquiry.name}!`;
  if (serviceEl) serviceEl.textContent = enquiry.serviceType;
  if (phoneEl) phoneEl.textContent = enquiry.phone;
  if (quoteEl) quoteEl.textContent = `“${quote}”`;

  if (metaEl) {
    const parts = [
      `<span>Date: ${escapeHtml(enquiry.eventDate)}</span>`,
      `<span aria-hidden="true">·</span>`,
      `<span>Guests: ${escapeHtml(enquiry.guestCount)}</span>`,
    ];
    if (enquiry.eventLocation) {
      parts.push(`<span aria-hidden="true">·</span>`);
      parts.push(`<span>Location: ${escapeHtml(enquiry.eventLocation)}</span>`);
    }
    if (enquiry.quotePackages && enquiry.quotePackages.length > 0) {
      parts.push(`<span aria-hidden="true">·</span>`);
      parts.push(
        `<span>${enquiry.quotePackages.length} event ${enquiry.quotePackages.length === 1 ? 'package' : 'packages'}</span>`
      );
    } else if (enquiry.selectedDishes.length > 0) {
      parts.push(`<span aria-hidden="true">·</span>`);
      parts.push(`<span>${enquiry.selectedDishes.length} shortlisted dishes</span>`);
    }
    metaEl.innerHTML = parts.join('');
  }

  if (waBtn instanceof HTMLAnchorElement) {
    waBtn.href = buildWhatsappLink(enquiry);
  }

  formCard.classList.add('hidden');
  thankYouCard.classList.remove('hidden');
}

export function initContactSection() {
  const form = document.getElementById('contact-enquiry-form');
  if (!(form instanceof HTMLFormElement)) return;

  // Read ?service= query param when coming from services.html or event-packages.html
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');
  const firstQuotePkg = state.quotePackages[0] || state.packageQuote;

  const targetService = requestedService || firstQuotePkg?.defaultService || '';
  if (targetService) {
    state.prefilledService = targetService;
    const select = document.getElementById('enq-service');
    if (select instanceof HTMLSelectElement) {
      const hasOpt = Array.from(select.options).some(
        (opt) => opt.value === targetService
      );
      if (hasOpt) select.value = targetService;
    }
  }

  // Pre-fill date, guest count, location, and notes if carried over from Event Packages
  if (firstQuotePkg) {
    const dateInput = document.getElementById('enq-date');
    const guestsInput = document.getElementById('enq-guests');
    const locationInput = document.getElementById('enq-location');
    const msgInput = document.getElementById('enq-message');
    if (dateInput instanceof HTMLInputElement && !dateInput.value && firstQuotePkg.eventDate) {
      dateInput.value = firstQuotePkg.eventDate;
    }
    if (guestsInput instanceof HTMLInputElement && !guestsInput.value && firstQuotePkg.guestCount) {
      guestsInput.value = firstQuotePkg.guestCount;
    }
    if (
      locationInput instanceof HTMLInputElement &&
      !locationInput.value &&
      firstQuotePkg.eventLocation
    ) {
      locationInput.value = firstQuotePkg.eventLocation;
    }
    if (
      msgInput instanceof HTMLTextAreaElement &&
      !msgInput.value &&
      firstQuotePkg.specialRequirements
    ) {
      msgInput.value = firstQuotePkg.specialRequirements;
    }
  }

  // Keep WhatsApp links dynamically updated as user edits form / selects service
  form.addEventListener('input', syncContactWhatsappLinks);
  form.addEventListener('change', syncContactWhatsappLinks);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);

    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const serviceType = String(fd.get('serviceType') || state.prefilledService);
    const eventDate = String(fd.get('eventDate') || '').trim() || 'Flexible';
    const eventLocation = String(fd.get('eventLocation') || '').trim();
    const guestCount =
      String(fd.get('guestCount') || '').trim() || 'To be discussed';
    const selectedPackagesCopy = structuredClone(state.quotePackages);
    const pkgSummary =
      selectedPackagesCopy.length > 0
        ? `Packages: ${selectedPackagesCopy.map((q) => `${q.packageName} (${q.occasionName})`).join(', ')}. `
        : '';
    const message =
      String(fd.get('message') || '').trim() ||
      `${pkgSummary}Enquiry regarding ${serviceType} with Flavor Land Food Solutions.`;

    if (name.length < 2) {
      showContactError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      showContactError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showContactError('Please enter a valid email address or leave it blank.');
      return;
    }

    const now = new Date();
    const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newEnquiry = {
      id: `ENQ-${Math.floor(1042 + Math.random() * 8900)}`,
      name,
      phone,
      email,
      serviceType,
      eventDate,
      eventLocation,
      guestCount,
      selectedDishes: [...state.shortlist],
      quotePackages: selectedPackagesCopy,
      message,
      status: 'New',
      createdAt,
    };

    state.enquiries = [newEnquiry, ...state.enquiries];
    state.shortlist = [];
    persistQuotePackages([]);
    persistAll();

    form.reset();
    renderContactShortlist();
    showThankYouCard(newEnquiry);
  });

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const dishBtn = target.closest('[data-toggle-dish]');
    if (dishBtn) {
      const dishName = dishBtn.getAttribute('data-toggle-dish');
      if (!dishName) return;
      state.shortlist = state.shortlist.filter((d) => d !== dishName);
      persistShortlist();
      renderContactShortlist();
      return;
    }

    const removePkgBtn = target.closest('[data-remove-contact-pkg]');
    if (removePkgBtn) {
      const pkgId = removePkgBtn.getAttribute('data-remove-contact-pkg');
      if (!pkgId) return;
      persistQuotePackages(
        state.quotePackages.filter((q) => q.packageId !== pkgId)
      );
      renderContactShortlist();
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    if (action === 'reset-contact-form') {
      showContactForm();
    } else if (action === 'clear-shortlist') {
      state.shortlist = [];
      persistShortlist();
      renderContactShortlist();
    } else if (action === 'clear-quote-packages') {
      persistQuotePackages([]);
      renderContactShortlist();
    }
  });

  renderContactShortlist();
}
