---
titulo: BrowseComp-Plus (Chen et al., 2025)
descripcion: "Banco de pruebas de agentes de investigación con un corpus fijo que separa el agente del recuperador. Con GPT-5, cambiar BM25 por un buen modelo de embeddings subió el acierto del 55,9 % al 70,1 %."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, agentes, evals]
relacionados: ["[[rag/agentico]]", "[[rag/evaluacion]]", "[[glosario/deep-research]]", "[[glosario/busqueda-agentica]]", "[[biblioteca/search-r1]]", "[[biblioteca/bright]]"]
autores: Chen, Ma, Zhuang et al.
anio: 2025
url: https://arxiv.org/abs/2508.06600
tipo: paper
tema: evals
nivel: intermedio
---

*BrowseComp-Plus: A More Fair and Transparent Evaluation Benchmark of Deep-Research Agent*, de Zijian Chen, Xueguang Ma, Shengyao Zhuang y otros diecisiete autores, resuelve un problema de método. Los agentes de [[glosario/deep-research|deep research]] se evalúan con búsqueda web en vivo, que cambia cada día y es una caja negra. Así no se puede saber si un agente acierta por el modelo o por el buscador, ni repetir el experimento.

## La idea clave

Los autores parten de BrowseComp, un banco de preguntas difíciles que exigen encadenar muchas búsquedas, y le añaden lo que le faltaba: **un corpus fijo**. Para cada pregunta reúnen los documentos que contienen la evidencia, los verifican con anotadores y añaden negativos difíciles, documentos que se parecen pero no responden.

El resultado son 830 preguntas sobre un corpus de 100.195 documentos. Cada pregunta tiene de media 6,1 documentos de evidencia y 76,28 negativos, y cada documento tiene de media unas 5.200 palabras.

Con el corpus fijo se puede cambiar una pieza cada vez. Lo que encontraron:

- **El recuperador mueve mucho el resultado.** Con BM25, GPT-5 acertó el 55,9 %; con Qwen3-Embedding-8B como recuperador, subió al 70,1 % y con menos búsquedas. Claude Sonnet 4 y Claude Opus 4 más que duplicaron su acierto con el mejor recuperador.
- **Mejor recuperación, menos llamadas.** Con Qwen3-Embedding-8B, la mayoría de los modelos comerciales hicieron entre una y tres búsquedas menos que con BM25, y el coste por pregunta bajó.
- **Un modelo abierto entrenado para buscar no basta.** Search-R1, en su versión de 32.000 millones de parámetros y con BM25, acertó el 3,86 %.
- **Con la evidencia delante, casi todo se resuelve.** Cuando le dieron a GPT-4.1 todos los documentos relevantes, acertó el 93,49 %, frente al 14,58 % que sacaba buscando con BM25. Los autores revisaron a mano el resto y confirmaron que la respuesta estaba en los documentos.

Además, evalúan los recuperadores por separado con las preguntas originales de BrowseComp. Incluso los mejores modelos de *embeddings* tienen dificultades para encontrar los documentos relevantes en preguntas tan exigentes.

## Por qué importa hoy

Es la prueba más clara de que, en un RAG agéntico, el buscador sigue siendo media historia. Cuando un agente falla, la causa puede estar en el modelo o en lo que le devuelve la herramienta de búsqueda, y sin separar las dos no sabes dónde invertir.

Lo que te llevas para evaluar tu sistema:

- **Congela un corpus.** Una copia fija de tus documentos con preguntas y sus documentos de evidencia te permite comparar modelos y recuperadores sin que cambie el suelo bajo tus pies ([[rag/evaluacion]]).
- **Mide la recuperación aparte.** El [[glosario/recall-at-k|recall@k]] de los documentos de evidencia te dice cuánto del fallo final viene del buscador.
- **Prueba el techo.** Da al modelo los documentos correctos y mira cuánto acierta. Si ni así acierta, el problema está en el modelo o en el prompt.

## Qué leer primero

1. **La sección 1**: los tres problemas de evaluar con la web en vivo (comparación justa, transparencia y coste).
2. **La sección 3**: cómo se construye el corpus y cómo se buscan los negativos difíciles.
3. **La tabla 1 y la sección 4.7**: acierto por agente y recuperador, y el efecto de la calidad de la recuperación.
4. **La sección 4.8.1**: el experimento con todos los documentos relevantes.

## Qué ha envejecido

Es de agosto de 2025 y los modelos evaluados, de GPT-5 a Qwen3-32B, se quedarán atrás. El corpus de unos 100.000 documentos es pequeño frente a la web; los autores lo amplían hasta casi 10 millones con documentos de Fineweb y discuten qué cambia, pero sigue siendo un entorno de laboratorio. El método de evaluación no caduca.

## Dónde lo ves en MoreContext

- [[rag/agentico]]: el recuperador sigue importando, también en un agente.
- [[rag/fronteras]]: evaluar con un corpus controlado.
- [[rag/evaluacion]]: cómo montar tu conjunto y medir cada etapa.
- [[biblioteca/search-r1]]: el agente entrenado para buscar que BrowseComp-Plus pone a prueba.
