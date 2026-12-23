---
titulo: Consultas y routing
descripcion: "La pregunta del usuario rara vez es la mejor consulta. Reescritura, multi-query, HyDE, step-back y descomposición; cómo enrutar por fuente, estrategia o modelo, y cuándo no hace falta recuperar."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 8
glifo: cruce
tags: [rag, consultas, routing]
relacionados: ["[[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]", "[[glosario/reescritura-de-consulta]]", "[[glosario/hyde]]", "[[recetas/clasificar-y-enrutar-tickets]]"]
consultas:
  - "convertir una pregunta de chat en una consulta autónoma"
  - "dividir una pregunta compuesta en subpreguntas"
  - "decidir si una pregunta necesita buscar o no"
---

La pregunta del usuario rara vez es la mejor consulta de búsqueda: es corta, depende de la conversación o mezcla varias preguntas en una. Transformarla antes de buscar es de las mejoras más baratas de un RAG, y el router decide a qué fuente o a qué estrategia va cada pregunta. Empieza por la [[glosario/reescritura-de-consulta|reescritura]] con el historial si tu sistema es conversacional, añade cada técnica solo cuando un fallo de las trazas la pida y mide siempre contra la consulta original.

## Once transformaciones

Todas trabajan antes de buscar y casi todas cuestan una llamada a un modelo. La lección [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]] implementa las principales con código y cuenta las llamadas de cada una.

