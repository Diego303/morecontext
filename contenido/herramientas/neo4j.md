---
titulo: Neo4j
descripcion: Base de datos de grafos con el lenguaje Cypher, índices vectoriales y de texto completo, y una librería de Python para GraphRAG. Community Edition con GPLv3; Enterprise, comercial.
estado: publicado
creado: 2026-12-23
tags: [rag, grafos, base-vectorial]
relacionados: ["[[rag/grafos-y-datos]]", "[[glosario/graphrag]]", "[[herramientas/lightrag]]", "[[herramientas/microsoft-graphrag]]"]
categoria: base-vectorial
licencia: GPL-3.0 (Community Edition); Enterprise Edition, propietaria
open_source: true
lenguajes: [Java, Python, JavaScript, Go, .NET]
url: https://neo4j.com
repositorio: https://github.com/neo4j/neo4j
version: "2026.11.0"
revisado: 2026-12-23
---

Neo4j es una base de datos de grafos: guarda nodos y relaciones con propiedades y se consulta con Cypher, un lenguaje de patrones. Para un [[glosario/rag|RAG]] interesa porque junta en el mismo sistema el grafo de entidades, los fragmentos de texto, sus [[glosario/embeddings|embeddings]] en un índice vectorial y un índice de texto completo. Desde 2025 numera las versiones por año y mes; la última del repositorio a 23 de diciembre de 2026 es la 2026.11.0.

**Licencia.** Según el README, la Community Edition es open source con GPLv3. La Enterprise Edition añade componentes cerrados que no están en el repositorio y necesita una licencia comercial. También hay un servicio gestionado, Aura. La librería `neo4j-graphrag` (1.24.0) es Apache-2.0, con partes bajo la licencia de la Python Software Foundation, y el driver de Python `neo4j` (6.4.1) declara las mismas dos licencias en PyPI.

## Para qué sirve

- [[glosario/graphrag|GraphRAG]] y sus variantes: recuperar por similitud y después recorrer relaciones (quién firmó qué contrato, qué pieza va en qué equipo) ([[rag/grafos-y-datos]]).
- Guardar el grafo que generan [[herramientas/lightrag|LightRAG]] u otras librerías, que admiten Neo4j como almacén.
- Combinar en una consulta un filtro estructurado, una búsqueda vectorial y un camino por el grafo.

## Cuándo usarla

Cuando tus preguntas dependen de relaciones entre entidades y ya tienes, o quieres, el conocimiento modelado como grafo. Desde la 2026.01, la cláusula `SEARCH` de Cypher 25 consulta el índice vectorial dentro de un `MATCH`, y desde la 2026.09 también el de texto completo. Los procedimientos antiguos, como `db.index.vector.queryNodes`, están en desuso desde la 2026.04.

## Cuándo no

- Si tus preguntas se responden con un fragmento: un índice vectorial o híbrido es más simple y barato.
- Si construir y mantener el grafo no compensa: extraer entidades con un modelo cuesta, y el grafo hay que actualizarlo con el corpus ([[rag/grafos-y-datos]]).
- Si la licencia GPLv3 no te encaja y no vas a pagar Enterprise o Aura.

## Ejemplo mínimo

Con el driver de Python y Cypher 25, siguiendo la documentación de índices vectoriales y de `SEARCH`. Sin ejecutar aquí: necesita un servidor de Neo4j 2026.01 o posterior.

```python title="neo4j_minimo.py"
from neo4j import GraphDatabase

INDICE = """
CREATE VECTOR INDEX fragmentos IF NOT EXISTS
FOR (c:Fragmento) ON c.embedding
OPTIONS {indexConfig: {`vector.dimensions`: 384, `vector.similarity_function`: 'cosine'}}
"""
BUSCAR = """
CYPHER 25
MATCH (c:Fragmento)
  SEARCH c IN (VECTOR INDEX fragmentos FOR $vector LIMIT 5) SCORE AS score
MATCH (c)<-[:CONTIENE]-(d:Documento)
RETURN d.titulo AS documento, c.texto AS texto, score
"""

with GraphDatabase.driver("neo4j://localhost:7687", auth=("neo4j", "tu-contraseña")) as driver:
    driver.execute_query(INDICE)
    filas, _, _ = driver.execute_query(BUSCAR, vector=vector_de_la_pregunta)
```

El prefijo `CYPHER 25` hace falta si tu base usa Cypher 5 por defecto, que es lo habitual en bases creadas antes de la 2026.02. La documentación avisa de que las puntuaciones vectoriales solo tienen sentido dentro de su lista: para combinarlas con las del texto completo, ordena cada fuente por separado y fusiona por posición, por ejemplo con [[glosario/rrf|RRF]].

## Alternativas

- [[herramientas/microsoft-graphrag]] y [[herramientas/lightrag]]: construyen el grafo y las consultas por ti.
- Memgraph o FalkorDB: otras bases de grafos con búsqueda vectorial ([[rag/grafos-y-datos]]).
- [[glosario/text-to-sql|Text-to-SQL]] sobre tus tablas, si los datos ya son relacionales.

## Enlaces

- Web: [neo4j.com](https://neo4j.com)
- Índices vectoriales: [neo4j.com/docs/cypher-manual](https://neo4j.com/docs/cypher-manual/current/indexes/semantic-indexes/vector-indexes/)
- Cláusula `SEARCH`: [neo4j.com/docs/cypher-manual](https://neo4j.com/docs/cypher-manual/current/clauses/search/)
- Neo4j GraphRAG para Python: [neo4j.com/docs/neo4j-graphrag-python](https://neo4j.com/docs/neo4j-graphrag-python/current/), [github.com/neo4j/neo4j-graphrag-python](https://github.com/neo4j/neo4j-graphrag-python)
- Repositorio y licencia: [github.com/neo4j/neo4j](https://github.com/neo4j/neo4j)
