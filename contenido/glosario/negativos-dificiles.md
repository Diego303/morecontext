---
titulo: Negativos difíciles
descripcion: Ejemplos de entrenamiento que se parecen mucho a la respuesta correcta pero no lo son. Son los que enseñan a un modelo de embeddings o a un reranker a distinguir lo relevante de lo casi relevante.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Hard negatives
aliases: [hard negatives, negativos duros, hard negative mining]
tags: [rag, embeddings, fine-tuning]
relacionados: ["[[rag/embeddings]]", "[[glosario/embeddings]]", "[[glosario/fine-tuning]]", "[[glosario/cross-encoder]]"]
---

Un negativo difícil es un pasaje que se parece a la pregunta, habla del mismo tema y usa las mismas palabras, pero no la responde. Al ajustar un modelo de [[glosario/embeddings|embeddings]] o un [[glosario/reranking|reranker]], el modelo aprende a separar el pasaje correcto de los incorrectos, y con negativos al azar aprende poco: son demasiado fáciles.

## En la práctica

Sácalos con tu propio recuperador: para cada pregunta, los primeros resultados que no son el pasaje correcto. Antes de usarlos, filtra los falsos negativos, pasajes que en realidad sí responden, por ejemplo con un [[glosario/cross-encoder|cross-encoder]]: si entrenas con ellos, enseñas al modelo a rechazar respuestas buenas. El paso completo del [[glosario/fine-tuning|ajuste fino]] de un modelo de embeddings, con la pérdida contrastiva, está en [[rag/embeddings]].

## Ver también

- [[rag/embeddings]]
- [[glosario/bi-encoder]]
- [[glosario/conjunto-de-evaluacion]]
