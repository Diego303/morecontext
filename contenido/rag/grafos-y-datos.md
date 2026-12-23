---
titulo: Grafos y datos estructurados
descripcion: "Cuándo ayudan los grafos y cuándo no: GraphRAG local, global y DRIFT, LazyGraphRAG, LightRAG y HippoRAG, cómo consultar un grafo, y text-to-SQL y capa semántica para datos tabulares."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 12
glifo: grafo
tags: [rag, graphrag, sql]
relacionados: ["[[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]", "[[glosario/graphrag]]", "[[glosario/multi-hop]]", "[[sistemas/asistente-de-datos-con-mcp]]"]
consultas:
  - "preguntas sobre los temas de miles de informes"
  - "consultar una base de datos con lenguaje natural"
  - "cuándo compensa montar un grafo de conocimiento"
---

Los grafos ayudan en dos situaciones concretas: preguntas que encadenan relaciones entre entidades y preguntas globales sobre todo el corpus. Fuera de ellas, cuestan más y pueden rendir peor. GraphRAG-Bench (ICLR 2026) lo midió con tareas de dificultad creciente: en la recuperación de hechos sencillos, el RAG básico igualó o superó a los sistemas con grafo, y la ventaja de los grafos apareció en el razonamiento complejo, los resúmenes de contexto y la generación creativa ([When to use Graphs in RAG](https://arxiv.org/abs/2506.05690)). Con los datos tabulares pasa algo parecido: viven en una base de datos y se consultan, sin convertirlos en *embeddings*. Monta un grafo cuando tu [[rag/evaluacion|conjunto de evaluación]] tenga preguntas de esos tipos que fallan con [[rag/recuperacion|recuperación híbrida]].

## Por qué grafos

- **Varios saltos.** «¿Qué proveedores del fabricante del componente X tienen sede en la UE?» encadena relaciones que nunca aparecen juntas en un mismo fragmento. Son las preguntas [[glosario/multi-hop|multi-hop]].
- **Preguntas globales.** «¿Cuáles son los temas principales de estos 10.000 informes?» No hay un fragmento que lo responda, y un top-k devuelve trozos sueltos.
- **Desambiguar y consolidar.** La misma entidad aparece escrita de cien formas; el grafo la reúne en un nodo.
- **Explicar.** El camino recorrido en el grafo justifica la respuesta.

En los cuatro casos, el valor está en relaciones que el texto deja implícitas. Si tus preguntas se responden con uno o dos fragmentos bien elegidos, el grafo añade coste sin añadir nada.

## Microsoft GraphRAG

[[glosario/graphrag|GraphRAG]] (Edge et al., Microsoft, [arXiv 2404.16130](https://arxiv.org/abs/2404.16130)) construye el índice con un modelo de lenguaje, en cinco pasos:

1. Trocear el corpus en unidades de texto.
2. Extraer con el modelo entidades, relaciones y afirmaciones.
3. Construir el grafo y partirlo en comunidades jerárquicas con un algoritmo de detección de comunidades como Leiden.
4. Escribir con el modelo un informe resumen de cada comunidad, en cada nivel.
5. Embeber las descripciones de entidades, las unidades de texto y los informes.

La [documentación de GraphRAG](https://microsoft.github.io/graphrag/query/overview/) describe cuatro modos de consulta:

| Modo | Para qué | Cómo |
|---|---|---|
| Local | Preguntas sobre entidades concretas | Combina entidades y relaciones del grafo con fragmentos del texto original |
| Global | Preguntas sobre todo el corpus | *Map-reduce* sobre los informes de comunidad: respuestas parciales y una síntesis final. Caro |
| DRIFT | Locales con más amplitud | Usa la información de las comunidades para convertir la pregunta en subpreguntas de seguimiento |
| Básico | Comparar | RAG vectorial simple sobre los fragmentos |

En el artículo, con corpus de alrededor de un millón de tokens y un modelo como juez en comparaciones por pares, las variantes globales ganaron al RAG vectorial en exhaustividad entre el 72 % y el 83 % de las comparaciones según el conjunto, y también en diversidad. El RAG vectorial dio las respuestas más directas. Usar solo los resúmenes de las comunidades de más arriba requirió más de un 97 % menos de tokens por consulta que resumir el texto original, con una pérdida de calidad moderada.

El coste está en la indexación: el modelo lee todo el corpus y resume cada comunidad en cada nivel. Microsoft ha publicado dos formas de rebajarlo:

- **Selección dinámica de comunidades** (noviembre de 2024): un modelo puntúa qué informes son relevantes antes del *map-reduce*. En sus pruebas, sobre 50 preguntas globales, la calidad fue similar y el coste total en tokens bajó un 77 % de media ([GraphRAG: improving global search via dynamic community selection](https://www.microsoft.com/en-us/research/blog/graphrag-improving-global-search-via-dynamic-community-selection/)).
- **LazyGraphRAG** (noviembre de 2024): indexa sin modelo de lenguaje, extrayendo conceptos y sus coocurrencias con procesamiento de lenguaje clásico, y deja todo el uso del modelo para el momento de la consulta. Según Microsoft, su coste de indexación es igual al del RAG vectorial y el 0,1 % del de GraphRAG completo, logra una calidad comparable a la búsqueda global en preguntas globales con un coste de consulta más de 700 veces menor, y con el 4 % de ese coste supera a todos los métodos que compararon ([LazyGraphRAG](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/)).

> [!aviso] Cifras del propio autor
> Los resultados de GraphRAG, de la selección dinámica y de LazyGraphRAG son de Microsoft, con sus datos y con un modelo como juez. Sirven para ver qué cambia cada técnica. Si dudas, compara con [[rag/recuperacion|recuperación híbrida]] y [[rag/reranking-y-contexto|reranker]] en tu propio conjunto.

## Otras variantes

| Sistema | Idea clave | Dónde encaja |
|---|---|---|
| [LightRAG](https://arxiv.org/abs/2410.05779) (HKU, 2024) | Grafo de entidades con recuperación en dos niveles, entidades concretas y temas, y actualización incremental | Simple y barato de mantener |
| [HippoRAG](https://arxiv.org/abs/2405.14831) (NeurIPS 2024) y [HippoRAG 2](https://arxiv.org/abs/2502.14802) (ICML 2025) | Extracción abierta de tripletas y PageRank personalizado desde las entidades de la pregunta; la versión 2 integra los pasajes en el grafo | Varios saltos y memoria asociativa |
| [KAG](https://arxiv.org/abs/2409.13731) | Razonamiento lógico guiado por el grafo y un esquema | Dominios profesionales con reglas |
| [G-Retriever](https://arxiv.org/abs/2402.07630), [GNN-RAG](https://arxiv.org/abs/2405.20139) | Redes neuronales de grafos que recuperan subgrafos | Grafos de conocimiento que ya existen |
| Graphiti ([Zep](https://arxiv.org/abs/2501.13956)) | Grafo temporal para la memoria de agentes | Hechos que cambian con el tiempo |
| [[herramientas/neo4j\|Neo4j]] GraphRAG, Memgraph, FalkorDB | Bases de grafos con búsqueda vectorial y Cypher | Integración en empresa |

HippoRAG 2 nace de un problema que sus autores midieron: los RAG con estructura mejoraban en dar sentido a un corpus y en asociar ideas, pero rendían bastante por debajo del RAG estándar en memoria factual básica. Su versión mejora a la vez en los tres tipos de tarea. GraphRAG-Bench comparó además los grafos que construye cada sistema: el de HippoRAG 2 es mucho más denso, con un grado medio de 8,75 en su conjunto de novelas frente a 1,48 en el de GraphRAG de Microsoft, y los autores atribuyen a esa densidad una mejor conectividad y cobertura de la información.

## El coste también está en la consulta

El grafo no solo encarece la indexación. GraphRAG-Bench midió cuántos tokens mete cada sistema en el prompt: la búsqueda global de GraphRAG llegó hasta unos 40.000 tokens, [[herramientas/lightrag|LightRAG]] rondó los 10.000 y HippoRAG 2 se quedó en torno a 1.000. Además, el prompt crece con la dificultad: en la búsqueda global pasó de unos 7.800 a 40.000 tokens de las tareas más sencillas a las más complejas. Los autores advierten de que ese exceso mete información redundante y baja la relevancia del contexto.

Mídelo antes de comprometerte:

1. **Empieza por un subconjunto** del corpus y unas decenas de preguntas de los tipos que justifican el grafo.
2. **Anota el coste de indexar** ese subconjunto, en llamadas al modelo y en tiempo, y extrapólalo al corpus entero.
3. **Compara la respuesta y el coste por consulta** con tu RAG híbrido, en las mismas preguntas.
4. **Piensa en las actualizaciones.** Cada documento nuevo obliga a extraer entidades y, en GraphRAG, a rehacer informes de comunidad; LightRAG se diseñó con actualización incremental.

## Cómo consultar un grafo

- **Texto a Cypher o SPARQL.** El modelo traduce la pregunta a una consulta del grafo. Es preciso si el esquema es conocido y frágil con esquemas grandes.
- **Recorrido desde entidades semilla.** Encontrar las entidades de la pregunta por similitud y expandir unos pocos saltos.
- **PageRank personalizado** desde esas entidades, como HippoRAG.
- **Resúmenes de comunidades**, como la búsqueda global de GraphRAG.
- **Un agente sobre el grafo**, con herramientas del tipo `buscar_entidad`, `vecinos` o `camino_entre`. [Think-on-Graph](https://arxiv.org/abs/2307.07697) (ICLR 2024) hace que el modelo recorra el grafo paso a paso. El bucle general está en [[rag/agentico]].

## Datos tabulares: se consultan

Una tabla de pedidos, un inventario o un cuadro de métricas viven en una base de datos. Embeber sus filas da respuestas aproximadas a preguntas que tienen una respuesta exacta: el modelo recibe cinco filas parecidas y suma de cabeza. Hay cinco formas de hacerlo bien:

1. **[[glosario/text-to-sql|Text-to-SQL]].** El modelo recibe el esquema, con tablas, columnas, descripciones y valores de ejemplo, y genera SQL. Ayudan un esquema documentado, ejemplos [[glosario/few-shot|few-shot]] recuperados por similitud, validar el SQL antes de ejecutarlo, una conexión de solo lectura y un límite de filas. Los bancos de prueba de referencia son [Spider](https://arxiv.org/abs/1809.08887) y [BIRD](https://arxiv.org/abs/2305.03111).
2. **Capa semántica.** Métricas definidas de antemano, con herramientas como dbt, Cube o LookML, que el agente consulta en vez de escribir SQL libre. «Ingresos» significa lo mismo cada vez, y se cometen menos errores de negocio.
3. **RAG de esquema.** Con miles de tablas, primero se recuperan las relevantes, por similitud con sus descripciones, y después se genera el SQL solo con ellas.
4. **Híbrido.** «¿Qué dice el contrato del cliente con más ventas?» mezcla una cifra y un documento. Lo resuelve un agente con dos herramientas, SQL y búsqueda documental.
5. **Tablas dentro de documentos.** Se indexa una descripción de la tabla y se entrega la tabla completa, en Markdown o HTML ([[rag/ingesta]]).

Antes de dejar que el modelo escriba SQL, prueba herramientas con parámetros, consultas fijas que escribes tú y en las que el modelo solo rellena los argumentos. Es la opción más segura. La lección [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]] implementa las dos con sus límites, y [[sistemas/asistente-de-datos-con-mcp]] monta un servidor [[glosario/mcp|MCP]] de solo lectura sobre una base de datos.

> [!peligro] Solo lectura, siempre
> La barrera de verdad es una conexión de base de datos que solo puede leer, con un usuario que solo ve las tablas permitidas. Una comprobación sobre el texto del SQL generado no basta.

## Cuándo sí y cuándo no

- **Sí:** dominios con entidades y relaciones ricas (investigación, cumplimiento, cadenas de suministro, biomedicina), preguntas globales sobre un corpus y necesidad de explicar el camino de la respuesta.
- **No:** preguntas frecuentes, manuales, preguntas factuales de un solo salto y corpus que cambian a diario. Ahí la búsqueda híbrida con reranker es más barata y suele rendir igual o mejor.
- **Intermedio:** extraer entidades como [[glosario/metadatos|metadatos]] y usarlas como filtros o para ampliar la consulta, sin construir un grafo completo.

Es el nivel 8 de la escalera de [[rag/decidir]], y el antipatrón «GraphRAG por moda» describe lo que pasa cuando se monta sin preguntas que lo pidan.

> [!consejo] Para practicarlo
> La lección [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]] monta text-to-SQL con barreras de solo lectura y explica cuándo pasar a un grafo o a un agente.

## Ver también

- [[rag/decidir]]: en qué nivel de la escalera entra un grafo.
- [[rag/agentico]]: el agente que combina SQL, grafo y búsqueda documental.
- [[rag/multimodal]]: cuando la información está en la imagen de la página.
- [[rag/paradigmas-avanzados]]: [[glosario/raptor|RAPTOR]], la otra forma de responder preguntas globales.
- [[rag/sectores]]: normas que se citan entre sí, informes financieros y otros casos por sector.
- [[glosario/graphrag]]
- [[herramientas/microsoft-graphrag]] y [[herramientas/lightrag]]: dos implementaciones abiertas.
- [[sistemas/asistente-de-datos-con-mcp]]
