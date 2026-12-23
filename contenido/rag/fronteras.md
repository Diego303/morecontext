---
titulo: Fronteras de la recuperación
descripcion: "Lo que la investigación de 2024 a 2026 ha cambiado: el techo de un solo vector, recuperar razonando, MUVERA, recuperación generativa, conocimiento en parámetros y contextos que se exploran con código."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 21
glifo: horizonte
tags: [rag, investigacion]
relacionados: ["[[glosario/interaccion-tardia]]", "[[glosario/divulgacion-progresiva]]", "[[glosario/llamada-programatica]]", "[[docs/herramientas/06-llamada-programatica]]"]
consultas:
  - "límite matemático de la búsqueda por un solo vector"
  - "recuperar documentos cuando encontrarlos exige razonar"
  - "investigación reciente sobre recuperación aumentada"
---

La investigación de 2024 a 2026 ha cambiado tres ideas de partida. Un solo vector por documento tiene un techo matemático, así que la búsqueda híbrida y el reranking dejan de ser un extra. Muchas preguntas reales exigen razonar para encontrar el documento, y los modelos de *embeddings* que lideran las clasificaciones fallan en ellas. Y meter texto en el prompt ya no es la única forma de dar conocimiento al modelo: hay quien lo guarda en sus parámetros y quien deja que el agente explore el contexto con código. Cada apartado dice su madurez: **producción** si ya se usa en sistemas reales, **prometedor** si hay implementaciones pero falta experiencia, e **investigación** si de momento vive en artículos.

## El techo de un vector

*Madurez: resultado teórico; sus consecuencias ya se aplican en producción.*

Google DeepMind demostró que el número de combinaciones de documentos que un modelo de un solo vector puede devolver entre los primeros está limitado por la dimensión del vector. Lo comprobó con LIMIT, un conjunto de consultas sencillas del tipo «¿a quién le gustan las manzanas?», en el que fallan los modelos punteros ([On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038), ICLR 2026). El resumen está en [[rag/embeddings]]. Lo que cambia en la práctica:

- **Las consultas que combinan condiciones** («documentos que mencionan A y B, pero no C») son las más expuestas. Si tus usuarios preguntan así, sepáralas en filtros o en subpreguntas ([[rag/consultas-y-routing]]).
- **La [[glosario/busqueda-hibrida|búsqueda híbrida]] gana otro argumento.** [[glosario/bm25|BM25]] y los modelos multivector no tienen el mismo límite ([[rag/recuperacion]]).
- **El reranking con [[glosario/cross-encoder|cross-encoder]] y la [[glosario/busqueda-agentica|búsqueda agéntica]]** tampoco dependen de un único producto escalar ([[rag/reranking-y-contexto]], [[rag/agentico]]).
- **Más dimensiones ayudan**, porque el límite crece con la dimensión del vector, pero no eliminan el problema.

## Recuperar razonando

*Madurez: prometedor; ya hay modelos abiertos, con más coste por consulta.*