| Técnica | Idea | Cuándo |
|---|---|---|
| Reescritura ([Rewrite-Retrieve-Read](https://arxiv.org/abs/2305.14283), Ma et al., EMNLP 2023) | Un modelo reformula la pregunta como consulta de búsqueda | Preguntas coloquiales o mal formuladas |
| Condensación conversacional | Convierte «¿y en 2024?» en una pregunta que se entiende sin el historial | Siempre, en sistemas conversacionales |
| Multi-query | Genera varias formulaciones, busca con todas y une los resultados | Vocabulario del usuario lejos del de los documentos |
| [RAG-Fusion](https://github.com/Raudaschl/rag-fusion) (Raudaschl, 2023) | Multi-query con las listas fusionadas por [[glosario/rrf\|RRF]] | Lo mismo, con una fusión que no necesita calibrar |
| [[glosario/hyde\|HyDE]] ([Gao et al., 2022](https://arxiv.org/abs/2212.10496)) | El modelo escribe una respuesta hipotética y se busca con su vector | Preguntas cortas frente a documentos largos y especializados |
| [Query2doc](https://arxiv.org/abs/2303.07678) (Wang et al., EMNLP 2023) | Añade a la consulta un pseudodocumento generado | Mejora tanto [[glosario/bm25\|BM25]] como la búsqueda densa |
| [Step-back](https://arxiv.org/abs/2310.06117) (Zheng et al., ICLR 2024) | Formula antes una pregunta más general y recupera para las dos | Preguntas que necesitan conceptos de fondo |
| Descomposición ([Least-to-most](https://arxiv.org/abs/2205.10625), [Self-Ask](https://arxiv.org/abs/2210.03350), [IRCoT](https://arxiv.org/abs/2212.10509)) | Divide en subpreguntas, recupera para cada una y combina | Preguntas compuestas o [[glosario/multi-hop\|de varios saltos]] |
| Expansión con sinónimos y siglas | Un diccionario del dominio o un modelo añade variantes | Jerga interna y siglas |
| Extracción de filtros ([[glosario/self-query\|*self-query*]]) | Separa la parte semántica de los filtros estructurados | Corpus con [[glosario/metadatos\|metadatos]] ricos |
| Traducción | Traduce la consulta al idioma del corpus | Corpus en un idioma, usuarios en varios |

Dos cifras de sus artículos dan una idea del margen. Query2doc mejoró BM25 entre un 3 % y un 15 % en MS MARCO y TREC DL sin ajustar ningún modelo. Step-back subió el rendimiento de PaLM-2L un 27 % en TimeQA y un 7 % en MuSiQue. Son resultados de sus autores con sus conjuntos; en el tuyo pueden ser otros.

Ma et al. dieron un paso más: entrenaron un modelo pequeño como reescritor, con aprendizaje por refuerzo a partir de lo bien que respondía el modelo grande. Para la mayoría de los sistemas basta con pedir la reescritura a un modelo rápido.

## Del síntoma a la técnica

Elige por lo que ves en las trazas, con la pregunta original, la consulta que se buscó y lo que volvió:

| Lo que ves en la traza | Técnica que lo ataca |
|---|---|
| Fallan las preguntas de seguimiento («¿y en Portugal?») | Condensación conversacional |
| El usuario dice «días libres» y el documento, «vacaciones» | Multi-query o expansión con sinónimos |
| Preguntas de una línea frente a documentos largos y técnicos | HyDE o Query2doc |
| La pregunta pide comparar o enlaza dos hechos | Descomposición |
| «Contratos de 2025 de legal» trae contratos de cualquier año | Extracción de filtros |
| La respuesta necesita un concepto general que la pregunta no nombra | [[glosario/step-back\|Step-back]] |
| Preguntas en inglés sobre un corpus en español | Traducción, o un modelo de *embeddings* multilingüe ([[rag/embeddings]]) |

Si el fragmento correcto ya aparece entre los candidatos y queda abajo, el problema está después de buscar, en el [[rag/reranking-y-contexto|reranking]]; si no existe en el índice, está antes, en la [[rag/ingesta]] o el [[rag/chunking]]. Ninguna transformación de la consulta arregla esos dos casos.

## Sus riesgos

- **Latencia y coste.** Cada transformación es una llamada más antes de buscar, y el usuario la espera entera. Usa un modelo pequeño y mide si la mejora de [[glosario/recall-at-k|recall@k]] paga la espera.
- **Deriva.** Una reformulación puede cambiar lo que se pregunta. Rackauckas lo vio al evaluar [[glosario/rag-fusion|RAG-Fusion]] con preguntas de producto: algunas respuestas se salían del tema cuando las consultas generadas se alejaban de la original ([RAG-Fusion: a New Take on Retrieval-Augmented Generation](https://arxiv.org/abs/2402.03367), 2024).
- **HyDE puede alucinar.** En un dominio que el modelo no conoce, la respuesta hipotética apunta a otra parte y arrastra la búsqueda con ella. Tampoco sirve con identificadores exactos: para eso está BM25.
- **Códigos y números.** Pide en el prompt que se conserven literalmente y compruébalo en código.

La regla que lo cubre todo: la consulta original entra siempre en la búsqueda, se guarda en la traza junto a sus transformaciones y el conjunto de evaluación compara cada técnica con ella ([[rag/evaluacion]]).

## Enrutar

El router decide, para cada pregunta, qué hacer con ella. Es el patrón [[patrones/04-enrutado]] aplicado a la recuperación, y se puede enrutar por tres ejes:

- **Por fuente**: el índice de políticas de recursos humanos, la base de datos de ventas, la documentación técnica o la web. Si la fuente es una base de datos, la pregunta va a una consulta y no a un índice ([[rag/grafos-y-datos]]).
- **Por estrategia**: no recuperar, recuperación simple, recuperación iterativa o una búsqueda global sobre todo el corpus.
- **Por modelo**: uno pequeño para las preguntas sencillas y uno grande para las complejas.

Cinco formas de implementarlo, de menor a mayor coste:

1. **Reglas y palabras clave.** Un código de producto va a la búsqueda exacta; «compara» o «diferencia» activan la descomposición.
2. **[[glosario/router-semantico|Router semántico]]**: compara el *embedding* de la pregunta con ejemplos de cada ruta, como hace la librería [[herramientas/semantic-router|semantic-router]].
3. **Clasificador entrenado**: un modelo pequeño que predice la complejidad de la pregunta. Es la idea de [Adaptive-RAG](https://arxiv.org/abs/2403.14403) (Jeong et al., NAACL 2024), que elige entre no recuperar, recuperar una vez o recuperar en varios pasos.
4. **Un modelo con [[glosario/salida-estructurada|salida estructurada]]** que elige la ruta y sus parámetros de una lista cerrada. La receta [[recetas/clasificar-y-enrutar-tickets]] usa el mismo mecanismo para tickets de soporte.
5. **Un agente**: el router se convierte en un bucle que decide en cada paso qué herramienta usar ([[rag/agentico]]).

Pasa al siguiente escalón cuando el anterior se equivoque en tu evaluación. Una ruta equivocada cuesta más que no enrutar, así que registra la ruta elegida en cada traza y revisa los errores.

## ¿Hace falta recuperar?

No todas las preguntas necesitan buscar. Recuperar sin necesidad añade ruido y latencia; no recuperar cuando hacía falta produce alucinaciones. Hay cuatro formas de decidirlo:

- **Un clasificador** de necesidad de recuperación, o la ruta «sin recuperar» de [[glosario/rag-adaptativo|Adaptive-RAG]].
- **Tokens de reflexión** que emite el propio modelo. [[glosario/self-rag|Self-RAG]] entrena al generador para decidir con un token, antes de cada tramo de la respuesta, si recupera o no ([Self-RAG](https://arxiv.org/abs/2310.11511)).
- **La confianza del generador.** FLARE predice la siguiente frase y, si contiene tokens de baja probabilidad, la usa como consulta y la regenera con lo recuperado ([FLARE](https://arxiv.org/abs/2305.06983), EMNLP 2023).
- **El agente decide.** La búsqueda es una herramienta disponible y el modelo la llama cuando la necesita.

Las dos técnicas del medio exigen entrenar el modelo o leer sus probabilidades. Con modelos por API, lo habitual es la primera o la última. Cómo funcionan Self-RAG y FLARE por dentro está en [[rag/paradigmas-avanzados]].

## Plantilla de reescritura

Una plantilla que reescribe, descompone y separa los filtros en un solo paso:

```text
Eres un asistente de búsqueda. Dada la conversación y la última pregunta:
1. Reescribe la pregunta para que se entienda sin el historial.
2. Si combina varias preguntas, divídela en subpreguntas independientes (máximo 4).
3. Para cada subpregunta, da: consulta_semantica, palabras_clave (para BM25) y filtros (JSON).
Devuelve solo JSON válido.
```

Pide la salida con un esquema y valídala en tu código. Los filtros que propone el modelo afinan la búsqueda; los de seguridad, como el cliente o los permisos, salen de la sesión del usuario y se imponen siempre por encima ([[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]). Con la descomposición, cada subpregunta genera su propia búsqueda, y la latencia crece con el número de subpreguntas: por eso conviene limitarlas, como hace la plantilla. La versión completa, con cómo rellenarla y un ejemplo, está en [[plantillas/prompt-reescritura-de-consultas]].

> [!consejo] Para practicarlo
> Implementa multi-query con fusión RRF, HyDE y la extracción de filtros, y cuenta lo que cuesta cada una, en [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]].

## Ver también

- [[rag/recuperacion]]: qué se hace con la consulta transformada.
- [[rag/paradigmas-avanzados]]: Self-RAG, [[glosario/crag|CRAG]], FLARE y Adaptive-RAG por dentro.
- [[rag/agentico]]: cuando el router pasa a ser un bucle.
- [[patrones/04-enrutado]]: el patrón general, con código.
- [[glosario/reescritura-de-consulta]]
- [[glosario/hyde]]
