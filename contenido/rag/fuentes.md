---
titulo: Fuentes de la sección RAG
descripcion: Todas las referencias de la sección de RAG, agrupadas por tema, con la fecha en que se comprobaron y aviso de qué cifras son del propio fabricante.
estado: publicado
creado: 2026-12-21
revisado: 2026-12-23
orden: 25
glifo: hoja
tags: [rag, fuentes, referencias]
relacionados: ["[[harness/fuentes]]", "[[paginas/fuentes]]", "[[biblioteca/index]]"]
sin_relacionadas: true
consultas:
  - "bibliografía de recuperación aumentada"
  - "de dónde salen las cifras de la sección de RAG"
  - "papers y documentación oficial sobre RAG"
---

Esta es la lista completa de fuentes de la sección: la portada y sus veinticuatro páginas. Casi todas son primarias: el artículo en arXiv o en las actas del congreso, el blog del equipo que hizo el trabajo o la documentación oficial. Cada entrada dice qué aporta y en qué página se usa. El año de los artículos de arXiv es el de su primera versión.

## Cómo se comprobaron

- **Cada cifra se leyó en su fuente primaria** entre el 21 y el 23 de diciembre de 2026, y se anotó en un registro de cifras con la fuente, la URL, la fecha y el resultado. Las fechas concretas, como la consulta de las fichas de modelos de *embeddings*, se dan en la página que las usa.
- **Si la fuente no decía la cifra, no se publicó.** Si la decía con matices, el texto recoge el matiz: «según sus autores», «en su propia batería de pruebas», «en la versión actual del artículo».
- **Cuando una cifra no se pudo confirmar**, se corrigió con lo que dice la fuente o se quitó. Un artículo retirado de arXiv durante la revisión se sacó de todas las páginas.
- **Las cifras de un fabricante** sobre su propio producto se marcan como tales, aquí y en la página que las usa.
- **Las fuentes caducan.** Las versiones de modelos y bases vectoriales, los precios y el calendario del AI Act llevan su fecha, y cada página de la sección indica cuándo se revisó por última vez.

