// ==========================================================================
// gallery.js — Full Event Gallery Page (gallery.html) & Lightbox
// Opening the Lightbox pushes a history state so Mobile Back closes it first.
// ==========================================================================

import { GALLERY_ITEMS } from './data.js';
import { ICONS, escapeHtml, state } from './store.js';

function getVisibleGalleryItems() {
  if (state.galleryCategory === 'All') return GALLERY_ITEMS;
  return GALLERY_ITEMS.filter((item) => item.category === state.galleryCategory);
}

export function renderFullGalleryPage() {
  const grid = document.getElementById('gallery-full-grid');
  if (!grid) return;

  document.querySelectorAll('[data-gallery-cat]').forEach((btn) => {
    const active = btn.getAttribute('data-gallery-cat') === state.galleryCategory;
    btn.classList.toggle('active-brand', active);
  });

  const items = getVisibleGalleryItems();
  grid.innerHTML = items
    .map(
      (item, idx) => `
        <button type="button" class="gallery-card" data-open-lightbox="${idx}">
          <div class="card-media">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" referrerpolicy="no-referrer" />
          </div>
          <div class="gallery-card-body">
            <div class="meta-line" style="flex-wrap:wrap;">
              <span style="font-weight:600;color:var(--brand-700);">${escapeHtml(item.category)}</span>
              <span aria-hidden="true">·</span>
              <span class="tabular-nums">${escapeHtml(item.eventMeta)}</span>
            </div>
            <h2 class="service-title">${escapeHtml(item.title)}</h2>
            <p class="service-desc">${escapeHtml(item.caption)}</p>
          </div>
        </button>
      `
    )
    .join('');
}

export function renderLightbox() {
  const root = document.getElementById('lightbox-root');
  if (!root) return;

  if (state.lightboxIndex === null) {
    root.innerHTML = '';
    return;
  }

  const items = getVisibleGalleryItems();
  const item = items[state.lightboxIndex];
  if (!item) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML = `
    <div class="lightbox-backdrop" data-action="close-lightbox" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)}">
      <div class="lightbox-modal" data-stop-prop="true">
        <div class="lightbox-head">
          <div style="min-width:0;">
            <div style="font-size:12px;color:var(--text-400);">
              ${escapeHtml(item.category)} · ${escapeHtml(item.eventMeta)} · ${state.lightboxIndex + 1} / ${items.length}
            </div>
            <div class="truncate" style="font-family:var(--font-display);font-size:16px;font-weight:600;">
              ${escapeHtml(item.title)}
            </div>
          </div>
          <button type="button" class="hero-arrow" data-action="close-lightbox" aria-label="Close preview">${ICONS.close}</button>
        </div>
        <div class="lightbox-stage">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" referrerpolicy="no-referrer" />
          ${
            items.length > 1
              ? `
                <button type="button" class="lightbox-nav prev" data-lightbox-nav="prev" aria-label="Previous image">${ICONS.chevLeft}</button>
                <button type="button" class="lightbox-nav next" data-lightbox-nav="next" aria-label="Next image">${ICONS.chevRight}</button>
              `
              : ''
          }
        </div>
        <div class="lightbox-caption">${escapeHtml(item.caption)}</div>
      </div>
    </div>
  `;
}

function closeLightbox() {
  if (state.lightboxIndex === null) return;
  state.lightboxIndex = null;
  renderLightbox();
  if (window.history.state?.flOverlay === 'lightbox') {
    window.history.back();
  }
}

export function initGallerySection() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const lbNav = target.closest('[data-lightbox-nav]');
    if (lbNav && state.lightboxIndex !== null) {
      const items = getVisibleGalleryItems();
      const dir = lbNav.getAttribute('data-lightbox-nav');
      state.lightboxIndex =
        dir === 'next'
          ? (state.lightboxIndex + 1) % items.length
          : (state.lightboxIndex - 1 + items.length) % items.length;
      renderLightbox();
      return;
    }

    if (target.closest('[data-action="close-lightbox"]')) {
      if (target.closest('[data-stop-prop]') && !target.closest('.hero-arrow')) return;
      closeLightbox();
      return;
    }

    const catBtn = target.closest('[data-gallery-cat]');
    if (catBtn) {
      state.galleryCategory = catBtn.getAttribute('data-gallery-cat') || 'All';
      state.lightboxIndex = null;
      renderFullGalleryPage();
      renderLightbox();
      return;
    }

    const openBtn = target.closest('[data-open-lightbox]');
    if (openBtn) {
      const wasClosed = state.lightboxIndex === null;
      state.lightboxIndex = Number(openBtn.getAttribute('data-open-lightbox')) || 0;
      if (wasClosed) {
        try {
          window.history.pushState({ flOverlay: 'lightbox' }, '', window.location.href);
        } catch {
          // Ignore history restrictions
        }
      }
      renderLightbox();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (state.lightboxIndex === null) return;
    const items = getVisibleGalleryItems();
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      state.lightboxIndex = (state.lightboxIndex + 1) % items.length;
      renderLightbox();
    } else if (e.key === 'ArrowLeft') {
      state.lightboxIndex = (state.lightboxIndex - 1 + items.length) % items.length;
      renderLightbox();
    }
  });

  renderFullGalleryPage();
}
