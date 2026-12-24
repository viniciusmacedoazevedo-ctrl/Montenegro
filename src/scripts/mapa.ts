import type { Map as Mapa, GeoJSONSource, StyleSpecification, LayerSpecification } from 'maplibre-gl';

/**
 * Traça o caminho pelas ruas, do Midway Mall até o prédio, e aproxima do destino. Acontece uma vez.
 * Ruas, mão de direção e contorno do lote: OpenStreetMap (ODbL).
 */
type Ponto = [number, number];
const ROTA: Ponto[] = [
  [-35.20451, -5.811], [-35.20481, -5.81178], [-35.20513, -5.8127], [-35.20517, -5.81283], [-35.20541, -5.81342],
  [-35.20611, -5.81543], [-35.20648, -5.81639], [-35.20678, -5.81723], [-35.20706, -5.81712],
];
const LOTE: Ponto[] = [
  [-35.2074217, -5.8178316], [-35.2071988, -5.8179152], [-35.2071729, -5.817925], [-35.2069393, -5.8173289],
  [-35.2071894, -5.8172297], [-35.2073343, -5.8175945], [-35.2074217, -5.8178316],
];
const ESTILO = 'https://tiles.openfreemap.org/styles/positron';

const raiz = document.querySelector<HTMLElement>('[data-local]')!;
const alvo = raiz.querySelector<HTMLElement>('[data-mapa]')!;
const aviso = raiz.querySelector<HTMLElement>('[data-aviso]')!;
const repetir = raiz.querySelector<HTMLButtonElement>('[data-repetir]')!;
const destino: Ponto = [Number(raiz.dataset.lon), Number(raiz.dataset.lat)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

const linha = (coordinates: Ponto[]) => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates } });
const trechos = ROTA.slice(1).map((p, i) => Math.hypot(p[0] - ROTA[i][0], p[1] - ROTA[i][1]));
const total = trechos.reduce((a, b) => a + b, 0);
/** Parte da rota já percorrida, de 0 a 1. */
function ate(t: number): Ponto[] {
  let falta = t * total;
  const saida: Ponto[] = [ROTA[0]];
  for (let i = 0; i < trechos.length; i++) {
    const f = Math.min(1, falta / trechos[i]);
    saida.push([ROTA[i][0] + (ROTA[i + 1][0] - ROTA[i][0]) * f, ROTA[i][1] + (ROTA[i + 1][1] - ROTA[i][1]) * f]);
    falta -= trechos[i];
    if (falta <= 0) break;
  }
  return saida;
}

/** Recolore o mapa claro com a paleta do site e levanta os prédios que têm altura no OpenStreetMap. */
function noturno(estilo: StyleSpecification): StyleSpecification {
  const camadas = estilo.layers.filter((l) => l.id !== 'building' && !l.id.includes('shield')).map((l) => {
    const paint: Record<string, unknown> = { ...(l.paint ?? {}) };
    if (l.type === 'background') paint['background-color'] = '#0b1d30';
    if (l.type === 'fill') paint['fill-color'] = l.id.startsWith('water') ? '#0f3a58' : l.id === 'park' || l.id.includes('wood') ? '#0c2a38' : '#0d2338';
    if (l.type === 'line') paint['line-color'] = l.id.includes('casing') ? '#081728' : /minor|path|service/.test(l.id) ? '#1c3c5a' : l.id.startsWith('water') ? '#0f3a58' : '#2d5a7d';
    if (l.type === 'symbol') { paint['text-color'] = '#a9cbdf'; paint['text-halo-color'] = '#081728'; paint['text-halo-width'] = 1.3; }
    return { ...l, paint } as LayerSpecification;
  });
  const predios = {
    id: 'predios', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14,
    paint: {
      'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 5], 0, '#1a3f5e', 30, '#255f85', 90, '#3f86ab'],
      'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 5],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': 0.75,
    },
  } as unknown as LayerSpecification;
  const rotulo = camadas.findIndex((l) => l.type === 'symbol');
  camadas.splice(rotulo < 0 ? camadas.length : rotulo, 0, predios);
  return { ...estilo, layers: camadas };
}

const falhou = () => { alvo.hidden = true; repetir.hidden = true; aviso.hidden = false; };

