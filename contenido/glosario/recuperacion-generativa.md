---
titulo: Recuperación generativa
descripcion: "Un modelo genera directamente el identificador del documento relevante, sin índice ni búsqueda por vectores. De momento vive en la investigación."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Generative retrieval
aliases: [generative retrieval, DSI, Differentiable Search Index]
tags: [rag, investigacion]
relacionados: ["[[rag/fronteras]]", "[[glosario/decodificacion-restringida]]", "[[glosario/embeddings]]"]
---

La recuperación generativa quita el índice: un modelo recibe la consulta y genera el identificador del documento relevante, como si fuera texto. El trabajo fundacional es DSI, *Differentiable Search Index*, que codifica todo el corpus en los parámetros de un Transformer y en sus pruebas supera a recuperadores de doble codificador ([Tay et al., NeurIPS 2022](https://arxiv.org/abs/2202.06991)).

## En la práctica

A favor tiene un solo modelo, sin base vectorial, que se integra con el modelo de lenguaje. En contra, añadir documentos exige reentrenar, cuesta escalar a corpus grandes y que cambian, y la [[glosario/decodificacion-restringida|decodificación restringida]] a identificadores válidos tiene sus límites. Para un sistema con documentos que cambian cada semana, hoy no es una opción. Vigílalo si tu corpus es estable y muy grande.

## No confundir con

- **[[glosario/rag|RAG]]**: también usa un modelo generativo, pero para redactar la respuesta a partir de lo que recupera un buscador. En la recuperación generativa el modelo hace de buscador.

## Ver también

- [[rag/fronteras]]
- [[rag/indices]]
- [[glosario/cag]]
