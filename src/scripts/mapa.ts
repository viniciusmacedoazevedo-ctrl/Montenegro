import type { Map as Mapa, LngLatBoundsLike } from 'maplibre-gl';

type Vista = { x: number; y: number; zoom: number };
const LIMITES: LngLatBoundsLike[] = [
  [[-73.9, -33.7], [-34.8, 5.2]],
  [[-38.58, -6.98], [-34.97, -4.83]],
  [[-35.291, -5.9], [-35.153, -5.703]],
  [[-35.2286, -5.8442], [-35.1949, -5.8077]],
];
const ZOOM_PREDIO = 17.1;
const FIM = LIMITES.length;

document.querySelectorAll<HTMLElement>('[data-local]').forEach(preparar);

function preparar(secao: HTMLElement) {
  const alvo: [number, number] = [Number(secao.dataset.lon), Number(secao.dataset.lat)];
  const caixa = secao.querySelector<HTMLElement>('[data-mapa]')!;
  const etapas = [...secao.querySelectorAll<HTMLButtonElement>('[data-etapa]')];
  const livre = secao.querySelector<HTMLButtonElement>('[data-livre]')!;
  const rotuloLivre = secao.querySelector<HTMLElement>('[data-livre-rotulo]')!;
  const largo = matchMedia('(min-width: 68rem)');
  const guiado = matchMedia('(min-width: 68rem) and (hover: hover) and (prefers-reduced-motion: no-preference) and (scripting: enabled)');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const ehJornada = secao.dataset.local === 'jornada';

  let mapa: Mapa | undefined;
  let lib: typeof import('maplibre-gl');
  let vistas: Vista[] = [];
  let explorando = !ehJornada;
  let atual = -1;
  let iniciado = false;
  let marcador: HTMLElement | undefined;

  const seguindo = () => ehJornada && guiado.matches && !explorando;

  function marcar(i: number) {
    if (i === atual) return;
    atual = i;
    etapas.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    secao.classList.toggle('chegou', i === FIM);
  }

  /** Avanço de 0 a 4 conforme a rolagem, com uma pausa em cada parada. */
  function avanco() {
    const r = secao.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const t = Math.min(FIM, (p / 0.9) * FIM);
    const i = Math.min(FIM - 1, Math.floor(t));
    const f = Math.min(1, Math.max(0, (t - i - 0.18) / 0.64));
    return i + f * f * (3 - 2 * f);
  }

  /** Aproxima em torno de um ponto fixo da tela, para o mapa não "escorregar" durante o zoom. */
  function posicionar(t: number) {
    if (!mapa || !vistas.length) return;
    const i = Math.min(FIM - 1, Math.floor(t));
    const f = t - i;
    const a = vistas[i], b = vistas[i + 1];
    const zoom = a.zoom + (b.zoom - a.zoom) * f;
    const s = 2 ** -zoom, sa = 2 ** -a.zoom, sb = 2 ** -b.zoom;
    const k = sa === sb ? 1 - f : (s - sb) / (sa - sb);
    const c = new lib.MercatorCoordinate(b.x + (a.x - b.x) * k, b.y + (a.y - b.y) * k).toLngLat();
    mapa.jumpTo({ center: c, zoom });
    marcar(Math.round(t));
  }

  function calcularVistas() {
    if (!mapa) return;
    const margem = Math.min(caixa.clientWidth, caixa.clientHeight) * 0.09;
    const ponto = (c: { lng: number; lat: number }, zoom: number): Vista => {
      const m = lib.MercatorCoordinate.fromLngLat(c);
      return { x: m.x, y: m.y, zoom };
    };
    mapa.setPadding({ left: largo.matches ? caixa.clientWidth * 0.1 : 0, top: 0, right: 0, bottom: 0 });
    vistas = LIMITES.map((l) => {
      const v = mapa!.cameraForBounds(l, { padding: margem })!;
      return ponto(lib.LngLat.convert(v.center!), v.zoom!);
    });
    vistas.push(ponto({ lng: alvo[0], lat: alvo[1] }, ZOOM_PREDIO));
  }

  function voar(i: number) {
    if (!mapa || !vistas[i]) return;
    const v = vistas[i];
    const center = new lib.MercatorCoordinate(v.x, v.y).toLngLat();
    if (calmo.matches) mapa.jumpTo({ center, zoom: v.zoom });
    else mapa.flyTo({ center, zoom: v.zoom, duration: 2200 });
    marcar(i);
  }

  function gestos(ligar: boolean) {
    if (!mapa) return;
    const m = ligar ? 'enable' : 'disable';
    mapa.dragPan[m](); mapa.scrollZoom[m](); mapa.doubleClickZoom[m](); mapa.keyboard[m](); mapa.touchZoomRotate[m]();
    mapa.touchZoomRotate.disableRotation();
    mapa.getCanvas().tabIndex = ligar ? 0 : -1;
    secao.querySelector<HTMLElement>('.maplibregl-ctrl-top-right')!.style.display = ligar ? '' : 'none';
  }

  function falhou() {
    mapa?.remove(); mapa = undefined;
    secao.classList.add('sem-mapa');
    secao.querySelector<HTMLElement>('[data-aviso]')!.hidden = false;
    livre.style.display = 'none';
  }

  async function iniciar() {
    if (iniciado) return;
    iniciado = true;
    try {
      const [m, w] = await Promise.all([
        import('maplibre-gl'),
        import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
        import('maplibre-gl/dist/maplibre-gl.css'),
      ]);
      lib = m;
      lib.setWorkerUrl(w.default);
      mapa = new lib.Map({
        container: caixa,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: alvo, zoom: ZOOM_PREDIO, maxZoom: 19,
        dragRotate: false, pitchWithRotate: false, touchPitch: false,
        // Ctrl + roda no computador, dois dedos no celular: a página continua rolando.
        cooperativeGestures: true,
        attributionControl: { compact: false },
        locale: {
          'NavigationControl.ZoomIn': 'Aproximar', 'NavigationControl.ZoomOut': 'Afastar', 'Map.Title': 'Mapa',
          'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + roda do mouse para aproximar o mapa',
          'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para aproximar o mapa',
          'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa',
        },
      });
    } catch { falhou(); return; }

    mapa.addControl(new lib.NavigationControl({ showCompass: false }), 'top-right');
    marcador = document.createElement('div');
    marcador.className = 'marcador';
    marcador.innerHTML = '<span>Montenegro Contabilidade<br>ITC, sala 1304</span><svg viewBox="0 0 30 52" width="30" height="52" aria-hidden="true"><path d="M15 0L30 26H15Z" fill="#0084c4"/><path d="M15 0L0 26H15Z" fill="#003383"/><path d="M0 26H15V52Z" fill="#003383"/><path d="M30 26H15V52Z" fill="#0084c4"/></svg>';
    new lib.Marker({ element: marcador, anchor: 'bottom' }).setLngLat(alvo).addTo(mapa);
    marcador.setAttribute('role', 'img');
    marcador.setAttribute('aria-label', 'Montenegro Contabilidade: ITC, sala 1304');
    const verMarcador = () => marcador!.classList.toggle('visivel', mapa!.getZoom() > 14.6);
    mapa.on('zoom', verMarcador);

    calcularVistas();
    gestos(!seguindo());
    if (seguindo()) posicionar(avanco());
    else voar(ehJornada && !explorando ? 0 : FIM);
    verMarcador();

    mapa.on('style.load', () => vestir(mapa!));
    mapa.on('resize', () => { calcularVistas(); if (seguindo()) posicionar(avanco()); });
  }

  let quadro = 0;
  addEventListener('scroll', () => {
    if (quadro || !seguindo()) return;
    quadro = requestAnimationFrame(() => { quadro = 0; const t = avanco(); if (mapa) posicionar(t); else marcar(Math.round(t)); });
  }, { passive: true });

  function alternar(v: boolean) {
    explorando = v;
    gestos(v);
    rotuloLivre.textContent = v ? 'Voltar ao percurso' : 'Explorar o mapa';
    if (!v) posicionar(avanco());
  }

  livre.addEventListener('click', async () => {
    if (guiado.matches && ehJornada) { await iniciar(); alternar(!explorando); return; }
    secao.classList.add('aberto');
    explorando = true;
    await iniciar();
    etapas[FIM].focus({ preventScroll: true });
  });

  etapas.forEach((b, i) => b.addEventListener('click', () => {
    if (seguindo() && mapa) {
      const total = secao.offsetHeight - innerHeight;
      scrollTo({ top: secao.offsetTop + total * 0.9 * (i / FIM) + (i === FIM ? total * 0.05 : 0), behavior: 'smooth' });
    } else voar(i);
  }));

  function modo() {
    // Em telas largas sem percurso guiado, o mapa fica aberto e livre.
    if (largo.matches && !guiado.matches) { explorando = true; livre.style.display = 'none'; if (iniciado) { gestos(true); voar(FIM); } }
    else {
      livre.style.display = '';
      if (guiado.matches && ehJornada) { explorando = false; rotuloLivre.textContent = 'Explorar o mapa'; if (iniciado) { gestos(false); posicionar(avanco()); } }
      else rotuloLivre.textContent = 'Ver no mapa';
    }
    if (largo.matches) {
      const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { obs.disconnect(); iniciar(); } }, { rootMargin: '700px' });
      obs.observe(secao);
    }
  }
  modo();
  guiado.addEventListener('change', modo);
  largo.addEventListener('change', modo);
}

