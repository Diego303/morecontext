---
titulo: Weaviate
descripcion: Base de datos vectorial escrita en Go con búsqueda híbrida, multitenencia, vectorización integrada y compresión de multivectores con MUVERA.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial]
relacionados: ["[[rag/indices]]", "[[docs/modelos-abiertos/05-bases-vectoriales]]", "[[glosario/busqueda-hibrida]]", "[[glosario/muvera]]"]
categoria: base-vectorial
licencia: BSD-3-Clause, salvo el directorio wl (licencia empresarial)
open_source: true
lenguajes: [Go, Python, TypeScript, Java]
url: https://weaviate.io
repositorio: https://github.com/weaviate/weaviate
version: "1.41.3"
revisado: 2026-12-23
---

Weaviate es una base de datos vectorial escrita en Go que guarda objetos y vectores juntos. Combina en una misma consulta la búsqueda por similitud, los filtros por propiedades, la [[glosario/busqueda-hibrida|búsqueda híbrida]] con [[glosario/bm25|BM25]], el *reranking* y la generación. Puede calcular los vectores al importar, con módulos que llaman a proveedores de *embeddings*, o recibir vectores que ya traes calculados. Se despliega en tus servidores, en Kubernetes o como servicio gestionado, Weaviate Cloud.

**Licencia.** El código está bajo BSD-3-Clause, salvo el directorio `wl` del repositorio: ese código es de Weaviate BV y solo se puede usar con una licencia empresarial, que activa funciones de pago con una clave. Lo dice el fichero `LICENSE` del repositorio a 23 de diciembre de 2026. El cliente de Python, `weaviate-client` 4.25.1, es BSD-3.

## Para qué sirve

- El índice de un [[glosario/rag|RAG]] con filtros por metadatos y búsqueda híbrida nativa, sin escribir la fusión a mano.
- Servicios con varios clientes: tiene [[glosario/multi-tenant|multitenencia]] nativa, réplicas y control de acceso por roles.
- Multivector. Weaviate ofrece [[glosario/muvera|MUVERA]] como compresión de multivectores: convierte el conjunto de vectores de un modelo de [[glosario/interaccion-tardia|interacción tardía]] en uno de tamaño fijo y reduce la memoria. Su documentación lo recomienda para su modelo multimodal de recuperación visual de documentos ([[rag/fronteras]], [[rag/multimodal]]).

## Cuándo usarla

Cuando quieres una base dedicada con muchas piezas integradas: vectorización al importar, híbrida, *reranking* y multitenencia en el mismo sistema. Encaja en equipos que prefieren configurar módulos a mantener código de integración propio.

## Cuándo no

- Si ya tienes Postgres y unos pocos millones de fragmentos: [[herramientas/pgvector]] evita otro sistema que operar.
- Si quieres empezar en un fichero, sin servidor: [[herramientas/lancedb]] o [[herramientas/chroma]].
- Si te importa depender solo de código BSD: revisa qué funciones caen en el directorio `wl` antes de diseñar sobre ellas.

## Ejemplo mínimo

Adaptado del README y de la guía de búsqueda híbrida oficiales, sin ejecutar aquí: necesita Weaviate y su servicio de *embeddings* levantados con `docker compose`, como explica el README.

```python title="weaviate_minimo.py"
import weaviate
from weaviate.classes.config import Configure, DataType, Property

client = weaviate.connect_to_local()
client.collections.create(
    name="Article",
    properties=[Property(name="content", data_type=DataType.TEXT)],
    vector_config=Configure.Vectors.text2vec_model2vec(),  # vectoriza al importar
)
articles = client.collections.get("Article")
articles.data.insert_many([{"content": "Vector databases enable semantic search"}])
results = articles.query.hybrid(query="semantic search", alpha=0.5, limit=3)  # BM25 + vectores
client.close()
```

`alpha` reparte el peso entre la parte vectorial (1) y la léxica (0). Fíjalo con tu conjunto de evaluación ([[rag/recuperacion]]).

## Alternativas

- [[herramientas/qdrant]]: base dedicada con licencia Apache-2.0 y modo embebido.
- [[herramientas/milvus]]: escala distribuida y muchos tipos de índice.
- [[herramientas/vespa]]: búsqueda y *ranking* a gran escala con expresiones propias.
- [[herramientas/pgvector]]: vectores dentro de Postgres.

## Enlaces

- Web y documentación: [weaviate.io](https://weaviate.io), [docs.weaviate.io](https://docs.weaviate.io/weaviate/)
- Búsqueda híbrida: [docs.weaviate.io/weaviate/search/hybrid](https://docs.weaviate.io/weaviate/search/hybrid)
- Compresión de multivectores (MUVERA): [docs.weaviate.io](https://docs.weaviate.io/weaviate/configuration/compression/multi-vectors)
- Repositorio, *releases* y licencia: [github.com/weaviate/weaviate](https://github.com/weaviate/weaviate)
