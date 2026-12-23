---
titulo: Chunking por proposiciones
descripcion: Trocear el texto en proposiciones, afirmaciones atómicas que se entienden solas, en lugar de pasajes de tamaño fijo. Afina la recuperación de hechos concretos a cambio de generarlas con un modelo.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Proposition chunking
aliases: [proposiciones, troceado por proposiciones, chunking proposicional, proposition chunking, propositional retrieval]
tags: [rag, chunking]
relacionados: ["[[rag/chunking]]", "[[glosario/chunking]]", "[[glosario/documento-padre]]"]
---

El *chunking* por proposiciones usa como unidad de índice la proposición: una expresión atómica que recoge un solo hecho y se entiende sin el resto del texto. «La empresa se fundó en 2019 en Valencia» se parte en dos: dónde se fundó y cuándo. La idea y el nombre vienen de [Dense X Retrieval](https://arxiv.org/abs/2312.06648) (Chen et al., 2023), que encontró que indexar proposiciones superaba a indexar pasajes en recuperación.

## En la práctica

Las proposiciones se generan con un modelo de lenguaje antes de indexar, y eso cuesta: una llamada por pasaje y un índice con muchas más entradas. Compensa en corpus pequeños y valiosos con preguntas factuales de grano fino. Para preguntas que necesitan contexto amplio, combínalo con [[glosario/documento-padre|documento padre]]: recuperas la proposición y entregas el pasaje del que sale.

## No confundir con

- **[[glosario/late-chunking|Late chunking]]**: trocea después de pasar el documento entero por el modelo de embeddings; no reescribe el texto.

## Ver también

- [[rag/chunking]]
- [[glosario/chunking]]
- [[recetas/trocear-documentos]]
