// ==========================================================================
// home-extras.js — News, Events & Notices Carousel + Career Application Form
// ==========================================================================

import { COMPANY_INFO, NEWS_EVENTS_SLIDES } from './data.js';

export function initNewsEventsCarousel() {
  const quoteEl = document.getElementById('news-quote-text');
  const attrEl = document.getElementById('news-quote-attr');
  const metaEl = document.getElementById('news-quote-meta');
  const thumbsWrap = document.getElementById('news-thumbs');
  const carouselEl = document.getElementById('news-events-band');

  if (!quoteEl || !attrEl || !thumbsWrap || NEWS_EVENTS_SLIDES.length === 0) {
    return;
  }

  let activeIdx = 0;
  let timer = null;
  let paused = false;

  const renderSlide = (idx) => {
    activeIdx = (idx + NEWS_EVENTS_SLIDES.length) % NEWS_EVENTS_SLIDES.length;
    const item = NEWS_EVENTS_SLIDES[activeIdx];

    quoteEl.textContent = item.quote;
    attrEl.textContent = item.attribution;
    if (metaEl) {
      metaEl.textContent = `${item.category} · ${item.date}`;
    }

    thumbsWrap.querySelectorAll('[data-news-dot]').forEach((btn) => {
      const i = Number(btn.getAttribute('data-news-dot'));
      const active = i === activeIdx;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  };

  const resetTimer = () => {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (!paused) renderSlide(activeIdx + 1);
    }, 6500);
  };

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const navBtn = target.closest('[data-news-nav]');
    if (navBtn) {
      const dir = navBtn.getAttribute('data-news-nav');
      renderSlide(dir === 'prev' ? activeIdx - 1 : activeIdx + 1);
      resetTimer();
      return;
    }

    const dotBtn = target.closest('[data-news-dot]');
    if (dotBtn) {
      renderSlide(Number(dotBtn.getAttribute('data-news-dot')));
      resetTimer();
    }
  });

  if (carouselEl) {
    carouselEl.addEventListener('mouseenter', () => {
      paused = true;
    });
    carouselEl.addEventListener('mouseleave', () => {
      paused = false;
    });
  }

  renderSlide(0);
  resetTimer();
}

export function initCareerForm() {
  const form = document.getElementById('career-apply-form');
  if (!form) return;

  const errorBox = document.getElementById('career-error');
  const formCard = document.getElementById('career-form-card');
  const confirmCard = document.getElementById('career-confirm-card');
  const confirmRole = document.getElementById('career-confirm-role');
  const confirmWa = document.getElementById('career-confirm-wa');

  // Pre-select role when clicking "Apply for Role" buttons on job cards
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const applyBtn = target.closest('[data-apply-role]');
    if (applyBtn) {
      const role = applyBtn.getAttribute('data-apply-role');
      const roleSelect = document.getElementById('career-role');
      if (role && roleSelect instanceof HTMLSelectElement) {
        roleSelect.value = role;
      }
      if (confirmCard && !confirmCard.classList.contains('hidden')) {
        confirmCard.classList.add('hidden');
        formCard?.classList.remove('hidden');
      }
      const section = document.getElementById('career-apply');
      if (section) {
        const top = section.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
      return;
    }

    if (target.closest('[data-action="reset-career-form"]')) {
      form.reset();
      confirmCard?.classList.add('hidden');
      formCard?.classList.remove('hidden');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const role = String(data.get('role') || '').trim();
    const experience = String(data.get('experience') || '').trim();
    const location = String(data.get('location') || '').trim();
    const note = String(data.get('note') || '').trim();

    if (!name || !phone || phone.replace(/\D/g, '').length < 10) {
      if (errorBox) {
        errorBox.textContent =
          'Please enter your full name and a valid 10-digit mobile number.';
        errorBox.classList.remove('hidden');
      }
      return;
    }

    errorBox?.classList.add('hidden');

    const waLines = [
      'Hello Flavor Land Food Solutions HR Team,',
      `I would like to apply for the *${role}* position.`,
      `Name: ${name}`,
      `Mobile: ${phone}`,
      experience ? `Experience: ${experience}` : null,
      location ? `Current Location: ${location}` : null,
      note ? `Note: ${note}` : null,
    ].filter(Boolean);

    const waHref = `https://wa.me/${COMPANY_INFO.primaryWhatsappDigits}?text=${encodeURIComponent(
      waLines.join('\n')
    )}`;

    if (confirmRole) confirmRole.textContent = role;
    if (confirmWa) confirmWa.setAttribute('href', waHref);
    formCard?.classList.add('hidden');
    confirmCard?.classList.remove('hidden');
  });
}

export function initLocationMap() {
  const iframe = document.getElementById('flavorland-map-iframe');
  const dirLink = document.getElementById('location-directions-link');
  const buttons = document.querySelectorAll('.map-hub-btn[data-map-bbox]');

  if (!(iframe instanceof HTMLIFrameElement) || buttons.length === 0) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const bbox = btn.getAttribute('data-map-bbox');
      const marker = btn.getAttribute('data-map-marker');
      const query = btn.getAttribute('data-map-query');
      if (!bbox || !marker) return;

      iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
        bbox
      )}&layer=mapnik&marker=${encodeURIComponent(marker)}`;

      if (dirLink instanceof HTMLAnchorElement && query) {
        dirLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          query
        )}`;
      }

      buttons.forEach((item) => {
        const isCurrent = item === btn;
        item.classList.toggle('active', isCurrent);
        item.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
    });
  });
}
