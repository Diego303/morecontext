// Troceado (fase 14): cada página publicada → fragmentos por sección ##.
// Cada nota pasa por el procesador de Markdown de la propia web: los mismos plugins (src/lib/markdown.mjs), gfm,
// smartypants y el rehypeHeadingIds de Astro (createMarkdownProcessor). Las anclas son los `id` que ya trae cada <h2>
// del resultado, así que coinciden con dist/ por construcción (lo comprueba verificar.ts).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { createMarkdownProcessor, markdownConfigDefaults } from '@astrojs/markdown-remark';
import { fromHtml } from 'hast-util-from-html';
import { obtenerIndice, RAIZ_CONTENIDO } from '../../src/lib/indice-contenido.mjs';
import { enlacesSalientes } from '../../src/lib/enlaces.mjs';
import { remarkPlugins, rehypePlugins } from '../../src/lib/markdown.mjs';
import { SEMANTICA } from './config';

export type Fragmento = {
  id: string;              // url de la página, con #ancla si es una sección y ~n si se partió por longitud
  url: string;             // url pública del fragmento (página o página#ancla)
  pagina: string;          // url de la página
  titulo: string;          // título de la página
  seccion: string | null;  // título de la sección (null en la intro)
  coleccion: string;       // primer tramo de la url («recetas», «glosario»…; «paginas» para /manifiesto/ y compañía)
  texto: string;           // texto plano, sin prefijo
  enlaza: string[];        // urls de los wikilinks del fragmento
};
export type Pagina = {
  url: string;
  titulo: string;
  descripcion: string;
  coleccion: string;
  enlaza: string[];        // urls a las que apunta la nota: wikilinks del cuerpo y «relacionados» (src/lib/enlaces.mjs)
  sinParecidas: boolean;   // frontmatter sin_relacionadas: true
  tags: string[];
  fragmentos: Fragmento[];
};

/** Texto que ve el modelo: «passage: título — sección», la descripción solo en la intro, y el texto. */
export const entradaModelo = (f: Fragmento, descripcion: string) =>
  `${SEMANTICA.prefijoPasaje}${f.titulo}${f.seccion ? ` — ${f.seccion}` : ''}\n${f.seccion ? '' : `${descripcion}\n`}${f.texto}`;

const CODIGO_CORTO = new Set(['text', 'bash', 'console', 'sh', 'shell']);   // suelen ser mensajes de error
const BLOQUE = new Set(['p', 'li', 'ul', 'ol', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'aside', 'pre', 'div', 'table', 'tr', 'dl', 'dt', 'dd', 'figure', 'figcaption', 'details', 'summary']);
// Nodo hast mínimo (el árbol sale de hast-util-from-html; sus tipos no son dependencia directa del proyecto)
type Nodo = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: Nodo[] };
const clases = (e: Nodo) => ([] as string[]).concat((e.properties?.className as string[] | string | undefined) ?? []);
const crudo = (n: Nodo): string => (n.type === 'text' ? n.value ?? '' : (n.children ?? []).map(crudo).join(''));

/** Texto plano de un nodo: sin bloques de código (salvo text/bash/console de menos de 3 líneas), sin Mermaid ni pestañas. */
function texto(n: Nodo): string {
  if (n.type === 'text') return n.value ?? '';
  if (n.type !== 'element') return '';
  const c = clases(n);
  if (c.includes('code--tabs') || c.includes('mermaid')) return '';
  if (c.includes('code')) {
    const panel = (n.children ?? []).find((x) => x.type === 'element');
    const lenguaje = String(panel?.properties?.dataLang ?? '');
    const contenido = panel ? crudo(panel).trim() : '';
    return CODIGO_CORTO.has(lenguaje) && contenido.split('\n').length < 3 ? `\n${contenido}\n` : '';
  }
  if (n.tagName === 'pre' || n.tagName === 'script' || n.tagName === 'style') return '';
  const dentro = (n.children ?? []).map(texto).join('');
  return BLOQUE.has(n.tagName ?? '') ? `\n${dentro}\n` : dentro;
}

/** Urls internas de los wikilinks de un nodo. */
function wikilinks(n: Nodo, out: Set<string>) {
  if (n.type !== 'element') return;
  const href = n.properties?.href;
  if (n.tagName === 'a' && typeof href === 'string' && clases(n).includes('wikilink') && href.startsWith('/')) {
    out.add(href.split('#')[0]);
  }
  for (const h of n.children ?? []) wikilinks(h, out);
}

