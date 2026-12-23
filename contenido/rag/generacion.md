---
titulo: Generación, citas y abstención
descripcion: "Cómo usar bien lo recuperado. Anatomía de un prompt RAG robusto, cuatro formas de citar, abstenerse y resolver conflictos, técnicas de prompting, ajuste del generador y verificación posterior."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 10
glifo: respuesta
tags: [rag, citas, generacion]
relacionados: ["[[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]", "[[sistemas/rag-con-citas]]", "[[problemas/el-rag-encuentra-pero-responde-mal]]", "[[glosario/fidelidad]]"]
consultas:
  - "obligar al modelo a citar el documento de cada frase"
  - "que el asistente diga no lo sé cuando no hay datos"
  - "plantilla de prompt para responder con documentos"
---

Una buena recuperación se puede arruinar en el último paso. Con los fragmentos correctos delante, el modelo todavía puede completar con lo que sabe, citar un documento que no dice eso o inventar cuando falta información. Lo evitan tres cosas, de menos a más coste: un prompt con reglas de [[glosario/grounding|grounding]] y una política de [[glosario/abstencion|abstención]], citas que tu código pueda comprobar y una verificación antes de enseñar la respuesta. Ajustar el modelo rara vez hace falta con modelos frontera: empieza por el prompt y mide.

Esta página da los criterios. El código del verificador de citas está en la lección [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]], y el diagnóstico de un sistema que encuentra lo correcto pero responde mal, en [[problemas/el-rag-encuentra-pero-responde-mal]].

## Anatomía de un prompt robusto

Un prompt RAG que aguanta en producción tiene seis piezas, y cada una evita un fallo distinto:

1. **Rol y tarea**, en el [[glosario/prompt-de-sistema|prompt de sistema]]: para quién respondes y sobre qué.
2. **Reglas de grounding**: responder solo con los documentos y separar lo que dicen de lo que el modelo deduce. Sin esta regla, el modelo rellena los huecos con lo que aprendió en el entrenamiento.
3. **Documentos delimitados**, cada uno en su etiqueta con id, título, fecha y fuente. El id permite citar; la fecha y la fuente permiten resolver conflictos.
4. **La pregunta al final**, después de los documentos. Con entradas de más de 20.000 tokens, ese orden mejoró la calidad de la respuesta hasta un 30 % en las pruebas de Anthropic, sobre todo con varios documentos ([consejos para contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips)).
5. **Formato de salida**: estructura, idioma, longitud y cómo se escribe una cita.
6. **Política de abstención**: qué hacer si los documentos no bastan o se contradicen.

```text title="prompt-rag.txt"
# system
Eres el asistente de soporte de Acme. Respondes en español, en 150 palabras como máximo.
Usa solo la información de <documentos>. Si deduces algo que no dicen, márcalo como deducción.
Cita cada afirmación con el id de su documento entre corchetes: [doc-2].
Si los documentos no bastan, responde lo que puedas y di qué falta. No completes con lo que sabes.
Si dos documentos se contradicen, da las dos versiones con su fecha y su fuente.

# user
<documentos>
<documento id="doc-1" titulo="Política de devoluciones" fecha="2026-09-01" fuente="intranet/devoluciones">
…
</documento>
<documento id="doc-2" titulo="Condiciones de la tienda web" fecha="2026-11-15" fuente="web/condiciones">
…
</documento>
</documentos>

¿Cuántos días tengo para devolver un portátil comprado en la web?
```

Anthropic recomienda etiquetas XML para separar los documentos, con la fuente y el contenido en etiquetas propias. Con otros modelos sirve cualquier delimitador constante, siempre que compruebes que el modelo respeta los ids. Cuántos fragmentos entran y en qué orden se decide antes, en [[rag/reranking-y-contexto]]. El prompt completo, con las citas por id y la política de abstención, está listo para copiar en [[plantillas/prompt-rag-con-citas]].

## Cuatro formas de citar

Una cita sirve a dos públicos: al usuario, que puede abrir la fuente, y a tu código, que puede comprobarla. Las cuatro formas habituales se distinguen por cuánto te dejan comprobar:

