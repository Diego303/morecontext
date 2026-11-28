// Corpus de práctica (fase 14.6): los fragmentos de la web con sus vectores ya calculados y el juego de eval, para
// practicar RAG. Se escribe en public/corpus/ (gitignore) en cada `pnpm semantica` y se publica en /corpus/.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { SEMANTICA } from './config';
import type { Fragmento } from './trocear';
import { aBase64, aInt8 } from './vectores';

export const DIR_CORPUS = 'public/corpus';
const ARCHIVO_EVAL = 'tests/busqueda/consultas.yaml';
const SITIO = 'https://morecontextai.com';
const sha256 = (ruta: string) => crypto.createHash('sha256').update(fs.readFileSync(ruta)).digest('hex');
const jsonl = (filas: object[]) => filas.map((f) => JSON.stringify(f)).join('\n') + '\n';

/** Escribe los cinco archivos. `vectores[i]` es el vector (norma 1) de `fragmentos[i]`. */
export function escribirCorpus(fragmentos: Fragmento[], vectores: Float32Array[]): { n: number; paginas: number; bytes: number } {
  const ids = new Set<string>();
  for (const f of fragmentos) { if (ids.has(f.id)) throw new Error(`corpus: id de fragmento repetido ${f.id}`); ids.add(f.id); }
  fs.rmSync(DIR_CORPUS, { recursive: true, force: true });
  fs.mkdirSync(DIR_CORPUS, { recursive: true });
  const ruta = (a: string) => path.join(DIR_CORPUS, a);

  fs.writeFileSync(ruta('fragmentos.jsonl'), jsonl(fragmentos.map((f) => ({
    id: f.id, url: SITIO + f.url, pagina: SITIO + f.pagina, titulo: f.titulo, seccion: f.seccion, coleccion: f.coleccion, texto: f.texto,
  }))));
  fs.writeFileSync(ruta('vectores-e5-small.jsonl'), jsonl(fragmentos.map((f, i) => ({ id: f.id, v: aBase64(aInt8(vectores[i])) }))));
  const evalFilas = (parseYaml(fs.readFileSync(ARCHIVO_EVAL, 'utf8')) as { consulta: string; esperadas: string[]; tipo: string }[])
    .map((c) => ({ consulta: c.consulta, esperadas: c.esperadas.map((u) => SITIO + u), tipo: c.tipo }));
  fs.writeFileSync(ruta('eval.jsonl'), jsonl(evalFilas));
  const paginas = new Set(fragmentos.map((f) => f.pagina)).size;
  fs.writeFileSync(ruta('LEEME.md'), leeme(fragmentos.length, paginas, evalFilas.length));

  const archivos = ['fragmentos.jsonl', 'vectores-e5-small.jsonl', 'eval.jsonl', 'LEEME.md'];
  fs.writeFileSync(ruta('manifest.json'), JSON.stringify({
    version: SEMANTICA.version,
    fecha: new Date().toISOString().slice(0, 10),
    modelo: SEMANTICA.modelo,
    revision: SEMANTICA.revision,
    dtype: SEMANTICA.dtype,
    prefijos: { pasaje: SEMANTICA.prefijoPasaje, consulta: SEMANTICA.prefijoConsulta },
    dims: SEMANTICA.dims,
    cuantizacion: 'int8 con round(x·127) sobre el vector de norma 1, en base64',
    n: fragmentos.length,
    paginas,
    consultas: evalFilas.length,
    sha256: Object.fromEntries(archivos.map((a) => [a, sha256(ruta(a))])),
    licencia: 'CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.es)',
    atribucion: `Basado en el contenido de MoreContext (${SITIO}), CC BY-SA 4.0.`,
  }, null, 2) + '\n');
  const bytes = [...archivos, 'manifest.json'].reduce((s, a) => s + fs.statSync(ruta(a)).size, 0);
  return { n: fragmentos.length, paginas, bytes };
}

