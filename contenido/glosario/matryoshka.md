---
titulo: Matryoshka (MRL)
descripcion: Forma de entrenar modelos de embeddings para que las primeras dimensiones concentren la información y el vector se pueda truncar con poca pérdida.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Matryoshka Representation Learning
aliases: [MRL, Matryoshka Representation Learning, embeddings Matryoshka, truncar embeddings]
tags: [rag, embeddings]
relacionados: ["[[rag/embeddings]]", "[[glosario/embeddings]]", "[[glosario/cuantizacion-binaria]]"]
---

Matryoshka (MRL, [Kusupati et al., 2022](https://arxiv.org/abs/2205.13147)) es una técnica de entrenamiento de [[glosario/embeddings|embeddings]] que hace que las primeras dimensiones del vector concentren la información, como las muñecas rusas que le dan nombre. Así puedes quedarte con los primeros 256 o 768 números de un vector de 3.072 y seguir buscando con poca pérdida.

## En la práctica

Sirve para bajar el coste de almacenamiento y de búsqueda sin cambiar de modelo. Qwen3-Embedding admite cualquier dimensión de 32 a 4.096, y gemini-embedding-001 da 3.072 por defecto y recomienda 768, 1.536 o 3.072. Truncar solo funciona bien en modelos entrenados para ello: compruébalo en la ficha. Un uso habitual es buscar con el vector corto y reordenar los candidatos con el largo. Si ajustas tu propio modelo y quieres truncar después, Sentence Transformers ofrece `MatryoshkaLoss`.

## No confundir con

- **[[glosario/cuantizacion-binaria|Cuantización]]**: reduce los bits de cada dimensión en lugar del número de dimensiones. Las dos se combinan.

## Ver también

- [[rag/embeddings]]
- [[rag/indices]]
- [[docs/modelos-abiertos/04-embeddings-y-rerankers]]
