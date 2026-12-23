---
titulo: Elasticsearch
descripcion: Motor de búsqueda sobre Lucene con BM25, analizadores por idioma, vectores densos y dispersos y fusión RRF. Código con triple licencia AGPLv3, SSPL o ELv2; la distribución por defecto va con ELv2.
estado: publicado
creado: 2026-12-23
tags: [rag, base-vectorial, busqueda]
relacionados: ["[[rag/recuperacion]]", "[[rag/indices]]", "[[glosario/busqueda-hibrida]]", "[[herramientas/opensearch]]"]
categoria: base-vectorial
licencia: AGPL-3.0-only, SSPL-1.0 o Elastic-2.0 a elegir (código); distribución por defecto con Elastic-2.0; clientes Apache-2.0
open_source: true
lenguajes: [Java, Python, JavaScript, Go, .NET]
url: https://www.elastic.co/elasticsearch
repositorio: https://github.com/elastic/elasticsearch
version: "9.6.0"
revisado: 2026-12-23
---

Elasticsearch es un motor de búsqueda distribuido construido sobre Lucene. Para un [[glosario/rag|RAG]] aporta en un solo sistema la búsqueda léxica con [[glosario/bm25|BM25]] y analizadores por idioma, los vectores densos con búsqueda kNN, la búsqueda dispersa aprendida con su modelo ELSER y la fusión de listas con [[glosario/rrf|RRF]]. La versión comprobada es la 9.6.0, del 7 de diciembre de 2026; las ramas 9.5 y 8.19 siguen recibiendo versiones de mantenimiento. El cliente de Python, `elasticsearch`, va por la 9.6.2.

**Licencia.** Según el fichero `LICENSE.txt` del repositorio, el código está por defecto bajo una triple licencia, AGPLv3, SSPL 1.0 o Elastic License 2.0, a elección de quien lo usa; el de la carpeta `x-pack` solo bajo la Elastic License 2.0. La FAQ de licencias de Elastic añade que la distribución por defecto que descargas se publica con la Elastic License 2.0 y que los clientes son Apache-2.0. Las funciones se reparten además en niveles de suscripción, uno gratuito (Basic) y otros de pago: comprueba en la página de suscripciones el nivel de cada función que vayas a usar.

## Para qué sirve

- [[glosario/busqueda-hibrida|Búsqueda híbrida]] en un solo sistema: una consulta léxica y otra kNN, fusionadas con el *retriever* `rrf`, cuya constante por defecto es 60 ([[rag/recuperacion]]).
- Corpus en varias lenguas: trae analizadores para español, catalán, gallego y vasco ([[rag/espanol-y-local]]).
- Probar la [[glosario/busqueda-dispersa-aprendida|búsqueda dispersa aprendida]] con ELSER, el modelo disperso de Elastic ([[rag/recuperacion]]).
- Reducir memoria con su cuantización binaria, Better Binary Quantization, basada en RaBitQ ([[rag/indices]]).

## Cuándo usarla

Cuando ya tienes Elasticsearch como buscador o para registros: añadir vectores al índice que ya operas suele salir más barato que montar una base vectorial aparte ([[rag/indices]]).

## Cuándo no

- Si empiezas de cero con un corpus pequeño: [[herramientas/pgvector|pgvector]] o una base embebida es menos sistema.
- Si necesitas una licencia permisiva aprobada por la OSI para redistribuir el motor: [[herramientas/opensearch|OpenSearch]] es Apache-2.0.

## Ejemplo mínimo

Con el cliente de Python 9.x y la sintaxis de la documentación de RRF. Sin ejecutar aquí: necesita un clúster.

```python title="elastic_hibrida.py"
from elasticsearch import Elasticsearch

es = Elasticsearch("http://localhost:9200", api_key="tu-api-key")
es.indices.create(index="fragmentos", mappings={"properties": {
    "texto": {"type": "text", "analyzer": "spanish"},
    "vector": {"type": "dense_vector", "dims": 384, "similarity": "cosine"},
}})

respuesta = es.search(index="fragmentos", size=5, retriever={"rrf": {
    "retrievers": [
        {"standard": {"query": {"match": {"texto": pregunta}}}},
        {"knn": {"field": "vector", "query_vector": vector_pregunta, "k": 20, "num_candidates": 100}},
    ],
    "rank_constant": 60,
}})
```

Antes de fijar `k`, `num_candidates` y `rank_constant`, mide con tu conjunto de evaluación: los valores del ejemplo son un punto de partida ([[rag/evaluacion]]).

## Alternativas

- [[herramientas/opensearch]]: bifurcación de Elasticsearch 7.10.2 según [su FAQ](https://opensearch.org/faq/), con licencia Apache-2.0.
- [[herramientas/vespa]]: búsqueda y *ranking* a gran escala con expresiones propias.
- [[herramientas/qdrant]] o [[herramientas/weaviate]]: bases vectoriales con híbrida integrada.

## Enlaces

- Web: [elastic.co/elasticsearch](https://www.elastic.co/elasticsearch)
- RRF: [elastic.co/docs](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)
- Licencias: [FAQ de licencias](https://www.elastic.co/pricing/faq/licensing), [suscripciones](https://www.elastic.co/subscriptions)
- Repositorio y `LICENSE.txt`: [github.com/elastic/elasticsearch](https://github.com/elastic/elasticsearch)
