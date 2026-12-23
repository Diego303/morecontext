// Arquitectura de referencia de un RAG (maqueta-rag.html). Arriba, la indexación: documentos → parsing → chunking
// con contexto → embeddings → índices BM25 y vectorial. Abajo, la consulta: reescritura → embedding → permisos →
// búsqueda híbrida → RRF → reranker → umbral → contexto → modelo → verificación → respuesta con citas, o abstención.
// La traza es simulada: preguntas, corpus y puntuaciones son de ejemplo; los tamaños de lista son valores de partida.
import type { Familia } from './familias';

export type TipoNodo = 'docs' | 'escaner' | 'lonchas' | 'nube' | 'fichero' | 'hnsw' | 'persona' | 'cruce' | 'candado'
  | 'bifurca' | 'fusion' | 'embudo' | 'barrera' | 'archivos' | 'cerebro' | 'lista' | 'respuesta';
export type Rotulo = 'abajo' | 'der' | 'izq' | 'izqabajo';

export interface NodoPlano {
  U: number; V: number; t: TipoNodo; f: Familia;
  n: string;            // nombre en el diagrama
  s: string;            // qué hace, en corto (etiqueta accesible)
  texto: string;        // ficha de la pieza
  pagina: string;       // subpágina de /rag/ que la amplía
  rp: Rotulo; chico?: boolean;
}

