// Textos y cifras de la portada /rag/ (TMP/rag/maqueta-rag.html). Cada cifra lleva su fuente primaria, comprobada;
// lo que la fuente no sostenía se ha corregido o quitado (registro en TMP/rag/cifras.md, fuera del repositorio).
// contenido/rag/index.md es la versión en texto de esta página (llms.txt, .md y embeddings).
import { F, type Fuente } from './fuentes';
import type { Familia } from '../familias';

export const LEAD = 'Darle al modelo, en el momento de responder, la información que no está en sus pesos. A finales de 2026 abarca un campo entero: ingesta, recuperación clásica, índices vectoriales, grafos, agentes que deciden qué buscar e ingeniería de contexto. Aquí lo tienes de los fundamentos al RAG agéntico, pieza a pieza y con fuentes.';

export const FORMULA = {
  nota: 'Mejorar la recuperación mueve mucho la calidad: con embeddings y BM25 contextuales más reranking, Anthropic redujo un 67 % los fallos de recuperación en sus pruebas.',
  fuente: F.contextual,
};

// ---------- Hero ----------
export const DESCRIPCION_PLANO = 'Arquitectura de referencia de un RAG. Arriba, la indexación: documentos, parsing, chunking con contexto y embeddings, que llenan un índice BM25 y un índice vectorial. Abajo, la consulta: la pregunta se reescribe, se embebe, se filtra por permisos, se busca en los dos índices, se fusiona con RRF y se reordena. Si el mejor candidato supera el umbral, pasa al contexto, al modelo y a la verificación, y vuelve una respuesta con citas. Si no, el sistema se abstiene. Cada pieza abre su ficha.';

export const DECISIONES: { n: string; t: string; ok?: boolean }[] = [
  { n: 'Parsing', t: 'Pone el techo de calidad. Ninguno de los 14 métodos evaluados en ParseBench fue fuerte a la vez en tablas, gráficos, fidelidad del contenido, formato y anclaje visual.' },
  { n: 'Chunking con contexto', t: 'Busca con trozos pequeños, entrega trozos grandes y antepón a cada uno el texto que lo sitúa en su documento.' },
  { n: 'Híbrida', t: 'BM25 y embeddings fallan en casos distintos. Juntos y fusionados con RRF son el punto de partida en producción.' },
  { n: 'Reranker y umbral', t: 'Afina el orden de lo recuperado, y su umbral permite decir «no hay información».' },
  { n: 'Pocos fragmentos, bien ordenados', t: 'Más contexto sube el ruido, el coste y la latencia.' },
  { n: 'Citas verificadas', t: 'Que cada cita exista y respalde su frase antes de enseñar la respuesta.', ok: true },
];
export const FUENTES_DECISIONES: Fuente[] = [F.parsebench, F.contextual, F.rrf, F.raguard];

export const PIE_PLANO = 'Arquitectura de referencia: indexación arriba, consulta abajo. La traza es simulada: las preguntas, el corpus, los tamaños de las listas (100 y 200 candidatos, 150 → 20 → 5) y las puntuaciones son de ejemplo. k = 60 es el valor del artículo original de RRF.';

// ---------- 01 · Tres frases ----------
export const TRES_FRASES: { h: string; p: string; fuentes: Fuente[] }[] = [
  { h: 'Para dar conocimiento, recuperar gana al ajuste fino',
    p: 'Comparado con el ajuste fino no supervisado para añadir conocimiento, el RAG ganó de forma consistente, con hechos vistos en el entrenamiento y con hechos nuevos. El ajuste fino queda para formato, estilo y comportamiento.',
    fuentes: [F.ovadia] },
  { h: 'Muchos fallos están antes del modelo',
    p: 'Contenido mal extraído, fragmentos sin contexto, el documento bueno que no llega a los primeros puestos. Varios de los siete puntos de fallo de un RAG ocurren antes de generar, y arreglar la recuperación suele mover más la calidad que cambiar de modelo.',
    fuentes: [F.barnett, F.contextual] },
  { h: 'Lo más simple que pase tu evaluación',
    p: 'Si el corpus cabe en unos 200.000 tokens (unas 500 páginas), prueba primero a meterlo entero en el prompt con prompt caching. Sube un peldaño solo cuando un fallo medido lo pida.',
    fuentes: [F.contextual, F.agentes] },
];

