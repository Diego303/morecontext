---
titulo: MTEB
descripcion: Benchmark público de modelos de embeddings con tareas de recuperación, clasificación, clustering y similitud; su leaderboard es la referencia para elegir candidatos.
estado: publicado
creado: 2026-12-23
categoria: evals
ingles: Massive Text Embedding Benchmark
aliases: [Massive Text Embedding Benchmark, MMTEB, leaderboard de MTEB, MTEB multilingüe]
tags: [rag, embeddings, evals]
relacionados: ["[[rag/embeddings]]", "[[glosario/embeddings]]", "[[glosario/contaminacion-de-benchmark]]"]
---

MTEB (*Massive Text Embedding Benchmark*) compara modelos de [[glosario/embeddings|embeddings]] en muchas tareas: recuperación, clasificación, *clustering*, similitud semántica y reordenación. Su versión multilingüe, [MMTEB](https://arxiv.org/abs/2502.13595) (ICLR 2025), lo amplió a más de 500 tareas en más de 250 idiomas, y el [leaderboard](https://huggingface.co/spaces/mteb/leaderboard) es donde casi todos los fabricantes publican sus cifras.

## En la práctica

Úsalo para hacer una lista corta, y decide con tus propias preguntas. Tres cuidados al leerlo:

- Mira la columna de **recuperación**: la media mezcla tareas que no importan en un RAG.
- Un modelo puede haberse entrenado con datos parecidos a los de la prueba ([[glosario/contaminacion-de-benchmark|contaminación]]). RTEB combina conjuntos abiertos y privados para medirlo.
- Filtra por tu idioma y tu dominio, y mira la fecha de cada cifra: el primer puesto cambia a menudo.

## Ver también

- [[rag/embeddings]]
- [[rag/espanol-y-local]]
- [[rag/evaluacion]]
- [[glosario/ndcg]]
- [[biblioteca/bright]]
