// ==========================================================================
// overlay.js — Focus, Scroll & Background Lock for Open Overlays
// When the Header Mobile Menu OR the WhatsApp Quick-Chat is open:
//  - Displays a dimmed backdrop over the rest of the page
//  - Locks background scrolling
//  - Marks all background landmarks inert so nothing behind can be clicked
//  - Restores full normal page interaction immediately once closed
// ==========================================================================

let currentOverlay = null;

function ensureBackdrop() {
  let backdrop = document.getElementById('fl-overlay-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'fl-overlay-backdrop';
    backdrop.className = 'overlay-backdrop hidden';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('fl:close-overlays'));
    });
    document.body.appendChild(backdrop);
  }
  return backdrop;
}

function setElementInert(el, isInert) {
  if (!el) return;
  if ('inert' in el) {
    el.inert = isInert;
  }
  if (isInert) {
    el.setAttribute('aria-hidden', 'true');
  } else {
    el.removeAttribute('aria-hidden');
  }
}

/**
 * Lock or unlock background page interaction based on which overlay is open.
 * @param {'nav' | 'whatsapp' | null} activeOverlay
 */
export function syncOverlayLock(activeOverlay) {
  currentOverlay = activeOverlay;
  const backdrop = ensureBackdrop();

  const header = document.querySelector('header.site-header');
  const main = document.querySelector('main.page-main');
  const footer = document.querySelector('footer.site-footer');
  const waRoot = document.getElementById('whatsapp-widget-root');

  const isLocked = activeOverlay === 'nav' || activeOverlay === 'whatsapp';

  document.documentElement.classList.toggle('overlay-lock', isLocked);
  document.body.classList.toggle('overlay-lock', isLocked);
  document.body.classList.toggle('overlay-nav-open', activeOverlay === 'nav');
  document.body.classList.toggle('overlay-wa-open', activeOverlay === 'whatsapp');

  backdrop.classList.toggle('hidden', !isLocked);
  if (activeOverlay) {
    backdrop.setAttribute('data-overlay', activeOverlay);
  } else {
    backdrop.removeAttribute('data-overlay');
  }

  if (activeOverlay === 'nav') {
    // Only the open header mobile navigation works; lock main, footer, and WhatsApp
    setElementInert(header, false);
    setElementInert(main, true);
    setElementInert(footer, true);
    setElementInert(waRoot, true);
  } else if (activeOverlay === 'whatsapp') {
    // Only the open WhatsApp chat widget works; lock header, main, and footer
    setElementInert(header, true);
    setElementInert(main, true);
    setElementInert(footer, true);
    setElementInert(waRoot, false);
  } else {
    // Restore full normal interaction across the entire page
    setElementInert(header, false);
    setElementInert(main, false);
    setElementInert(footer, false);
    setElementInert(waRoot, false);
  }
}

export function getActiveOverlay() {
  return currentOverlay;
}
