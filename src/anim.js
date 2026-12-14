import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

const html = document.documentElement;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function demarrer() {
  /* Défilement fluide, synchronisé avec ScrollTrigger */
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  html.classList.add('lenis');

  /* Titre : les mots montent un à un ; le découpage est retiré ensuite (et avant un changement de langue) */
  const titre = SplitText.create('.hero-titre', { type: 'words', mask: 'words', aria: 'auto' });
  const defaire = () => { if (titre.isSplit) titre.revert(); };
  document.addEventListener('langue-avant', defaire, { once: true });
  gsap.set(titre.words, { yPercent: 110 });
  gsap.set('.hero .reveal', { opacity: 0, y: 24 });
  gsap.set('.hero-visuel .t-centre', { opacity: 0, y: 80 });
  gsap.set('.hero-visuel .t-gauche', { opacity: 0, x: 60, rotate: 0 });
  gsap.set('.hero-visuel .t-droite', { opacity: 0, x: -60, rotate: 0 });
  /* opacité seule : les titres restent lisibles par les lecteurs d'écran */
  const autres = $$('.reveal').filter((el) => !el.closest('.hero'));
  gsap.set(autres, { opacity: 0, y: 36 });
  html.classList.add('anim-pret');

  gsap.timeline({ delay: 0.1 })
    .to(titre.words, { yPercent: 0, duration: 1.2, stagger: 0.07, onComplete: defaire })
    .to('.hero .reveal', { opacity: 1, y: 0, stagger: 0.08 }, 0.35)
    .to('.hero-visuel .t-centre', { opacity: 1, y: 0, duration: 1.4 }, 0.4)
    .to('.hero-visuel .t-gauche', { opacity: 1, x: 0, rotate: -7, duration: 1.4 }, 0.75)
    .to('.hero-visuel .t-droite', { opacity: 1, x: 0, rotate: 7, duration: 1.4 }, 0.8);

  /* Au défilement : les téléphones du haut montent à des vitesses différentes */
  const tr = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-visuel .t-gauche', { yPercent: -10, ease: 'none', scrollTrigger: tr });
  gsap.to('.hero-visuel .t-droite', { yPercent: -16, ease: 'none', scrollTrigger: tr });
  gsap.to('.halo', { yPercent: 25, ease: 'none', scrollTrigger: tr });

  ScrollTrigger.batch(autres, {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, stagger: 0.08, overwrite: true, onComplete: () => gsap.set(els, { clearProps: 'transform,opacity' }) }),
  });

  /* Téléphones des fonctions : légère dérive pendant le passage */
  $$('.fonction .tel').forEach((t) => {
    gsap.fromTo(t, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Boutons aimantés */
  $$('.aimant').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
