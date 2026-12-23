---
titulo: Anatomía de un sistema RAG
descripcion: "Las ocho capas de un sistema RAG, los dos pipelines de indexación y consulta, el prompt mínimo de referencia y los siete puntos donde falla en producción, con la parte que lo resuelve."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 2
glifo: capas
tags: [rag, arquitectura]
relacionados: ["[[cursos/rag-a-fondo/01-anatomia-de-un-rag]]", "[[recetas/rag-minimo-viable]]", "[[recetas/depurar-un-rag]]", "[[patrones/02-llamada-aumentada]]"]
consultas:
  - "partes de un sistema de recuperación aumentada"
  - "dónde suele fallar una búsqueda sobre documentos"
  - "pipeline de indexación y pipeline de consulta"
---

Un sistema [[glosario/rag|RAG]] son dos pipelines que comparten un índice: el de **indexación**, que corre una vez y cada vez que cambian las fuentes, y el de **consulta**, que corre en cada pregunta. Por encima, ocho capas reparten las decisiones, desde qué fuentes existen hasta cómo se mide el resultado. Cuando un RAG responde mal, mira primero qué recuperó: tres de los siete puntos de fallo que documentaron Barnett et al. se originan antes de que el modelo lea nada.

## Ocho capas, ocho preguntas

Cada capa responde a una pregunta. Si sabes en qué capa está un problema, sabes qué pieza tocar y qué página leer.

| Capa | Pregunta | Qué incluye | Dónde se explica |
|---|---|---|---|
| Conocimiento | Qué fuentes existen | Documentos, bases de datos, APIs, la web, la memoria del propio agente | [[rag/ingesta\|Ingesta y parsing]] y [[rag/grafos-y-datos\|Grafos y datos]] |
| Indexación | Cómo se vuelven buscables | *Parsing*, troceado, *embeddings*, índices léxicos, grafos | [[rag/chunking\|Chunking]], [[rag/embeddings\|Embeddings]] e [[rag/indices\|Índices]] |
| Recuperación | Cómo se encuentra lo relevante | Búsqueda densa, léxica, híbrida, por grafo, SQL, [[glosario/busqueda-agentica\|búsqueda agéntica]] | [[rag/recuperacion\|Recuperación]] |
| Refinado | Cómo se filtra y se ordena | *Reranking*, compresión, [[glosario/deduplicacion\|deduplicación]] | [[rag/reranking-y-contexto\|Reranking y contexto]] |
| Generación | Cómo se usa | Prompt, *grounding*, citas, [[glosario/abstencion\|abstención]] | [[rag/generacion\|Generación]] |
| Control | Quién decide cuándo y qué buscar | Pipeline fijo, *router*, agente, [[glosario/sistema-multiagente\|multiagente]] | [[rag/consultas-y-routing\|Consultas y routing]] y [[rag/agentico\|RAG agéntico]] |
| Contexto | Cómo se gestiona la ventana a lo largo del tiempo | Memoria, compactación, caché | [[docs/contexto/index\|Contexto]] y [[disciplinas/context-engineering\|Context engineering]] |
| Calidad | Cómo se mide y se opera | Evaluación, observabilidad, seguridad, coste | [[rag/evaluacion\|Evaluación]], [[rag/seguridad\|Seguridad]] y [[rag/produccion\|Producción]] |

Las tres primeras capas deciden qué puede llegar al modelo; las dos siguientes, qué llega y cómo se usa. Control, Contexto y Calidad atraviesan todo el sistema: deciden quién lo dirige, cómo se administra la ventana y cómo sabes si funciona.

## Indexación: una vez y en cada cambio

El pipeline de indexación corre fuera de línea. Convierte tus fuentes en algo que se puede buscar en milisegundos:

1. **Cargar** las fuentes: PDF, HTML, Markdown, documentos de Office, bases de datos.
2. **Extraer** texto limpio. Es el [[glosario/parsing|*parsing*]], y aquí se pierden tablas, cabeceras y el orden de lectura si la herramienta no es buena con tu formato.
3. **Trocear** el texto en fragmentos o [[glosario/chunking|*chunks*]]. El tamaño y el solapamiento dependen de tus documentos y se ajustan con tu propio conjunto de evaluación.
4. **Embeber** cada fragmento: un modelo de [[glosario/embeddings|*embeddings*]] lo convierte en un vector que representa su significado.
5. **Almacenar** el vector junto al texto y sus [[glosario/metadatos|metadatos]] (fuente, página, fecha, permisos) en una [[glosario/vector-store|base vectorial]].

Cada paso tiene su página: [[rag/ingesta]] para cargar y extraer, [[rag/chunking]] para trocear, [[rag/embeddings]] para embeber e [[rag/indices]] para almacenar y buscar.

