---
titulo: CAG (Cache-Augmented Generation)
descripcion: "Precargar todo el corpus en el contexto del modelo y reutilizar su caché KV en cada consulta, sin buscar nada: la alternativa al RAG cuando el corpus es pequeño y estable."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Cache-Augmented Generation
aliases: [CAG, cache-augmented generation, generación aumentada por caché]
tags: [rag, contexto]
relacionados: ["[[rag/paradigmas-avanzados]]", "[[rag/que-es]]", "[[glosario/kv-cache]]", "[[glosario/prompt-caching]]"]
---

CAG (*cache-augmented generation*) sustituye la recuperación por la precarga: mete todos los documentos en el contexto, calcula una vez la [[glosario/kv-cache|caché KV]] y la reutiliza en cada pregunta, sin buscar nada ([Chan et al., 2024](https://arxiv.org/abs/2412.15605), artículo corto de The Web Conference 2025).

## En la práctica

Con un modelo por API equivale a poner el corpus entero en el prompt con [[glosario/prompt-caching|prompt caching]]. Anthropic recomienda probarlo primero si la base de conocimiento cabe en unos 200.000 tokens, unas 500 páginas ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). Encaja cuando el corpus es pequeño, estable y cabe con holgura en la ventana. Deja de encajar por tres motivos: el coste de cada llamada crece con el corpus, el rendimiento se degrada al llenar la ventana ([[glosario/context-rot|context rot]]) y cada cambio en los documentos invalida la caché. Si el corpus crece, cambia a menudo o cada usuario ve una parte distinta, vuelves al RAG.

## No confundir con

- **[[glosario/cache-semantica|Caché semántica]]**: reutiliza respuestas ya generadas para preguntas parecidas. CAG reutiliza el cálculo del contexto, y cada respuesta se genera de nuevo.

## Ver también

- [[rag/paradigmas-avanzados]]
- [[rag/que-es]]
- [[glosario/contexto-largo]]
- [[glosario/rag]]
