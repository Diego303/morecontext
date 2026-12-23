---
titulo: RAG en producción
descripcion: "Un RAG en producción es un sistema de datos con un modelo al final. Arquitectura en tres planos, latencia por etapa, coste, privacidad, observabilidad, operación del índice y cómo elegir frameworks."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 19
glifo: monitor
tags: [rag, produccion]
relacionados: ["[[cursos/rag-a-fondo/08-mantener-el-indice]]", "[[docs/produccion/03-latencia]]", "[[docs/produccion/02-costes-y-limites]]", "[[docs/produccion/01-observabilidad]]", "[[docs/frameworks/01-elegir-framework]]"]
consultas:
  - "de dónde sale la latencia de un asistente con documentos"
  - "qué registrar en cada petición del buscador"
  - "cambiar de modelo de vectores sin parar el servicio"
---

Un RAG en producción es un sistema de datos con un modelo al final. El prototipo responde bien a diez preguntas; en producción mandan otros problemas: la frescura de los datos, los permisos, la latencia, el coste, la observabilidad y la seguridad frente a contenido hostil. Casi ninguno se resuelve con el prompt.

La arquitectura de referencia, con sus tres planos de ingesta, consulta y observación, está en [[rag/anatomia]]. Esta página recorre qué vigilar en cada uno y cómo operarlo. La seguridad tiene su propia página, [[rag/seguridad]].

## Tres planos

Cada plano tiene su ritmo y falla a su manera, así que cada uno necesita sus propias señales.

| Plano | Ritmo | Cómo falla | Qué vigilar |
|---|---|---|---|
| Ingesta | Asíncrono, por eventos o por lotes | Documentos que no entran, [[glosario/parsing\|*parsing*]] roto, permisos desfasados; el sistema sigue respondiendo con datos viejos | Retraso entre un cambio en el origen y su indexado, documentos fallidos por conector, versión del índice |
| Consulta | Síncrono, en cada pregunta | Lentitud, errores, respuestas sin evidencia; el usuario lo nota al momento | Latencia p50 y p95 por etapa, tasa de [[glosario/abstencion\|abstención]], errores del proveedor |
| Observación | Continuo | Si falla, no sabes cuál de los otros dos está fallando | Trazas completas, evaluación sobre una muestra, alertas |

Versiona los índices igual que versionas el código: cada respuesta debe poder decir con qué versión del índice, del modelo de embeddings y del prompt se generó.

## Latencia por etapa

Una consulta pasa por varias etapas en serie, y cada una suma. El peso de cada etapa depende de tu hardware, tu proveedor y tus tamaños: mídelo con trazas por etapa antes de optimizar ([[docs/produccion/03-latencia]]).

| Etapa | Qué la hace crecer | Palancas |
|---|---|---|
| Embedding de la consulta | Modelo grande, servicio remoto | Modelo pequeño, caché, servirlo cerca |
| Búsqueda híbrida | Índice en disco, filtros poco selectivos | Índice en memoria, filtros que el índice aplica por dentro ([[rag/indices]]) |
| *Reranking* | Número de candidatos y tamaño del modelo | Reranker pequeño, menos candidatos, GPU ([[rag/reranking-y-contexto]]) |
| Reescritura de la consulta | Una llamada extra a un LLM | Modelo pequeño; reescribir solo si el *router* lo pide ([[rag/consultas-y-routing]]) |
| Generación, hasta el primer token | Tokens de entrada | Menos contexto, [[glosario/prompt-caching\|prompt caching]], [[glosario/streaming\|streaming]] |
| Bucle agéntico | Número de pasos | Herramientas en paralelo, límite de pasos ([[rag/agentico]]) |

El tamaño del contexto pesa más de lo que parece. En las pruebas de NVIDIA, con 30 peticiones a la vez, el tiempo al primer token pasó de unos 2 s con fragmentos de 256 tokens a unos 7,1 s con fragmentos de 1.024 ([Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html)).

Tres técnicas más:

- **[[glosario/cache-semantica|Caché semántica]] de respuestas.** Preguntas casi idénticas reutilizan la respuesta. La clave lleva el cliente y los permisos de quien pregunta, y la entrada caduca cuando cambian los documentos que la sostienen.
- **Recuperadores en paralelo.** La búsqueda léxica y la vectorial no dependen una de otra: lánzalas a la vez y fusiona al final.
- **Latencia percibida.** Con *streaming* el usuario lee desde el primer token ([[recetas/streaming-de-respuestas]]).

## Coste

El coste se reparte entre lo que pagas una vez por documento y lo que pagas en cada pregunta.

