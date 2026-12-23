// Orden de la paleta de búsqueda sobre los resultados de Pagefind. Lo usan la paleta (src/scripts/buscador.ts) y el
// eval de la búsqueda (scripts/busqueda/eval.ts), que así mide lo que ve el lector y no solo el orden bruto.
export type ResultadoPagefind = { url: string; meta: { title?: string }; filters: { seccion?: string[] } };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[_-]+/g, ' ').trim();

// «qué es X», «qué son los X», «qué significa X», «definición de X»: quien lo escribe busca el término X.
const PREGUNTA = /^(?:(?:que|cual) (?:es|son|significa)|definicion de|significado de) +(?:(?:un|una|unos|unas|el|la|los|las|lo) +)?/;
const termino = (q: string) => norm(q.replace(/[¿?¡!]/g, '')).replace(PREGUNTA, '');

/**
 * Las definiciones del glosario primero (y antes que nada el término que coincide con la búsqueda); el resto, en el
 * orden de Pagefind (sort estable). Peso: término exacto (entre los 30 primeros; «qué es X» cuenta como X) = 2 · otro
 * término del glosario que Pagefind ya ponía entre los 12 primeros = 1 · resto = 0. Devuelve como mucho `max` resultados.
 */
export function ordenarParaPaleta<T extends ResultadoPagefind>(datos: T[], q: string, max = 12): T[] {
  const buscado = termino(q);
  const peso = (d: T, i: number) => d.filters.seccion?.[0] !== 'Glosario' ? 0 : norm(d.meta.title ?? '') === buscado ? 2 : i < 12 ? 1 : 0;
  return datos.map((d, i) => ({ d, p: peso(d, i), i })).sort((a, b) => b.p - a.p || a.i - b.i).map((x) => x.d).slice(0, max);
}
