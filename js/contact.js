// ==========================================================================
// contact.js — Contact Us Enquiry Form, Direct Call/WhatsApp Sync & Thank You Card
// ==========================================================================

import { HOSPITALITY_QUOTES } from './data.js';
import {
  buildServiceWhatsappLink,
  buildWhatsappLink,
  escapeHtml,
  persistAll,
  state,
} from './store.js';

function getCurrentFormValues() {
  const form = document.getElementById('contact-enquiry-form');
  if (!(form instanceof HTMLFormElement)) {
    return {
      serviceType: state.prefilledService,
    };
  }
  const fd = new FormData(form);
  return {
    name: String(fd.get('name') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    serviceType: String(fd.get('serviceType') || state.prefilledService),
    eventDate: String(fd.get('eventDate') || '').trim(),
    guestCount: String(fd.get('guestCount') || '').trim(),
    message: String(fd.get('message') || '').trim(),
  };
}

export function syncContactWhatsappLinks() {
  const values = getCurrentFormValues();
  state.prefilledService = values.serviceType || state.prefilledService;

  const formWa = document.getElementById('contact-form-wa-btn');
  if (formWa instanceof HTMLAnchorElement) {
    formWa.href = buildWhatsappLink(values);
  }

  // Update each leadership WhatsApp link to ask about the selected service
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
    metaEl.innerHTML = [
      `<span>Date: ${escapeHtml(enquiry.eventDate)}</span>`,
      `<span aria-hidden="true">·</span>`,
      `<span>Guests: ${escapeHtml(enquiry.guestCount)}</span>`,
    ].join('');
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

  // Read ?service= query param when coming from services.html
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');
  if (requestedService) {
    state.prefilledService = requestedService;
    const select = document.getElementById('enq-service');
    if (select instanceof HTMLSelectElement) {
      const hasOpt = Array.from(select.options).some(
        (opt) => opt.value === requestedService
      );
      if (hasOpt) select.value = requestedService;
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
      message,
      status: 'New',
      createdAt,
    };

    state.enquiries = [newEnquiry, ...state.enquiries];
    persistAll();

    form.reset();
    syncContactWhatsappLinks();
    showThankYouCard(newEnquiry);
  });

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    if (actionEl.getAttribute('data-action') === 'reset-contact-form') {
      showContactForm();
    }
  });

  syncContactWhatsappLinks();
}
