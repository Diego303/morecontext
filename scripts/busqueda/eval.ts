// Eval de la búsqueda (fase 14.1): mide Pagefind con el juego de tests/busqueda/consultas.yaml.
// Con la preview levantada, abre una página con Playwright y llama a pagefind.search directamente, sin la interfaz.
// Columnas:
//   pagefind     orden bruto de Pagefind
//   paleta       lo que ve el lector en Ctrl+K (src/lib/orden-busqueda.ts: el glosario primero)
//   significado  (informativa, 14.7) la consulta con «query: » contra los vectores de página de .cache/semantica/
//   hibrida      (informativa, 14.7) RRF por página de pagefind y significado, k = 60, pesos según la consulta
// Las dos informativas dicen qué pasaría con búsqueda semántica en la web; no se comparan con la línea base.
// Métricas, en total y por tipo: recall@5 (alguna esperada entre las 5 primeras) y MRR (1/posición de la primera
// esperada entre las 10 primeras; 0 si no sale).
// Uso: pnpm build && pnpm preview   →   pnpm eval:busqueda [--base http://localhost:4321] [--guardar-linea-base]
// Sin --guardar-linea-base, falla si el recall@5 de algún tipo baja más de 0,05 frente a tests/busqueda/linea-base.json.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { parse } from 'yaml';
import { ordenarParaPaleta } from '../../src/lib/orden-busqueda';
import { SEMANTICA } from '../semantica/config';
import { prepararModelo } from '../semantica/modelo';
import { coseno, deBase64, vectorizar } from '../semantica/vectores';

type Tipo = 'exacta' | 'sintoma' | 'sintoma-natural' | 'concepto';
type Consulta = { consulta: string; esperadas: string[]; tipo: Tipo };
type Resultado = { url: string; meta: { title?: string }; filters: { seccion?: string[] } };
type Columna = 'pagefind' | 'paleta' | 'significado' | 'hibrida';
type Metricas = Record<string, { n: number; recall5: number; mrr: number }>;
type LineaBase = { fecha: string; consultas: number; metricas: Record<Columna, Metricas>; posiciones: Record<string, Record<Columna, number | null>> };

const COLUMNAS: Columna[] = ['pagefind', 'paleta', 'significado', 'hibrida'];
const CON_UMBRAL: Columna[] = ['pagefind', 'paleta'];   // las que pueden romper el CI
const TIPOS: Tipo[] = ['exacta', 'sintoma', 'sintoma-natural', 'concepto'];
const TOLERANCIA = 0.05;
const RAIZ = process.cwd();
const ARCHIVO_CONSULTAS = path.join(RAIZ, 'tests/busqueda/consultas.yaml');
const ARCHIVO_LINEA_BASE = path.join(RAIZ, 'tests/busqueda/linea-base.json');
const ARCHIVO_INFORME = path.join(RAIZ, 'informes/eval-busqueda.md');

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const BASE = (arg('--base') ?? 'http://localhost:4321').replace(/\/$/, '');
const GUARDAR = process.argv.includes('--guardar-linea-base');

/** Sin dominio, decodificada, sin #ancla ni ?consulta y con barra final. */
function normalizarUrl(u: string): string {
  let p = u.replace(/^https?:\/\/[^/]+/, '');
  p = decodeURIComponent(p).split('#')[0].split('?')[0];
  return p.endsWith('/') ? p : `${p}/`;
}

// ---------- Juego de consultas ----------
const consultas = parse(fs.readFileSync(ARCHIVO_CONSULTAS, 'utf8')) as Consulta[];
const errores: string[] = [];
for (const c of consultas) {
  if (!TIPOS.includes(c.tipo)) errores.push(`«${c.consulta}»: tipo desconocido «${c.tipo}»`);
  for (const u of c.esperadas) {
    if (!fs.existsSync(path.join(RAIZ, 'dist', normalizarUrl(u), 'index.html'))) errores.push(`«${c.consulta}»: ${u} no existe en dist/`);
  }
}
if (new Set(consultas.map((c) => c.consulta)).size !== consultas.length) errores.push('hay consultas repetidas');
if (errores.length) { errores.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }

