---
titulo: Cómo decidir
descripcion: "La arquitectura correcta es la más simple que supera tu evaluación. Escalera de madurez en diez niveles, árbol de decisión, patrones por caso de uso, antipatrones y lo que recomiendan Anthropic, OpenAI y Google."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 20
glifo: balanza
tags: [rag, decisiones, arquitectura]
relacionados: ["[[modelos/10-prompting-rag-o-fine-tuning]]", "[[plantillas/checklist-de-rag]]", "[[patrones/09-elegir-patron]]", "[[biblioteca/building-effective-agents]]"]
consultas:
  - "por dónde empezar un asistente sobre mis documentos"
  - "cuándo pasar de un pipeline fijo a un agente"
  - "errores de arquitectura al montar recuperación aumentada"
---

La arquitectura correcta es la más simple que supera tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]]. Empieza por el nivel más bajo de la escalera y sube un peldaño solo cuando un fallo medido lo justifique: cada bloque añade coste, latencia y piezas que mantener. Es la misma regla que Anthropic da para los agentes en general, donde la solución más simple puede ser no construir un sistema agéntico ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [[biblioteca/building-effective-agents]]).

## Escalera de madurez

Diez niveles. Cada uno añade un bloque sobre los anteriores, y la columna de la derecha dice qué fallo justifica subir.

| Nivel | Arquitectura | Añádelo cuando |
|---|---|---|
| 0 · Sin RAG | Todo el corpus en el prompt, con [[glosario/prompt-caching\|prompt caching]] | Siempre primero, si el corpus cabe (unos 200.000 tokens) y cambia poco |
| 1 · Denso simple | *Embeddings* y top-k | Para un prototipo |
| 2 · Híbrido | BM25 y denso con RRF, y filtros de metadatos | Fallos con identificadores, nombres o siglas |
| 3 · + Reranker | Reranker y *[[glosario/documento-padre\|small-to-big]]* | Ruido en los primeros resultados o respuestas incompletas |
| 4 · + Contexto | [[glosario/recuperacion-contextual\|Recuperación contextual]] o [[glosario/late-chunking\|late chunking]] | Fragmentos que pierden el sujeto |
| 5 · + Consultas | [[rag/consultas-y-routing\|Transformación de consultas y router]] | Preguntas conversacionales, compuestas o de varias fuentes |
| 6 · + Corrección | [[rag/paradigmas-avanzados\|Bucle correctivo]]: evaluar y reintentar | Fidelidad crítica o recuperaciones fallidas frecuentes |
| 7 · Agente | Agente con varias herramientas de recuperación | Varios saltos, fuentes heterogéneas o preguntas abiertas |
| 8 · GraphRAG | Grafos o árboles de resúmenes ([[glosario/raptor\|RAPTOR]]) | Preguntas globales o relacionales que fallan, y medidas |
| 9 · Multiagente | Orquestador y subagentes de investigación | Tareas amplias y paralelizables donde la calidad justifica unas 15 veces más tokens que un chat |

El nivel 0 sale de Anthropic: si tu base de conocimiento ocupa menos de unos 200.000 tokens, unas 500 páginas, puedes meterla entera en el prompt y el prompt caching abarata las llamadas repetidas ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). El salto del 2 al 4 está medido en la misma fuente: frente a *embeddings* simples, los fallos de recuperación bajan un 35 % con *embeddings* contextuales, un 49 % al sumar BM25 contextual y un 67 % con reranking encima. Los detalles están en [[rag/recuperacion]] y [[rag/reranking-y-contexto]].

El nivel 9 es caro: un sistema [[glosario/sistema-multiagente|multiagente]] de investigación gasta unas 15 veces los tokens de un chat ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Y los niveles altos no se suman a ciegas: un agente (7) puede llevar un recuperador de nivel 3 como herramienta. Del 5 al 7 se habla en [[rag/agentico]].

## Árbol de decisión

Recorre las preguntas en orden. La primera respuesta afirmativa te da el punto de partida; después, mide y ajusta.

