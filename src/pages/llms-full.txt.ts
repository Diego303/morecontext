// llms-full.txt: todas las páginas en Markdown, en el orden de llms.txt, separadas por «---». Imprime su tamaño en el
// build y avisa si pasa de 15 MB (entonces habría que partirlo por secciones).
import path from 'node:path';
import type { APIRoute } from 'astro';
import { urlDe } from '../lib/contenido';
import { seccionesLlms } from '../lib/llms';
import { markdownPlano } from '../lib/markdown-plano';

const LIMITE = 15 * 1024 * 1024;

export const GET: APIRoute = async () => {
  const partes: string[] = [];
  for (const s of await seccionesLlms()) for (const e of s.entradas) {
    partes.push(await markdownPlano({
      titulo: e.data.titulo, descripcion: e.data.descripcion, url: urlDe(e),
      fecha: (e.data as { actualizado?: Date }).actualizado ?? e.data.creado, cuerpo: e.body ?? '',
      archivo: e.filePath ? path.resolve(e.filePath) : undefined,
    }));
  }
  const texto = partes.join('\n---\n\n');
  const bytes = Buffer.byteLength(texto);
  console.log(`  llms-full.txt: ${partes.length} páginas · ${(bytes / 1024 / 1024).toFixed(1)} MB`);
  if (bytes > LIMITE) console.warn(`  ⚠ llms-full.txt pasa de 15 MB: conviene partirlo por secciones (/llms/<seccion>.txt)`);
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
