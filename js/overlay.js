// ==========================================================================
// overlay.js — Focus, Scroll & Background Lock for Open Overlays
// When the Header Mobile Menu OR the WhatsApp Quick-Chat is open:
//  - Displays a dimmed backdrop over the rest of the page
//  - Locks background scrolling WITHOUT breaking fixed header or losing scroll
//  - Marks all background landmarks inert so nothing behind can be clicked
//  - Restores full normal page interaction immediately once closed
// ==========================================================================

let currentOverlay = null;
let lockedScrollY = null;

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
  const wasLocked = currentOverlay === 'nav' || currentOverlay === 'whatsapp';
  currentOverlay = activeOverlay;
  const backdrop = ensureBackdrop();

  const header = document.querySelector('header.site-header');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const main = document.querySelector('main.page-main');
  const footer = document.querySelector('footer.site-footer');
  const waRoot = document.getElementById('whatsapp-widget-root');

  const isLocked = activeOverlay === 'nav' || activeOverlay === 'whatsapp';

  if (isLocked && !wasLocked) {
    // Capture scroll position before locking scroll so page never jumps to top
    lockedScrollY = window.scrollY;
    document.documentElement.classList.add('overlay-lock');
    document.body.classList.add('overlay-lock');
  } else if (!isLocked && wasLocked) {
    document.documentElement.classList.remove('overlay-lock');
    document.body.classList.remove('overlay-lock');
    if (lockedScrollY !== null && Math.abs(window.scrollY - lockedScrollY) > 4) {
      window.scrollTo({ top: lockedScrollY, left: 0, behavior: 'auto' });
    }
    lockedScrollY = null;
  }

  document.body.classList.toggle('overlay-nav-open', activeOverlay === 'nav');
  document.body.classList.toggle('overlay-wa-open', activeOverlay === 'whatsapp');

  backdrop.classList.toggle('hidden', !isLocked);
  if (activeOverlay) {
    backdrop.setAttribute('data-overlay', activeOverlay);
  } else {
    backdrop.removeAttribute('data-overlay');
  }

  if (activeOverlay === 'nav') {
    // Only the open fixed header + mobile navigation drawer work; lock background
    setElementInert(header, false);
    setElementInert(mobileDrawer, false);
    setElementInert(main, true);
    setElementInert(footer, true);
    setElementInert(waRoot, true);
  } else if (activeOverlay === 'whatsapp') {
    // Only the open WhatsApp chat widget works; lock header, drawer, main, and footer
    setElementInert(header, true);
    setElementInert(mobileDrawer, true);
    setElementInert(main, true);
    setElementInert(footer, true);
    setElementInert(waRoot, false);
  } else {
    // Restore full normal interaction across the entire page
    setElementInert(header, false);
    setElementInert(mobileDrawer, false);
    setElementInert(main, false);
    setElementInert(footer, false);
    setElementInert(waRoot, false);
  }
}
