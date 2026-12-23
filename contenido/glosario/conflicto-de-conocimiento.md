---
titulo: Conflicto de conocimiento
descripcion: "Cuando lo que dicen los documentos recuperados choca con lo que el modelo aprendió en el entrenamiento, o los documentos se contradicen entre sí."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Knowledge conflict
aliases: [knowledge conflict, conflicto contexto-memoria, fuentes contradictorias]
tags: [rag, alucinacion]
relacionados: ["[[rag/conocimiento]]", "[[rag/generacion]]", "[[glosario/alucinacion]]", "[[glosario/contexto-suficiente]]"]
---

Un conflicto de conocimiento aparece cuando el contexto y la memoria del modelo dicen cosas distintas, o cuando dos fragmentos recuperados se contradicen. El modelo tiene que elegir, y no siempre elige bien: puede creerse un documento erróneo o aferrarse a lo que aprendió frente a la evidencia correcta.

## En la práctica

ClashEval, de Stanford, metió errores en los documentos de más de 1.200 preguntas: GPT-4o adoptó el dato erróneo del contexto, por encima de lo que sabía bien, el 60,8 % de las veces. Cuanto menos verosímil era el error, menos lo adoptaban los modelos, y cuanto menos seguro estaba el modelo de su respuesta, más se dejaba llevar ([ClashEval](https://arxiv.org/abs/2404.10198)). Tres mitigaciones: fijar en el prompt qué fuente manda (la oficial, la más reciente) y pedir que señale las discrepancias; guardar la autoridad y la fecha de cada fuente como [[glosario/metadatos|metadatos]] que lleguen al prompt; y detectar contradicciones entre fragmentos antes de generar. Si el conflicto es entre dos versiones del mismo documento, el arreglo está en el índice: retirar o marcar la versión vieja.

## Ver también

- [[rag/conocimiento]]
- [[rag/generacion]]
- [[rag/confianza]]
- [[glosario/abstencion]]
- [[biblioteca/clasheval]]