// ---------- 02 · Ocho capas ----------
export interface Capa { n: string; f: Familia; q: string; d: string; paginas: string[] }
export const CAPAS: Capa[] = [
  { n: 'Conocimiento', f: 'ex', q: 'Qué fuentes existen', d: 'Documentos, bases de datos, APIs, la web y la memoria del propio agente.', paginas: ['rag/ingesta', 'rag/grafos-y-datos'] },
  { n: 'Indexación', f: 'cap', q: 'Cómo se vuelven buscables', d: 'Parsing, chunking, embeddings, índices léxicos y grafos.', paginas: ['rag/chunking', 'rag/embeddings', 'rag/indices'] },
  { n: 'Recuperación', f: 'cx', q: 'Cómo se encuentra lo relevante', d: 'Densa, léxica, híbrida, por grafo, con SQL o con búsqueda agéntica.', paginas: ['rag/recuperacion'] },
  { n: 'Refinado', f: 'cap', q: 'Cómo se filtra y se ordena', d: 'Reranking, compresión y deduplicación.', paginas: ['rag/reranking-y-contexto'] },
  { n: 'Generación', f: 'ag', q: 'Cómo se usa', d: 'Prompt, grounding, citas y abstención.', paginas: ['rag/generacion', 'rag/confianza'] },
  { n: 'Control', f: 'ct', q: 'Quién decide cuándo y qué buscar', d: 'Pipeline fijo, router, agente o multiagente.', paginas: ['rag/consultas-y-routing', 'rag/agentico'] },
  { n: 'Contexto', f: 'cx', q: 'Cómo se gestiona la ventana', d: 'Memoria, compactación y prompt caching, a lo largo del tiempo.', paginas: ['docs/contexto/index', 'disciplinas/context-engineering'] },
  { n: 'Calidad', f: 'ok', q: 'Cómo se mide y se opera', d: 'Evaluación, observabilidad, seguridad y coste.', paginas: ['rag/evaluacion', 'rag/produccion', 'rag/seguridad'] },
];
export const CAPA_INICIAL = 2;

// ---------- 04 · Escalera de madurez ----------
export interface Nivel { n: string; a: string; cuando: string; f: Familia; fuente?: Fuente }
export const NIVELES: Nivel[] = [
  { n: 'Sin RAG', a: 'Todo el corpus en el prompt, con prompt caching', cuando: 'Siempre primero, si el corpus cabe (unos 200.000 tokens) y cambia poco.', f: 'cx', fuente: F.contextual },
  { n: 'Denso simple', a: 'Embeddings y top-k', cuando: 'Para un prototipo.', f: 'cap' },
  { n: 'Híbrido', a: 'BM25 y denso con RRF, y filtros de metadatos', cuando: 'Fallos con identificadores, nombres o siglas.', f: 'cx' },
  { n: '+ Reranker', a: 'Reranker y small-to-big', cuando: 'Ruido en los primeros resultados o respuestas incompletas.', f: 'cap' },
  { n: '+ Contexto', a: 'Recuperación contextual o late chunking', cuando: 'Fragmentos que pierden el sujeto.', f: 'cx' },
  { n: '+ Consultas', a: 'Transformación de consultas y router', cuando: 'Preguntas conversacionales, compuestas o de varias fuentes.', f: 'cap' },
  { n: '+ Corrección', a: 'Bucle correctivo: evaluar y reintentar', cuando: 'Fidelidad crítica o recuperaciones fallidas frecuentes.', f: 'ok' },
  { n: 'Agente', a: 'Agente con varias herramientas de recuperación', cuando: 'Varios saltos, fuentes heterogéneas o preguntas abiertas.', f: 'ag' },
  { n: 'GraphRAG', a: 'Grafos o árboles de resúmenes (RAPTOR)', cuando: 'Preguntas globales o relacionales que fallan, y medidas.', f: 'cx' },
  { n: 'Multiagente', a: 'Orquestador y subagentes de investigación', cuando: 'Tareas amplias y paralelizables donde la calidad justifica unas 15 veces más tokens que un chat.', f: 'ag', fuente: F.multiagente },
];
export const NIVEL_INICIAL = 2;

// ---------- 05 · Recuperación ----------
export const CONTEXTUAL: [string, number][] = [['Embeddings contextuales', 35], ['+ BM25 contextual', 49], ['+ reranking', 67]];
/** 1 = acierta, 0 = falla, .5 = irregular. */
export const MATRIZ: [string, number, number][] = [
  ['Paráfrasis («coche» / «automóvil»)', 1, 0], ['Identificadores (TS-999, SKU)', 0, 1], ['Nombres raros, siglas nuevas', .5, 1],
  ['Consultas conceptuales largas', 1, .5], ['Consulta en otro idioma', 1, 0], ['Fuera del dominio del modelo', 0, 1],
];
export const RRF = { k: 60, a: 3, b: 7 };
export const rrf = (a: number, b: number, k = RRF.k) => 1 / (k + a) + 1 / (k + b);

