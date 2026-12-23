---
titulo: Vespa
descripcion: Plataforma de búsqueda y ranking a gran escala que combina texto, vectores, tensores y datos estructurados, con BM25, embedders ColBERT y SPLADE y ranking propio.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial, busqueda]
relacionados: ["[[rag/indices]]", "[[rag/multimodal]]", "[[glosario/busqueda-hibrida]]", "[[glosario/interaccion-tardia]]"]
categoria: base-vectorial
licencia: Apache-2.0
open_source: true
lenguajes: [Java, C++, Python]
url: https://vespa.ai
repositorio: https://github.com/vespa-engine/vespa
version: "8.804.15"
revisado: 2026-12-23
---

Vespa es una plataforma para buscar, ordenar y agregar sobre vectores, tensores, texto y datos estructurados en el momento de la consulta. Viene del mundo de los buscadores y los recomendadores: todo el código del repositorio tiene licencia Apache-2.0, se despliega en tus máquinas o en su servicio, Vespa Cloud, y publica una versión nueva casi a diario, de lunes a jueves. La versión comprobada es la 8.804.15, del 9 de diciembre de 2026, y el cliente de Python, `pyvespa`, va por la 1.2.13.

## Para qué sirve

- [[glosario/busqueda-hibrida|Búsqueda híbrida]] con [[glosario/bm25|BM25]] y vectores en el mismo sistema, con el *ranking* escrito como expresiones sobre los dos.
- Multivector: tiene un *embedder* para modelos ColBERT, que representa el texto como un vector por token y compara con MaxSim ([[glosario/interaccion-tardia]]), y otro para SPLADE ([[glosario/busqueda-dispersa-aprendida]]). Por eso aparece entre las bases para guardar muchos vectores por página en un RAG visual ([[rag/multimodal]]).
- Varias fases de *ranking* dentro del motor, con modelos propios, en lugar de traer candidatos y reordenarlos fuera.
- Un RAG completo dentro de Vespa: su aplicación de ejemplo recupera con BM25 y genera con un LLM externo o local.

## Cuándo usarla

Cuando la búsqueda es el producto: mucho volumen, datos que cambian sin parar, *ranking* a medida y equipos que quieren controlar cada fase dentro del motor. También cuando necesitas multivector a escala sin montar otra pieza.

## Cuándo no

- Para un prototipo o un corpus pequeño: la curva de aprendizaje (esquemas, perfiles de *ranking*, despliegue de aplicaciones) es mayor que la de [[herramientas/qdrant]] o [[herramientas/chroma]].
- Con poca memoria: la aplicación de ejemplo de RAG pide Docker con 12 GB disponibles.

## Ejemplo mínimo

Los pasos de la aplicación de ejemplo `retrieval-augmented-generation`, según su README, sin ejecutar aquí:

```bash
docker run --detach --name vespa-rag --hostname vespa-container \
  --publish 127.0.0.1:8080:8080 --publish 127.0.0.1:19071:19071 \
  vespaengine/vespa
vespa clone retrieval-augmented-generation rag && cd rag
vespa config set target local
vespa status deploy --wait 300
vespa deploy --wait 900
vespa feed ext/docs.jsonl
vespa query query="what was the manhattan project?" hits=5
```

El despliegue descarga un modelo para la generación local; el README explica cómo quitar esa parte de `services.xml` si no la quieres.

## Alternativas

- [[herramientas/weaviate]] y [[herramientas/milvus]]: bases vectoriales dedicadas con híbrida.
- [[herramientas/qdrant]]: más sencilla de operar, también con multivector.
- Elasticsearch u OpenSearch, si ya los tienes como buscador ([[rag/indices]]).

## Enlaces

- Web y documentación: [vespa.ai](https://vespa.ai), [docs.vespa.ai](https://docs.vespa.ai)
- *Embedders* ColBERT y SPLADE: [docs.vespa.ai/en/rag/embedding.html](https://docs.vespa.ai/en/rag/embedding.html)
- Aplicación de ejemplo de RAG: [github.com/vespa-engine/sample-apps](https://github.com/vespa-engine/sample-apps/tree/master/retrieval-augmented-generation)
- Repositorio y *releases*: [github.com/vespa-engine/vespa](https://github.com/vespa-engine/vespa)
