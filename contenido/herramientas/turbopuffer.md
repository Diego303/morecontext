---
titulo: turbopuffer
descripcion: Motor de búsqueda vectorial y de texto completo como servicio, que guarda los datos en almacenamiento de objetos y cachea en SSD y memoria.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial]
relacionados: ["[[rag/indices]]", "[[glosario/busqueda-hibrida]]", "[[glosario/multi-tenant]]", "[[herramientas/lancedb]]"]
categoria: base-vectorial
licencia: Comercial (servicio gestionado); SDK de Python con licencia MIT
open_source: false
lenguajes: [Python, TypeScript, Go, Java, Rust, Ruby, C#]
url: https://turbopuffer.com
repositorio: https://github.com/turbopuffer/turbopuffer-python
version: "3.5.1 (SDK de Python)"
revisado: 2026-12-23
---

turbopuffer es un motor de búsqueda que se contrata como servicio. Su idea es usar el almacenamiento de objetos, como S3, como única fuente de verdad, y una caché en SSD NVMe y memoria para las consultas. Indexa vectores con un índice [[glosario/ann|ANN]] y texto con un índice invertido [[glosario/bm25|BM25]], ambos adaptados a ese almacenamiento, y crea índices exactos para filtrar por atributos. El servicio es de pago; los SDK son abiertos (el de Python, versión 3.5.1, con licencia MIT). También ofrece desplegarlo en tu propia nube (BYOC).

## Para qué sirve

- Corpus enormes y muchos clientes con un coste de almacenamiento bajo: cada *namespace* es independiente, lo que encaja con un índice por cliente ([[glosario/multi-tenant]]).
- [[glosario/busqueda-hibrida|Búsqueda híbrida]]: búsqueda vectorial y de texto completo en el mismo servicio, con filtros.
- Calcular los *embeddings* en el servicio al escribir y al consultar, si no quieres integrar un proveedor de *embeddings* aparte.

## Cuándo usarla

Cuando tienes muchos datos o muchos *namespaces* poco consultados y el coste de tenerlo todo en memoria no compensa. Es la fila «Sobre almacenamiento de objetos» de la tabla de [[rag/indices]], junto a LanceDB y Amazon S3 Vectors.

## Cuándo no

- Si cada consulta tiene que ser rápida desde la primera vez. Según su documentación, la primera consulta a un *namespace* lee directamente del almacenamiento de objetos y es lenta; las siguientes salen de la caché. También avisa de que escribir en el almacenamiento de objetos sube la latencia de escritura.
- Si los datos no pueden salir de tu infraestructura y no vas a usar BYOC: un sistema abierto en tus servidores, como [[herramientas/qdrant]] o [[herramientas/pgvector]], te da más control.
- Si quieres código abierto en todo el sistema: el motor no lo es.

## Ejemplo mínimo

La forma de la API, según el *quickstart* oficial; sin ejecutar aquí, porque necesita una clave del servicio:

```python title="turbopuffer_minimo.py"
import os
import turbopuffer

tpuf = turbopuffer.Turbopuffer(api_key=os.getenv("TURBOPUFFER_API_KEY"), region="aws-us-west-2")
ns = tpuf.namespace("docs-acme")

# Búsqueda vectorial con filtro, con el embedding calculado en el servicio
ns.query(rank_by=("text", "ANN", ("Embed", "política de devoluciones")), limit=10,
         filters=("public", "Eq", True))
# Búsqueda de texto completo con BM25
ns.query(rank_by=("text", "BM25", "devoluciones"), limit=10)
```

Para que el campo `text` admita las dos búsquedas, al escribir se declara en el esquema con `full_text_search` y con el modelo de `embed`; el *quickstart* tiene el ejemplo completo. Cómo combinarlas está en su guía de búsqueda híbrida.

## Alternativas

- [[herramientas/lancedb]]: formato abierto sobre ficheros o almacenamiento de objetos, embebido.
- [[herramientas/qdrant]], [[herramientas/milvus]] y [[herramientas/weaviate]]: bases dedicadas abiertas.
- [[herramientas/pgvector]]: vectores dentro de Postgres.

## Enlaces

- Documentación: [turbopuffer.com/docs](https://turbopuffer.com/docs)
- Arquitectura: [turbopuffer.com/docs/architecture](https://turbopuffer.com/docs/architecture)
- *Quickstart*: [turbopuffer.com/docs/quickstart](https://turbopuffer.com/docs/quickstart)
- SDK de Python: [github.com/turbopuffer/turbopuffer-python](https://github.com/turbopuffer/turbopuffer-python)