async function montar() {
  const [{ Map, Marker, NavigationControl, LngLatBounds, setWorkerUrl }, { default: worker }, { gsap }, estilo] = await Promise.all([
    import('maplibre-gl'),
    import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
    import('gsap'),
    fetch(ESTILO).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<StyleSpecification>; }),
    import('maplibre-gl/dist/maplibre-gl.css'),
  ]);
  setWorkerUrl(worker);
  const limites = ROTA.reduce((b, p) => b.extend(p), new LngLatBounds(destino, destino));
  const folga = () => (alvo.clientWidth < 700 ? { top: 80, bottom: 50, left: 60, right: 60 } : { top: 90, bottom: 80, left: 120, right: 120 });
  const mapa: Mapa = new Map({
    container: alvo, style: noturno(estilo), bounds: limites, fitBoundsOptions: { padding: folga() },
    minZoom: 11, maxZoom: 19, maxPitch: 65, cooperativeGestures: true, attributionControl: { compact: true },
    locale: {
      'NavigationControl.ZoomIn': 'Aproximar', 'NavigationControl.ZoomOut': 'Afastar', 'NavigationControl.ResetBearing': 'Apontar para o norte',
      'AttributionControl.ToggleAttribution': 'Mostrar créditos do mapa',
      'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl e a rolagem para aproximar o mapa',
      'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ e a rolagem para aproximar o mapa',
      'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa',
    },
  });
  mapa.addControl(new NavigationControl({ showCompass: false }), 'top-right');

  const origem = document.createElement('div');
  origem.className = 'marco marco-origem';
  origem.textContent = 'Midway Mall';
  const estreito = alvo.clientWidth < 700;
  origem.classList.toggle('invertido', estreito); // no celular o nome fica à esquerda, longe dos botões de zoom
  new Marker({ element: origem, anchor: estreito ? 'right' : 'left', offset: [estreito ? 7 : -7, 0] }).setLngLat(ROTA[0]).addTo(mapa);
  const chegada = document.createElement('div');
  chegada.className = 'marco marco-destino';
  chegada.innerHTML = '<div><strong>Montenegro</strong>ITC, sala 1304</div><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M0 0h22L11 12z" fill="#8fe9ff"/></svg>';
  new Marker({ element: chegada, anchor: 'bottom' }).setLngLat(destino).addTo(mapa);

  await mapa.once('load');
  // No celular, os créditos ficam recolhidos no botão de informação para não cobrir o mapa.
  if (estreito) alvo.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  mapa.addSource('lote', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [LOTE] } } });
  mapa.addSource('rota', { type: 'geojson', data: linha(ate(0)) });
  const rotulos = mapa.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  mapa.addLayer({ id: 'lote', type: 'fill', source: 'lote', paint: { 'fill-color': '#8fe9ff', 'fill-opacity': 0.55 } }, 'predios');
  mapa.addLayer({ id: 'lote-borda', type: 'line', source: 'lote', paint: { 'line-color': '#f2fbff', 'line-width': 2 } }, 'predios');
  const forma = { 'line-cap': 'round', 'line-join': 'round' } as const;
  mapa.addLayer({ id: 'rota-luz', type: 'line', source: 'rota', layout: forma, paint: { 'line-color': '#38c6ea', 'line-width': 16, 'line-blur': 12, 'line-opacity': 0.6 } }, rotulos);
  mapa.addLayer({ id: 'rota', type: 'line', source: 'rota', layout: forma, paint: { 'line-color': '#8fe9ff', 'line-width': 5 } }, rotulos);

  const fonte = mapa.getSource('rota') as GeoJSONSource;
  const perto = { center: destino, zoom: 16.9, pitch: 52, bearing: -18, padding: { top: 90, bottom: 0, left: 0, right: 0 } };
  let traco: gsap.core.Tween | undefined;
  const tracar = () => {
    traco?.kill();
    mapa.stop();
    repetir.hidden = true;
    chegada.classList.remove('visivel');
    mapa.jumpTo({ pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } });
    mapa.fitBounds(limites, { padding: folga(), duration: 0 });
    const v = { t: 0 };
    traco = gsap.to(v, {
      t: 1, duration: 2.2, ease: 'power1.inOut', onUpdate: () => { fonte.setData(linha(ate(v.t))); },
      onComplete: () => { chegada.classList.add('visivel'); mapa.easeTo({ ...perto, duration: 1800 }); repetir.hidden = false; },
    });
  };
  // Se a pessoa mexer no mapa, o trajeto termina na hora e o controle é dela.
  const assumir = () => { if (traco?.isActive()) { traco.kill(); fonte.setData(linha(ROTA)); chegada.classList.add('visivel'); repetir.hidden = false; } mapa.stop(); };
  mapa.on('mousedown', assumir);
  mapa.on('touchstart', assumir);
  repetir.addEventListener('click', tracar);

  if (calmo) { fonte.setData(linha(ROTA)); chegada.classList.add('visivel'); return; }
  const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ver.disconnect(); tracar(); } }, { threshold: 0.45 });
  ver.observe(alvo);
}

const perto = new IntersectionObserver(([e]) => { if (e.isIntersecting) { perto.disconnect(); montar().catch(falhou); } }, { rootMargin: '400px' });
perto.observe(raiz);
