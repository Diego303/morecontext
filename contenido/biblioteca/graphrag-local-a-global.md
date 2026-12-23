---
titulo: From Local to Global, GraphRAG (Edge et al., 2024)
descripcion: "El artículo de Microsoft que presentó GraphRAG: un grafo de entidades y resúmenes por comunidades para responder preguntas sobre todo un corpus. Qué midió, cuánto cuesta y cuándo no compensa."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, grafos]
relacionados: ["[[glosario/graphrag]]", "[[rag/grafos-y-datos]]", "[[biblioteca/raptor]]", "[[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]", "[[herramientas/microsoft-graphrag]]", "[[herramientas/lightrag]]"]
autores: Edge et al. (Microsoft)
anio: 2024
url: https://arxiv.org/abs/2404.16130
tipo: paper
tema: contexto
nivel: intermedio
---

*From Local to Global: A Graph RAG Approach to Query-Focused Summarization* (Darren Edge, Ha Trinh y otros ocho autores de Microsoft; abril de 2024, con una segunda versión en febrero de 2025) parte de una pregunta que un RAG normal no sabe responder: «¿cuáles son los temas principales de este conjunto de datos?». Ningún fragmento suelto la contesta, porque es una tarea de resumen orientado a la pregunta sobre todo el corpus. El artículo propone [[glosario/graphrag|GraphRAG]] para resolverla a escala.

## La idea clave

GraphRAG construye el índice con un modelo de lenguaje, en dos etapas:

1. **Un grafo de entidades.** El modelo lee cada fragmento y extrae entidades (personas, lugares, organizaciones), relaciones entre ellas y afirmaciones sobre ellas. Las apariciones repetidas de una misma entidad se agregan.
2. **Resúmenes por comunidades.** Un algoritmo de detección de comunidades, como Leiden, parte el grafo en grupos de entidades muy relacionadas, de forma jerárquica. El modelo escribe un informe de cada comunidad, de las más pequeñas a las que cubren todo el corpus.

Para responder una pregunta global, cada resumen de comunidad genera una respuesta parcial y luego todas se resumen en la respuesta final, en un esquema *map-reduce*. El artículo describe sobre todo este modo global; la documentación de la librería añade los modos local, DRIFT y básico.

Lo evaluaron con dos corpus de alrededor de un millón de tokens: las transcripciones del pódcast *Behind the Tech*, de Kevin Scott, director de tecnología de Microsoft, y un conjunto de noticias de 2013 a 2023. Generaron preguntas de comprensión global con un modelo y usaron otro como juez en comparaciones por pares. Con GPT-4, las variantes globales ganaron al RAG vectorial en exhaustividad entre el 72 % y el 83 % de las comparaciones según el conjunto, y también en diversidad. El RAG vectorial dio las respuestas más directas, como esperaban. Usar solo los resúmenes de las comunidades de más arriba requirió más de un 97 % menos de tokens que resumir el texto original, con una pérdida de calidad moderada.

## Por qué importa hoy

Dio nombre y forma a una familia entera. Después llegaron variantes que abaratan la indexación o la consulta: la selección dinámica de comunidades, LazyGraphRAG, LightRAG y HippoRAG, que [[rag/grafos-y-datos]] compara. La librería es abierta y hay integraciones en LangChain, LlamaIndex, NebulaGraph y Neo4j.

La lección más útil es de diseño: hay preguntas que la recuperación de fragmentos no puede responder por construcción, y para ellas conviene precalcular resúmenes. Es el nivel 8 de la escalera de [[rag/decidir]].

## Qué leer primero

1. **La introducción y la figura 1**, con el flujo de datos completo.
2. **La sección 3.1**, con los pasos de indexación y de consulta.
3. **La sección 3.3**, sobre cómo generaron las preguntas y los criterios del juez: exhaustividad, diversidad, cuánto ayuda al lector a entender y juzgar por sí mismo (*empowerment*) y franqueza.
4. **Los resultados y la tabla 2**, con los tokens que gasta cada nivel de comunidad.

El apéndice A, con los prompts de extracción, es lo que tendrás que adaptar si tu dominio tiene entidades propias.

## Qué ha envejecido

- **El coste de indexar.** La extracción pasa cada fragmento por el modelo. En el artículo, indexar el corpus del pódcast llevó 281 minutos con gpt-4-turbo. Cada documento nuevo obliga a extraer entidades y a rehacer informes de comunidad.
- **La evaluación.** Son cifras de Microsoft, con sus datos, preguntas generadas por un modelo y otro modelo como juez. Los propios autores piden probar con otros dominios y medir la tasa de fabricación de datos.
- **No sirve para todo.** GraphRAG-Bench (ICLR 2026) encontró que, en la recuperación de hechos sencillos, el RAG básico iguala o supera a los sistemas con grafo; la ventaja aparece en el razonamiento complejo y los resúmenes.

Si tus preguntas son de un solo hecho, una [[glosario/busqueda-hibrida|búsqueda híbrida]] con reranker será más barata y probablemente mejor.

## Dónde lo ves en MoreContext

- [[rag/grafos-y-datos]]: GraphRAG local, global y DRIFT, sus variantes y cuándo no usarlo.
- [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]: cuándo el RAG vectorial se queda corto.
- [[biblioteca/raptor]]: resúmenes jerárquicos sin grafo.
- [[rag/decidir]]: el antipatrón «GraphRAG por moda».
- [[glosario/graphrag]] y [[glosario/multi-hop]].