// ---------- 06 · Cascada ----------
export const CASCADA: { t: string; d: string; k: string; f: Familia }[] = [
  { t: 'Recall', d: 'BM25 y denso, con filtros', k: 'cientos', f: 'cx' },
  { t: 'Precisión', d: 'Reranker cross-encoder', k: 'decenas', f: 'cap' },
  { t: 'Contexto', d: 'Padres o vecinos, sin duplicados, ordenados', k: 'unos pocos', f: 'cx' },
  { t: 'Generación', d: 'Respuesta con citas', k: 'una respuesta', f: 'ag' },
];

// ---------- 07 · Chunking ----------
export const FRASES = ['Condiciones de devolución.', 'Puedes devolver un producto en 30 días.', 'Electrónica: 15 días.', 'Ropa: 30 días.', 'El reembolso va a la tarjeta.', 'Para pedirlo, entra en Mis pedidos.', 'Elige el pedido y pulsa Devolver.', 'Recibirás una etiqueta de envío.'];
export const FRASE_CLAVE = 2;
/** Esquema cualitativo (sin escala): 2 = alta, 1 = media, 0 = baja. */
export const TAMANOS: { n: string; grupo: number; precision: 0 | 1 | 2; contexto: 0 | 1 | 2; t: string }[] = [
  { n: 'pequeño · una frase', grupo: 1, precision: 2, contexto: 0, t: 'Preciso, pero sin sujeto: «15 días» ya no dice de qué.' },
  { n: 'mediano · un párrafo', grupo: 3, precision: 1, contexto: 1, t: 'El equilibrio habitual para preguntas factuales: cada trozo conserva su tema y su sujeto.' },
  { n: 'grande · la sección', grupo: 8, precision: 0, contexto: 2, t: 'Todo el contexto, pero el vector promedia temas, ocupa ventana y sube la latencia.' },
];
export const TAMANO_INICIAL = 1;
export const NIVEL_CUALITATIVO = ['baja', 'media', 'alta'];
export const LATENCIA_CHUNK = { texto: 'Con 30 peticiones a la vez, el tiempo al primer token pasó de unos 2 s con fragmentos de 256 tokens a unos 7,1 s con fragmentos de 1.024.', fuente: F.nvidia };
export const DESACOPLAR: { n: string; t: string }[] = [
  { n: 'Contextual', t: 'antepone 50–100 tokens que sitúan el trozo en su documento.' },
  { n: 'Late chunking', t: 'embebe el documento entero y corta después.' },
  { n: 'Multirrepresentación', t: 'busca por un resumen o por preguntas y entrega el original.' },
];

// ---------- 08 · Orden ----------
export const ORDEN: { v: string; t: string; fuente: Fuente }[] = [
  { v: '21,3 % → 44,8 %', t: 'de las afirmaciones recuperan al menos un documento engañoso al pasar de 1 a 5 documentos', fuente: F.raguard },
  { v: '3,6 s → 7,9 s', t: 'de tiempo al primer token al subir el top-k de 4 a 10, con 40 peticiones a la vez y sin reranker', fuente: F.nvidia },
  { v: 'Pregunta al final', t: 'Documentos largos arriba, en etiquetas con su fuente, y la pregunta al final: en pruebas de Anthropic, la calidad de la respuesta mejoró hasta un 30 %', fuente: F.contextoLargo },
];

// ---------- 09 · Agéntico ----------
export const AGENTICO: [string, string, string][] = [
  ['Control', 'Fijo, del desarrollador', 'Dinámico, del modelo'], ['Recuperaciones', '1', '0 a N'],
  ['Fuentes', 'Normalmente un índice', 'Índices, SQL, APIs, web, ficheros, MCP'], ['Verificación', 'Opcional, externa', 'Integrada: evalúa y vuelve a buscar'],
  ['Latencia y coste', 'Bajos y predecibles', 'Altos y variables'], ['Fallo típico', 'No encuentra y alucina', 'Bucles, deriva, coste desbocado'],
];
export const TARJETAS_AGENTICO: { h: string; p: string; fuente: Fuente }[] = [
  { h: 'La lección de los agentes de código',
    p: 'El equipo de Claude Code probó bases vectoriales locales para buscar en el código. Ganaron glob y grep, guiados por el modelo: los índices se quedaban viejos y los permisos se complicaban. En código importan los símbolos exactos, y la estructura de ficheros ya hace de índice.',
    fuente: F.claudeCode },
  { h: 'El recuperador sigue importando',
    p: 'Con un corpus fijo, GPT-5 acertó el 55,9 % de las preguntas con BM25 como recuperador y el 70,1 % con Qwen3-Embedding-8B, y con menos búsquedas. Incluso con modelos frontera, la calidad del recuperador mueve el resultado.',
    fuente: F.browsecomp },
];

