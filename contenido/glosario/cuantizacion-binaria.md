---
titulo: Cuantización binaria
descripcion: Compresión de embeddings que guarda cada dimensión en un solo bit, 32 veces menos memoria que float32, a cambio de reordenar los candidatos con más precisión.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Binary quantization
aliases: [binary quantization, vectores binarios, embeddings binarios, cuantización de embeddings]
tags: [rag, embeddings, bases-vectoriales]
relacionados: ["[[rag/indices]]", "[[rag/embeddings]]", "[[glosario/cuantizacion-de-producto]]", "[[glosario/matryoshka]]"]
---

La cuantización binaria convierte cada dimensión de un [[glosario/embeddings|embedding]] en un bit: positivo o no. Un vector en `float32` usa 4 bytes por dimensión; en binario, 1/8 de byte, 32 veces menos. Las distancias se calculan con operaciones de bits muy rápidas, y la precisión que se pierde se recupera en un segundo paso.

## En la práctica

El patrón estándar es buscar en binario en memoria, recuperar varias veces más candidatos de los que necesitas y reordenarlos con la consulta en `float32` o con los vectores completos, que pueden vivir en disco. En las pruebas del blog de Hugging Face sobre la parte de recuperación de MTEB, mxbai-embed-large-v1 conservó el 96,45 % del rendimiento recuperando 4 veces más candidatos y reordenándolos; e5-base-v2 se quedó en el 74,77 % ([Embedding Quantization](https://huggingface.co/blog/embedding-quantization)). La pérdida depende del modelo: mídela con tus preguntas. RaBitQ es una variante con una cota teórica del error que ya ofrecen varios motores.

## No confundir con

- **[[glosario/cuantizacion|Cuantización de un modelo]]**: reduce la precisión de los pesos del LLM para servirlo con menos memoria. Esta comprime los vectores del índice.
- **[[glosario/cuantizacion-de-producto|Cuantización de producto]]**: trocea el vector y guarda el código de un centroide por trozo.

## Ver también

- [[rag/indices]]
- [[rag/embeddings]]
- [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]
