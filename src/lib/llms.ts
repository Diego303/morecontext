// Páginas de llms.txt y llms-full.txt (fase 14.4), en el orden de la navegación (PARTES de src/config/sitio.ts).
// Radar, blog y boletín van en «Optional», como pide llmstxt.org para lo prescindible.
import { getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import { PARTES, SITIO } from '../config/sitio';
import { COLECCIONES } from './etiquetas';
import { mdDe, porFechaDesc, porOrden, porTitulo, publicados, urlDe } from './contenido';
import { SITIO_URL } from './markdown.mjs';
import { temarioCursos, temarioDocs, temarioRoadmap } from './navegacion';

type Entrada = CollectionEntry<CollectionKey>;
export type SeccionLlms = { titulo: string; opcional: boolean; entradas: Entrada[] };

const portadilla = async (id: string) => { const e = await getEntry('secciones', id); return e && e.data.estado !== 'borrador' ? [e as Entrada] : []; };
const pagina = async (id: string) => { const e = await getEntry('paginas', id); return e && e.data.estado !== 'borrador' ? [e as Entrada] : []; };

/** Entradas de cada enlace de PARTES, en el orden de lectura de su sección. */
const POR_ENLACE: Record<string, () => Promise<Entrada[]>> = {
  '/empieza-aqui/': () => pagina('empieza-aqui'),
  '/roadmap/': async () => [...await portadilla('roadmap'), ...(await temarioRoadmap()).flatMap((t) => [t.nivel, ...t.lecciones])],
  '/cursos/': async () => [...await portadilla('cursos'), ...(await temarioCursos()).flatMap((t) => [t.curso, ...t.lecciones])],
  '/docs/': async () => [...await portadilla('docs'), ...(await temarioDocs()).flatMap((t) => [t.grupo, ...t.docs])],
  '/modelos/': async () => [...await portadilla('modelos'), ...(await publicados('modelos')).sort(porOrden)],
  '/glosario/': async () => [...await portadilla('glosario'), ...(await publicados('glosario')).sort(porTitulo)],
  '/biblioteca/': async () => [...await portadilla('biblioteca'), ...(await publicados('biblioteca')).sort((a, b) => a.data.anio - b.data.anio || porTitulo(a, b))],
  '/problemas/': async () => [...await portadilla('problemas'), ...(await publicados('problemas')).sort(porTitulo)],
  '/sistemas/': async () => [...await portadilla('sistemas'), ...(await publicados('sistemas')).sort(porOrden)],
  '/patrones/': async () => [...await portadilla('patrones'), ...(await publicados('patrones')).sort(porOrden)],
  '/recetas/': async () => [...await portadilla('recetas'), ...(await publicados('recetas')).sort(porTitulo)],
  '/plantillas/': async () => [...await portadilla('plantillas'), ...(await publicados('plantillas')).sort(porTitulo)],
  '/herramientas/': async () => [...await portadilla('herramientas'), ...(await publicados('herramientas')).sort(porTitulo)],
  '/disciplinas/': async () => [...await portadilla('disciplinas'), ...(await publicados('disciplinas')).sort(porOrden),
    ...await portadilla('harness'), ...(await publicados('harness')).sort(porOrden),
    ...await portadilla('rag'), ...(await publicados('rag')).sort(porOrden)],
  '/radar/': async () => [...await portadilla('radar'), ...(await publicados('radar')).sort(porFechaDesc)],
  '/blog/': async () => [...await portadilla('blog'), ...(await publicados('blog')).sort(porFechaDesc)],
  '/boletin/': async () => [...await portadilla('boletin'), ...(await publicados('boletin')).sort((a, b) => b.data.numero - a.data.numero)],
};
const OPCIONALES = new Set(['/radar/', '/blog/', '/boletin/']);

let cache: SeccionLlms[] | null = null;

/** Secciones de llms.txt. Falla si un enlace de PARTES no tiene orden aquí; lo que no está en la navegación
 *  (manifiesto, licencia…) va en «Sobre MoreContext», y cualquier otra página publicada, al final, sin perderse. */
export async function seccionesLlms(): Promise<SeccionLlms[]> {
  if (cache) return cache;
  const secciones: SeccionLlms[] = [];
  const opcionales: Entrada[] = [];
  for (const parte of PARTES) for (const enlace of parte.enlaces) {
    const obtener = POR_ENLACE[enlace.href];
    if (!obtener) throw new Error(`llms.txt: el enlace ${enlace.href} de PARTES no tiene orden en src/lib/llms.ts`);
    const entradas = await obtener();
    if (OPCIONALES.has(enlace.href)) opcionales.push(...entradas);
    else if (entradas.length) secciones.push({ titulo: enlace.texto, opcional: false, entradas });
  }
  const vistas = new Set([...secciones.flatMap((s) => s.entradas), ...opcionales].map(urlDe));
  const resto: Entrada[] = [];
  for (const col of COLECCIONES) for (const e of await publicados(col)) if (!vistas.has(urlDe(e))) { resto.push(e); vistas.add(urlDe(e)); }
  if (resto.length) secciones.push({ titulo: 'Sobre MoreContext', opcional: false, entradas: resto });
  if (opcionales.length) secciones.push({ titulo: 'Optional', opcional: true, entradas: opcionales });
  cache = secciones;
  return secciones;
}

/** Texto de llms.txt (y de /index.md): título, resumen y, por sección, cada página con su .md y su descripción. */
export async function textoLlms(): Promise<string> {
  const lineas = [
    `# ${SITIO.nombre}`,
    '',
    `> ${SITIO.descripcion} Contenido CC BY-SA 4.0, código MIT.`,
    '',
    `Cada enlace apunta a la versión Markdown de la página. Todo el contenido en un archivo: ${SITIO_URL}/llms-full.txt`,
  ];
  for (const s of await seccionesLlms()) {
    lineas.push('', `## ${s.titulo}`, '');
    for (const e of s.entradas) lineas.push(`- [${e.data.titulo}](${SITIO_URL}${mdDe(urlDe(e))}): ${e.data.descripcion}`);
  }
  return lineas.join('\n') + '\n';
}
