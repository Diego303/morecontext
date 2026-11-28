// Eval de la búsqueda (fase 14.1): mide Pagefind con el juego de tests/busqueda/consultas.yaml.
// Con la preview levantada, abre una página con Playwright y llama a pagefind.search directamente, sin la interfaz.
// Dos columnas:
//   pagefind  orden bruto de Pagefind
//   paleta    lo que ve el lector en Ctrl+K (src/lib/orden-busqueda.ts: el glosario primero)
// Métricas, en total y por tipo: recall@5 (alguna esperada entre las 5 primeras) y MRR (1/posición de la primera
// esperada entre las 10 primeras; 0 si no sale).
// Uso: pnpm build && pnpm preview   →   pnpm eval:busqueda [--base http://localhost:4321] [--guardar-linea-base]
// Sin --guardar-linea-base, falla si el recall@5 de algún tipo baja más de 0,05 frente a tests/busqueda/linea-base.json.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { parse } from 'yaml';
import { ordenarParaPaleta } from '../../src/lib/orden-busqueda';

type Tipo = 'exacta' | 'sintoma' | 'sintoma-natural' | 'concepto';
type Consulta = { consulta: string; esperadas: string[]; tipo: Tipo };
type Resultado = { url: string; meta: { title?: string }; filters: { seccion?: string[] } };
type Columna = 'pagefind' | 'paleta';
type Metricas = Record<string, { n: number; recall5: number; mrr: number }>;
type LineaBase = { fecha: string; consultas: number; metricas: Record<Columna, Metricas>; posiciones: Record<string, Record<Columna, number | null>> };

const COLUMNAS: Columna[] = ['pagefind', 'paleta'];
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
const listas: Record<Columna, Record<string, string[]>> = { pagefind: {}, paleta: {} };
for (const c of consultas) {
  const datos: Resultado[] = crudos[c.consulta].map((d) => ({ url: d.url, meta: { title: d.titulo }, filters: { seccion: d.seccion ? [d.seccion] : [] } }));
  listas.pagefind[c.consulta] = datos.slice(0, 10).map((d) => normalizarUrl(d.url));
  listas.paleta[c.consulta] = ordenarParaPaleta(datos, c.consulta).slice(0, 10).map((d) => normalizarUrl(d.url));
}
/** Posición (1-10) de la primera esperada, o null si no sale entre las 10 primeras. */
const posicion = (lista: string[], c: Consulta) => {
  const esperadas = new Set(c.esperadas.map(normalizarUrl));
  const i = lista.findIndex((u) => esperadas.has(u));
  return i < 0 ? null : i + 1;
};
const posiciones: LineaBase['posiciones'] = {};
for (const c of consultas) posiciones[c.consulta] = { pagefind: posicion(listas.pagefind[c.consulta], c), paleta: posicion(listas.paleta[c.consulta], c) };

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
  metricas: { pagefind: metricas('pagefind'), paleta: metricas('paleta') },
  posiciones,
};

// ---------- Comparación con la línea base ----------
const base: LineaBase | null = fs.existsSync(ARCHIVO_LINEA_BASE) ? JSON.parse(fs.readFileSync(ARCHIVO_LINEA_BASE, 'utf8')) : null;
const caidas: string[] = [];
if (base && !GUARDAR) {
  for (const col of COLUMNAS) for (const t of TIPOS) {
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
  '- **recall@5**: proporción de consultas con alguna página esperada entre las 5 primeras. **MRR**: media de 1/posición de la primera esperada (0 si no sale entre las 10 primeras).',
  base && !GUARDAR ? `- Entre paréntesis, la diferencia con la línea base del ${base.fecha}.` : '- Sin comparación con línea base.',
  '',
  '| Tipo | n | recall@5 pagefind | MRR pagefind | recall@5 paleta | MRR paleta |',
  '|---|---:|---:|---:|---:|---:|',
  ...[...TIPOS, 'total'].map((t) => {
    const p = actual.metricas.pagefind[t], q = actual.metricas.paleta[t];
    const n = t === 'total' ? `**${t}**` : t;
    return `| ${n} | ${p.n} | ${f2(p.recall5)}${dif('pagefind', t, 'recall5')} | ${f2(p.mrr)}${dif('pagefind', t, 'mrr')} | ${f2(q.recall5)}${dif('paleta', t, 'recall5')} | ${f2(q.mrr)}${dif('paleta', t, 'mrr')} |`;
  }),
  '',
  '## Consultas',
  '',
  'Posición de la primera página esperada (— = no sale entre las 10 primeras).',
  '',
  '| Tipo | Consulta | pagefind | paleta | 3 primeras (pagefind) |',
  '|---|---|---:|---:|---|',
  ...consultas.map((c) => `| ${c.tipo} | ${c.consulta.replace(/\|/g, '\\|')} | ${pos(posiciones[c.consulta].pagefind)} | ${pos(posiciones[c.consulta].paleta)} | ${listas.pagefind[c.consulta].slice(0, 3).map((u) => `\`${u}\``).join(' ')} |`),
  '',
];
fs.mkdirSync(path.dirname(ARCHIVO_INFORME), { recursive: true });
fs.writeFileSync(ARCHIVO_INFORME, md.join('\n'));

console.log(['', 'Tipo        n   recall@5 pf  MRR pf   recall@5 paleta  MRR paleta',
  ...[...TIPOS, 'total'].map((t) => {
    const p = actual.metricas.pagefind[t], q = actual.metricas.paleta[t];
    return `${t.padEnd(10)} ${String(p.n).padStart(2)}   ${p.recall5.toFixed(2).padStart(11)}  ${p.mrr.toFixed(2).padStart(6)}   ${q.recall5.toFixed(2).padStart(15)}  ${q.mrr.toFixed(2).padStart(10)}`;
  })].join('\n'));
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
