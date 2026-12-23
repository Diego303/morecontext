---
titulo: FAISS
descripcion: Librería de Meta, con licencia MIT, para buscar los vecinos más cercanos entre vectores densos en memoria, en CPU o GPU, con índices exactos, IVF, HNSW y cuantización.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial, embebida]
relacionados: ["[[rag/indices]]", "[[glosario/ann]]", "[[glosario/hnsw]]", "[[glosario/ivf]]"]
categoria: base-vectorial
licencia: MIT
open_source: true
lenguajes: [C++, Python]
url: https://faiss.ai
repositorio: https://github.com/facebookresearch/faiss
version: "1.16.1"
revisado: 2026-12-23
---

FAISS es una librería de C++ con interfaz completa para Python y numpy que busca, entre muchos vectores, los más parecidos a uno dado. La desarrolla Meta, tiene licencia MIT y reúne en un mismo sitio la búsqueda exacta y los índices de [[glosario/ann|vecinos aproximados]] más usados: [[glosario/ivf|IVF]], [[glosario/hnsw|HNSW]] y la [[glosario/cuantizacion-de-producto|cuantización de producto]]. Parte de los algoritmos corre también en GPU. La versión comprobada es la 1.16.1, del 4 de diciembre de 2026. Según su guía de instalación, PyPI es la vía soportada (`pip install faiss-cpu`) y conda está en desuso.

## Para qué sirve

- Montar el índice de un prototipo de [[glosario/rag|RAG]] sin levantar ningún servidor: vectores e ids en memoria, guardados en un fichero.
- Comparar tipos de índice y sus parámetros con tus datos antes de elegir base vectorial ([[rag/indices]]).
- Buscar en colecciones muy grandes, incluso que no caben en memoria, en GPU o con códigos comprimidos que no necesitan guardar los vectores originales (a costa de algo de precisión, como avisa su README).

## Cuándo usarla

Cuando el índice vive dentro de tu servicio y quieres control fino del algoritmo. FAISS asume que cada vector se identifica con un entero y que se compara por distancia L2 o producto escalar; el coseno es el producto escalar de vectores normalizados.

## Cuándo no

- Si necesitas filtros por metadatos, actualizaciones concurrentes, persistencia gestionada o aislamiento entre clientes: es una librería, y todo eso lo pones tú. Para restringir la búsqueda a unos ids hay `IDSelector`. Con HNSW y un filtro muy restrictivo puede devolverte menos resultados de los que pides, marcados con `-1`. Una base como [[herramientas/qdrant|Qdrant]] o [[herramientas/pgvector|pgvector]] lo resuelve.
- Si ya tienes Postgres o un buscador como [[herramientas/elasticsearch|Elasticsearch]] u [[herramientas/opensearch|OpenSearch]]: un sistema menos que operar.

## Ejemplo mínimo

Ejecutado con faiss-cpu 1.16.1 y Python 3.12, sobre vectores aleatorios:

```python title="faiss_minimo.py"
import faiss
import numpy as np

rng = np.random.default_rng(0)
d = 384                                   # dimensiones del modelo de embeddings
docs = rng.random((10_000, d), dtype=np.float32)
faiss.normalize_L2(docs)                  # con vectores normalizados, producto escalar = coseno

index = faiss.IndexHNSWFlat(d, 32, faiss.METRIC_INNER_PRODUCT)  # M = 32 vecinos por nodo
index.hnsw.efSearch = 64                  # más alto: más recall y más latencia
index.add(docs)

consulta = docs[:1].copy()
puntuaciones, ids = index.search(consulta, 3)
print(ids[0], puntuaciones[0].round(3))
```

```text title="Salida"
[   0  541 9732] [1.    0.811 0.807]
```

El primer resultado es el propio documento usado como consulta, con similitud 1. `M` y `efSearch` son los dos parámetros de HNSW que más mueven el equilibrio entre recall, memoria y latencia ([[rag/indices]]).

## Alternativas

- hnswlib, ScaNN o USearch: otras librerías de índice dentro de tu proceso ([[rag/indices]]).
- [[herramientas/lancedb]] o [[herramientas/chroma]]: embebidas, con metadatos y filtros.
- [[herramientas/qdrant]], [[herramientas/milvus]] o [[herramientas/weaviate]]: bases dedicadas.

## Enlaces

- Web y wiki: [faiss.ai](https://faiss.ai), [github.com/facebookresearch/faiss/wiki](https://github.com/facebookresearch/faiss/wiki)
- Repositorio, licencia y registro de cambios: [github.com/facebookresearch/faiss](https://github.com/facebookresearch/faiss)
- Dónde sale en MoreContext: [[rag/indices]], [[rag/espanol-y-local]]
