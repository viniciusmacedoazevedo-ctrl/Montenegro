# Montenegro Contabilidade

Site institucional em Astro, Tailwind CSS, GSAP e MapLibre. Gera páginas estáticas.

## Executar

Requer Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev      # desenvolvimento, em http://localhost:4321
npm run build    # verifica os tipos e gera a pasta dist/
npm run preview  # abre a versão gerada
```

## Onde editar

| O quê | Arquivo |
|---|---|
| Telefone, endereço, WhatsApp, redes, e-mail, blog, indicadores | `src/data/site.ts` |
| Nome, resumo e abertura dos serviços | `src/data/servicos.ts` |
| Restante do texto de cada página | `src/pages/` |
| Cores, fontes e tamanhos | `src/styles/global.css` |
| Logo e fotografias | `src/assets/` |
| Percurso do mapa | `src/scripts/mapa.ts` |

## Dados pendentes

Em `src/data/site.ts`, os campos com `null` aguardam confirmação: `whatsapp`, `instagram`,
`facebook`, `email` e `blog`. No site publicado eles não aparecem; em `npm run dev`
surgem como espaços reservados. Preencha o valor e o item passa a aparecer nos lugares previstos.

A logo atual é um PNG de 402 px. Ao receber o vetor, substitua `src/assets/logo-montenegro.png`
(e as importações em `Cabecalho.astro` e `Rodape.astro`, se o formato mudar).

## Formulário

O formulário envia JSON (`nome`, `email`, `telefone`, `mensagem`, `consentimento`) por POST para o
endereço definido em `PUBLIC_FORM_ENDPOINT`. Copie `.env.example` para `.env` ou defina a variável
na hospedagem e gere o site de novo. Sem ela, o visitante é avisado de que a mensagem **não** foi
enviada e recebe o telefone. Essa variável é pública: não coloque chaves privadas nela.

## Publicar

Comando de build: `npm run build`. Pasta publicada: `dist`.

- **Vercel:** importe o repositório; `vercel.json` já traz cabeçalhos de segurança e redirecionamento.
- **Outra hospedagem:** envie o conteúdo de `dist/` e replique os cabeçalhos de `vercel.json`.
- **Domínio:** defina `SITE_URL` se for diferente de `https://www.montenegrocontabilidade.com.br`.

Se o site substituir o atual no mesmo domínio, planeje antes a preservação dos artigos do blog e da
página `/vagas`, que hoje existem no WordPress. `/quem-somos` já redireciona para `/a-montenegro`.

## Mapa

Mapa base: OpenFreeMap, com dados do OpenStreetMap (atribuição exibida no mapa). Os contornos em
`public/geo/percurso.json` também vêm do OpenStreetMap (licença ODbL). O marcador usa o lote
"ITC Natal", nº 1946, CEP 59056-180 (way 485181651).
