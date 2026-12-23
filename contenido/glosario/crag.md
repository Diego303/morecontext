---
titulo: CRAG
descripcion: Corrective RAG, una técnica que evalúa lo recuperado con un modelo ligero y, si es malo o dudoso, lo corrige filtrando o buscando en otra fuente.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Corrective Retrieval Augmented Generation
aliases: [Corrective RAG, RAG correctivo, bucle correctivo]
tags: [rag]
relacionados: ["[[rag/paradigmas-avanzados]]", "[[glosario/self-rag]]"]
---

CRAG (*Corrective Retrieval Augmented Generation*) añade un evaluador de la recuperación entre buscar y generar ([Yan et al., 2024](https://arxiv.org/abs/2401.15884)). Con dos umbrales, clasifica lo recuperado como **correcto** (se filtran las partes que no sirven), **incorrecto** (se descarta y se busca en la web) o **ambiguo** (se combinan las dos fuentes). El generador no se toca.

## En la práctica

En el artículo, el evaluador es un T5-large ajustado, que acertó el 84,3 % en PopQA frente al 58,0 % de ChatGPT con un prompt. La versión que se monta hoy sin entrenar nada es un grafo con un [[glosario/modelo-juez|modelo como juez]]: evaluar la relevancia de lo recuperado, reescribir la pregunta si no sirve, buscar en otra fuente y comprobar que la respuesta está respaldada. Cada nodo es una llamada más, así que pon un número máximo de vueltas, y mide el acierto del juez contra etiquetas humanas antes de dejarle decidir: si tira un documento bueno, busca peor.

## No confundir con

- **[[glosario/self-rag|Self-RAG]]**: mete la evaluación dentro del generador con tokens entrenados.
- **CRAG, el benchmark** ([arXiv 2406.04744](https://arxiv.org/abs/2406.04744)): un conjunto de evaluación de RAG de extremo a extremo con la misma sigla y sin relación con esta técnica. Sale en [[rag/evaluacion]].

## Ver también

- [[rag/paradigmas-avanzados]]
- [[rag/decidir]]
- [[recetas/validar-un-modelo-juez]]
- [[biblioteca/corrective-rag]]
