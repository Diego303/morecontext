// Modelo de embeddings: lo descarga por revisión fijada a .cache/modelos/ (nunca a public/ ni a dist/), verifica el
// sha256 de cada archivo y deja Transformers.js en modo solo local.
// Si un sha256 de config.ts está vacío, lo imprime y falla, para copiarlo una vez. Si no coincide, falla.
// Uso suelto: pnpm exec tsx scripts/semantica/modelo.ts
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { env } from '@huggingface/transformers';
import { SEMANTICA } from './config';

const dirModelo = () => path.resolve(SEMANTICA.dirModelos, SEMANTICA.modelo);   // Transformers.js busca en <localModelPath>/<modelo>/
const urlDe = (archivo: string) => `https://huggingface.co/${SEMANTICA.modelo}/resolve/${SEMANTICA.revision}/${archivo}`;

async function sha256(archivo: string): Promise<string> {
  const h = crypto.createHash('sha256');
  for await (const trozo of fs.createReadStream(archivo)) h.update(trozo);
  return h.digest('hex');
}

/** Descarga con hasta 3 intentos (la conexión con Hugging Face a veces se corta a mitad de un archivo grande). */
async function descargar(archivo: string, destino: string) {
  for (let intento = 1; ; intento++) {
    try { return await descargarUnaVez(archivo, destino); } catch (e) {
      fs.rmSync(`${destino}.parcial`, { force: true });
      if (intento === 3) throw e;
      console.log(`! ${archivo}: ${(e as Error).message}; reintento ${intento + 1} de 3`);
      await new Promise((ok) => setTimeout(ok, 2000 * intento));
    }
  }
}

async function descargarUnaVez(archivo: string, destino: string) {
  const r = await fetch(urlDe(archivo));
  if (!r.ok || !r.body) throw new Error(`No se pudo descargar ${archivo}: HTTP ${r.status}`);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const parcial = `${destino}.parcial`;
  const salida = fs.createWriteStream(parcial);
  for await (const trozo of r.body as unknown as AsyncIterable<Uint8Array>) salida.write(trozo);
  await new Promise<void>((ok, mal) => salida.end((e?: Error | null) => (e ? mal(e) : ok())));
  fs.renameSync(parcial, destino);
}

/** Deja el modelo listo y verificado en .cache/modelos/. Lanza si falta un sha256 en config.ts o si no coincide. */
export async function prepararModelo(): Promise<void> {
  const sinHash: [string, string][] = [];
  const distintos: string[] = [];
  for (const [archivo, esperado] of Object.entries(SEMANTICA.archivos)) {
    const destino = path.join(dirModelo(), archivo);
    if (!fs.existsSync(destino)) {
      const t0 = Date.now();
      await descargar(archivo, destino);
      console.log(`↓ ${archivo} (${(fs.statSync(destino).size / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    }
    const sha = await sha256(destino);
    if (!esperado) sinHash.push([archivo, sha]);
    else if (sha !== esperado) distintos.push(`${archivo}: esperado ${esperado}, en disco ${sha}`);
  }
  if (distintos.length) throw new Error(`sha256 distinto (borra .cache/modelos/ si la descarga se cortó):\n  ${distintos.join('\n  ')}`);
  if (sinHash.length) {
    throw new Error(`Faltan sha256 en scripts/semantica/config.ts. Cópialos una vez en «archivos»:\n${sinHash.map(([a, s]) => `    '${a}': '${s}',`).join('\n')}`);
  }
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = path.resolve(SEMANTICA.dirModelos);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  prepararModelo().then(() => console.log(`✓ ${SEMANTICA.modelo}@${SEMANTICA.revision.slice(0, 7)} listo y verificado en ${SEMANTICA.dirModelos}`))
    .catch((e) => { console.error(`✗ ${e.message}`); process.exit(1); });
}
