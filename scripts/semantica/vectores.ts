// Embeddings con caché (fase 14). La caché está en .cache/semantica/vectores.jsonl: una línea {k, v} por texto, con
// k = sha256(modelo|revisión|dtype|texto con su prefijo) y v = el vector en int8 (round(x·127)) en base64.
// Solo se calcula lo que no está; al terminar, la caché se reescribe solo con las claves usadas.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from '@huggingface/transformers';
import { SEMANTICA } from './config';

const ARCHIVO = path.join(SEMANTICA.dirCache, 'vectores.jsonl');

export const clave = (texto: string) =>
  crypto.createHash('sha256').update(`${SEMANTICA.modelo}|${SEMANTICA.revision}|${SEMANTICA.dtype}|${texto}`).digest('hex');

export function normalizar(v: Float32Array): Float32Array {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
}
export const aInt8 = (v: ArrayLike<number>) => Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 127))));
export const aBase64 = (v: Int8Array) => Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString('base64');
/** base64 → int8 → vector de norma 1 (los bytes 128–255 pasan a −128…−1 al copiarse en un Int8Array). */
export const deBase64 = (s: string) => normalizar(Float32Array.from(new Int8Array(Buffer.from(s, 'base64')), (x) => x / 127));
export const coseno = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

function leerCache(): Map<string, string> {
  const m = new Map<string, string>();
  if (!fs.existsSync(ARCHIVO)) return m;
  for (const linea of fs.readFileSync(ARCHIVO, 'utf8').split('\n')) {
    if (!linea) continue;
    try { const { k, v } = JSON.parse(linea); m.set(k, v); } catch { /* línea rota: se recalcula */ }
  }
  return m;
}

/** Vectores de norma 1 de cada texto (ya con su prefijo «passage: » o «query: »). */
export async function vectorizar(textos: string[], { podar = true } = {}): Promise<{ vectores: Float32Array[]; nuevos: number; segundos: number }> {
  const t0 = Date.now();
  const cache = leerCache();
  const claves = textos.map(clave);
  const faltan = [...new Set(textos.filter((_, i) => !cache.has(claves[i])))];
  if (faltan.length) {
    const extractor = await pipeline('feature-extraction', SEMANTICA.modelo, { dtype: SEMANTICA.dtype });
    for (let i = 0; i < faltan.length; i += SEMANTICA.lote) {
      const lote = faltan.slice(i, i + SEMANTICA.lote);
      const salida = (await extractor(lote, { pooling: 'mean', normalize: true })).tolist() as number[][];
      salida.forEach((v, j) => {
        if (v.length !== SEMANTICA.dims) throw new Error(`El modelo devolvió ${v.length} dimensiones, no ${SEMANTICA.dims}`);
        cache.set(clave(lote[j]), aBase64(aInt8(v)));
      });
      if (process.stdout.isTTY) process.stdout.write(`\r  embeddings: ${Math.min(i + SEMANTICA.lote, faltan.length)}/${faltan.length}`);
    }
    if (process.stdout.isTTY) process.stdout.write('\n');
  }
  const usadas = new Set(claves);
  fs.mkdirSync(SEMANTICA.dirCache, { recursive: true });
  const conservar = podar ? [...cache].filter(([k]) => usadas.has(k)) : [...cache];
  fs.writeFileSync(ARCHIVO, conservar.map(([k, v]) => JSON.stringify({ k, v })).join('\n') + '\n');
  return { vectores: claves.map((k) => deBase64(cache.get(k)!)), nuevos: faltan.length, segundos: (Date.now() - t0) / 1000 };
}
