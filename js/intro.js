// ==========================================================================
// intro.js — 2-Second Brand Intro Splash Screen (Initial Launch Only)
// Plays once when a visitor first opens the website link, then reveals Home.
// Uses sessionStorage so navigating between pages or pressing Back never
// replays the splash during the same browsing session.
// ==========================================================================

const INTRO_STORAGE_KEY = 'flavorland_intro_shown';
const INTRO_DURATION_MS = 2000;
const INTRO_EXIT_MS = 480;

export function initBrandIntro() {
  const introEl = document.getElementById('brand-intro');
  const rootEl = document.documentElement;

  if (!introEl) {
    rootEl.classList.remove('intro-active');
    return;
  }

  // Only run if the early <head> script activated the intro for a fresh visit
  if (!rootEl.classList.contains('intro-active')) {
    introEl.setAttribute('aria-hidden', 'true');
    return;
  }

  // Mark as shown for this browsing session so returning to Home won't replay
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }

  let dismissed = false;

  const finishIntro = () => {
    if (dismissed) return;
    dismissed = true;

    introEl.classList.add('intro-exit');

    window.setTimeout(() => {
      rootEl.classList.remove('intro-active');
      introEl.classList.remove('intro-exit');
      introEl.setAttribute('aria-hidden', 'true');
    }, INTRO_EXIT_MS);
  };

  // Hold the animated brand splash for exactly 2 seconds, then transition to Home
  window.setTimeout(finishIntro, INTRO_DURATION_MS);
}
