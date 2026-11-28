// Comprobaciones posteriores al build (fase 14): lo que generan pnpm semantica y los endpoints tiene que existir en
// dist/. Rompe el build si algo falla. Va después de pagefind en `pnpm build`; también suelto: pnpm verificar:semantica
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SEMANTICA } from './config';
import { coseno, deBase64 } from './vectores';

const DIST = 'dist';
const SITIO = 'https://morecontextai.com';
const fallos: string[] = [];
const ok: string[] = [];
const falla = (m: string) => fallos.push(m);
const leerJsonl = <T>(ruta: string): T[] => fs.readFileSync(ruta, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as T);

// HTML de una URL pública, en caché: «/recetas/x/» → dist/recetas/x/index.html
const htmls = new Map<string, string | null>();
function html(url: string): string | null {
  const ruta = new URL(url, SITIO).pathname;
  if (!htmls.has(ruta)) {
    const archivo = path.join(DIST, decodeURIComponent(ruta), 'index.html');
    htmls.set(ruta, fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : null);
  }
  return htmls.get(ruta)!;
}
const tieneId = (h: string, id: string) => h.includes(`id="${id}"`);

// ---------- Corpus de práctica (14.6) ----------
const CORPUS = path.join(DIST, 'corpus');
if (!fs.existsSync(path.join(CORPUS, 'manifest.json'))) falla(`falta ${CORPUS}/manifest.json: ¿se ejecutó pnpm semantica antes de astro build?`);
else {
  const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS, 'manifest.json'), 'utf8'));
  for (const [archivo, hash] of Object.entries(manifest.sha256 as Record<string, string>)) {
    const real = crypto.createHash('sha256').update(fs.readFileSync(path.join(CORPUS, archivo))).digest('hex');
    if (real !== hash) falla(`corpus: el sha256 de ${archivo} no coincide con manifest.json`);
  }
  type Fila = { id: string; url: string; pagina: string };
  const fragmentos = leerJsonl<Fila>(path.join(CORPUS, 'fragmentos.jsonl'));
  const vectores = new Map(leerJsonl<{ id: string; v: string }>(path.join(CORPUS, 'vectores-e5-small.jsonl')).map((r) => [r.id, r.v]));
  if (fragmentos.length !== manifest.n || vectores.size !== manifest.n) falla(`corpus: ${fragmentos.length} fragmentos y ${vectores.size} vectores; manifest.json dice ${manifest.n}`);

  // Cada página y cada ancla existen en dist/
  let anclas = 0;
  const antes = fallos.length;
  for (const f of fragmentos) {
    const h = html(f.url);
    if (h === null) { falla(`corpus: ${f.id} apunta a una página que no está en dist/ (${f.url})`); continue; }
    const ancla = new URL(f.url).hash.slice(1);
    if (!ancla) continue;
    anclas++;
    if (!tieneId(h, ancla) && !tieneId(h, decodeURIComponent(ancla))) falla(`corpus: ${f.url} — la página no tiene id="${decodeURIComponent(ancla)}"`);
  }
  if (fallos.length === antes) ok.push(`corpus: ${fragmentos.length} fragmentos, sus páginas y sus ${anclas} anclas existen`);

  // 20 vectores al azar (semilla fija) frente a la caché: coseno > 0,999
  const claves = JSON.parse(fs.readFileSync(path.join(SEMANTICA.dirCache, 'claves-corpus.json'), 'utf8')) as Record<string, string>;
  const cache = new Map<string, string>();
  for (const l of fs.readFileSync(path.join(SEMANTICA.dirCache, 'vectores.jsonl'), 'utf8').split('\n')) if (l) { const { k, v } = JSON.parse(l); cache.set(k, v); }
  let semilla = 14;
  const azar = () => ((semilla = (Math.imul(semilla, 1103515245) + 12345) >>> 0) / 4294967296);
  let minimo = 1;
  for (let i = 0; i < 20; i++) {
    const f = fragmentos[Math.floor(azar() * fragmentos.length)];
    const enCache = cache.get(claves[f.id]);
    const enCorpus = vectores.get(f.id);
    if (!enCache || !enCorpus) { falla(`corpus: ${f.id} sin vector en la caché o en el corpus`); continue; }
    const c = coseno(deBase64(enCorpus), deBase64(enCache));
    minimo = Math.min(minimo, c);
    if (c <= 0.999) falla(`corpus: el vector de ${f.id} se aleja de la caché (coseno ${c.toFixed(4)})`);
  }
  ok.push(`corpus: 20 vectores al azar, coseno mínimo con la caché ${minimo.toFixed(5)}`);

  // Peso de la carpeta
  const bytes = fs.readdirSync(CORPUS).reduce((s, a) => s + fs.statSync(path.join(CORPUS, a)).size, 0);
  if (bytes >= 15 * 1024 * 1024) falla(`corpus: pesa ${(bytes / 1024 / 1024).toFixed(1)} MB (límite 15 MB)`);
  else ok.push(`corpus: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
}

for (const m of ok) console.log(`✓ ${m}`);
for (const m of fallos.slice(0, 30)) console.log(`✗ ${m}`);
if (fallos.length > 30) console.log(`✗ … y ${fallos.length - 30} fallos más`);
console.log(fallos.length ? `\nverificar:semantica · ${fallos.length} ${fallos.length === 1 ? 'fallo' : 'fallos'}` : '\nverificar:semantica · todo bien');
process.exit(fallos.length ? 1 : 0);
