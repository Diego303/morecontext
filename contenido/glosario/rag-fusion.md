---
titulo: RAG-Fusion
descripcion: Técnica que genera varias versiones de la pregunta, busca con cada una y fusiona las listas de resultados con Reciprocal Rank Fusion antes de responder.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: RAG-Fusion
aliases: [RAG Fusion, RAGFusion]
tags: [rag, busqueda, consulta]
relacionados: ["[[rag/consultas-y-routing]]", "[[glosario/rrf]]", "[[glosario/reescritura-de-consulta]]"]
---

RAG-Fusion combina dos ideas: un modelo genera varias consultas a partir de la pregunta del usuario, cada una se lanza contra el índice, y las listas que salen se fusionan con [[glosario/rrf|RRF]], que solo usa la posición de cada documento en cada lista. La propuso Raudaschl en 2023 ([repositorio](https://github.com/Raudaschl/rag-fusion)).

## En la práctica

Ayuda cuando la pregunta es ambigua o el vocabulario del usuario no coincide con el de los documentos: alguna de las reformulaciones acierta. Tiene dos costes. Uno es la latencia, una llamada al modelo y varias búsquedas por pregunta. El otro es la deriva: al evaluarla con preguntas de producto, Rackauckas encontró respuestas que se salían del tema cuando las consultas generadas se alejaban de la original ([RAG-Fusion: a New Take on Retrieval-Augmented Generation](https://arxiv.org/abs/2402.03367), 2024). Incluye siempre la consulta original entre las que buscas y compara con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]].

## No confundir con

- **Búsqueda híbrida con RRF** ([[glosario/busqueda-hibrida]]): fusiona una búsqueda léxica y una vectorial de la misma consulta; RAG-Fusion fusiona varias consultas.

## Ver también

- [[rag/consultas-y-routing]]
- [[glosario/reescritura-de-consulta]]
- [[recetas/fusionar-rankings-con-rrf]]
