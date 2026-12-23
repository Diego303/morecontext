---
titulo: OCR
descripcion: Reconocimiento óptico de caracteres. Convierte en texto lo que solo es imagen, como un PDF escaneado o una foto de un documento, para poder trocearlo e indexarlo.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Optical character recognition
aliases: [reconocimiento óptico de caracteres, optical character recognition]
tags: [rag, ingesta]
relacionados: ["[[rag/ingesta]]", "[[rag/multimodal]]", "[[glosario/parsing]]", "[[glosario/colpali]]"]
---

El OCR (*optical character recognition*) saca el texto de una imagen. En un RAG hace falta cuando el documento no trae texto, solo píxeles: un PDF escaneado, una foto de un contrato o una captura. Sin ese paso, el documento no existe para la búsqueda.

## En la práctica

Es una parte del [[glosario/parsing|parsing]], y la que más errores mete: caracteres confundidos, columnas mezcladas, tablas que pierden su forma. Las herramientas de parsing actuales lo traen dentro, como [[herramientas/docling|Docling]] o [[herramientas/marker|marker]], y hoy también se hace con modelos de visión. Revisa a mano una muestra del texto extraído antes de indexar: un error de OCR en un código de producto lo vuelve imposible de encontrar. Si los documentos son muy visuales, la alternativa es no pasar por texto y recuperar las páginas como imágenes ([[rag/multimodal]]).

## No confundir con

- **[[glosario/colpali|ColPali]]**: recupera la imagen de la página sin convertirla a texto.

## Ver también

- [[rag/ingesta]]
- [[rag/multimodal]]
- [[cursos/rag-a-fondo/06-el-corpus-manda]]
