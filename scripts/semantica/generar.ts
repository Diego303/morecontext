// Contenido conectado (fase 14), paso principal: trocea las páginas, calcula sus embeddings (con caché) y genera
// lo que usan la web y los informes. Va antes de `astro build`.
// Salidas: src/data/relacionadas.json («Páginas parecidas»), .cache/semantica/paginas.json (vector y enlaces de cada
// página, para enlaces-sugeridos.ts) e informes/similitudes.md (distribución y pares de ejemplo, para elegir umbrales).
// Si `umbralRelacionadas` es null (config.ts), no genera relacionadas.
// Uso: pnpm semantica
import fs from 'node:fs';
import path from 'node:path';
import { SEMANTICA } from './config';
import { prepararModelo } from './modelo';
import { entradaModelo, trocear, type Pagina } from './trocear';
import { aBase64, aInt8, coseno, normalizar, vectorizar } from './vectores';

const t0 = Date.now();
await prepararModelo();

// ---------- Fragmentos y vectores ----------
const paginas = (await trocear()).map((p) => ({ ...p, fragmentos: p.fragmentos.filter((f) => f.texto) }));
const fragmentos = paginas.flatMap((p) => p.fragmentos.map((f) => ({ f, entrada: entradaModelo(f, p.descripcion) })));
const { vectores, nuevos, segundos } = await vectorizar(fragmentos.map((x) => x.entrada));
console.log(`· ${paginas.length} páginas · ${fragmentos.length} fragmentos · ${nuevos} embeddings nuevos en ${segundos.toFixed(1)} s`);

// Vector de página: media de sus fragmentos (la intro cuenta doble), con norma 1
const vectorDe = new Map<string, Float32Array>();
let k = 0;
for (const p of paginas) {
  const suma = new Float32Array(SEMANTICA.dims);
  let peso = 0;
  for (const f of p.fragmentos) {
    const w = f.seccion === null ? 2 : 1;
    const v = vectores[k++];
    for (let i = 0; i < suma.length; i++) suma[i] += w * v[i];
    peso += w;
  }
  if (peso) vectorDe.set(p.url, normalizar(suma));
}
fs.mkdirSync(SEMANTICA.dirCache, { recursive: true });
fs.writeFileSync(path.join(SEMANTICA.dirCache, 'paginas.json'), JSON.stringify({
  version: SEMANTICA.version, modelo: SEMANTICA.modelo, revision: SEMANTICA.revision,
  paginas: Object.fromEntries(paginas.filter((p) => vectorDe.has(p.url)).map((p) => [p.url, {
    t: p.titulo, c: p.coleccion, enlaza: p.enlaza, v: aBase64(aInt8(vectorDe.get(p.url)!)),
  }])),
}));

// ---------- Candidatas a «Páginas parecidas» ----------
// Se descartan la propia página y las que ya están enlazadas en cualquier dirección (lo que A enlaza o tiene en
// «relacionados», y sus retroenlaces, que ya salen en «Relacionado» y «Enlazado desde») y las páginas del proyecto.
const conVector = paginas.filter((p) => vectorDe.has(p.url));
const enlazadas = new Set<string>();
for (const p of conVector) for (const u of p.enlaza) { enlazadas.add(`${p.url}|${u}`); enlazadas.add(`${u}|${p.url}`); }
type Par = { a: Pagina; b: Pagina; s: number };
const pares: Par[] = [];
const candidatasDe = new Map<string, Par[]>();
for (let i = 0; i < conVector.length; i++) for (let j = i + 1; j < conVector.length; j++) {
  const a = conVector[i], b = conVector[j];
  if (enlazadas.has(`${a.url}|${b.url}`)) continue;
  if (a.coleccion === 'paginas' || b.coleccion === 'paginas') continue;   // Empieza aquí, Manifiesto…: hablan de la web, no de un tema
  const par = { a, b, s: coseno(vectorDe.get(a.url)!, vectorDe.get(b.url)!) };
  pares.push(par);
  for (const [x, y] of [[a, b], [b, a]] as const) (candidatasDe.get(x.url) ?? candidatasDe.set(x.url, []).get(x.url)!).push({ a: x, b: y, s: par.s });
}
pares.sort((x, y) => x.s - y.s);
for (const l of candidatasDe.values()) l.sort((x, y) => y.s - x.s);
const percentil = (q: number) => pares[Math.min(pares.length - 1, Math.floor((q / 100) * pares.length))].s;

