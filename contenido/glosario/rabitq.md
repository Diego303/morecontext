---
titulo: RaBitQ
descripcion: Método de cuantización de vectores que guarda cada dimensión en un bit con una cota teórica del error de las distancias. Lo usan ya Elasticsearch, Milvus y FAISS.
estado: publicado
creado: 2026-12-23
categoria: contexto
aliases: [cuantización RaBitQ, IVF_RABITQ, IndexRaBitQ]
tags: [rag, bases-vectoriales, embeddings]
relacionados: ["[[rag/indices]]", "[[glosario/cuantizacion-binaria]]", "[[glosario/cuantizacion-de-producto]]", "[[herramientas/milvus]]"]
---

RaBitQ es un método de cuantización que convierte un vector de D dimensiones en una cadena de D bits y garantiza una cota teórica del error al estimar las distancias. Lo presentaron Gao y Long en SIGMOD 2024 ([RaBitQ](https://arxiv.org/abs/2405.12497)), motivados porque la [[glosario/cuantizacion-de-producto|cuantización de producto]] y sus variantes no tienen esa garantía y, según los autores, fallan de forma grave en algunos conjuntos reales.

## En la práctica

No lo implementas tú: lo eliges en el motor. Elasticsearch basó en él su Better Binary Quantization ([Elastic](https://www.elastic.co/search-labs/blog/better-binary-quantization-lucene-elasticsearch)), [[herramientas/milvus|Milvus]] ofrece el índice IVF_RABITQ ([Milvus](https://milvus.io/docs/ivf-rabitq.md)) y FAISS trae `IndexRaBitQ`. Como en toda cuantización binaria, recupera más candidatos de los que necesitas y reordénalos con los vectores completos, y mide el *recall* con tus preguntas antes de cambiar de índice.

## No confundir con

- **[[glosario/cuantizacion-binaria|Cuantización binaria]]** simple: también un bit por dimensión, sin la cota teórica del error de RaBitQ.

## Ver también

- [[rag/indices]]
- [[glosario/ann]]
- [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]
