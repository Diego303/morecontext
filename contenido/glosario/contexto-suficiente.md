---
titulo: Contexto suficiente
descripcion: "Un contexto es suficiente si contiene toda la información necesaria para dar una respuesta definitiva. Que sea relevante no basta."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Sufficient context
aliases: [sufficient context, suficiencia del contexto, contexto insuficiente]
tags: [rag, alucinacion]
relacionados: ["[[rag/conocimiento]]", "[[rag/confianza]]", "[[glosario/abstencion]]", "[[glosario/modelo-juez]]"]
---

Google Research propuso separar la relevancia de la suficiencia. Un contexto es suficiente si contiene toda la información necesaria para dar una respuesta definitiva, e insuficiente si falta algo, si la pregunta pide un conocimiento que no está en el texto o si la información es incompleta, no concluyente o contradictoria ([Joren et al., Sufficient Context](https://arxiv.org/abs/2411.06037), ICLR 2025). Un fragmento puede hablar del tema de la pregunta y no traer el dato que pide.

## En la práctica

Con contexto insuficiente, los modelos punteros acertaron entre el 35 % y el 62 % de las preguntas tirando de su memoria, y el resto de las veces se equivocaron más de lo que se abstuvieron. Su clasificador automático acertó el 93 % al decidir si un contexto basta. La aplicación es un [[glosario/modelo-juez|modelo juez]] barato que, antes de generar, decide si lo recuperado basta: si no, el sistema vuelve a buscar, pregunta o se abstiene. En un agente es el criterio de parada natural. Y cuando una respuesta falla, mira primero si el contexto era suficiente: si no lo era, cambiar de modelo no lo arregla.

## Ver también

- [[rag/conocimiento]]
- [[rag/generacion]]
- [[glosario/abstencion]]
- [[glosario/fidelidad]]
- [[biblioteca/contexto-suficiente]]
