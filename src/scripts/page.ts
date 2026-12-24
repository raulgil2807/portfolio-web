/** Scroll progress bar and reveal-on-scroll. Content stays visible if this never runs. */
export function initPage(): void {
  initProgress();
  initReveal();
}

function initProgress(): void {
  const progress = document.querySelector<HTMLElement>('.progress');
  if (!progress) return;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initReveal(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );

  for (const item of document.querySelectorAll('.reveal')) {
    // Whatever is already on screen must not flash when hiding is switched on.
    const { top, bottom } = item.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) item.classList.add('visible');
    else observer.observe(item);
  }
  // Only now does the CSS hide the pending items.
  document.documentElement.classList.add('reveal-ready');
}