«Una vez» es la teoría. En la práctica, las fuentes cambian: se publican versiones nuevas, se borran documentos, cambian los permisos. Un índice que no sigue esos cambios responde con datos viejos o enseña lo que no debe. [[cursos/rag-a-fondo/08-mantener-el-indice]] y [[recetas/reindexado-incremental]] cuentan cómo actualizarlo sin reconstruirlo entero ni duplicar fragmentos.

Los metadatos de este paso son los que luego hacen posibles las citas («manual.pdf, página 12»), los filtros por fecha o por producto y el control de acceso por usuario, que se explica en [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]. Lo que no guardas al indexar no lo puedes filtrar al consultar.

## Consulta: en cada pregunta

El pipeline de consulta corre en línea, con el usuario esperando:

1. **Embeber** la pregunta con el mismo modelo que usaste para los documentos.
2. **Buscar** los *k* vecinos más cercanos en el índice, con búsqueda aproximada ([[glosario/ann|ANN]]) y una medida como la [[glosario/similitud-coseno|similitud coseno]].
3. **Construir el prompt**: instrucciones, fragmentos recuperados y pregunta.
4. **Generar** la respuesta con el modelo, idealmente citando los fragmentos que usa.

Esto es el RAG más simple, el que [Gao et al.](https://arxiv.org/abs/2312.10997) llaman *naive*. Las mejoras de un RAG avanzado se enchufan entre estos pasos: reescribir la pregunta antes de buscar, combinar la búsqueda vectorial con [[glosario/bm25|BM25]] en una [[glosario/busqueda-hibrida|búsqueda híbrida]], reordenar los candidatos con un [[glosario/reranking|*reranker*]] antes de construir el prompt. Las desarrollan [[rag/recuperacion]] y [[rag/reranking-y-contexto]].

> [!aviso] El mismo modelo en los dos pipelines
> Los vectores de dos modelos de embeddings distintos no se pueden comparar entre sí. Si cambias de modelo, o de versión del mismo modelo, tienes que volver a embeber todo el corpus. Algunos modelos esperan además un prefijo distinto para la pregunta y para el documento: usa el que indique su ficha.

## El prompt mínimo

Este es el prompt de referencia de un RAG. Cabe en una pantalla y ya tiene las tres instrucciones que importan:

```markdown
Responde a la pregunta usando SOLO la información de los documentos.
Si la respuesta no está en ellos, di "No lo encuentro en las fuentes".
Cita cada afirmación con [id del documento].

<documentos>
<doc id="1" fuente="manual.pdf" pagina="12">...</doc>
<doc id="2" fuente="faq.md">...</doc>
</documentos>

Pregunta: {pregunta}
```

La primera instrucción acota el conocimiento al contexto y es la base del [[glosario/grounding]]. La segunda le da al modelo una salida digna cuando la respuesta no está: sin ella, tiende a rellenar el hueco con lo que trae de sus pesos. La tercera hace la respuesta comprobable, porque cada afirmación apunta a un documento que puedes enseñar al usuario con su fuente y su página.

El orden también cuenta. La documentación de Claude recomienda, con entradas de más de 20.000 tokens, poner los documentos arriba y la pregunta al final; en sus pruebas, eso mejora la calidad de la respuesta hasta un 30 % ([consejos de contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips)). Cómo endurecer este prompt para producción, con citas verificables y abstención, está en [[rag/generacion]].

## Un RAG en diez líneas

Los dos pipelines, en pseudocódigo. `load_docs`, `split`, `embed`, `index` y `llm` son funciones tuyas o de la biblioteca que elijas, y los números son valores de ejemplo, no recomendaciones:

```python nocheck
# Indexación
chunks = split(load_docs("docs/"), size=512, overlap=64)
vecs = embed([c.text for c in chunks])          # modelo de embeddings
index.upsert([c.id for c in chunks], vecs, payload=[c.meta for c in chunks])

# Consulta
q = embed([pregunta])[0]
hits = index.search(q, k=5)                      # ANN + coseno
context = "\n".join(f'<doc id="{h.id}">{h.text}</doc>' for h in hits)
respuesta = llm(PROMPT.format(documentos=context, pregunta=pregunta))
```

Todo lo que viene después en esta sección es una forma de mejorar alguna de esas líneas. La versión que funciona de punta a punta, con citas comprobadas en código, está en [[recetas/rag-minimo-viable]].

## Siete puntos de fallo

Barnett et al. partieron de tres casos reales, en investigación, educación y biomedicina, y catalogaron siete puntos donde fallan ([Seven Failure Points When Engineering a Retrieval Augmented Generation System](https://arxiv.org/abs/2401.05856), 2024). La tabla los ordena por la etapa en la que ocurren y apunta a la página que trata el arreglo.

| Punto de fallo | Etapa | Síntoma | Dónde se resuelve |
|---|---|---|---|
| Contenido ausente | Conocimiento | La respuesta no está en las fuentes y el sistema, en vez de decir que no lo sabe, responde algo plausible | [[rag/generacion\|Generación]] (abstención) |
| Fuera del top-k | Recuperación | El documento con la respuesta existe, pero no queda entre los *k* primeros | [[rag/recuperacion\|Recuperación]] |
| Fuera del contexto | Consolidación | Se recuperó, pero se quedó fuera al reunir los candidatos en el prompt | [[rag/reranking-y-contexto\|Reranking y contexto]] |
| No extraído | Generación | Está en el contexto, pero el modelo no la saca, por ruido o por información contradictoria | [[rag/reranking-y-contexto\|Reranking y contexto]] y [[rag/generacion\|Generación]] |
| Formato incorrecto | Generación | Pediste una tabla o una lista y el modelo ignora la instrucción | [[rag/generacion\|Generación]] |
| Especificidad incorrecta | Generación | La respuesta es demasiado general o demasiado concreta para lo que necesita el usuario | [[rag/generacion\|Generación]] |
| Respuesta incompleta | Generación | Falta información que sí estaba en el contexto, típico en preguntas que abarcan varios documentos | [[rag/agentico\|RAG agéntico]] |

Para el último caso, el paper propone partir la pregunta («¿qué cubren los documentos A, B y C?») en una por documento: es la [[rag/consultas-y-routing|descomposición de consultas]] que hace un agente. Sus dos conclusiones pesan más que la tabla: **un RAG solo se puede validar en operación**, y su robustez se construye con el uso en lugar de diseñarse al principio. Por eso [[rag/evaluacion]] insiste en medir con preguntas reales desde el primer día.

La lista de Barnett deja fuera dos fallos que verás pronto. Uno nace al trocear: un fragmento que dice «sus ingresos crecieron un 3 %» sin decir de quién; la [[glosario/recuperacion-contextual|recuperación contextual]] lo ataca añadiendo a cada fragmento una frase de contexto. El otro son las preguntas [[glosario/multi-hop|de varios saltos]] o globales («¿qué temas recorren todo el corpus?»), que un RAG que recupera fragmentos sueltos no puede responder y que piden [[glosario/graphrag|GraphRAG]] o un agente.

Las mejoras serias se miden en fallos de recuperación por la misma razón. Anthropic, con *embeddings* contextuales, BM25 contextual y *reranking* combinados, redujo un 67 % la tasa de fallos de recuperación en el top-20 ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). Para diagnosticar un caso concreto, [[recetas/depurar-un-rag]] recorre la respuesta etapa por etapa, de la consulta a la generación, con una matriz de síntomas.

## La arquitectura de producción

Un RAG en producción es un sistema de datos con un modelo al final. Sus problemas dominantes son la frescura de los datos, los permisos, la latencia, el coste, la observabilidad y la seguridad frente a contenido hostil. La arquitectura de referencia se organiza en tres planos:

- **Plano de ingesta**, asíncrono: conectores, cola de eventos, *parsing*, troceado, enriquecimiento (contexto, metadatos, listas de acceso), *embeddings* por lotes e índices vectorial, léxico y de grafo con versiones.
- **Plano de consulta**, síncrono: API, autenticación, [[glosario/guardrails|guardrails]] de entrada, *router*, transformación de la consulta, recuperación híbrida filtrada por permisos, *reranking*, ensamblado del contexto, modelo con *streaming*, verificación y guardrails de salida, y respuesta con citas.
- **Plano de observación**: trazas por petición, métricas, evaluación en línea, valoraciones de los usuarios y alertas. La base está en [[docs/produccion/01-observabilidad]].

La separación importa porque cada plano falla de una forma distinta. Si la ingesta se cae, el sistema sigue respondiendo, pero con datos cada vez más viejos; si cae la consulta, el usuario lo nota al momento; sin observación, no sabes cuál de las dos cosas está pasando. Qué vigilar en cada plano, la latencia por etapa y el coste por consulta están en [[rag/produccion]]; las amenazas y los permisos, en [[rag/seguridad]].

> [!consejo] Para practicarlo
> La lección [[cursos/rag-a-fondo/01-anatomia-de-un-rag]] monta un esqueleto que registra una traza por etapa, y [[recetas/depurar-un-rag]] te enseña a usar esas trazas para encontrar en qué capa se rompe una respuesta.

## Ver también

- [[rag/que-es]]: de dónde viene RAG y cuándo conviene.
- [[rag/recuperacion]]: búsqueda densa, léxica e híbrida.
- [[rag/generacion]]: prompt, citas y abstención.
- [[rag/evaluacion]]: cómo medir cada capa.
- [[cursos/rag-a-fondo/01-anatomia-de-un-rag]]: la misma anatomía, con código y trazas.
- [[patrones/02-llamada-aumentada]]: el patrón de la llamada aumentada con recuperación.
- [[docs/contexto/03-rag]]: la referencia técnica, con un ejemplo completo.
