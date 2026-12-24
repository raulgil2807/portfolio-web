/** Extras for the native <details> menu: close on link, Escape, or outside interaction. */
export function initMobileMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>('.nav-menu');
  if (!menu) return;
  const summary = menu.querySelector('summary');

  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('click', (event) => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    summary?.focus();
  });
}
