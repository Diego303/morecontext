---
titulo: Sufficient Context (Joren et al., 2024)
descripcion: "El trabajo de Google Research que separó la relevancia de la suficiencia: un contexto puede hablar del tema y no bastar para responder. Qué midió sobre alucinaciones y abstención, y cómo usarlo."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, evals, abstencion]
relacionados: ["[[glosario/contexto-suficiente]]", "[[rag/conocimiento]]", "[[rag/generacion]]", "[[glosario/abstencion]]"]
autores: Joren et al.
anio: 2024
url: https://arxiv.org/abs/2411.06037
tipo: paper
tema: evals
nivel: intermedio
---

*Sufficient Context: A New Lens on Retrieval Augmented Generation Systems* (Hailey Joren y otros cinco autores; noviembre de 2024, publicado en ICLR 2025) se pregunta por qué falla un RAG cuando falla: ¿el modelo no aprovecha el contexto, o el contexto no basta para responder? Para separar los dos casos define una propiedad nueva, la suficiencia, y la mide en varios modelos y conjuntos de datos.

## La idea clave

Un contexto es **suficiente** si contiene toda la información necesaria para dar una respuesta definitiva a la pregunta. Es insuficiente si falta algo, si la pregunta pide un conocimiento especializado que no está en el texto, o si la información es incompleta, no concluyente o contradictoria. La definición se fija solo en la pregunta y el contexto, sin mirar la respuesta correcta. Un fragmento puede hablar justo del tema y no traer el dato que se pide.

Para etiquetar a escala construyen un clasificador automático, un modelo que juzga si el contexto basta. Con Gemini 1.5 Pro y un ejemplo en el prompt acertó el 93 % en un conjunto de 115 casos etiquetados a mano. Con él dividen los datos y analizan los errores:

- **Con contexto insuficiente, los modelos punteros aciertan entre el 35 % y el 62 % de las veces**, tirando de lo que saben. Por eso abstenerse siempre que falta contexto bajaría el rendimiento.
- **Los modelos grandes responden mal en lugar de abstenerse** cuando el contexto no basta. Los pequeños alucinan o se abstienen a menudo incluso con contexto suficiente.
- **El contexto empuja a responder.** Claude 3.5 Sonnet se abstenía en el 84,1 % de las preguntas sin RAG y en el 52 % con RAG.
- **Muchos conjuntos vienen rotos.** En MuSiQue, el 55,4 % de las instancias tienen contexto insuficiente.

Su propuesta para reducir alucinaciones es la **generación selectiva**: un modelo pequeño combina la señal de suficiencia con la confianza del propio modelo y decide si responder o abstenerse. Subió entre un 2 % y un 10 % la proporción de aciertos entre las respuestas dadas, con Gemini, GPT y Gemma. También probaron a ajustar modelos para que digan «no lo sé»: mejoran en algunos casos, pero siguen alucinando más de lo que se abstienen.

## Por qué importa hoy

Te da una forma de clasificar los fallos de tu evaluación antes de decidir qué arreglar. Si el contexto era insuficiente, el problema está en la recuperación o en el corpus, y cambiar de modelo no lo resuelve. Si era suficiente y la respuesta falló, mira la generación.

La idea pasó a producto: Google la llevó a un reordenador con un LLM en Vertex AI RAG Engine. Y encaja como paso de control en un agente que busca: busca hasta que el contexto sea suficiente o se agote el presupuesto.

## Qué leer primero

1. **La figura 1**, con el desglose de respuestas según la suficiencia. Es el resumen del artículo.
2. **La sección 3**, con la definición y el clasificador automático.
3. **La sección 4**, con el análisis por modelo y conjunto, y los casos en que el modelo acierta sin contexto suficiente.
4. **La sección 5.1**, con la generación selectiva y la curva de cobertura frente a precisión.

## Qué ha envejecido

- **Los modelos.** Gemini 1.5 Pro, GPT-4o y Claude 3.5 eran los punteros de 2024. Las proporciones concretas cambiarán; el patrón de responder en lugar de abstenerse es lo que conviene medir en los tuyos.
- **El alcance.** Los autores lo limitan a preguntas y respuestas. Resumir o comparar documentos plantea la suficiencia de otra forma.
- **Las tareas de varios saltos.** El artículo trabaja con contextos de hasta 6.000 tokens y preguntas de hasta cuatro saltos; un agente que acumula contexto durante muchos pasos queda fuera de lo que midieron.

## Dónde lo ves en MoreContext

- [[rag/conocimiento]]: contexto suficiente, conflictos con la memoria del modelo y gobierno del corpus.
- [[rag/generacion]]: abstención en el prompt y la cifra de Claude 3.5 Sonnet.
- [[rag/confianza]]: la política según la confianza y cómo calibrar cobertura y precisión.
- [[rag/agentico]]: la suficiencia como criterio de parada.
- [[glosario/contexto-suficiente]], [[glosario/abstencion]] y [[glosario/alucinacion]].
