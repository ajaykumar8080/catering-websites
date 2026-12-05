// ==========================================================================
// contact.js — Contact Us Quote Form, Shortlist Sync & Thank You Card
// Works directly with the HTML form & Thank You card inside index.html.
// ==========================================================================

import { HOSPITALITY_QUOTES } from './data.js';
import {
  ICONS,
  buildWhatsappLink,
  escapeHtml,
  persistAll,
  state,
} from './store.js';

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

  // Keep WhatsApp enquiry buttons synced with current service & shortlist
  const waHref = buildWhatsappLink({
    serviceType: state.prefilledService,
    selectedDishes: state.shortlist,
  });
  const cardWa = document.getElementById('contact-card-wa-btn');
  const formWa = document.getElementById('contact-form-wa-btn');
  if (cardWa instanceof HTMLAnchorElement) cardWa.href = waHref;
  if (formWa instanceof HTMLAnchorElement) formWa.href = waHref;
}

export function prefillContactService(serviceTitle) {
  if (!serviceTitle) return;
  state.prefilledService = serviceTitle;

  const select = document.getElementById('enq-service');
  if (select instanceof HTMLSelectElement) {
    select.value = serviceTitle;
  }

  // Ensure the enquiry form is visible again if user had previously submitted
  showContactForm();
  renderContactShortlist();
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
    if (enquiry.selectedDishes.length > 0) {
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
  if (form instanceof HTMLFormElement) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);

      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const serviceType = String(fd.get('serviceType') || state.prefilledService);
      const eventDate = String(fd.get('eventDate') || '').trim() || 'Flexible';
      const guestCount =
        String(fd.get('guestCount') || '').trim() || 'To be discussed';
      const message =
        String(fd.get('message') || '').trim() ||
        `Enquiry regarding ${serviceType} with Flavor Land Food Solutions.`;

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
        guestCount,
        selectedDishes: [...state.shortlist],
        message,
        status: 'New',
        createdAt,
      };

      state.enquiries = [newEnquiry, ...state.enquiries];
      state.shortlist = [];
      persistAll();

      form.reset();
      renderContactShortlist();
      showThankYouCard(newEnquiry);
    });
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    if (target.closest('[data-action="reset-contact-form"]')) {
      showContactForm();
    }
  });

  renderContactShortlist();
}
