---
titulo: RAPTOR
descripcion: Técnica de RAG que construye un árbol de resúmenes agrupando fragmentos parecidos y busca en todos sus niveles, para preguntas que piden una visión de conjunto.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Recursive Abstractive Processing for Tree-Organized Retrieval
aliases: [árbol de resúmenes, collapsed tree, Recursive Abstractive Processing for Tree-Organized Retrieval]
tags: [rag]
relacionados: ["[[rag/paradigmas-avanzados]]", "[[glosario/graphrag]]"]
---

RAPTOR construye un árbol de resúmenes sobre el corpus para responder preguntas que ningún fragmento suelto contiene ([Sarthi et al., 2024](https://arxiv.org/abs/2401.18059)). Trocea en fragmentos cortos, agrupa los parecidos, resume cada grupo con un modelo de lenguaje y repite sobre los resúmenes hasta que el árbol no da para más. Al consultar, busca en todos los nodos de todos los niveles a la vez.

## En la práctica

Encaja en preguntas temáticas sobre documentos largos, como «¿cómo cambia el protagonista a lo largo de la novela?», que necesitan información repartida por todo el texto. Con GPT-4 como lector, mejoró en 20 puntos absolutos el mejor resultado publicado en QuALITY, un banco de preguntas sobre textos largos. El coste está en la indexación: una llamada al modelo por grupo y por nivel, que se repite cuando cambian los documentos. En un corpus que cambia a diario, eso pesa. Pruébalo solo si fallan las preguntas sobre todo un documento y lo has medido.

## No confundir con

- **[[glosario/graphrag|GraphRAG]]**: también resume para responder preguntas globales, pero sobre un grafo de entidades y sus comunidades, y no sobre grupos de fragmentos parecidos.

## Ver también

- [[rag/paradigmas-avanzados]]
- [[rag/decidir]]
- [[rag/grafos-y-datos]]
- [[biblioteca/raptor]]