function leeme(n: number, paginas: number, consultas: number): string {
  return `# Corpus de práctica de MoreContext

${n} fragmentos de ${paginas} páginas de [MoreContext](${SITIO}), en español, con sus embeddings ya calculados y
${consultas} consultas de evaluación. Sirve para practicar RAG sin trocear ni vectorizar nada: cargas, buscas y mides.

## Archivos

| Archivo | Qué tiene |
|---|---|
| \`fragmentos.jsonl\` | Una línea por fragmento: \`{id, url, pagina, titulo, seccion, coleccion, texto}\`. Cada página se trocea por secciones \`##\`; \`seccion\` es \`null\` en la introducción y \`url\` lleva el ancla de la sección. |
| \`vectores-e5-small.jsonl\` | \`{id, v}\`: el embedding de cada fragmento, ${SEMANTICA.dims} valores int8 (\`round(x·127)\` del vector de norma 1) en base64. |
| \`eval.jsonl\` | \`{consulta, esperadas, tipo}\`: la consulta acierta si alguna de las páginas de \`esperadas\` sale entre las primeras. |
| \`manifest.json\` | Modelo, revisión, prefijos, dimensiones, número de fragmentos y sha256 de cada archivo. |

## Licencia

El texto es de MoreContext y se publica con licencia
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Si lo usas o lo redistribuyes, atribúyelo así:

> Basado en el contenido de MoreContext (${SITIO}), CC BY-SA 4.0.

Si publicas algo derivado del texto, va con la misma licencia.

## Cargarlo en Python

Necesitas \`numpy\`. Copia los archivos a una carpeta y, desde ella:

\`\`\`python
import json, base64, numpy as np
V = {r["id"]: np.frombuffer(base64.b64decode(r["v"]), dtype=np.int8) / 127
     for r in map(json.loads, open("vectores-e5-small.jsonl"))}
\`\`\`

Y los fragmentos y el eval:

\`\`\`python
F = {r["id"]: r for r in map(json.loads, open("fragmentos.jsonl", encoding="utf-8"))}
E = [json.loads(l) for l in open("eval.jsonl", encoding="utf-8")]
ids = list(F)
M = np.stack([V[i] for i in ids])
M /= np.linalg.norm(M, axis=1, keepdims=True)   # la cuantización deja la norma cerca de 1, no en 1
\`\`\`

## Buscar

Las consultas se vectorizan con **el mismo modelo** y con el prefijo \`${SEMANTICA.prefijoConsulta}\`. Sin el prefijo, o con otro modelo,
los resultados no tienen sentido. Los vectores del corpus salen de \`${SEMANTICA.modelo}\` (la versión ONNX de
\`intfloat/multilingual-e5-small\`, cuantizada en q8); con \`sentence-transformers\` se usa el original:

\`\`\`python
from sentence_transformers import SentenceTransformer
modelo = SentenceTransformer("intfloat/multilingual-e5-small")

def buscar(consulta, k=5):
    q = modelo.encode("${SEMANTICA.prefijoConsulta}" + consulta, normalize_embeddings=True)
    paginas = []
    for i in np.argsort(-(M @ q)):
        pagina = F[ids[i]]["pagina"]
        if pagina not in paginas:
            paginas.append(pagina)
        if len(paginas) == k:
            return paginas
\`\`\`

Cada fragmento se vectorizó como \`${SEMANTICA.prefijoPasaje}<titulo> — <seccion>\` seguido de su texto (en la introducción, el título, la
descripción de la página y el texto). Si recalculas los vectores con otro modelo, usa el mismo esquema.

## Medir

\`recall@5\`: la proporción de consultas con alguna página esperada entre las cinco primeras.

\`\`\`python
aciertos = [any(p in c["esperadas"] for p in buscar(c["consulta"])) for c in E]
print(f"recall@5: {sum(aciertos) / len(E):.2f}")
\`\`\`

Desglósalo por \`tipo\`. \`exacta\` son errores y nombres de API, \`concepto\` pregunta por un concepto con su nombre,
\`sintoma\` describe el problema sin ninguna palabra de la página esperada y \`sintoma-natural\` es como lo teclearía
alguien con prisa. En \`sintoma\` es donde un buscador por palabras no encuentra nada y uno por significado sí puede.
`;
}
