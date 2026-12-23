---
titulo: Alucinaciones y confianza
descripcion: "El RAG reduce las alucinaciones pero no las elimina. Seis familias de detección, MiniCheck, HHEM, entropía semántica y RAGChecker, y una política de respuesta según la confianza calibrada con tus datos."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 16
glifo: lista
tags: [rag, alucinacion, verificacion]
relacionados: ["[[glosario/alucinacion]]", "[[glosario/fidelidad]]", "[[problemas/el-rag-encuentra-pero-responde-mal]]", "[[disciplinas/verificar-antes-de-dar-por-hecho]]"]
consultas:
  - "detectar frases sin respaldo en las fuentes"
  - "cuándo debe abstenerse el asistente"
  - "medir la incertidumbre de una respuesta generada"
---

El RAG reduce las [[glosario/alucinacion|alucinaciones]], pero no las elimina: con los fragmentos correctos delante, el modelo todavía puede añadir datos que no están, mezclar dos documentos o responder cuando el contexto no basta. Por eso los sistemas que se usan en serio añaden una capa que estima cuándo una respuesta es poco fiable y actúa en consecuencia: verificar, regenerar, abstenerse o avisar. Esta página reúne las formas de medir esa confianza y la política que decide qué hacer con cada señal.

La generación con citas y la [[glosario/abstencion|abstención]] en el prompt están en [[rag/generacion]]. Aquí va lo que pasa después: comprobar lo que el modelo ha escrito antes de enseñarlo.

## Seis familias de detección

Hay seis maneras de estimar si una respuesta es fiable. Se distinguen por qué comparan y por lo que cuestan:

| Familia | Idea | Coste | Ejemplos |
|---|---|---|---|
| Verificación contra el contexto (NLI) | Un modelo pequeño comprueba si cada afirmación se deduce de los documentos | Bajo | HHEM de Vectara, MiniCheck |
| [[glosario/modelo-juez\|Modelo juez]] de [[glosario/fidelidad\|fidelidad]] | Un LLM extrae las afirmaciones y las contrasta con el contexto | Medio o alto | Fidelidad de Ragas, FaithJudge, RAGChecker |
| Incertidumbre por muestreo | Generar varias respuestas y medir si significan lo mismo | Alto: varias generaciones por pregunta | [[glosario/entropia-semantica\|Entropía semántica]], autoconsistencia |
| Sondas internas | Predecir la incertidumbre desde los estados ocultos del modelo | Muy bajo, pero necesitas los pesos | *Semantic Entropy Probes* |
| Confianza verbalizada | Pedir al modelo que diga cuánto confía en su respuesta | Bajo | Úsala solo si la calibras con tus datos |
| Suficiencia del contexto | Juzgar antes de generar si el contexto permite responder | Bajo | El clasificador de Google Research |

Las dos primeras miran la respuesta frente a los documentos, y son las que más encajan en un RAG: detectan el fallo típico, una frase que suena bien y que ninguna fuente respalda. Las de incertidumbre miran al modelo y sirven también sin documentos. La última actúa antes de generar y se explica en [[rag/conocimiento]].

## Detalles clave

