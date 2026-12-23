---
titulo: Reranking y contexto
descripcion: "Qué hacer entre recuperar y generar. Tipos de reranker y panorama de 2026, umbral para abstenerse, diversidad con MMR, cuánto contexto meter, en qué orden, cómo comprimirlo y la caché de prompts."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 9
glifo: embudo
tags: [rag, reranking, contexto]
relacionados: ["[[roadmap/30-contexto-y-rag/04-reranking]]", "[[glosario/reranking]]", "[[glosario/cross-encoder]]", "[[glosario/lost-in-the-middle]]", "[[glosario/context-rot]]", "[[docs/contexto/02-prompt-caching]]"]
consultas:
  - "reordenar candidatos antes de pasárselos al modelo"
  - "cuántos fragmentos meter en el prompt"
  - "el modelo ignora lo que está en medio del contexto"
---

Después de la búsqueda híbrida, el [[glosario/reranking|reranker]] es la mejora con más retorno: en las pruebas de Anthropic, sumarlo a la recuperación contextual con BM25 llevó la reducción de fallos del 49 % al 67 % ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval), 2024). Con los candidatos ya ordenados quedan tres decisiones que pesan tanto como recuperar bien: cuánto contexto entra, en qué orden y si se comprime.

## Cinco tipos de reranker

Un reranker lee la consulta junto a cada candidato y le da una puntuación de relevancia. Es más preciso que la primera etapa porque ve los dos textos a la vez, y más caro por candidato, así que solo se aplica a la lista corta. La diferencia entre [[glosario/bi-encoder|bi-encoder]] y [[glosario/cross-encoder|cross-encoder]] la explica la lección [[roadmap/30-contexto-y-rag/04-reranking]].

| Tipo | Cómo puntúa | Latencia | Ejemplos |
|---|---|---|---|
| Cross-encoder | Codifica consulta y documento juntos y devuelve una puntuación | Media | bge-reranker-v2-m3, Cohere Rerank, Voyage rerank |
| LLM por documento (*pointwise*) | Pregunta al modelo si cada documento es relevante, con una nota | Alta | Cualquier LLM; Qwen3-Reranker, un LLM entrenado para reordenar |
| LLM por lista (*listwise*) | El modelo ordena la lista completa de una vez | Alta | RankGPT, RankZephyr, jina-reranker-v3 |
| [[glosario/interaccion-tardia\|Interacción tardía]] | MaxSim de ColBERT como segunda etapa | Baja | ColBERT, PLAID |
| Reglas de negocio | Frescura, autoridad, popularidad, diversidad | Mínima | Las tuyas |

Un LLM como reranker entiende instrucciones de tu dominio y sirve para empezar o como listón, pero cuesta una llamada completa por consulta. Los cross-encoders dedicados son la opción por defecto. Las reglas de negocio no sustituyen a ninguno de los dos: se aplican encima.

## Panorama a finales de 2026

