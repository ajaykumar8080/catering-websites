// ==========================================================================
// animations.js — Tasteful Scroll-Reveal Motion (IntersectionObserver)
// Progressive enhancement: only hides/animates elements when supported and
// user has not requested reduced motion. Compositor-only transform/opacity.
// ==========================================================================

export function initScrollAnimations() {
  if (typeof window === 'undefined') return;
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) return;

  const targets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (targets.length === 0) return;

  document.documentElement.classList.add('fl-motion-ready');

  const revealInView = () => {
    const viewBottom = window.innerHeight + 80;
    targets.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < viewBottom) {
        el.classList.add('is-revealed');
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px 100px 0px',
      threshold: 0.01,
    }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 80) {
      el.classList.add('is-revealed');
    } else {
      observer.observe(el);
    }
  });

  window.addEventListener('scroll', revealInView, { passive: true });
  window.setTimeout(revealInView, 2600);
}
