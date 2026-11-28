// Enlaces sugeridos (fase 14): pares de páginas muy parecidas (similitud ≥ umbralEnlace) que no se enlazan en ninguna
// dirección. Es un aviso para el autor, con las rutas en formato [[ruta]] listas para pegar en Obsidian.
// Nunca rompe el build. Lee .cache/semantica/paginas.json (lo escribe pnpm semantica) y descarta los pares de
// informes/enlaces-ignorados.yaml (versionado). Escribe informes/enlaces-sugeridos.md.
// Uso: pnpm sugerir:enlaces
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { obtenerIndice } from '../../src/lib/indice-contenido.mjs';
import { SEMANTICA } from './config';
import { coseno, deBase64 } from './vectores';

type Datos = { version: number; paginas: Record<string, { t: string; c: string; enlaza: string[]; v: string }> };
const IGNORADOS = 'informes/enlaces-ignorados.yaml';
const SALIDA = 'informes/enlaces-sugeridos.md';

try {
  if (SEMANTICA.umbralEnlace === null) {
    console.log('! umbralEnlace es null (config.ts): no hay enlaces sugeridos.');
    process.exit(0);
  }
  const archivo = path.join(SEMANTICA.dirCache, 'paginas.json');
  if (!fs.existsSync(archivo)) {
    console.log(`! No existe ${archivo}: ejecuta antes pnpm semantica.`);
    process.exit(0);
  }
  const { paginas } = JSON.parse(fs.readFileSync(archivo, 'utf8')) as Datos;
  const clavePar = (a: string, b: string) => [a, b].sort().join('|');
  const ignorados = new Set<string>(
    ((fs.existsSync(IGNORADOS) ? parseYaml(fs.readFileSync(IGNORADOS, 'utf8')) : null) ?? [] as string[][])
      .map((par: string[]) => clavePar(par[0], par[1])),
  );
  const enlazadas = new Set<string>();
  for (const [u, p] of Object.entries(paginas)) for (const d of p.enlaza) enlazadas.add(clavePar(u, d));

  // Ruta del wikilink de cada url (la del índice de contenido, sin prefijos de orden en el archivo)
  const idDe = new Map<string, string>(obtenerIndice().entradas.map((e: { url: string; id: string }) => [e.url, e.id]));
  const urls = Object.keys(paginas);
  const vector = new Map(urls.map((u) => [u, deBase64(paginas[u].v)]));
  const sugeridos: { a: string; b: string; s: number }[] = [];
  for (let i = 0; i < urls.length; i++) for (let j = i + 1; j < urls.length; j++) {
    const a = urls[i], b = urls[j], k = clavePar(a, b);
    if (enlazadas.has(k) || ignorados.has(k)) continue;
    const s = coseno(vector.get(a)!, vector.get(b)!);
    if (s >= SEMANTICA.umbralEnlace) sugeridos.push({ a, b, s });
  }
  sugeridos.sort((x, y) => y.s - x.s);
  const w = (u: string) => `[[${idDe.get(u) ?? u.replace(/^\/|\/$/g, '')}]]`;
  const md = [
    '# Enlaces sugeridos',
    '',
    `${new Date().toISOString().slice(0, 10)} · similitud ≥ ${SEMANTICA.umbralEnlace} · ${sugeridos.length} pares sin enlace en ninguna dirección`,
    '',
    `Para descartar un par, añádelo a \`${IGNORADOS}\` como \`- [/a/, /b/]\`.`,
    '',
    '| A | B | Similitud |',
    '|---|---|---:|',
    ...sugeridos.map(({ a, b, s }) => `| ${paginas[a].t} · ${w(a)} | ${paginas[b].t} · ${w(b)} | ${s.toFixed(3).replace('.', ',')} |`),
    '',
  ];
  fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
  fs.writeFileSync(SALIDA, md.join('\n'));
  console.log(`⚠ enlaces sugeridos: ${sugeridos.length} (${SALIDA})`);
} catch (e) {
  console.log(`! enlaces sugeridos: no se pudo generar el informe (${(e as Error).message})`);
}