/** Parte un texto en trozos de como mucho `max` caracteres, por párrafos (y por frases si un párrafo no cabe). */
/** Corta por espacios (o a lo bruto, si no hay) un texto sin puntuación más largo que max. */
function cortar(f: string, max: number): string[] {
  const out: string[] = [];
  let resto = f.trim();
  while (resto.length > max) {
    let i = resto.lastIndexOf(' ', max);
    if (i <= 0) i = max;
    out.push(resto.slice(0, i).trim());
    resto = resto.slice(i).trim();
  }
  return resto ? [...out, resto] : out;
}
const sinEspacios = (s: string) => s.replace(/\s+/g, '');

function partir(t: string, max: number): string[] {
  const parrafos = t.split(/\n{2,}/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .flatMap((p) => (p.length <= max ? [p]
      : (p.match(/[^.!?]*[.!?]+|[^.!?]+$/g) ?? [p]).map((x) => x.trim()).filter(Boolean).flatMap((x) => (x.length <= max ? [x] : cortar(x, max)))));
  if (sinEspacios(parrafos.join('')) !== sinEspacios(t)) throw new Error('trocear: partir() ha perdido texto');
  const trozos: string[] = [];
  let actual = '';
  for (const p of parrafos) {
    if (actual && actual.length + 1 + p.length > max) { trozos.push(actual); actual = ''; }
    actual = actual ? `${actual} ${p}` : p;
  }
  if (actual) trozos.push(actual);
  return trozos;
}

const limpiar = (t: string) => t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();

let procesador: Awaited<ReturnType<typeof createMarkdownProcessor>> | null = null;

/** Las páginas publicadas que entran en la fase 14: sin borradores, sin lo excluido y sin las portadillas de sección. */
export async function trocear(): Promise<Pagina[]> {
  // Sin resaltado de sintaxis: no cambia ni los títulos ni las anclas, y el troceado quita el código.
  procesador ??= await createMarkdownProcessor({ ...markdownConfigDefaults, remarkPlugins, rehypePlugins, syntaxHighlight: false } as never);
  const paginas: Pagina[] = [];
  for (const e of obtenerIndice().entradas) {
    if (e.estado === 'borrador') continue;
    if (SEMANTICA.excluir.some((x) => e.rel.startsWith(x) || e.rel.includes(`/${x}`))) continue;
    if (/^[^/]+\/index$/.test(e.rel)) continue;   // portadilla de sección: lista las páginas de la sección
    const abs = path.join(RAIZ_CONTENIDO, `${e.rel}.md`);
    const crudo = fs.readFileSync(abs, 'utf8');
    const m = crudo.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    const fm = (m ? parseYaml(m[1]) : {}) ?? {};
    const cuerpo = m ? crudo.slice(m[0].length) : crudo;
    const { code } = await procesador.render(cuerpo, { fileURL: pathToFileURL(abs), frontmatter: fm });
    const arbol = fromHtml(code, { fragment: true }) as unknown as Nodo;

    const coleccion = e.rel.split('/')[0];
    const secciones: { ancla: string | null; titulo: string | null; nodos: Nodo[] }[] = [{ ancla: null, titulo: null, nodos: [] }];
    for (const n of arbol.children ?? []) {
      if (n.type === 'element' && n.tagName === 'h2') {
        const ancla = String(n.properties?.id ?? '');
        if (!ancla) throw new Error(`${e.rel}: un <h2> sin id («${texto(n).trim()}»)`);
        secciones.push({ ancla, titulo: limpiar(texto(n)), nodos: [] });
      } else secciones.at(-1)!.nodos.push(n);
    }
    const fragmentos: Fragmento[] = [];
    for (const s of secciones) {
      const t = limpiar(s.nodos.map(texto).join(''));
      if (!t && s.ancla === null) continue;   // sin intro
      const enlaza = new Set<string>();
      for (const n of s.nodos) wikilinks(n, enlaza);
      const url = s.ancla ? `${e.url}#${s.ancla}` : e.url;
      const trozos = partir(t, SEMANTICA.maxCaracteres);
      (trozos.length ? trozos : ['']).forEach((tx, i) => fragmentos.push({
        id: trozos.length > 1 ? `${url}~${i + 1}` : url, url, pagina: e.url, titulo: e.titulo, seccion: s.titulo,
        coleccion, texto: tx, enlaza: [...enlaza],
      }));
    }
    const relacionados = ([] as string[]).concat(fm.relacionados ?? []).map(String);
    paginas.push({
      url: e.url, titulo: e.titulo, descripcion: String(fm.descripcion ?? ''), coleccion,
      enlaza: enlacesSalientes(cuerpo, relacionados).map((r: { url: string }) => r.url).filter((u: string) => u !== e.url),
      sinParecidas: fm.sin_relacionadas === true,
      tags: ([] as unknown[]).concat(fm.tags ?? []).map(String),
      fragmentos,
    });
  }
  return paginas;
}
