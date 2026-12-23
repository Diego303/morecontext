---
titulo: Evaluar un RAG
descripcion: "Sin un conjunto de evaluación propio cada cambio es una apuesta. Métricas de recuperación y de respuesta, el modelo como juez calibrado, cómo construir el conjunto, análisis de errores, benchmarks y evaluación online."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 15
glifo: podio
tags: [rag, evals]
relacionados: ["[[cursos/rag-a-fondo/10-evaluar-un-rag]]", "[[docs/evals/02-modelo-como-juez]]", "[[herramientas/ragas]]", "[[glosario/recall-at-k]]", "[[glosario/ndcg]]"]
consultas:
  - "medir si la búsqueda trae los documentos correctos"
  - "métricas de fidelidad y relevancia de la respuesta"
  - "cuántas preguntas necesita un conjunto de prueba"
---

Sin un [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] propio, cualquier cambio en un RAG es una apuesta: subes el top-k, cambias de reranker o reescribes el prompt y no sabes si has mejorado. Evalúa por componentes, la recuperación y la generación por separado, y también de extremo a extremo; offline antes de desplegar y online con el tráfico real. Empieza por la recuperación: si el fragmento bueno no llega, ninguna métrica de respuesta te dirá nada útil.

## Métricas de recuperación

Miden si los fragmentos relevantes llegan a los primeros puestos. No llaman al modelo generador, así que son baratas y rápidas, pero necesitan juicios de relevancia: para cada pregunta, qué fragmentos o documentos la responden.

| Métrica | Qué mide | Cuándo usarla |
|---|---|---|
| [[glosario/recall-at-k\|Recall@k]] | Fracción de los relevantes que aparece en el top-k | La más importante en RAG: lo que no se recupera no existe |
| [[glosario/precision-at-k\|Precision@k]] | Fracción del top-k que es relevante | Mide el ruido que llega al modelo |
| Hit rate@k | Si hay al menos un relevante en el top-k | Preguntas con una sola respuesta |
| [[glosario/mrr\|MRR]] | Media de 1 / posición del primer relevante | Cuando importa que el primero sea bueno |
| [[glosario/ndcg\|nDCG@k]] | Ganancia acumulada, descontada por posición y normalizada | Relevancia con grados; el estándar en recuperación de información |
| MAP | Precisión media en todas las posiciones relevantes | Varios relevantes por pregunta |
| Recall e IoU por token | Solapamiento entre los tokens recuperados y los relevantes | Comparar estrategias de troceado |

nDCG es la que más cuesta explicar. Cada resultado aporta su grado de relevancia (por ejemplo, 2 si responde, 1 si solo ayuda, 0 si no sirve) dividido por el logaritmo de su posición, así que lo relevante cuenta menos cuanto más abajo sale. Esa suma se divide por la del orden ideal, y el resultado va de 0 a 1:

```text
DCG@k  = suma, para cada posición i de 1 a k, de  rel_i / log2(i + 1)
nDCG@k = DCG@k / DCG@k del orden ideal
```

