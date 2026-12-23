---
titulo: RAG naive
descripcion: "La forma más simple de RAG: indexar, recuperar los fragmentos más parecidos y generar, sin ninguna mejora entre los pasos."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Naive RAG
aliases: [naive RAG, RAG ingenuo, RAG básico, retrieve-read]
tags: [rag]
relacionados: ["[[rag/anatomia]]", "[[rag/que-es]]", "[[glosario/rag]]", "[[glosario/rag-modular]]"]
---

El RAG naive es la versión mínima de la [[glosario/rag|generación aumentada por recuperación]]: se trocean y embeben los documentos, se buscan los fragmentos más parecidos a la pregunta y se pasan al modelo junto con ella. El survey de [Gao et al.](https://arxiv.org/abs/2312.10997) lo llama así y lo describe como un esquema *retrieve-read*: recuperar y leer, sin nada en medio.

## En la práctica

Es el punto de partida correcto, porque te da una línea base que medir. Sus fallos son conocidos: busca con la pregunta tal como llega, confía en el orden de la búsqueda vectorial y mete en el prompt todo lo que recupera. El RAG avanzado añade mejoras antes de buscar (reescribir la consulta, mejores metadatos) y después ([[glosario/reranking|reranking]], compresión), y cada una se justifica con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]].

## No confundir con

- **[[glosario/rag-modular|RAG modular]]**: rompe el pipeline en módulos intercambiables y admite flujos con ramas o bucles; el naive es una línea recta.

## Ver también

- [[rag/anatomia]]
- [[rag/que-es]]
- [[recetas/rag-minimo-viable]]
- [[glosario/rag-agentico]]