/** Hasta 5 por página, como mucho 3 de la misma colección, con similitud ≥ umbral. */
function elegir(url: string, umbral: number): Par[] {
  const porColeccion = new Map<string, number>();
  const out: Par[] = [];
  for (const c of candidatasDe.get(url) ?? []) {
    if (c.s < umbral || out.length === 5) break;
    const n = porColeccion.get(c.b.coleccion) ?? 0;
    if (n === 3) continue;
    porColeccion.set(c.b.coleccion, n + 1);
    out.push(c);
  }
  return out;
}

// ---------- Informe de similitudes (para elegir el umbral) ----------
const f3 = (x: number) => x.toFixed(3).replace('.', ',');
const PERCENTILES = [50, 75, 90, 95, 97.5, 99, 99.5, 99.9];
const posicion = (n: number) => { const v = [...candidatasDe.values()].map((l) => l[n - 1]?.s).filter((x): x is number => x !== undefined).sort((x, y) => x - y); return (q: number) => v[Math.floor((q / 100) * (v.length - 1))]; };
const md: string[] = [
  '# Similitudes entre páginas (fase 14.2)',
  '',
  `${new Date().toISOString().slice(0, 10)} · ${SEMANTICA.modelo}@${SEMANTICA.revision.slice(0, 7)} (${SEMANTICA.dtype}) · ${conVector.length} páginas · ${pares.length} pares candidatos (sin enlace entre ellas en ninguna dirección)`,
  '',
  'Similitud del coseno entre vectores de página (media de sus fragmentos, la intro cuenta doble). Con E5 todo sale alto y junto: el umbral se elige leyendo los pares, no a ojo.',
  '',
  '## Distribución de los pares candidatos',
  '',
  `| ${PERCENTILES.map((q) => `p${String(q).replace('.', ',')}`).join(' | ')} | máx. |`,
  `|${PERCENTILES.map(() => '---:').join('|')}|---:|`,
  `| ${PERCENTILES.map((q) => f3(percentil(q))).join(' | ')} | ${f3(pares.at(-1)!.s)} |`,
  '',
  '## La mejor candidata de cada página',
  '',
  'Similitud de la 1.ª, 2.ª y 5.ª candidata de cada página, en percentiles sobre las páginas.',
  '',
  '| Candidata | p10 | p25 | p50 | p75 | p90 |',
  '|---|---:|---:|---:|---:|---:|',
  ...[1, 2, 5].map((n) => { const p = posicion(n); return `| ${n}.ª | ${[10, 25, 50, 75, 90].map((q) => f3(p(q))).join(' | ')} |`; }),
  '',
  '## Qué daría cada umbral',
  '',
  'Bloque = al menos 2 resultados (con menos no se pinta). Hasta 5 por página y como mucho 3 de la misma colección.',
  '',
  '| Umbral | Páginas con bloque | Resultados de media (en las que tienen bloque) |',
  '|---:|---:|---:|',
  // Umbrales de prueba: los percentiles altos de los pares candidatos, redondeados a 3 decimales
  ...[90, 95, 97.5, 99, 99.5, 99.9].map((q) => Math.round(percentil(q) * 1000) / 1000).map((u) => {
    const listas = conVector.map((p) => elegir(p.url, u)).filter((l) => l.length >= 2);
    const media = listas.length ? listas.reduce((s, l) => s + l.length, 0) / listas.length : 0;
    return `| ${f3(u)} | ${listas.length} de ${conVector.length} (${Math.round((100 * listas.length) / conVector.length)} %) | ${media.toFixed(1).replace('.', ',')} |`;
  }),
  '',
  '## Pares de ejemplo, por percentil',
  '',
  'Cuatro pares cerca de cada percentil (páginas distintas en cada fila). Léelos y decide desde qué similitud un par merece salir como «parecida».',
  '',
];
for (const q of PERCENTILES) {
  md.push(`### p${String(q).replace('.', ',')} · ${f3(percentil(q))}`, '', '| Similitud | Página A | Página B |', '|---:|---|---|');
  const desde = Math.min(pares.length - 1, Math.floor((q / 100) * pares.length));
  const vistas = new Set<string>();
  let n = 0;
  for (let i = desde; i < pares.length && n < 4; i++) {
    const { a, b, s } = pares[i];
    if (vistas.has(a.url) || vistas.has(b.url)) continue;
    vistas.add(a.url); vistas.add(b.url); n++;
    md.push(`| ${f3(s)} | ${a.titulo} · \`${a.url}\` | ${b.titulo} · \`${b.url}\` |`);
  }
  md.push('');
}
fs.mkdirSync('informes', { recursive: true });
fs.writeFileSync('informes/similitudes.md', md.join('\n'));
console.log(`· distribución de ${pares.length} pares candidatos: ${PERCENTILES.map((q) => `p${q} ${percentil(q).toFixed(3)}`).join(' · ')}`);
console.log('· informe: informes/similitudes.md');