// ---------- 10 · Árbol ----------
export const ARBOL: { q: string; r: string; nivel: string }[] = [
  { q: '¿Cabe el corpus en el contexto (unos 200.000 tokens) y cambia poco?', r: 'Contexto largo con prompt caching. Sin RAG.', nivel: 'Nivel 0' },
  { q: '¿Los datos son estructurados (tablas, métricas)?', r: 'Text-to-SQL o una capa semántica como herramienta.', nivel: 'Datos estructurados' },
  { q: '¿Los documentos son muy visuales (escaneos, gráficos, diapositivas)?', r: 'Parsing con un modelo de visión o recuperación visual tipo ColPali.', nivel: 'Multimodal' },
  { q: '¿Las preguntas son globales sobre todo el corpus?', r: 'GraphRAG global o LazyGraphRAG, RAPTOR o resúmenes precalculados.', nivel: 'Nivel 8' },
  { q: '¿Es código o texto con símbolos exactos que cambia a menudo?', r: 'Búsqueda agéntica con grep y lectura de ficheros, con búsqueda semántica de apoyo.', nivel: 'Búsqueda agéntica' },
  { q: '¿Son preguntas de varios saltos o combinan varias fuentes?', r: 'Un agente con varias herramientas de recuperación.', nivel: 'Nivel 7' },
  { q: '¿Necesitas latencia baja con mucho volumen?', r: 'Pipeline fijo, sin bucles, con caché y modelos pequeños.', nivel: 'Niveles 2–4' },
];
export const ARBOL_FINAL = { h: 'Híbrida + reranker', p: 'Preguntas de un solo hecho: búsqueda híbrida con reranker y recuperación contextual (niveles 2–4).' };
export const ARBOL_SIEMPRE = 'Y siempre: filtros de permisos en la recuperación. Valida con tu conjunto de evaluación.';

// ---------- 11 · Seguridad ----------
export const TRIFECTA_TEXTO: Record<number, string> = {
  3: 'Las tres a la vez: una instrucción escondida en un documento puede leer datos privados y enviarlos fuera. Rompe al menos una: sin herramientas de salida o con confirmación humana.',
  2: 'Dos de tres: es lo máximo que admite la regla de dos de Meta, y aun así no basta por sí sola. Para Meta, cambiar estado (borrar, comprar) cuenta igual que comunicar hacia fuera.',
  1: 'Con una sola propiedad, una inyección tiene poco que robar o poco por donde salir.',
  0: 'Sin ninguna de las tres, una inyección no tiene qué robar ni por dónde sacarlo.',
};
export const CHECKLIST = [
  'Permisos aplicados en la recuperación, con tests automáticos por rol.',
  'Índices o particiones separados por sensibilidad y por cliente.',
  'Control de quién escribe en el corpus y registro de procedencia.',
  'Contenido recuperado marcado como no confiable y clasificador de inyección.',
  'Agente que lee contenido externo sin herramientas de escritura, o con confirmación humana.',
  'Sin renderizar enlaces ni imágenes externas generados por el modelo.',
  'Embeddings tratados como datos sensibles: se pueden invertir.',
  'Límites de coste y de pasos por sesión.',
  'Red teaming periódico con documentos envenenados.',
];
export const FUENTES_TRIFECTA: Fuente[] = [F.willison, F.reglaDeDos];
export const FUENTES_CHECKLIST: Fuente[] = [F.owaspVectores, F.vec2text, F.reglaDeDos];

