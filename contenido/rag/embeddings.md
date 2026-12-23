---
titulo: Modelos de embeddings
descripcion: "Cómo elegir el modelo que decide qué significa parecido en tu sistema. Familias de representación, MTEB leído con criterio, prefijos de consulta, Matryoshka, cuantización y ajuste fino."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 5
glifo: nube
tags: [rag, embeddings]
relacionados: ["[[roadmap/30-contexto-y-rag/01-embeddings]]", "[[docs/modelos-abiertos/04-embeddings-y-rerankers]]", "[[glosario/embeddings]]", "[[glosario/bi-encoder]]", "[[glosario/interaccion-tardia]]"]
consultas:
  - "elegir modelo de vectores para documentos en español"
  - "cómo leer el ranking de modelos de vectores sin engañarse"
  - "reducir el tamaño de los vectores sin perder calidad"
---

El modelo de [[glosario/embeddings|embeddings]] define qué significa «parecido» en tu sistema: dos textos están cerca si ese modelo los pone cerca. A finales de 2026 encabezan el ranking [[glosario/mteb|MTEB]] multilingüe modelos abiertos de 12.000 a 27.000 millones de parámetros, y para la mayoría de los RAG la elección correcta es otra: la que acierta en **tu** idioma, **tu** dominio y **tus** preguntas con una latencia, un coste y una licencia que puedas asumir. Elige con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] delante y trata el ranking como una lista de candidatos.

Si te falta la base (qué es un vector, cómo se compara con el coseno, cómo montar una búsqueda mínima), empieza por [[roadmap/30-contexto-y-rag/01-embeddings]]. Esta página trata de cómo elegir y ajustar el modelo.

## Cuatro formas de representar

Un modelo puede convertir un texto en cosas muy distintas, y cada una se busca de una manera:

- **[[glosario/bi-encoder|Bi-encoder]]**: codifica la consulta y el documento por separado, cada uno en un vector. Los documentos se embeben una vez, al indexar, y se buscan con un índice de vecinos aproximados. Es lo que guarda una base vectorial.
- **[[glosario/cross-encoder|Cross-encoder]]**: lee consulta y documento juntos y devuelve una puntuación. Es más preciso, pero no se puede indexar: se usa para reordenar unos pocos candidatos ([[rag/reranking-y-contexto]]).
- **[[glosario/interaccion-tardia|Interacción tardía]]** (ColBERT): un vector por token, comparados con MaxSim. Queda entre los dos anteriores en precisión y en coste.
- **Disperso aprendido** ([[glosario/busqueda-dispersa-aprendida|SPLADE]]): un vector del tamaño del vocabulario, con pesos por término y expansión aprendida. Se sirve con un índice invertido, como [[glosario/bm25|BM25]] ([[rag/recuperacion]]).

| Familia | Ejemplos | Ventaja | Coste |
|---|---|---|---|
| Denso, un vector | Qwen3-Embedding, gemini-embedding, Voyage, Cohere Embed, OpenAI text-embedding-3, BGE, E5, Nomic, Jina | Simple, universal, indexable con ANN | Pierde detalle léxico |
| Disperso aprendido | SPLADE, BGE-M3 en modo disperso, ELSER de Elastic | Interpretable; coincidencia exacta con expansión | Índice invertido aparte |
| Multivector | ColBERT v2, Jina-ColBERT, [[glosario/colpali\|ColPali]] y ColQwen | Más detalle por token | Mucho más almacenamiento: un vector por token |
| Multimodal | CLIP y SigLIP, Cohere Embed multimodal, gemini-embedding-2 | Texto e imagen en el mismo espacio | Calidad desigual en texto puro |
| Varias señales en un modelo | BGE-M3: denso, disperso y multivector | Una pasada para tres señales | Más complejidad al almacenar |

Las páginas que leen como imagen, con ColPali y su familia, están en [[rag/multimodal]].

## Métricas de similitud

Usa la métrica con la que se entrenó el modelo: la indica su ficha, y configurar el índice con otra degrada la búsqueda sin dar ningún error.

