// Interactions globales : défilement fluide, apparitions, compteurs, sliders.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Lenis (défilement inertiel) synchronisé avec ScrollTrigger ----------
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
  (window as any).__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const el = document.querySelector(a.getAttribute('href')!);
    if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -80 }); }
  });
}

// ---------- Découpage des titres en lignes ----------
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  const lines = el.innerHTML.split(/<br\s*\/?>/i);
  el.innerHTML = lines.map((l, i) => `<span class="split-line"><span style="transition-delay:${i * 90}ms">${l}</span></span>`).join('');
  if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', 'fade');
});

// ---------- Apparitions au scroll ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }),
  { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
);
document.querySelectorAll('[data-reveal]').forEach((el, i) => {
  const d = (el as HTMLElement).dataset.delay;
  if (d) (el as HTMLElement).style.transitionDelay = d + 'ms';
  io.observe(el);
});

// ---------- Dévoilement des photos [data-pr] ----------
// On attend que l'image soit décodée (au plus 700 ms) pour ne jamais dévoiler un cadre vide,
// et on décale légèrement les photos qui entrent ensemble dans l'écran.
const prEls = document.querySelectorAll<HTMLElement>('[data-pr]');
if (prEls.length && !reduce && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('pr-on');
  const ready = (img: HTMLImageElement | null) => !img || img.complete ? Promise.resolve() :
    Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))]);
  const pio = new IntersectionObserver((entries) => {
    let k = 0;
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      // on observe le parent : le clip-path de la photo la rendrait « invisible » pour l'observateur
      const el = targets.get(en.target)!;
      pio.unobserve(en.target);
      el.style.setProperty('--pr-d', `${Math.min(k++, 3) * 90}ms`);
      ready(el.querySelector('img')).then(() => requestAnimationFrame(() => el.classList.add('pr-in')));
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const targets = new Map<Element, HTMLElement>();
  prEls.forEach((el) => { const t = el.parentElement ?? el; targets.set(t, el); pio.observe(t); });
}

// ---------- Compteurs ----------
const cio = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target as HTMLElement;
    const to = parseFloat(el.dataset.count!);
    const dec = (el.dataset.count!.split('.')[1] || '').length;
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => (el.textContent = o.v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec })) });
    cio.unobserve(el);
  });
}, { threshold: 0.4 });
document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

// ---------- Parallaxe des images ----------
if (!reduce) {
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '12');
    gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

// ---------- Comparateur esquisse / 3D / réel ----------
document.querySelectorAll<HTMLElement>('[data-compare]').forEach((root) => {
  const handle = root.querySelector<HTMLElement>('[data-compare-handle]')!;
  const top = root.querySelector<HTMLElement>('[data-compare-top]')!;
  let dragging = false;
  const set = (x: number) => {
    const r = root.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (x - r.left) / r.width));
    top.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`;
    handle.style.left = p * 100 + '%';
  };
  root.addEventListener('pointerdown', (e) => { dragging = true; root.setPointerCapture(e.pointerId); set(e.clientX); });
  root.addEventListener('pointermove', (e) => { if (dragging) set(e.clientX); });
  root.addEventListener('pointerup', () => (dragging = false));
  root.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      root.dataset.state = b.dataset.mode!;
      root.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }),
  );
  // animation d'invitation
  const r = { p: 0.5 };
  ScrollTrigger.create({
    trigger: root, start: 'top 70%', once: true,
    onEnter: () => gsap.fromTo(r, { p: 0.15 }, { p: 0.62, duration: 2.2, ease: 'power3.inOut', onUpdate: () => { const b = root.getBoundingClientRect(); set(b.left + b.width * r.p); } }),
  });
});

// ---------- Boutons magnétiques ----------
if (!reduce && matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .4)' }));
  });
}


export { gsap, ScrollTrigger };
