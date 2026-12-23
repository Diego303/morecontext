---
titulo: Deduplicación
descripcion: Quitar del corpus las copias exactas y casi exactas de un mismo contenido antes de indexar, para que el top-k no se llene de repeticiones ni de versiones que se contradicen.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Deduplication
aliases: [deduplicar, dedup, deduplication, casi duplicados, near-duplicates]
tags: [rag, ingesta]
relacionados: ["[[rag/ingesta]]", "[[rag/conocimiento]]", "[[glosario/conflicto-de-conocimiento]]", "[[glosario/mmr]]"]
---

La deduplicación elimina del corpus el contenido repetido antes de indexarlo. Las copias exactas se detectan con un *hash* del contenido; las casi exactas, como un párrafo con una fecha distinta o el mismo documento exportado dos veces, con técnicas aproximadas como MinHash o SimHash.

## En la práctica

Sin ella, los cinco fragmentos que llegan al modelo pueden ser el mismo párrafo cinco veces, y la respuesta pierde todo lo demás. El otro riesgo son las versiones: dos políticas de devoluciones indexadas a la vez son un [[glosario/conflicto-de-conocimiento|conflicto]] asegurado. Por eso conviene una fuente de verdad por tema y retirar o marcar las versiones viejas ([[rag/conocimiento]]). Deduplica en la ingesta; [[glosario/mmr|MMR]] reduce la redundancia al recuperar, pero no sustituye a limpiar el corpus.

## No confundir con

- **[[glosario/mmr|MMR]]**: diversifica los resultados de cada búsqueda; no toca el índice.

## Ver también

- [[rag/ingesta]]
- [[rag/conocimiento]]
- [[cursos/rag-a-fondo/02-indexar-bien]]
