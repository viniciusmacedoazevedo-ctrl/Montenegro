import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

export default defineConfig({
  site: env.SITE_URL || 'https://www.montenegrocontabilidade.com.br',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  // Endereço antigo que já está indexado nos buscadores.
  redirects: { '/quem-somos': '/a-montenegro' },
  // Nenhum script embutido no HTML: permite uma política de segurança (CSP) restrita.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