**MiniCheck** ([Tang et al., EMNLP 2024](https://arxiv.org/abs/2404.10774)) demostró que un verificador pequeño puede igualar a uno grande. Los autores entrenaron modelos con errores fácticos sintéticos generados con GPT-4, y su mejor versión, MiniCheck-FT5, de 770 millones de parámetros, alcanza la precisión de GPT-4 en el benchmark LLM-AggreFact con un coste 400 veces menor. Después publicaron Bespoke-MiniCheck-7B, que se puede ejecutar en local con Ollama ([repositorio de MiniCheck](https://github.com/Liyan06/MiniCheck)); consulta su licencia antes de usarlo en un producto.

**HHEM** es el modelo de detección de alucinaciones de Vectara. La versión abierta, HHEM-2.1-Open, tiene licencia Apache-2.0, recibe pares de premisa e hipótesis y devuelve una puntuación entre 0 y 1: 0 si los documentos no respaldan nada de la frase y 1 si la respaldan del todo. Según su ficha, ocupa menos de 600 MB de RAM y tarda alrededor de 1,5 segundos con una entrada de 2.000 tokens en una CPU x86 moderna. La ficha declara inglés; el soporte de español y otros idiomas está en HHEM-2.3, la versión comercial que usa su clasificación pública de modelos por tasa de alucinación al resumir ([modelo en Hugging Face](https://huggingface.co/vectara/hallucination_evaluation_model), [hallucination-leaderboard](https://github.com/vectara/hallucination-leaderboard)). Si tu corpus está en español, mide antes de fiarte de la versión abierta.

**Entropía semántica** ([Farquhar et al., Nature 2024](https://doi.org/10.1038/s41586-024-07421-0)). Muestrea varias respuestas a la misma pregunta, las agrupa por significado y calcula la entropía sobre los significados en lugar de sobre las palabras. Si el modelo dice lo mismo con frases distintas, la entropía es baja; si cada vez dice una cosa, es alta. Detecta las confabulaciones, respuestas arbitrarias e incorrectas, y funciona con preguntas nuevas sin saber de antemano la respuesta. Su problema es el coste: según los autores de las *Semantic Entropy Probes*, multiplica el cómputo entre 5 y 10 veces. Esas sondas aproximan la misma señal desde los estados ocultos de una sola generación, con un sobrecoste casi nulo, a cambio de necesitar acceso a los pesos del modelo ([Kossen et al., 2024](https://arxiv.org/abs/2406.15927)).

**RAGChecker** ([Ru et al., 2024](https://arxiv.org/abs/2408.08067)), de Amazon, presentado en el Datasets and Benchmarks Track de NeurIPS 2024, descompone la respuesta y la referencia en afirmaciones y comprueba cada una. Su ventaja es el diagnóstico: separa las métricas del recuperador (*claim recall*, *context precision*) de las del generador (uso del contexto, sensibilidad al ruido, alucinación, conocimiento propio y fidelidad), así que te dice en qué parte del sistema está el fallo. En el artículo, sus métricas se correlacionan mejor con los juicios humanos que otras métricas. Tiene licencia Apache-2.0 ([repositorio](https://github.com/amazon-science/RAGChecker)).

Vectara propone además FaithJudge, un modelo juez que se apoya en ejemplos de alucinaciones anotados por personas, y lo usa para comparar la fidelidad de modelos en resumen, preguntas y paso de datos a texto ([Tamber et al., EMNLP 2025](https://arxiv.org/abs/2505.04847)).

## Política según la confianza

Detectar sirve de poco si el sistema no hace nada distinto con cada señal. Esta es la política de la [[rag/index#Responder según la confianza|portada]], con lo que implica cada acción:

| Señal | Acción | Cómo se nota en el producto |
|---|---|---|
| Contexto insuficiente | Recuperar otra vez, pedir aclaración o abstenerse | «No lo encuentro en las fuentes», o una pregunta de vuelta |
| Afirmaciones sin respaldo | Regenerar solo con lo respaldado o quitar esas frases | Una respuesta más corta, con todas sus citas |
| Alta incertidumbre | Avisar o derivar a una persona | Un aviso de confianza baja, o la entrada en una cola de revisión |
| Todo verificado | Responder con citas | La respuesta normal |

El ajuste fino está en los umbrales. Cada umbral reparte las preguntas entre las que respondes y las que no, y eso enfrenta dos medidas: la **cobertura**, qué parte de las preguntas respondes, y la **precisión**, qué parte de lo que respondes es correcto. Subir el umbral gana precisión y pierde cobertura. Dónde parar es una decisión de negocio: en un asistente médico o legal un error cuesta mucho más que una abstención; en un buscador interno informal, al revés.

Para calibrar:

1. Junta un conjunto de preguntas con su respuesta correcta, incluidas preguntas que tu corpus no puede responder ([[rag/evaluacion]]).
2. Pasa cada respuesta por el detector y guarda la puntuación junto a si era correcta o no.
3. Dibuja cobertura y precisión para varios umbrales y elige el punto que aguanta tu coste de error.
4. Vuelve a calibrar cuando cambies de modelo, de detector o de corpus. Un umbral heredado de otro sistema no dice nada del tuyo.

Las puntuaciones de un detector no son probabilidades: un 0,8 de HHEM no significa un 80 % de aciertos en tus datos. Solo la calibración con tus preguntas le da ese sentido.

## Verificar antes de mostrar

La verificación completa, con el detalle de cada paso, está en [[rag/generacion#Verificar antes de mostrar|Generación, citas y abstención]]. En resumen, antes de que el usuario vea la respuesta:

- **Fidelidad**: un modelo NLI ligero o un juez comprueba que cada afirmación sale de los fragmentos.
- **Citas**: que cada id exista y que cada cita literal aparezca en su fuente. Es barato y determinista, y el código está en [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]].
- **Plan B**: si la verificación falla, regenera con lo respaldado, quita las frases sin respaldo o da una respuesta de reserva que diga qué no se pudo confirmar.
- **[[glosario/guardrails|Guardarraíles]]** de contenido, datos personales y políticas de la empresa.

Reparte el coste según el riesgo. La comprobación de citas puede ir en todas las respuestas; el modelo NLI, en las que se apoyan en varios documentos o tocan cifras; el muestreo y el juez caro, en las de alto riesgo y en las evals. En el umbral del reranker, el primer filtro de la cadena, ya se decide si merece la pena llamar al modelo ([[rag/reranking-y-contexto]]).

> [!consejo] Mide el detector antes de confiar en él
> Un detector también se equivoca. Antes de ponerlo en producción, pásalo por un centenar de respuestas que hayas etiquetado a mano y mira cuántas alucinaciones se le escapan y cuántas respuestas buenas marca como malas. Ese es el error que vas a enseñar a tus usuarios.

> [!consejo] Para practicarlo
> Mide un juez de fidelidad contra etiquetas humanas en [[recetas/validar-un-modelo-juez]], y añade la comprobación de citas en código con [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]. Para marcar frase a frase lo que los fragmentos no respaldan, con HHEM en CPU, sigue [[recetas/verificar-fidelidad-con-nli]].

## Ver también

- [[rag/generacion]]
- [[rag/conocimiento]]
- [[rag/evaluacion]]
- [[problemas/el-rag-encuentra-pero-responde-mal]]
- [[disciplinas/verificar-antes-de-dar-por-hecho]]
- [[glosario/fidelidad]]
- [[glosario/modelo-juez]]