## Fundamentos y surveys

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401), Lewis et al., NeurIPS 2020. Acuña el término RAG: memoria paramétrica y no paramétrica. Ficha: [[biblioteca/rag-lewis-2020]]. En la [[rag/index|portada]] y en [[rag/que-es]].
- [DrQA](https://arxiv.org/abs/1704.00051), Chen et al., 2017. Fija el patrón buscador más lector. En [[rag/que-es]].
- [REALM](https://arxiv.org/abs/2002.08909), Google, 2020. Recuperación aprendida durante el preentrenamiento. En [[rag/que-es]].
- [DPR](https://arxiv.org/abs/2004.04906), Facebook AI, 2020. Recuperación densa con dos codificadores. En [[rag/que-es]].
- [FiD](https://arxiv.org/abs/2007.01282), 2020. Fusión de muchos pasajes en el decodificador. En [[rag/que-es]].
- [RETRO](https://arxiv.org/abs/2112.04426), DeepMind, 2021. Un modelo que recupera de una base de billones de tokens. En [[rag/que-es]].
- [Atlas](https://arxiv.org/abs/2208.03299), Izacard et al., 2022. Recuperador y lector entrenados juntos. En [[rag/que-es]] y [[rag/generacion]].
- [Survey of Hallucination in Natural Language Generation](https://arxiv.org/abs/2202.03629), Ji et al., 2022. Alucinación intrínseca y extrínseca. En [[rag/que-es]].
- [Retrieval-Augmented Generation for Large Language Models: A Survey](https://arxiv.org/abs/2312.10997), Gao et al., 2023. Los paradigmas *naive*, avanzado y modular, y la recuperación iterativa, recursiva y adaptativa. En la [[rag/index|portada]], [[rag/que-es]], [[rag/anatomia]] y [[rag/paradigmas-avanzados]].
- [Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059), Gao et al., 2024. Módulos y operadores que se combinan en flujos. En [[rag/que-es]].
- [Agentic Retrieval-Augmented Generation: A Survey](https://arxiv.org/abs/2501.09136), Singh et al., 2025 (versión del 4 de abril de 2026). Taxonomía del RAG agéntico. En [[rag/que-es]] y [[rag/agentico]].
- [Seven Failure Points When Engineering a Retrieval Augmented Generation System](https://arxiv.org/abs/2401.05856), Barnett et al., 2024. Siete puntos de fallo en tres casos reales. En la [[rag/index|portada]] y [[rag/anatomia]].
- [Fine-Tuning or Retrieval?](https://aclanthology.org/2024.emnlp-main.15), EMNLP 2024. El RAG gana al ajuste fino no supervisado para añadir conocimiento. En la [[rag/index|portada]] y [[rag/que-es]].
- [Lost in the Middle](https://arxiv.org/abs/2307.03172), 2023. Los modelos aprovechan peor lo que queda en medio del contexto. En la [[rag/index|portada]], [[rag/que-es]] y [[rag/reranking-y-contexto]].
- [Context Rot](https://www.trychroma.com/research/context-rot), Chroma, julio de 2025. El rendimiento cae al crecer la entrada. En [[rag/que-es]] y [[rag/reranking-y-contexto]].

## Ingesta y chunking

- [MinerU](https://github.com/opendatalab/MinerU), OpenDataLab. Parser de PDF complejos, con licencia propia. En [[rag/ingesta]].
- [marker](https://github.com/datalab-to/marker). Conversión de PDF a Markdown; código abierto y pesos con restricciones. En [[rag/ingesta]].
- [Unstructured](https://github.com/Unstructured-IO/unstructured). Parser abierto de muchos formatos, también como servicio. En [[rag/ingesta]].
- [MarkItDown](https://github.com/microsoft/markitdown), Microsoft. Conversor ligero de documentos de Office. En [[rag/ingesta]].
- [ParseBench](https://arxiv.org/abs/2604.08538), 2026. Banco de pruebas de *parsing* de documentos. En la [[rag/index|portada]], [[rag/ingesta]] y [[rag/evaluacion]].
- [Evaluating Chunking Strategies for Retrieval](https://www.trychroma.com/research/evaluating-chunking), Chroma, julio de 2024. Mide estrategias de troceado con IoU por token; el recursivo bien ajustado funciona. En [[rag/chunking]] y [[rag/evaluacion]].
- [Finding the Best Chunking Strategy for Accurate AI Responses](https://developer.nvidia.com/blog/finding-the-best-chunking-strategy-for-accurate-ai-responses/), NVIDIA, junio de 2025. Tamaño de fragmento por tipo de pregunta; dividir por páginas dio la mejor exactitud media. Cifras con su propio pipeline. En [[rag/chunking]].
- [A Systematic Investigation of Document Chunking Strategies and Embedding Sensitivity](https://arxiv.org/abs/2603.06976), 2026. 36 métodos en 6 dominios; el mejor cambia según el dominio. En [[rag/chunking]].
- [Dense X Retrieval](https://arxiv.org/abs/2312.06648), 2023. Troceado en proposiciones. En [[rag/chunking]].
- [Late Chunking](https://arxiv.org/abs/2409.04701), Jina AI, 2024. Embeber el documento entero antes de trocear. En [[rag/que-es]] y [[rag/chunking]].

## Embeddings e índices

- [Leaderboard de MTEB](https://huggingface.co/spaces/mteb/leaderboard), Hugging Face. Fuente de las puntuaciones de las fichas de modelos. En [[rag/embeddings]].
- [harrier-oss-v1-27b](https://huggingface.co/microsoft/harrier-oss-v1-27b), Microsoft, marzo de 2026. Ficha del modelo, consultada el 22 de diciembre de 2026. En [[rag/embeddings]].
- [KaLM-Embedding-Gemma3-12B-2511](https://huggingface.co/tencent/KaLM-Embedding-Gemma3-12B-2511), Tencent, noviembre de 2025. Ficha del modelo, consultada el 22 de diciembre de 2026; bloquea el acceso desde la UE. En [[rag/embeddings]].
- [Qwen3-Embedding-8B](https://huggingface.co/Qwen/Qwen3-Embedding-8B), junio de 2025. Ficha del modelo, consultada el 22 de diciembre de 2026. En [[rag/embeddings]].
- [multilingual-e5-large](https://huggingface.co/intfloat/multilingual-e5-large). Los prefijos `query: ` y `passage: `. En [[rag/embeddings]].
- [Embeddings, Gemini API](https://ai.google.dev/gemini-api/docs/embeddings), Google. El `task_type` de consulta y de documento. En [[rag/embeddings]].
- [Introducing RTEB](https://huggingface.co/blog/rteb), equipo de MTEB, octubre de 2025. Conjuntos abiertos y privados para medir con datos no vistos. En [[rag/embeddings]].
- [Matryoshka Representation Learning](https://arxiv.org/abs/2205.13147), Kusupati et al., 2022. Dimensiones que se pueden recortar. En [[rag/embeddings]].
- [Embedding Quantization](https://huggingface.co/blog/embedding-quantization), Hugging Face, marzo de 2024. Efecto de cuantizar en la recuperación de MTEB. En [[rag/embeddings]].
- [HNSW](https://arxiv.org/abs/1603.09320), Malkov y Yashunin, 2016. Grafo navegable por capas. En [[rag/indices]].
- [DiskANN](https://proceedings.neurips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html), Subramanya et al., NeurIPS 2019. Índice de grafo pensado para SSD. En [[rag/indices]].
- [ScaNN](https://arxiv.org/abs/1908.10396), Guo et al., 2019. Cuantización anisotrópica. En [[rag/indices]].
- [CAGRA](https://arxiv.org/abs/2308.15136), ICDE 2024. Índice de grafo en GPU. En [[rag/indices]].
- [RaBitQ](https://arxiv.org/abs/2405.12497), Gao y Long, SIGMOD 2024. Cuantización con cota teórica del error. En [[rag/indices]].
- [Better Binary Quantization](https://www.elastic.co/search-labs/blog/better-binary-quantization-lucene-elasticsearch), Elastic. Su cuantización basada en RaBitQ. En [[rag/indices]].
- [IVF_RABITQ](https://milvus.io/docs/ivf-rabitq.md), Milvus. El índice en su documentación. En [[rag/indices]].
- [Registro de cambios de FAISS](https://github.com/facebookresearch/faiss/blob/main/CHANGELOG.md). `IndexRaBitQ`. En [[rag/indices]].
- [ACORN](https://arxiv.org/abs/2403.04871), 2024. Filtrar dentro del grafo de búsqueda. En [[rag/indices]].
- [HNSW filtrable](https://qdrant.tech/articles/filtrable-hnsw/), Qdrant. Filtros aplicados durante el recorrido. En [[rag/indices]].
- [pgvector](https://github.com/pgvector/pgvector) y su [registro de cambios](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md). Búsqueda exacta e índices; la versión 1.0 cambió el sondeo por defecto de IVFFlat. En [[rag/indices]].
- [ANN-Benchmarks](https://ann-benchmarks.com/). Comparativa de algoritmos. En [[rag/indices]].
- [VectorDBBench](https://github.com/zilliztech/VectorDBBench). Comparativa de bases completas; la mantiene Zilliz, que vende una de ellas. En [[rag/indices]].

## Recuperación y reranking

- [Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf), Cormack et al., SIGIR 2009. La fusión por rangos de la búsqueda híbrida. En la [[rag/index|portada]] y [[rag/recuperacion]].
- [Improving information retrieval in the Elastic Stack: Hybrid retrieval](https://www.elastic.co/search-labs/blog/improving-information-retrieval-elastic-stack-hybrid), Elastic. RRF como opción que funciona sin ajustes. En [[rag/recuperacion]].
- [SPLADE v2](https://arxiv.org/abs/2109.10086), 2021. Recuperación dispersa aprendida. En [[rag/recuperacion]].
- [M3-Embedding](https://arxiv.org/abs/2402.03216), BAAI, 2024. BGE-M3: densa, multivector y dispersa en un modelo. En [[rag/recuperacion]].
- [Document Expansion by Query Prediction](https://arxiv.org/abs/1904.08375), 2019. doc2query. En [[rag/recuperacion]].
- [Modelos de Rerank](https://docs.cohere.com/docs/rerank) y [registro de cambios](https://docs.cohere.com/changelog), Cohere. Rerank 5 Pro y Fast, octubre de 2026. Cifras del fabricante. En [[rag/reranking-y-contexto]].
- [rerank-3 and rerank-3-lite](https://blog.voyageai.com/2026/09/30/rerank-3/), Voyage AI, 30 de septiembre de 2026. Cifras del fabricante, en su propia batería. En [[rag/reranking-y-contexto]].
- [Qwen3 Embedding](https://arxiv.org/abs/2506.05176), 2025. Incluye Qwen3-Reranker de 0,6B, 4B y 8B. En [[rag/reranking-y-contexto]].
- [jina-reranker-v3](https://arxiv.org/abs/2509.25085), Jina AI, 2025. Reranker *listwise* multilingüe. En [[rag/reranking-y-contexto]].
- [Reranker Benchmark](https://aimultiple.com/rerankers), AIMultiple, actualizado el 16 de noviembre de 2026. Comparativa independiente de rerankers con 300 consultas. En [[rag/reranking-y-contexto]].
- [Maximal Marginal Relevance](https://www.cs.cmu.edu/~jgc/publication/MMR_DiversityBased_Reranking_SIGIR_1998.pdf), Carbonell y Goldstein, SIGIR 1998. Diversidad en la selección. En [[rag/reranking-y-contexto]].
- [Worse than Zero-shot?](https://arxiv.org/abs/2502.16101), 2025. Más contexto puede empeorar la respuesta. En la [[rag/index|portada]] y [[rag/reranking-y-contexto]].
- [LLMLingua](https://arxiv.org/abs/2310.05736), EMNLP 2023, y [LongLLMLingua](https://arxiv.org/abs/2310.06839), ACL 2024. Compresión del prompt. En [[rag/reranking-y-contexto]].
- [Provence](https://arxiv.org/abs/2501.16214), ICLR 2025. Poda de contexto. En [[rag/reranking-y-contexto]].

## Consultas y routing

- [Rewrite-Retrieve-Read](https://arxiv.org/abs/2305.14283), Ma et al., EMNLP 2023. Reescritura de la consulta, con un reescritor entrenado por refuerzo. En [[rag/consultas-y-routing]].
- [RAG-Fusion](https://github.com/Raudaschl/rag-fusion), Raudaschl, 2023. Multi-query con fusión RRF. En [[rag/consultas-y-routing]].
- [RAG-Fusion: a New Take on Retrieval-Augmented Generation](https://arxiv.org/abs/2402.03367), Rackauckas, 2024. Evaluación con preguntas de producto y el riesgo de deriva. En [[rag/consultas-y-routing]].
- [HyDE](https://arxiv.org/abs/2212.10496), Gao et al., 2022. Buscar con una respuesta hipotética. En [[rag/que-es]] y [[rag/consultas-y-routing]].
- [Query2doc](https://arxiv.org/abs/2303.07678), Wang et al., EMNLP 2023. Pseudodocumento añadido a la consulta. En [[rag/consultas-y-routing]].
- [Step-back](https://arxiv.org/abs/2310.06117), Zheng et al., ICLR 2024. Una pregunta más general antes de la concreta. En [[rag/consultas-y-routing]].
- [Least-to-most](https://arxiv.org/abs/2205.10625), 2022, y [Self-Ask](https://arxiv.org/abs/2210.03350), 2022. Descomposición en subpreguntas. En [[rag/consultas-y-routing]] y [[rag/paradigmas-avanzados]].
- [IRCoT](https://arxiv.org/abs/2212.10509), Trivedi et al., 2022. Cadena de pensamiento intercalada con recuperación. En [[rag/consultas-y-routing]] y [[rag/paradigmas-avanzados]].
- [Adaptive-RAG](https://arxiv.org/abs/2403.14403), Jeong et al., NAACL 2024. Clasificador de complejidad que elige la estrategia. En [[rag/consultas-y-routing]] y [[rag/paradigmas-avanzados]].
- [semantic-router](https://github.com/aurelio-labs/semantic-router), Aurelio Labs. Router por similitud con ejemplos. En [[rag/consultas-y-routing]].

## Paradigmas avanzados y grafos

- [Self-RAG](https://arxiv.org/abs/2310.11511), Asai et al., 2023. Tokens de reflexión entrenados. En [[rag/que-es]], [[rag/consultas-y-routing]], [[rag/generacion]] y [[rag/paradigmas-avanzados]].
- [CRAG](https://arxiv.org/abs/2401.15884), Yan et al., 2024. Evaluador de la recuperación y búsqueda web de respaldo. En [[rag/que-es]] y [[rag/paradigmas-avanzados]].
- [FLARE](https://arxiv.org/abs/2305.06983), Jiang et al., EMNLP 2023. Recuperar cuando baja la confianza. En [[rag/que-es]], [[rag/consultas-y-routing]] y [[rag/paradigmas-avanzados]].
- [ITER-RETGEN](https://arxiv.org/abs/2305.15294), 2023. Lo generado guía la siguiente recuperación. En [[rag/paradigmas-avanzados]].
- [Speculative RAG](https://arxiv.org/abs/2407.08223), Wang et al., ICLR 2025. Borradores de un modelo pequeño que verifica uno grande. En [[rag/paradigmas-avanzados]].
- [RAPTOR](https://arxiv.org/abs/2401.18059), Sarthi et al., 2024. Árbol de resúmenes por agrupamiento recursivo. En [[rag/que-es]] y [[rag/paradigmas-avanzados]].
- [REPLUG](https://arxiv.org/abs/2301.12652) y [In-Context RALM](https://arxiv.org/abs/2302.00083), 2023. Recuperación para modelos de caja negra. En [[rag/paradigmas-avanzados]].
- [RankRAG](https://arxiv.org/abs/2407.02485), Yu et al., 2024. Un modelo que reordena y genera. En [[rag/paradigmas-avanzados]].
- [LongRAG](https://arxiv.org/abs/2406.15319), Jiang et al., 2024. Unidades de recuperación largas. En [[rag/paradigmas-avanzados]].
- [MemoRAG](https://arxiv.org/abs/2409.05591), Qian et al., 2024. Memoria global del corpus. En [[rag/paradigmas-avanzados]].
- [CAG](https://arxiv.org/abs/2412.15605), Chan et al., 2024. Precargar el corpus y reutilizar la caché KV. En [[rag/que-es]] y [[rag/paradigmas-avanzados]].
- [RAG agéntico de LangGraph](https://docs.langchain.com/oss/python/langgraph/agentic-rag), LangChain. Tutorial que evalúa los documentos y reescribe la pregunta. En [[rag/paradigmas-avanzados]].
- [Chain-of-Note](https://arxiv.org/abs/2311.09210), Yu et al., EMNLP 2024. Notas de lectura por documento. En [[rag/generacion]].
- [RAFT](https://arxiv.org/abs/2403.10131), Zhang et al., 2024. Ajuste fino con distractores. En [[rag/generacion]].
- [RA-DIT](https://arxiv.org/abs/2310.01352), Lin et al., ICLR 2024. Ajuste dual del modelo y el recuperador. En [[rag/generacion]].
- [InstructRetro](https://arxiv.org/abs/2310.07713), Wang et al., ICML 2024. Preentrenamiento con recuperación. En [[rag/generacion]].
- [GraphRAG](https://arxiv.org/abs/2404.16130), Edge et al., Microsoft, 2024. Grafo de entidades y resúmenes por comunidades. En [[rag/que-es]] y [[rag/grafos-y-datos]].
- [Documentación de GraphRAG](https://microsoft.github.io/graphrag/query/overview/), Microsoft. Los cuatro modos de consulta. En [[rag/grafos-y-datos]].
- [GraphRAG: improving global search via dynamic community selection](https://www.microsoft.com/en-us/research/blog/graphrag-improving-global-search-via-dynamic-community-selection/), Microsoft Research. Cifras del autor de la técnica. En [[rag/grafos-y-datos]].
- [LazyGraphRAG](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/), Microsoft Research. Cifras del autor de la técnica. En [[rag/grafos-y-datos]].
- [When to use Graphs in RAG](https://arxiv.org/abs/2506.05690), GraphRAG-Bench, ICLR 2026. Cuándo gana un grafo y cuándo basta el RAG básico. En [[rag/grafos-y-datos]].
- [LightRAG](https://arxiv.org/abs/2410.05779), HKU, 2024. Grafo de entidades con recuperación en dos niveles. En [[rag/que-es]] y [[rag/grafos-y-datos]].
- [HippoRAG](https://arxiv.org/abs/2405.14831), NeurIPS 2024, y [HippoRAG 2](https://arxiv.org/abs/2502.14802), ICML 2025. Tripletas y PageRank personalizado. En [[rag/grafos-y-datos]].
- [KAG](https://arxiv.org/abs/2409.13731), 2024. Razonamiento lógico guiado por el grafo. En [[rag/grafos-y-datos]].
- [G-Retriever](https://arxiv.org/abs/2402.07630) y [GNN-RAG](https://arxiv.org/abs/2405.20139), 2024. Redes neuronales de grafos que recuperan subgrafos. En [[rag/grafos-y-datos]].
- [Zep](https://arxiv.org/abs/2501.13956), 2025. Graphiti, grafo temporal para la memoria de agentes. En [[rag/grafos-y-datos]].
- [Think-on-Graph](https://arxiv.org/abs/2307.07697), ICLR 2024. El modelo recorre el grafo. En [[rag/grafos-y-datos]].
- [Spider](https://arxiv.org/abs/1809.08887), 2018, y [BIRD](https://arxiv.org/abs/2305.03111), 2023. Bancos de pruebas de text-to-SQL. En [[rag/grafos-y-datos]].

## Multimodal

- [ColPali](https://arxiv.org/abs/2407.01449), Faysse et al., ICLR 2025. Recuperar páginas como imágenes con interacción tardía. En [[rag/que-es]] y [[rag/multimodal]].
- [ViDoRe V3](https://arxiv.org/abs/2601.08620), 2026. Banco de pruebas de RAG sobre documentos visuales. En [[rag/multimodal]].
- [VisRAG](https://arxiv.org/abs/2410.10594), 2024, y [DSE](https://arxiv.org/abs/2406.11251), 2024. Otras formas de recuperación visual de documentos. En [[rag/multimodal]].

## Fronteras de la recuperación

- [On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038), Google DeepMind, ICLR 2026. El techo de un solo vector y el conjunto LIMIT. En la [[rag/index|portada]], [[rag/embeddings]], [[rag/decidir]] y [[rag/fronteras]].
- [BRIGHT](https://arxiv.org/abs/2407.12883), 2024. Recuperación que exige razonar: 59,0 → 18,3 de nDCG@10. En la [[rag/index|portada]], [[rag/embeddings]] y [[rag/fronteras]].
- [ReasonIR-8B](https://arxiv.org/abs/2504.20595), Meta, 2025. Recuperador entrenado para razonar. En [[rag/fronteras]].
- [ReasonRank](https://arxiv.org/abs/2508.07050), ACL 2026. Reranker por listas que razona. En [[rag/fronteras]].
- [Promptriever](https://arxiv.org/abs/2409.11136), 2024. Recuperador que sigue instrucciones. En [[rag/fronteras]].
- [MUVERA](https://arxiv.org/abs/2405.19504), Google, 2024, y su [entrada en el blog de Google Research](https://research.google/blog/muvera-making-multi-vector-retrieval-as-fast-as-single-vector-search/), junio de 2025. Multivector al coste de un vector. En [[rag/multimodal]] y [[rag/fronteras]].
- [Compresión de multivectores en Weaviate](https://docs.weaviate.io/weaviate/configuration/compression/multi-vectors) y [posprocesado de FastEmbed](https://qdrant.tech/documentation/fastembed/fastembed-postprocessing/), Qdrant. MUVERA en producción. En [[rag/fronteras]].
- [Differentiable Search Index](https://arxiv.org/abs/2202.06991), Tay et al., NeurIPS 2022. Recuperación generativa. En [[rag/fronteras]].
- [Parametric RAG](https://arxiv.org/abs/2501.15915), Su et al., 2025, y [DyPRAG](https://arxiv.org/abs/2503.23895), 2025. Documentos convertidos en parámetros. En [[rag/fronteras]].
- [KBLaM](https://arxiv.org/abs/2410.10450), Microsoft, 2024. Base de conocimiento como pares clave-valor en la atención. En [[rag/fronteras]].
- [Understanding Parametric Knowledge Injection in Retrieval-Augmented Generation](https://arxiv.org/abs/2510.12668), Tang et al., 2025. No supera de forma consistente al RAG con texto; combinarlos funciona mejor. En [[rag/fronteras]].
- [Recursive Language Models](https://arxiv.org/abs/2512.24601), Zhang, Kraska y Khattab, 2025. El prompt largo como variable que el modelo explora con código. En [[rag/fronteras]].
- [Agentic Context Engineering](https://arxiv.org/abs/2510.04618), ICLR 2026. Contextos que se acumulan y se refinan. En [[rag/fronteras]].
- [Sleep-time Compute](https://arxiv.org/abs/2504.13171), Letta y UC Berkeley, 2025. Trabajo del agente entre interacciones. En [[rag/fronteras]].

## Agentes y búsqueda

- [ReAct](https://arxiv.org/abs/2210.03629), Yao et al., 2022. Razonamiento y acciones intercalados. En [[rag/que-es]] y [[rag/agentico]].
- [Search-R1](https://arxiv.org/abs/2503.09516), 2025. Enseñar a buscar con aprendizaje por refuerzo; cifras de la versión actual del artículo. En [[rag/que-es]] y [[rag/agentico]].
- [BrowseComp-Plus](https://arxiv.org/abs/2508.06600), 2025. Corpus fijo para separar el agente del recuperador. En la [[rag/index|portada]], [[rag/agentico]] y [[rag/fronteras]].
- [RAG-MCP](https://arxiv.org/abs/2505.03275), 2025. Recuperar las herramientas relevantes para cada consulta. En la [[rag/index|portada]] y [[rag/agentico]].
- [Building Claude Code with Boris Cherny](https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny), The Pragmatic Engineer, 2026. Por qué Claude Code usa glob y grep en lugar de un índice vectorial. En la [[rag/index|portada]] y [[rag/agentico]].
- [Introducing deep research](https://openai.com/index/introducing-deep-research/), OpenAI, febrero de 2025. En [[rag/que-es]] y [[rag/agentico]].

## Evaluación y benchmarks

- [The RAG Triad](https://www.trulens.org/getting_started/core_concepts/rag_triad/), TruLens. Relevancia del contexto, *groundedness* y relevancia de la respuesta. En [[rag/evaluacion]].
- [Ragas](https://arxiv.org/abs/2309.15217), Es et al., 2023. Métricas sin anotaciones humanas. En [[rag/evaluacion]].
- [ARES](https://arxiv.org/abs/2311.09476), NAACL 2024. Jueces ligeros corregidos con anotaciones humanas. En [[rag/evaluacion]].
- [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685), 2023. Acuerdo de GPT-4 como juez con las preferencias humanas. En [[rag/evaluacion]].
- [BEIR](https://arxiv.org/abs/2104.08663), 2021, y [MTEB](https://arxiv.org/abs/2210.07316), 2022. Recuperación sin entrenamiento previo en el dominio. En [[rag/evaluacion]].
- [MMTEB](https://arxiv.org/abs/2502.13595), Enevoldsen et al., ICLR 2025. MTEB ampliado a más de 250 idiomas. En [[rag/espanol-y-local]].
- [MessIRve](https://arxiv.org/abs/2409.05994), Valentini et al., EMNLP 2025. Casi 700.000 consultas reales en español. En [[rag/espanol-y-local]].
- [MultiHop-RAG](https://arxiv.org/abs/2401.15391), 2024. Preguntas de varios saltos. En [[rag/evaluacion]].
- [FRAMES](https://arxiv.org/abs/2409.12941), [CRAG](https://arxiv.org/abs/2406.04744) y [RGB](https://arxiv.org/abs/2309.01431). RAG de extremo a extremo y robustez al ruido. En [[rag/evaluacion]].
- [BrowseComp](https://arxiv.org/abs/2504.12516), 2025, y [GAIA](https://arxiv.org/abs/2311.12983), 2023. Agentes que buscan en la web. En [[rag/evaluacion]].

## Alucinaciones y conocimiento

- [MiniCheck](https://arxiv.org/abs/2404.10774), Tang et al., EMNLP 2024, y su [repositorio](https://github.com/Liyan06/MiniCheck). Un verificador pequeño con la precisión de GPT-4 a un coste 400 veces menor. En [[rag/generacion]] y [[rag/confianza]].
- [HHEM](https://huggingface.co/vectara/hallucination_evaluation_model) y [hallucination-leaderboard](https://github.com/vectara/hallucination-leaderboard), Vectara. Detector de alucinaciones y clasificación de modelos; datos del fabricante. En [[rag/generacion]] y [[rag/confianza]].
- [Detecting hallucinations in large language models using semantic entropy](https://doi.org/10.1038/s41586-024-07421-0), Farquhar et al., Nature 2024. Entropía semántica. En [[rag/confianza]].
- [Semantic Entropy Probes](https://arxiv.org/abs/2406.15927), Kossen et al., 2024. La misma señal desde los estados ocultos. En [[rag/confianza]].
- [RAGChecker](https://arxiv.org/abs/2408.08067), Ru et al., NeurIPS 2024, y su [repositorio](https://github.com/amazon-science/RAGChecker), Amazon. Diagnóstico por afirmaciones del recuperador y del generador. En [[rag/confianza]].
- [FaithJudge](https://arxiv.org/abs/2505.04847), Tamber et al., EMNLP 2025. Juez apoyado en alucinaciones anotadas. En [[rag/confianza]].
- [Sufficient Context](https://arxiv.org/abs/2411.06037), Joren et al., ICLR 2025, y [Deeper insights into RAG](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/), Google Research. Relevante no basta: tiene que ser suficiente. En la [[rag/index|portada]], [[rag/generacion]], [[rag/conocimiento]] y [[rag/decidir]].
- [ClashEval](https://arxiv.org/abs/2404.10198), Stanford, 2024. Cuándo adopta el modelo un dato erróneo del contexto. En la [[rag/index|portada]], [[rag/generacion]] y [[rag/conocimiento]].
- [Astute RAG](https://arxiv.org/abs/2410.07176), Wang et al., ACL 2025. Conocimiento interno y recuperado según su fiabilidad. En [[rag/conocimiento]].
- [ConflictBank](https://arxiv.org/abs/2408.12076), Su et al., 2024. Banco de pruebas de conflictos de conocimiento. En [[rag/conocimiento]].
- [HoH](https://arxiv.org/abs/2503.04800), ACL 2025. Información desactualizada en RAG, con 96.124 pares. En [[rag/conocimiento]].
- [MRAG](https://arxiv.org/abs/2412.15540), Zhang et al., 2024. Restricción temporal separada de la consulta. En [[rag/conocimiento]].
- [Re3](https://aclanthology.org/2026.acl-long.1180/), ACL 2026. Relevancia y recencia combinadas. En [[rag/conocimiento]].
- [FreshQA](https://arxiv.org/abs/2310.03214), Vu et al., 2023. Preguntas cuya respuesta cambia con el tiempo. En [[rag/conocimiento]].

## Seguridad

- [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/) y [LLM08:2025 Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/), OWASP. En la [[rag/index|portada]] y [[rag/seguridad]].
- [The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/), Simon Willison, junio de 2025. En la [[rag/index|portada]] y [[rag/seguridad]].
- [Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/), Meta, 31 de octubre de 2025. En la [[rag/index|portada]] y [[rag/seguridad]].
- [Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816), 2023. Vec2Text reconstruye el texto desde sus *embeddings*. En la [[rag/index|portada]], [[rag/seguridad]] y [[rag/espanol-y-local]].
- [PoisonedRAG](https://arxiv.org/abs/2402.07867), Zou et al., USENIX Security 2025. Envenenar el corpus con cinco textos. En [[rag/seguridad]].
- [Practical Poisoning Attacks against Retrieval-Augmented Generation](https://arxiv.org/abs/2504.03957), 2025. CorruptRAG, con un solo texto. En [[rag/seguridad]].
- [Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/abs/2506.08837), Beurer-Kellner et al., junio de 2025. Seis patrones de diseño. En [[rag/seguridad]].
- [Defeating Prompt Injections by Design](https://arxiv.org/abs/2503.18813), 2025. CaMeL: 77 % de tareas con seguridad demostrable frente al 84 % sin defensa. En [[rag/seguridad]].
- [Defending Against Indirect Prompt Injection Attacks With Spotlighting](https://arxiv.org/abs/2403.14720), Hines et al., 2024. Marcar el texto no confiable. En [[rag/seguridad]].
- [Prompt Shields](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection), Microsoft. Spotlighting en vista previa. En [[rag/seguridad]].
- [The Instruction Hierarchy](https://arxiv.org/abs/2404.13208), Wallace et al., 2024. Prioridad entre sistema, usuario y herramientas. En [[rag/seguridad]].

## Producción, producto y local

- [Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html), NVIDIA. Tamaño de fragmento, exactitud y tiempo al primer token, con su propia arquitectura de referencia. En la [[rag/index|portada]], [[rag/chunking]], [[rag/reranking-y-contexto]] y [[rag/produccion]].
- [Citations and Trust in LLM Generated Responses](https://arxiv.org/abs/2501.01303), Ding et al., AAAI 2025. Las citas suben la confianza aunque sean aleatorias. En [[rag/producto]].
- [Explainable AI in Chat Interfaces](https://www.nngroup.com/articles/explainable-ai/), Nielsen Norman Group, 12 de diciembre de 2025. Cómo mostrar las citas. En [[rag/producto]].
- [«I'm Not Sure, But...»](https://arxiv.org/abs/2405.00623), Kim et al., FAccT 2024. «No estoy seguro» frente a la forma impersonal. En [[rag/producto]].
- [2024: The State of Generative AI in the Enterprise](https://menlovc.com/2024-the-state-of-generative-ai-in-the-enterprise/), Menlo Ventures. Encuesta de una firma de capital riesgo a 600 responsables de TI de EE. UU. En [[rag/producto]].
- [On-device information retrieval](https://www.thoughtworks.com/radar/techniques/on-device-information-retrieval), Thoughtworks Technology Radar, 5 de noviembre de 2025. Recuperación en el dispositivo con sqlite-vec y EmbeddingGemma. En [[rag/espanol-y-local]].
- [Ficha de EmbeddingGemma](https://ai.google.dev/gemma/docs/embeddinggemma/model_card), Google. 300 millones de parámetros, más de 100 idiomas y Matryoshka. En [[rag/espanol-y-local]].
- [EdgeRAG](https://arxiv.org/abs/2412.21023), Seemakhupt et al., 2024. RAG en dispositivos con poca memoria. En [[rag/espanol-y-local]].
- [Language analyzers](https://www.elastic.co/docs/reference/text-analysis/analysis-lang-analyzer), Elastic. Analizadores para español, catalán, gallego y vasco. En [[rag/espanol-y-local]].
- [unaccent](https://www.postgresql.org/docs/current/unaccent.html), PostgreSQL. Quitar los acentos antes de indexar. En [[rag/espanol-y-local]].

## Proveedores

Lo que publican Anthropic, OpenAI y Google sobre sus propios productos y técnicas. Sus cifras son del fabricante.

### Anthropic

- [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), septiembre de 2024. Contexto antepuesto a cada fragmento; 67 % menos de fallos de recuperación con reranking; probar sin RAG si el corpus cabe en unos 200.000 tokens. En la [[rag/index|portada]], [[rag/que-es]], [[rag/anatomia]], [[rag/chunking]], [[rag/recuperacion]], [[rag/reranking-y-contexto]], [[rag/paradigmas-avanzados]] y [[rag/decidir]].
- [Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol), noviembre de 2024. En [[rag/que-es]].
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), diciembre de 2024. Agentes como modelos que usan herramientas en bucle. En la [[rag/index|portada]], [[rag/agentico]] y [[rag/decidir]].
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), junio de 2025. Orquestador y subagentes; unas 15 veces los tokens de un chat. En la [[rag/index|portada]], [[rag/agentico]], [[rag/decidir]] y [[rag/produccion]].
- [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), septiembre de 2025. Recuperación justo a tiempo y el contexto como recurso finito. En [[rag/que-es]], [[rag/agentico]] y [[rag/reranking-y-contexto]].
- [Managing context on the Claude Developer Platform](https://www.anthropic.com/news/context-management), septiembre de 2025. Edición de contexto y memoria. En [[rag/decidir]].
- [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills), octubre de 2025. Divulgación progresiva. En [[rag/decidir]].
- [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp), noviembre de 2025. De 150.000 a 2.000 tokens. En la [[rag/index|portada]], [[rag/agentico]] y [[rag/decidir]].
- [Introducing advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use), noviembre de 2025. Búsqueda de herramientas. En [[rag/decidir]].
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). Empezar con 20 a 50 tareas. En [[rag/evaluacion]].
- [Components of agent memory](https://www.anthropic.com/engineering/components-of-agent-memory). El *dreaming* de la memoria. En [[rag/fronteras]].
- Documentación de la API de Claude: [consejos para contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips) (en la [[rag/index|portada]], [[rag/anatomia]], [[rag/reranking-y-contexto]] y [[rag/generacion]]), [Citations](https://platform.claude.com/docs/en/build-with-claude/citations) y [Search results](https://platform.claude.com/docs/en/build-with-claude/search-results) (en [[rag/generacion]]) y [Programmatic tool calling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling) (en [[rag/decidir]]).

### OpenAI

- [Optimizing LLM accuracy](https://developers.openai.com/api/docs/guides/optimizing-llm-accuracy). Prompt, RAG o ajuste fino según el síntoma. En [[rag/decidir]].
- [Retrieval](https://developers.openai.com/api/docs/guides/retrieval) y [File search](https://developers.openai.com/api/docs/guides/tools-file-search). Su RAG gestionado. En [[rag/decidir]].
- [Assistants migration guide](https://developers.openai.com/api/docs/assistants/migration). Cierre de la Assistants API el 26 de agosto de 2026. En [[rag/decidir]].
- [Deprecations](https://developers.openai.com/api/docs/deprecations). Retiradas de la API de OpenAI: la Assistants API y el ajuste fino de autoservicio (15 de diciembre de 2026). En [[rag/decidir]].

### Google

- [Introducing the File Search Tool in Gemini API](https://blog.google/technology/developers/file-search-gemini-api/), 6 de noviembre de 2025, y su [documentación](https://ai.google.dev/gemini-api/docs/file-search). RAG gestionado con citas. En [[rag/decidir]].

## Sectores

- [Hallucination-Free? Assessing the Reliability of Leading AI Legal Research Tools](https://arxiv.org/abs/2405.20362), Magesh et al., Stanford RegLab y HAI, 2024. Entre el 17 % y el 33 % de alucinaciones en herramientas jurídicas con RAG. En la [[rag/index|portada]], [[rag/que-es]] y [[rag/sectores]].
- [Large Legal Fictions](https://arxiv.org/abs/2401.01301), Dahl et al., 2024. Chatbots generalistas en preguntas jurídicas. En [[rag/sectores]].
- [Benchmarking Retrieval-Augmented Generation for Medicine](https://arxiv.org/abs/2402.13178), Xiong et al., 2024. MIRAGE y MedRAG: hasta un 18 % más de precisión. En [[rag/sectores]].
- [FinanceBench](https://arxiv.org/abs/2311.11944), Islam et al., 2023. Preguntas sobre informes de empresas cotizadas. En la [[rag/index|portada]] y [[rag/sectores]].
- [Decomposing Retrieval Failures in RAG for Long-Document Financial Question Answering](https://arxiv.org/abs/2602.17981), Kobeissi y Langlais, 2026. El sistema encuentra el documento y no la página; un clasificador de páginas mejora la recuperación. En [[rag/sectores]].
- [PaperQA2](https://arxiv.org/abs/2409.13740), Skarlinski et al., 2024. Agente sobre literatura científica y detección de contradicciones. En [[rag/sectores]].

## Regulación

No es consejo jurídico: son los textos oficiales que citan las páginas.

- [Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng), Reglamento de Inteligencia Artificial. En [[rag/producto]].
- [Reglamento (UE) 2026/1744](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601744), Ómnibus digital sobre IA, publicado el 24 de julio de 2026. El nuevo calendario. En [[rag/producto]].
- Reglamento General de Protección de Datos: [texto oficial](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (derecho de supresión, artículo 17, en [[rag/espanol-y-local]]) y [versión en español](https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32016R0679) (datos de salud, artículo 9, en [[rag/sectores]]).

## Ver también

- [[harness/fuentes]]
- [[paginas/fuentes]]
- [[biblioteca/index]]
