---
titulo: Gestión del conocimiento
descripcion: "Lo que no arregla un embedding mejor: si el contexto basta para responder, si la información está vigente, qué hacer cuando fuentes y modelo se contradicen y cómo gobernar el corpus."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 17
glifo: reloj
tags: [rag, conocimiento, gobierno]
relacionados: ["[[cursos/rag-a-fondo/08-mantener-el-indice]]", "[[recetas/reindexado-incremental]]", "[[glosario/metadatos]]"]
consultas:
  - "el asistente responde con datos de una versión antigua"
  - "contexto relevante pero que no basta para responder"
  - "quién mantiene el contenido que usa el buscador"
---

Un RAG es tan bueno como el conocimiento que sirve. Cuando la recuperación ya funciona, los fallos que quedan suelen venir del corpus, y ningún modelo de embeddings los arregla. Son tres: un contexto que parece relevante pero no basta para responder, una información que ya no está vigente y una contradicción entre lo que dicen las fuentes y lo que el modelo cree saber. Esta página explica cada uno y cierra con lo que los previene: gobernar el corpus como un producto con dueño.

## Contexto suficiente

Google Research propuso separar la relevancia de la suficiencia. Un contexto es **suficiente** si contiene toda la información necesaria para dar una respuesta definitiva. Es insuficiente si falta algo, si la pregunta pide un conocimiento especializado que no está en el texto, o si la información es incompleta, no concluyente o contradictoria ([Joren et al., Sufficient Context](https://arxiv.org/abs/2411.06037), ICLR 2025). Un fragmento puede hablar justo del tema de la pregunta y no traer el dato que pide.

Lo que midieron:

- **Los modelos responden aunque no tengan con qué.** Con contexto insuficiente, los modelos punteros acertaron entre el 35 % y el 62 % de las preguntas, tirando de lo que aprendieron en el entrenamiento. El resto de las veces se equivocaron más de lo que se abstuvieron.
- **El contexto empuja a responder.** Con RAG los modelos se abstienen menos que sin él; las cifras de Claude 3.5 Sonnet están en [[rag/generacion#Abstención y conflictos|Abstención y conflictos]].
- **Muchos benchmarks vienen rotos de partida.** En MuSiQue, el 55,4 % de las instancias tienen contexto insuficiente: una parte de las preguntas no se puede responder con el contexto disponible.
- **La suficiencia se puede juzgar con un modelo.** Su clasificador automático acertó el 93 % al decidir si un contexto basta. Usar esa señal para decidir cuándo responder, la generación selectiva, subió entre un 2 % y un 10 % la proporción de aciertos entre las respuestas dadas, con Gemini, GPT y Gemma.

La aplicación es un paso más en la cadena: un [[glosario/modelo-juez|modelo juez]] barato que, antes de generar, clasifica si el contexto recuperado basta. Si no basta, el sistema vuelve a buscar con otra consulta, pregunta al usuario o se abstiene. En un agente que busca por su cuenta es el criterio de parada natural: busca hasta que el contexto es suficiente o hasta agotar el presupuesto ([[rag/agentico]]). Google lo llevó a su producto como un reordenador con un LLM en Vertex AI RAG Engine ([Deeper insights into RAG](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/)).

> [!nota] Antes de culpar al modelo
> Cuando una respuesta falla, mira primero si el contexto era suficiente. Si no lo era, el problema está en la recuperación o en el corpus, y cambiar de modelo no lo arregla. Clasificar así los fallos de tu evaluación te dice dónde invertir ([[rag/evaluacion]]).

## Memoria del modelo frente a evidencia

El modelo llega a cada pregunta con lo que aprendió en el entrenamiento, y a veces eso choca con lo que recuperas. ClashEval, de Stanford, lo midió con más de 1.200 preguntas de seis dominios, como dosis de fármacos, récords olímpicos y lugares. A los documentos les metieron errores, de sutiles a burdos, y vieron qué hacían los modelos ([ClashEval](https://arxiv.org/abs/2404.10198)):

- GPT-4o adoptó el dato erróneo del contexto, por encima de lo que sabía bien, el 60,8 % de las veces.
- Cuanto menos verosímil era el error, menos lo adoptaban.
- Cuanto menos seguro estaba el modelo de su respuesta inicial, medido con las probabilidades de sus tokens, más se dejaba llevar por el contexto.
- También pasa al revés: un modelo que se equivoca puede insistir en su error con la evidencia correcta delante.

El conflicto tiene dos lados, y las mitigaciones cubren los dos:

1. **Fija en el prompt qué manda**: la fuente oficial, la más reciente o la de mayor rango, y pide que señale las discrepancias en lugar de resolverlas en silencio. La regla solo funciona si la fecha y la fuente llegan al prompt ([[rag/generacion]]).
2. **Haz de la autoridad un metadato.** Marca en la ingesta qué fuentes son oficiales y úsalo como señal en el reranking.
3. **Detecta contradicciones entre fragmentos antes de generar**, con un modelo NLI o un juez, y trata el caso como una señal más de la política de confianza ([[rag/confianza]]).

La investigación sigue abierta. Astute RAG combina el conocimiento interno del modelo con el recuperado, teniendo en cuenta de dónde sale cada dato, y elige la respuesta según su fiabilidad ([Wang et al., ACL 2025](https://arxiv.org/abs/2410.07176)). ConflictBank ofrece un banco de pruebas para medir conflictos por desinformación, por cambios en el tiempo y por diferencias de significado ([Su et al., 2024](https://arxiv.org/abs/2408.12076)).

## Tiempo y frescura

La similitud semántica no sabe qué día es. «¿Quién dirige el departamento?» recupera igual la nota de 2019 que la de 2026, y si la antigua está mejor escrita puede quedar primera. HoH, presentado en ACL 2025 como el primer benchmark centrado en información desactualizada en RAG, con 96.124 pares de pregunta y respuesta, encontró dos efectos: la información obsoleta distrae al modelo de la correcta y baja la precisión, y puede llevarle a respuestas dañinas aunque la información vigente también esté en el contexto ([HoH](https://arxiv.org/abs/2503.04800)).

Seis técnicas, de la más básica a la más elaborada:

1. **Metadatos temporales obligatorios** en cada documento: fecha de publicación, vigencia (desde y hasta) y versión. Sin ellos no hay nada que filtrar ni que ordenar ([[glosario/metadatos|metadatos]]).
2. **Separar la restricción temporal de la consulta.** «A 6 de mayo de 2021» o «el año pasado» son un filtro, y conviene sacarlos del texto que se busca. MRAG divide la pregunta en contenido principal y restricción temporal, y ordena la evidencia combinando relevancia semántica y temporal ([Zhang et al., 2024](https://arxiv.org/abs/2412.15540)). La extracción de filtros a partir de la consulta está en [[rag/consultas-y-routing]].
3. **Combinar relevancia y recencia en el ranking** en lugar de usar la fecha como filtro rígido, que deja fuera documentos antiguos que siguen vigentes. Re3 lo hace y además suprime las versiones obsoletas de un mismo hecho ([Re3, ACL 2026](https://aclanthology.org/2026.acl-long.1180/)).
4. **Retirar o marcar las versiones anteriores**: borrado lógico o una etiqueta de obsoleto, para que no compitan con la vigente.
5. **Dar la fecha actual al modelo** en el prompt de sistema. Sin ella no puede saber qué es «reciente».
6. **Evaluar con preguntas cuya respuesta cambia con el tiempo.** FreshQA ([Vu et al., 2023](https://arxiv.org/abs/2310.03214)) y TempRAGEval, publicado con MRAG, sirven de referencia; para tu caso, guarda en tu conjunto de evaluación preguntas cuya respuesta haya cambiado en tu corpus.

Las técnicas 1 y 4 dependen del pipeline de ingesta: si al actualizar un documento no se borra o se marca la versión anterior en el índice, las dos conviven. El reindexado que detecta cambios y retira lo viejo está en [[recetas/reindexado-incremental]], y la parte operativa, en [[cursos/rag-a-fondo/08-mantener-el-indice]].

## Gobierno del corpus

Los tres problemas anteriores se previenen fuera del buscador, con reglas sobre quién publica qué y cómo se retira. Seis prácticas:

- **Un propietario por fuente** y un ciclo de revisión. Quien publica el contenido responde de que sea exacto y de que siga vigente.
- **Una fuente de verdad por tema.** Deduplica versiones y borradores antes de indexar; dos políticas de devoluciones en el índice son un conflicto asegurado.
- **Clasificación de sensibilidad** y permisos heredados del sistema de origen, que se aplican al recuperar. El detalle está en [[rag/seguridad]].
- **Linaje**: de cada fragmento a su documento, su versión y su fecha de ingesta. Sin linaje no puedes explicar de dónde salió una respuesta ni borrar lo que hay que borrar.
- **Detección de huecos.** Registra las preguntas que acaban en «no lo encuentro» y pásalas como lista de pendientes a los equipos dueños del contenido. Es la señal más directa de lo que falta en el corpus.
- **Retirada.** Un proceso para quitar un documento de los índices, de las cachés y de las memorias del sistema, con constancia de que se hizo.

> [!consejo] Empieza por los huecos
> Si solo puedes montar una de estas prácticas, que sea el registro de preguntas sin respuesta. Cuesta poco, te dice qué contenido falta y convence a los equipos dueños con ejemplos reales de sus usuarios.

La mayoría de estas prácticas se apoyan en la ingesta: ahí se leen los metadatos, se [[glosario/deduplicacion|deduplica]] y se guarda el linaje ([[rag/ingesta]]).

> [!consejo] Para practicarlo
> Monta el reindexado que detecta cambios y retira las versiones viejas con [[recetas/reindexado-incremental]], y la operación completa del índice en [[cursos/rag-a-fondo/08-mantener-el-indice]].

## Ver también

- [[rag/confianza]]
- [[rag/ingesta]]
- [[rag/generacion]]
- [[rag/evaluacion]]
- [[cursos/rag-a-fondo/08-mantener-el-indice]]
- [[recetas/reindexado-incremental]]
- [[problemas/el-rag-responde-con-informacion-obsoleta]]
- [[glosario/metadatos]]
