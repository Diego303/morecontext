---
titulo: Corrective RAG (Yan et al., 2024)
descripcion: "CRAG: un evaluador ligero juzga lo recuperado y decide entre usarlo, descartarlo y buscar en la web, o combinar ambos. El origen del bucle correctivo que hoy se monta con un modelo juez."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, autocritica]
relacionados: ["[[glosario/crag]]", "[[rag/paradigmas-avanzados]]", "[[biblioteca/self-rag]]", "[[rag/agentico]]"]
autores: Yan et al.
anio: 2024
url: https://arxiv.org/abs/2401.15884
tipo: paper
tema: contexto
nivel: intermedio
---

*Corrective Retrieval Augmented Generation* (Shi-Qi Yan, Jia-Chen Gu, Yun Zhu y Zhen-Hua Ling, enero de 2024, con una versión revisada en octubre) se pregunta qué hace un RAG cuando la recuperación sale mal. Su respuesta es añadir un paso que evalúe lo recuperado antes de generar y que, si no sirve, busque en otra parte. Al método lo llaman CRAG.

## La idea clave

CRAG deja el generador como está y añade un **evaluador de la recuperación**: un T5-large de unos 770 millones de parámetros, ajustado para puntuar la relevancia de cada documento respecto a la pregunta. Con dos umbrales, clasifica la recuperación en tres casos:

- **Correcto**, si al menos un documento supera el umbral alto. Los documentos se parten en tiras de conocimiento, el evaluador puntúa cada tira, se descartan las que no sirven y se recompone el resto en orden. Los autores lo llaman descomponer y recomponer.
- **Incorrecto**, si ninguno llega al umbral bajo. Se descartan y se busca en la web, con la pregunta reescrita como palabras clave, y con preferencia por páginas con autoridad como Wikipedia.
- **Ambiguo**, entre los dos umbrales. Se combinan lo recuperado y lo encontrado en la web.

Lo probaron en cuatro conjuntos: PopQA (preguntas cortas sobre entidades), biografías (generación larga, medida con FactScore), PubHealth (verdadero o falso) y ARC-Challenge (opción múltiple). Lo acoplaron a un RAG estándar y a [[biblioteca/self-rag|Self-RAG]], y mejoró a los dos en casi todas las combinaciones. Comprobaron también que la mejora no venía solo de tener la web: dar a un RAG y a Self-RAG los mismos resultados web, sin el mecanismo de corrección, mejoró poco, y añadir la corrección ganó en todos los casos.

## Por qué importa hoy

CRAG es el antecedente directo del **bucle correctivo** que se monta hoy en un grafo: evaluar los documentos, reescribir la pregunta si no sirven, buscar en otra fuente y generar. Es el nivel 6 de la escalera de [[rag/decidir]], y el tutorial de RAG agéntico de LangGraph implementa las dos primeras piezas, evaluar y reescribir.

Deja también un dato útil para quien quiera usar un modelo como juez: en PopQA, su evaluador ajustado acertó el 84,3 % al juzgar la relevancia, frente al 58,0 % de ChatGPT con un prompt sencillo. Un juez pequeño y entrenado para una tarea concreta puede ganar a un modelo grande sin ajustar, y en cualquier caso hay que medir su acierto antes de dejarle decidir.

## Qué leer primero

1. **La figura 2 y la sección 4.1**, con el esquema completo y el algoritmo.
2. **Las secciones 4.2 y 4.3**, sobre el evaluador y las tres acciones.
3. **La sección 5.5**, con la comparación entre su evaluador y ChatGPT.
4. **La sección 5.8**, si te preocupa el coste: miden el sobrecoste de cálculo frente a un RAG y a Self-RAG.

## Qué ha envejecido

- **El evaluador hay que entrenarlo.** Los propios autores lo dejan como limitación: ajustar un evaluador externo es inevitable en su método. Hoy se suele sustituir por un modelo juez con un prompt, que es más fácil de montar y hay que calibrar contra etiquetas humanas.
- **La búsqueda web como plan B.** En un sistema empresarial la web rara vez es una fuente aceptable. El patrón se mantiene con otra fuente de respaldo: otro índice, una base de datos o preguntar al usuario.
- **Los modelos de la comparación**, Llama 2 y ChatGPT, son de 2023.

No lo confundas con el *benchmark* CRAG (*Comprehensive RAG Benchmark*), un conjunto de evaluación de 2024 con el mismo acrónimo.

## Dónde lo ves en MoreContext

- [[rag/paradigmas-avanzados]]: CRAG y Self-RAG por dentro, con el aviso sobre jueces que se equivocan.
- [[rag/agentico]]: el bucle correctivo dentro de un agente.
- [[rag/confianza]]: qué hacer con cada señal de confianza.
- [[recetas/validar-un-modelo-juez]]: medir un juez contra etiquetas humanas antes de confiar en él.
- [[glosario/crag]] y [[glosario/modelo-juez]].
