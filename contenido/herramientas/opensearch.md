---
titulo: OpenSearch
descripcion: Motor de búsqueda y análisis con licencia Apache-2.0, con BM25, campos k-NN, búsqueda híbrida por canalizaciones con normalización o RRF y búsqueda dispersa neuronal.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial, busqueda]
relacionados: ["[[rag/recuperacion]]", "[[rag/indices]]", "[[glosario/busqueda-hibrida]]", "[[herramientas/elasticsearch]]"]
categoria: base-vectorial
licencia: Apache-2.0
open_source: true
lenguajes: [Java, Python, JavaScript, Go]
url: https://opensearch.org
repositorio: https://github.com/opensearch-project/OpenSearch
version: "3.10.1"
revisado: 2026-12-23
---

OpenSearch es un motor de búsqueda y análisis distribuido con licencia Apache-2.0. Para un [[glosario/rag|RAG]] reúne la búsqueda léxica con [[glosario/bm25|BM25]] y analizadores por idioma, los campos `knn_vector` para la búsqueda por vectores, la búsqueda dispersa neuronal y la [[glosario/busqueda-hibrida|búsqueda híbrida]] en un mismo índice. La versión comprobada es la 3.10.1, del 24 de noviembre de 2026; la rama 2.19 sigue recibiendo versiones de mantenimiento (2.19.9, del 16 de diciembre). El cliente de Python, `opensearch-py`, va por la 3.2.0.

## Para qué sirve

- Añadir vectores al buscador que ya tienes: un índice con `index.knn` activado y un campo `knn_vector` admite búsqueda aproximada y exacta.
- Búsqueda híbrida con una consulta `hybrid` y una canalización de búsqueda (*search pipeline*). La documentación ofrece dos modos: por puntuación, que normaliza y combina las puntuaciones con pesos, y por posición, con [[glosario/rrf|RRF]], que no necesita medir antes cómo puntúa cada parte ([[rag/recuperacion]]).
- Probar la [[glosario/busqueda-dispersa-aprendida|búsqueda dispersa aprendida]] con su búsqueda *neural sparse*.
- Ahorrar memoria con `compression_level`: según la documentación, de 4x en adelante la búsqueda pasa a disco y reduce el coste a cambio de latencia.

## Cuándo usarla

Cuando ya operas OpenSearch, o quieres un motor de búsqueda completo con licencia Apache-2.0. Los analizadores por idioma cubren español, catalán, gallego y vasco ([[rag/espanol-y-local]]).

## Cuándo no

- Para un corpus pequeño que empieza de cero: [[herramientas/pgvector|pgvector]] o una base embebida es menos sistema que operar.
- Si quieres ELSER u otras funciones propias de Elastic: [[herramientas/elasticsearch|Elasticsearch]].

## Ejemplo mínimo

Con `opensearch-py` y la sintaxis de la documentación de índices vectoriales y de la consulta `knn`. Sin ejecutar aquí: necesita un clúster.

```python title="opensearch_minimo.py"
from opensearchpy import OpenSearch

cliente = OpenSearch(hosts=["https://localhost:9200"], http_auth=("admin", "tu-contraseña"))
cliente.indices.create(index="fragmentos", body={
    "settings": {"index.knn": True},
    "mappings": {"properties": {
        "texto": {"type": "text", "analyzer": "spanish"},
        "vector": {"type": "knn_vector", "dimension": 384, "space_type": "cosinesimil"},
    }},
})

respuesta = cliente.search(index="fragmentos", body={
    "size": 5,
    "query": {"knn": {"vector": {"vector": vector_pregunta, "k": 5}}},
})
```

Para la híbrida, crea antes una canalización con `normalization-processor` (por puntuación) o `score-ranker-processor` (RRF) y pásala en la búsqueda con `search_pipeline`, como explica la guía de búsqueda híbrida.

## Alternativas

- [[herramientas/elasticsearch]]: el motor del que OpenSearch se separó; según la FAQ de OpenSearch, este parte de Elasticsearch 7.10.2.
- [[herramientas/vespa]]: búsqueda y *ranking* a gran escala.
- [[herramientas/qdrant]] o [[herramientas/milvus]]: bases vectoriales dedicadas.

## Enlaces

- Web y FAQ: [opensearch.org](https://opensearch.org), [opensearch.org/faq](https://opensearch.org/faq/)
- Índices vectoriales: [docs.opensearch.org](https://docs.opensearch.org/latest/vector-search/creating-vector-index/)
- Búsqueda híbrida: [docs.opensearch.org](https://docs.opensearch.org/latest/vector-search/ai-search/hybrid-search/index/); RRF con `score-ranker-processor`, disponible desde la 2.19: [docs.opensearch.org](https://docs.opensearch.org/latest/search-plugins/search-pipelines/score-ranker-processor/)
- Repositorio y licencia: [github.com/opensearch-project/OpenSearch](https://github.com/opensearch-project/OpenSearch)
