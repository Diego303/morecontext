---
titulo: Envenenamiento del corpus
descripcion: "Meter textos maliciosos en la base de conocimiento de un RAG para que el sistema dé una respuesta concreta cuando alguien haga la pregunta objetivo."
estado: publicado
creado: 2026-12-23
categoria: seguridad
ingles: Corpus poisoning
aliases: [corpus poisoning, envenenamiento de RAG, PoisonedRAG, knowledge poisoning]
tags: [seguridad, rag]
relacionados: ["[[rag/seguridad]]", "[[glosario/inyeccion-de-prompt]]", "[[glosario/envenenamiento-de-herramientas]]"]
---

El envenenamiento del corpus ataca un RAG por sus datos: alguien consigue que se indexen textos escritos para que la búsqueda los devuelva ante una pregunta concreta y el modelo responda lo que el atacante quiere. Le basta con que su texto entre en el índice: una web rastreada, un ticket, un PDF subido o una wiki que cualquiera edita.

## En la práctica

Es barato. PoisonedRAG (Zou et al., USENIX Security 2025) logró un 90 % de éxito metiendo cinco textos maliciosos por pregunta objetivo en una base de millones de textos, y las defensas que evaluaron no bastaron ([PoisonedRAG](https://arxiv.org/abs/2402.07867)). CorruptRAG (2025) lo consigue con un solo texto envenenado ([Practical Poisoning Attacks against Retrieval-Augmented Generation](https://arxiv.org/abs/2504.03957)). Las mitigaciones están en la ingesta: controlar quién escribe en el corpus, registrar la procedencia de cada documento, ponderar la autoridad de la fuente y probar el sistema con documentos envenenados en el red teaming.

## No confundir con

- **[[glosario/envenenamiento-de-herramientas|Envenenamiento de herramientas]]**: instrucciones escondidas en la descripción de una herramienta MCP. El del corpus actúa sobre los documentos que se recuperan.
- **[[glosario/inyeccion-de-prompt|Inyección indirecta]]**: el documento trae instrucciones para el modelo. El envenenamiento puede limitarse a meter datos falsos.

## Ver también

- [[rag/seguridad]]
- [[rag/ingesta]]
- [[glosario/inversion-de-embeddings]]