/** Cores da marca sobre o estilo Positron e contorno de cada parada. */
function vestir(mapa: Mapa) {
  const cor = (id: string, prop: string, v: string) => { if (mapa.getLayer(id)) mapa.setPaintProperty(id, prop as 'fill-color', v); };
  cor('background', 'background-color', '#f1f5f9');
  cor('water', 'fill-color', '#bfd6e8');
  cor('waterway', 'line-color', '#bfd6e8');
  cor('park', 'fill-color', '#e1ebe9');
  cor('landcover_wood', 'fill-color', '#dfe9e8');
  cor('landuse_residential', 'fill-color', '#e9eff5');
  cor('building', 'fill-color', '#dbe4ed');
  for (const l of mapa.getStyle().layers) {
    if (l.type === 'symbol' && l.id.startsWith('label_')) mapa.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:pt'], ['get', 'name:latin'], ['get', 'name']]);
  }
  mapa.addSource('percurso', { type: 'geojson', data: '/geo/percurso.json' });
  const faixas: [string, number, number, number][] = [['brasil', 0, 5.4, 4], ['rn', 4.2, 9.5, 7], ['natal', 7.8, 12.6, 10], ['lagoa', 11, 15.8, 13]];
  for (const [id, de, ate] of faixas) {
    const some = (v: number) => ['interpolate', ['linear'], ['zoom'], de, id === 'brasil' ? v : 0, de + 0.9, v, ate - 0.9, v, ate, 0] as never;
    const filter = ['==', ['get', 'id'], id] as never;
    mapa.addLayer({ id: `area-${id}`, type: 'fill', source: 'percurso', filter, paint: { 'fill-color': '#0084c4', 'fill-opacity': some(0.13) } });
    mapa.addLayer({ id: `linha-${id}`, type: 'line', source: 'percurso', filter, paint: { 'line-color': '#003383', 'line-width': 1.8, 'line-opacity': some(0.9) } });
  }
  mapa.addLayer({ id: 'lote-itc', type: 'fill', source: 'percurso', minzoom: 14, filter: ['==', ['get', 'id'], 'itc'], paint: { 'fill-color': '#0084c4', 'fill-opacity': 0.4, 'fill-outline-color': '#003383' } });
}
