/**
 * Decides whether the page moves and loads GSAP after the first screen is ready.
 * The `con-animaciones` class is set in <head> before the first paint, so CSS can
 * reserve the height of the pinned scene and nothing shifts when GSAP arrives.
 */
const CLASS_NAME = 'con-animaciones';
const STORAGE_KEY = 'animaciones';

export function initMotion(): void {
  const root = document.documentElement;
  const button = document.querySelector<HTMLButtonElement>('.modo');
  let stop: (() => void) | undefined;

  const isOn = () => root.classList.contains(CLASS_NAME);

  const start = async () => {
    try {
      const [{ startScenes }] = await Promise.all([import('./scenes'), document.fonts.ready]);
      if (isOn() && !stop) stop = startScenes();
    } catch {
      // Without GSAP the page stays static and complete.
      root.classList.remove(CLASS_NAME);
      paint();
    }
  };

  const paint = () => {
    if (button) button.textContent = isOn() ? 'Quitar animaciones' : 'Activar animaciones';
  };

  if (button) {
    button.hidden = false;
    button.addEventListener('click', () => {
      stop?.();
      stop = undefined;
      const on = root.classList.toggle(CLASS_NAME);
      try {
        localStorage.setItem(STORAGE_KEY, on ? 'si' : 'no');
      } catch {
        // Storage can be blocked; the choice then lasts for this visit only.
      }
      paint();
      // The page height changes: keep the button where the visitor pressed it.
      button.scrollIntoView({ block: 'end', behavior: 'instant' });
      if (on) void start();
    });
  }
  paint();

  if (!isOn()) return;
  whenIdle(() => void start());
}

/** After load and once the browser is idle, or as soon as the visitor scrolls. */
function whenIdle(callback: () => void): void {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.removeEventListener('scroll', run);
    callback();
  };
  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 300);
  };
  window.addEventListener('scroll', run, { passive: true, once: true });
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}
