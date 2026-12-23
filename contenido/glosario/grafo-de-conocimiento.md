---
titulo: Grafo de conocimiento
descripcion: Representación del conocimiento como entidades (nodos) unidas por relaciones con nombre (aristas). En un RAG permite seguir relaciones que el texto deja implícitas.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Knowledge graph
aliases: [knowledge graph, grafos de conocimiento, KG]
tags: [rag, grafos]
relacionados: ["[[rag/grafos-y-datos]]", "[[glosario/graphrag]]", "[[glosario/multi-hop]]"]
---

Un grafo de conocimiento guarda hechos como tripletas de entidad, relación y entidad: «componente X · lo fabrica · empresa Y», «empresa Y · tiene sede en · Bilbao». Las entidades son los nodos y las relaciones, las aristas, así que una pregunta puede recorrer varias relaciones seguidas.

## En la práctica

En un RAG ayuda en dos casos: preguntas que encadenan relaciones entre entidades ([[glosario/multi-hop|multi-hop]]) y preguntas globales sobre todo el corpus. Fuera de ellos cuesta más y puede rendir peor que la búsqueda por fragmentos ([[rag/grafos-y-datos]]). Puedes usar uno que ya exista en tu empresa, o construirlo a partir del texto con un modelo de lenguaje, que es lo que hace [[glosario/graphrag|GraphRAG]]. Para consultarlo, el modelo traduce la pregunta a Cypher o SPARQL, o se recupera el subgrafo alrededor de las entidades de la pregunta.

## No confundir con

- **[[glosario/graphrag|GraphRAG]]**: un método concreto que construye el grafo y resúmenes de comunidades para responder; el grafo es solo la estructura de datos.

## Ver también

- [[rag/grafos-y-datos]]
- [[herramientas/microsoft-graphrag]]
- [[herramientas/lightrag]]
- [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]
