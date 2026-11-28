// Markdown limpio para agentes (fase 14.4). Parte del mismo árbol mdast que la web: remark-parse + gfm + el plugin de
// wikilinks de la web (src/plugins/remark-wikilinks.mjs, mismo resolutor), y lo devuelve como Markdown estándar:
//   [[ruta|texto]] → [texto](https://morecontextai.com/ruta/)     > [!consejo] Título → > **Consejo · Título**
//   pestañas tab="Python" → **Python** y su bloque                Mermaid → se deja como bloque ```mermaid
//   comentarios HTML y campos internos (estado, consultas…) → fuera
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { visit, SKIP } from 'unist-util-visit';
import remarkWikilinks from '../plugins/remark-wikilinks.mjs';
import { ETIQUETAS, TIPOS } from '../plugins/remark-callouts.mjs';
import { SITIO_URL } from './markdown.mjs';

type Nodo = { type: string; value?: string; url?: string; alt?: string; lang?: string | null; meta?: string | null; children?: Nodo[] };
const absoluta = (url: string) => (url.startsWith('/') ? `${SITIO_URL}${url}` : url);
const atributo = (meta: string | null | undefined, nombre: string) => meta?.match(new RegExp(`${nombre}="([^"]*)"`))?.[1];

function limpiar() {
  return (arbol: Nodo) => {
    // Comentarios HTML fuera
    visit(arbol as never, 'html', (n: Nodo, i?: number, padre?: Nodo) => {
      if (padre && i !== undefined && /^\s*<!--[\s\S]*-->\s*$/.test(n.value ?? '')) { padre.children!.splice(i, 1); return [SKIP, i]; }
    });
    // Enlaces internos (también los wikilinks ya resueltos) con dominio; imágenes locales: no hay ruta pública fija
    // (Astro las publica con hash), así que quedan como texto para no enlazar a algo que no existe.
    visit(arbol as never, 'link', (n: Nodo) => { n.url = absoluta(n.url ?? ''); });
    visit(arbol as never, 'image', (n: Nodo, i?: number, padre?: Nodo) => {
      if (/^[a-z]+:/i.test(n.url ?? '') || !padre || i === undefined) return;
      padre.children!.splice(i, 1, { type: 'emphasis', children: [{ type: 'text', value: `[imagen: ${n.alt || 'sin descripción'}]` }] });
    });
    // Avisos: > [!tipo] Título → > **Tipo · Título**
    visit(arbol as never, 'blockquote', (n: Nodo) => {
      const p = n.children?.[0];
      const t = p?.type === 'paragraph' ? p.children?.[0] : undefined;
      if (!p || !t || t.type !== 'text') return;
      const m = (t.value ?? '').match(/^\[!([\p{L}-]+)\]([+-]?)[ \t]*([^\n]*)\n?/u);
      if (!m) return;
      const tipo = (TIPOS as Record<string, string>)[m[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')] ?? 'info';
      const etiqueta = (ETIQUETAS as Record<string, string>)[tipo];
      t.value = (t.value ?? '').slice(m[0].length);
      const cabeza = { type: 'strong', children: [{ type: 'text', value: m[3].trim() ? `${etiqueta} · ${m[3].trim()}` : etiqueta }] };
      p.children!.unshift(cabeza, ...(t.value || p.children!.length > 1 ? [{ type: 'break' }] : []));
      if (!t.value) p.children!.splice(p.children!.indexOf(t), 1);
    });
    // Bloques de código: la pestaña (y el archivo) pasan a una línea en negrita delante; el bloque queda limpio
    visit(arbol as never, 'code', (n: Nodo, i?: number, padre?: Nodo) => {
      const pestana = atributo(n.meta, 'tab');
      const archivo = atributo(n.meta, 'title');
      n.meta = null;
      if (n.lang === 'mermaid' || (!pestana && !archivo) || !padre || i === undefined) return;
      const partes: Nodo[] = [];
      if (pestana) partes.push({ type: 'strong', children: [{ type: 'text', value: pestana }] });
      if (archivo) partes.push(...(pestana ? [{ type: 'text', value: ' · ' }] : []), { type: 'inlineCode', value: archivo });
      padre.children!.splice(i, 0, { type: 'paragraph', children: partes });
      return [SKIP, i + 2];
    });
  };
}

const procesador = unified().use(remarkParse).use(remarkGfm).use(remarkWikilinks).use(limpiar)
  .use(remarkStringify, { bullet: '-', fences: true, rule: '-', emphasis: '_' });

export type DatosPagina = { titulo: string; descripcion: string; url: string; fecha: Date; cuerpo: string; archivo?: string };

/** Una página entera en Markdown: cabecera (título, descripción, fuente, licencia y fecha) y cuerpo limpio. */
export async function markdownPlano(p: DatosPagina): Promise<string> {
  const cuerpo = String(await procesador.process({ value: p.cuerpo, path: p.archivo }));
  return [
    `# ${p.titulo}`,
    '',
    `> ${p.descripcion}`,
    '',
    `Fuente: ${SITIO_URL}${p.url} · Licencia: CC BY-SA 4.0 · Actualizado: ${p.fecha.toISOString().slice(0, 10)}`,
    '',
    cuerpo.trim(),
    '',
  ].join('\n');
}