export const NODOS = {
  docs: { U: 0, V: -3.6, t: 'docs', f: 'ex', n: 'Documentos', rp: 'abajo', pagina: 'ingesta', s: 'las fuentes que se indexan',
    texto: 'Las fuentes: PDF, HTML, Office, tablas, código, correos o audio. Cada tipo tiene su reto. Los datos estructurados no se embeben fila a fila: se consultan.' },
  parse: { U: 3.6, V: -3.6, t: 'escaner', f: 'cap', n: 'Parsing', rp: 'abajo', pagina: 'ingesta', s: 'extrae el texto con su estructura',
    texto: 'Extrae texto limpio con su estructura: títulos, listas, tablas y página. Evalúalo con una muestra de tus propias páginas, midiendo tablas y orden de lectura, no solo palabras.' },
  chunk: { U: 7.2, V: -3.6, t: 'lonchas', f: 'cap', n: 'Chunking + contexto', rp: 'abajo', pagina: 'chunking', s: 'trocea y sitúa cada fragmento',
    texto: 'Corta por la estructura, guarda la ruta de títulos y antepón a cada trozo 50–100 tokens de contexto generados con el documento entero: es la recuperación contextual.' },
  embed: { U: 10.8, V: -3.6, t: 'nube', f: 'cap', n: 'Embeddings', rp: 'abajo', pagina: 'embeddings', s: 'un vector por fragmento',
    texto: 'Un vector por fragmento. Usa el prefijo de documento del modelo, mira la columna de recuperación de MTEB y no la media, y recuerda que cambiar de modelo obliga a reindexar todo.' },
  bm25: { U: 12.6, V: -0.6, t: 'fichero', f: 'cx', n: 'Índice BM25', rp: 'izq', pagina: 'recuperacion', s: 'índice invertido, léxico',
    texto: 'Índice invertido: de cada término, los documentos donde aparece. Sigue siendo difícil de batir con nombres propios, códigos, siglas e identificadores.' },
  vec: { U: 16.2, V: -0.6, t: 'hnsw', f: 'cx', n: 'Índice vectorial', rp: 'der', pagina: 'indices', s: 'índice aproximado HNSW con metadatos',
    texto: 'Índice aproximado (HNSW por defecto) con metadatos: fuente, página, fecha, idioma y permisos. A escala modesta casi cualquier opción sirve, pgvector incluido.' },
  usuario: { U: 0, V: 2.6, t: 'persona', f: 'hu', n: 'Persona', rp: 'izqabajo', pagina: 'producto', s: 'quien pregunta, con sus permisos',
    texto: 'Quien pregunta, con su identidad y sus permisos. Enséñale qué se buscó y deja que abra cada cita con un clic.' },
  reesc: { U: 3.6, V: 2.6, t: 'cruce', f: 'cap', n: 'Reescritura', rp: 'abajo', pagina: 'consultas-y-routing', s: 'pregunta autónoma y enrutado',
    texto: 'Convierte «¿y en 2024?» en una pregunta que se entiende sola y, si junta varias, la divide. El router decide fuente y estrategia: no recuperar, un paso o un agente.' },
  embq: { U: 7.2, V: 2.6, t: 'nube', chico: true, f: 'cap', n: 'Embedding', rp: 'abajo', pagina: 'embeddings', s: 'la consulta, con el mismo modelo',
    texto: 'La consulta se embebe con el mismo modelo que los documentos y con su prefijo de consulta. Olvidar el prefijo es un error silencioso: nada falla, solo se busca peor.' },
  acl: { U: 10.8, V: 2.6, t: 'candado', f: 'ct', n: 'Permisos', rp: 'abajo', pagina: 'seguridad', s: 'filtros duros de la búsqueda',
    texto: 'Inquilino (tenant), permisos, idioma y vigencia. Son filtros duros de la consulta, nunca una instrucción al modelo.' },
  recup: { U: 14.4, V: 2.6, t: 'bifurca', f: 'cap', n: 'Híbrida', rp: 'abajo', pagina: 'recuperacion', s: 'léxica y densa en paralelo',
    texto: 'Léxica y densa en paralelo, con los filtros aplicados. El recall de esta etapa limita todo lo demás: ningún reranker recupera lo que no llegó aquí.' },
  rrf: { U: 18.0, V: 2.6, t: 'fusion', f: 'cap', n: 'Fusión RRF', rp: 'der', pagina: 'recuperacion', s: 'dos listas en una',
    texto: 'Reciprocal Rank Fusion suma 1/(k + posición) en cada lista, con k = 60. Usa solo posiciones, así que no hay que calibrar puntuaciones de escalas distintas.' },
  rerank: { U: 18.0, V: 6.2, t: 'embudo', f: 'cap', n: 'Reranker', rp: 'der', pagina: 'reranking-y-contexto', s: 'reordena y se queda con pocos',
    texto: 'Un cross-encoder lee consulta y fragmento juntos, reordena los candidatos y se queda con unos pocos. En las pruebas de Anthropic, sumarlo a la recuperación contextual con BM25 llevó la reducción de fallos del 49 % al 67 %.' },
  umbral: { U: 14.4, V: 6.2, t: 'barrera', f: 'ct', n: 'Umbral', rp: 'abajo', pagina: 'confianza', s: 'deja pasar o se abstiene',
    texto: 'Si ningún candidato supera la puntuación mínima del reranker, no se llama al modelo con un contexto vacío: se responde que no hay información.' },
  contexto: { U: 10.8, V: 6.2, t: 'archivos', f: 'cx', n: 'Contexto', rp: 'abajo', pagina: 'reranking-y-contexto', s: 'pocos fragmentos, bien ordenados',
    texto: 'Pocos fragmentos, sin duplicados y los mejores al principio y al final. Si hay que citar, compresión extractiva, nunca abstractiva.' },
  modelo: { U: 7.2, V: 6.2, t: 'cerebro', f: 'ag', n: 'Modelo', rp: 'abajo', pagina: 'generacion', s: 'responde solo con las fuentes',
    texto: 'Rol, reglas de grounding, documentos en XML con id y fuente, la pregunta al final y una política de abstención explícita.' },
  verif: { U: 3.6, V: 6.2, t: 'lista', f: 'ok', n: 'Verificación', rp: 'abajo', pagina: 'confianza', s: 'fidelidad y citas',
    texto: 'Comprueba la fidelidad con un juez o un modelo NLI ligero y que cada cita existe y aparece en su fuente. Si falla, regenera o avisa.' },
  resp: { U: 0, V: 6.2, t: 'respuesta', f: 'ok', n: 'Respuesta con citas', rp: 'abajo', pagina: 'generacion', s: 'cada afirmación con su cita',
    texto: 'Citas en línea junto a cada afirmación, con vista previa del fragmento exacto y la fecha de la fuente.' },
} satisfies Record<string, NodoPlano>;
export type IdNodo = keyof typeof NODOS;