1. **¿Cabe el corpus en el contexto (unos 200.000 tokens) y cambia poco?** Contexto largo con prompt caching, sin RAG (nivel 0).
2. **¿Los datos son estructurados (tablas, métricas)?** [[rag/grafos-y-datos|Text-to-SQL]] o una [[glosario/capa-semantica|capa semántica]] como herramienta. Si son mixtos, sigue.
3. **¿Los documentos son muy visuales (escaneos, gráficos, diapositivas)?** *Parsing* con un modelo de visión o recuperación visual tipo [[rag/multimodal|ColPali]].
4. **¿Las preguntas son globales sobre todo el corpus?** [[glosario/graphrag|GraphRAG]] global o LazyGraphRAG, RAPTOR o resúmenes precalculados (nivel 8).
5. **¿Es código o texto con símbolos exactos que cambia a menudo?** Búsqueda agéntica con grep y lectura de ficheros, con búsqueda semántica de apoyo.
6. **¿Son preguntas de varios saltos o combinan varias fuentes?** Un agente con varias herramientas de recuperación (nivel 7).
7. **¿Necesitas latencia baja con mucho volumen?** Pipeline fijo, sin bucles, con caché y modelos pequeños (niveles 2–4).
8. **¿Son preguntas de un solo hecho?** Búsqueda híbrida con reranker y recuperación contextual (niveles 2–4).
9. **¿Hay permisos por usuario?** La respuesta no cambia la arquitectura: los filtros de permisos van siempre en la recuperación, nunca en el prompt ([[rag/seguridad]]).

Las preguntas no se excluyen. Un asistente de soporte puede tener preguntas de un solo hecho (8), permisos (9) y unos pocos PDF escaneados (3): la base es híbrida con reranker, con un parser de visión para esos documentos. El árbol de la [[rag/index|portada]] es el mismo, con las dos últimas preguntas como conclusión.

## Patrones por caso de uso

| Caso | Patrón de partida |
|---|---|
| Chatbot de soporte sobre documentación | Híbrida con reranker, troceado por estructura, condensación de la pregunta, citas, [[glosario/abstencion\|abstención]] y [[glosario/cache-semantica\|caché semántica]] |
| Buscador interno de empresa | Conectores con permisos, híbrida, reranker y filtros por fuente y fecha; o [[glosario/busqueda-federada\|búsqueda federada]] vía [[glosario/mcp\|MCP]] |
| Asistente legal o de cumplimiento | *Parsing* de calidad, troceado por cláusula con la ruta jerárquica, citas literales, verificación de fidelidad y versión vigente por fecha |
| Análisis financiero (informes anuales) | Tablas extraídas a estructura, recuperación contextual, SQL para las cifras y un agente para comparar |
| Agente de código | Búsqueda agéntica (glob, grep, lectura), fichero de instrucciones del proyecto precargado y [[glosario/subagente\|subagentes]] de exploración |
| Investigación profunda | Orquestador, subagentes en paralelo, un agente de citas y presupuesto de tokens |
| Biomedicina o análisis de inteligencia | Grafo de entidades (HippoRAG, GraphRAG) más recuperación híbrida |
| Asistente personal con memoria | RAG sobre memorias (Mem0, Zep, Letta) más RAG documental |

Son puntos de partida: ajústalos con tu evaluación. Un sistema completo del primer caso, con citas verificadas, está en [[sistemas/rag-con-citas]]; uno del sexto, en [[sistemas/investigacion-multiagente]].

## Doce antipatrones

