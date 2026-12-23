---
titulo: El agente de búsqueda se conforma pronto
descripcion: Por qué un agente que busca responde con lo primero que encuentra y deja partes de la pregunta sin cubrir, y cómo darle un plan, una lista de suficiencia y un criterio de parada.
estado: publicado
creado: 2026-12-23
sintoma: Responde con lo primero que encuentra
tema: rag
nivel: intermedio
consultas: ["el agente hace una sola búsqueda y contesta", "la investigación del agente se queda corta", "deja sin cubrir parte de una pregunta compuesta"]
tags: [rag, agentes, busqueda-agentica, parada]
relacionados: ["[[rag/agentico]]", "[[glosario/contexto-suficiente]]", "[[roadmap/40-primer-agente/03-condiciones-de-parada]]", "[[problemas/el-agente-no-para]]"]
---

Le pides al agente que compare las condiciones de devolución de tres proveedores. Hace una búsqueda, encuentra la política de uno y responde con ella, como si fuera la respuesta completa. Los otros dos ni aparecen. No hay error: el agente decidió que ya tenía bastante.

Es el fallo contrario a [[problemas/el-agente-no-para]], y los dos se arreglan con el mismo mecanismo: un criterio de parada explícito.

## Causas

- **No hay condición de suficiencia.** Nada en el prompt dice qué tiene que tener el contexto antes de responder, así que el primer resultado que parece relevante basta. Pero un contexto puede hablar del tema de la pregunta y no traer el dato que pide: tiene que ser [[glosario/contexto-suficiente|suficiente]], y ser relevante no basta.
- **No hay plan.** El agente no descompone la pregunta en subpreguntas, así que no sabe qué le falta ([[rag/consultas-y-routing]]).
- **No reflexiona tras cada búsqueda.** No se pregunta si lo que ha encontrado responde a la subpregunta, qué falta o si hay contradicciones ([[rag/agentico]]).
- **El prompt premia la prisa.** Instrucciones como «sé breve» o «usa el mínimo de herramientas», o un límite de pasos demasiado bajo, empujan a cerrar pronto.
- **Las herramientas devuelven poco.** Una búsqueda que trae tres fragmentos cortos sin decir que hay más resultados da la impresión de que no hay nada más.

## Cómo confirmarlo

Revisa la traza de varias preguntas compuestas ([[roadmap/40-primer-agente/06-depurar-con-trazas]]):

1. Cuenta las búsquedas por pregunta. Si las de varios saltos se resuelven con una, es el síntoma.
2. Escribe a mano las subpreguntas que exige cada pregunta y marca cuáles cubrió el agente.
3. Pasa el contexto final por un juez de suficiencia: ¿basta para responder? Si el juez dice que no y el agente respondió, se conformó.

## Arreglo

1. **Plan explícito al principio**: una lista de subpreguntas que el agente revisa tras cada observación ([[roadmap/40-primer-agente/04-planificar-antes-de-actuar]]).
2. **Reflexión obligatoria** después de cada búsqueda. Por ejemplo, en el prompt de sistema:

```text
Antes de responder, comprueba tu plan:
- ¿Cada subpregunta tiene al menos un documento que la responde?
- ¿Falta algún dato que la pregunta pide (fecha, cifra, nombre)?
- ¿Hay documentos que se contradicen?
Si falta algo, busca otra vez con una consulta distinta. Si ya lo has intentado
y no existe, dilo en la respuesta.
```

3. **Un juez de contexto suficiente como criterio de parada**: el agente busca hasta que el contexto es suficiente o hasta agotar el presupuesto ([[rag/conocimiento]]).
4. **Resultados honestos**: que la herramienta de búsqueda diga cuántos resultados hay en total y permita pedir más.
5. **Un mínimo además del máximo**: para preguntas compuestas, que no responda sin haber buscado al menos una vez por subpregunta. Mantén también el tope de pasos y de tokens ([[glosario/presupuesto-de-tarea]]).

## Cómo evitarlo

- Incluye en tu conjunto de evaluación preguntas [[glosario/multi-hop|de varios saltos]] y comparativas, y mide si la respuesta cubre todas sus partes ([[rag/evaluacion]]).
- Registra el número de búsquedas por pregunta y vigila los dos extremos: una sola búsqueda en preguntas compuestas y bucles sin fin.
- Si muchas preguntas son de un solo salto, quizá no necesitas un agente: un router puede mandar al agente solo las complejas ([[rag/decidir]]).

## Ver también

- [[rag/agentico]]
- [[problemas/el-agente-no-para]]
- [[roadmap/40-primer-agente/03-condiciones-de-parada]]
- [[glosario/busqueda-agentica]]
