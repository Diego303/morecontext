---
titulo: RAG e ingeniería de recuperación
descripcion: "De los fundamentos al RAG agéntico, pieza a pieza y con fuentes: ingesta, chunking, embeddings, índices, recuperación híbrida, reranking, citas, evaluación, seguridad y cómo decidir."
creado: 2026-12-21
estado: publicado
orden: 18
tags: [rag, contexto, recuperacion]
relacionados: ["[[docs/contexto/03-rag]]", "[[cursos/rag-a-fondo/index]]", "[[roadmap/30-contexto-y-rag/index]]", "[[glosario/rag]]", "[[disciplinas/context-engineering]]"]
---

RAG (*retrieval-augmented generation*) consiste en darle al modelo, en el momento de responder, la información que necesita y que no está en sus pesos, o no está actualizada, o no es fiable. Lewis et al. acuñaron el término en 2020 ([[biblioteca/rag-lewis-2020]]); a finales de 2026 abarca un campo entero: la ingesta de documentos, la recuperación de información clásica, las bases vectoriales, los [[glosario/grafo-de-conocimiento|grafos de conocimiento]], los agentes que deciden qué buscar y la ingeniería de contexto que decide qué entra en la ventana. Esta sección lo recorre de los fundamentos al RAG agéntico, pieza a pieza y con fuentes. Si prefieres aprenderlo con ejercicios, ve al curso [[cursos/rag-a-fondo/index]]; la referencia corta, con código, está en [[docs/contexto/03-rag]].

Mejorar la recuperación mueve mucho la calidad: con embeddings y [[glosario/bm25|BM25]] contextuales más [[glosario/reranking|reranking]], Anthropic redujo un 67 % los fallos de recuperación en sus pruebas ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).

## La arquitectura de referencia

La portada dibuja un RAG completo en dos zonas. Arriba, la **indexación**, una vez y en cada cambio del corpus: [[glosario/parsing|*parsing*]] de los documentos, [[glosario/chunking|chunking]] por secciones con un texto breve antepuesto que sitúa cada trozo ([[glosario/recuperacion-contextual]]), [[glosario/embeddings|embeddings]] y dos índices, uno léxico (BM25) y otro vectorial ([[glosario/hnsw|HNSW]]), con metadatos de fuente, fecha y permisos.

Abajo, la **consulta**, en cada pregunta: se reescribe, se embebe con el mismo modelo que los documentos, se filtra por los permisos de quien pregunta, se busca en los dos índices, se fusionan las listas con [[glosario/rrf|RRF]] y un [[glosario/cross-encoder|cross-encoder]] reordena. Si el mejor candidato supera el umbral, unos pocos fragmentos pasan al contexto, el modelo responde citando y una verificación comprueba cada cita. Si no, el sistema se abstiene y registra la pregunta como hueco del corpus. La traza de la portada es simulada; k = 60 es el valor del artículo original de RRF.

Seis decisiones marcan la calidad:

