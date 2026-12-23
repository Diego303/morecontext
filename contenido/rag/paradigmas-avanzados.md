---
titulo: Paradigmas avanzados
descripcion: "Técnicas que añaden decisión, iteración y autocrítica al RAG lineal: recuperación contextual, RAPTOR, Self-RAG, CRAG, Adaptive-RAG, FLARE, recuperación iterativa y CAG, con cuándo merece la pena cada una."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 11
glifo: ciclo
tags: [rag, avanzado]
relacionados: ["[[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]", "[[glosario/recuperacion-contextual]]", "[[glosario/contexto-largo]]", "[[rag/agentico]]"]
consultas:
  - "el sistema recupera aunque la pregunta no lo necesite"
  - "evaluar lo recuperado y corregir antes de responder"
  - "árbol de resúmenes para preguntas sobre un libro entero"
---

El RAG lineal tiene tres límites: recupera siempre, aunque la pregunta no lo necesite; recupera una sola vez, aunque la pregunta pida varios saltos, y confía en lo que recupera sin comprobarlo. Las técnicas de esta página añaden decisión, iteración, autocrítica o una indexación mejor. Casi todas cuestan llamadas a un modelo, en la indexación o en cada consulta, así que súbelas de una en una y solo cuando tu evaluación muestre el fallo que resuelven: corresponden a los niveles 4, 6 y 8 de la escalera de [[rag/decidir]].

## Mapa de técnicas

Las que deciden cuándo recuperar, iteran o se corrigen a sí mismas:

