---
titulo: Self-RAG
descripcion: Técnica que entrena al generador para decidir con tokens especiales si recupera, si cada pasaje es relevante y si lo que escribe está respaldado.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Self-Reflective Retrieval-Augmented Generation
aliases: [Self-Reflective RAG, tokens de reflexión, reflection tokens]
tags: [rag]
relacionados: ["[[rag/paradigmas-avanzados]]", "[[glosario/crag]]", "[[glosario/rag-adaptativo]]"]
---

Self-RAG entrena al propio modelo generador para emitir **tokens de reflexión** sobre cuatro preguntas: si conviene recuperar, si cada pasaje es relevante, si lo que escribe está respaldado por el pasaje (del todo, en parte o nada) y cómo de útil es la respuesta, de 1 a 5 ([Asai et al., 2023](https://arxiv.org/abs/2310.11511)). Al generar, produce varias continuaciones, una por pasaje, y las ordena con esas críticas.

## En la práctica

Los autores entrenaron modelos de 7.000 y 13.000 millones de parámetros. Para usarlo tal cual hay que ajustar el modelo, así que no se aplica a un modelo por API. Lo que sí se lleva a cualquier sistema es la idea: decidir si hace falta buscar y comprobar con un [[glosario/modelo-juez|juez]] si lo recuperado sirve y si la respuesta está respaldada. Esa versión práctica, sin entrenar nada, es un bucle correctivo como el de [[glosario/crag|CRAG]].

## No confundir con

- **[[glosario/crag|CRAG]]**: deja el generador como está y añade un evaluador aparte de la recuperación.

## Ver también

- [[rag/paradigmas-avanzados]]
- [[rag/consultas-y-routing]]
- [[glosario/fidelidad]]
- [[biblioteca/self-rag]]
