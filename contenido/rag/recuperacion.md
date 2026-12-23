---
titulo: Recuperación híbrida
descripcion: "Por qué combinar búsqueda léxica y por vectores, cómo fusionar listas con RRF, qué aportan los filtros y la recuperación dispersa aprendida, y la cascada en cuatro etapas de los buscadores industriales."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 7
glifo: bifurca
tags: [rag, recuperacion, busqueda-hibrida]
relacionados: ["[[roadmap/30-contexto-y-rag/03-busqueda-hibrida]]", "[[recetas/busqueda-hibrida-con-bm25]]", "[[recetas/fusionar-rankings-con-rrf]]", "[[glosario/busqueda-hibrida]]", "[[glosario/rrf]]"]
consultas:
  - "combinar búsqueda por palabras y por significado"
  - "la búsqueda semántica falla con códigos de producto"
  - "fusionar dos listas de resultados con escalas distintas"
---

La [[glosario/busqueda-hibrida|búsqueda híbrida]], léxica y por vectores fusionadas, es el punto de partida razonable para un RAG en producción: las dos señales fallan en casos distintos y se cubren entre sí. En las pruebas de Anthropic, añadir [[glosario/bm25|BM25]] a los *embeddings* contextuales llevó la reducción de fallos de recuperación del 35 % al 49 % ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), 2024). Detrás de la fusión van los filtros, el reranker y el resto de la cascada.

## Por qué dos señales

La búsqueda densa compara [[glosario/embeddings|embeddings]] ([[rag/embeddings]]): acierta cuando la consulta y el texto dicen lo mismo con palabras distintas. La léxica, con BM25, cuenta términos exactos: acierta cuando la clave está en una palabra concreta que el modelo de embeddings diluye. La tabla resume dónde suele fallar cada una. Es una guía cualitativa: compruébala con tus consultas.

| Caso | Denso (embeddings) | Léxico (BM25) |
|---|---|---|
| Paráfrasis («coche» / «automóvil») | Acierta | Falla |
| Identificadores («error TS-999», un SKU, «artículo 14.3 b») | Falla a menudo | Acierta |
| Nombres propios raros, siglas nuevas | Irregular | Acierta |
| Consultas conceptuales largas | Acierta | Irregular |
| Consulta en otro idioma | Acierta si el modelo es multilingüe | Falla |
| Fuera del dominio del modelo | Degrada | Robusto |

Basta con una sola señal cuando tus consultas son de un único tipo: un buscador de referencias de pieza vive bien con BM25, y un asistente de preguntas abiertas sobre textos redactados puede vivir con vectores. Si dudas, mide las dos por separado con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] antes de fusionar. Si BM25 te resulta nuevo, la lección [[roadmap/30-contexto-y-rag/03-busqueda-hibrida]] lo explica en cinco minutos y monta el recuperador completo.

## Recuperación contextual, por escalones

Muchos fragmentos no dicen de qué hablan: «los ingresos crecieron un 3 %» no nombra empresa ni trimestre. La [[glosario/recuperacion-contextual|recuperación contextual]] de Anthropic pide a un modelo que escriba, para cada fragmento, un contexto breve que lo sitúe en su documento, y lo antepone al fragmento tanto en el índice de vectores como en el de BM25. El prefijo suele tener entre 50 y 100 tokens ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).

Midieron el porcentaje de fragmentos relevantes que no aparecen entre los 20 primeros (1 − [[glosario/recall-at-k|recall@20]]), con la media de bases de código, ficción, papers de arXiv y artículos científicos:

| Configuración | Fallos en el top 20 | Reducción frente a embeddings simples |
|---|---|---|
| Embeddings simples | 5,7 % | |
| Embeddings contextuales | 3,7 % | 35 % |
| Embeddings y BM25 contextuales | 2,9 % | 49 % |
| Lo anterior más reranking | 1,9 % | 67 % |

Cada escalón se suma al anterior: el 67 % corresponde a los tres juntos. Otros detalles del mismo artículo: los embeddings de Gemini y Voyage fueron los más eficaces de los que probaron; pasar al modelo los 20 primeros fragmentos funcionó mejor que pasar 10 o 5; y el reranker (el de Cohere) partió de 150 candidatos para quedarse con 20. El coste de generar los contextos se contiene con [[glosario/prompt-caching|prompt caching]], porque el documento se envía una vez por fragmento y se lee de caché a partir del segundo.

El mismo artículo da la salida opuesta: si tu base de conocimiento cabe en unos 200.000 tokens (unas 500 páginas), prueba antes a meterla entera en el prompt, sin recuperar nada. Esa decisión está en [[rag/decidir]]. El código de la recuperación contextual, con la caché del documento, está en [[cursos/rag-a-fondo/03-recuperar-bien]].

