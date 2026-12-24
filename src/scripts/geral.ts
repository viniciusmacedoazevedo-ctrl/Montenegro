const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

const alvos = document.querySelectorAll<HTMLElement>('[data-entra]');
if (alvos.length) {
  const obs = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  alvos.forEach((a) => obs.observe(a));
}

// GSAP só é carregado nas páginas que têm contagem ou profundidade.
const animados = '[data-contagem], [data-profundidade]';
if (!calmo && document.querySelector(animados)) {
  import('./movimento').then((m) => m.iniciar());
}

document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-copiar]');
  if (!b) return;
  const rotulo = b.querySelector<HTMLElement>('[data-rotulo]')!;
  const original = (b.dataset.original ??= rotulo.textContent ?? '');
  try {
    await navigator.clipboard.writeText(b.dataset.copiar!);
    rotulo.textContent = 'Endereço copiado';
  } catch {
    rotulo.textContent = 'Não foi possível copiar';
  }
  setTimeout(() => { rotulo.textContent = original; }, 2600);
});
