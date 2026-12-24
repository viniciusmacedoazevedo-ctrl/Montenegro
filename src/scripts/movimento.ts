import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function iniciar() {
  gsap.registerPlugin(ScrollTrigger);

  // O valor final já está no HTML; a contagem só começa se o número ainda não apareceu.
  gsap.utils.toArray<HTMLElement>('[data-contagem]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    const fim = Number(el.dataset.contagem);
    const v = { n: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(v, { n: fim, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(v.n)); } }),
    });
  });

  // Profundidade: a fotografia se desloca pouco menos que a moldura inclinada.
  gsap.utils.toArray<HTMLElement>('[data-profundidade]').forEach((el) => {
    gsap.to(el, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top+=100', end: 'bottom top', scrub: 0.4 } });
  });
}