// ---------- Preview ----------
async function esperarPreview() {
  const fin = Date.now() + 60_000;
  while (Date.now() < fin) {
    try { if ((await fetch(`${BASE}/pagefind/pagefind.js`)).ok) return; } catch { /* aún no responde */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.error(`✗ No responde ${BASE}/pagefind/pagefind.js. Levanta antes la preview: pnpm build && pnpm preview`);
  process.exit(1);
}
await esperarPreview();

// ---------- Búsquedas (Pagefind directo, sin la interfaz) ----------
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.goto(`${BASE}/404/`);   // cualquier página del sitio: solo hace falta el origen
const crudos = await pagina.evaluate(async (qs: string[]) => {
  const ruta = '/pagefind/pagefind.js';
  const pf = await import(/* @vite-ignore */ ruta);
  const out: Record<string, { url: string; titulo: string; seccion: string }[]> = {};
  for (const q of qs) {
    const r = await pf.search(q);
    const datos = await Promise.all(r.results.slice(0, 30).map((x: { data: () => Promise<{ url: string; meta?: { title?: string }; filters?: { seccion?: string[] } }> }) => x.data()));
    out[q] = datos.map((d) => ({ url: d.url, titulo: d.meta?.title ?? '', seccion: d.filters?.seccion?.[0] ?? '' }));
  }
  return out;
}, consultas.map((c) => c.consulta));
await navegador.close();

// ---------- Métricas ----------
// ---------- Significado (en Node, con el modelo del build) ----------
await prepararModelo();
const { paginas: vectoresPagina } = JSON.parse(fs.readFileSync(path.join(RAIZ, SEMANTICA.dirCache, 'paginas.json'), 'utf8')) as { paginas: Record<string, { v: string }> };
const urlsPagina = Object.keys(vectoresPagina);
const matriz = urlsPagina.map((u) => deBase64(vectoresPagina[u].v));
const { vectores: vectoresConsulta } = await vectorizar(consultas.map((c) => SEMANTICA.prefijoConsulta + c.consulta), { podar: false });
const porSignificado = new Map(consultas.map((c, i) => [c.consulta,
  matriz.map((v, j) => ({ u: urlsPagina[j], s: coseno(v, vectoresConsulta[i]) })).sort((a, b) => b.s - a.s).slice(0, 30).map((x) => x.u)]));

// ---------- Híbrida: RRF por página (nunca por ancla), k = 60 ----------
/** Pesos [pagefind, significado] según la forma de la consulta (plan 14.7). */
function pesos(q: string): [number, number] {
  const pareceCodigo = /\b\d{3}\b/.test(q) || /[a-z0-9]_[a-z0-9]/i.test(q) || /[a-z][A-Z]/.test(q) || /`|::|\(\)/.test(q) || /^error/i.test(q.trim());
  if (pareceCodigo) return [1.5, 0.7];
  return q.trim().split(/\s+/).length <= 2 ? [1.2, 1.0] : [1.0, 1.2];
}
function rrf(a: string[], b: string[], [wa, wb]: [number, number]): string[] {
  const puntos = new Map<string, number>();
  a.forEach((u, i) => puntos.set(u, (puntos.get(u) ?? 0) + wa / (60 + i + 1)));
  b.forEach((u, i) => puntos.set(u, (puntos.get(u) ?? 0) + wb / (60 + i + 1)));
  return [...puntos].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([u]) => u);
}

const listas: Record<Columna, Record<string, string[]>> = { pagefind: {}, paleta: {}, significado: {}, hibrida: {} };
for (const c of consultas) {
  const datos: Resultado[] = crudos[c.consulta].map((d) => ({ url: d.url, meta: { title: d.titulo }, filters: { seccion: d.seccion ? [d.seccion] : [] } }));
  const pf = [...new Set(datos.map((d) => normalizarUrl(d.url)))];
  const sem = porSignificado.get(c.consulta)!.map(normalizarUrl);
  listas.pagefind[c.consulta] = datos.slice(0, 10).map((d) => normalizarUrl(d.url));
  listas.paleta[c.consulta] = ordenarParaPaleta(datos, c.consulta).slice(0, 10).map((d) => normalizarUrl(d.url));
  listas.significado[c.consulta] = sem.slice(0, 10);
  listas.hibrida[c.consulta] = rrf(pf, sem, pesos(c.consulta)).slice(0, 10);
}
/** Posición (1-10) de la primera esperada, o null si no sale entre las 10 primeras. */
const posicion = (lista: string[], c: Consulta) => {
  const esperadas = new Set(c.esperadas.map(normalizarUrl));
  const i = lista.findIndex((u) => esperadas.has(u));
  return i < 0 ? null : i + 1;
};
const posiciones: LineaBase['posiciones'] = {};
for (const c of consultas) posiciones[c.consulta] = Object.fromEntries(COLUMNAS.map((col) => [col, posicion(listas[col][c.consulta], c)])) as Record<Columna, number | null>;

function metricas(col: Columna): Metricas {
  const m: Metricas = {};
  for (const grupo of [...TIPOS, 'total']) {
    const del = consultas.filter((c) => grupo === 'total' || c.tipo === grupo);
    const pos = del.map((c) => posiciones[c.consulta][col]);
    m[grupo] = {
      n: del.length,
      recall5: del.length ? pos.filter((p) => p !== null && p <= 5).length / del.length : 0,
      mrr: del.length ? pos.reduce<number>((s, p) => s + (p === null ? 0 : 1 / p), 0) / del.length : 0,
    };
  }
  return m;
}
const actual: LineaBase = {
  fecha: new Date().toISOString().slice(0, 10),
  consultas: consultas.length,
  metricas: Object.fromEntries(COLUMNAS.map((col) => [col, metricas(col)])) as Record<Columna, Metricas>,
  posiciones,
};

// ---------- Comparación con la línea base ----------
const base: LineaBase | null = fs.existsSync(ARCHIVO_LINEA_BASE) ? JSON.parse(fs.readFileSync(ARCHIVO_LINEA_BASE, 'utf8')) : null;
const caidas: string[] = [];
if (base && !GUARDAR) {
  for (const col of CON_UMBRAL) for (const t of TIPOS) {
    const antes = base.metricas[col]?.[t]?.recall5;
    const ahora = actual.metricas[col][t].recall5;
    if (antes !== undefined && ahora < antes - TOLERANCIA) caidas.push(`${col} · ${t}: recall@5 ${antes.toFixed(2)} → ${ahora.toFixed(2)}`);
  }
}

// ---------- Informe ----------
const f2 = (x: number) => x.toFixed(2).replace('.', ',');
const dif = (col: Columna, t: string, k: 'recall5' | 'mrr') => {
  const antes = base?.metricas[col]?.[t]?.[k];
  if (antes === undefined || GUARDAR) return '';
  const d = actual.metricas[col][t][k] - antes;
  return Math.abs(d) < 0.005 ? ' (=)' : ` (${d > 0 ? '+' : '−'}${f2(Math.abs(d))})`;
};
const pos = (p: number | null) => (p === null ? '—' : String(p));
const md = [
  '# Eval de la búsqueda',
  '',
  `${actual.fecha} · ${consultas.length} consultas (\`tests/busqueda/consultas.yaml\`) · ${BASE}`,
  '',
  '- **pagefind**: orden bruto de `pagefind.search`. **paleta**: lo que ve el lector en Ctrl+K (glosario primero).',
  '- Informativas (no rompen el CI): **significado**, la consulta con `query: ` contra los vectores de página; **híbrida**, RRF por página de pagefind y significado (k = 60; pesos 1,5/0,7 si parece código o un error, 1,2/1,0 con 1–2 palabras y 1,0/1,2 con 3 o más).',
  '- **recall@5**: proporción de consultas con alguna página esperada entre las 5 primeras. **MRR**: media de 1/posición de la primera esperada (0 si no sale entre las 10 primeras).',
  base && !GUARDAR ? `- Entre paréntesis, la diferencia con la línea base del ${base.fecha}.` : '- Sin comparación con línea base.',
  '',
  `| Tipo | n | ${COLUMNAS.map((c) => `recall@5 ${c} | MRR ${c}`).join(' | ')} |`,
  `|---|---:|${COLUMNAS.map(() => '---:|---:').join('|')}|`,
  ...[...TIPOS, 'total'].map((t) => {
    const n = t === 'total' ? `**${t}**` : t;
    return `| ${n} | ${actual.metricas.pagefind[t].n} | ${COLUMNAS.map((col) => `${f2(actual.metricas[col][t].recall5)}${dif(col, t, 'recall5')} | ${f2(actual.metricas[col][t].mrr)}${dif(col, t, 'mrr')}`).join(' | ')} |`;
  }),
  '',
  '## Consultas',
  '',
  'Posición de la primera página esperada (— = no sale entre las 10 primeras).',
  '',
  `| Tipo | Consulta | ${COLUMNAS.join(' | ')} | 3 primeras (pagefind) | 3 primeras (significado) |`,
  `|---|---|${COLUMNAS.map(() => '---:').join('|')}|---|---|`,
  ...consultas.map((c) => `| ${c.tipo} | ${c.consulta.replace(/\|/g, '\\|')} | ${COLUMNAS.map((col) => pos(posiciones[c.consulta][col])).join(' | ')} | ${listas.pagefind[c.consulta].slice(0, 3).map((u) => `\`${u}\``).join(' ')} | ${listas.significado[c.consulta].slice(0, 3).map((u) => `\`${u}\``).join(' ')} |`),
  '',
];
fs.mkdirSync(path.dirname(ARCHIVO_INFORME), { recursive: true });
fs.writeFileSync(ARCHIVO_INFORME, md.join('\n'));

console.log(['', `${'recall@5 · MRR'.padEnd(16)} n  ${COLUMNAS.map((c) => c.padStart(13)).join('')}`,
  ...[...TIPOS, 'total'].map((t) => `${t.padEnd(16)} ${String(actual.metricas.pagefind[t].n).padStart(2)} ${COLUMNAS.map((col) => `${actual.metricas[col][t].recall5.toFixed(2)} · ${actual.metricas[col][t].mrr.toFixed(2)}`.padStart(13)).join('')}`)].join('\n'));
console.log(`\nInforme: ${path.relative(RAIZ, ARCHIVO_INFORME)}`);

if (GUARDAR) {
  fs.writeFileSync(ARCHIVO_LINEA_BASE, JSON.stringify(actual, null, 2) + '\n');
  console.log(`✓ Línea base guardada en ${path.relative(RAIZ, ARCHIVO_LINEA_BASE)}`);
} else if (!base) {
  console.log('! Sin línea base todavía: no se compara (pnpm eval:busqueda --guardar-linea-base cuando esté revisada).');
} else if (caidas.length) {
  caidas.forEach((c) => console.error(`✗ ${c} (tolerancia ${TOLERANCIA})`));
  process.exit(1);
} else {
  console.log(`✓ Ningún tipo baja más de ${TOLERANCIA} de recall@5 frente a la línea base del ${base.fecha}.`);
}
