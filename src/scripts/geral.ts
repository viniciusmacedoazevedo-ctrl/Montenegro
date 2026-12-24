// GSAP só é carregado na página que tem a fotografia de abertura.
const foto = document.querySelector<HTMLElement>('[data-profundidade]');
if (foto && matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 68rem)').matches) {
  import('./movimento').then((m) => m.profundidade(foto));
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
