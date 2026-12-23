---
titulo: Search-R1 (Jin et al., 2025)
descripcion: "Entrenar a un modelo con aprendizaje por refuerzo para que decida cuándo y qué buscar mientras razona, con una recompensa que solo mira si la respuesta final es correcta."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, agentes, aprendizaje-por-refuerzo]
relacionados: ["[[rag/agentico]]", "[[glosario/busqueda-agentica]]", "[[glosario/aprendizaje-por-refuerzo]]", "[[biblioteca/deepseek-r1]]", "[[biblioteca/browsecomp-plus]]"]
autores: Jin, Zeng, Yue et al.
anio: 2025
url: https://arxiv.org/abs/2503.09516
tipo: paper
tema: agentes
nivel: avanzado
---

*Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning*, de Bowen Jin y otros siete autores (Universidad de Illinois en Urbana-Champaign, Universidad de Massachusetts Amherst y Google), cambia la pregunta habitual del RAG agéntico. En vez de escribir un prompt mejor para que el modelo use el buscador, **entrenan al modelo para buscar bien**, con [[glosario/aprendizaje-por-refuerzo|aprendizaje por refuerzo]].

## La idea clave

Los autores parten de una observación: pedir a un modelo que busque durante su razonamiento funciona peor de lo que debería, porque el modelo no sabe interactuar bien con el buscador. Search-R1 extiende la receta de [[biblioteca/deepseek-r1|DeepSeek-R1]], que entrenaba el razonamiento solo con recompensas de resultado, añadiendo un buscador al entorno.

Tres piezas:

1. **El buscador forma parte del entorno.** El modelo genera texto y, cuando escribe una consulta entre etiquetas `<search>`, el sistema busca y le devuelve los resultados entre `<information>`. El razonamiento va en `<think>` y la respuesta final en `<answer>`. Puede buscar varias veces en la misma respuesta.
2. **Los tokens recuperados no se entrenan.** Se enmascaran en la pérdida, para que el modelo aprenda de lo que escribe él y no de lo que le devuelve el buscador. Sin esa máscara, el entrenamiento es menos estable y el resultado peor.
3. **La recompensa solo mira el resultado.** Si la respuesta final es correcta, hay premio; no se puntúa cada paso. Los autores muestran que esa recompensa mínima basta para que aparezca un comportamiento de búsqueda coherente.

Lo probaron con Qwen2.5-3B y Qwen2.5-7B, buscando en la Wikipedia de 2018 con E5 como recuperador y tres pasajes por búsqueda. Entrenaron con NQ y HotpotQA y evaluaron en siete conjuntos, tres de preguntas generales y cuatro de [[glosario/multi-hop|varios saltos]]. Search-R1 mejoró un 41 % (Qwen2.5-7B) y un 20 % (Qwen2.5-3B) frente a varios baselines de RAG en las mismas condiciones.

El análisis deja tres lecturas útiles para quien entrena: GRPO converge más rápido que PPO, pero en sus pruebas acabó colapsando tras muchos pasos, mientras PPO se mantuvo estable; los modelos ajustados con instrucciones arrancan mejor y convergen antes, pero los modelos base acaban en un nivel parecido; y, a medida que avanza el entrenamiento, el modelo aprende a llamar más veces al buscador y sus respuestas se alargan.

## Por qué importa hoy

Es una de las referencias de la línea que entrena a los modelos para buscar, en lugar de orquestar la búsqueda desde fuera. Para quien construye un RAG con modelos por API, la lección práctica es otra: el comportamiento que el entrenamiento hace emerger (buscar, leer, decidir si vuelve a buscar) es el mismo que intentas conseguir con un bucle agéntico y un buen prompt ([[rag/agentico]]).

Dos matices antes de llevártelo a tu caso:

- **El recuperador sigue importando.** En [[biblioteca/browsecomp-plus|BrowseComp-Plus]], con un corpus difícil y BM25, Search-R1, en una versión de 32.000 millones de parámetros, acertó el 3,86 %, frente al 55,9 % de GPT-5 con el mismo buscador. Entrenar a buscar con preguntas de respuesta corta no basta para preguntas de investigación.
- **Las cifras dependen de la versión.** Son las de la versión actual del artículo; la primera versión publicaba otras.

## Qué leer primero

1. **La sección 1**: los tres retos (estabilidad, búsqueda en varios turnos y recompensa) y cómo los aborda.
2. **La sección 3**: la máscara de tokens recuperados, la plantilla con etiquetas y la recompensa.
3. **La tabla 2**: resultados por conjunto frente a los baselines.
4. **La sección 5**: PPO frente a GRPO, modelos base frente a ajustados, y el efecto de la máscara.

Los apéndices I y J tienen casos completos de razonamiento con búsquedas; leer uno ayuda a entender qué aprende el modelo.

## Qué ha envejecido

Los modelos y el buscador: Qwen2.5 y una Wikipedia de 2018 con E5 son un banco de pruebas, lejos de un sistema de producción. Los conjuntos de evaluación son de preguntas con respuesta corta y exacta, lejos de las preguntas abiertas de un *deep research*. Desde su publicación han aparecido muchas variantes con recompensas más ricas, que los autores ya apuntaban como trabajo futuro.

## Dónde lo ves en MoreContext

- [[rag/agentico]]: entrenar el comportamiento de búsqueda, junto al bucle agéntico con modelos por API.
- [[rag/fronteras]]: el aprendizaje por refuerzo para enseñar a buscar, entre las líneas a vigilar.
- [[glosario/busqueda-agentica]] y [[glosario/deep-research]].
- [[biblioteca/deepseek-r1]]: la receta de entrenamiento que extiende.