| Técnica | Año | Problema | Mecanismo |
|---|---|---|---|
| [Self-RAG](https://arxiv.org/abs/2310.11511) (Asai et al.) | 2023 | Recupera sin necesidad y no verifica | Tokens de reflexión entrenados: si recuperar, si el pasaje es relevante, si la frase está respaldada y si la respuesta es útil |
| [CRAG](https://arxiv.org/abs/2401.15884) (Yan et al.) | 2024 | Recuperación de mala calidad | Un evaluador ligero clasifica lo recuperado como correcto, incorrecto o ambiguo; si falla, busca en la web |
| [Adaptive-RAG](https://arxiv.org/abs/2403.14403) (Jeong et al.) | 2024 | Una sola estrategia para todas las preguntas | Un clasificador de complejidad elige entre no recuperar, un paso o varios |
| [FLARE](https://arxiv.org/abs/2305.06983) (Jiang et al.) | 2023 | Textos largos | Recupera cuando la frase que va a escribir tiene tokens de baja confianza |
| [IRCoT](https://arxiv.org/abs/2212.10509) (Trivedi et al.) | 2022 | Preguntas de varios saltos | Intercala pasos de [[glosario/cadena-de-pensamiento\|cadena de pensamiento]] y recuperaciones |
| [ITER-RETGEN](https://arxiv.org/abs/2305.15294), [Self-Ask](https://arxiv.org/abs/2210.03350) | 2022–2023 | Preguntas de varios saltos | Lo que se ha generado guía la siguiente recuperación |
| [Speculative RAG](https://arxiv.org/abs/2407.08223) (Wang et al.) | 2024 | Latencia y calidad | Un modelo pequeño redacta borradores con subconjuntos de documentos y uno grande los verifica |

Las que indexan o leen mejor:

| Técnica | Año | Problema | Mecanismo |
|---|---|---|---|
| [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) (Anthropic) | 2024 | Fragmentos sin contexto | Un modelo antepone a cada fragmento un texto que lo sitúa, antes de embeber y de indexar en BM25 |
| [RAPTOR](https://arxiv.org/abs/2401.18059) (Sarthi et al.) | 2024 | Preguntas que piden una visión de conjunto | Árbol de resúmenes por agrupamiento recursivo; se busca en todos los niveles |
| [REPLUG](https://arxiv.org/abs/2301.12652), [In-Context RALM](https://arxiv.org/abs/2302.00083) | 2023 | Modelos de caja negra | Los documentos se anteponen a la entrada, sin tocar los pesos del modelo |
| [RankRAG](https://arxiv.org/abs/2407.02485) (Yu et al.) | 2024 | Recuperador y lector separados | Un mismo modelo ajustado para reordenar el contexto y generar la respuesta |
| [LongRAG](https://arxiv.org/abs/2406.15319) (Jiang et al.) | 2024 | Fragmentación excesiva | Unidades de recuperación de unos 4.000 tokens con un lector de contexto largo |
| [MemoRAG](https://arxiv.org/abs/2409.05591) (Qian et al.) | 2024 | Necesidades de información implícitas | Una memoria global del corpus genera pistas para recuperar |
| [CAG](https://arxiv.org/abs/2412.15605) (Chan et al.) | 2024 | La complejidad de un RAG en un corpus pequeño | Precarga el corpus en el contexto y reutiliza la [[glosario/kv-cache\|caché KV]] |
| [[glosario/graphrag\|GraphRAG]] y variantes | 2024–2025 | Relaciones y preguntas globales | Grafo de entidades y resúmenes por comunidades ([[rag/grafos-y-datos]]) |

Speculative RAG ilustra el tipo de ganancia que se publica: en PubHealth mejoró la exactitud hasta un 12,97 % y redujo la latencia un 50,83 % frente a un RAG convencional, según sus autores ([Wang et al., ICLR 2025](https://arxiv.org/abs/2407.08223)). Son resultados en conjuntos de investigación y con el pipeline de cada paper; tómalos como orden de magnitud.

La [[glosario/recuperacion-contextual|recuperación contextual]] es la más fácil de adoptar de la lista: no cambia el pipeline de consulta, solo la indexación. Sus resultados, escalón a escalón, están en [[rag/recuperacion]], y cómo se genera el contexto, en [[rag/chunking]].

## RAPTOR

[[glosario/raptor|RAPTOR]] construye un árbol de resúmenes sobre el corpus para responder preguntas que ningún fragmento suelto contiene ([Sarthi et al., 2024](https://arxiv.org/abs/2401.18059)):

1. Trocea en fragmentos cortos, de unos 100 tokens sin partir frases, y embébelos. Es el nivel 0.
2. Agrupa los fragmentos parecidos con modelos de mezcla gaussiana sobre los vectores reducidos con UMAP. El agrupamiento es blando: un fragmento puede estar en varios grupos.
3. Resume cada grupo con un modelo de lenguaje. Los resúmenes forman el nivel 1.
4. Repite sobre los resúmenes hasta que el árbol no dé para más.
5. Para consultar, busca en todos los nodos de todos los niveles a la vez y llena un presupuesto de tokens. Los autores lo llaman *collapsed tree*; en sus pruebas funcionó mejor que recorrer el árbol nivel a nivel, y usaron un presupuesto de 2.000 tokens.

Encaja en preguntas temáticas sobre documentos largos, como «¿cómo cambia el protagonista a lo largo de la novela?», que necesitan información repartida por todo el texto. Con GPT-4 como lector, RAPTOR mejoró en 20 puntos absolutos el mejor resultado publicado en QuALITY, un banco de preguntas sobre textos largos. El coste está en la indexación: una llamada al modelo por grupo y por nivel, que se repite cuando cambian los documentos. En un corpus que cambia a diario, eso pesa.

## Self-RAG y CRAG

Los dos meten una evaluación dentro del pipeline, pero en sitios distintos.

**[[glosario/self-rag|Self-RAG]]** entrena al propio generador para emitir tokens especiales en cuatro preguntas: si conviene recuperar (sí, no o continuar), si cada pasaje es relevante, si lo que escribe está respaldado por el pasaje (del todo, en parte o nada) y cómo de útil es la respuesta, de 1 a 5. Al generar, el modelo produce varias continuaciones, una por pasaje, y las ordena con esas críticas; en inferencia se puede ajustar cuánto pesa cada una ([Asai et al., 2023](https://arxiv.org/abs/2310.11511)). Los autores entrenaron modelos de 7.000 y 13.000 millones de parámetros. Para usarlo hay que ajustar el modelo, así que no se aplica tal cual a un modelo por API.

**[[glosario/crag|CRAG]]** deja el generador como está y añade un evaluador de la recuperación, un T5-large ajustado en el paper. Con dos umbrales, clasifica lo recuperado ([Yan et al., 2024](https://arxiv.org/abs/2401.15884)):

- **Correcto**, si al menos un documento supera el umbral alto: los documentos se parten en tiras de conocimiento, se filtran las que no sirven y se recompone el resto.
- **Incorrecto**, si ninguno llega al umbral bajo: se descartan y se busca en la web.
- **Ambiguo**, entre los dos: se combinan las dos fuentes.

**La versión práctica, sin entrenar nada**, es un grafo con un modelo como juez en cada paso: evaluar la relevancia de lo recuperado, reescribir la pregunta si no sirve, buscar en otra fuente, comprobar que la respuesta está respaldada y que responde a la pregunta. El tutorial de [RAG agéntico de LangGraph](https://docs.langchain.com/oss/python/langgraph/agentic-rag) monta las dos primeras piezas, evaluar los documentos y reescribir la pregunta ([[herramientas/langgraph]]). Cada nodo es una llamada más, así que el bucle tiene que tener un número máximo de vueltas. Es el nivel 6, el bucle correctivo, de la escalera de [[rag/decidir]]; los jueces se calibran como se explica en [[rag/evaluacion]].

> [!aviso] Un juez que se equivoca también corrige mal
> Si el evaluador marca como irrelevante un documento bueno, el sistema lo tira y busca peor. Mide el acierto del juez contra etiquetas humanas antes de dejarle decidir; en CRAG, su evaluador acertó el 84,3 % en PopQA, frente al 58,0 % de ChatGPT con un prompt.

## Iterativa, recursiva y adaptativa

El survey de [Gao et al.](https://arxiv.org/abs/2312.10997) distingue tres formas de repetir la recuperación, que son el camino hacia el RAG agéntico:

- **Iterativa**: busca varias veces con la pregunta y con lo que ya se ha generado, para acumular contexto. ITER-RETGEN es el ejemplo: cada respuesta parcial sirve de consulta para la siguiente vuelta.
- **Recursiva**: refina la consulta con lo que encuentra, en un bucle que va afinando. IRCoT usa la cadena de pensamiento para guiar la búsqueda y lo recuperado para corregir el razonamiento; con GPT-3 mejoró la recuperación hasta 21 puntos en cuatro conjuntos de preguntas de varios saltos.
- **Adaptativa**: el modelo decide cuándo y qué recuperar. [[glosario/rag-adaptativo|FLARE]] y Self-RAG son los ejemplos que cita el survey.

Llevado al extremo, un sistema adaptativo es un agente: un modelo que decide en cada paso si busca, dónde y con qué consulta. Esa es la página [[rag/agentico]]. La versión ligera de lo adaptativo, un router que elige la estrategia antes de empezar, está en [[rag/consultas-y-routing]].

## CAG: cuándo no hacer RAG

[[glosario/cag|CAG]] (*cache-augmented generation*) precarga todos los documentos en el contexto, calcula una vez la caché KV y la reutiliza en cada consulta, sin buscar nada ([Chan et al., 2024](https://arxiv.org/abs/2412.15605), artículo corto de The Web Conference 2025). Con un modelo por API equivale a meter el corpus entero en el prompt con [[glosario/prompt-caching|prompt caching]]. Anthropic recomienda probarlo primero si la base de conocimiento cabe en unos 200.000 tokens, unas 500 páginas ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)): es el nivel 0 de la escalera.

Funciona cuando el corpus es pequeño, estable y cabe con holgura en la ventana. Deja de funcionar por tres motivos: el coste de cada llamada crece con el corpus, el rendimiento se degrada al llenar la ventana ([[glosario/context-rot|context rot]]) y cada cambio en los documentos invalida la caché. Cuando el corpus crece o cambia a menudo, o cada usuario ve una parte distinta, vuelves al RAG ([[rag/que-es]]).

## Por cuál empezar

Ordenadas de menos a más esfuerzo, y cada una con el síntoma que la justifica:

1. **Recuperación contextual**, si los fragmentos pierden el sujeto. Solo cambia la indexación y se abarata con la caché.
2. **Un router adaptativo**, si conviven preguntas triviales y complejas. Ahorra latencia en las fáciles, que suelen ser la mayoría.
3. **Un bucle correctivo con juez**, si las recuperaciones fallidas acaban en respuestas inventadas. Ponle un máximo de vueltas.
4. **RAPTOR o resúmenes precalculados**, si fallan las preguntas sobre todo un documento o todo el corpus y lo has medido.
5. **Self-RAG, RankRAG o FLARE**, si alojas un modelo abierto que puedes ajustar o del que lees las probabilidades. Con modelos por API, sus ideas se aplican con prompts y jueces.

Si el corpus es pequeño y estable, antes que cualquiera de ellas prueba CAG. Y si necesitas varias de las de arriba a la vez, probablemente lo que buscas es un agente con herramientas de búsqueda.

> [!consejo] Para practicarlo
> La sección de recuperación adaptativa de [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]] decide la ruta por pregunta con reglas baratas o un clasificador pequeño. Añádele un juez que evalúe lo recuperado y tendrás la versión práctica de CRAG.

## Ver también

- [[rag/consultas-y-routing]]: transformar la pregunta y decidir si hace falta buscar.
- [[rag/agentico]]: cuando la iteración la dirige el modelo.
- [[rag/grafos-y-datos]]: GraphRAG y sus variantes.
- [[rag/decidir]]: en qué nivel de la escalera entra cada técnica.
- [[glosario/recuperacion-contextual]]
- [[glosario/contexto-largo]]
