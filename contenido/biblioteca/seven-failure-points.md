---
titulo: Seven Failure Points (Barnett et al., 2024)
descripcion: "El informe de experiencia que catalogó siete puntos donde falla un sistema RAG a partir de tres casos reales, y que concluyó que un RAG solo se valida en operación."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, evals]
relacionados: ["[[rag/anatomia]]", "[[rag/evaluacion]]", "[[recetas/depurar-un-rag]]", "[[problemas/el-rag-no-encuentra-el-documento]]"]
autores: Barnett et al.
anio: 2024
url: https://arxiv.org/abs/2401.05856
tipo: paper
tema: contexto
nivel: inicial
---

*Seven Failure Points When Engineering a Retrieval Augmented Generation System* (Scott Barnett y cuatro coautores, presentado en la 3.ª International Conference on AI Engineering, en Lisboa, en abril de 2024) es un informe de experiencia, escrito desde la ingeniería del software. Sus autores montaron tres sistemas [[glosario/rag|RAG]] en dominios distintos y anotaron dónde fallaban. El resultado es una lista corta y fácil de recordar que sirve para diagnosticar un RAG antes de tocar nada.

## La idea clave

Los tres casos fueron un asistente para revisar literatura científica, un tutor para estudiantes integrado en la plataforma de su universidad y un sistema de preguntas biomédicas montado con BioASQ, con 4.017 documentos de acceso abierto y 1.000 preguntas con su respuesta. De ellos salen siete puntos de fallo, ordenados por el momento en que ocurren:

1. **Contenido ausente.** La respuesta no está en los documentos, y el sistema responde algo plausible en vez de decir que no lo sabe.
2. **Fuera de los primeros resultados.** El documento con la respuesta existe, pero queda por debajo del corte de los *k* primeros.
3. **Fuera del contexto.** Se recuperó, pero se quedó fuera al reunir los candidatos en el prompt.
4. **No extraído.** Está en el contexto y el modelo no lo saca, por ruido o por información contradictoria.
5. **Formato incorrecto.** Pediste una tabla o una lista y el modelo ignora la instrucción.
6. **Especificidad incorrecta.** La respuesta es demasiado general o demasiado concreta para lo que necesita quien pregunta.
7. **Respuesta incompleta.** Falta información que estaba en el contexto, típico en preguntas que abarcan varios documentos. Para este caso proponen hacer una pregunta por documento.

El artículo cierra con dos conclusiones que pesan más que la lista: **un RAG solo se puede validar en operación**, y su robustez evoluciona con el uso en lugar de diseñarse al principio.

## Por qué importa hoy

Da un vocabulario para el diagnóstico. Tres de los siete puntos ocurren antes de que el modelo lea nada, y por eso el primer paso ante una mala respuesta es mirar qué se recuperó. Cambiar de modelo o retocar el prompt no arregla un documento que nunca llegó al contexto.

La tabla de lecciones también envejece bien en lo esencial. Añadir el nombre del fichero y el número de fragmento al contexto ayudó al lector a extraer la información. Una caché semántica con las preguntas frecuentes bajó coste y latencia. Un RAG necesita calibrar muchos parámetros a la vez (tamaño y estrategia de troceado, *embeddings*, recuperación, consolidación, tamaño del contexto y prompts) y vigilarse en continuo, porque recibe entradas que nadie previó.

## Qué leer primero

1. **El resumen y la sección 5**, con los siete puntos y un ejemplo de cada uno.
2. **La tabla 2**, con las lecciones de los tres casos y a qué punto de fallo responde cada una.
3. **La sección 6.3**, sobre pruebas y monitorización, si tienes que justificar una evaluación continua.

La descripción de los tres casos (sección 4) se lee rápido y ayuda a situar las lecciones.

## Qué ha envejecido

- **El contexto de 2023.** Las pruebas usan los modelos y tamaños de contexto de entonces; una de sus lecciones compara contextos de 8.000 y 4.000 tokens.
- **Lo que no recoge.** La lista no incluye dos fallos frecuentes hoy: el fragmento que pierde el sujeto al trocear, que ataca la [[glosario/recuperacion-contextual|recuperación contextual]], y las preguntas globales sobre todo el corpus, que piden [[glosario/graphrag|GraphRAG]] o un agente.
- **La evaluación.** Validaron las respuestas de BioASQ con un evaluador automático y revisiones de personas que no eran expertas en biomedicina, y ellos mismos lo señalan como amenaza a la validez.

## Dónde lo ves en MoreContext

- [[rag/anatomia]]: los siete puntos en una tabla, con la etapa y la página que trata el arreglo.
- [[rag/evaluacion]]: medir con preguntas reales desde el primer día.
- [[recetas/depurar-un-rag]]: recorrer una mala respuesta etapa por etapa.
- [[problemas/el-rag-no-encuentra-el-documento]] y [[problemas/el-rag-encuentra-pero-responde-mal]]: los síntomas más comunes, con sus causas.