/** Conexiones: [origen, destino, recorrido en (U, V), estilo]. */
export const RUTAS: Record<string, [IdNodo, IdNodo, [number, number][], string?]> = {
  'docs-parse': ['docs', 'parse', [[0, -3.6], [3.6, -3.6]]],
  'parse-chunk': ['parse', 'chunk', [[3.6, -3.6], [7.2, -3.6]]],
  'chunk-embed': ['chunk', 'embed', [[7.2, -3.6], [10.8, -3.6]]],
  'embed-vec': ['embed', 'vec', [[10.8, -3.6], [16.2, -3.6], [16.2, -0.6]]],
  'chunk-bm25': ['chunk', 'bm25', [[7.2, -3.6], [7.2, -0.6], [12.6, -0.6]]],
  'u-reesc': ['usuario', 'reesc', [[0, 2.6], [3.6, 2.6]]],
  'reesc-embq': ['reesc', 'embq', [[3.6, 2.6], [7.2, 2.6]]],
  'embq-acl': ['embq', 'acl', [[7.2, 2.6], [10.8, 2.6]]],
  'acl-recup': ['acl', 'recup', [[10.8, 2.6], [14.4, 2.6]]],
  'recup-bm25': ['recup', 'bm25', [[14.4, 2.6], [14.4, 1.0], [12.6, 1.0], [12.6, -0.6]], 'par'],
  'recup-vec': ['recup', 'vec', [[14.4, 2.6], [14.4, 1.0], [16.2, 1.0], [16.2, -0.6]], 'par'],
  'recup-rrf': ['recup', 'rrf', [[14.4, 2.6], [18.0, 2.6]]],
  'rrf-rerank': ['rrf', 'rerank', [[18.0, 2.6], [18.0, 6.2]]],
  'rerank-umbral': ['rerank', 'umbral', [[18.0, 6.2], [14.4, 6.2]]],
  'umbral-ctx': ['umbral', 'contexto', [[14.4, 6.2], [10.8, 6.2]]],
  'ctx-mod': ['contexto', 'modelo', [[10.8, 6.2], [7.2, 6.2]]],
  'mod-ver': ['modelo', 'verif', [[7.2, 6.2], [3.6, 6.2]]],
  'ver-resp': ['verif', 'resp', [[3.6, 6.2], [0, 6.2]]],
  'resp-u': ['resp', 'usuario', [[0, 6.2], [0, 2.6]]],
  'umbral-resp': ['umbral', 'resp', [[14.4, 6.2], [14.4, 8.5], [0, 8.5], [0, 6.2]], 'den'],
};

/** Insignias de orden: [número, U, V, conexiones, estilo]. */
export const INSIGNIAS: [string, number, number, string[], string?][] = [
  ['1', 1.8, -3.6, ['docs-parse']], ['2', 5.4, -3.6, ['parse-chunk']], ['3', 9.0, -3.6, ['chunk-embed']],
  ['4', 16.2, -2.1, ['embed-vec']], ['5', 9.9, -0.6, ['chunk-bm25']],
  ['6', 1.8, 2.6, ['u-reesc']], ['7', 5.4, 2.6, ['reesc-embq']], ['8', 9.0, 2.6, ['embq-acl']], ['9', 12.6, 2.6, ['acl-recup']],
  ['10', 14.4, 1.0, ['recup-bm25', 'recup-vec']], ['11', 16.2, 2.6, ['recup-rrf']], ['12', 18.0, 4.4, ['rrf-rerank']],
  ['13', 16.2, 6.2, ['rerank-umbral']], ['14', 12.6, 6.2, ['umbral-ctx']], ['15', 9.0, 6.2, ['ctx-mod']],
  ['16', 5.4, 6.2, ['mod-ver']], ['17', 1.8, 6.2, ['ver-resp']], ['18', 0, 4.4, ['resp-u']], ['✕', 7.2, 8.5, ['umbral-resp'], 'den'],
];

/** Color de la bola: y = la pregunta, c = datos y fragmentos, g = verificada, r = abstención. */
export type ColorBola = 'y' | 'c' | 'r' | 'g';
export interface Paso {
  r?: string; c?: ColorBola; ms?: number; log?: string | null; pie?: string; inv?: boolean;
  cand?: number; ctx?: number; abre?: boolean; rojo?: boolean; verde?: boolean; fin?: string;
  fase?: string; pregunta?: string; pausa?: number;   // rótulo de fase en la traza
  en?: IdNodo;                                         // trabajo dentro de una pieza, sin moverse
}
const P = (r: string, c: ColorBola, ms: number, log: string | null, x: Partial<Paso> = {}): Paso => ({ r, c, ms, log, ...x });

