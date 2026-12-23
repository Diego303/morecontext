---
titulo: Índices y bases vectoriales
descripcion: "Qué hace un índice de vecinos aproximados y cómo elegir base vectorial. HNSW, IVF, PQ y DiskANN, cuantización en el índice, el problema de filtrar y el registro recomendado por fragmento."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 6
glifo: hnsw
tags: [rag, bases-vectoriales]
relacionados: ["[[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]", "[[docs/modelos-abiertos/05-bases-vectoriales]]", "[[glosario/ann]]", "[[glosario/vector-store]]", "[[herramientas/qdrant]]"]
consultas:
  - "qué base vectorial elegir para pocos millones de documentos"
  - "búsqueda vectorial con filtros por cliente y permisos"
  - "por qué la búsqueda aproximada no devuelve los mismos vecinos"
---

Una [[glosario/vector-store|base vectorial]] es un índice de [[glosario/ann|vecinos aproximados]] más todo lo que hace falta en producción: filtros, actualizaciones, persistencia, aislamiento entre clientes y, cada vez más, búsqueda híbrida. A finales de 2026 el criterio más sensato es no añadir una base nueva si la que ya tienes (Postgres, [[herramientas/elasticsearch|Elasticsearch]] u [[herramientas/opensearch|OpenSearch]], MongoDB) cubre tu escala y tus filtros. Lo difícil suele estar en filtrar por cliente y permisos sin perder resultados, y en mantener el índice al día.

Cómo funcionan por dentro HNSW, IVF y PQ, con los parámetros de pgvector y Qdrant y su efecto medido, está en [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]. Aquí va el mapa para decidir.

## Exacta o aproximada