BRIGHT fue el primer banco de pruebas de recuperación en el que encontrar el documento exige razonar: 1.384 consultas reales de economía, psicología, matemáticas o programación, como buscar la documentación que resuelve una duda de código entendiendo la lógica de las funciones. El modelo líder de [[glosario/mteb|MTEB]], que sacaba 59,0 de nDCG@10, bajó a 18,3, y razonar de forma explícita sobre la consulta mejoró la recuperación hasta 12,2 puntos ([BRIGHT](https://arxiv.org/abs/2407.12883)). Cuatro respuestas de la comunidad:

| Enfoque | Ejemplo | Idea |
|---|---|---|
| Reescribir razonando | Un modelo que razona antes de buscar | Convierte la pregunta en la descripción del documento que la resolvería |
| Recuperador entrenado para razonar | [ReasonIR-8B](https://arxiv.org/abs/2504.20595) (Meta, 2025) | Datos sintéticos difíciles con negativos engañosos; 29,9 de nDCG@10 en BRIGHT sin reranker y 36,9 con él |
| Reranker que razona | [ReasonRank](https://arxiv.org/abs/2508.07050) (ACL 2026) | Reranker por listas entrenado con ajuste supervisado y aprendizaje por refuerzo; según sus autores, con mucha menos latencia que un reranker que razona documento a documento |
| Recuperador que sigue instrucciones | [Promptriever](https://arxiv.org/abs/2409.11136) (2024) | Un *bi-encoder* que obedece instrucciones como «relevante solo si es anterior a 2022»; +14,3 de p-MRR en FollowIR |

Importa en soporte técnico avanzado, investigación científica, matemáticas, código y medicina. En preguntas frecuentes y documentación sencilla no compensa: cada paso de razonamiento es una llamada más antes de devolver nada. La versión barata ya está a tu alcance: pide a un modelo que reescriba la pregunta antes de buscar y mide si sube tu [[glosario/recall-at-k|recall@k]].

## MUVERA: multivector al coste de un vector

*Madurez: producción en algunas bases vectoriales.*

Los modelos multivector, como ColBERT para texto o [[glosario/colpali|ColPali]] para páginas, guardan un vector por token o por parche y comparan con [[glosario/interaccion-tardia|interacción tardía]]. Son más precisos y mucho más caros de indexar y buscar. [[glosario/muvera|MUVERA]], de Google, convierte cada conjunto de vectores en uno solo de tamaño fijo cuyo producto interno aproxima la similitud multivector, con garantías teóricas. Así la primera etapa usa un índice ANN normal, y la similitud multivector exacta solo se calcula sobre los candidatos ([MUVERA](https://arxiv.org/abs/2405.19504), [blog de Google Research](https://research.google/blog/muvera-making-multi-vector-retrieval-as-fast-as-single-vector-search/), junio de 2025).

Según sus autores, en BEIR consigue de media un 10 % más de *recall* con un 90 % menos de latencia que las implementaciones multivector anteriores. [[herramientas/weaviate|Weaviate]] lo ofrece como compresión de multivectores y [[herramientas/qdrant|Qdrant]] lo incluye en FastEmbed ([Weaviate](https://docs.weaviate.io/weaviate/configuration/compression/multi-vectors), [FastEmbed](https://qdrant.tech/documentation/fastembed/fastembed-postprocessing/)). Dónde encaja en un RAG visual está en [[rag/multimodal]].

## Recuperación generativa

*Madurez: investigación.*

La [[glosario/recuperacion-generativa|recuperación generativa]] quita el índice: un modelo genera directamente el identificador del documento relevante. El trabajo fundacional es DSI, *Differentiable Search Index*, que codifica todo el corpus en los parámetros de un Transformer y supera en sus pruebas a recuperadores de doble codificador ([Tay et al., NeurIPS 2022](https://arxiv.org/abs/2202.06991)).

- **A favor**: un solo modelo, sin base vectorial, que se integra con el modelo de lenguaje.
- **En contra**: añadir documentos exige reentrenar, cuesta escalar a corpus grandes y que cambian, y el decodificado restringido a identificadores válidos tiene sus límites.

Para un sistema con documentos que cambian cada semana, hoy no es una opción. Vigílalo si tu corpus es estable y muy grande.

## Conocimiento en parámetros

*Madurez: investigación, salvo CAG.*

Otra línea mete el conocimiento dentro del modelo en lugar de en el prompt:

| Método | Mecanismo | Madurez |
|---|---|---|
| [Parametric RAG](https://arxiv.org/abs/2501.15915) (Su et al., 2025) | Cada documento se convierte por adelantado en parámetros de la red, con [[glosario/fine-tuning\|ajuste fino]] ligero; al consultar se cargan los de los documentos recuperados | Investigación; caro de entrenar y de almacenar |
| [DyPRAG](https://arxiv.org/abs/2503.23895) (2025) | Un traductor ligero convierte los documentos en parámetros al vuelo | Investigación |
| [KBLaM](https://arxiv.org/abs/2410.10450) (Microsoft) | Los hechos de una base de conocimiento entran como pares clave-valor en una atención rectangular de coste lineal | Investigación con código abierto |
| [[glosario/cag\|CAG]] | Precarga el corpus y reutiliza la [[glosario/kv-cache\|caché KV]] | Práctico en corpus pequeños ([[rag/paradigmas-avanzados]]) |

KBLaM integró más de 10.000 tripletas en un modelo de 8.000 millones de parámetros con una ventana de 8.000 tokens, en una sola GPU A100 de 80 GB, y permite actualizar la base sin reentrenar. Un estudio sistemático de octubre de 2025 matiza el entusiasmo: el RAG paramétrico no supera de forma consistente al RAG con texto, pero mejora la fidelidad cuando hay [[glosario/conflicto-de-conocimiento|conflictos de conocimiento]] y aguanta mejor el ruido de la recuperación. Lo mejor fue combinar los dos ([Tang et al., 2025](https://arxiv.org/abs/2510.12668)).

## El contexto como entorno

*Madurez: producción en la llamada programática, que la API de Claude ofrece sin cabecera beta; prometedor en el resto.*

La tendencia de 2025 y 2026 es tratar el contexto como un entorno que el agente explora con código y herramientas. Recuperar ya afecta también a herramientas, habilidades, memorias y al propio prompt. Cinco piezas:

- **Código como interfaz.** Con la [[glosario/llamada-programatica|llamada programática]], el modelo escribe código que llama a las herramientas, filtra y agrega en un [[glosario/sandbox|sandbox]], y solo el resultado entra en el contexto ([[docs/herramientas/06-llamada-programatica]]). Presentar los servidores MCP como una API de código sigue la misma idea ([[rag/agentico]]).
- **Recursive Language Models.** El prompt largo se carga como una variable en un entorno de ejecución, y el modelo escribe código para inspeccionarlo, trocearlo y llamarse a sí mismo sobre los trozos. Procesa entradas hasta dos órdenes de magnitud mayores que su ventana, con un coste por consulta comparable al de las alternativas, y su versión entrenada, RLM-Qwen3-8B, mejora un 28,3 % de media a Qwen3-8B ([Zhang, Kraska y Khattab, 2025](https://arxiv.org/abs/2512.24601)).
- **Contextos que evolucionan.** ACE trata el prompt de sistema y la memoria como un manual que se acumula y se refina con generación, reflexión y curación. Identifica dos fallos de los optimizadores de prompts: el sesgo de brevedad, que resume hasta perder lo útil, y el colapso del contexto, que reescribe hasta borrar el detalle. Con actualizaciones pequeñas y estructuradas, mejoró un 10,6 % en tareas de agente y un 8,6 % en finanzas ([Agentic Context Engineering](https://arxiv.org/abs/2510.04618), ICLR 2026).
- **Cómputo en tiempo de inactividad.** Letta y UC Berkeley proponen que el agente aproveche el tiempo entre interacciones para reorganizar su contexto y anticipar preguntas. En sus pruebas, necesitó unas 5 veces menos cómputo al consultar para la misma precisión, y funciona mejor cuanto más predecibles son las preguntas ([Sleep-time Compute](https://arxiv.org/abs/2504.13171)). Anthropic llama *dreaming* a una idea parecida: repasar los registros para corregir errores de la memoria y escribir notas nuevas ([Components of agent memory](https://www.anthropic.com/engineering/components-of-agent-memory)).
- **[[glosario/divulgacion-progresiva|Divulgación progresiva]].** Primero un índice ligero de nombres y descripciones, y el detalle solo cuando hace falta. Es RAG aplicado al conocimiento operativo del agente, y la búsqueda de herramientas es su caso más claro ([[rag/agentico]]).

Para un RAG, la lección de ACE y del cómputo en inactividad es la misma: la memoria y las instrucciones aprendidas se gestionan como una base de conocimiento, con altas, bajas y cambios, y el trabajo caro se hace antes de que llegue la pregunta.

## Evaluar con un corpus controlado

*Madurez: producción como práctica de evaluación.*

En un RAG agéntico no basta con medir el resultado final: si el agente acierta o falla, no sabes si fue por el modelo o por el buscador. BrowseComp-Plus fija un corpus verificado por personas para separar las dos cosas. Con BM25, GPT-5 acertó el 55,9 %; con Qwen3-Embedding-8B como recuperador, subió al 70,1 % y con menos búsquedas ([BrowseComp-Plus](https://arxiv.org/abs/2508.06600)). Incluso con modelos de frontera, el recuperador mueve mucho el resultado. Haz lo mismo con tu sistema: congela un corpus, cambia una pieza cada vez y mide ([[rag/evaluacion]]).

## Protocolos

*Madurez: producción.*

Cuatro estándares abiertos ordenan cómo llega el conocimiento a los agentes:

- **[[glosario/mcp|MCP]]**: herramientas y datos para el modelo ([[docs/estandares/01-mcp-2026-07-28]]).
- **[[glosario/skill|Agent Skills]]**: conocimiento procedimental empaquetado en carpetas que se cargan por divulgación progresiva ([[docs/estandares/04-agent-skills-y-agents-md]]).
- **[[glosario/a2a|A2A]]**: comunicación entre agentes de distintos proveedores ([[docs/estandares/03-a2a]]).
- **OpenTelemetry GenAI**: trazas estándar de agentes y modelos ([[docs/produccion/04-opentelemetry-genai]]).

Cómo encajan en un *harness* está en [[harness/estandares-abiertos]].

## Líneas a vigilar

- **Modelos de lenguaje como recuperadores.** Varios de los primeros de MTEB parten de un modelo de lenguaje: Qwen3-Embedding se construye sobre los modelos base de Qwen3 ([[rag/embeddings]]).
- **Más cómputo al recuperar** cuando la consulta es difícil: rerankers y recuperadores que piensan más según la pregunta.
- **Aprendizaje por refuerzo para enseñar a buscar**, como en Search-R1 ([[rag/agentico]]).
- **Cuantización extrema de vectores**, como [[glosario/rabitq|RaBitQ]] y sus sucesores ([[rag/indices]]).
- **Bancos de pruebas más realistas**: BRIGHT, LIMIT, FollowIR, ViDoRe V3 y BrowseComp-Plus.

> [!consejo] Para practicarlo
> Prueba la llamada programática con un caso pequeño en [[docs/herramientas/06-llamada-programatica]]: compara los tokens que entran en el contexto con y sin ella.

## Ver también

- [[rag/embeddings]]: el techo de un vector, desde el lado de elegir modelo.
- [[rag/agentico]]: búsqueda agéntica, BrowseComp-Plus y búsqueda de herramientas.
- [[rag/paradigmas-avanzados]]: CAG y las técnicas que ya se usan.
- [[rag/multimodal]]: ColPali y la familia multivector.
- [[glosario/interaccion-tardia]]
- [[glosario/llamada-programatica]]
