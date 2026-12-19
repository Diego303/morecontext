// Plan de la sección /harness/: las dieciséis subpáginas en orden. El título y la URL salen del contenido
// (contenido/harness/*.md); aquí solo el orden, el icono y la frase corta de la tarjeta del mapa.
// Una tarjeta solo enlaza si su página existe y está publicada (CLAUDE.md, regla 7).
export interface PlanPagina { slug: string; titulo: string; frase: string; icono: string }

export const MAPA: PlanPagina[] = [
  { slug: 'que-es', titulo: 'Qué es un harness', frase: 'Definiciones, qué incluye y por qué cambia el resultado.', icono: 'agente' },
  { slug: 'anatomia', titulo: 'Anatomía', frase: 'Las catorce piezas, agrupadas en capas.', icono: 'piezas' },
  { slug: 'construir', titulo: 'Cómo construir uno', frase: 'Siete caminos y un procedimiento paso a paso.', icono: 'construir' },
  { slug: 'contexto-y-memoria', titulo: 'Contexto y memoria', frase: 'Compactación, memoria en capas y caché.', icono: 'tanque' },
  { slug: 'herramientas-mcp-skills', titulo: 'Herramientas, MCP y skills', frase: 'Interfaz agente-ordenador, tool search, MCP como código, skills.', icono: 'tecla' },
  { slug: 'subagentes-y-multiagente', titulo: 'Subagentes y multiagente', frase: 'Patrones de coordinación y cuándo volver a un solo bucle.', icono: 'subagentes' },
  { slug: 'tareas-largas', titulo: 'Tareas largas', frase: 'Inicializador, planner-generator-evaluator, estado fuera de la ventana.', icono: 'disco' },
  { slug: 'verificacion-y-evals', titulo: 'Verificación y evals', frase: 'Graders, pass^k, guides y sensors, revisión.', icono: 'podio' },
  { slug: 'seguridad', titulo: 'Seguridad', frase: 'Contención, sandbox, permisos, inyección y riesgos de MCP.', icono: 'escudo' },
  { slug: 'costes', titulo: 'Costes', frase: 'De dónde sale el coste de una tarea y qué palancas lo bajan.', icono: 'monitor' },
  { slug: 'el-harness-caduca', titulo: 'El harness caduca', frase: 'Piezas que se añadieron y luego sobraron, y cómo revisarlas.', icono: 'reloj' },
  { slug: 'benchmarks-y-adopcion', titulo: 'Benchmarks y adopción', frase: 'Qué miden los benchmarks de agentes y qué dicen del harness.', icono: 'barras' },
  { slug: 'estandares-abiertos', titulo: 'Estándares abiertos', frase: 'MCP, AGENTS.md y skills: lo que se comparte entre harnesses.', icono: 'estandar' },
  { slug: 'patrones', titulo: 'Patrones y antipatrones', frase: 'Patrones, antipatrones y reglas, cada uno con su fuente.', icono: 'pares' },
  { slug: 'galeria', titulo: 'Galería', frase: 'Dieciséis harnesses explicados y comparados.', icono: 'rejilla' },
  { slug: 'fuentes', titulo: 'Fuentes', frase: 'Todas las fuentes de la sección, por tema.', icono: 'hoja' },
];