// ---------- 12 · Confianza ----------
export const CONFIANZA: { s: string; a: string; f: Familia }[] = [
  { s: 'Contexto insuficiente', a: 'Recuperar otra vez, pedir aclaración o abstenerse', f: 'ct' },
  { s: 'Afirmaciones sin respaldo', a: 'Regenerar solo con lo respaldado o quitar esas frases', f: 'ag' },
  { s: 'Alta incertidumbre', a: 'Avisar o derivar a una persona', f: 'hu' },
  { s: 'Todo verificado', a: 'Responder con citas', f: 'ok' },
];
export const SUFICIENCIA: { v: string; t: string }[] = [
  { v: '35–62 %', t: 'de respuestas correctas de modelos punteros aun con contexto insuficiente' },
  { v: '93 %', t: 'de acierto del autorater de Google al clasificar si un contexto basta para responder' },
  { v: '55,4 %', t: 'de las instancias de MuSiQue tienen contexto insuficiente de partida' },
];
export const FUENTES_CONFIANZA: Fuente[] = [F.suficiente, F.suficienteBlog];

// ---------- 13 · Antipatrones ----------
export const ANTIPATRONES: [string, string][] = [
  ['Saltarse la evaluación', 'Ajustar por intuición o con cinco preguntas.'], ['Solo vectores', 'Sin BM25 fallan códigos, nombres y siglas.'],
  ['Más fragmentos «por si acaso»', 'Sube coste, latencia y ruido, y empeora la respuesta.'], ['Permisos en el prompt', 'No son un control de acceso.'],
  ['Confiar en lo recuperado', 'Inyecciones y corpus envenenado.'], ['Embeber tablas fila a fila', 'Los datos estructurados se consultan.'],
  ['Prefijos olvidados', 'O modelos distintos al indexar y al consultar.'], ['GraphRAG por moda', 'Indexación cara sin preguntas que lo justifiquen.'],
  ['Agentes para todo', 'Coste variable donde bastaba un pipeline.'], ['Ignorar el parsing', 'Tablas rotas que ningún reranker arregla.'],
  ['No versionar el índice', 'Imposible reproducir o comparar.'], ['Benchmarks de fabricante', 'Compara siempre con tus datos.'],
];

// ---------- 14 · Cifras ----------
export const CIFRAS: { v: string; t: string; fuente: Fuente }[] = [
  { v: '67 %', t: 'menos fallos de recuperación (top-20) con embeddings y BM25 contextuales más reranking', fuente: F.contextual },
  { v: '17–33 %', t: 'de alucinaciones en herramientas jurídicas comerciales con RAG cuyos proveedores decían evitarlas', fuente: F.legal },
  { v: '59,0 → 18,3', t: 'nDCG@10 del modelo líder de MTEB al pasar a BRIGHT, donde encontrar el documento exige razonar', fuente: F.bright },
  { v: '≈ 15×', t: 'más tokens que un chat en un sistema multiagente de investigación', fuente: F.multiagente },
  { v: '13,6 → 43,1 %', t: 'de acierto al elegir herramienta recuperando solo las descripciones relevantes', fuente: F.ragMcp },
  { v: '> 60 %', t: 'de las veces GPT-4o adoptó un dato erróneo recuperado aunque sabía la respuesta correcta', fuente: F.clashEval },
  { v: '150.000 → 2.000', t: 'tokens en un flujo al presentar los servidores MCP como una API de código', fuente: F.codigoMcp },
  { v: '81 %', t: 'de respuestas erróneas o rechazadas de GPT-4-Turbo con recuperación, en una muestra de 150 preguntas', fuente: F.financeBench },
];

// ---------- 15 · Lecturas ----------
export const LECTURAS: { titulo: string; nota: string; url: string }[] = [
  { titulo: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', nota: 'Lewis et al., 2020 · donde nace el término', url: F.lewis.url },
  { titulo: 'Introducing Contextual Retrieval', nota: 'Anthropic, 2024 · el escalón 35/49/67', url: F.contextual.url },
  { titulo: 'Retrieval-Augmented Generation for Large Language Models: A Survey', nota: 'Gao et al., 2023 · naive, advanced y modular', url: F.gao.url },
  { titulo: 'Seven Failure Points When Engineering a RAG System', nota: 'Barnett et al., 2024 · los fallos reales', url: F.barnett.url },
  { titulo: 'Sufficient Context', nota: 'Google Research, ICLR 2025 · relevante no basta: tiene que ser suficiente', url: F.suficiente.url },
  { titulo: 'On the Theoretical Limitations of Embedding-Based Retrieval', nota: 'Google DeepMind, ICLR 2026 · el techo de un solo vector', url: F.limit.url },
];

export const dominio = (url: string) => new URL(url).hostname.replace(/^www\./, '');
