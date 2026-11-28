// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { SITIO_URL as SITIO, remarkPlugins, rehypePlugins } from './src/lib/markdown.mjs';

const temaShiki = JSON.parse(readFileSync(new URL('./src/styles/shiki-morecontext.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: SITIO,
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [sitemap()],
  // Mermaid se carga solo en páginas con diagramas: sus trozos grandes no afectan al resto.
  vite: { build: { chunkSizeWarningLimit: 2000 } },
  markdown: {
    processor: unified({
      remarkPlugins,   // src/lib/markdown.mjs: los mismos que usa el troceado de la fase 14
      rehypePlugins,
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
    shikiConfig: { theme: temaShiki, wrap: false },
  },
});