/** Tramo común a las dos preguntas: embedding, permisos, búsqueda híbrida, fusión y reranker. */
const CONSULTA = (): Paso[] => [
  P('reesc-embq', 'y', 550, 'embebe con el mismo modelo (prefijo query:)', { pie: 'La consulta se embebe con el mismo modelo que los documentos, con su prefijo de consulta. Mezclar modelos rompe la búsqueda.' }),
  P('embq-acl', 'y', 650, 'filtro obligatorio: tenant y grupo de la persona', { pie: 'Los permisos se aplican aquí, como filtro de la búsqueda. Una regla en el prompt no es un control de acceso.' }),
  P('acl-recup', 'y', 450, 'busca con las dos señales a la vez'),
  P('recup-bm25', 'y', 380, 'léxica: acierta códigos, siglas y nombres', { cand: 100, pie: 'Recuperación híbrida: BM25 acierta identificadores y nombres; los embeddings, las paráfrasis. Fallan en casos distintos.' }),
  P('recup-bm25', 'c', 280, null, { inv: true }),
  P('recup-vec', 'y', 380, 'densa: acierta paráfrasis y conceptos', { cand: 200 }),
  P('recup-vec', 'c', 280, null, { inv: true }),
  P('recup-rrf', 'c', 650, 'RRF, k = 60: suma 1/(60 + posición) en cada lista', { cand: 150, pie: 'La fusión RRF usa solo posiciones, así que no hace falta calibrar puntuaciones de escalas distintas.' }),
  P('rrf-rerank', 'c', 900, 'cross-encoder: lee consulta y fragmento juntos', { cand: 20, pie: 'El reranker es más preciso y más caro: por eso trabaja solo sobre los candidatos de la primera etapa.' }),
];

/** Guion de la traza simulada: se indexa una vez y después llegan dos preguntas. La segunda no tiene respuesta en el corpus. */
export const PREGUNTAS = ['¿y si es un portátil?', '¿la garantía cubre el agua?'];
export const GUION: Paso[] = [
  { fase: 'indexación' },
  P('docs-parse', 'c', 700, 'PDF, HTML y Office → Markdown con títulos y tablas', { pie: 'Indexación. El parsing pone el techo de calidad: lo que no se extrae bien no se puede recuperar.' }),
  P('parse-chunk', 'c', 700, 'trocea por secciones y guarda la ruta de títulos', { pie: 'El chunking decide la unidad que se busca. Corta por la estructura del documento y guarda de dónde viene cada trozo.' }),
  { en: 'chunk', ms: 900, log: 'antepone a cada fragmento 50–100 tokens que lo sitúan', pie: 'Recuperación contextual: un modelo antepone a cada fragmento un texto breve que lo sitúa en su documento (la capa cian).' },
  P('chunk-embed', 'c', 650, 'un vector por fragmento (prefijo passage:)'),
  P('embed-vec', 'c', 750, 'vectores y metadatos (fuente, fecha, permisos) en HNSW', { pie: 'Cada vector se guarda con sus metadatos: son la base de los filtros y de las citas.' }),
  P('chunk-bm25', 'c', 750, 'índice invertido sobre el mismo texto contextualizado', { pie: 'El mismo texto, con su contexto, entra también en un índice léxico BM25.' }),
  { fase: 'pregunta 1', pregunta: PREGUNTAS[0] },
  P('u-reesc', 'y', 750, '«¿y si es un portátil?» → «reembolso de un portátil devuelto»', { pie: 'Consulta. La pregunta de una conversación se reescribe para que se entienda sin el historial.' }),
  ...CONSULTA(),
  P('rerank-umbral', 'c', 750, 'mejor puntuación 0,91, por encima del umbral', { abre: true, pie: 'El mejor candidato supera el umbral del reranker: hay base para responder.' }),
  P('umbral-ctx', 'c', 650, '5 fragmentos; los más relevantes, al principio y al final', { cand: 5, ctx: .42, pie: 'Pocos fragmentos y bien ordenados: el modelo usa peor lo que queda en medio del contexto.' }),
  P('ctx-mod', 'y', 1100, 'documentos arriba, en XML con id y fuente; la pregunta al final', { pie: 'El modelo responde solo con las fuentes y cita cada afirmación. Si no está, debe decirlo.' }),
  P('mod-ver', 'y', 1300, '¿cada frase respaldada? ¿existe cada cita?', { pie: 'Antes de enseñarla se comprueba que cada afirmación está en las fuentes y que cada cita existe.' }),
  P('ver-resp', 'g', 600, 'fidelidad 3 de 3 · citas válidas', { verde: true }),
  P('resp-u', 'g', 900, '«15 días; el reembolso va a la tarjeta [2]»', { fin: '15 días, reembolso a la tarjeta [2]', pie: 'Respuesta con citas que la persona puede abrir y comprobar.' }),
  { fase: 'pregunta 2', pregunta: PREGUNTAS[1], pausa: 1400 },
  P('u-reesc', 'y', 650, '«¿la garantía cubre daños por agua?»', { pie: 'Segunda pregunta. El índice ya existe: solo corre la consulta.' }),
  ...CONSULTA(),
  P('rerank-umbral', 'c', 1100, 'mejor puntuación 0,12, por debajo del umbral', { rojo: true, cand: 0, pie: 'Ningún fragmento supera el umbral. No se llama al modelo con un contexto que no sirve.' }),
  P('umbral-resp', 'r', 1400, 'se abstiene: «No lo encuentro en las fuentes»', { pie: 'Abstenerse es una respuesta correcta. Inventar con un contexto insuficiente es el fallo.' }),
  P('resp-u', 'r', 900, 'y registra la pregunta como hueco del corpus', { fin: 'no lo encuentro en las fuentes', pie: 'La pregunta sin respuesta se registra: es trabajo pendiente para quien mantiene el contenido.' }),
];

