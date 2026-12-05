// ==========================================================================
// hero.js — Home Page Rotating Hero Slideshow Controls
// Reads directly from the .hero-slide elements in index.html so any text or
// image edits in index.html work automatically.
// ==========================================================================

import { state } from './store.js';

let currentSlide = 0;
let autoplayTimer = null;

function getSlides() {
  return Array.from(document.querySelectorAll('#home .hero-slide'));
}

function showSlide(index) {
  const slides = getSlides();
  if (slides.length === 0) return;

  currentSlide = ((index % slides.length) + slides.length) % slides.length;
  const dots = document.querySelectorAll('#home .hero-dot');
  const numEl = document.getElementById('hero-slide-num');
  const capEl = document.getElementById('hero-slide-caption');

  slides.forEach((slide, idx) => {
    const isActive = idx === currentSlide;
    slide.classList.toggle('active', isActive);
    slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
  });

  dots.forEach((dot, idx) => {
    const isActive = idx === currentSlide;
    dot.classList.toggle('active', isActive);
    dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  const activeSlide = slides[currentSlide];
  const caption = activeSlide?.getAttribute('data-caption') || '';
  if (numEl) {
    numEl.textContent = `${String(currentSlide + 1).padStart(2, '0')}/${String(
      slides.length
    ).padStart(2, '0')}`;
  }
  if (capEl && caption) {
    capEl.textContent = caption;
  }
}

function restartAutoplay() {
  if (autoplayTimer) window.clearInterval(autoplayTimer);
  autoplayTimer = window.setInterval(() => {
    if (state.view !== 'home') return;
    showSlide(currentSlide + 1);
  }, 4500);
}

export function initHeroSlideshow() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const dotBtn = target.closest('[data-hero-dot]');
    if (dotBtn) {
      showSlide(Number(dotBtn.getAttribute('data-hero-dot')) || 0);
      restartAutoplay();
      return;
    }

    const navBtn = target.closest('[data-hero-nav]');
    if (navBtn) {
      const dir = navBtn.getAttribute('data-hero-nav');
      showSlide(dir === 'next' ? currentSlide + 1 : currentSlide - 1);
      restartAutoplay();
    }
  });

  showSlide(0);
  restartAutoplay();
}
