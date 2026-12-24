import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Same conditions as the pinned scene in global.css. */
const DESKTOP = '(min-width: 901px) and (min-height: 640px)';
const MOBILE = '(max-width: 900px) and (min-height: 480px)';
const HEADER = 60;

/** Starts every scroll animation. Returns a function that undoes all of them. */
export function startScenes(): () => void {
  const mm = gsap.matchMedia();
  mm.add(DESKTOP, peraDesktop);
  mm.add(MOBILE, peraMobile);
  mm.add('(min-width: 901px)', heroExit);
  mm.add('all', sections);
  return () => mm.revert();
}

/** Already on screen (or above) when GSAP arrives: hiding it now would flicker. */
const alreadySeen = (element: Element) => element.getBoundingClientRect().top < window.innerHeight * 0.95;

/* ---------- PERA ERP ---------- */

const SCREEN_STEP = 1.1;

/** Each screen comes out of the slot, like a label, and lights up its service. */
function printScreens(timeline: gsap.core.Timeline, start: number): () => void {
  const screens = gsap.utils.toArray<HTMLElement>('.pantallas img').slice(1);
  const labels = gsap.utils.toArray<HTMLElement>('.pera .pila li');

  gsap.set(screens, { visibility: 'visible' });
  screens.forEach((screen, index) => {
    timeline.fromTo(
      screen,
      { yPercent: -101 },
      { yPercent: 0, duration: 0.45, ease: 'none' },
      start + index * SCREEN_STEP,
    );
  });
  const lastScreen = start + (screens.length - 1) * SCREEN_STEP;
  timeline
    .fromTo('.movil', { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }, lastScreen + 0.45)
    .to({}, { duration: 0.35 });

  timeline.eventCallback('onUpdate', () => {
    const index = Math.floor((timeline.time() - start - 0.25) / SCREEN_STEP);
    const service = screens[Math.min(index, screens.length - 1)]?.dataset.servicio;
    for (const label of labels) label.classList.toggle('activa', label.textContent?.trim() === service);
  });
  return () => {
    for (const label of labels) label.classList.remove('activa');
  };
}

function peraDesktop(): (() => void) | undefined {
  const scene = document.querySelector<HTMLElement>('.pera-escena');
  const title = scene?.querySelector<HTMLElement>('h3');
  const links = scene?.querySelector<HTMLElement>('.enlaces');
  if (!scene || !title || !links) return;

  // Title position without its current transform, relative to the scene.
  const layout = () => {
    const box = scene.getBoundingClientRect();
    const rect = title.getBoundingClientRect();
    const scale = Number(gsap.getProperty(title, 'scale')) || 1;
    return {
      sceneWidth: box.width,
      sceneHeight: box.height,
      width: rect.width / scale,
      height: rect.height / scale,
      left: rect.left - box.left - Number(gsap.getProperty(title, 'x')),
      top: rect.top - box.top - Number(gsap.getProperty(title, 'y')),
    };
  };
  const bigScale = () => (window.innerWidth * 0.8) / layout().width;

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.pera',
      start: `top ${HEADER}px`,
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
  timeline
    .fromTo(
      title,
      {
        scale: bigScale,
        x: () => {
          const { sceneWidth, width, left } = layout();
          return (sceneWidth - width * bigScale()) / 2 - left;
        },
        y: () => {
          const { sceneHeight, height, top } = layout();
          return (sceneHeight - height * bigScale()) / 2 - top;
        },
      },
      { scale: 1, x: 0, y: 0, duration: 0.7, ease: 'power2.inOut' },
      0.05,
    )
    .fromTo(
      '.ventana',
      { y: () => window.innerHeight * 0.9, rotationX: 38, scale: 0.82 },
      { y: 0, rotationX: 0, scale: 1, duration: 0.75, ease: 'power2.out' },
      0.3,
    );
  // One tween per element: with `stagger`, only the first one was hidden again after a refresh.
  const enter = (selector: string, y: number, start: number, each: number) => {
    gsap.utils.toArray<HTMLElement>(selector).forEach((element, index) => {
      timeline.fromTo(
        element,
        { opacity: 0, y },
        { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' },
        start + index * each,
      );
    });
  };
  enter('.pera-texto > :not(h3)', 24, 0.7, 0.05);
  enter('.pera .pila li', 60, 0.8, 0.04);
  const clearLabels = printScreens(timeline, 1.35);

  // With the keyboard, a link must not receive focus while it is still hidden.
  const showLinks = () => {
    const trigger = timeline.scrollTrigger;
    if (trigger && trigger.progress < 0.27) {
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * 0.28 });
    }
  };
  links.addEventListener('focusin', showLinks);
  return () => {
    links.removeEventListener('focusin', showLinks);
    clearLabels();
  };
}

/** On small screens the text reads normally and only the screens stay fixed. */
function peraMobile(): () => void {
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: '.pera-recorrido', start: `top ${HEADER}px`, end: 'bottom bottom', scrub: 0.4 },
  });
  return printScreens(timeline, 0.1);
}

/* ---------- Rest of the page ---------- */

/** The hero stays behind while the projects sheet slides over it. */
function heroExit(): void {
  gsap.to('.portada > .ancho', {
    yPercent: 14,
    scale: 0.95,
    ease: 'none',
    scrollTrigger: { trigger: '.proyectos', start: 'top bottom', end: 'top 15%', scrub: true },
  });
}

function sections(): void {
  for (const title of gsap.utils.toArray<HTMLElement>('#t-proyectos, .seccion .titulo:not(#t-contacto)')) {
    if (alreadySeen(title)) continue;
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.lines, {
          yPercent: 105,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: title, start: 'top 85%', once: true },
        }),
    });
  }

  gsap.fromTo(
    '.foto',
    { scale: 1.25 },
    { scale: 1, ease: 'none', scrollTrigger: { trigger: '.foto-marco', start: 'top bottom', end: 'center 60%', scrub: true } },
  );

  const guff = document.querySelector('.guff h3');
  if (guff && !alreadySeen(guff)) {
    gsap.from(SplitText.create(guff, { type: 'chars' }).chars, {
      y: 120,
      opacity: 0,
      duration: 0.6,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.guff', start: 'top 70%', once: true },
    });
  }

  const quote = SplitText.create('.perfil blockquote', { type: 'words', aria: 'none' });
  gsap.fromTo(
    quote.words,
    { opacity: 0.4 },
    {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: '.perfil blockquote', start: 'top 85%', end: 'top 45%', scrub: true },
    },
  );

  // The experience roll prints just ahead of the reader.
  gsap.fromTo(
    '.rollo ol',
    { clipPath: 'inset(0% 0% 100% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      ease: 'none',
      scrollTrigger: { trigger: '.rollo', start: 'top 88%', end: 'bottom 88%', scrub: true },
    },
  );

  const stack = document.querySelector('.tec-lista');
  if (stack && !alreadySeen(stack)) {
    gsap.from(stack.children, {
      opacity: 0,
      y: 28,
      duration: 0.5,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: stack, start: 'top 82%', once: true },
    });
  }

  const closing = { trigger: '.cierre', start: 'top bottom', end: 'clamp(top 25%)', scrub: true };
  gsap.from('#t-contacto', { xPercent: 8, ease: 'none', scrollTrigger: { ...closing } });
  gsap.from('#t-contacto span', { xPercent: 16, ease: 'none', scrollTrigger: { ...closing } });
}
