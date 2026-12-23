---
titulo: LightRAG
descripcion: Framework de RAG con grafo de conocimiento y vectores, de la Universidad de Hong Kong, con recuperación en dos niveles, actualización incremental y servidor con interfaz web.
estado: publicado
creado: 2026-12-23
tags: [rag, grafos]
relacionados: ["[[rag/grafos-y-datos]]", "[[glosario/graphrag]]", "[[herramientas/microsoft-graphrag]]", "[[rag/multimodal]]", "[[biblioteca/graphrag-local-a-global]]"]
categoria: framework
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://github.com/HKUDS/LightRAG
repositorio: https://github.com/HKUDS/LightRAG
version: "1.5.8"
revisado: 2026-12-23
---

LightRAG es un framework de RAG con grafo, del laboratorio HKUDS de la Universidad de Hong Kong, con licencia MIT. Un modelo de lenguaje extrae entidades y relaciones de los documentos, y el sistema guarda a la vez un grafo de conocimiento y *embeddings* de fragmentos, entidades y relaciones. Al consultar recupera en dos niveles, entidades concretas y temas más amplios ([LightRAG](https://arxiv.org/abs/2410.05779), presentado en EMNLP 2025 según su repositorio). Se usa como biblioteca de Python (`lightrag-hku`) o como servidor con API e interfaz web para insertar, consultar y ver el grafo.

La versión estable en PyPI es la 1.5.8; en GitHub ya hay una candidata, la 1.5.9rc2, del 9 de diciembre de 2026.

## Para qué sirve

- Preguntas que encadenan relaciones entre entidades o piden una visión de conjunto, con un grafo más barato de mantener que el de [[herramientas/microsoft-graphrag|GraphRAG de Microsoft]]. Se diseñó con actualización incremental, y su README describe también el borrado selectivo de documentos ([[rag/grafos-y-datos]]).
- Comparar modos de consulta sobre el mismo índice: su caché distingue los modos `naive`, `local`, `global`, `hybrid` y `mix`.
- Base de otros proyectos: RAG-Anything, para documentos multimodales, se construye sobre LightRAG ([[rag/multimodal]]).

## Cuándo usarla

Cuando tus preguntas fallan con un top-k de fragmentos porque necesitan relaciones o temas, y el corpus cambia lo bastante como para que reconstruir un grafo completo sea caro. En la comparación de GraphRAG-Bench, LightRAG metía en el prompt unos 10.000 tokens, frente a hasta unos 40.000 de la búsqueda global de GraphRAG ([[rag/grafos-y-datos]]).

## Cuándo no

- Si las preguntas se responden con uno o dos fragmentos bien elegidos: el grafo añade coste de extracción sin añadir nada. Prueba antes [[rag/recuperacion|recuperación híbrida]] con *reranking*.
- Con el almacenamiento por defecto en producción: el README avisa de que los almacenes en memoria con ficheros locales sirven solo para pruebas y recomienda PostgreSQL. También admite Neo4j o Memgraph para el grafo y Milvus o [[herramientas/qdrant|Qdrant]] para los vectores.
- Si vas a cambiar a menudo de modelo de *embeddings*: hay que elegirlo antes de indexar, y cambiarlo obliga a reconstruir los vectores con su utilidad `lightrag-rebuild-vdb`.

## Ejemplo mínimo

Los pasos para levantar el servidor, según el README; sin ejecutar aquí, porque necesita un modelo de lenguaje y uno de *embeddings* configurados en `.env`:

```bash
uv tool install "lightrag-hku[api]"
curl -O https://raw.githubusercontent.com/HKUDS/LightRAG/main/env.example
cp env.example .env   # configura aquí el LLM y el modelo de embeddings
lightrag-server
```

Con el servidor levantado, la interfaz web permite subir documentos, consultar en cada modo y ver el grafo.

## Alternativas

- [[herramientas/microsoft-graphrag]]: el sistema de referencia, con informes por comunidades y búsqueda global.
- [[herramientas/llamaindex]] y [[herramientas/langchain]]: integraciones con bases de grafos.
- Neo4j GraphRAG, Memgraph o FalkorDB, si ya tienes una base de grafos ([[rag/grafos-y-datos]]).

## Enlaces

- Repositorio y documentación: [github.com/HKUDS/LightRAG](https://github.com/HKUDS/LightRAG)
- Artículo: [arXiv 2410.05779](https://arxiv.org/abs/2410.05779)
- Paquete: [pypi.org/project/lightrag-hku](https://pypi.org/project/lightrag-hku/)
