export interface Servico {
  slug: string;
  nome: string;
  curto: string;
  resumo: string;
  titulo: string;
  abertura: string[];
  descricaoSeo: string;
}

/** A ordem corresponde às quatro faixas do símbolo, da esquerda para a direita. */
export const servicos: Servico[] = [
  {
    slug: 'contabilidade-completa',
    nome: 'Contabilidade completa',
    curto: 'Contabilidade',
    resumo:
      'Escrituração contábil, fiscal e trabalhista, guias de impostos, folha de pagamento, obrigações acessórias e demonstrações contábeis.',
    titulo: 'A empresa em dia e os números à mão',
    abertura: [
      'A contabilidade cumpre duas funções. A primeira é manter a empresa regular: registrar o que aconteceu, apurar o que é devido e entregar cada declaração no prazo. A segunda costuma receber menos atenção e vale tanto quanto a primeira: mostrar ao gestor como o negócio está.',
      'A Montenegro reúne as frentes contábil, fiscal e trabalhista no mesmo escritório. Assim, a nota emitida, a folha fechada e o balanço contam a mesma história.',
    ],
    descricaoSeo:
      'Escrituração contábil, fiscal e trabalhista, guias, folha de pagamento, balanço, balancete e DRE. Contabilidade completa em Natal/RN, desde 1990.',
  },
  {
    slug: 'gestao-do-negocio',
    nome: 'Gestão do negócio',
    curto: 'Gestão',
    resumo:
      'Assessoria e consultoria para ler o cenário em que a empresa está, encontrar oportunidades de crescimento e projetar os próximos passos.',
    titulo: 'Decidir com base no que a empresa mostra',
    abertura: [
      'Quem dirige uma empresa decide todos os dias, quase sempre com pouco tempo. A assessoria e a consultoria da Montenegro existem para que essas decisões partam de análise, e a rotina deixe espaço para pensar no que vem depois.',
      'O trabalho começa pelo cenário em que o negócio está inserido. É essa leitura que aponta oportunidades de crescimento e aquilo que pode diferenciar a empresa no seu mercado.',
    ],
    descricaoSeo:
      'Assessoria e consultoria de negócio em Natal/RN: análise de cenário, oportunidades de crescimento e projeção dos próximos passos da sua empresa.',
  },
  {
    slug: 'terceirizacao-financeira-bpo',
    nome: 'Terceirização financeira (BPO)',
    curto: 'BPO financeiro',
    resumo:
      'A rotina financeira nas mãos de uma equipe especializada, com menos custo interno, mais qualidade no processo e segurança das informações.',
    titulo: 'A rotina financeira com quem faz isso todos os dias',
    abertura: [
      'BPO é a sigla de Business Process Outsourcing, a terceirização de processos de negócio. No BPO financeiro, a empresa confia a execução da sua rotina financeira a uma equipe externa especializada e concentra a própria energia na estratégia.',
      'Terceirizar a execução não significa abrir mão do controle. As decisões continuam com quem dirige a empresa; o que muda é quem cuida do processo e com que método.',
    ],
    descricaoSeo:
      'BPO financeiro em Natal/RN: terceirize a rotina financeira, reduza o custo interno de mão de obra e ganhe qualidade e segurança nas informações.',
  },
  {
    slug: 'educacao-e-conhecimento',
    nome: 'Educação e conhecimento',
    curto: 'Educação',
    resumo:
      'Pesquisa e treinamentos que unem teoria e prática, voltados à equipe da Montenegro e aos clientes que ela atende.',
    titulo: 'Conhecimento que circula entre equipe e clientes',
    abertura: [
      'Regras contábeis e tributárias mudam com frequência, e acompanhar essas mudanças faz parte do ofício. Na Montenegro, pesquisar e transmitir conhecimento é uma área de trabalho, com lugar próprio entre os serviços.',
      'Os treinamentos aliam teoria e prática. O objetivo é que cada pessoa volte à sua rotina mais preparada para os desafios do dia a dia.',
    ],
    descricaoSeo:
      'Pesquisa e treinamentos que aliam teoria e prática para clientes e equipe. Conheça a área de educação e conhecimento da Montenegro Contabilidade.',
  },
];