| Enfoque | Cómo | Fiabilidad |
|---|---|---|
| Ids en el prompt | El modelo escribe `[doc-3]` tras cada afirmación | Buena; hay que validar que el id existe |
| Cita literal | El modelo copia la frase exacta de la fuente | Comprobable en código con una búsqueda de subcadena |
| Citas nativas de la API | Citations API y bloques `search_result` de Anthropic; anotaciones de cita en *file search* de OpenAI y en el *grounding* de Gemini | La API apunta a lo que le pasaste; Anthropic devuelve además el texto citado |
| Atribución posterior | Un segundo paso alinea cada frase con el fragmento que la respalda, con un modelo NLI o un [[glosario/modelo-juez\|modelo juez]] | La más robusta y la más cara |

**Extraer y luego responder.** Pide primero las citas relevantes dentro de unas etiquetas (`<quotes>`) y después la respuesta, basada solo en ellas. Anthropic lo recomienda para documentos largos porque ayuda al modelo a centrarse en lo relevante e ignorar el resto ([consejos para contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips)). Cuesta más tokens de salida, y a cambio las citas llegan en un formato que tu código puede comprobar.

Las citas nativas de Claude tienen dos entradas. Con bloques `document` y `"citations": {"enabled": true}`, la API trocea el texto plano y los PDF en frases y devuelve cada cita con su `cited_text` y su posición; si quieres decidir tú la granularidad, pasa cada fragmento como bloque de un documento de contenido propio ([Citations](https://platform.claude.com/docs/en/build-with-claude/citations)). Con bloques `search_result`, que llevan fuente, título y contenido, tu herramienta de búsqueda devuelve resultados que Claude cita igual que los de su búsqueda web, sin instrucciones especiales ([Search results](https://platform.claude.com/docs/en/build-with-claude/search-results)). Es la vía natural cuando la búsqueda es una herramienta del agente ([[rag/agentico]]).

Según la documentación, el `cited_text` no cuenta como tokens de salida y la cita siempre apunta a un documento que pasaste. Que apunte bien no garantiza que el fragmento respalde la frase: eso se mide aparte, con la [[glosario/fidelidad|fidelidad]].

> [!aviso] Citas nativas o JSON, no las dos
> Activar las citas en un `document` o un `search_result` y pedir a la vez una [[glosario/salida-estructurada|salida estructurada]] con `output_config.format` devuelve un error 400. Y si el prompt pide solo JSON, la respuesta puede traer pocas citas o ninguna. Si necesitas JSON, mete un campo de cita literal en el esquema y verifícalo en tu código.

## Abstención y conflictos

Un RAG que siempre responde acaba inventando. Hay cuatro situaciones que el prompt y el código deben prever:

- **Información insuficiente.** Pide que responda la parte respaldada y diga qué falta. «No encuentro el plazo para productos reacondicionados» vale más que una respuesta completa e inventada.
- **Fuentes en conflicto.** Que exponga las dos versiones con su fecha y su fuente, o que resuelva con una regla que fijas tú: la más reciente, la oficial, la de mayor rango. La regla solo funciona si esos metadatos llegan al prompt.
- **Conflicto entre contexto y memoria.** El modelo puede preferir lo que aprendió a un contexto que lo contradice, o creerse un contexto erróneo. En ClashEval, GPT-4o adoptó el dato erróneo del contexto, por encima de lo que sabía bien, el 60,8 % de las veces; cuanto más inverosímil era el error, menos lo adoptaba ([ClashEval](https://arxiv.org/abs/2404.10198)). Di en el prompt qué manda.
- **Umbral de recuperación.** Si ningún fragmento supera la puntuación mínima del *reranker*, no llames al modelo con un contexto vacío: devuelve «sin información» desde tu código. El umbral se calibra con tu conjunto de evaluación ([[rag/evaluacion]]).

Abstenerse es una decisión de producto: en un asistente legal o médico conviene abstenerse con facilidad, y en un buscador interno informal basta con avisar de la confianza baja. El contexto, además, empuja a responder. En el estudio de Google sobre [[glosario/contexto-suficiente|contexto suficiente]], Claude 3.5 Sonnet se abstenía en el 84,1 % de las preguntas sin RAG y en el 52 % con RAG; decidir cuándo responder con una señal de suficiencia del contexto y la confianza del modelo subió entre un 2 % y un 10 % la proporción de aciertos entre las respuestas dadas, con Gemini, GPT y Gemma ([Sufficient Context](https://arxiv.org/abs/2411.06037)).

## Técnicas de prompting

Cuatro técnicas que ayudan cuando el prompt básico se queda corto:

- **Chain-of-Note** ([Yu et al., EMNLP 2024](https://arxiv.org/abs/2311.09210)): el modelo escribe una nota de lectura por documento, sobre si es relevante y qué aporta, antes de responder. Los autores lo entrenaron en un modelo de 7.000 millones de parámetros; con un modelo frontera puedes pedirlo en el prompt.
- **Razonamiento previo** ([[glosario/cadena-de-pensamiento|cadena de pensamiento]] o [[glosario/razonamiento-extendido|razonamiento extendido]]) para preguntas que cruzan varios documentos: comparar fechas, sumar cifras, detectar contradicciones.
- **Salida estructurada** cuando la respuesta alimenta otro sistema. Recuerda que no se combina con las citas nativas.
- **[[glosario/few-shot|Few-shot]]** con ejemplos de buena cita y de abstención correcta. Un ejemplo de «no lo sé» bien dado enseña más que una línea de instrucciones.

## Ajustar el generador

Si el prompt no basta, puedes entrenar el modelo para usar mejor lo recuperado. Estos son los métodos de referencia:

| Método | Idea | Referencia |
|---|---|---|
| RAFT | [[glosario/fine-tuning\|Fine-tuning]] con el documento útil mezclado con distractores: el modelo aprende a ignorar el ruido y a citar el pasaje literal | [Zhang et al., 2024](https://arxiv.org/abs/2403.10131) |
| RA-DIT | Ajuste dual: el modelo aprende a usar el contexto y el recuperador, a devolver lo que el modelo prefiere | [Lin et al., ICLR 2024](https://arxiv.org/abs/2310.01352) |
| [[glosario/self-rag\|Self-RAG]] | Entrena tokens de reflexión: cuándo recuperar, si el pasaje es relevante, si la respuesta está respaldada y si es útil | [Asai et al., 2023](https://arxiv.org/abs/2310.11511) |
| InstructRetro, Atlas | Preentrenamiento o ajuste conjunto del recuperador y el lector | [Wang et al., ICML 2024](https://arxiv.org/abs/2310.07713); [Izacard et al., 2022](https://arxiv.org/abs/2208.03299) |
| Ajuste para abstenerse | Ejemplos en los que la respuesta correcta es «no lo sé» | Varios |

Con modelos frontera, un prompt bien diseñado suele bastar. El ajuste compensa en modelos pequeños que alojas tú o cuando necesitas un formato de salida muy concreto, y obliga a mantener un conjunto de entrenamiento y a reentrenar cuando cambia el modelo base. La comparación entre prompting, RAG y *fine-tuning* está en [[modelos/10-prompting-rag-o-fine-tuning]].

## Verificar antes de mostrar

La última defensa es comprobar la respuesta antes de que la vea el usuario:

- **Fidelidad**: un juez LLM o un modelo NLI ligero comprueba que cada afirmación sale de los fragmentos. Hay modelos pequeños hechos para eso, como MiniCheck, que en su artículo alcanza la precisión de GPT-4 con un coste 400 veces menor ([Tang et al., EMNLP 2024](https://arxiv.org/abs/2404.10774)), o el HHEM de Vectara ([modelo en Hugging Face](https://huggingface.co/vectara/hallucination_evaluation_model)).
- **Citas**: que cada id exista y que cada cita literal aparezca en su fuente. Es una comprobación barata y determinista; el código está en [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]].
- **Plan B**: si la verificación falla, regenera con solo lo respaldado, quita las frases sin respaldo o da una respuesta de reserva que diga qué no se pudo confirmar.
- **[[glosario/guardrails|Guardarraíles]]** de contenido, datos personales y políticas de la empresa, después de la fidelidad.

La comprobación de subcadena no se equivoca en lo que mide, pero no detecta una cita real que no respalda la afirmación; para eso hace falta el juez o el NLI. Reserva el paso caro para respuestas de alto riesgo y para las evals. Los detectores que hay para cada paso y cómo fijar sus umbrales están en [[rag/confianza]].

> [!consejo] Para practicarlo
> Monta el flujo completo de fragmentos numerados, citas literales y verificador en [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]. Después míralo dentro de un sistema con búsqueda híbrida, reranking y abstención en [[sistemas/rag-con-citas]].

## Ver también

- [[rag/reranking-y-contexto]]
- [[rag/evaluacion]]
- [[rag/agentico]]
- [[rag/confianza]]
- [[plantillas/prompt-rag-con-citas]]
- [[problemas/el-rag-encuentra-pero-responde-mal]]
- [[sistemas/rag-con-citas]]
- [[modelos/07-documentos-largos]]
- [[glosario/fidelidad]]
