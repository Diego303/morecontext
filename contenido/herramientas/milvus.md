---
titulo: Milvus
descripcion: Base de datos vectorial distribuida de LF AI & Data, con muchos tipos de índice (HNSW, IVF, DiskANN, RaBitQ), BM25 y una versión embebida, Milvus Lite.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial]
relacionados: ["[[rag/indices]]", "[[glosario/diskann]]", "[[docs/modelos-abiertos/05-bases-vectoriales]]", "[[glosario/busqueda-hibrida]]"]
categoria: base-vectorial
licencia: Apache-2.0
open_source: true
lenguajes: [Go, C++, Python]
url: https://milvus.io
repositorio: https://github.com/milvus-io/milvus
version: "3.0.8"
revisado: 2026-12-23
---

Milvus es una base de datos vectorial escrita en Go y C++, con licencia Apache-2.0, dentro de la fundación LF AI & Data. Zilliz es su principal contribuidor y vende la versión gestionada, Zilliz Cloud. Su arquitectura distribuida separa cómputo y almacenamiento y está pensada para Kubernetes. Para empezar sin servidor tiene **Milvus Lite**: el mismo cliente, `pymilvus`, guarda la colección en un fichero local.

## Para qué sirve

- Colecciones muy grandes que necesitan repartirse en varias máquinas.
- Elegir el índice según el caso: HNSW, IVF, FLAT, SCANN y [[glosario/diskann|DiskANN]], que guarda el grafo y los vectores completos en SSD, y también IVF_RABITQ, que cuantiza con RaBitQ ([[rag/indices]]).
- [[glosario/busqueda-hibrida|Búsqueda híbrida]]: además de los vectores densos, hace búsqueda de texto completo con [[glosario/bm25|BM25]] y admite vectores dispersos aprendidos como SPLADE ([[glosario/busqueda-dispersa-aprendida]]).
- Filtros por campos escalares en la misma consulta, como el cliente o la fecha.

## Cuándo usarla

Cuando la escala es el problema: cientos de millones de vectores o más, muchas consultas por segundo y un equipo capaz de operar un sistema distribuido. Milvus Lite sirve para prototipos y tests con la misma API.

## Cuándo no

- Para unos pocos millones de fragmentos con Postgres ya en casa: [[herramientas/pgvector]] es más simple.
- Si nadie en el equipo va a operar Kubernetes y no quieres un servicio gestionado.
- Para comparar rendimiento con su propio banco de pruebas: VectorDBBench lo mantiene Zilliz. Úsalo para preseleccionar y mide con tus datos y tus filtros ([[rag/indices]]).

## Ejemplo mínimo

Ejecutado con `pymilvus` 3.0.5 y `milvus-lite` 3.2.2, Python 3.12, en un fichero local:

```python title="milvus_minimo.py"
from pymilvus import MilvusClient

client = MilvusClient("rag_demo.db")  # Milvus Lite: un fichero local, sin servidor
if client.has_collection("docs"):
    client.drop_collection("docs")
client.create_collection(collection_name="docs", dimension=3)
client.insert("docs", [
    {"id": 1, "vector": [0.1, 0.9, 0.1], "texto": "Política de devoluciones", "tenant": "acme"},
    {"id": 2, "vector": [0.9, 0.1, 0.0], "texto": "Horario de soporte", "tenant": "acme"},
    {"id": 3, "vector": [0.1, 0.8, 0.2], "texto": "Devoluciones de otro cliente", "tenant": "otra"},
])
res = client.search("docs", data=[[0.1, 0.9, 0.1]], limit=2,
                    filter='tenant == "acme"', output_fields=["texto"])
for hit in res[0]:
    print(hit["id"], round(hit["distance"], 3), hit["entity"]["texto"])
```

```text
# salida real
1 1.0 Política de devoluciones
2 0.218 Horario de soporte
```

El documento 3 se parece tanto como el 1, pero el filtro por cliente lo deja fuera. Para pasar a un servidor, cambia el fichero por `MilvusClient(uri=..., token=...)`.

## Alternativas

- [[herramientas/qdrant]]: base dedicada con filtros ricos y modo embebido.
- [[herramientas/weaviate]]: híbrida, módulos de vectorización y multitenencia.
- [[herramientas/vespa]]: búsqueda y *ranking* a gran escala.
- [[herramientas/pgvector]]: vectores dentro de Postgres.

## Enlaces

- Web y documentación: [milvus.io](https://milvus.io), [milvus.io/docs](https://milvus.io/docs)
- Índice DiskANN: [milvus.io/docs/diskann.md](https://milvus.io/docs/diskann.md)
- Texto completo con BM25: [milvus.io/docs/full-text-search.md](https://milvus.io/docs/full-text-search.md)
- Repositorio y *releases*: [github.com/milvus-io/milvus](https://github.com/milvus-io/milvus)