> [!aviso] Datos de un experimento de 2024
> Las cifras son de septiembre de 2024, con los modelos de entonces y los conjuntos de datos de Anthropic. Sirven para ver el orden de magnitud de cada escalón. Cuánto gana tu sistema solo lo dice tu propio conjunto de evaluación.

## Dispersa aprendida

Entre BM25 y los vectores densos hay una tercera familia. Los modelos de recuperación dispersa aprendida asignan un peso a cada término del vocabulario y añaden términos que no aparecen en el texto pero están relacionados con él: expanden el documento. El resultado se sirve con un índice invertido, igual que BM25, y se puede leer: ves qué términos pesan y cuánto.

- **[[glosario/busqueda-dispersa-aprendida|SPLADE]]** es la referencia de la familia. Su segunda versión obtuvo en 2021 resultados del estado del arte en BEIR, un banco de pruebas con dominios para los que el modelo no se entrenó ([SPLADE v2](https://arxiv.org/abs/2109.10086)).
- **ELSER** (*Elastic Learned Sparse EncodeR*) es el modelo disperso de Elastic, y [[herramientas/opensearch|OpenSearch]] ofrece su propia búsqueda *neural sparse*. Si ya usas uno de esos motores, es la forma más directa de probar la familia.
- **BGE-M3** hace recuperación densa, multivector y dispersa con un solo modelo, en más de 100 idiomas y con entradas de hasta 8.192 tokens ([M3-Embedding](https://arxiv.org/abs/2402.03216)).
- **doc2query** es la alternativa clásica: un modelo genera, antes de indexar, las preguntas que cada documento podría responder y las añade al texto, que luego se indexa con BM25 normal ([Document Expansion by Query Prediction](https://arxiv.org/abs/1904.08375), 2019).

Encaja cuando quieres la robustez del índice invertido con algo de comprensión del significado, o cuando necesitas explicar por qué salió un resultado. A cambio, la indexación es más cara que la de BM25: hay que pasar cada fragmento por un modelo, y con doc2query, además, generar texto.

## Fusionar con RRF

Tienes dos listas ordenadas cuyas puntuaciones no se pueden comparar: un coseno de 0,8 y un BM25 de 12,3 no significan nada juntos. La **Reciprocal Rank Fusion** ([[glosario/rrf|RRF]]) usa solo la posición de cada documento en cada lista:

```text
RRF(d) = Σ  1 / (k + posición_r(d))     para cada lista r en la que aparece d;  k = 60
```

Un documento que sale tercero en BM25 y séptimo en la búsqueda densa suma 1/63 + 1/67 ≈ 0,0308. El método es de Cormack, Clarke y Büttcher, que fijaron k = 60 en un estudio piloto y escribieron que ese valor era casi óptimo, pero que la elección no era crítica ([Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf), SIGIR 2009). Funciona igual con tres o más listas. La ficha del artículo está en [[biblioteca/reciprocal-rank-fusion]].

| Método de fusión | Ventaja | Inconveniente |
|---|---|---|
| RRF | Sin calibración, robusto, un solo parámetro | Ignora cuánta confianza tenía cada lista |
| Suma ponderada de puntuaciones normalizadas (min-max, z-score) | Puede superar a RRF si se calibra | El peso óptimo depende del modelo y del corpus |
| Fusión basada en la distribución de puntuaciones (DBSF) | Normaliza con estadísticas de cada lista | Menos estándar |
| Reranker sobre la unión de las listas | Lo más preciso | Coste y latencia extra |

Elastic comparó las dos primeras con BM25, su modelo ELSER y otros modelos, sobre un subconjunto de BEIR. La combinación lineal calibrada dio mejor [[glosario/ndcg|nDCG@10]] medio que RRF, pero con resultados menos consistentes entre conjuntos de datos, y el peso óptimo variaba mucho de un conjunto a otro y de un modelo a otro. Para superar a RRF les bastaron unas 40 consultas anotadas, según el conjunto. Su conclusión fue usar RRF como opción que funciona sin ajustes ([Improving information retrieval in the Elastic Stack: Hybrid retrieval](https://www.elastic.co/search-labs/blog/improving-information-retrieval-elastic-stack-hybrid), julio de 2023). Empieza por RRF y pasa a la suma ponderada solo si tienes consultas etiquetadas y un eval que lo justifique.

La receta [[recetas/fusionar-rankings-con-rrf]] lo implementa en Python, con pesos por lista y la fusión nativa de Qdrant y pgvector.

## Filtros y auto-recuperación

Los **filtros duros** acotan el espacio antes de puntuar: cliente o *tenant*, permisos, idioma, fecha de vigencia, versión del producto. Se aplican siempre en la consulta al índice, desde tu código, con los [[glosario/metadatos|metadatos]] guardados en cada fragmento. Si filtras después de recuperar el top-k, puedes quedarte con muy pocos resultados, o con ninguno, cuando los mejores eran de otro cliente.

> [!peligro] Los permisos no se confían al modelo
> Un modelo puede olvidar un filtro o recibir una [[glosario/inyeccion-de-prompt|inyección]] que le pida quitarlo. El *tenant* y los permisos salen de la sesión del usuario y los pone tu código en cada consulta. Cómo hacerlo en un sistema [[glosario/multi-tenant|multi-tenant]]: [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]].

La **auto-recuperación** ([[glosario/self-query|*self-query*]]) pide a un modelo que traduzca la pregunta en dos partes: el texto que hay que buscar y un filtro estructurado. «Contratos firmados en 2025 con proveedores de Madrid» se convierte en una búsqueda semántica sobre «contratos con proveedores» más `{año: 2025, ciudad: Madrid}`. Es útil cuando los usuarios mezclan condiciones exactas en lenguaje natural; esta y otras transformaciones de la pregunta están en [[rag/consultas-y-routing]]. El filtro que propone el modelo es una ayuda a la búsqueda; los filtros de seguridad se añaden después, siempre.

El **refuerzo temporal** (*boosting*) penaliza los documentos antiguos o prefiere la versión vigente de una norma o un manual. Sirve cuando el corpus acumula versiones y la pregunta casi siempre se refiere a la actual.

## Otras señales

La recuperación no se agota en texto contra texto. Según el dato, conviene otra vía:

- **Multivector**, con [[glosario/interaccion-tardia|interacción tardía]] (ColBERT, PLAID): un vector por token y puntuación MaxSim. Compara la consulta y el documento con más detalle que un solo vector por fragmento, a cambio de mucho más almacenamiento y de un motor que lo soporte.
- **Grafos y entidades**, cuando la pregunta recorre relaciones («qué proveedores comparten filial con…»): [[glosario/graphrag|GraphRAG]] y sus variantes ([[rag/grafos-y-datos]]).
- **SQL y APIs**: los datos estructurados se consultan con SQL o con la API que los sirve. Un total de ventas sale de una consulta exacta.
- **Búsqueda web**, con un servicio de búsqueda o la herramienta nativa del proveedor del modelo.
- **Herramientas de fichero**: grep, glob y lectura de archivos, que es como los agentes de código exploran un repositorio. Cuándo esto sustituye al índice está en [[rag/agentico]].

## La cascada

Los buscadores industriales trabajan por etapas, y un RAG serio copia el patrón. Cada etapa reduce la lista y gasta más por candidato que la anterior.

| Etapa | Qué hace | Cuántos candidatos | Cómo se evalúa |
|---|---|---|---|
| 1. Recall | Híbrida, BM25 y densa, con filtros duros | Cientos | Recall@k sobre la lista completa |
| 2. Precisión | [[glosario/cross-encoder\|Cross-encoder]] u otro reranker sobre los candidatos | Decenas | nDCG o [[glosario/mrr\|MRR]] en las primeras posiciones |
| 3. Contexto | Ampliar a padres o vecinos, quitar duplicados, ordenar, comprimir | Unos pocos | Calidad de la respuesta al variar el contexto |
| 4. Generación | Respuesta con citas | Una respuesta | [[glosario/fidelidad\|Fidelidad]] y citas correctas |

Como referencia publicada, Anthropic recuperó 150 candidatos y pasó 20 al modelo tras el reranker. Tus números dependen de la latencia que te puedas permitir y de lo que diga tu eval.

**La etapa 1 limita todo lo demás.** Ningún reranker recupera lo que la primera etapa no trajo, así que mide su recall@k por separado y antes que nada: si el fragmento correcto no está entre los candidatos, mejorar el reranker no sirve de nada. La etapa 2 y la 3 están en [[rag/reranking-y-contexto]]; cómo medir cada etapa, en [[rag/evaluacion]].

> [!consejo] Para practicarlo
> Implementa la fusión en [[recetas/fusionar-rankings-con-rrf]] y comprueba con tus consultas qué casos de la tabla de arriba arregla. Después sigue la lección [[cursos/rag-a-fondo/03-recuperar-bien]], que añade reranking y recuperación contextual paso a paso.

## Ver también

- [[rag/anatomia]]: dónde encaja la recuperación en el sistema completo.
- [[rag/reranking-y-contexto]]: la etapa siguiente, de los candidatos al contexto.
- [[rag/evaluacion]]: cómo medir el recall de la primera etapa.
- [[recetas/busqueda-hibrida-con-bm25]]: híbrida en Python, de principio a fin.
- [[recetas/busqueda-hibrida-con-qdrant]]: la misma idea sobre una base vectorial abierta.
- [[rag/indices]]: cómo busca por dentro el índice de vectores y qué base elegir.