- **Indexación.** Embeddings, una vez por fragmento y por modelo: cambiar de modelo obliga a reembeber todo. Enriquecimiento con LLM: el contexto de la [[glosario/recuperacion-contextual|recuperación contextual]], los resúmenes y, lo más caro, la extracción de grafos ([[rag/grafos-y-datos]]). Almacenamiento: RAM, disco o almacenamiento de objetos, cada uno con su precio y su latencia.
- **Consulta.** Dominan los tokens de entrada del modelo: k fragmentos por su tamaño. Después vienen el reranking y las llamadas extra de reescritura o de agente.

El coste aproximado de una consulta:

```text
C_consulta ≈ C_emb(q) + C_búsqueda + C_rerank(N)
           + p_in · (T_sys + k · T_chunk + T_q)
           + p_out · T_resp
```

`k` es el número de fragmentos; `T_sys`, `T_chunk`, `T_q` y `T_resp` son los tokens del prompt de sistema, de cada fragmento, de la pregunta y de la respuesta; `p_in` y `p_out`, los precios por token de entrada y de salida, con descuento si hay prompt caching. En un agente, multiplica por el número de pasos: un sistema [[glosario/sistema-multiagente|multiagente]] de investigación gasta unas 15 veces los tokens de un chat ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Aparte quedan los costes fijos: ingesta, enriquecimiento, almacenamiento y evaluación.

Las palancas:

1. Menos fragmentos y mejores: subir la precisión del reranker y bajar `k` recorta la parte que domina.
2. Prompt caching para el prompt de sistema y las instrucciones fijas ([[recetas/recortar-costes-con-prompt-caching]]).
3. Modelos pequeños en los pasos auxiliares: reescritura, clasificación, verificación de citas.
4. *Routing* por complejidad: la pregunta fácil no pasa por el agente.
5. [[glosario/matryoshka|Matryoshka]] y cuantización para el almacenamiento de los vectores ([[rag/embeddings]]).
6. [[glosario/presupuesto-de-tarea|Presupuestos por tarea]] en los agentes, con un tope de pasos y de tokens.

Para decidir qué precisión basta, ponle precio a un fallo y valor a un acierto antes de empezar. Un asistente de soporte y uno jurídico no necesitan la misma precisión. Cómo leer el `usage` de cada llamada está en [[docs/produccion/02-costes-y-limites]].

## Privacidad y cumplimiento

- **Datos personales.** Detéctalos y enmascáralos en la ingesta si la tarea no los necesita, y apunta qué datos personales tienes indexados y dónde. Las herramientas abiertas para hacerlo están en [[docs/modelos-abiertos/09-guardrails-y-sandbox]].
- **RGPD.** Base legal, minimización, residencia de los datos y contratos de encargo con los proveedores de embeddings y de modelo. El derecho de supresión llega a todas partes: índices, cachés, memorias, trazas y copias de seguridad.
- **AI Act.** Obligaciones de transparencia sobre el uso de IA y requisitos adicionales si el caso de uso es de alto riesgo. El calendario y qué pide en cada fecha están en [[rag/producto]].
- **Auditoría.** Guarda qué documentos, y en qué versión, se usaron para cada respuesta. Sin eso no puedes explicar una respuesta ni demostrar que un documento borrado ya no se usa.

> [!aviso] Esto no es consejo jurídico
> Esta lista sirve para preparar la conversación con tu responsable de protección de datos o con tu asesoría. Las obligaciones concretas dependen del caso de uso, del sector y del país.

## Observabilidad

Una traza por petición, con todo lo necesario para reproducirla:

- la pregunta original y la reescrita, y la ruta que eligió el *router*;
- los candidatos de cada etapa con sus puntuaciones: léxica, vectorial, fusión, reranker;
- los fragmentos finales, con su documento y su versión;
- el prompt completo, la respuesta y sus citas;
- latencia por etapa, tokens y coste;
- la valoración del usuario, si la hay.

Con eso, una respuesta mala se diagnostica capa a capa: si el documento bueno no estaba entre los candidatos, el problema es de recuperación; si estaba y el reranker lo bajó, es del reranker; si llegó al contexto y el modelo lo ignoró, es de generación ([[recetas/depurar-un-rag]]).

Usa las [[glosario/convenciones-genai-otel|convenciones semánticas GenAI de OpenTelemetry]] para que cualquier backend compatible entienda tus trazas ([[docs/produccion/04-opentelemetry-genai]]). Tienen una consecuencia directa en un RAG: prompts y respuestas no se capturan por defecto porque pueden llevar datos personales, y si los activas, tus trazas guardan preguntas y fragmentos de documentos. Decide la retención y quién las ve con el mismo cuidado que el índice. Herramientas habituales: [[herramientas/langfuse|Langfuse]], LangSmith, [[herramientas/arize-phoenix|Arize Phoenix]], Braintrust y Datadog LLM Observability. Las señales de evaluación en línea que salen de estas trazas están en [[rag/evaluacion]].

