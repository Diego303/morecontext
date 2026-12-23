---
titulo: "File Search de Gemini busca en imágenes y cita la página"
descripcion: Desde el 5 de mayo de 2026, el RAG gestionado de la Gemini API indexa imágenes con gemini-embedding-2 y sus citas pueden llevar la página y la imagen exacta. Qué cambia al citar y qué límites tiene.
creado: 2026-05-05
estado: publicado
categoria: herramientas
tags: [rag, rag-gestionado, multimodal, citas, gemini]
fuente:
  titulo: Gemini API · Registro de cambios
  url: https://ai.google.dev/gemini-api/docs/changelog
relacionados: ["[[rag/multimodal]]", "[[rag/decidir]]", "[[rag/generacion]]", "[[glosario/grounding]]"]
---

## Qué es

File Search es el RAG gestionado de la Gemini API: guarda tus ficheros, los trocea, los embebe y responde con citas. Salió en vista previa pública el 6 de noviembre de 2025. El 5 de mayo de 2026, Google lo amplió a búsqueda multimodal: indexa y busca imágenes de forma nativa con el modelo `gemini-embedding-2`, y las citas pueden indicar la página donde está la información y la imagen citada ([registro de cambios](https://ai.google.dev/gemini-api/docs/changelog)).

## Qué cambia en la práctica

Según la [documentación de File Search](https://ai.google.dev/gemini-api/docs/file-search):

- **Citas que se comprueban en la página.** Con documentos paginados, como los PDF, la cita puede traer el número de página. La documentación dice «puede»: trátalo como un dato opcional y no diseñes la interfaz suponiendo que siempre llega.
- **La imagen citada se recupera tal cual.** Cuando el modelo se apoya en un fragmento de imagen, la cita incluye un `media_id` estable con el que descargas ese fragmento para enseñarlo junto a la respuesta.
- **El modelo se elige al crear el almacén.** El modelo por defecto solo trata texto; para imágenes, el almacén se crea con `gemini-embedding-2`.
- **El coste se paga al indexar.** Pagas los *embeddings* al indexar y los fragmentos recuperados como tokens de contexto; el almacenamiento y los *embeddings* de la consulta no se cobran.
- **Sus límites.** Audio y vídeo no están soportados, y File Search no se combina con la búsqueda de Google ni con URL Context.

## Qué hacer

1. Si tu corpus tiene tablas, gráficos o escaneos, compara la búsqueda sobre imágenes con extraer el texto: [[rag/multimodal]] explica las estrategias y cuándo compensa cada una.
2. Cuando llegue la página, enséñala con la cita, y comprueba en tu evaluación que es la correcta ([[rag/generacion]], [[rag/evaluacion]]).
3. Para decidir entre este RAG gestionado y montar el tuyo, [[rag/decidir]].
