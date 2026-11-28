// Enlaces salientes de una nota: sus [[wikilinks]] (fuera de los bloques de código) y su lista «relacionados».
// Una sola regla para los retroenlaces de la web (src/lib/retroenlaces.ts) y para la fase 14 (scripts/semantica/).
import { resolverWikilink, destinoDeWikilink } from './indice-contenido.mjs';

const RE = /(?<!!)\[\[([^\]|#\\]+)(?:#[^\]|\\]+)?\\?(?:\|[^\]]+)?\]\]/g; // admite \| en tablas

/** Entradas del índice a las que apunta una nota, sin repetir (url, titulo, estado…). */
export function enlacesSalientes(cuerpo = '', relacionados = []) {
  const destinos = new Set();
  for (const m of cuerpo.replace(/```[\s\S]*?```/g, '').matchAll(RE)) destinos.add(m[1].trim());
  for (const v of relacionados) destinos.add(destinoDeWikilink(v));
  const porUrl = new Map();
  for (const d of destinos) {
    const r = resolverWikilink(d);
    if (r) porUrl.set(r.url, r);
  }
  return [...porUrl.values()];
}