/** Vuelta de la miniatura de /disciplinas/: una pregunta, de la persona a la respuesta. */
export const VUELTA_MINI = ['u-reesc', 'reesc-embq', 'embq-acl', 'acl-recup', 'recup-rrf', 'rrf-rerank', 'rerank-umbral', 'umbral-ctx', 'ctx-mod', 'mod-ver', 'ver-resp', 'resp-u'];

/** Líneas de la traza (las mismas en la vista estática y en la animación). */
export type LineaTraza = { fase: string; pregunta?: string } | { k: string; destino: IdNodo; texto: string; rojo?: boolean };
export function destinoDe(s: Paso): IdNodo {
  if (s.en) return s.en;
  const [a, b] = RUTAS[s.r!];
  return s.inv ? a : b;
}
/** Conexión a la que se atribuye un paso (su número de insignia). Un trabajo dentro del chunking cuenta como el paso 2. */
export const claveDe = (s: Paso) => s.en ? 'parse-chunk' : s.r!;
export const LINEAS_TRAZA: LineaTraza[] = GUION.flatMap((s): LineaTraza[] => {
  if (s.fase) return [{ fase: s.fase, pregunta: s.pregunta }];
  if (!s.log) return [];
  return [{ k: claveDe(s), destino: destinoDe(s), texto: s.log, rojo: s.rojo }];
});

/** Piezas que trata cada subpágina (se resaltan en el plano pequeño de su cabecera). Vacío = ninguna o todas. */
export const PIEZAS_PAGINA: Record<string, IdNodo[]> = {
  'que-es': ['modelo', 'contexto', 'recup'],
  ingesta: ['docs', 'parse'],
  chunking: ['chunk'],
  embeddings: ['embed', 'embq', 'vec'],
  indices: ['vec', 'bm25'],
  recuperacion: ['recup', 'bm25', 'vec', 'rrf'],
  'consultas-y-routing': ['reesc', 'embq'],
  'reranking-y-contexto': ['rerank', 'umbral', 'contexto'],
  generacion: ['modelo', 'resp'],
  'paradigmas-avanzados': ['chunk', 'umbral', 'verif'],
  'grafos-y-datos': ['bm25', 'vec', 'recup'],
  multimodal: ['docs', 'parse', 'embed'],
  agentico: ['modelo', 'recup'],
  evaluacion: ['verif', 'recup'],
  confianza: ['umbral', 'verif'],
  conocimiento: ['docs', 'vec'],
  seguridad: ['acl', 'docs', 'modelo'],
  fronteras: ['embed', 'vec', 'rerank'],
  'espanol-y-local': ['embed', 'bm25'],
  producto: ['usuario', 'resp'],
};