La búsqueda **exacta** compara la consulta con todos los vectores. Acierta siempre y su coste crece en línea con la colección, así que basta mientras la colección es pequeña o tienes GPU. En Postgres, pgvector hace búsqueda exacta mientras no crees un índice, y su documentación recuerda que con tablas pequeñas un recorrido completo puede ser más rápido que el índice ([pgvector](https://github.com/pgvector/pgvector)).

La búsqueda **aproximada** (ANN) cambia un poco de acierto por órdenes de magnitud de velocidad. Por eso dos consultas iguales pueden no devolver exactamente los vecinos que daría la exacta. Ese acierto se mide con [[glosario/recall-at-k|recall@k]]: la fracción de los *k* vecinos exactos que el índice devuelve. Mídelo con tus datos, comparando el índice con una búsqueda exacta sobre una muestra de consultas.

## Algoritmos

| Algoritmo | Idea | Perfil |
|---|---|---|
| [[glosario/hnsw\|HNSW]] ([Malkov y Yashunin, 2016](https://arxiv.org/abs/1603.09320)) | Grafo navegable por capas | El estándar en memoria: alto recall, baja latencia, mucha RAM |
| [[glosario/ivf\|IVF]] | *k-means* y búsqueda solo en los grupos más cercanos | Menos memoria y construcción rápida |
| [[glosario/cuantizacion-de-producto\|PQ]] (Jégou et al., 2011) | Trocea el vector y sustituye cada trozo por su centroide | Comprime mucho; suele ir con IVF (IVF-PQ) |
| [[glosario/diskann\|DiskANN]] ([Subramanya et al., NeurIPS 2019](https://proceedings.neurips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html)) | Grafo pensado para SSD: comprimido en RAM, completo en disco | Miles de millones de vectores en una sola máquina |
| ScaNN ([Guo et al., 2019](https://arxiv.org/abs/1908.10396)) | Cuantización anisotrópica y reordenación | Eficiente con producto escalar |
| LSH | *Hashing* sensible a la localidad | Histórico; superado en la práctica |
| Árboles (Annoy, KD-tree) | Particiones del espacio | Pocas dimensiones o colecciones estáticas |
| GPU (CAGRA, cuVS, [[herramientas/faiss\|FAISS]] en GPU) | Grafos e IVF en GPU ([CAGRA](https://arxiv.org/abs/2308.15136), ICDE 2024) | Indexación y consultas masivas |

En HNSW hay dos palancas, y las dos cuestan algo. Subir el tamaño de la lista de búsqueda (`ef_search`) sube el recall y la latencia; subir las conexiones por nodo (`m`) sube el recall y la memoria. En IVF, sondear más grupos (`probes`) sube el recall y la latencia. Dibuja la curva de recall frente a latencia con tus consultas y quédate con el punto que cumple tu objetivo de servicio.

La elección entre los dos más habituales depende de cómo cambian tus datos. HNSW admite inserciones en cualquier momento y da mejor recall a igual velocidad, a cambio de más memoria y una construcción más lenta. IVF construye rápido y ocupa menos, pero sus grupos salen de los datos que había al crearlo: por eso pgvector recomienda crear el índice IVFFlat cuando la tabla ya tiene datos. La versión 1.0 de pgvector cambió además el número de grupos que sondea por defecto a la raíz cuadrada del número de listas ([registro de cambios](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)). Los valores por defecto de cada parámetro están en [[docs/modelos-abiertos/05-bases-vectoriales]].

## Cuantización en el índice

La memoria manda pronto: un millón de vectores de 1.024 dimensiones en `float32` ocupa unos 3,8 GiB solo en vectores, sin contar el grafo, el texto ni las réplicas ([[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]] tiene la tabla por dimensiones). Para bajarla, los motores aplican al índice las mismas ideas que la cuantización de embeddings ([[rag/embeddings]]):

- **Escalar a `int8`**: cuatro veces menos memoria, con poca pérdida.
- **[[glosario/cuantizacion-binaria|Binaria]]**: 32 veces menos; necesita recuperar más candidatos y reordenarlos con los vectores originales.
- **[[glosario/rabitq|RaBitQ]]** ([Gao y Long, SIGMOD 2024](https://arxiv.org/abs/2405.12497)): cuantiza con una cota teórica del error. Ya está en los motores: Elasticsearch basó en ella su Better Binary Quantization ([Elastic](https://www.elastic.co/search-labs/blog/better-binary-quantization-lucene-elasticsearch)), [[herramientas/milvus|Milvus]] ofrece el índice IVF_RABITQ ([Milvus](https://milvus.io/docs/ivf-rabitq.md)) y FAISS tiene `IndexRaBitQ` ([registro de cambios de FAISS](https://github.com/facebookresearch/faiss/blob/main/CHANGELOG.md)).
- **Patrón por capas**: vectores comprimidos en RAM, completos en SSD o en almacenamiento de objetos, y una reordenación final con los exactos.

Como en los embeddings, la pérdida depende del modelo y de los datos: compara el recall@k del índice cuantizado con el del índice completo antes de quedarte con él.

## Filtrar es lo difícil

En producción casi nunca se busca en todo el índice. Se filtra por cliente, permisos, fecha, idioma o tipo de documento, y la forma de filtrar decide si los resultados siguen siendo buenos.

| Estrategia | Cómo | Riesgo |
|---|---|---|
| Filtrar después | ANN sobre todo el índice y luego aplicar el filtro | Con filtros muy selectivos devuelve menos de *k* resultados, o ninguno |
| Filtrar antes | Aplicar el filtro y buscar de forma exacta en el subconjunto | Lento si el subconjunto es grande |
| Filtrar dentro del grafo | El recorrido salta los nodos que no cumplen ([ACORN](https://arxiv.org/abs/2403.04871), el [HNSW filtrable de Qdrant](https://qdrant.tech/articles/filtrable-hnsw/)) | Depende de la implementación; con filtros extremos el recall cae |
| Particionar | Un índice o una partición por cliente o categoría | Muchos índices pequeños; aísla bien a cada cliente |

Postgres lo ilustra bien. pgvector explica que un índice aproximado compartido entre clientes hace que los vectores de uno afecten al recall y a la velocidad de los demás, y recomienda particionar por lista o usar tablas separadas para aislarlos. Para el problema de quedarse con menos resultados al filtrar tiene los recorridos iterativos del índice, que la versión 1.0, publicada el 8 de diciembre de 2026, activa por defecto en HNSW ([pgvector](https://github.com/pgvector/pgvector), [registro de cambios](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)).

Los permisos van siempre como filtro en la consulta al índice, desde tu código y con los [[glosario/metadatos|metadatos]] de cada fragmento; nunca se dejan al modelo ([[rag/recuperacion]]). Cómo hacerlo en un sistema [[glosario/multi-tenant|multi-tenant]]: [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]].

## Cuatro categorías

| Categoría | Ejemplos | Cuándo |
|---|---|---|
| Librería | FAISS, hnswlib, ScaNN, USearch | Prototipos, investigación, índices dentro de tu servicio |
| Extensión de una base general | [[herramientas/pgvector\|pgvector]] y pgvectorscale, sqlite-vec, Elasticsearch, OpenSearch, MongoDB Atlas, Redis | Ya tienes esa base; quieres transacciones, *joins* y un solo sistema |
| Base dedicada | [[herramientas/qdrant\|Qdrant]], Milvus, [[herramientas/weaviate\|Weaviate]], Pinecone, [[herramientas/vespa\|Vespa]], [[herramientas/chroma\|Chroma]] | Gran escala, filtros complejos, muchas consultas por segundo |
| Sobre almacenamiento de objetos | [[herramientas/turbopuffer\|turbopuffer]], [[herramientas/lancedb\|LanceDB]], Amazon S3 Vectors | Corpus enormes y muchos clientes con coste bajo; las consultas en frío son más lentas |

Versiones, licencias y búsqueda híbrida de las bases abiertas, con ejemplos que se ejecutan, están en [[docs/modelos-abiertos/05-bases-vectoriales]].

## Siete criterios

1. **Escala.** Con unos pocos millones de fragmentos sirve casi cualquier opción, pgvector incluido. Con cientos de millones empiezan a importar DiskANN, la cuantización y la distribución en varias máquinas.
2. **Filtros y aislamiento entre clientes**: cómo filtra dentro del índice y cómo separa a cada cliente.
3. **Búsqueda híbrida nativa**: BM25 o vectores dispersos junto a los densos, con la fusión en el propio motor ([[rag/recuperacion]]).
4. **Actualizaciones**: cuántas inserciones y borrados tienes. Algunos índices se degradan con los borrados y necesitan compactarse o reconstruirse.
5. **Operación**: gestionado o autoalojado, copias de seguridad, alta disponibilidad y la región donde viven los datos.
6. **Coste**: RAM (HNSW), SSD (DiskANN) o almacenamiento de objetos.
7. **Ecosistema**: SDK, integraciones con tus frameworks y soporte de multivector si lo vas a usar.

Las comparativas de latencia publicadas varían mucho según la configuración. [ANN-Benchmarks](https://ann-benchmarks.com/) compara algoritmos y [VectorDBBench](https://github.com/zilliztech/VectorDBBench) bases completas, pero este último lo mantiene Zilliz, la empresa detrás de Milvus. Úsalos para preseleccionar y decide midiendo con tus datos y tus filtros.

## El registro de cada fragmento

Lo que guardes al indexar es lo único que podrás filtrar, citar o reconstruir después. Un registro completo por fragmento:

```json
{
  "id": "doc42#chunk7",
  "vector": [0.013, -0.22, "..."],
  "sparse_vector": {"indices": [102, 5531], "values": [0.8, 0.3]},
  "text": "texto del fragmento (o un puntero a él)",
  "doc_id": "doc42",
  "parent_id": "doc42#sec3",
  "title_path": "Manual > Instalación > Requisitos",
  "source": "s3://bucket/manual.pdf",
  "page": 12,
  "updated_at": "2026-11-30",
  "lang": "es",
  "acl": ["grupo:ventas", "user:ana"],
  "tenant_id": "acme",
  "embedding_model": "qwen3-embedding-4b@1024"
}
```

- `id` estable y derivado del documento: permite actualizar o borrar un fragmento sin duplicarlo al reindexar ([[recetas/reindexado-incremental]]).
- `sparse_vector`: la señal dispersa para la búsqueda híbrida, si el motor la guarda junto al vector denso.
- `parent_id` y `title_path`: permiten entregar la sección padre en lugar del fragmento suelto y situarlo en su documento ([[rag/chunking]]).
- `source`, `page` y `updated_at`: la cita y la vigencia.
- `acl` y `tenant_id`: el filtro de permisos y de cliente en cada consulta.
- `embedding_model` con su versión y dimensión: los vectores de modelos distintos no se comparan, y este campo te dice qué hay que recalcular al cambiar de modelo ([[rag/embeddings]]).

> [!consejo] Para practicarlo
> Entra en los parámetros de HNSW e IVF y mide su efecto en [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]. Después monta un RAG local con búsqueda híbrida en Postgres con [[recetas/rag-local-con-pgvector]].

## Ver también

- [[rag/embeddings]]: el modelo que produce los vectores.
- [[rag/recuperacion]]: cómo se combina la búsqueda vectorial con BM25.
- [[rag/chunking]]: qué se guarda en cada registro.
- [[docs/modelos-abiertos/05-bases-vectoriales]]: pgvector, Qdrant, Chroma y LanceDB en detalle.
- [[recetas/busqueda-hibrida-con-qdrant]]: búsqueda híbrida en una base dedicada.
- [[glosario/ann]]