| Métrica | Cuándo | Nota |
|---|---|---|
| [[glosario/similitud-coseno\|Coseno]] | Por defecto en texto | Ignora la longitud del vector |
| Producto escalar | Vectores normalizados o modelos entrenados con él | Con vectores normalizados ordena igual que el coseno y es más barato |
| Euclídea (L2) | Algunos modelos de visión y el *clustering* | Con vectores normalizados ordena igual que el coseno |
| Hamming | Vectores binarizados | Se calcula con un XOR y un recuento de bits |
| MaxSim | Multivector (ColBERT, ColPali) | Suma, para cada token de la consulta, su mayor similitud con el documento |

Por qué con vectores normalizados las tres primeras ordenan igual, con la comprobación en código, está en [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]].

## Panorama a finales de 2026

Las cifras de esta tabla salen de las fichas oficiales de cada modelo en Hugging Face, consultadas el 22 de diciembre de 2026; cada ficha toma sus números del [leaderboard de MTEB](https://huggingface.co/spaces/mteb/leaderboard) en la fecha en que se publicó. «Media» es la media por tarea de MTEB multilingüe v2 y «Recuperación», la columna de esa tarea.

| Modelo | Media | Recuperación | Tamaño | Licencia o acceso |
|---|---|---|---|---|
| [harrier-oss-v1-27b](https://huggingface.co/microsoft/harrier-oss-v1-27b) (Microsoft, marzo de 2026) | 74,3 | No la publica su ficha | 27B | MIT |
| [KaLM-Embedding-Gemma3-12B-2511](https://huggingface.co/tencent/KaLM-Embedding-Gemma3-12B-2511) (Tencent, noviembre de 2025) | 72,32 | 75,66 | 11,76B | Licencia comunitaria de Tencent; la ficha bloquea el acceso desde la UE |
| [Qwen3-Embedding-8B](https://huggingface.co/Qwen/Qwen3-Embedding-8B) (junio de 2025) | 70,58 | 70,88 | 8B | Apache 2.0 |
| Qwen3-Embedding-4B | 69,45 | 69,60 | 4B | Apache 2.0 |
| gemini-embedding-001 (Google) | 68,37 | 67,71 | No publicado | API de Google |
| Qwen3-Embedding-0.6B | 64,34 | 64,65 | 0,6B | Apache 2.0 |
| multilingual-e5-large-instruct | 63,22 | 57,12 | 0,6B | MIT |
| BGE-M3 (BAAI) | 59,56 | 54,60 | 0,6B | MIT |

La fila de gemini-embedding-001 y las de Qwen3-4B y 0.6B vienen de la tabla comparativa de la ficha de KaLM; las de E5 y BGE-M3, de la ficha de Qwen3-Embedding. Otros modelos con uso extendido en producción: Voyage, Cohere Embed, OpenAI text-embedding-3-large, jina-embeddings, Nomic Embed, Snowflake Arctic Embed y los embed de NVIDIA. Licencias y despliegue de los abiertos: [[docs/modelos-abiertos/04-embeddings-y-rerankers]].

> [!aviso] El ranking cambia cada mes
> El primer puesto de MTEB cambia a menudo, y cada ficha muestra la tabla del día en que se publicó su modelo. Antes de decidir, abre el leaderboard, filtra por tu idioma y por recuperación, y mira la fecha de cada cifra.

## Leer MTEB sin engañarse

- **Mira la columna de recuperación.** La media mezcla clasificación, *clustering*, similitud semántica, reordenación y recuperación. En la tabla, KaLM supera a Qwen3-8B por 1,7 puntos de media y por 4,8 en recuperación: para un RAG, la segunda cifra es la que cuenta.
- **Desconfía de los conjuntos públicos.** Un modelo puede haberse entrenado con datos parecidos a los de la prueba. RTEB, presentado por el equipo de MTEB en octubre de 2025, combina conjuntos abiertos y privados para medir cómo rinde un modelo con datos que no ha visto ([Introducing RTEB](https://huggingface.co/blog/rteb)).
- **El tamaño se paga en cada consulta.** Un modelo de 27.000 millones de parámetros necesita GPU para indexar y para embeber cada pregunta; uno de 0,6B corre en CPU.
- **Comprueba tu idioma y tu dominio.** Para español, filtra por multilingüe o por los subconjuntos europeos; para textos legales, médicos o de código, busca las tareas de ese dominio. Cuando la consulta exige razonar, las puntuaciones caen mucho: el modelo líder de MTEB pasó de 59,0 a 18,3 de nDCG@10 en BRIGHT ([BRIGHT](https://arxiv.org/abs/2407.12883)); los recuperadores que razonan están en [[rag/fronteras]]. En español, empieza por [[rag/espanol-y-local]].

## Siete criterios

1. **Calidad de recuperación en tu conjunto**: [[glosario/recall-at-k|recall@k]] y [[glosario/ndcg|nDCG@10]] con tus preguntas ([[rag/evaluacion]]).
2. **Idiomas**, incluida la búsqueda cruzada: consulta en español y documentos en inglés.
3. **Longitud máxima de entrada.** multilingual-e5-large corta a 512 tokens, BGE-M3 llega a 8.192 y Qwen3-Embedding a 32k; condiciona el tamaño de tus fragmentos ([[rag/chunking]]).
4. **Dimensiones y soporte [[glosario/matryoshka|Matryoshka]]**, que deciden el coste de almacenamiento.
5. **Latencia y coste**: precio por millón de tokens en una API, o GPU si lo alojas tú.
6. **Licencia y soberanía de los datos**: si los documentos pueden salir a una API y si la licencia permite tu uso.
7. **Estabilidad**: cambiar de modelo, o de versión del mismo modelo, obliga a volver a embeber todo el corpus. Guarda el nombre y la versión del modelo con cada vector ([[rag/indices]]).

## Prefijos de consulta y documento

Muchos modelos son asimétricos: la consulta y el documento se codifican de forma distinta. Cada familia lo resuelve a su manera, y la ficha del modelo dice cuál:

- **Prefijos de texto.** La familia E5 pide empezar cada texto por `query: ` o `passage: `; su ficha avisa de que, sin ellos, el rendimiento empeora ([multilingual-e5-large](https://huggingface.co/intfloat/multilingual-e5-large)). Este sitio usa un modelo E5 para sus páginas parecidas, con esos dos prefijos.
- **Instrucción en la consulta.** Qwen3-Embedding antepone a la pregunta una instrucción que describe la tarea y no añade nada a los documentos. Según su ficha, prescindir de la instrucción baja la recuperación entre un 1 % y un 5 % en la mayoría de los casos ([Qwen3-Embedding-8B](https://huggingface.co/Qwen/Qwen3-Embedding-8B)).
- **Tipo de tarea en la API.** gemini-embedding-001 recibe un `task_type`: `RETRIEVAL_QUERY` para las preguntas y `RETRIEVAL_DOCUMENT` para los documentos ([Embeddings, Gemini API](https://ai.google.dev/gemini-api/docs/embeddings)).

Olvidar el prefijo, o ponerlo al indexar y no al consultar, es uno de los fallos más silenciosos de un RAG: todo funciona y el recall baja. Fíjalo en el mismo código que embebe, para que indexación y consulta no puedan divergir.

## Matryoshka y cuantización

Un vector de 1.024 dimensiones en `float32` ocupa 4 KB; con millones de fragmentos, la memoria manda. Hay dos palancas, y se combinan.

**Matryoshka** (MRL, [Kusupati et al., 2022](https://arxiv.org/abs/2205.13147)) entrena el modelo para que las primeras dimensiones concentren la información, de modo que el vector se puede truncar con poca pérdida. Qwen3-Embedding admite cualquier dimensión de 32 a 4.096, y gemini-embedding-001 da 3.072 por defecto y recomienda 768, 1.536 o 3.072. Truncar solo funciona bien en modelos entrenados para ello: compruébalo en la ficha. Un uso habitual es buscar con el vector corto y reordenar los candidatos con el largo.

**Cuantizar** reduce los bits de cada dimensión. Un artículo del blog de Hugging Face midió el efecto en la parte de recuperación de MTEB, con 15 conjuntos de datos ([Embedding Quantization](https://huggingface.co/blog/embedding-quantization), marzo de 2024):

| Formato | Bytes por dimensión | Reducción | Resultado medido (mxbai-embed-large-v1) |
|---|---|---|---|
| `float32` | 4 | 1× | 100 % (referencia) |
| `int8` (escalar) | 1 | 4× | 97 %, sin reordenar |
| Binario (1 bit) | 1/8 | 32× | 96,45 %, recuperando 4 veces más candidatos y reordenándolos con la consulta en `float32` |

La pérdida depende del modelo y del paso de reordenar. En el mismo experimento, e5-base-v2 en binario conservó solo el 74,77 %, y el artículo estima que, sin reordenar, la búsqueda binaria conserva en torno al 92,5 % del rendimiento. El patrón estándar es buscar en binario o `int8` en memoria, recuperar varias veces más candidatos de los que necesitas y reordenarlos con más precisión: la consulta en `float32` o los vectores completos, que pueden vivir en disco. Cómo lo hace cada motor está en [[rag/indices]].

## Ajustar el modelo

Cuando tu dominio tiene jerga propia (legal, biomedicina, nombres internos de producto), ajustar el modelo con pocos datos puede mejorar mucho la recuperación. El [[glosario/fine-tuning|ajuste fino]] de un modelo de embeddings sigue cinco pasos:

1. **Datos**: pares de consulta y pasaje relevante. Si no tienes, genera preguntas sintéticas con un LLM a partir de tus fragmentos y revisa una muestra a mano.
2. **[[glosario/negativos-dificiles|Negativos difíciles]]**: pasajes parecidos pero incorrectos, sacados con el propio recuperador. Filtra con un cross-encoder los falsos negativos, los que en realidad sí responden.
3. **Pérdida contrastiva** con negativos dentro del lote, como `MultipleNegativesRankingLoss` de Sentence Transformers; si quieres truncar después, combínala con `MatryoshkaLoss`.
4. **Herramientas**: Sentence Transformers o FlagEmbedding, de BAAI.
5. **Alternativa ligera**: un adaptador lineal que transforma solo el vector de la consulta. Sirve con modelos cerrados y evita volver a embeber los documentos.

Mide antes y después con el mismo conjunto, y guarda aparte un grupo de preguntas que no se usen para entrenar. Un modelo ajustado es otra versión: el índice entero se vuelve a calcular.

## El techo de un vector

Google DeepMind demostró que el número de combinaciones de documentos que un modelo de un solo vector puede devolver entre los primeros está limitado por la dimensión del vector, y lo comprobó con LIMIT, un conjunto de consultas sencillas en las que fallan los modelos punteros ([On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038), ICLR 2026). Las consultas que combinan condiciones («menciona A y B, pero no C») son las más expuestas. Es un argumento más a favor de la [[glosario/busqueda-hibrida|búsqueda híbrida]], el multivector y el reranking. Lo que cambia en la práctica está en [[rag/fronteras]].

> [!consejo] Para practicarlo
> Monta una búsqueda semántica mínima, sin atarte a un proveedor, con [[roadmap/30-contexto-y-rag/01-embeddings]]. Después compara dos modelos abiertos con tus preguntas y el código de recall@k de [[docs/modelos-abiertos/04-embeddings-y-rerankers]].

## Ver también

- [[rag/indices]]: dónde se guardan los vectores y cómo se buscan.
- [[rag/chunking]]: qué se embebe y con qué tamaño.
- [[rag/recuperacion]]: los embeddings junto a BM25 en una búsqueda híbrida.
- [[rag/multimodal]]: embeddings de páginas, imágenes y audio.
- [[rag/fronteras]]: el techo de un vector y los recuperadores que razonan.
- [[docs/modelos-abiertos/04-embeddings-y-rerankers]]: modelos abiertos, licencias y Ollama.
- [[glosario/embeddings]]
