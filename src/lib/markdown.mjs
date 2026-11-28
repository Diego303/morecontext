// Plugins de Markdown de la web en un solo sitio. Los usan astro.config.mjs y el troceado de la fase 14
// (scripts/semantica/trocear.ts), para que los dos procesen cada nota igual (mismos wikilinks, mismas anclas).
import remarkWikilinks from '../plugins/remark-wikilinks.mjs';
import remarkCallouts from '../plugins/remark-callouts.mjs';
import remarkBloquesCodigo from '../plugins/remark-bloques-codigo.mjs';
import rehypeEnlacesExternos from '../plugins/rehype-enlaces-externos.mjs';

export const SITIO_URL = 'https://morecontextai.com';
/** @type {import('@astrojs/markdown-remark').RemarkPlugins} */
export const remarkPlugins = [remarkWikilinks, remarkCallouts, remarkBloquesCodigo];
/** @type {import('@astrojs/markdown-remark').RehypePlugins} */
export const rehypePlugins = [[rehypeEnlacesExternos, { sitio: SITIO_URL }]];
