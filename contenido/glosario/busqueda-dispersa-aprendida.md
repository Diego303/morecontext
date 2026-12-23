---
titulo: Búsqueda dispersa aprendida
descripcion: Familia de recuperación en la que un modelo asigna pesos a los términos del vocabulario y añade términos relacionados, servida con un índice invertido como BM25.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Learned sparse retrieval
aliases: [learned sparse retrieval, SPLADE, recuperación dispersa aprendida, sparse embeddings, vectores dispersos, ELSER]
tags: [rag, busqueda]
relacionados: ["[[rag/recuperacion]]", "[[glosario/bm25]]", "[[glosario/busqueda-hibrida]]", "[[glosario/embeddings]]"]
---

La búsqueda dispersa aprendida está entre [[glosario/bm25|BM25]] y los [[glosario/embeddings|embeddings]] densos. Un modelo asigna un peso a cada término del vocabulario y añade términos que no aparecen en el texto pero están relacionados con él: expande el documento. El resultado se sirve con un índice invertido, igual que BM25, y se puede leer: ves qué términos pesan y cuánto.

## En la práctica

**SPLADE** es la referencia de la familia: su segunda versión obtuvo en 2021 resultados del estado del arte en BEIR, un banco de pruebas con dominios para los que el modelo no se entrenó ([SPLADE v2](https://arxiv.org/abs/2109.10086)). Si ya usas Elasticsearch u OpenSearch, ELSER y la búsqueda *neural sparse* son la forma más directa de probarla. BGE-M3 hace recuperación densa, multivector y dispersa con un solo modelo. Encaja como tercera señal de una [[glosario/busqueda-hibrida|búsqueda híbrida]] o como sustituto de BM25 cuando el vocabulario del usuario y el de los documentos no coinciden.

## No confundir con

- **[[glosario/bm25|BM25]]**: también es disperso, pero sus pesos salen de contar palabras, sin modelo, y no añade términos que no estén en el texto.

## Ver también

- [[rag/recuperacion]]
- [[recetas/busqueda-hibrida-con-bm25]]
- [[glosario/rrf]]
