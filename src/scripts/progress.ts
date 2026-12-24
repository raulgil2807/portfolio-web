/** Scroll progress bar. Purely decorative: the page works without it. */
export function initProgress(): void {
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