Hay una variante que usa 2^rel_i − 1 en lugar de rel_i para premiar más los muy relevantes; elige una y no la cambies entre comparaciones. La última fila de la tabla viene de Chroma, que propuso medir el troceado con recall, precisión e IoU a nivel de token, porque las métricas por documento no ven si un fragmento trae la respuesta entera o la mitad ([Evaluating Chunking Strategies for Retrieval](https://www.trychroma.com/research/evaluating-chunking), julio de 2024). Lo que midió y cómo elegir el troceado: [[rag/chunking]].

Los juicios pueden ser por documento o por fragmento. Por documento es más barato de etiquetar y basta para empezar: «la respuesta está en la política de reembolsos». Por fragmento es más fino y hace falta para comparar troceados, pero exige identificadores estables, que no cambien al reindexar.

Mide cada etapa de la [[rag/recuperacion|cascada]] por separado: el recall@k de los candidatos antes del reranker y el nDCG o el MRR después. Si el recall de la primera etapa es bajo, el reranker no tiene qué ordenar.

## Métricas de respuesta

Con lo que llegó al contexto, ¿la respuesta es correcta, se apoya en los fragmentos y cita bien? Unas métricas necesitan una respuesta de referencia y otras no, y eso decide cuánto cuesta montar el conjunto.

| Métrica | Pregunta que responde | Necesita referencia |
|---|---|---|
| [[glosario/fidelidad\|Fidelidad]] | ¿Cada afirmación está respaldada por el contexto? Afirmaciones respaldadas entre afirmaciones totales | No |
| Relevancia de la respuesta | ¿Responde a lo que se preguntó? | No |
| Relevancia o precisión del contexto | ¿Lo recuperado es pertinente y está bien ordenado? | Depende de la variante |
| Recall del contexto | ¿El contexto contiene lo necesario para la respuesta de referencia? | Sí |
| Corrección | ¿Coincide con la respuesta de referencia? | Sí |
| Calidad de las citas | ¿Cada cita existe y respalda su frase? | No |
| Abstención correcta | ¿Dice «no lo sé» cuando no hay información? | Sí, preguntas sin respuesta |
| Sensibilidad al ruido | ¿Se deja engañar por fragmentos irrelevantes o erróneos? | Sí |

[[herramientas/trulens|TruLens]] resume lo esencial sin referencia en su «tríada RAG»: relevancia del contexto, *groundedness* y relevancia de la respuesta ([The RAG Triad](https://www.trulens.org/getting_started/core_concepts/rag_triad/)). [[herramientas/ragas|Ragas]] (Es et al., 2023) propuso métricas que no dependen de anotaciones humanas y se calculan con un modelo como juez ([Ragas](https://arxiv.org/abs/2309.15217)); su catálogo actual incluye precisión y recall del contexto, sensibilidad al ruido, relevancia de la respuesta y fidelidad. [[herramientas/ares|ARES]] entrena jueces ligeros con datos sintéticos para las mismas tres dimensiones y corrige sus errores con unos cientos de anotaciones humanas ([ARES](https://arxiv.org/abs/2311.09476), NAACL 2024).

Las citas y la [[glosario/abstencion|abstención]] se comprueban mejor con código que con un juez: si la cita apunta a un fragmento que no se recuperó, es un fallo sin discusión. Cómo hacerlo está en [[rag/generacion]].

## El modelo como juez

Un [[glosario/modelo-juez|modelo juez]] escala sin anotadores para cada caso, pero tiene sesgos conocidos. Zheng et al. describen tres: la posición (en comparaciones por pares prefiere una de las dos según el orden), la verbosidad (prefiere respuestas largas) y la autopromoción (prefiere su propio estilo). Aun así, GPT-4 como juez coincidió con las preferencias humanas en más del 80 % de los casos, el mismo nivel que dos personas entre sí ([Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685), [[biblioteca/llm-as-a-judge]]).

Para que un juez sirva:

- **Criterios binarios o rúbricas concretas.** Mejor «¿cita la cláusula correcta? sí o no» que «puntúa de 1 a 10».
- **Razonamiento antes del veredicto**, para que el juez justifique y puedas auditarlo.
- **Orden intercambiado** en comparaciones por pares, para neutralizar el sesgo de posición.
- **Calibrado contra etiquetas humanas** antes de fiarte: etiqueta a mano una muestra y mide el acuerdo, por ejemplo con kappa. Si el juez no coincide contigo, sus números no valen.

Un juez también es inestable entre ejecuciones: la misma respuesta puede recibir notas distintas. Antes de concluir que una variante gana, repite la evaluación y mira si la diferencia supera esa variación. La teoría completa está en [[docs/evals/02-modelo-como-juez]].

## Construir el conjunto

1. **Preguntas reales** de usuarios: registros, tickets, búsquedas internas. Son la fuente más valiosa.
2. **Preguntas sintéticas** que un modelo genera a partir de fragmentos, con la respuesta y el fragmento de origen como verdad. Diversifica los tipos: de un hecho, de varios saltos, comparativas, sin respuesta, con filtros y ambiguas.
3. **Revisión humana** de una muestra por alguien del dominio. Quita las preguntas triviales y las que copian el vocabulario del fragmento, porque salen demasiado fáciles.
4. **Tamaño.** Anthropic recomienda empezar con 20 a 50 tareas sencillas sacadas de fallos reales: al principio cada cambio tiene un efecto grande y se ve con pocas muestras ([Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)). Después crece por tipos de pregunta, para ver en cuál mejora o empeora cada cambio.
5. **Versionado.** El conjunto evoluciona con el producto, y cada fallo de producción entra como caso de regresión.

Incluye a propósito preguntas cuya respuesta no está en tu corpus: son las que miden si el sistema se abstiene en lugar de inventar. Un formato en YAML para empezar, con los campos de cada pregunta y las métricas que salen de ellos, está en [[plantillas/conjunto-de-evaluacion-rag]].

## Errores antes que métricas

El método más productivo es manual: revisa trazas completas (la pregunta, las consultas generadas, los fragmentos recuperados y la respuesta), etiqueta el modo de fallo de cada una y cuenta. Las etiquetas típicas son «no recuperó», «recuperó pero no lo usó», «se inventó algo» y «formato». Las métricas automáticas se diseñan después, para los fallos que de verdad aparecen. Anthropic lo resume en una frase: lee las trazas, porque sin leerlas no sabes si tus graders funcionan ([Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).

Cada modo de fallo apunta a una métrica y a una pieza distinta:

| Modo de fallo | Qué ves en la traza | Métrica que lo vigila | Dónde se arregla |
|---|---|---|---|
| No recuperó | El fragmento bueno no está entre los candidatos | Recall@k | Troceado, *embeddings*, híbrida |
| Recuperó pero quedó abajo | Está, pero fuera de lo que llega al modelo | nDCG, MRR | Reranker, top-k |
| Recuperó pero no lo usó | Está en el contexto y la respuesta lo ignora | Fidelidad, corrección | Orden del contexto, prompt |
| Se inventó algo | Afirmaciones sin respaldo en el contexto | Fidelidad, calidad de las citas | Prompt, verificación, abstención |
| No se abstuvo | Responde a una pregunta sin respuesta en el corpus | Abstención correcta | Umbral del reranker, prompt |

Este [[glosario/analisis-de-errores|análisis de errores]] también te dice qué arreglar primero. Si la mayoría de fallos son de recuperación, tocar el prompt no sirve; si el fragmento estaba y la respuesta no lo usa, el problema está en la generación. La receta [[recetas/depurar-un-rag]] sigue ese orden paso a paso.

## Benchmarks públicos

Sirven para preseleccionar componentes: qué modelo de *embeddings* o qué reranker merece una prueba con tus datos. La decisión final se toma con tu conjunto.

| Benchmark | Qué evalúa |
|---|---|
| [BEIR](https://arxiv.org/abs/2104.08663), [MTEB](https://arxiv.org/abs/2210.07316) | Recuperación sin entrenamiento previo en dominios variados |
| MS MARCO, Natural Questions, TriviaQA | Preguntas y respuestas y recuperación de pasajes |
| HotpotQA, 2WikiMultiHopQA, MuSiQue, [MultiHop-RAG](https://arxiv.org/abs/2401.15391) | Preguntas de varios saltos |
| [FRAMES](https://arxiv.org/abs/2409.12941), [CRAG](https://arxiv.org/abs/2406.04744), [RGB](https://arxiv.org/abs/2309.01431) | RAG de extremo a extremo y robustez al ruido |
| [BrowseComp](https://arxiv.org/abs/2504.12516), [GAIA](https://arxiv.org/abs/2311.12983) | Agentes que buscan en la web |
| ViDoRe | Recuperación visual de documentos |
| [ParseBench](https://arxiv.org/abs/2604.08538) | *Parsing* de documentos |

Un ejemplo de lo que enseñan: en CRAG, con 4.409 pares de pregunta y respuesta, los modelos más avanzados acertaron como mucho el 34 %, añadir RAG de la forma más directa lo subió solo al 44 %, y las soluciones industriales punteras respondieron sin alucinar el 63 % de las preguntas ([CRAG](https://arxiv.org/abs/2406.04744), NeurIPS 2024). La lista de benchmarks generales de agentes, y cuáles están saturados, está en [[docs/evals/03-benchmarks-publicos]].

## Herramientas

- **Librerías de evaluación**: [[herramientas/ragas|Ragas]], [[herramientas/deepeval|DeepEval]], TruLens, ARES y [[herramientas/promptfoo|promptfoo]].
- **Plataformas de trazas y evaluación**: [[herramientas/langfuse|Langfuse]] y [[herramientas/arize-phoenix|Arize Phoenix]], abiertas, y otras comerciales.
- **Recuperación de información clásica**: [[herramientas/ranx|ranx]], ir_measures o pytrec_eval, para recall, MRR y nDCG sin modelo juez.

Elige una que encaje con tu pila y dedica el esfuerzo al conjunto y a los criterios: es lo que decide si la evaluación vale. Antes de adoptar las métricas de una librería, lee cómo las calcula: dos herramientas pueden llamar «fidelidad» a cosas distintas, y sus cifras no se comparan entre sí. Lo que sí debe ser fijo es el procedimiento: el mismo conjunto, el mismo juez y las mismas métricas para cada variante, y los resultados guardados junto a la versión del índice y del prompt. Así una regresión se detecta en la integración continua y no en producción ([[recetas/evals-de-regresion-en-ci]]).

## Evaluación online

Offline mides lo que crees que preguntan; en producción ves lo que preguntan de verdad. Qué guardar en cada traza para poder evaluarla está en [[rag/produccion]].

- **Señales explícitas**: pulgar arriba o abajo, correcciones y derivaciones a una persona.
- **Señales implícitas**: reformulaciones inmediatas, clics en las citas y abandonos.
- **Juez sobre una muestra** del tráfico real, para fidelidad y relevancia.
- **Pruebas A/B** o intercalado al cambiar el recuperador, el reranker o el prompt.
- **Deriva**: tipos de pregunta nuevos, caída de las puntuaciones del reranker o más respuestas «no lo sé». Cada una indica que el corpus o los usuarios han cambiado.

Las trazas para todo esto salen de la [[glosario/observabilidad|observabilidad]] del sistema; lo que conviene registrar en cada petición está en [[docs/produccion/01-observabilidad]].

> [!consejo] Para practicarlo
> Monta un banco con métricas de recuperación y de respuesta en [[cursos/rag-a-fondo/10-evaluar-un-rag]]. Escribe un juez con rúbrica en [[recetas/modelo-juez-con-rubrica]] y comprueba si puedes fiarte de él con [[recetas/validar-un-modelo-juez]].

## Ver también

- [[rag/recuperacion]]: la cascada, cuyas etapas se miden por separado.
- [[rag/generacion]]: citas y abstención, que se comprueban con código.
- [[rag/confianza]]: detectar alucinaciones en producción y calibrar los umbrales con este conjunto.
- [[rag/decidir]]: subir de nivel solo cuando la evaluación lo pida.
- [[disciplinas/evals]]: la disciplina de evaluar, más allá de RAG.
- [[cursos/evals-para-agentes/02-datasets-de-evaluacion]]: cómo reunir y mantener los casos.
- [[biblioteca/demystifying-evals]]: la guía de Anthropic, resumida.
