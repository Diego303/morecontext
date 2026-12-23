---
titulo: Step-back prompting
descripcion: Técnica que pide al modelo una pregunta más general antes de la concreta, para recuperar y razonar también con los conceptos de fondo.
estado: publicado
creado: 2026-12-23
categoria: prompting
ingles: Step-back prompting
aliases: [step-back, pregunta de paso atrás, Take a Step Back]
tags: [rag, prompting, consulta]
relacionados: ["[[rag/consultas-y-routing]]", "[[glosario/reescritura-de-consulta]]", "[[glosario/hyde]]"]
---

El *step-back prompting* hace que el modelo dé un paso atrás: antes de responder una pregunta llena de detalles, formula una más general sobre el concepto o el principio que hay detrás, y usa esa respuesta para guiar el razonamiento. Lo presentaron Zheng et al. en ICLR 2024 ([Take a Step Back](https://arxiv.org/abs/2310.06117)); con PaLM-2L subió el rendimiento un 27 % en TimeQA y un 7 % en MuSiQue.

## En la práctica

En un RAG se usa como transformación de la consulta: se busca con la pregunta original y con la general, y las dos listas de resultados llegan al modelo. Sirve cuando la respuesta necesita un concepto que la pregunta no nombra. «Si se duplica la temperatura de un gas y su volumen baja a la mitad, ¿qué le pasa a la presión?» recupera mejor si también buscas la ley de los gases ideales. Las cifras son de sus autores con sus conjuntos; mide en el tuyo.

## No confundir con

- **[[glosario/hyde|HyDE]]**: genera una respuesta hipotética y busca con ella; step-back genera una pregunta más amplia.

## Ver también

- [[rag/consultas-y-routing]]
- [[glosario/reescritura-de-consulta]]
- [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]