// ---------- «Páginas parecidas»: src/data/relacionadas.json ----------
// Solo para las páginas que muestran el bloque: lecciones (roadmap y cursos), docs, recetas, patrones, problemas,
// glosario y sistemas, salvo las que llevan sin_relacionadas: true. Las parecidas pueden ser de cualquier sección.
const CON_BLOQUE = new Set(['recetas', 'patrones', 'problemas', 'glosario', 'sistemas']);
const CON_BLOQUE_EN_ARTICULOS = new Set(['docs', 'roadmap', 'cursos']);   // solo artículos y lecciones, no sus portadas
const llevaBloque = (p: Pagina) => !p.sinParecidas
  && (CON_BLOQUE.has(p.coleccion) || (CON_BLOQUE_EN_ARTICULOS.has(p.coleccion) && p.url.split('/').length === 5));
const RELACIONADAS = 'src/data/relacionadas.json';
if (SEMANTICA.umbralRelacionadas === null) {
  fs.rmSync(RELACIONADAS, { force: true });
  console.log('! umbralRelacionadas es null (config.ts): no se generan «Páginas parecidas» hasta elegirlo con el informe.');
} else {
  // Reparto global y determinista: primero los pares más parecidos de todo el sitio. Cada página da como mucho 5
  // (3 de la misma colección) y sale como mucho maxApariciones veces en total: así las páginas muy generales
  // («Despliegue», «Agente de código») no acaban en todos los bloques y cada una conserva sus vecinas más fuertes.
  const umbral = SEMANTICA.umbralRelacionadas;
  const dirigidos = conVector.filter(llevaBloque).flatMap((p) => (candidatasDe.get(p.url) ?? []).filter((c) => c.s >= umbral))
    .sort((x, y) => y.s - x.s || x.a.url.localeCompare(y.a.url) || x.b.url.localeCompare(y.b.url));
  const listas = new Map<string, Par[]>();
  const apariciones = new Map<string, number>();
  for (const c of dirigidos) {
    const lista = listas.get(c.a.url) ?? [];
    if (lista.length === 5 || (apariciones.get(c.b.url) ?? 0) >= SEMANTICA.maxApariciones) continue;
    if (lista.filter((x) => x.b.coleccion === c.b.coleccion).length === 3) continue;
    lista.push(c);
    listas.set(c.a.url, lista);
    apariciones.set(c.b.url, (apariciones.get(c.b.url) ?? 0) + 1);
  }
  const salida: Record<string, { u: string; t: string; c: string }[]> = {};
  for (const p of conVector) {
    const lista = listas.get(p.url) ?? [];
    if (lista.length >= 2) salida[p.url] = lista.map(({ b }) => ({ u: b.url, t: b.titulo, c: b.coleccion === 'paginas' ? '' : b.coleccion }));
  }
  fs.mkdirSync(path.dirname(RELACIONADAS), { recursive: true });
  fs.writeFileSync(RELACIONADAS, JSON.stringify(salida));
  const candidatas = conVector.filter(llevaBloque).length;
  console.log(`· páginas parecidas (umbral ${SEMANTICA.umbralRelacionadas}): ${Object.keys(salida).length} de ${candidatas} páginas con bloque → ${RELACIONADAS}`);
}
console.log(`✓ semantica en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