1. **Saltarse la evaluación.** Ajustar parámetros por intuición o con cinco preguntas. Sin un conjunto propio no sabes si un cambio ayuda ([[rag/evaluacion]]).
2. **Solo vectores.** Sin BM25 fallan códigos, nombres y siglas, que los *embeddings* diluyen ([[rag/recuperacion]]).
3. **Más fragmentos «por si acaso».** Sube coste, latencia y ruido, y empeora la respuesta. Las cifras están en [[rag/reranking-y-contexto]].
4. **Permisos en el prompt.** Una instrucción al modelo no es un control de acceso: el filtro va en la consulta al índice.
5. **Confiar en lo recuperado.** Un documento puede traer instrucciones o datos envenenados; trátalo como entrada no confiable ([[glosario/inyeccion-de-prompt]]).
6. **Embeber tablas fila a fila.** Los datos estructurados se consultan con SQL; un fragmento parecido no suma una columna.
7. **Prefijos olvidados**, o modelos distintos al indexar y al consultar. Los vectores dejan de ser comparables sin que nada falle de forma visible.
8. **GraphRAG por moda.** Indexación cara sin preguntas globales o relacionales que la justifiquen.
9. **Agentes para todo.** Latencia y coste variables donde bastaba un pipeline fijo.
10. **Ignorar el [[glosario/parsing|*parsing*]].** Tablas rotas y texto desordenado que ningún reranker arregla.
11. **No versionar el índice.** Sin versión del modelo, del troceado y del corpus, no puedes reproducir un resultado ni comparar dos.
12. **Benchmarks de fabricante como verdad.** Salen de sus datos; compara siempre con los tuyos.

## Qué recomiendan los proveedores

### Anthropic

*Building effective agents* distingue los [[glosario/workflow|workflows]], con rutas de código predefinidas, de los [[glosario/agente|agentes]], donde el modelo dirige su propio proceso. Sus cinco patrones de workflow se aplican directamente a RAG:

| Patrón | Aplicación en RAG |
|---|---|
| [[patrones/03-encadenado\|Encadenamiento]] con controles | Reescribir la consulta, recuperar, responder y verificar las citas |
| [[patrones/04-enrutado\|Enrutado]] | Preguntas fáciles a un modelo pequeño y difíciles a uno grande, o cada pregunta a su fuente |
| [[patrones/05-paralelizacion\|Paralelización]] | Recuperar de varias fuentes a la vez, o varios jueces de fidelidad |
| [[patrones/06-orquestador-trabajadores\|Orquestador y trabajadores]] | Descomponer una pregunta compleja en subbúsquedas |
| [[patrones/07-evaluador-optimizador\|Evaluador y optimizador]] | Un modelo responde y otro critica la fidelidad, en bucle |

Y la plataforma tiene piezas pensadas para recuperar y gestionar contexto:

