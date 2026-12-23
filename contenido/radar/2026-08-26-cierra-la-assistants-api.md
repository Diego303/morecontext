---
titulo: "Cierra la Assistants API de OpenAI: qué pasa con tu file search"
descripcion: OpenAI cerró la Assistants API el 26 de agosto de 2026. File search sigue como herramienta de la Responses API sobre vector stores; la configuración y el historial pasan a tu lado.
creado: 2026-08-26
estado: publicado
categoria: herramientas
tags: [rag, rag-gestionado, openai, migracion]
fuente:
  titulo: Assistants migration guide · Documentación de OpenAI
  url: https://developers.openai.com/api/docs/assistants/migration
relacionados: ["[[rag/decidir]]", "[[rag/producto]]", "[[glosario/vector-store]]", "[[rag/evaluacion]]"]
---

## Qué es

OpenAI cerró la Assistants API el 26 de agosto de 2026, un año después de anunciarlo, y ya no está disponible. Su [tabla de retiradas](https://developers.openai.com/api/docs/deprecations) da como sustitutas la Responses API y la Conversations API. La [guía de migración](https://developers.openai.com/api/docs/assistants/migration) traduce cada pieza: el asistente pasa a ser configuración que mandas en cada petición (modelo, instrucciones y herramientas), los hilos pasan a *conversations*, las ejecuciones a respuestas y los pasos de ejecución a *items*.

## Qué cambia en la práctica

En un RAG montado sobre Assistants, la recuperación sigue: *file search* es una herramienta alojada de la Responses API que busca en *[[glosario/vector-store|vector stores]]* ([File search](https://developers.openai.com/api/docs/guides/tools-file-search)). Lo que cambia es dónde vive el resto:

- **La configuración vuelve a tu código.** Modelo, instrucciones y herramientas viajan en cada petición. La guía recomienda guardarlos en un módulo versionado de tu aplicación.
- **El historial lo reconstruyes tú.** Para cada hilo, la guía pide crear una *conversation* con los mensajes y resultados de herramientas que tengas guardados, en su orden original.
- **Puedes buscar sin el modelo.** Los mismos *vector stores* responden a búsquedas directas con la Retrieval API ([Retrieval](https://developers.openai.com/api/docs/guides/retrieval)). Te sirve para evaluar la recuperación aparte de la generación, o para llevar los fragmentos a otro modelo.

## Qué hacer

1. Si te queda código con `client.beta.threads` o `assistant_id`, ya no responde: migra con la guía, empezando por la configuración y el historial.
2. Revisa los valores por defecto de *file search* (troceado, número de resultados, búsqueda híbrida) que resume [[rag/decidir]], y fija los que no te valgan.
3. Evalúa la recuperación por separado con la búsqueda directa y tu [[plantillas/conjunto-de-evaluacion-rag|conjunto de evaluación]] ([[rag/evaluacion]]). Si un RAG gestionado se te queda corto, [[rag/producto]] compara las opciones.
