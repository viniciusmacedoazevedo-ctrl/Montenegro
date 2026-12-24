import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** A cidade fica um pouco para trás enquanto a página sobe. */
export function profundidade(foto: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.to(foto, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: foto.parentElement, start: 'top top', end: 'bottom top', scrub: 0.3 } });
}
