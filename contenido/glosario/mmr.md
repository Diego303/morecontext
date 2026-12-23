---
titulo: MMR
descripcion: Maximal Marginal Relevance, un criterio que elige los resultados de uno en uno equilibrando su relevancia con lo distintos que son de los ya elegidos.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Maximal Marginal Relevance
aliases: [Maximal Marginal Relevance, MMR, diversidad de resultados, relevancia marginal máxima]
tags: [rag, busqueda]
relacionados: ["[[rag/reranking-y-contexto]]", "[[glosario/reranking]]"]
---

La *Maximal Marginal Relevance* (MMR), de Carbonell y Goldstein ([SIGIR 1998](https://www.cs.cmu.edu/~jgc/publication/MMR_DiversityBased_Reranking_SIGIR_1998.pdf)), reordena una lista de candidatos para que no se repitan. Los elige de uno en uno: en cada paso toma el que maximiza su relevancia para la consulta menos su parecido con los ya elegidos, mezclados con un peso λ. Con λ = 1 es el orden por relevancia de siempre; con λ = 0, la lista más variada posible.

## En la práctica

Si tu corpus tiene versiones, plantillas o páginas copiadas, los cinco primeros candidatos pueden ser el mismo párrafo cinco veces, y el modelo recibe una sola idea repetida. MMR merece la pena cuando ves esos duplicados en el contexto. Muchas bases vectoriales y frameworks la traen como opción de búsqueda. Si los duplicados vienen del corpus, quitarlos en la ingesta resuelve el problema una sola vez en lugar de en cada consulta.

## No confundir con

- **[[glosario/mrr|MRR]]**: una métrica que mide en qué posición aparece el primer resultado relevante. Se parece en las siglas y nada más.

## Ver también

- [[rag/reranking-y-contexto]]
- [[glosario/reranking]]
- [[rag/ingesta]]
