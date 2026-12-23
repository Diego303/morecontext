// Familias de color de la sección /rag/. Mismos colores (tokens) y claves que harness, con rótulos propios:
// en RAG «cap» son las transformaciones y «ex» las fuentes, no «Capacidades» ni «Fuera del harness».
import { T, type Familia } from '../harness/paleta';

export type { Familia };
export interface DatosFamiliaRag { c: string; css: string; n: string }

export const FAM_RAG: Record<Familia, DatosFamiliaRag> = {
  cap: { c: T.text2, css: 'var(--text-2)', n: 'Transformaciones' },
  cx: { c: T.cyan, css: 'var(--accent-cyan)', n: 'Datos e índices' },
  ct: { c: T.red, css: 'var(--accent-red)', n: 'Control' },
  ag: { c: T.yellow, css: 'var(--accent-yellow)', n: 'Modelo' },
  ok: { c: T.green, css: 'var(--accent-green)', n: 'Verificación' },
  hu: { c: T.pink, css: 'var(--accent-pink)', n: 'Personas' },
  ex: { c: T.faint, css: 'var(--text-faint)', n: 'Fuentes' },
};

export const cssFam = (f: Familia) => FAM_RAG[f].css;
