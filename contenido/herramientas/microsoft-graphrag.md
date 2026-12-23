---
titulo: GraphRAG de Microsoft
descripcion: Pipeline de Microsoft Research que construye con un LLM un grafo de entidades y resúmenes por comunidades, con búsqueda local, global y DRIFT. En modo mantenimiento.
estado: publicado
creado: 2026-12-23
tags: [rag, grafos]
relacionados: ["[[rag/grafos-y-datos]]", "[[glosario/graphrag]]", "[[herramientas/lightrag]]", "[[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]", "[[biblioteca/graphrag-local-a-global]]"]
categoria: framework
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://microsoft.github.io/graphrag/
repositorio: https://github.com/microsoft/graphrag
version: "3.3.0"
revisado: 2026-12-23
---

GraphRAG es la implementación de Microsoft Research de la técnica [[glosario/graphrag|GraphRAG]] (Edge et al., [arXiv 2404.16130](https://arxiv.org/abs/2404.16130)), con licencia MIT. Es un pipeline de datos: un modelo de lenguaje extrae entidades, relaciones y afirmaciones, el grafo se parte en comunidades jerárquicas y el modelo escribe un informe de cada comunidad. Después se consulta en cuatro modos: local, global, DRIFT y básico ([[rag/grafos-y-datos]]).

> [!aviso] En modo mantenimiento
> El README dice, a 23 de diciembre de 2026, que el proyecto está «en gran parte en modo mantenimiento»: no acepta PR nuevas ni va a implementar funciones nuevas, y solo corregirá errores y actualizará dependencias, sobre todo por vulnerabilidades. Añade que el código es una demostración de una metodología de investigación, sin soporte oficial de Microsoft. La versión comprobada es la 3.3.0, del 8 de octubre de 2026.

## Para qué sirve

- Preguntas globales sobre todo un corpus, del tipo «¿cuáles son los temas principales?», que ningún fragmento responde por sí solo. En el artículo, las variantes globales ganaron al RAG vectorial en exhaustividad entre el 72 % y el 83 % de las comparaciones según el conjunto. Son cifras de los autores, con un modelo como juez.
- Preguntas sobre entidades concretas y sus relaciones, con la búsqueda local.
- Entender la técnica con su implementación de referencia antes de elegir otra.

## Cuándo usarla

Para corpus estables en los que las preguntas globales fallan con un RAG vectorial y lo has medido. Ten en cuenta el estado del proyecto: si lo metes en un producto, asumes tú su evolución.

## Cuándo no

- Si el corpus cambia a menudo: cada documento nuevo obliga a extraer entidades y a rehacer informes de comunidad. [[herramientas/lightrag]] se diseñó con actualización incremental.
- Si el presupuesto de indexación es ajustado. El README avisa de que indexar puede ser caro y pide empezar con poco. LazyGraphRAG, también de Microsoft, deja el uso del modelo para la consulta; los dos están en [[rag/grafos-y-datos]].
- Con los prompts por defecto: el README recomienda ajustarlos a tus datos con su guía de *prompt tuning*.

## Ejemplo mínimo

Los pasos de la guía de inicio oficial, sin ejecutar aquí, porque necesitan una clave de un proveedor de modelos:

```bash
python -m pip install graphrag
graphrag init      # crea la configuración y los prompts
graphrag index     # extrae el grafo y escribe los informes (la parte cara)
graphrag query "What are the top themes in this story?"
graphrag query "Who is Scrooge and what are his main relationships?" --method local
```

La primera consulta usa la búsqueda global; la segunda, la local. Entre versiones menores, el README pide ejecutar de nuevo `graphrag init --root [ruta] --force`, que sobrescribe la configuración y los prompts: haz copia antes.

## Alternativas

- [[herramientas/lightrag]]: grafo y vectores con actualización incremental, más barato de mantener.
- Neo4j GraphRAG, Memgraph o FalkorDB: bases de grafos con búsqueda vectorial.
- RAPTOR o resúmenes precalculados para las preguntas globales ([[rag/paradigmas-avanzados]]).

## Enlaces

- Documentación: [microsoft.github.io/graphrag](https://microsoft.github.io/graphrag/)
- Modos de consulta: [microsoft.github.io/graphrag/query/overview](https://microsoft.github.io/graphrag/query/overview/)
- Repositorio y *releases*: [github.com/microsoft/graphrag](https://github.com/microsoft/graphrag)
- Artículo: [arXiv 2404.16130](https://arxiv.org/abs/2404.16130)