## Operar el índice

- **Reindexado incremental.** Detecta qué ha cambiado con un *hash* del contenido, reindexa solo eso y gestiona los borrados, que son lo que más se olvida: un documento borrado en el origen sigue respondiendo desde el índice ([[recetas/reindexado-incremental]]).
- **Cambiar de modelo de embeddings.** Los vectores de dos modelos no se mezclan. Construye el índice nuevo en paralelo, compáralo con tu conjunto de evaluación y cambia de golpe, con un alias que apunta a uno u otro (despliegue *blue-green*). El procedimiento, con código, está en [[cursos/rag-a-fondo/08-mantener-el-indice]].
- **Obsoletos y duplicados.** Varias versiones del mismo documento compiten en la búsqueda y el modelo acaba citando la vieja. Marca la vigencia en los metadatos y filtra por ella.
- **Salud del índice.** Vigila el tamaño y el recall del índice aproximado frente a una búsqueda exacta sobre una muestra de consultas. Tras muchas altas y bajas, ese recall puede bajar sin que nada falle de forma visible ([[rag/indices]]).

> [!consejo] Para practicarlo
> Instrumenta un bucle con OpenTelemetry y mira su salida real en [[docs/produccion/04-opentelemetry-genai]], y envía las trazas a un panel con [[recetas/trazas-con-langfuse]].

## Frameworks por función

Para un RAG sencillo suele bastar el SDK del proveedor del modelo, el cliente de tu base vectorial y unos cientos de líneas propias. Los frameworks rinden más en flujos agénticos con estado. Los nombres cambian cada pocos meses; las funciones, menos.

| Función | Opciones representativas |
|---|---|
| Orquestación de RAG y agentes | [[herramientas/langchain\|LangChain]] y [[herramientas/langgraph\|LangGraph]], [[herramientas/llamaindex\|LlamaIndex]], [[herramientas/haystack\|Haystack]], [[herramientas/dspy\|DSPy]], [[herramientas/pydantic-ai\|Pydantic AI]], [[herramientas/microsoft-agent-framework\|Microsoft Agent Framework]] |
| SDK de agentes de los proveedores | [[herramientas/claude-agent-sdk\|Claude Agent SDK]], [[herramientas/openai-agents-sdk\|OpenAI Agents SDK]], [[herramientas/google-adk\|Google ADK]], [[herramientas/strands-agents\|Strands Agents]] |
| RAG gestionado | *File search* de OpenAI, Vertex AI RAG Engine, Azure AI Search, Amazon Bedrock Knowledge Bases |
| Plataformas RAG abiertas | RAGFlow, Dify, Onyx |
| *Parsing* | [[herramientas/docling\|Docling]], [[herramientas/mineru\|MinerU]], [[herramientas/marker\|Marker]], [[herramientas/unstructured\|Unstructured]], [[herramientas/llamaparse\|LlamaParse]] ([[rag/ingesta]]) |
| Bases vectoriales | [[herramientas/pgvector\|pgvector]], [[herramientas/qdrant\|Qdrant]], [[herramientas/chroma\|Chroma]], [[herramientas/lancedb\|LanceDB]] ([[rag/indices]]) |
| Evaluación y observabilidad | [[herramientas/ragas\|Ragas]], [[herramientas/deepeval\|DeepEval]], [[herramientas/promptfoo\|promptfoo]], [[herramientas/langfuse\|Langfuse]], [[herramientas/arize-phoenix\|Arize Phoenix]] |

Cómo elegir:

- **Prototipo rápido**: LlamaIndex o LangChain con sus integraciones, o el RAG gestionado de la nube que ya usas.
- **Agente con estado y control fino**: LangGraph, Claude Agent SDK, OpenAI Agents SDK o Pydantic AI.
- **Búsqueda empresarial**: Haystack, o el motor de búsqueda que ya tengas si admite búsqueda híbrida.
- **Optimizar prompts con datos**: DSPy.

Sea cual sea la elección, guarda como activos propios tus prompts, tu esquema de datos y tu conjunto de evaluación, en formatos que puedas llevarte a otro framework. Cómo reducir el acoplamiento está en [[docs/frameworks/01-elegir-framework]].

## Ver también

- [[rag/anatomia]]: los tres planos y los siete puntos de fallo.
- [[rag/seguridad]]: permisos, inyección y el checklist de seguridad.
- [[cursos/rag-a-fondo/08-mantener-el-indice]]: cachés, reindexado y cambio de modelo, con código.
- [[docs/produccion/01-observabilidad]]: qué registrar en cada llamada.
- [[docs/produccion/03-latencia]]: medir antes de optimizar.
- [[docs/frameworks/01-elegir-framework]]: ocho criterios para elegir framework.
