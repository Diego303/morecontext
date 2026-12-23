---
titulo: Inversión de embeddings
descripcion: "Reconstruir el texto original a partir de sus vectores. Por eso una base vectorial se protege como los documentos que contiene."
estado: publicado
creado: 2026-12-23
categoria: seguridad
ingles: Embedding inversion
aliases: [embedding inversion, Vec2Text, reconstrucción desde vectores]
tags: [seguridad, privacidad, rag]
relacionados: ["[[rag/seguridad]]", "[[rag/espanol-y-local]]", "[[glosario/embeddings]]", "[[glosario/vector-store]]"]
---

La inversión de embeddings es el ataque que recupera el texto a partir de su vector. Un *embedding* parece una lista de números sin significado, pero guarda lo bastante del texto para reconstruirlo: Vec2Text recupera exactamente el 92 % de los textos de 32 tokens a partir de sus embeddings ([Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816)).

## En la práctica

Un volcado de tu [[glosario/vector-store|base vectorial]] es, a efectos prácticos, un volcado de tus documentos. Trata los vectores como datos sensibles: cifrado, control de acceso y la misma retención que los textos de los que salen. Si el texto tenía datos personales, el vector también, y el derecho de supresión lo alcanza. OWASP lo recoge entre las debilidades de vectores y embeddings de su Top 10 para aplicaciones con LLM de 2025 ([LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)).

## Ver también

- [[rag/seguridad]]
- [[rag/espanol-y-local]]
- [[glosario/embeddings]]
- [[glosario/envenenamiento-de-corpus]]
