---
titulo: MUVERA
descripcion: "Técnica de Google que convierte el conjunto de vectores de un modelo multivector en uno solo de tamaño fijo, para buscar con un índice ANN normal."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: MUVERA (Multi-Vector Retrieval via Fixed Dimensional Encodings)
aliases: [Multi-Vector Retrieval via Fixed Dimensional Encodings, fixed dimensional encodings, FDE]
tags: [rag, embeddings, indices]
relacionados: ["[[rag/fronteras]]", "[[rag/multimodal]]", "[[glosario/interaccion-tardia]]", "[[glosario/ann]]"]
---

MUVERA convierte el conjunto de vectores que produce un modelo multivector, como ColBERT para texto o [[glosario/colpali|ColPali]] para páginas, en un único vector de tamaño fijo cuyo producto interno aproxima la similitud multivector, con garantías teóricas ([MUVERA](https://arxiv.org/abs/2405.19504)). Así, la primera etapa de la búsqueda usa un índice [[glosario/ann|ANN]] normal, y la similitud multivector exacta solo se calcula sobre los candidatos.

## En la práctica

Los modelos de [[glosario/interaccion-tardia|interacción tardía]] son más precisos y mucho más caros de indexar y buscar. MUVERA reduce ese coste sin renunciar a ellos: según sus autores, en BEIR consigue de media un 10 % más de *recall* con un 90 % menos de latencia que las implementaciones multivector anteriores. Weaviate lo ofrece como compresión de multivectores, y Qdrant lo incluye en FastEmbed. Encaja sobre todo en RAG visual, donde ColPali guarda muchos vectores por página.

## Ver también

- [[rag/fronteras]]
- [[rag/multimodal]]
- [[glosario/colpali]]
- [[glosario/hnsw]]