1. **Parsing.** Pone el techo: ninguno de los 14 métodos evaluados en ParseBench fue fuerte a la vez en tablas, gráficos, fidelidad del contenido, formato y anclaje visual ([ParseBench](https://arxiv.org/abs/2604.08538)).
2. **Chunking con contexto.** Busca con trozos pequeños, entrega trozos grandes y antepón a cada uno el texto que lo sitúa en su documento ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).
3. **Búsqueda híbrida.** BM25 y embeddings fallan en casos distintos; juntos y fusionados con RRF son el punto de partida en producción ([Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)).
4. **Reranker y umbral.** El reranker afina el orden de lo recuperado y su umbral permite decir «no hay información».
5. **Pocos fragmentos, bien ordenados.** Más contexto sube el ruido, el coste y la latencia ([Worse than Zero-shot?](https://arxiv.org/abs/2502.16101)).
6. **Citas verificadas.** Que cada cita exista y respalde su frase antes de enseñar la respuesta.

## La idea en tres frases

- **Para dar conocimiento, recuperar gana al ajuste fino.** Comparado con el [[glosario/fine-tuning|ajuste fino]] no supervisado para añadir conocimiento, el RAG ganó de forma consistente, con hechos vistos en el entrenamiento y con hechos nuevos ([Fine-Tuning or Retrieval?](https://aclanthology.org/2024.emnlp-main.15)). El ajuste fino queda para formato, estilo y comportamiento.
- **Muchos fallos están antes del modelo.** Contenido mal extraído, fragmentos sin contexto, el documento bueno que no llega a los primeros puestos: varios de los siete puntos de fallo de un RAG ocurren antes de generar ([Seven Failure Points When Engineering a RAG System](https://arxiv.org/abs/2401.05856)).
- **Lo más simple que pase tu evaluación.** Si el corpus cabe en unos 200.000 tokens (unas 500 páginas), prueba primero a meterlo entero en el prompt con [[glosario/prompt-caching|prompt caching]] ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). Sube un peldaño solo cuando un fallo medido lo pida ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).

## Ocho capas, de los datos a la calidad

Cada capa responde a una pregunta. Las cinco primeras son el pipeline; las tres últimas deciden cuándo se busca, cómo se gestiona la ventana y cómo se mide ([[rag/anatomia]]).

1. **Conocimiento**: qué fuentes existen. Documentos, bases de datos, APIs, la web y la memoria del propio agente.
2. **Indexación**: cómo se vuelven buscables. *Parsing*, chunking, embeddings, índices léxicos y grafos.
3. **Recuperación**: cómo se encuentra lo relevante. Densa, léxica, híbrida, por grafo, con SQL o con [[glosario/busqueda-agentica|búsqueda agéntica]] ([[rag/recuperacion]]).
4. **Refinado**: cómo se filtra y se ordena. Reranking, compresión y [[glosario/deduplicacion|deduplicación]] ([[rag/reranking-y-contexto]]).
5. **Generación**: cómo se usa. Prompt, [[glosario/grounding|grounding]], citas y [[glosario/abstencion|abstención]] ([[rag/generacion]]).
6. **Control**: quién decide cuándo y qué buscar. Pipeline fijo, router, agente o [[glosario/sistema-multiagente|multiagente]] ([[rag/agentico]]).
7. **Contexto**: cómo se gestiona la ventana a lo largo del tiempo. Memoria, compactación y prompt caching ([[docs/contexto/index]], [[disciplinas/context-engineering]]).
8. **Calidad**: cómo se mide y se opera. Evaluación, observabilidad, seguridad y coste ([[rag/evaluacion]]).

## Mapa de la sección

Cada página responde a qué es, qué dice el estado del arte, con qué cifras y cuándo usarlo; la práctica paso a paso sigue en el curso, el roadmap y las recetas, que cada página enlaza.

- **Fundamentos**: [[rag/que-es]] (memoria paramétrica y no paramétrica, de 2017 a 2026, y cuándo conviene frente al ajuste fino o el contexto largo) y [[rag/anatomia]] (las ocho capas, los dos pipelines y dónde falla en producción).
- **Indexar**: [[rag/ingesta]], [[rag/chunking]], [[rag/embeddings]] e [[rag/indices]].
- **Recuperar y responder**: [[rag/recuperacion]], [[rag/consultas-y-routing]], [[rag/reranking-y-contexto]] y [[rag/generacion]].
- **Más allá del pipeline**: [[rag/paradigmas-avanzados]], [[rag/grafos-y-datos]], [[rag/multimodal]] y [[rag/agentico]].
- **Calidad y operación**: [[rag/evaluacion]], [[rag/confianza]], [[rag/conocimiento]], [[rag/seguridad]], [[rag/produccion]] y [[rag/decidir]].
- **Contexto de uso**: [[rag/fronteras]], [[rag/sectores]], [[rag/espanol-y-local]] y [[rag/producto]].
- **Referencias**: [[rag/fuentes]], con la fecha en que se comprobó cada una.

## Escalera de madurez

Diez niveles. Cada uno añade un bloque sobre los anteriores y solo se sube cuando un fallo medido lo justifica: la arquitectura correcta es la más simple que supera tu conjunto de evaluación ([[rag/decidir]]).

| Nivel | Arquitectura | Añádelo cuando |
|---|---|---|
| 0 · Sin RAG | Todo el corpus en el prompt, con prompt caching | Siempre primero, si el corpus cabe (unos 200.000 tokens) y cambia poco |
| 1 · Denso simple | Embeddings y top-k | Para un prototipo |
| 2 · Híbrido | BM25 y denso con RRF, y filtros de metadatos | Fallos con identificadores, nombres o siglas |
| 3 · + Reranker | Reranker y *[[glosario/documento-padre\|small-to-big]]* | Ruido en los primeros resultados o respuestas incompletas |
| 4 · + Contexto | Recuperación contextual o *late chunking* | Fragmentos que pierden el sujeto |
| 5 · + Consultas | Transformación de consultas y router | Preguntas conversacionales, compuestas o de varias fuentes |
| 6 · + Corrección | Bucle correctivo: evaluar y reintentar | Fidelidad crítica o recuperaciones fallidas frecuentes |
| 7 · Agente | Agente con varias herramientas de recuperación | Varios saltos, fuentes heterogéneas o preguntas abiertas |
| 8 · GraphRAG | Grafos o árboles de resúmenes ([[glosario/raptor\|RAPTOR]]) | Preguntas globales o relacionales que fallan, y medidas |
| 9 · Multiagente | Orquestador y subagentes de investigación | Tareas amplias y paralelizables donde la calidad justifica unas 15 veces más tokens que un chat |

Las cifras de los niveles 0 y 9 salen de [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) y de [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system).

## Recuperar: dos señales y una fusión

Los embeddings entienden paráfrasis; BM25 acierta códigos, siglas y nombres. Fallan en casos distintos, así que se combinan ([[glosario/busqueda-hibrida]]). En las pruebas de Anthropic, frente a embeddings simples, la tasa de fallo de recuperación en el top-20 bajó un 35 % con embeddings contextuales, un 49 % al sumar BM25 contextual y un 67 % al añadir reranking ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).

| Caso | Densa | BM25 |
|---|---|---|
| Paráfrasis («coche» / «automóvil») | acierta | falla |
| Identificadores (TS-999, SKU) | falla | acierta |
| Nombres raros, siglas nuevas | irregular | acierta |
| Consultas conceptuales largas | acierta | irregular |
| Consulta en otro idioma | acierta | falla |
| Fuera del dominio del modelo | falla | acierta |

Son tendencias: compruébalas con tus consultas. RRF suma 1/(k + posición) en cada lista. Solo cuentan las posiciones, no las puntuaciones, así que no hay que calibrar escalas distintas; sus autores vieron que k = 60 estaba cerca del óptimo y que la elección no era crítica ([Reciprocal Rank Fusion](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)). Un documento tercero en BM25 y séptimo en la densa suma 1/63 + 1/67 ≈ 0,0308. Más en [[rag/recuperacion]].

## La cascada: muchos candidatos, pocos fragmentos

El patrón de los buscadores industriales, aplicado a RAG, en cuatro etapas que dejan pasar cada vez menos y con más precisión:

1. **Recall**: BM25 y denso, con filtros. Cientos de fragmentos.
2. **Precisión**: un reranker *cross-encoder*. Decenas.
3. **Contexto**: padres o vecinos, sin duplicados y ordenados. Unos pocos.
4. **Generación**: una respuesta con citas.

Cada etapa se evalúa por separado: ningún reranker recupera lo que la etapa 1 no trajo ([[rag/reranking-y-contexto]]).

## Trocear: la tensión del tamaño

Un trozo pequeño da un vector preciso pero pierde el sujeto: «Electrónica: 15 días» ya no dice de qué. Uno grande conserva el contexto pero promedia temas, ocupa ventana y sube la latencia. En las pruebas de NVIDIA, con 30 peticiones a la vez, el tiempo al primer token pasó de unos 2 s con fragmentos de 256 tokens a unos 7,1 s con fragmentos de 1.024 ([Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html)).

La salida es desacoplar lo que se busca de lo que se entrega: busca con trozos pequeños y entrega su padre, la sección entera. Tres formas de hacerlo:

- **Recuperación contextual**: antepone a cada trozo 50–100 tokens que lo sitúan en su documento ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).
- ***Late chunking***: embebe el documento entero y corta después.
- **Multirrepresentación**: busca por un resumen o por preguntas y entrega el original.

## Cuánto contexto y en qué orden

Más fragmentos no mejoran la respuesta por sí solos. Los modelos usan mejor lo que está al principio y al final de la ventana que lo que queda en medio ([[glosario/lost-in-the-middle]], [Lost in the Middle](https://arxiv.org/abs/2307.03172)), y cada modelo lo sufre en distinto grado: mídelo con el tuyo.

- Al pasar de 1 a 5 documentos recuperados, la proporción de afirmaciones con al menos un documento engañoso entre lo recuperado subió del 21,3 % al 44,8 % ([Worse than Zero-shot?](https://arxiv.org/abs/2502.16101)).
- Con 40 peticiones a la vez y sin reranker, subir el top-k de 4 a 10 llevó el tiempo al primer token de unos 3,6 s a unos 7,9 s ([Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html)).
- Documentos largos arriba, en etiquetas con su fuente, y la pregunta al final: en pruebas de Anthropic, la calidad de la respuesta mejoró hasta un 30 % ([consejos para contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips)).

## Del pipeline al bucle

En el [[glosario/rag-agentico|RAG agéntico]] la recuperación deja de ser un paso fijo y pasa a ser una herramienta: el modelo decide cuándo buscar, dónde, con qué consulta y cuándo parar. Anthropic describe los agentes como modelos que usan herramientas en bucle según lo que les devuelve el entorno ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).

| | Pipeline | Agéntico |
|---|---|---|
| Control | Fijo, del desarrollador | Dinámico, del modelo |
| Recuperaciones | 1 | 0 a N |
| Fuentes | Normalmente un índice | Índices, SQL, APIs, web, ficheros, MCP |
| Verificación | Opcional, externa | Integrada: evalúa y vuelve a buscar |
| Latencia y coste | Bajos y predecibles | Altos y variables |
| Fallo típico | No encuentra y alucina | Bucles, deriva, coste desbocado |

El híbrido habitual es un router que manda lo simple a un pipeline rápido y lo complejo a un agente. Dos lecciones ([[rag/agentico]]):

- El equipo de Claude Code probó bases vectoriales locales para buscar en el código. Ganaron glob y grep, guiados por el modelo: los índices se quedaban viejos y los permisos se complicaban ([Building Claude Code with Boris Cherny](https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny)). En código importan los símbolos exactos, y la estructura de ficheros ya hace de índice.
- El recuperador sigue importando: con un corpus fijo, GPT-5 acertó el 55,9 % de las preguntas con BM25 como recuperador y el 70,1 % con Qwen3-Embedding-8B, y con menos búsquedas ([BrowseComp-Plus](https://arxiv.org/abs/2508.06600)).

## ¿Qué construyo?

Pregunta a pregunta; la primera respuesta afirmativa da el punto de partida ([[rag/decidir]]):

1. ¿Cabe el corpus en el contexto (unos 200.000 tokens) y cambia poco? Contexto largo con prompt caching, sin RAG (nivel 0).
2. ¿Los datos son estructurados (tablas, métricas)? [[glosario/text-to-sql|Text-to-SQL]] o una [[glosario/capa-semantica|capa semántica]] como herramienta.
3. ¿Los documentos son muy visuales (escaneos, gráficos, diapositivas)? *Parsing* con un modelo de visión o recuperación visual tipo [[glosario/colpali|ColPali]].
4. ¿Las preguntas son globales sobre todo el corpus? [[glosario/graphrag|GraphRAG]] global o LazyGraphRAG, RAPTOR o resúmenes precalculados (nivel 8).
5. ¿Es código o texto con símbolos exactos que cambia a menudo? Búsqueda agéntica con grep y lectura de ficheros, con búsqueda semántica de apoyo.
6. ¿Son preguntas de varios saltos o combinan varias fuentes? Un agente con varias herramientas de recuperación (nivel 7).
7. ¿Necesitas latencia baja con mucho volumen? Pipeline fijo, sin bucles, con caché y modelos pequeños (niveles 2–4).

Si todas son no, son preguntas de un solo hecho: búsqueda híbrida con reranker y recuperación contextual (niveles 2–4). Y siempre, sea cual sea la arquitectura, filtros de permisos en la recuperación y validación con tu conjunto de evaluación.

## Lo recuperado es una superficie de ataque

Un documento, una web o un correo recuperados pueden traer instrucciones ([[glosario/inyeccion-de-prompt]]). Si el sistema reúne a la vez datos privados, contenido no confiable y comunicación hacia fuera, la [[glosario/trifecta-letal|trifecta letal]], una instrucción escondida puede leer datos privados y enviarlos fuera ([The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)). La [[glosario/regla-de-dos|regla de dos]] de Meta admite como mucho dos de las tres propiedades, cuenta cambiar estado igual que comunicar hacia fuera y advierte de que no basta por sí sola ([Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/)).

Checklist de seguridad para RAG:

- Permisos aplicados en la recuperación, con tests automáticos por rol.
- Índices o particiones separados por sensibilidad y por cliente.
- Control de quién escribe en el corpus y registro de procedencia.
- Contenido recuperado marcado como no confiable y clasificador de inyección.
- Agente que lee contenido externo sin herramientas de escritura, o con confirmación humana.
- Sin renderizar enlaces ni imágenes externas generados por el modelo.
- Embeddings tratados como datos sensibles: se pueden invertir ([LLM08:2025 Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/), [Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816)).
- Límites de coste y de pasos por sesión.
- Red teaming periódico con documentos envenenados.

Cada amenaza, los patrones de diseño y el checklist comentado están en [[rag/seguridad]].

## Responder según la confianza

El RAG reduce las [[glosario/alucinacion|alucinaciones]], pero no las elimina. Con contexto insuficiente los modelos siguen respondiendo, y con RAG se abstienen menos que sin él. La política depende de lo que cueste un error en tu caso:

| Señal | Acción |
|---|---|
| Contexto insuficiente | Recuperar otra vez, pedir aclaración o abstenerse |
| Afirmaciones sin respaldo | Regenerar solo con lo respaldado o quitar esas frases |
| Alta incertidumbre | Avisar o derivar a una persona |
| Todo verificado | Responder con citas |

Google Research midió tres cosas sobre la suficiencia del contexto: los modelos punteros acertaron entre el 35 % y el 62 % de las preguntas aun con contexto insuficiente; su clasificador automático acertó el 93 % al decidir si un contexto basta para responder, y el 55,4 % de las instancias de MuSiQue tienen contexto insuficiente de partida ([Sufficient Context](https://arxiv.org/abs/2411.06037), [Deeper insights into RAG](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/)). Cómo detectar cada señal y calibrar los umbrales: [[rag/confianza]]; el [[glosario/contexto-suficiente|contexto suficiente]] y los conflictos entre fuentes: [[rag/conocimiento]].

## Doce antipatrones

1. **Saltarse la evaluación**: ajustar por intuición o con cinco preguntas.
2. **Solo vectores**: sin BM25 fallan códigos, nombres y siglas.
3. **Más fragmentos «por si acaso»**: sube coste, latencia y ruido, y empeora la respuesta.
4. **Permisos en el prompt**: no son un control de acceso.
5. **Confiar en lo recuperado**: inyecciones y corpus envenenado.
6. **Embeber tablas fila a fila**: los datos estructurados se consultan.
7. **Prefijos olvidados**, o modelos distintos al indexar y al consultar.
8. **GraphRAG por moda**: indexación cara sin preguntas que lo justifiquen.
9. **Agentes para todo**: coste variable donde bastaba un pipeline.
10. **Ignorar el *parsing***: tablas rotas que ningún reranker arregla.
11. **No versionar el índice**: imposible reproducir o comparar.
12. **Benchmarks de fabricante**: compara siempre con tus datos.

## Cifras con fuente

Las cifras de fabricantes salen de sus propios conjuntos de datos. Ninguna técnica gana siempre: decide con tu conjunto de evaluación.

- **67 %** menos fallos de recuperación (top-20) con embeddings y BM25 contextuales más reranking ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)).
- **17–33 %** de alucinaciones en herramientas jurídicas comerciales con RAG cuyos proveedores decían evitarlas ([Hallucination-Free?](https://arxiv.org/abs/2405.20362)).
- **59,0 → 18,3** de nDCG@10 del modelo líder de [[glosario/mteb|MTEB]] al pasar a BRIGHT, donde encontrar el documento exige razonar ([BRIGHT](https://arxiv.org/abs/2407.12883)).
- **≈ 15×** más tokens que un chat en un sistema multiagente de investigación ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).
- **13,6 → 43,1 %** de acierto al elegir herramienta recuperando solo las descripciones relevantes ([RAG-MCP](https://arxiv.org/abs/2505.03275)).
- **> 60 %** de las veces GPT-4o adoptó un dato erróneo recuperado aunque sabía la respuesta correcta ([ClashEval](https://arxiv.org/abs/2404.10198)).
- **150.000 → 2.000** tokens en un flujo al presentar los servidores MCP como una API de código ([Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)).
- **81 %** de respuestas erróneas o rechazadas de GPT-4-Turbo con recuperación, en una muestra de 150 preguntas ([FinanceBench](https://arxiv.org/abs/2311.11944)).

## Para leer primero

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401): Lewis et al., 2020, donde nace el término ([[biblioteca/rag-lewis-2020]]).
- [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval): Anthropic, 2024, el escalón 35/49/67 ([[biblioteca/contextual-retrieval]]).
- [Retrieval-Augmented Generation for Large Language Models: A Survey](https://arxiv.org/abs/2312.10997): Gao et al., 2023, naive, advanced y modular ([[biblioteca/survey-rag-gao]]).
- [Seven Failure Points When Engineering a RAG System](https://arxiv.org/abs/2401.05856): Barnett et al., 2024, los fallos reales ([[biblioteca/seven-failure-points]]).
- [Sufficient Context](https://arxiv.org/abs/2411.06037): Google Research, ICLR 2025; lo recuperado tiene que bastar para responder ([[biblioteca/contexto-suficiente]]).
- [On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038): Google DeepMind, ICLR 2026, el techo de un solo vector ([[biblioteca/limites-de-los-embeddings]]).

Todas las referencias de la sección, con la fecha en que se comprobaron, están en [[rag/fuentes]].
