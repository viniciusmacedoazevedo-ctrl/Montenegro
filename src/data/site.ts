/**
 * Dados institucionais do site. Edite aqui: cabeçalho, rodapé, contato,
 * mapa e dados estruturados usam este arquivo.
 *
 * Campos com `null` ainda não foram confirmados pela Montenegro. Enquanto
 * estiverem assim, o site publicado não mostra o item; no ambiente de
 * desenvolvimento ele aparece como espaço reservado.
 */
export const site = {
  nome: 'Montenegro Contabilidade',
  desde: 1990,
  telefone: { exibicao: '(84) 4006-8900', link: 'tel:+558440068900', e164: '+55 84 4006-8900' },
  endereco: {
    rua: 'Rua Dr. Poty Nóbrega, 1946',
    predio: 'ITC, International Trade Center',
    sala: 'Sala 1304',
    bairro: 'Lagoa Nova',
    cidade: 'Natal',
    uf: 'RN',
    cep: '59056-180',
    completo: 'Rua Dr. Poty Nóbrega, 1946, ITC, Sala 1304, Lagoa Nova, Natal/RN, CEP 59056-180',
  },
  // OpenStreetMap, way 485181651 ("ITC Natal", nº 1946, CEP 59056-180): centro do lote.
  coordenadas: { lat: -5.81758, lon: -35.20718 },

  /** Só números, com DDI e DDD. Exemplo: '5584900000000' */
  whatsapp: null as string | null,
  instagram: null as string | null,
  facebook: null as string | null,
  email: null as string | null,
  blog: null as string | null,
};

export const mapas = {
  google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('International Trade Center, Rua Dr. Poty Nóbrega, 1946, Lagoa Nova, Natal - RN, 59056-180')}`,
  waze: `https://waze.com/ul?ll=${site.coordenadas.lat},${site.coordenadas.lon}&navigate=yes`,
};

export const indicadores = [
  { rotulo: 'Anos de atuação', valor: 30, prefixo: 'mais de' },
  { rotulo: 'Clientes ativos', valor: 500, prefixo: 'mais de' },
  { rotulo: 'Estados brasileiros', valor: 15, prefixo: '' },
  { rotulo: 'Países', valor: 10, prefixo: '' },
];

export const whatsappLink = site.whatsapp ? `https://wa.me/${site.whatsapp}` : null;

export const redes = [
  { nome: 'Instagram', url: site.instagram },
  { nome: 'Facebook', url: site.facebook },
];
