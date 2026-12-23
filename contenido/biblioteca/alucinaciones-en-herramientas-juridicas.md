---
titulo: ¿Sin alucinaciones? Herramientas jurídicas con RAG (Magesh et al., 2024)
descripcion: "La primera evaluación preregistrada de herramientas jurídicas comerciales con RAG, cuyos proveedores decían eliminar o evitar las alucinaciones. Cada una alucinó entre el 17 % y el 33 % de las veces."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, alucinacion, evals, legal]
relacionados: ["[[rag/sectores]]", "[[rag/que-es]]", "[[glosario/alucinacion]]", "[[glosario/grounding]]", "[[rag/confianza]]"]
autores: Magesh, Surani, Dahl, Suzgun, Manning y Ho
anio: 2024
url: https://arxiv.org/abs/2405.20362
tipo: paper
tema: evals
nivel: intermedio
---

*Hallucination-Free? Assessing the Reliability of Leading AI Legal Research Tools*, de Varun Magesh, Faiz Surani, Matthew Dahl, Mirac Suzgun, Christopher D. Manning y Daniel E. Ho (Stanford y Yale), pone a prueba una promesa comercial. Varios proveedores de herramientas jurídicas anunciaban que su RAG «eliminaba» o «evitaba» las [[glosario/alucinacion|alucinaciones]], o que garantizaba citas «libres de alucinaciones». Los autores lo midieron.

## La idea clave

Es la primera evaluación preregistrada de herramientas jurídicas comerciales con RAG: Lexis+ AI, de LexisNexis, y Westlaw AI-Assisted Research y Ask Practical Law AI, de Thomson Reuters, con GPT-4 como comparación.

Su aportación empieza por la definición. Una respuesta puede ser **incorrecta**, si dice algo falso, o estar **mal fundamentada**, si cita una fuente que no dice eso o que no aplica. Los autores llaman alucinación a cualquiera de las dos cosas. La segunda es la más traicionera en un RAG: la respuesta lleva una cita real que parece respaldarla, y quien no la abre no ve el error. Distinguen además las respuestas precisas (correctas y bien fundamentadas) de las incompletas, que se niegan a responder o no dan fundamento.

Las preguntas, 202 en total, cubren cuatro tipos: investigación jurídica general (80), preguntas que dependen de la jurisdicción o del momento (70), preguntas con una premisa falsa (22) y preguntas de datos concretos, como el autor de una sentencia (30).

Los resultados:

- **Las tres herramientas alucinan.** Cada una lo hizo entre el 17 % y el 33 % de las veces: más de una de cada seis respuestas en Lexis+ AI y Ask Practical Law AI, y una de cada tres en Westlaw.
- **Menos que un chatbot generalista**, pero lejos de cero.
- **Diferencias grandes entre sistemas.** Lexis+ AI dio respuestas precisas en el 65 % de las preguntas, frente al 41 % de Westlaw y el 19 % de Ask Practical Law AI. Westlaw y Ask Practical Law AI respondieron a menos preguntas que GPT-4, y lo que respondían no era significativamente más fiable.

El artículo cierra con una tipología de causas: **recuperación ingenua**, que trae documentos que se parecen a la pregunta pero no responden; **autoridad inaplicable**, como una sentencia de otra jurisdicción o una norma derogada; **complacencia** con una premisa falsa del usuario, poco frecuente en su muestra; y **errores de razonamiento** con los documentos correctos delante.

## Por qué importa hoy

Por dos motivos que valen fuera del derecho.

- **«Cero alucinaciones» no resiste una evaluación independiente.** Ante cualquier cifra comercial, pide la evaluación con tus propias preguntas ([[rag/evaluacion]]).
- **Que la cita exista no basta.** Hay que comprobar que la fuente dice lo que la respuesta afirma y que aplica al caso. Es lo que hace un verificador de fidelidad antes de mostrar la respuesta ([[rag/confianza]]).

La tipología se traslada casi tal cual a otros dominios. La autoridad inaplicable, en concreto, aparece en cualquier corpus con versiones, jurisdicciones o vigencias: normativa interna, políticas de empresa, documentación técnica por versión de producto ([[rag/conocimiento]]).

## Qué leer primero

1. **La sección 1**: las afirmaciones de los proveedores y el planteamiento.
2. **La sección 4**: cómo definen corrección, fundamentación y alucinación. Es lo más reutilizable.
3. **La sección 6.1 y la figura 4**: resultados por herramienta.
4. **La sección 6.3**: la tipología de errores, con ejemplos reales.

## Qué ha envejecido

Es una foto de 2024. Los propios autores avisan de que las herramientas cambiaban durante el estudio y de que 202 preguntas son una muestra pequeña. Los productos de hoy no son los evaluados, y sus cifras actuales serán otras. El método, una evaluación preregistrada con una definición estricta de alucinación, sigue siendo el modelo a copiar.

## Dónde lo ves en MoreContext

- [[rag/sectores]]: el sector legal, con este estudio como evidencia, y el aviso sobre «cero alucinaciones».
- [[sistemas/asistente-legal-con-citas]]: un asistente legal con vigencia por fecha, citas literales y fidelidad comprobada.
- [[rag/que-es]]: recuperar ayuda, pero no sustituye a medir.
- [[rag/confianza]]: detectar afirmaciones sin respaldo antes de responder.
- [[glosario/grounding]] y [[glosario/alucinacion]].
