// Cada página publicada en Markdown para agentes (fase 14.4): /recetas/x/ → /recetas/x.md; la portada, /index.md
// (el mismo índice que llms.txt).
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import type { CollectionEntry, CollectionKey } from 'astro:content';
import { mdDe, publicados, urlDe } from '../lib/contenido';
import { COLECCIONES } from '../lib/etiquetas';
import { markdownPlano } from '../lib/markdown-plano';
import { textoLlms } from '../lib/llms';

type Entrada = CollectionEntry<CollectionKey>;

export const getStaticPaths = (async () => {
  const rutas: { params: { ruta: string }; props: { e: Entrada | null } }[] = [{ params: { ruta: 'index' }, props: { e: null } }];
  for (const col of COLECCIONES) for (const e of await publicados(col)) rutas.push({ params: { ruta: mdDe(urlDe(e)).slice(1, -3) }, props: { e } });
  return rutas;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const e = (props as { e: Entrada | null }).e;
  const cuerpo = e
    ? await markdownPlano({
      titulo: e.data.titulo, descripcion: e.data.descripcion, url: urlDe(e),
      fecha: (e.data as { actualizado?: Date }).actualizado ?? e.data.creado, cuerpo: e.body ?? '',
      archivo: e.filePath ? path.resolve(e.filePath) : undefined,
    })
    : await textoLlms();
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