- **Citas nativas.** Bloques `search_result` y la Citations API; cómo usarlos está en [[rag/generacion]].
- **Edición de contexto y herramienta de memoria.** La edición borra resultados de herramientas antiguos cuando el contexto crece; la memoria guarda ficheros fuera de él. En la evaluación interna de Anthropic, las dos juntas mejoraron un 39 % sobre la línea base y la edición sola un 29 % ([Managing context on the Claude Developer Platform](https://www.anthropic.com/news/context-management), septiembre de 2025).
- **Búsqueda de herramientas.** Las definiciones no entran en el contexto hasta que el modelo las busca. Anthropic llegó a ver definiciones que ocupaban 134.000 tokens antes de optimizar ([Introducing advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use), noviembre de 2025). Es RAG sobre herramientas: [[glosario/carga-diferida-de-herramientas]].
- **[[glosario/llamada-programatica|Llamada programática]] de herramientas.** El modelo orquesta herramientas con código en un sandbox y solo el resultado vuelve al contexto. En BrowseComp y DeepSearchQA, añadirla sobre herramientas de búsqueda básicas mejoró el rendimiento un 11 % de media con un 24 % menos de tokens de entrada ([Programmatic tool calling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)).
- **MCP como código.** Presentar los servidores MCP como una API de código bajó un flujo de 150.000 a 2.000 tokens, un 98,7 % menos ([Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)).
- **[[glosario/skill|Agent Skills]].** Carpetas con instrucciones que el agente carga por [[glosario/divulgacion-progresiva|divulgación progresiva]]: al empezar solo ve el nombre y la descripción de cada una, y el cuerpo cuando la tarea encaja ([Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills), octubre de 2025). Anthropic las publicó como estándar abierto en diciembre de 2025. Es RAG sobre conocimiento procedimental.

### OpenAI

Su guía de precisión rechaza el camino lineal de prompt, luego RAG, luego ajuste fino. Propone dos ejes que se combinan: optimizar el contexto cuando al modelo le falta conocimiento, lo tiene desactualizado o es propietario, y optimizar el modelo cuando falla el formato, el tono o el razonamiento. Según la propia guía, muchos de sus mayores despliegues con clientes usan solo *prompt engineering* y RAG ([Optimizing LLM accuracy](https://developers.openai.com/api/docs/guides/optimizing-llm-accuracy)). El marco sigue valiendo, pero en OpenAI el segundo eje ya no está al alcance de cualquiera: cerró su API de ajuste fino de autoservicio el 15 de diciembre de 2026 ([Deprecations](https://developers.openai.com/api/docs/deprecations)). La misma idea, con una tabla de síntomas, está en [[modelos/10-prompting-rag-o-fine-tuning]].

Su RAG gestionado es *file search* sobre *vector stores*. Según su documentación, consultada en diciembre de 2026, trocea por defecto en fragmentos de 800 tokens con 400 de solapamiento; el tamaño se puede fijar entre 100 y 4.096 tokens, con un solapamiento de hasta la mitad. Admite búsqueda híbrida con pesos ajustables, reescritura de la consulta y un límite de resultados de 1 a 50, y devuelve citas como anotaciones ([Retrieval](https://developers.openai.com/api/docs/guides/retrieval), [File search](https://developers.openai.com/api/docs/guides/tools-file-search)). La antigua Assistants API se cerró el 26 de agosto de 2026; la sustituyen las API Responses y Conversations ([Assistants migration guide](https://developers.openai.com/api/docs/assistants/migration)).

### Google

- **File Search en la Gemini API**, presentado el 6 de noviembre de 2025: RAG gestionado que guarda, trocea, embebe e indexa tus ficheros y devuelve citas ([Introducing the File Search Tool in Gemini API](https://blog.google/technology/developers/file-search-gemini-api/)). Su documentación actual añade metadatos propios para filtrar, el número de página en las citas de PDF y *embeddings* de imagen ([File Search](https://ai.google.dev/gemini-api/docs/file-search)).
- **Contexto suficiente.** Google Research mostró que lo recuperado no basta con que sea relevante: tiene que contener todo lo necesario para responder. Su clasificador automático acertó el 93 % al decidir si un contexto basta ([[rag/conocimiento]]), y la idea pasó al LLM Re-Ranker de Vertex AI RAG Engine ([Sufficient Context](https://arxiv.org/abs/2411.06037), [Deeper insights into RAG](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/)).
- **Límites de los *embeddings*.** Google DeepMind demostró que un solo vector por documento tiene un techo teórico en qué combinaciones de documentos puede devolver ([On the Theoretical Limitations of Embedding-Based Retrieval](https://arxiv.org/abs/2508.21038), ICLR 2026).

## En qué coinciden

Los tres dicen lo mismo con palabras distintas: empieza por lo simple, mide y trata el contexto como un recurso escaso.

| Principio | Anthropic | OpenAI | Google |
|---|---|---|---|
| Simplicidad primero | Workflows antes que agentes | Prompt evaluado como línea base, y la palanca que pida el fallo | RAG gestionado con File Search |
| Evaluación como guía | Evals desde el principio | El ciclo de optimización parte de una evaluación | Clasificador de [[glosario/contexto-suficiente\|contexto suficiente]] |
| Citas nativas | `search_result` y Citations API | Anotaciones de *file search* | Citas de File Search, con página |
| Contexto escaso | Edición de contexto, memoria y búsqueda de herramientas | Límite de resultados en *file search* | Reranker de suficiencia en Vertex |

> [!consejo] Para practicarlo
> Pasa tu sistema por [[plantillas/checklist-de-rag]] para ver en qué nivel estás y qué te falta. Si dudas entre un workflow y un agente, recorre el árbol de [[patrones/09-elegir-patron]].

## Ver también

- [[rag/evaluacion]]: el conjunto con el que se decide cada peldaño.
- [[rag/agentico]]: cuándo pasar del pipeline al bucle.
- [[rag/recuperacion]]: los niveles 2 a 4, por dentro.
- [[rag/index]]: la escalera y el árbol, interactivos.
- [[modelos/10-prompting-rag-o-fine-tuning]]: RAG frente a prompting y ajuste fino.
- [[patrones/01-workflows-vs-agentes]]: la escalera de complejidad general.
