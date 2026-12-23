---
titulo: BRIGHT (Su et al., 2024)
descripcion: "El banco de pruebas en el que encontrar el documento exige razonar. El modelo líder de MTEB pasó de 59,0 a 18,3 de nDCG@10, y razonar sobre la consulta antes de buscar recuperó parte de la distancia."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, evals, recuperacion]
relacionados: ["[[rag/fronteras]]", "[[rag/embeddings]]", "[[glosario/mteb]]", "[[glosario/ndcg]]", "[[biblioteca/limites-de-los-embeddings]]", "[[biblioteca/browsecomp-plus]]"]
autores: Su, Yen, Xia et al.
anio: 2024
url: https://arxiv.org/abs/2407.12883
tipo: paper
tema: evals
nivel: intermedio
---

*BRIGHT: A Realistic and Challenging Benchmark for Reasoning-Intensive Retrieval*, de Hongjin Su, Howard Yen, Mengzhou Xia y otros doce autores, plantea una pregunta incómoda para quien elige modelos de *embeddings* por su posición en [[glosario/mteb|MTEB]]: ¿qué pasa cuando el documento útil no se parece a la pregunta? Muchos bancos de pruebas usan consultas de buscador, en las que la palabra clave o el significado bastan. BRIGHT reúne consultas en las que **encontrar el documento exige razonar**.

## La idea clave

Los autores distinguen tres niveles de recuperación: por palabras clave, por significado y por razonamiento. Un economista que busca otro caso explicado por la misma teoría, o un programador que busca la documentación de la función que provoca un error, están en el tercero. El documento correcto comparte con la pregunta la lógica de fondo, aunque use otras palabras.

BRIGHT tiene 1.384 consultas reales repartidas en 12 conjuntos. Siete salen de StackExchange (biología, ciencias de la tierra, economía, psicología, robótica, Stack Overflow y vida sostenible), y en ellos un documento es relevante si la respuesta lo cita y los anotadores coinciden en que ayuda. Los otros cinco son de programación y matemáticas, donde la consulta y el documento comparten el algoritmo o el teorema.

Los resultados principales:

- **Los recuperadores fallan.** Evaluaron 13 modelos. El líder de MTEB, SFR-Embedding-Mistral, que sacaba 59,0 de [[glosario/ndcg|nDCG@10]] en la parte de recuperación de MTEB, bajó a 18,3 en BRIGHT.
- **Razonar antes de buscar ayuda.** Pedir a un modelo de lenguaje que razone sobre la consulta y buscar con ese razonamiento mejoró la recuperación hasta 12,2 puntos de media.
- **El reranker clásico empeora.** Un [[glosario/cross-encoder|cross-encoder]] entrenado con MS MARCO bajó la calidad, y más cuantos más documentos reordenaba. Reordenar con un modelo de lenguaje sí mejoró, y más cuanto más capaz era el modelo.
- **Mejor recuperación, mejores respuestas.** Usar los documentos del mejor recuperador subió el acierto en las preguntas.
- **Resiste la contaminación.** Seguir entrenando un modelo con todo el texto de StackExchange del corpus apenas cambió su resultado.

## Por qué importa hoy

Cambia la forma de leer un ranking de modelos. Una buena posición en MTEB dice poco de lo que pasará con preguntas técnicas, de soporte avanzado o de investigación, donde el usuario describe un síntoma y el documento habla de la causa.

Lo que te llevas para tu RAG:

- **Mide con tus preguntas difíciles.** Separa en tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] las consultas que piden razonar y mira su [[glosario/recall-at-k|recall@k]] aparte.
- **Prueba primero la versión barata.** Reescribir la consulta con un modelo antes de buscar es una llamada más y no exige cambiar de recuperador.
- **Comprueba el reranker en tu dominio.** Un reranker entrenado con consultas de buscador puede empeorar consultas de otro tipo.

## Qué leer primero

1. **La figura 1 y la sección 1**: los tres niveles de recuperación y por qué hace falta otro banco de pruebas.
2. **La sección 4.2**: los resultados principales y el efecto de razonar sobre la consulta.
3. **La sección 5.1**: reranking con cross-encoder frente a modelos de lenguaje.
4. **Los apéndices B y C**: cómo se construyó cada conjunto y ejemplos reales de consultas.

## Qué ha envejecido

La versión que se cita es de marzo de 2025. Los modelos evaluados son de 2024, y desde entonces han aparecido recuperadores y rerankers entrenados para razonar que mejoran mucho esas cifras; la [web del proyecto](https://brightbenchmark.github.io/) mantiene una clasificación al día. Lo que no ha cambiado es el diagnóstico: el parecido semántico no basta cuando la relación entre pregunta y documento pasa por un razonamiento.

## Dónde lo ves en MoreContext

- [[rag/fronteras]]: recuperar razonando, con cuatro enfoques para hacerlo.
- [[rag/embeddings]]: por qué la media de MTEB no basta para elegir modelo.
- [[rag/consultas-y-routing]]: reescribir la consulta antes de buscar.
- [[biblioteca/limites-de-los-embeddings]]: el otro resultado que marca el techo de los embeddings.
