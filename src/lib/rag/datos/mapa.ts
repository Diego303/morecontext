// Mapa de la sección /rag/: una tarjeta por subpágina, en su orden. La tarjeta solo enlaza si la página existe y
// está publicada (MapaSeccion.astro). El título publicado manda sobre el de aquí.
export interface EntradaMapa { slug: string; titulo: string; frase: string; glifo: string }

const m = (slug: string, titulo: string, glifo: string, frase: string): EntradaMapa => ({ slug, titulo, glifo, frase });

export const MAPA: EntradaMapa[] = [
  m('que-es', 'Qué es RAG', 'hojas', 'Memoria paramétrica y no paramétrica, de 2017 a 2026, y cuándo conviene frente al ajuste fino o el contexto largo.'),
  m('anatomia', 'Anatomía', 'capas', 'Las ocho capas, los dos pipelines y los puntos donde falla en producción.'),
  m('ingesta', 'Ingesta y parsing', 'escaner', 'Tipos de fuente, parsers, metadatos, conectores y búsqueda federada.'),
  m('chunking', 'Chunking', 'lonchas', 'Estrategias de troceado, parámetros de partida, late chunking y contexto antepuesto.'),
  m('embeddings', 'Embeddings', 'nube', 'Familias, MTEB con criterio, prefijos, Matryoshka, cuantización y ajuste.'),
  m('indices', 'Índices y bases vectoriales', 'hnsw', 'HNSW, IVF, PQ y DiskANN, filtros y qué base elegir.'),
  m('recuperacion', 'Recuperación híbrida', 'bifurca', 'Densa, léxica y dispersa; fusión RRF; la cascada en cuatro etapas.'),
  m('consultas-y-routing', 'Consultas y routing', 'cruce', 'Reescritura, HyDE, step-back, descomposición y enrutado.'),
  m('reranking-y-contexto', 'Reranking y contexto', 'embudo', 'Rerankers, MMR, cuánto contexto, en qué orden y cómo comprimirlo.'),
  m('generacion', 'Generación y citas', 'respuesta', 'Prompt robusto, formas de citar, abstención y verificación.'),
  m('paradigmas-avanzados', 'Paradigmas avanzados', 'ciclo', 'RAPTOR, Self-RAG, CRAG, Adaptive-RAG, FLARE y CAG.'),
  m('grafos-y-datos', 'Grafos y datos', 'grafo', 'GraphRAG, LazyGraphRAG, HippoRAG, text-to-SQL y cuándo no usarlos.'),
  m('multimodal', 'Multimodal', 'imagen', 'ColPali y la familia Col*, ViDoRe, audio y vídeo.'),
  m('agentico', 'RAG agéntico', 'bucle', 'Del pipeline al bucle, búsqueda agéntica, deep research y herramientas.'),
  m('evaluacion', 'Evaluación', 'podio', 'Métricas, juez calibrado, conjunto propio y evaluación en producción.'),
  m('confianza', 'Alucinación y confianza', 'lista', 'Detección de alucinaciones y política de respuesta según la confianza.'),
  m('conocimiento', 'Gestión del conocimiento', 'reloj', 'Contexto suficiente, vigencia, conflictos entre fuentes y gobierno del corpus.'),
  m('seguridad', 'Seguridad', 'candado', 'Inyección indirecta, envenenamiento, patrones de diseño y checklist.'),
  m('produccion', 'Producción', 'monitor', 'Arquitectura en tres planos, latencia, coste y el índice vivo.'),
  m('decidir', 'Cómo decidir', 'balanza', 'Escalera, árbol de decisión, patrones por caso de uso y antipatrones.'),
  m('fronteras', 'Fronteras', 'horizonte', 'LIMIT, BRIGHT, MUVERA, recuperación generativa y tool retrieval.'),
  m('sectores', 'Por sectores', 'rejilla', 'Legal, salud, finanzas, ciencia, código, soporte y sector público.'),
  m('espanol-y-local', 'Español y local', 'portatil', 'Modelos y BM25 en español, RAG en el dispositivo y privacidad.'),
  m('producto', 'Producto y negocio', 'persona', 'Citas y confianza, interfaz, roles, coste por consulta y AI Act.'),
  m('fuentes', 'Fuentes', 'hoja', 'Todas las referencias de la sección, con la fecha en que se comprobaron.'),
];