**Gestionados.** Cohere publicó Rerank 5 el 21 de octubre de 2026 en dos versiones, Pro y Fast, multilingües, con 32k tokens de contexto y puntuaciones de relevancia calibradas ([modelos de Rerank](https://docs.cohere.com/docs/rerank) y [registro de cambios](https://docs.cohere.com/changelog)). Voyage publicó rerank-3 y rerank-3-lite el 30 de septiembre de 2026, con 32.000 tokens por par y la posibilidad de dar instrucciones en la consulta ([rerank-3 and rerank-3-lite](https://blog.voyageai.com/2026/09/30/rerank-3/)).

**Abiertos.** Qwen3-Reranker en tamaños de 0,6B, 4B y 8B ([Qwen3 Embedding](https://arxiv.org/abs/2506.05176)); bge-reranker-v2-m3 de BAAI; jina-reranker-v3, un reranker *listwise* multilingüe de 0,6B ([jina-reranker-v3](https://arxiv.org/abs/2509.25085)); nemotron-rerank-1b de NVIDIA; gte-reranker-modernbert-base y la familia mxbai-rerank-v2. Licencias y requisitos de cada uno: [[docs/modelos-abiertos/04-embeddings-y-rerankers]].

**Cuánto gana.** Un benchmark de terceros, de AIMultiple, recuperó los 100 primeros candidatos con multilingual-e5-base y los reordenó con ocho modelos, sobre unas 145.000 reseñas de Amazon en inglés y 300 consultas. El mejor subió el Hit@1, la proporción de consultas con la respuesta correcta en primera posición, del 62,67 % al 83,00 %. Empataron nemotron-rerank-1b (1,2B parámetros) y gte-reranker-modernbert-base (149M), y el más pequeño probado, mxbai-rerank-xsmall, se quedó en 64,67 %, dentro del ruido para 300 consultas ([Reranker Benchmark](https://aimultiple.com/rerankers), actualizado el 16 de noviembre de 2026). Es un dominio y un idioma: indica el orden de magnitud y que el tamaño no lo decide todo.

> [!aviso] Cifras del fabricante y fecha de caducidad
> Cada proveedor publica comparativas con sus propios datos. Voyage afirma que rerank-3 supera a Cohere Rerank v4.0 Pro en un 2,72 % en su batería de 95 conjuntos de datos, y Cohere, que Rerank 5 Fast supera a Rerank 4 Pro. Son cifras del propio fabricante. Este panorama es de diciembre de 2026: compara con tu conjunto de evaluación antes de elegir.

## Cómo usarlo

1. **Recupera muchos candidatos** con búsqueda híbrida. Como referencia, Anthropic partió de 150 y AIMultiple de 100.
2. **Reordénalos** con el reranker.
3. **Corta por top-k o por umbral de puntuación.** El umbral es la base de la [[glosario/abstencion|abstención]]: si ningún candidato lo supera, el sistema puede responder que no tiene información en lugar de inventar con lo que haya. Fija el corte con preguntas etiquetadas, incluidas algunas sin respuesta en el corpus. Cómo se formula la respuesta en ese caso está en [[rag/generacion]].
4. **Vigila la longitud máxima por par.** Cohere Rerank 5 y Voyage rerank-3 admiten unos 32.000 tokens; en un modelo abierto, mira el límite en su ficha y comprueba qué hace con lo que se pasa.
5. **Da instrucciones cuando la relevancia es específica** de tu dominio, por ejemplo «prioriza la normativa vigente frente a la derogada», si el reranker las admite.

Sáltate el reranker cuando la primera etapa ya acierta en la primera posición, como con una búsqueda exacta por código, o cuando la [[glosario/latencia|latencia]] no da para otra etapa. Mide las dos opciones antes de decidir; el peso de cada etapa en la latencia total está en [[rag/produccion]].

## Diversidad con MMR

Si tu corpus tiene versiones, plantillas o páginas copiadas, los cinco primeros candidatos pueden ser el mismo párrafo cinco veces. La **Maximal Marginal Relevance** ([[glosario/mmr|MMR]]) de Carbonell y Goldstein ([SIGIR 1998](https://www.cs.cmu.edu/~jgc/publication/MMR_DiversityBased_Reranking_SIGIR_1998.pdf)) elige los documentos de uno en uno: en cada paso toma el que maximiza su relevancia para la consulta menos su parecido con los ya elegidos, mezclados con un peso λ. Con λ = 1 es el orden por relevancia de siempre; con λ = 0, la lista más variada posible.

Merece la pena cuando ves duplicados en el contexto. Si el corpus no los tiene, quitarlos en la ingesta resuelve el problema una sola vez en lugar de en cada consulta.

## Orden: lost in the middle

Liu et al. mostraron que los modelos usan mejor la información que está al principio y al final del contexto que la que está en medio, con una curva en forma de U ([Lost in the Middle](https://arxiv.org/abs/2307.03172), TACL 2023). Los modelos posteriores lo sufren en distinto grado, y en 2025 Chroma comprobó que 18 modelos, entre ellos GPT-4.1, Claude 4 y Gemini 2.5, siguen sin usar su contexto de manera uniforme ([Context Rot](https://www.trychroma.com/research/context-rot)). El efecto tiene nombre propio: [[glosario/lost-in-the-middle]].

Tres prácticas:

- **Lo más relevante, a los extremos.** Si pasas varios fragmentos, no dejes el mejor en el centro.
- **Pocos documentos.** Cuantos menos haya, menos «medio» hay.
- **La pregunta, al final.** Con entradas de más de 20.000 tokens, Anthropic recomienda poner los documentos largos arriba, cada uno en una etiqueta `<document>` con su `<source>`, y la pregunta al final; en sus pruebas, eso mejoró la calidad de la respuesta hasta un 30 % ([consejos para contexto largo](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips)).

## Cuánto contexto

Más documentos suben el recall y también el ruido. En RAGuard, pasar de 1 a 5 documentos recuperados elevó del 21,3 % al 44,8 % la proporción de afirmaciones con al menos un documento engañoso entre los recuperados ([Worse than Zero-shot?](https://arxiv.org/abs/2502.16101), 2025). El coste también sube: en las mediciones de NVIDIA, pasar el top-k de 4 a 10 llevó el tiempo hasta el primer token de unos 3,6 s a unos 7,9 s, con 40 peticiones a la vez y sin reranker ([Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html)).

La ventana grande no lo resuelve. El informe de Chroma sobre [[glosario/context-rot|context rot]] (julio de 2025) encontró que el rendimiento de los 18 modelos se vuelve cada vez menos fiable al crecer la entrada, incluso en tareas sencillas, y que cae más deprisa cuando la pregunta y la evidencia se parecen poco. Anthropic llega a la misma conclusión: el contexto es un recurso finito con rendimientos marginales decrecientes ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). Ese es el punto de partida de la [[disciplinas/context-engineering]].

Ajusta k con evaluación: mide la calidad de la respuesta con 3, 5, 10 y 20 fragmentos en tu conjunto de preguntas, y quédate con el menor que no pierda aciertos. Ten en cuenta que en el experimento de Anthropic 20 fragmentos funcionaron mejor que 10 o 5: el número correcto depende de tus datos.

## Comprimir

Cuando los fragmentos traen mucho texto que no responde a la pregunta, puedes podarlos antes de enviarlos: es la [[glosario/compresion-de-contexto|compresión de contexto]].

| Familia | Métodos | Comentario |
|---|---|---|
| Poda por tokens | LLMLingua, LongLLMLingua, LLMLingua-2 (Microsoft) | Un modelo pequeño quita los tokens poco informativos. LLMLingua llega a comprimir 20 veces con poca pérdida; LongLLMLingua mejoró hasta un 21,4 % con unas 4 veces menos tokens en NaturalQuestions |
| Extractiva por oraciones | RECOMP extractivo, Provence | Conserva solo las oraciones relevantes. Provence une poda y reranking en un modelo. Segura para citar |
| Abstractiva | RECOMP abstractivo, resúmenes con un LLM | Reescribe el texto; puede inventar, cuidado si hay que citar |
| Filtro con un LLM | Un modelo decide si cada fragmento es relevante (por ejemplo, `ContextualCompressionRetriever` de LangChain) | Caro, pero simple |
| Expansión controlada | De pequeño a grande (*[[glosario/documento-padre\|small-to-big]]*), ventana de oraciones ([[rag/chunking\|chunking]]) | Lo contrario: añade contexto alrededor del fragmento encontrado |
| Compresión de la [[glosario/kv-cache\|KV-cache]] | Descartar claves y valores en el decodificador | Ortogonal a lo anterior; reduce memoria en generaciones largas |

Las cifras son de sus papers: [LLMLingua](https://arxiv.org/abs/2310.05736) (EMNLP 2023), [LongLLMLingua](https://arxiv.org/abs/2310.06839) (ACL 2024), con GPT-3.5-Turbo, y [Provence](https://arxiv.org/abs/2501.16214) (ICLR 2025), que reporta poda con una caída del rendimiento entre nula y despreciable.

**Si la respuesta tiene que citar fuentes, comprime de forma extractiva.** Una cita debe apuntar a un texto que existe en el documento, y un resumen reescrito ya no lo es.

## Caché de prompts

El [[glosario/prompt-caching|prompt caching]] cobra mucho menos por los tokens de un prefijo que se repite entre llamadas. El prefijo se lee en orden (herramientas, sistema, mensajes), y cambiar cualquier cosa invalida la caché de todo lo que va detrás. Eso fija el orden del prompt de un RAG:

1. Instrucciones y herramientas, que no cambian.
2. Documentos fijos, si los hay: un manual que acompaña a todas las consultas.
3. Los fragmentos recuperados, que cambian con cada pregunta.
4. La pregunta.

Ese orden encaja con el de la sección anterior: lo estable arriba y la pregunta al final. Si metes una marca de tiempo o el nombre del usuario en el prompt de sistema, invalidas la caché de todo lo que va detrás cada vez que cambian. La caché también es lo que abarata la recuperación contextual al indexar y lo que hace viable meter un corpus pequeño entero en el prompt. Referencia completa en [[docs/contexto/02-prompt-caching]]; si la caché no se aprovecha, [[recetas/diagnosticar-fallos-de-cache]].

## Checklist de contexto

Antes de dar por bueno el contexto que llega al modelo:

- ¿Cada token del contexto se gana su sitio?
- ¿Lo estable va primero, para la caché, y lo variable al final?
- ¿Las herramientas devuelven resúmenes compactos, con opción de ampliar?
- ¿Hay compactación o recorte de resultados antiguos en sesiones largas?
- ¿Las búsquedas amplias se aíslan en subagentes?
- ¿La memoria tiene una política de actualización y olvido?
- ¿Mides la calidad al variar la cantidad de contexto?

Las cuatro últimas preguntas importan sobre todo en agentes: están desarrolladas en [[rag/agentico]] y en [[docs/contexto/05-compactacion-y-limpieza-en-el-servidor]].

> [!consejo] Para practicarlo
> Añade un reranker a tu recuperador con la lección [[roadmap/30-contexto-y-rag/04-reranking]] y mide el acierto en la primera posición antes y después. Luego ordena el prompt para la caché con [[recetas/recortar-costes-con-prompt-caching]].

## Ver también

- [[rag/recuperacion]]: la etapa anterior, de dónde salen los candidatos.
- [[rag/generacion]]: qué hace el modelo con el contexto, citas y abstención.
- [[rag/evaluacion]]: cómo medir el reranker y el tamaño del contexto.
- [[docs/modelos-abiertos/04-embeddings-y-rerankers]]: rerankers abiertos, con licencias.
- [[disciplinas/context-engineering]]: el marco que engloba todo esto.
- [[docs/contexto/01-ventana-de-contexto]]: qué cabe y qué cuesta.
