# Guía maestra de RAG: de los fundamentos al RAG agéntico

19 dic 2026 · @Diego

## Cómo usar esta guía

RAG (Retrieval-Augmented Generation) es la disciplina de darle a un modelo de lenguaje, en el momento de responder, la información externa que necesita y que no está (o no está fiable o actualizada) en sus pesos. A finales de 2026 RAG ya no es una técnica sino un campo: abarca ingesta de documentos, recuperación de información clásica, bases de datos vectoriales, grafos de conocimiento, agentes que deciden qué buscar y la ingeniería de contexto que decide qué entra en la ventana del modelo.

La guía va de lo simple a lo complejo. Las partes I y II bastan para construir un RAG básico. Las partes III a X recorren cada etapa del pipeline en profundidad. Las partes XI a XV cubren paradigmas avanzados, grafos, multimodalidad, RAG agéntico y context engineering. Las partes XVI a XIX tratan evaluación, producción, ecosistema y cómo decidir. Las partes XX a XXVIII amplían la guía con las recomendaciones oficiales de Anthropic, OpenAI y Google, las fronteras de investigación de 2025-2026, la gestión del conocimiento, la detección de alucinaciones, la seguridad avanzada, los sectores, el español y el despliegue local, y la capa humana y de negocio. Al final hay un glosario y las fuentes.

### Convenciones

- **Verificado**: afirmaciones con cifra o fecha llevan su fuente en el texto o en la sección Fuentes. Las cifras de benchmarks son las que publican sus autores; en tu corpus pueden variar mucho.
- **Regla de oro del campo**: ninguna técnica gana siempre. Toda decisión se valida con un conjunto de evaluación propio (Parte XVI).
- Los términos se dejan en inglés cuando es el uso estándar (chunk, embedding, reranker, retriever).

### El mapa en una frase por capa

1. **Conocimiento**: qué fuentes existen (documentos, bases de datos, APIs, web, memoria del propio agente).
2. **Indexación**: cómo se transforman en algo buscable (parsing, chunking, embeddings, índices léxicos, grafos).
3. **Recuperación**: cómo se encuentra lo relevante (denso, léxico, híbrido, grafo, SQL, búsqueda agéntica).
4. **Refinado**: cómo se filtra y ordena (reranking, compresión, deduplicación).
5. **Generación**: cómo se usa (prompt, grounding, citas, abstención).
6. **Control**: quién decide cuándo y qué buscar (pipeline fijo, router, agente, multi-agente).
7. **Contexto**: cómo se gestiona la ventana a lo largo del tiempo (memoria, compactación, caching).
8. **Calidad**: cómo se mide y se opera (evaluación, observabilidad, seguridad, coste).

### Evolución histórica: hitos clave

| Fecha | Hito | Por qué importa |
| --- | --- | --- |
| 2026 | SoK de RAG agéntico (Mishra et al., mar 2026) y revisión v4 del survey de Singh et al. (abr 2026) | Formalizan el RAG agéntico como proceso de decisión secuencial y proponen taxonomías |
| 2025 | Context Rot (Chroma, jul 2025); “Effective context engineering” (Anthropic, sep 2025); Search-R1 y agentes de búsqueda entrenados con RL; productos Deep Research | La ventana larga no sustituye a la selección de contexto; la recuperación pasa a ser una política aprendida |
| 2024 | GraphRAG (Microsoft), RAPTOR, CRAG, ColPali, Contextual Retrieval (Anthropic), late chunking (Jina), LightRAG, MCP (Anthropic, nov 2024) | Diversificación: grafos, jerarquías, documentos como imagen, protocolos de herramientas |
| 2023 | FLARE, Lost in the Middle, Self-RAG, survey de Gao et al. (Naive/Advanced/Modular) | Nace la recuperación adaptativa y la autocrítica; se descubre el sesgo posicional |
| 2022 | Atlas, ReAct, HyDE | Razonamiento intercalado con búsqueda; consultas hipotéticas |
| 2021 | RETRO (DeepMind) | Recuperación a escala de billones de tokens dentro del modelo |
| 2020 | REALM (Google), DPR (Meta), RAG (Lewis et al., Meta), FiD | Se acuña el término RAG y la recuperación densa supera a BM25 en QA abierto |
| 2017 | DrQA (Chen et al.) | Patrón retriever + reader sobre Wikipedia |

El término RAG fue introducido por Lewis et al. en 2020, combinando un generador preentrenado con un índice denso de Wikipedia como memoria no paramétrica. El survey de referencia de Gao et al. organiza la evolución en tres paradigmas: Naive RAG, Advanced RAG y Modular RAG, a los que la literatura de 2025-2026 añade un cuarto: Agentic RAG.

## Parte I. Fundamentos

RAG existe porque un LLM tiene conocimiento congelado, limitado y no verificable; recuperar en tiempo de inferencia lo vuelve actualizable, ampliable y citable sin reentrenar.

### 1.1 El LLM como generador condicionado

Un LLM es un modelo autorregresivo que estima P(siguiente token | tokens anteriores). Todo lo que “sabe” vive en dos sitios:

- **Memoria paramétrica**: los pesos. Barata de consultar, pero congelada en la fecha de corte, comprimida con pérdida y sin procedencia.
- **Memoria no paramétrica**: lo que se le pone en el contexto. Actualizable, auditable y específica, pero limitada por la ventana y por la calidad de lo que se elige.

RAG es, formalmente, condicionar la generación a documentos recuperados. En el paper original de Lewis et al. se marginaliza sobre los top-k documentos z:

```latex
P(y \mid x) \approx \sum_{z \in \text{top-}k(p_\eta(\cdot \mid x))} p_\eta(z \mid x)\, p_\theta(y \mid x, z)
```

donde p\_η es el retriever y p\_θ el generador. En la práctica actual, con LLMs de caja negra, el retriever y el generador se entrenan por separado y los documentos simplemente se concatenan en el prompt (“in-context RAG”).

### 1.2 Tokens y ventana de contexto

- **Token**: unidad de texto del tokenizador (BPE, SentencePiece). En inglés, 1 token ≈ 0,75 palabras; en español suele haber algo más de tokens por palabra. El coste, la latencia y los límites se miden en tokens.
- **Ventana de contexto**: máximo de tokens que el modelo procesa a la vez (entrada + salida). En 2026 los modelos frontera ofrecen de 200.000 a más de 1 millón de tokens.
- **Presupuesto de atención**: que quepa no significa que se use bien. La atención del transformer crea n² relaciones entre n tokens y el rendimiento cae al crecer la entrada (“context rot”, Parte XV).

### 1.3 Embeddings: el significado como geometría

Un embedding es un vector denso (típicamente 256 a 4.096 dimensiones) que un modelo codificador asigna a un texto, de modo que textos con significado parecido quedan cerca. Es la base de la recuperación semántica.

- **Bi-encoder**: codifica consulta y documento por separado. Permite precomputar los documentos: es lo que se indexa en una base vectorial.
- **Cross-encoder**: procesa consulta y documento juntos y da una puntuación. Más preciso, pero no indexable: se usa para reranking.
- **Late interaction (ColBERT)**: un vector por token, comparados con MaxSim. Punto intermedio entre ambos.
- **Sparse learned (SPLADE)**: vectores dispersos sobre el vocabulario, con expansión de términos aprendida.

### 1.4 Medidas de similitud

```latex
\cos(\mathbf{q},\mathbf{d}) = \frac{\mathbf{q}\cdot\mathbf{d}}{\lVert\mathbf{q}\rVert\,\lVert\mathbf{d}\rVert}
```

| Métrica | Cuándo | Nota |
| --- | --- | --- |
| Coseno | Por defecto en texto | Ignora la magnitud |
| Producto interno (dot) | Vectores normalizados o modelos entrenados con dot | Con vectores normalizados equivale a coseno y es más rápido |
| Euclídea (L2) | Algunos modelos de visión o clustering | Con normalización, ordena igual que coseno |
| Hamming | Embeddings binarizados | Muy rápida (XOR + popcount) |
| MaxSim | Multivector (ColBERT, ColPali) | Suma, por token de consulta, de su máxima similitud |

Regla: usa la métrica con la que se entrenó el modelo de embeddings (la indica su ficha).

### 1.5 Recuperación de información clásica (la base olvidada)

- **Índice invertido**: término → lista de documentos. Es lo que usan Lucene, Elasticsearch y OpenSearch.
- **TF-IDF**: peso de un término = frecuencia en el documento × rareza en el corpus.
- **BM25**: evolución de TF-IDF con saturación de frecuencia (k1 ≈ 1,2) y normalización por longitud (b ≈ 0,75). Sigue siendo un baseline durísimo, sobre todo para nombres propios, códigos, siglas e identificadores.

```latex
\text{BM25}(q,d)=\sum_{t\in q}\text{IDF}(t)\cdot\frac{f(t,d)\,(k_1+1)}{f(t,d)+k_1\left(1-b+b\,\frac{|d|}{\text{avgdl}}\right)}
```

### 1.6 Alucinación y grounding

- **Alucinación**: salida fluida pero no respaldada por la realidad o por las fuentes dadas. Tipos: intrínseca (contradice el contexto) y extrínseca (añade lo que el contexto no dice).
- **Grounding / fidelidad (faithfulness)**: grado en que cada afirmación de la respuesta está respaldada por el contexto recuperado.
- RAG reduce la alucinación pero no la elimina: el modelo puede ignorar el contexto, mezclarlo con memoria paramétrica, o el contexto puede ser incorrecto.

### 1.7 Por qué RAG y no otra cosa

| Necesidad | RAG | Fine-tuning | Contexto largo (meter todo) |
| --- | --- | --- | --- |
| Conocimiento que cambia a diario | Ideal | Malo (reentrenar) | Bueno si cabe |
| Citar fuentes y auditar | Ideal | No | Posible |
| Control de acceso por usuario | Ideal (filtrar en la recuperación) | Imposible | Difícil |
| Enseñar formato, estilo o tarea | Pobre | Ideal | Pobre (few-shot) |
| Corpus pequeño (menos de \~200.000 tokens) | A menudo innecesario | No | Ideal, con prompt caching |
| Corpus enorme (millones de documentos) | Única opción viable | No | Imposible |

No son excluyentes: el patrón maduro combina un modelo ajustado (o bien instruido) para usar contexto, RAG para el conocimiento y contexto largo para trabajar con lo recuperado. Anthropic recomienda explícitamente que, si la base de conocimiento cabe en unos 200.000 tokens, se pruebe primero a meterla entera en el prompt con caching antes de construir RAG.

## Parte II. El RAG más simple (Naive RAG)

El RAG naive son dos pipelines: uno offline que convierte documentos en un índice vectorial y uno online que, por cada pregunta, recupera los k fragmentos más parecidos y se los pasa al LLM.

### 2.1 Pipeline offline: indexación

1. **Cargar** las fuentes (PDF, HTML, Markdown, Office, bases de datos).
2. **Extraer** texto limpio (parsing).
3. **Trocear** en chunks (p. ej. 512 tokens con 10-20 % de solapamiento).
4. **Embeber** cada chunk con un modelo de embeddings.
5. **Almacenar** vector + texto + metadatos (fuente, página, fecha, permisos) en una base vectorial.

### 2.2 Pipeline online: consulta

1. **Embeber** la pregunta del usuario con el mismo modelo.
2. **Buscar** los top-k vecinos más cercanos (k típico: 3-10).
3. **Construir el prompt**: instrucciones + chunks recuperados + pregunta.
4. **Generar** la respuesta con el LLM, idealmente citando los chunks.

### 2.3 Prompt mínimo de referencia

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

### 2.4 Implementación mínima (pseudocódigo Python)

```python
# Indexación
chunks = split(load_docs("docs/"), size=512, overlap=64)
vecs = embed([c.text for c in chunks])          # modelo de embeddings
index.upsert(ids, vecs, payload=[c.meta for c in chunks])

# Consulta
q = embed([pregunta])[0]
hits = index.search(q, k=5)                      # ANN + coseno
context = "\n".join(f'<doc id="{h.id}">{h.text}</doc>' for h in hits)
respuesta = llm(PROMPT.format(documentos=context, pregunta=pregunta))
```

### 2.5 Los fallos típicos del RAG naive

El paper “Seven Failure Points When Engineering a RAG System” (Barnett et al., 2024) cataloga los fallos reales en producción. Esta tabla los agrupa por etapa y apunta a la parte de la guía que los resuelve.

| Etapa | Fallo | Síntoma | Solución (Parte) |
| --- | --- | --- | --- |
| Ingesta | Contenido perdido o mal extraído | Tablas rotas, texto de cabeceras mezclado | III |
| Chunking | Contexto partido o sin contexto | El chunk dice “sus ingresos crecieron un 3 %” sin decir de quién | IV, XI (contextual retrieval) |
| Recuperación | Documento relevante no recuperado | Respuesta “no lo sé” o inventada | V, VII, VIII |
| Recuperación | Ruido: chunks parecidos pero irrelevantes | El modelo responde sobre otro producto o versión | IX (reranking), VII (filtros) |
| Consolidación | Lo relevante está pero no llega al top-k | Respuesta incompleta | IX |
| Generación | No extrae la respuesta del contexto | Ignora el contexto o “lost in the middle” | IX, X |
| Generación | Formato o especificidad incorrectos | Respuesta vaga o demasiado genérica | X |
| Razonamiento | Pregunta multi-salto o global | “¿Qué temas recorren todo el corpus?” falla | XI, XII, XIV |

La mayoría de los problemas de un RAG en producción están en la recuperación, no en el modelo. Anthropic, al presentar Contextual Retrieval, cuantifica justo eso: la mejora viene de reducir los fallos de recuperación.

### 2.6 Los tres paradigmas clásicos (Gao et al.)

- **Naive RAG**: indexar → recuperar → generar, sin optimizaciones.
- **Advanced RAG**: añade optimizaciones pre-retrieval (mejor indexación, reescritura de consultas) y post-retrieval (reranking, compresión).
- **Modular RAG**: el pipeline se descompone en módulos intercambiables (búsqueda, memoria, enrutado, fusión, predicción, adaptadores) con patrones de flujo: lineal, condicional, ramificado y en bucle.
- **Agentic RAG** (cuarto paradigma, 2025-2026): un agente LLM decide dinámicamente cuándo, dónde y cómo recuperar, en un bucle de razonamiento y uso de herramientas (Parte XIV).

## Parte III. Ingesta y parsing de documentos

El techo de calidad de un RAG lo pone el parsing: lo que no se extrae bien no se puede recuperar. ParseBench (LlamaIndex, 2026) evaluó 14 métodos sobre 2.078 documentos empresariales y concluyó que ninguno es consistentemente fuerte en tablas, gráficos, contenido, formato y grounding visual a la vez.

### 3.1 Tipos de fuente y su reto

| Fuente | Reto principal | Enfoque recomendado |
| --- | --- | --- |
| PDF nativo (texto) | Orden de lectura, columnas, cabeceras y pies repetidos | Parser con análisis de layout |
| PDF escaneado / imagen | Requiere OCR; errores de caracteres | OCR + VLM, o RAG visual (Parte XIII) |
| Tablas | Celdas fusionadas, tablas que cruzan páginas | Extraer a Markdown/HTML o JSON; chunk = tabla completa |
| Gráficos y diagramas | La información es visual | Descripción con VLM o embeddings de imagen |
| Office (DOCX, PPTX, XLSX) | Estructura implícita en estilos | Convertidores que preservan títulos y listas |
| HTML / web | Ruido (menús, anuncios) | Extracción de contenido principal + Markdown |
| Código | Sintaxis, dependencias entre ficheros | Chunking por AST (funciones, clases) + búsqueda léxica |
| Datos estructurados (SQL, CSV) | No es texto libre | No embeber filas: usar text-to-SQL o herramientas (Parte XII) |
| Email, chat, tickets | Hilos, citas repetidas, firmas | Deduplicar citas, agrupar por hilo |
| Audio y vídeo | Hay que transcribir | ASR con marcas de tiempo + diarización |

### 3.2 Herramientas de parsing (estado a finales de 2026)

| Herramienta | Tipo | Puntos fuertes |
| --- | --- | --- |
| [Docling](https://github.com/docling-project/docling) (IBM, LF AI & Data) | Open source, local | Estructura y procedencia; tablas; chunkers jerárquico e híbrido integrados; apto para entornos aislados |
| MinerU (OpenDataLab) | Open source, pipeline de VLMs | Layouts complejos, fórmulas, tablas multipágina |
| [Marker](https://github.com/datalab-to/marker) | Open source (pesos con restricciones) | Velocidad, OCR multilingüe (Surya), salida Markdown/JSON |
| Unstructured | Open source + servicio | Muchos formatos, particionado en elementos tipados |
| LlamaParse | Servicio gestionado | Modos agénticos con LLM/VLM; lidera ParseBench según su propio autor |
| Reducto, Azure Document Intelligence, Google Document AI, AWS Textract | Servicios gestionados | Formularios, OCR empresarial, extracción estructurada |
| VLMs generalistas (Claude, Gemini, GPT) | Parsing por visión | Documentos difíciles; más caros por página |
| MarkItDown (Microsoft), Pandoc | Conversores ligeros | Office y HTML a Markdown, rápido |

Aviso: los rankings de parsers los publican a menudo los propios fabricantes. Evalúa con 50-100 páginas representativas de tus documentos, midiendo calidad de tablas y orden de lectura, no solo recall de palabras.

### 3.3 Buenas prácticas de ingesta

1. **Salida a Markdown estructurado**: preserva títulos (#), listas y tablas. Facilita el chunking estructural y es el formato que mejor entienden los LLMs.
2. **Metadatos desde el inicio**: id de documento, título, ruta de secciones (breadcrumb), página, fecha, autor, versión, idioma, tipo, y sobre todo **ACL / permisos**. Son la base del filtrado y de las citas.
3. **Limpieza**: eliminar cabeceras/pies repetidos, numeración, guiones de corte de línea, texto boilerplate legal repetido.
4. **Deduplicación**: exacta (hash) y aproximada (MinHash / SimHash) para evitar que el top-k se llene de copias.
5. **Enriquecimiento**: resúmenes por documento y sección, preguntas que responde cada chunk, entidades extraídas, palabras clave, descripción de imágenes con VLM.
6. **Procedencia**: guarda coordenadas (página, bounding box) para poder resaltar la cita en el documento original.
7. **Ingesta incremental**: detectar cambios (hash de contenido, fecha de modificación, CDC en bases de datos) y reindexar solo lo modificado; gestionar borrados (tombstones).
8. **Versionado del índice**: cada índice lleva el modelo de embeddings, el chunker y sus parámetros. Cambiar de modelo de embeddings obliga a reindexar todo.

### 3.4 Conectores y sincronización

En empresa el problema real suele ser la conectividad: SharePoint, Google Drive, Confluence, Notion, Slack, Jira, CRMs, bases de datos. Opciones:

- Conectores de frameworks (LlamaHub de LlamaIndex, document loaders de LangChain).
- Plataformas de ingesta (Unstructured, Airbyte, Vectorize, Ragie, Glean como producto completo).
- **Búsqueda federada sin indexar**: en vez de copiar los datos, el agente consulta la API de búsqueda de cada sistema en tiempo real vía herramientas o servidores MCP (Parte XIV). Respeta permisos de origen y evita la sincronización, a cambio de depender de la calidad de cada buscador.

## Parte IV. Chunking

El chunking decide la unidad de recuperación y tiene un impacto medible: el estudio de Chroma sobre chunking concluyó que la estrategia elegida cambia significativamente la precisión y la eficiencia, y que heurísticas simples bien parametrizadas (como el splitter recursivo) suelen funcionar bien.

### 4.1 La tensión fundamental

- **Chunks pequeños** (100-256 tokens): embedding preciso, poca dilución semántica, pero pierden contexto (“él”, “la empresa”, “este método”).
- **Chunks grandes** (1.024+ tokens): contexto completo, pero el vector promedia muchos temas y empeora la similitud; además ocupan más ventana y suben la latencia.
- **Solución general**: desacoplar la unidad que se **busca** de la unidad que se **entrega** al LLM (small-to-big, parent document, ventana de oraciones).

### 4.2 Catálogo de estrategias

| Estrategia | Cómo funciona | Cuándo usarla |
| --- | --- | --- |
| Tamaño fijo (caracteres o tokens) | Corta cada N tokens con solapamiento | Baseline; texto homogéneo |
| Recursivo por separadores | Intenta cortar por \\n\\n, luego \\n, luego “. “, luego espacio | Por defecto razonable para texto general |
| Por oraciones / párrafos | Agrupa oraciones completas hasta un tamaño | Prosa; evita cortar frases |
| Estructural (Markdown, HTML, encabezados) | Corta por secciones; añade la ruta de títulos como metadato | Documentación, manuales, normativa |
| Por elementos del documento | Cada tabla, lista o figura es un chunk | Salida de parsers tipo Docling/Unstructured |
| Semántico | Embebe oraciones y corta donde cae la similitud entre vecinas | Texto sin estructura clara; más caro |
| Por código (AST) | Corta por función, clase o módulo | Repositorios de código |
| Agéntico / con LLM | Un LLM decide los límites o extrae “proposiciones” | Corpus pequeño y de alto valor; caro |
| Proposicional (Dense X Retrieval) | Descompone en afirmaciones atómicas autocontenidas | QA factual de grano fino |
| Jerárquico / padre-hijo | Indexa hijos pequeños; devuelve el padre grande | Casi siempre mejora la generación |
| Ventana de oraciones | Indexa oración; devuelve oración ± k vecinas | QA precisa con contexto local |
| Late chunking | Embebe el documento entero y hace el pooling por chunk después | Modelos de embeddings de contexto largo |
| Contextual (Anthropic) | Un LLM antepone 50-100 tokens de contexto a cada chunk antes de indexar | Documentos donde los chunks pierden el sujeto |

### 4.3 Parámetros de partida

- **Tamaño**: 256-512 tokens para QA factual; 512-1.024 para preguntas analíticas. Nunca por encima del límite de entrada del modelo de embeddings (lo que excede se trunca en silencio).
- **Solapamiento**: 10-20 %. Un benchmark científico de 2025 obtuvo el mejor IoU con oraciones en ventanas de 512 tokens y 200 de solapamiento, pero el óptimo depende del corpus.
- **Latencia**: la guía de dimensionado de NVIDIA midió que el tiempo al primer token pasa de unos 2,0 s con chunks de 256 tokens a 7,1 s con chunks de 1.024. Más contexto no es gratis.
- **Evidencia a gran escala**: un estudio de marzo de 2026 comparó 36 estrategias en 6 dominios y 5 modelos de embeddings (1.080 configuraciones) y encontró que las estrategias estructurales y adaptativas superan con frecuencia a las de tamaño fijo y son más robustas.

### 4.4 Late chunking en detalle

Propuesto por Jina AI (Günther et al., 2024). El chunking normal embebe cada trozo aislado, así que un fragmento que dice “la ciudad tiene 3,85 millones de habitantes” no sabe que “la ciudad” es Berlín. Late chunking pasa el documento completo por el transformer y aplica el corte justo antes del mean pooling: cada vector de chunk se calcula con tokens que ya “vieron” todo el documento. No requiere reentrenar y funciona con cualquier modelo de embeddings de contexto largo.

### 4.5 Contextual chunking (Contextual Retrieval)

Anthropic propone pedir a un LLM, por cada chunk, un breve texto que lo sitúe dentro del documento, y anteponerlo antes de embeber e indexar en BM25. El prompt da el documento entero y el chunk, y pide solo el contexto. Con prompt caching el documento se lee una vez y el coste por chunk es bajo. Resultados detallados en la Parte XI.

### 4.6 Indexación multirrepresentación

Un mismo contenido puede indexarse de varias formas apuntando al mismo chunk original:

- **Resumen**: se busca sobre el resumen, se devuelve el texto completo.
- **Preguntas hipotéticas**: un LLM genera las preguntas que el chunk responde; se indexan las preguntas (búsqueda pregunta-pregunta, más simétrica).
- **Tablas e imágenes**: se indexa una descripción textual, se entrega la tabla o la imagen original.
- **Multi-vector por documento**: varios vectores (resumen, secciones, preguntas) que resuelven al mismo id.

### 4.7 Errores comunes

- Cortar tablas por la mitad o separar una tabla de su título.
- Perder la ruta de encabezados: “3.2 Requisitos” sin saber de qué producto.
- Usar el mismo tamaño para contratos, código y FAQs.
- No guardar offsets: luego no se pueden reconstruir vecinos ni resaltar citas.
- Elegir el chunking sin evaluar: mide recall a nivel de token o de pasaje con tu propio conjunto de preguntas.

## Parte V. Modelos de embeddings

El modelo de embeddings define qué significa “parecido” en tu sistema. A noviembre de 2026 el primer puesto de MTEB Multilingual v2 lo ocupa un modelo abierto de 27B parámetros, pero para la mayoría de RAGs la elección correcta depende de idioma, dominio, latencia, coste y licencia, no del primer puesto.

### 5.1 Familias de representación

| Familia | Ejemplos | Ventaja | Coste |
| --- | --- | --- | --- |
| Denso single-vector | Qwen3-Embedding, gemini-embedding, voyage, Cohere Embed, OpenAI text-embedding-3, BGE, E5, Nomic, Jina | Simple, universal, indexable con ANN | Pierde detalle léxico |
| Disperso aprendido | SPLADE, BGE-M3 (modo sparse), Elastic ELSER | Interpretable, coincidencia exacta con expansión | Índice invertido |
| Multi-vector (late interaction) | ColBERT v2, Jina-ColBERT, ColPali/ColQwen | Mucho mejor en dominios nuevos y consultas largas | 10-100x más almacenamiento |
| Multimodal | CLIP/SigLIP, jina-embeddings omni, Cohere Embed multimodal, voyage-multimodal | Texto e imagen en el mismo espacio | Calidad desigual en texto puro |
| Híbrido en un modelo | BGE-M3 (denso + disperso + multivector) | Una sola pasada para tres señales | Complejidad de almacenamiento |

### 5.2 Panorama de modelos (MTEB, noviembre 2026)

Puntuaciones medias en MTEB Multilingual v2 según agregadores que leyeron el leaderboard oficial en noviembre de 2026. Las cifras cambian cada mes; compruébalas en el [leaderboard de MTEB](https://huggingface.co/spaces/mteb/leaderboard) antes de decidir.

| Modelo | Media MTEB Multilingüe v2 | Tamaño | Licencia o acceso |
| --- | --- | --- | --- |
| Microsoft harrier-oss-v1-27b | 74,27 | 27B | MIT |
| Tencent KaLM-Embedding-Gemma3-12B | 72,32 | 11,8B | Licencia comunitaria (restricciones UE) |
| Qwen3-Embedding-8B | 70,58 | 7,6B | Apache 2.0 |
| Qwen3-Embedding-4B | 69,45 | 4B | Apache 2.0 |
| Google gemini-embedding-001 | 68,37 | No publicado | API de pago |
| Qwen3-Embedding-0.6B | 64,34 | 0,6B | Apache 2.0 |

Otros modelos relevantes en producción: voyage (Voyage AI, ahora en MongoDB), Cohere Embed v4/v5 (contexto muy largo, multimodal), OpenAI text-embedding-3-large, jina-embeddings v4/v5, BGE-M3 (MIT, multilingüe y híbrido), Nomic Embed, Snowflake Arctic Embed, NVIDIA Nemotron embed.

### 5.3 Cómo leer MTEB sin engañarse

- MTEB promedia clasificación, clustering, STS, reranking, resumen y recuperación. Para RAG mira la columna **Retrieval**, no la media.
- Hay riesgo de contaminación: modelos entrenados con datos parecidos a los de test. Algunos agregadores separan modelos “zero-shot” de los que vieron datos de entrenamiento relacionados; RTEB (2025) añade conjuntos privados para mitigarlo.
- El tamaño importa: un modelo de 27B necesita GPU para indexar y para cada consulta. Uno de 0,6B corre en CPU.
- Comprueba tu idioma (español: mira MTEB multilingüe o subconjuntos europeos) y tu dominio (legal, médico, código).

### 5.4 Criterios de selección

1. Calidad de recuperación en **tu** conjunto de evaluación (recall@k, nDCG@10).
2. Idiomas y cross-lingual (consulta en español, documentos en inglés).
3. Longitud máxima de entrada (512 frente a 8.192 o 32.768 tokens).
4. Dimensiones y soporte Matryoshka (coste de almacenamiento).
5. Latencia y coste por millón de tokens, o coste de GPU si es autoalojado.
6. Licencia y soberanía de datos (¿pueden salir los documentos a una API?).
7. Estabilidad: cambiar de modelo obliga a reindexar todo el corpus.

### 5.5 Embeddings con instrucción y asimetría

Los modelos modernos son asimétricos: la consulta y el documento se codifican con prefijos o instrucciones distintos (“query:” / “passage:”, o “Instruct: dada una pregunta, recupera pasajes que la respondan”). Olvidar el prefijo correcto es uno de los errores silenciosos más comunes y puede costar varios puntos de recall.

### 5.6 Matryoshka (MRL) y reducción de dimensiones

Matryoshka Representation Learning (Kusupati et al., 2022) entrena el modelo para que los primeros componentes del vector concentren la información, de modo que se puede truncar (3.072 → 1.024 → 256) con poca pérdida. Usos:

- Guardar vectores cortos para la búsqueda inicial y reordenar con los largos (búsqueda adaptativa o “funnel”).
- Ajustar el coste de almacenamiento sin cambiar de modelo.
- Matiz reciente: un estudio de mayo de 2026 indica que muchos embeddings de texto aguantan bien el truncado incluso sin MRL, salvo en truncados agresivos.

### 5.7 Cuantización de embeddings

| Formato | Bytes por dimensión | Reducción | Pérdida típica |
| --- | --- | --- | --- |
| float32 | 4 | 1x | Referencia |
| float16 / bfloat16 | 2 | 2x | Despreciable |
| int8 (escalar) | 1 | 4x | Pequeña |
| Binario (1 bit) | 1/8 | 32x | Notable sin rescoring; pequeña con rescoring |
| RaBitQ / binario mejorado | 1-8 bits | Hasta 32x | Mejor que PQ con cota teórica de error |

Patrón estándar: buscar con vectores binarios o int8 (en RAM), recuperar 3-10x candidatos y reordenar con los float32 (en disco).

### 5.8 Fine-tuning de embeddings

Cuando el dominio tiene jerga propia (legal, biomedicina, código interno), ajustar el modelo da mejoras grandes con pocos datos.

1. **Datos**: pares (consulta, pasaje relevante). Si no hay, generarlos con un LLM a partir de los chunks (consultas sintéticas).
2. **Negativos difíciles**: pasajes parecidos pero incorrectos, minados con el propio retriever. Filtrar falsos negativos con un cross-encoder.
3. **Pérdida**: contrastiva InfoNCE / MultipleNegativesRankingLoss con negativos in-batch; opcionalmente MatryoshkaLoss.
4. **Herramientas**: Sentence Transformers, FlagEmbedding, Nomic contrastors.
5. **Alternativa ligera**: un adaptador lineal sobre las salidas de un modelo cerrado (no requiere reindexar documentos si solo se transforma la consulta).

## Parte VI. Bases de datos vectoriales e índices ANN

Una base vectorial es un índice de vecinos más cercanos aproximados (ANN) más todo lo que hace falta para producción: filtros, actualizaciones, persistencia, multi-tenancy y búsqueda híbrida. En 2026 el criterio dominante es no añadir una base nueva si la que ya tienes (Postgres, Elasticsearch/OpenSearch, MongoDB) resuelve tu escala.

### 6.1 Búsqueda exacta frente a aproximada

- **kNN exacto (flat / brute force)**: compara la consulta con todos los vectores. Recall 100 %, coste lineal. Perfecto hasta \~100.000 vectores o con GPU.
- **ANN**: sacrifica un poco de recall por órdenes de magnitud de velocidad. Se mide con **Recall@k** = fracción de los k vecinos exactos que el índice devuelve.

### 6.2 Algoritmos de indexación

| Algoritmo | Idea | Parámetros clave | Perfil |
| --- | --- | --- | --- |
| HNSW (Malkov y Yashunin, 2016) | Grafo navegable jerárquico multicapa | M (aristas por nodo, 16-64), efConstruction (100-500), efSearch (50-500) | El estándar en memoria: alto recall, baja latencia, mucha RAM |
| IVF (Inverted File) | Clustering k-means; se busca solo en los nprobe clusters más cercanos | nlist (\~√N), nprobe | Menos RAM, construcción rápida, peor con filtros |
| PQ (Product Quantization, Jégou 2011) | Divide el vector en subvectores y los cuantiza con codebooks | m subespacios, bits por código | Compresión 10-64x; suele combinarse: IVF-PQ |
| DiskANN / Vamana (Microsoft, 2019) | Grafo optimizado para SSD; vectores comprimidos en RAM y completos en disco | R (grado), L (lista de búsqueda) | Miles de millones de vectores en una máquina |
| ScaNN (Google) | Cuantización anisotrópica + reordenación | Hojas, reordenación | Muy eficiente en producto interno |
| LSH | Hashing sensible a localidad | Tablas, funciones hash | Histórico; superado en la práctica |
| Árboles (Annoy, KD-tree) | Particiones del espacio | Número de árboles | Baja dimensión o estático |
| GPU (CAGRA, cuVS, FAISS-GPU) | Grafos e IVF en GPU | Lotes | Indexación y consultas masivas |

Reglas de ajuste de HNSW: subir efSearch aumenta recall y latencia; subir M aumenta recall y memoria. Mide la curva recall-latencia con tus datos y elige el punto que cumple tu SLA.

### 6.3 Cuantización en el índice

- **Escalar (SQ8)**: float32 → int8, 4x menos RAM.
- **Binaria (BQ)**: 32x menos; requiere sobremuestreo y rescoring con los vectores originales.
- **RaBitQ** (Gao y Long, 2024) y su extensión a varios bits: supera a PQ empírica y teóricamente; ya integrado en motores como Elasticsearch, Milvus y FAISS/cuVS.
- **Patrón por capas**: vectores comprimidos en RAM, completos en SSD u objeto, reordenación final con exactos.

### 6.4 Búsqueda con filtros (el problema difícil)

En producción casi nunca se busca en todo el índice: se filtra por tenant, permisos, fecha, idioma o tipo.

| Estrategia | Cómo | Riesgo |
| --- | --- | --- |
| Post-filtrado | ANN top-N y luego filtrar | Con filtros muy selectivos devuelve menos de k resultados |
| Pre-filtrado | Filtrar y luego kNN exacto sobre el subconjunto | Lento si el subconjunto es grande |
| Filtrado integrado en el grafo | El recorrido HNSW salta nodos que no cumplen (p. ej. ACORN, filtros de Qdrant y Weaviate) | Depende de la implementación; el recall cae con filtros extremos |
| Particionado | Un índice o partición por tenant o categoría | Muchos índices pequeños; ideal para multi-tenancy |

### 6.5 Tres categorías de solución

Zilliz resume las opciones realistas en tres: una librería de índices, una capacidad vectorial dentro de una base general, o una base vectorial dedicada.

| Categoría | Ejemplos | Cuándo |
| --- | --- | --- |
| Librería | FAISS, hnswlib, ScaNN, USearch | Prototipos, investigación, índices embebidos en tu servicio |
| Extensión de base general | pgvector y pgvectorscale (PostgreSQL), sqlite-vec, Elasticsearch, OpenSearch, MongoDB Atlas, Redis, Oracle, SQL Server | Ya tienes esa base; quieres transacciones, joins y un solo sistema |
| Dedicada (memoria/SSD) | Qdrant (Rust), Milvus/Zilliz, Weaviate (Go), Pinecone (SaaS), Vespa, Chroma | Gran escala, filtros complejos, alto QPS, funciones avanzadas |
| Sobre almacenamiento de objetos | turbopuffer, LanceDB, Amazon S3 Vectors | Corpus enormes y muchos tenants con coste bajo; consultas en frío más lentas |

### 6.6 Criterios de elección

1. **Escala**: menos de 10 millones de vectores casi cualquier opción sirve, pgvector incluido. A partir de cientos de millones importan DiskANN, cuantización y distribución.
2. **Filtros y multi-tenancy**: calidad del filtrado integrado y aislamiento por tenant.
3. **Búsqueda híbrida nativa**: BM25 o vectores dispersos + densos + fusión en el motor.
4. **Actualizaciones**: frecuencia de inserciones y borrados; algunos índices se degradan y necesitan compactación.
5. **Operación**: gestionado frente a autoalojado, backups, alta disponibilidad, regiones (RGPD).
6. **Coste**: RAM (HNSW) frente a SSD (DiskANN) frente a objeto (turbopuffer, S3 Vectors).
7. **Ecosistema**: SDKs, integraciones con LangChain/LlamaIndex, soporte multivector (ColBERT).

Los benchmarks de latencia publicados por terceros varían mucho según configuración; usa [ann-benchmarks](https://ann-benchmarks.com) y VectorDBBench como referencia y mide con tus datos.

### 6.7 Modelo de datos recomendado por registro

```json
{
  "id": "doc42#chunk7",
  "vector": [0.013, -0.22, "..."],
  "sparse_vector": {"indices": [102, 5531], "values": [0.8, 0.3]},
  "text": "texto del chunk (o puntero a él)",
  "doc_id": "doc42",
  "parent_id": "doc42#sec3",
  "title_path": "Manual > Instalación > Requisitos",
  "source": "s3://bucket/manual.pdf",
  "page": 12,
  "updated_at": "2026-11-30",
  "lang": "es",
  "acl": ["grupo:ventas", "user:ana"],
  "tenant_id": "acme",
  "embedding_model": "qwen3-embedding-4b@1024"
}
```

## Parte VII. Recuperación: densa, léxica, dispersa e híbrida

La recuperación híbrida (léxica + densa fusionadas) es el punto de partida por defecto en producción: las dos señales fallan en casos distintos y se complementan. En el experimento de Anthropic, añadir BM25 a los embeddings contextuales llevó la reducción de fallos de recuperación del 35 % al 49 %.

### 7.1 Por qué las dos señales

| Caso | Denso (embeddings) | Léxico (BM25) |
| --- | --- | --- |
| Paráfrasis (“coche” / “automóvil”) | Acierta | Falla |
| Identificadores (“error TS-999”, SKU, artículo 14.3 b) | Falla a menudo | Acierta |
| Nombres propios raros, siglas nuevas | Irregular | Acierta |
| Consultas conceptuales largas | Acierta | Irregular |
| Cross-lingual | Acierta (multilingüe) | Falla |
| Fuera del dominio del modelo | Degrada | Robusto |

### 7.2 Recuperación dispersa aprendida

SPLADE y variantes (ELSER de Elastic, BGE-M3 sparse, OpenSearch neural sparse) generan pesos sobre el vocabulario e incluyen términos que no aparecen en el texto (expansión). Se sirven con índice invertido, son interpretables y suelen superar a BM25 fuera de dominio. Alternativa clásica: doc2query / docT5query, que expande cada documento con preguntas generadas antes de indexar con BM25.

### 7.3 Fusión de resultados

**Reciprocal Rank Fusion (RRF)**, de Cormack, Clarke y Büttcher (SIGIR 2009), usa solo posiciones y evita calibrar escalas de puntuación incompatibles:

```latex
\text{RRF}(d)=\sum_{r\in R}\frac{1}{k+\text{rank}_r(d)},\qquad k=60
```

Ejemplo: un documento en posición 3 en BM25 y 7 en denso puntúa 1/63 + 1/67 ≈ 0,0308.

| Método de fusión | Ventaja | Inconveniente |
| --- | --- | --- |
| RRF | Sin calibración, robusto, un solo parámetro | Ignora la magnitud de la confianza |
| Suma ponderada de puntuaciones normalizadas (min-max, z-score) | Puede superar a RRF si se calibra | El peso óptimo es específico del modelo y del corpus |
| Fusión basada en distribución (DBSF) | Normaliza con estadísticas de la distribución | Menos estándar |
| Reranker sobre la unión | Lo más preciso | Coste y latencia extra |

Elastic midió que la combinación lineal calibrada puede dar mejor nDCG@10 que RRF, pero con resultados menos consistentes entre conjuntos; por eso RRF es el valor por defecto razonable.

### 7.4 Filtros por metadatos y auto-recuperación

- **Filtros duros**: tenant, permisos, idioma, fecha de vigencia, versión de producto. Se aplican siempre en la consulta, nunca se confían al LLM.
- **Self-query / auto-retrieval**: un LLM traduce la pregunta en una consulta semántica más un filtro estructurado (“contratos firmados en 2025 con proveedores de Madrid” → texto + {año: 2025, ciudad: Madrid}).
- **Boosting temporal**: penalizar documentos antiguos o preferir la versión vigente.

### 7.5 Otras señales de recuperación

- **Multi-vector (ColBERT, PLAID)**: un vector por token y puntuación MaxSim. Gran calidad fuera de dominio; requiere almacenamiento especializado (Vespa, Qdrant multivector, RAGatouille, PyLate).
- **Grafos y entidades**: recuperar por relaciones (Parte XII).
- **SQL y APIs**: datos estructurados se consultan, no se embeben.
- **Búsqueda web**: Tavily, Exa, Brave, Bing/Google APIs, o la herramienta de búsqueda nativa del proveedor del LLM.
- **Herramientas de fichero**: grep, ripgrep, glob y lectura de ficheros; la forma en que los agentes de código exploran repositorios (Parte XIV).

### 7.6 Recuperación en varias etapas (cascada)

El patrón canónico de sistemas de búsqueda industriales aplicado a RAG:

1. **Etapa 1, recall** (milisegundos): híbrido BM25 + denso, top 50-200, con filtros.
2. **Etapa 2, precisión** (decenas a cientos de ms): reranker cross-encoder sobre los candidatos, top 5-20.
3. **Etapa 3, contexto**: expandir a padres o vecinos, deduplicar, ordenar, comprimir.
4. **Etapa 4, generación** con citas.

Cada etapa se evalúa por separado: recall@100 de la etapa 1 limita todo lo demás; ningún reranker recupera lo que la etapa 1 no trajo.

## Parte VIII. Pre-retrieval: transformación de consultas y routing

La pregunta del usuario rara vez es la mejor consulta de búsqueda: es corta, ambigua, conversacional o mezcla varias preguntas. Transformarla antes de buscar es una de las mejoras más baratas, y el routing decide a qué fuente o estrategia mandarla.

### 8.1 Técnicas de transformación

| Técnica | Idea | Referencia | Cuándo usarla |
| --- | --- | --- | --- |
| Reescritura (Rewrite-Retrieve-Read) | Un LLM reformula la pregunta como consulta de búsqueda | Ma et al., 2023 | Preguntas coloquiales o mal formuladas |
| Condensación conversacional | Convierte “¿y en 2024?” en una pregunta autónoma usando el historial | Práctica estándar en chat | Siempre en sistemas conversacionales |
| Multi-query | Genera N variantes de la consulta y une resultados | LangChain MultiQueryRetriever | Vocabulario variable; sube el recall |
| RAG-Fusion | Multi-query + fusión RRF de las listas | Raudaschl, 2023 | Igual, con fusión por rango |
| HyDE | El LLM escribe una respuesta hipotética y se embebe esa respuesta en lugar de la pregunta | Gao et al., 2022 | Asimetría pregunta-documento; zero-shot |
| Query2doc | Concatena la consulta con un pseudo-documento generado | Wang et al., 2023 | Mejora BM25 y densos |
| Step-back prompting | Formula primero una pregunta más general (principios) y recupera para ambas | Zheng et al., 2023 (DeepMind) | Preguntas que requieren conceptos de fondo |
| Descomposición | Divide en subpreguntas, recupera para cada una, combina | Least-to-most, Self-Ask, IRCoT | Preguntas compuestas o multi-salto |
| Expansión con sinónimos y acrónimos | Diccionario de dominio o LLM | IR clásica | Jerga interna, siglas |
| Extracción de filtros (self-query) | Separa la parte semántica de los filtros estructurados | LangChain SelfQueryRetriever | Metadatos ricos |
| Traducción | Traduce la consulta al idioma del corpus | Práctica | Corpus monolingüe, usuarios multilingües |

Riesgos: cada transformación añade una llamada al LLM (latencia y coste) y puede derivar el significado. HyDE puede alucinar en dominios que el modelo desconoce y sesgar la búsqueda hacia esa alucinación. Evalúa siempre contra la consulta original.

### 8.2 Routing (enrutado)

El router decide, por cada pregunta, qué hacer:

- **Por fuente**: índice de políticas de RR. HH., base SQL de ventas, documentación técnica, web.
- **Por estrategia**: no recuperar (charla o conocimiento general), recuperación simple, recuperación iterativa, GraphRAG global.
- **Por modelo**: modelo pequeño para preguntas sencillas, grande para las complejas.

Implementaciones de menor a mayor coste:

1. **Reglas y palabras clave**.
2. **Semantic router**: comparar el embedding de la pregunta con ejemplos por ruta.
3. **Clasificador entrenado** (p. ej. un modelo pequeño que predice la complejidad, como en Adaptive-RAG, Jeong et al., 2024).
4. **LLM con salida estructurada** (function calling) que elige ruta y parámetros.
5. **Agente**: el router se convierte en un bucle que decide en cada paso (Parte XIV).

### 8.3 ¿Hace falta recuperar?

No todas las preguntas necesitan RAG. Recuperar cuando no hace falta añade ruido y latencia; no recuperar cuando hace falta produce alucinaciones. Enfoques:

- Clasificador de necesidad de recuperación.
- Tokens de reflexión que el propio modelo emite (Self-RAG, Parte XI).
- Confianza del generador: recuperar cuando aparecen tokens de baja probabilidad (FLARE, Parte XI).
- En agentes: la herramienta de búsqueda está disponible y el modelo decide si llamarla.

### 8.4 Plantilla de reescritura con descomposición

```markdown
Eres un asistente de búsqueda. Dada la conversación y la última pregunta:
1. Reescribe la pregunta para que se entienda sin el historial.
2. Si combina varias preguntas, divídela en subpreguntas independientes (máximo 4).
3. Para cada subpregunta, da: consulta_semantica, palabras_clave (para BM25) y filtros (JSON).
Devuelve solo JSON válido.
```

## Parte IX. Post-retrieval: reranking, ordenación y compresión

El reranker es la mejora de mayor retorno tras la búsqueda híbrida: en el experimento de Anthropic, añadirlo llevó la reducción de fallos de recuperación del 49 % al 67 %. Después se decide cuánto contexto entra, en qué orden y si se comprime.

### 9.1 Tipos de reranker

| Tipo | Cómo puntúa | Latencia | Ejemplos |
| --- | --- | --- | --- |
| Cross-encoder | Codifica (consulta, documento) juntos y da un score | Media | BGE-reranker-v2-m3, mxbai-rerank, Cohere Rerank, Voyage rerank, Jina Reranker |
| LLM como reranker, pointwise | Pregunta al LLM “¿es relevante? 0-10” por documento | Alta | Cualquier LLM; Qwen3-Reranker (LLM especializado) |
| LLM listwise | El LLM ordena una lista completa | Alta | RankGPT, RankZephyr, jina-reranker-v3 (listwise) |
| Late interaction | MaxSim de ColBERT como segunda etapa | Baja | ColBERT, PLAID |
| Reglas de negocio | Frescura, autoridad, popularidad, diversidad (MMR) | Mínima | Propio |

### 9.2 Panorama de rerankers (finales de 2026)

- **Gestionados**: Cohere Rerank (versión 5 publicada en octubre de 2026 en modos Pro y Fast, multilingüe, 32K de contexto), Voyage rerank-3 y rerank-3-lite (septiembre de 2026), ZeroEntropy zerank.
- **Abiertos**: Qwen3-Reranker (0,6B/4B/8B), BGE-reranker-v2-m3, mxbai-rerank-large-v2, jina-reranker v3/v3.5, NVIDIA Nemotron rerank.
- **Magnitud de la ganancia**: en un benchmark independiente de febrero de 2026, el mejor reranker subió Hit@1 de 62,67 % a 83,00 %.
- **Cautela**: los proveedores publican comparativas con sus propios conjuntos de datos. Voyage, por ejemplo, afirma superar a Cohere Rerank 4 Pro en su suite de 95 datasets; es una cifra del propio fabricante.

### 9.3 Cómo usar el reranker

1. Recupera muchos candidatos (50-150) con híbrido.
2. Reordena con el reranker.
3. Corta por top-k (5-20) o por umbral de score; el umbral permite responder “no hay información” cuando nada supera el corte.
4. Vigila la longitud máxima del reranker (512 tokens por par en muchos modelos abiertos; 32K en los gestionados recientes).
5. Usa rerankers con instrucciones cuando los criterios de relevancia son específicos (“prioriza documentos oficiales vigentes”).

### 9.4 Diversidad: MMR

Maximal Marginal Relevance (Carbonell y Goldstein, 1998) selecciona iterativamente el documento que maximiza λ·relevancia − (1−λ)·similitud con los ya elegidos. Evita que el top-k sean cinco versiones del mismo párrafo.

### 9.5 Orden dentro del contexto: lost in the middle

Liu et al. (2023, TACL 2024) mostraron una curva en forma de U: los modelos usan mejor la información al principio (sesgo de primacía) y al final (sesgo de recencia) del contexto, y peor la del medio. Los modelos de 2025-2026 sufren menos este efecto, pero no ha desaparecido. Prácticas:

- Pon los documentos más relevantes al principio y al final, no en el centro (LongLLMLingua aplica este reordenamiento).
- Mantén el número de documentos ajustado: más no es mejor.
- Coloca la pregunta y las instrucciones después de los documentos largos (recomendación de Anthropic para contextos largos).

### 9.6 Cuánto contexto meter

Más documentos suben el recall y también el ruido. El benchmark RAGUARD (2025) midió que pasar de 1 a 5 documentos recuperados elevó la presencia de contenido engañoso del 21,3 % al 44,8 %. Por otro lado, subir el top-k de 4 a 10 llevó el tiempo al primer token de 3,6 s a 7,9 s en las mediciones de NVIDIA. Ajusta k con evaluación, no por intuición.

### 9.7 Compresión y poda de contexto

| Familia | Método | Comentario |
| --- | --- | --- |
| Poda por tokens | LLMLingua, LongLLMLingua, LLMLingua-2 (Microsoft) | Elimina tokens poco informativos con un modelo pequeño; Microsoft reporta 20x de compresión con pérdida mínima (LLMLingua) y +17,1 % con 4x (LongLLMLingua) |
| Extractiva por oraciones | RECOMP extractivo, Provence (Naver, 2025) | Conserva solo oraciones relevantes; Provence integra poda y reranking en un modelo; seguro para citas |
| Abstractiva | RECOMP abstractivo, resúmenes con LLM | Reescribe; puede inventar, cuidado si hay que citar |
| Filtro por LLM | Un LLM decide si cada chunk es relevante (LangChain ContextualCompressionRetriever) | Caro pero simple |
| Expansión controlada | Small-to-big, ventana de oraciones | Lo inverso: añadir contexto al chunk encontrado |
| Compresión de KV-cache | Evicción de claves y valores en el decodificador | Ortogonal; reduce memoria en generaciones largas |

Regla: si la respuesta debe citar fuentes, usa compresión extractiva, no abstractiva.

## Parte X. Generación: grounding, citas y abstención

Una buena recuperación puede arruinarse en la generación: el modelo debe usar el contexto, ceñirse a él, citarlo y saber decir “no lo sé”. Esto se controla con el prompt, con funciones de la API y, si hace falta, con fine-tuning.

### 10.1 Anatomía de un prompt RAG robusto

1. **Rol y tarea** en el system prompt.
2. **Reglas de grounding**: responder solo con las fuentes; distinguir lo que dicen las fuentes de lo que infiere el modelo.
3. **Documentos** delimitados con etiquetas (XML funciona muy bien con Claude), cada uno con id, título, fecha y fuente.
4. **Pregunta** al final, después de los documentos largos.
5. **Formato de salida**: estructura, idioma, longitud, formato de las citas.
6. **Política de abstención**: qué decir si no hay información suficiente o si las fuentes se contradicen.

### 10.2 Citas

| Enfoque | Cómo | Fiabilidad |
| --- | --- | --- |
| Ids en el prompt | El modelo escribe \[doc3\] tras cada afirmación | Buena; hay que validar que el id existe |
| Citas con cita textual | El modelo incluye la frase exacta de la fuente | Verificable por código (coincidencia de cadena) |
| APIs de citas nativas | Anthropic Citations API (2025), grounding de Gemini, file search de OpenAI | Devuelven fragmentos exactos con posiciones |
| Atribución posterior | Un segundo paso alinea cada frase de la respuesta con el chunk que la respalda (NLI o LLM) | La más robusta; más cara |

Patrón “extraer y luego responder”: pedir primero las citas literales relevantes dentro de etiquetas y después la respuesta basada solo en ellas. Reduce alucinaciones en documentos largos.

### 10.3 Abstención y conflictos

- **Respuesta insuficiente**: instruir para responder parcialmente y decir qué falta, mejor que inventar.
- **Fuentes en conflicto**: pedir que se expongan ambas versiones con su fecha y fuente; o resolver por reglas (la más reciente, la oficial).
- **Conflicto contexto-memoria**: el modelo puede preferir su conocimiento paramétrico a un contexto que lo contradice (o al revés, creerse un contexto envenenado). Indica explícitamente qué tiene prioridad.
- **Umbral de recuperación**: si ningún chunk supera el score mínimo del reranker, no llamar al LLM con contexto vacío: devolver una respuesta de “sin información”.

### 10.4 Técnicas de prompting útiles

- **Chain-of-Note** (Yu et al., 2023): el modelo escribe una nota de lectura por documento (relevante, irrelevante, contradictorio) antes de responder.
- **Razonamiento previo** (thinking o chain-of-thought) para preguntas multi-documento.
- **Salida estructurada** (JSON schema) cuando la respuesta alimenta otro sistema.
- **Few-shot** con ejemplos de buena cita y de abstención correcta.

### 10.5 Ajustar el generador para RAG

| Método | Idea | Referencia |
| --- | --- | --- |
| RAFT | Fine-tuning con documentos de oro mezclados con distractores, enseñando a citar y a ignorar ruido | Zhang et al., Berkeley, 2024 |
| RA-DIT | Ajuste dual: el LLM para usar contexto y el retriever con las preferencias del LLM | Lin et al., Meta, 2023 |
| Self-RAG | Entrena tokens de reflexión (recuperar, relevante, respaldado, útil) | Asai et al., 2023 |
| InstructRetro, Atlas | Preentrenamiento o ajuste conjunto retriever-lector | NVIDIA 2023, Meta 2022 |
| Fine-tuning de abstención | Enseñar a decir “no lo sé” con ejemplos negativos | Varios |

Con modelos frontera actuales, el prompt bien diseñado suele bastar; el fine-tuning compensa en modelos pequeños autoalojados o con formatos muy específicos.

### 10.6 Post-generación: verificación

- **Comprobación de fidelidad** con un juez LLM o un modelo NLI ligero (p. ej. modelos tipo HHEM o MiniCheck) antes de mostrar la respuesta.
- **Validación de citas**: que cada id exista y que la cita textual aparezca en la fuente.
- **Regeneración** o respuesta de reserva si falla la verificación.
- **Guardarraíles** de contenido, PII y políticas (Parte XVII).

## Parte XI. Paradigmas avanzados de RAG

Los paradigmas avanzados atacan tres límites del RAG lineal: recupera siempre (aunque no haga falta), recupera una sola vez (aunque la pregunta requiera varios saltos) y confía ciegamente en lo recuperado. Las técnicas de esta parte añaden decisión, iteración, autocrítica y mejor indexación.

### 11.1 Mapa de técnicas

| Técnica | Año | Problema que ataca | Mecanismo |
| --- | --- | --- | --- |
| Contextual Retrieval (Anthropic) | 2024 | Chunks sin contexto | Prefijo de contexto generado por LLM antes de embeber y de indexar en BM25 |
| RAPTOR (Sarthi et al., Stanford) | 2024 | Preguntas que requieren visión de conjunto | Árbol de resúmenes por clustering recursivo; se busca en todos los niveles |
| Self-RAG (Asai et al.) | 2023 | Recuperar sin necesidad; no verificar | Tokens de reflexión entrenados: Retrieve, ISREL, ISSUP, ISUSE |
| CRAG, Corrective RAG (Yan et al.) | 2024 | Recuperación de mala calidad | Evaluador ligero clasifica en Correcto / Incorrecto / Ambiguo; si falla, búsqueda web; filtra a nivel de tira de texto |
| Adaptive-RAG (Jeong et al.) | 2024 | Una estrategia para todas las preguntas | Clasificador de complejidad elige: sin recuperar, un paso o multipaso |
| FLARE (Jiang et al.) | 2023 | Generaciones largas | Recupera cuando la siguiente frase prevista contiene tokens de baja confianza |
| IRCoT (Trivedi et al.) | 2022 | Multi-salto | Intercala pasos de chain-of-thought con recuperaciones |
| ITER-RETGEN, Self-Ask | 2023 | Multi-salto | La generación previa guía la siguiente recuperación |
| Speculative RAG (Google) | 2024 | Latencia y calidad | Un modelo pequeño redacta borradores con subconjuntos de documentos; un modelo grande verifica |
| REPLUG / In-Context RALM | 2023 | LLMs de caja negra | Recuperación acoplada al LM sin tocar sus pesos |
| RankRAG | 2024 | Separación retriever-reader | Un mismo LLM ajustado para reordenar y generar |
| LongRAG | 2024 | Fragmentación excesiva | Unidades de recuperación largas (miles de tokens) con lectores de contexto largo |
| MemoRAG | 2024 | Necesidades de información implícitas | Memoria global del corpus que genera pistas para recuperar |
| CAG, Cache-Augmented Generation | 2024 | Complejidad de RAG en corpus pequeños | Precarga el corpus entero en contexto y reutiliza la caché KV |
| GraphRAG y variantes | 2024-2025 | Relaciones y preguntas globales | Ver Parte XII |

### 11.2 Contextual Retrieval: resultados

Según Anthropic, sobre la tasa de fallo de recuperación top-20 en código, ficción, papers y otros dominios:

| Configuración | Reducción de fallos frente a embeddings simples |
| --- | --- |
| Contextual Embeddings | 35 % |
| Contextual Embeddings + Contextual BM25 | 49 % |
| Lo anterior + reranking | 67 % |

Detalles de implementación: el prefijo tiene 50-100 tokens; el coste es bajo gracias al prompt caching; los embeddings de Gemini y Voyage fueron especialmente efectivos en su prueba; recuperar el top-20 funcionó mejor que top-5 o top-10. Recomiendan también, si el corpus cabe en \~200.000 tokens, probar primero a no hacer RAG.

### 11.3 RAPTOR en detalle

1. Trocear y embeber como siempre (nivel 0).
2. Agrupar chunks con clustering (modelos de mezcla gaussiana sobre embeddings reducidos con UMAP; un chunk puede pertenecer a varios clusters).
3. Resumir cada cluster con un LLM → nivel 1.
4. Repetir sobre los resúmenes hasta tener un árbol.
5. Consultar con “collapsed tree”: buscar en todos los nodos de todos los niveles a la vez y llenar el presupuesto de tokens.

Bueno para preguntas temáticas sobre documentos largos (“¿cómo evoluciona el personaje a lo largo de la novela?”). Coste: muchas llamadas al LLM en indexación y reindexado al cambiar documentos.

### 11.4 Self-RAG y CRAG: el bucle de autocrítica

Ambos introducen evaluación dentro del pipeline:

- **Self-RAG** entrena al generador para emitir tokens especiales: si conviene recuperar, si cada pasaje es relevante (ISREL), si la frase generada está respaldada (ISSUP) y si la respuesta es útil (ISUSE). En inferencia se puede ajustar el peso de cada crítica.
- **CRAG** añade un evaluador de recuperación (un T5 ligero en el paper). Si la confianza es alta, refina el documento descomponiéndolo en tiras y filtrando; si es baja, lo descarta y busca en la web; si es ambigua, combina ambos.
- **Versión práctica sin entrenar**: grafos de LangGraph con nodos “evaluar relevancia”, “reescribir consulta”, “buscar en web”, “comprobar alucinación” y “comprobar que responde”, usando un LLM como juez en cada nodo. Es la implementación más extendida hoy.

### 11.5 Recuperación iterativa, recursiva y adaptativa

Gao et al. distinguen tres patrones de proceso que preparan el RAG agéntico:

- **Iterativa**: alterna recuperar y generar un número fijo de veces para acumular contexto.
- **Recursiva**: refina la consulta con lo aprendido (descomposición, árbol de subpreguntas).
- **Adaptativa**: el modelo decide cuándo y si recuperar (FLARE, Self-RAG). Llevado al extremo es un agente.

### 11.6 CAG: cuándo no hacer RAG

Cache-Augmented Generation (Chan et al., 2024, ACM Web Conference 2025) precarga todos los documentos, calcula una vez la caché KV y la reutiliza en cada consulta. En la práctica de las APIs equivale a meter el corpus en el prompt con prompt caching. Funciona cuando el corpus es pequeño, estable y cabe holgadamente en la ventana; deja de funcionar por coste, por context rot y por actualizaciones frecuentes.

## Parte XII. GraphRAG y RAG sobre conocimiento estructurado

Los grafos ayudan en dos situaciones concretas: preguntas sobre relaciones entre entidades (multi-salto) y preguntas globales sobre todo el corpus. No son una mejora universal: GraphRAG-Bench (ICLR 2026) encontró que los modelos GraphRAG rinden con frecuencia por debajo del RAG tradicional en muchas tareas reales.

### 12.1 Por qué grafos

- **Multi-salto**: “¿Qué proveedores del fabricante del componente X tienen sede en la UE?” requiere encadenar relaciones que nunca aparecen en un mismo chunk.
- **Preguntas globales** (sensemaking): “¿Cuáles son los temas principales de estos 10.000 informes?” No hay un chunk que lo responda; el RAG vectorial devuelve fragmentos sueltos.
- **Desambiguación y consolidación**: la misma entidad mencionada de cien formas distintas.
- **Explicabilidad**: el camino en el grafo justifica la respuesta.

### 12.2 Microsoft GraphRAG

Pipeline de indexación (Edge et al., “From Local to Global”, 2024):

1. Trocear el corpus en unidades de texto.
2. Extraer con LLM entidades, relaciones y afirmaciones (claims).
3. Construir el grafo y detectar comunidades jerárquicas (algoritmo de Leiden).
4. Generar con LLM un informe resumen por comunidad y nivel.
5. Embeber descripciones de entidades, unidades de texto e informes.

Modos de consulta:

| Modo | Para qué | Cómo |
| --- | --- | --- |
| Local search | Preguntas sobre entidades concretas | Busca entidades similares y expande a vecinos, relaciones, chunks e informes |
| Global search | Preguntas sobre todo el corpus | Map-reduce sobre resúmenes de comunidades: respuestas parciales en paralelo y síntesis |
| DRIFT search | Intermedio | Fase “primer” con informes de comunidad que genera subpreguntas, luego búsquedas locales |
| Basic | Base | RAG vectorial |

Resultados y costes: en el paper original, global search ganó al RAG naive en exhaustividad y diversidad con tasas de victoria del 70-80 %. El coste de indexar es alto porque se resume cada comunidad en cada nivel. La selección dinámica de comunidades redujo el coste en tokens de global search un 77 % de media.

**LazyGraphRAG** (Microsoft, noviembre 2024) aplaza el trabajo con LLM al momento de la consulta: indexa con NLP ligero (sustantivos y coocurrencias) y usa LLM solo sobre lo relevante. Microsoft reporta calidad comparable a global search en preguntas globales con un coste de consulta más de 700 veces menor, y que con el 4 % del coste de consulta supera a todos los métodos comparados.

### 12.3 Otras variantes de Graph RAG

| Sistema | Idea clave | Fortaleza |
| --- | --- | --- |
| LightRAG (HKU, 2024) | Grafo de entidades + recuperación de doble nivel (bajo: entidades; alto: temas); actualización incremental | Simple y barato; buen ecosistema (RAG-Anything multimodal) |
| HippoRAG (2024) y HippoRAG 2 (2025) | Inspirado en el hipocampo: OpenIE + PageRank personalizado; la v2 integra pasajes en el grafo | Multi-salto y memoria asociativa; lidera varias tablas de GraphRAG-Bench |
| KAG (Ant Group) | Razonamiento lógico guiado por grafo y esquema | Dominios profesionales con reglas |
| G-Retriever, GNN-RAG | Redes neuronales de grafos para recuperar subgrafos | Grafos de conocimiento existentes |
| Fast-GraphRAG, nano-graphrag | Implementaciones ligeras | Prototipado |
| Graphiti (Zep) | Grafo temporal bitemporal para memoria de agentes | Hechos que cambian en el tiempo |
| Neo4j GraphRAG, Memgraph, FalkorDB | Bases de grafos con recuperación vectorial + Cypher | Integración empresarial |

Hallazgo importante de GraphRAG-Bench: la densidad del grafo predice el rendimiento más que la sofisticación de la arquitectura. HippoRAG 2 genera grafos mucho más densos que MS-GraphRAG.

### 12.4 Cómo consultar un grafo

- **Text-to-Cypher / SPARQL**: el LLM traduce la pregunta a una consulta del grafo. Preciso cuando el esquema es conocido; frágil con esquemas grandes.
- **Recorrido desde entidades semilla**: encontrar entidades por similitud y expandir k saltos.
- **PageRank personalizado** desde las entidades de la pregunta (HippoRAG).
- **Resúmenes de comunidades** (GraphRAG global).
- **Agente sobre el grafo**: herramientas como buscar\_entidad, vecinos, camino\_entre (Think-on-Graph, Graph-of-Thoughts).

### 12.5 RAG sobre datos estructurados y tabulares

Los datos de una base relacional no deben embeberse fila a fila: se consultan.

1. **Text-to-SQL**: el LLM recibe el esquema (tablas, columnas, descripciones, ejemplos de valores) y genera SQL. Benchmarks: Spider, BIRD. Claves: esquema documentado, ejemplos few-shot recuperados por similitud, validación del SQL, permisos de solo lectura y límites de filas.
2. **Capa semántica**: métricas definidas (dbt, Cube, LookML) que el agente consulta en vez de escribir SQL libre. Menos errores de negocio.
3. **RAG de esquema**: con miles de tablas, recuperar primero las tablas relevantes (embedding de descripciones) y luego generar SQL.
4. **Híbrido**: preguntas que mezclan texto y números (“¿qué dice el contrato del cliente con más ventas?”) se resuelven con un agente que usa SQL y búsqueda documental.
5. **Tablas dentro de documentos**: indexar descripción de la tabla y entregar la tabla completa en Markdown o HTML.

### 12.6 Cuándo usar grafos (y cuándo no)

- **Sí**: dominios con entidades y relaciones ricas (inteligencia, investigación, cumplimiento, cadenas de suministro, biomedicina), preguntas globales sobre corpus, necesidad de explicar caminos.
- **No**: FAQs, manuales, QA factual de un solo salto, corpus que cambian a diario. Ahí el RAG híbrido con reranking es más barato y suele ser igual o mejor.
- **Intermedio**: extraer entidades como metadatos y usarlas como filtros o para expansión, sin construir un grafo completo.

## Parte XIII. RAG multimodal

Cuando la información vive en tablas, gráficos, diapositivas, planos, imágenes, audio o vídeo, convertirlo todo a texto pierde información. El RAG multimodal recupera y razona directamente sobre esas modalidades; según ViDoRe V3 (2026), los recuperadores visuales superan a los textuales en documentos visualmente ricos.

### 13.1 Tres estrategias

| Estrategia | Cómo | Pros | Contras |
| --- | --- | --- | --- |
| Todo a texto | OCR + descripción de imágenes con VLM; luego RAG de texto | Reutiliza toda la infraestructura | Pierde layout y detalle visual; coste de descripción |
| Embeddings multimodales compartidos | Texto e imagen en el mismo espacio (CLIP/SigLIP, Cohere Embed multimodal, voyage-multimodal, jina omni) | Búsqueda cruzada texto-imagen | Calidad desigual en páginas densas |
| Recuperación visual de documentos | Indexar la imagen de cada página con un VLM (ColPali, ColQwen, VisRAG, DSE) y entregar la página como imagen al VLM generador | Sin parsing; conserva tablas y gráficos | Más almacenamiento (multivector) y generador multimodal |

### 13.2 ColPali y la familia “Col\*”

ColPali (Faysse et al., 2024) genera embeddings multivector a partir de la imagen de la página, usando un VLM (PaliGemma) y comparación late interaction al estilo ColBERT. Sus autores muestran que supera ampliamente a pipelines de parsing + embeddings de texto, siendo más simple y rápido de indexar. Variantes: ColQwen2/2.5, ColSmol, modelos de jina y Nomic. Benchmark de referencia: ViDoRe; la versión V3 (2026) evalúa RAG completo con 26.000 páginas y 3.099 consultas en 6 idiomas, y concluye que los modelos late interaction y el reranking textual mejoran mucho, pero que siguen fallando en elementos no textuales, preguntas abiertas y grounding visual fino.

Optimización de almacenamiento: pooling de tokens de imagen, cuantización binaria de los multivectores y una primera etapa con un vector por página antes del MaxSim completo.

### 13.3 Otras modalidades

- **Audio y podcasts**: transcribir con ASR (Whisper y sucesores) con marcas de tiempo y diarización; indexar segmentos; la cita apunta al minuto exacto.
- **Vídeo**: transcripción + descripción de fotogramas clave por escena; o embeddings de vídeo nativos. Los modelos con entrada de vídeo larga permiten RAG por escenas.
- **Imágenes (catálogos, imágenes médicas, planos)**: embeddings de imagen + metadatos; recuperación imagen-a-imagen o texto-a-imagen.
- **Código**: aunque es texto, se trata como modalidad propia: AST, grafos de llamadas, símbolos y búsqueda léxica (Parte XIV).

### 13.4 Generación multimodal

El generador debe ser un VLM capaz de leer las páginas o imágenes recuperadas. Buenas prácticas: limitar el número de imágenes (coste en tokens), entregar la página completa más el recorte relevante, y pedir citas a página y región. Frameworks: RAG-Anything (sobre LightRAG), Byaldi (ColPali fácil), Vespa y Qdrant para multivector a escala.

## Parte XIV. RAG agéntico

En el RAG agéntico la recuperación deja de ser un paso fijo del pipeline y pasa a ser una herramienta que un agente LLM decide usar: cuándo buscar, dónde, con qué consulta, cuántas veces y cuándo parar. Anthropic define un agente como un LLM que usa herramientas de forma autónoma en un bucle; el RAG agéntico es ese bucle con herramientas de recuperación.

*Diagram: El agente busca, observa y decide si la evidencia basta (bucle de RAG agéntico · herramientas, decisión y parada)*

Pregunta\
Agente LLM · planifica y elige herramienta\
¿Evidencia suficiente?\
Respuesta con citas\
Parada: límite de pasos y tokens\
Herramientas de recuperación · Búsqueda semántica · BM25 / grep · SQL / grafo · Búsqueda web · Leer documento · Servidores MCP\
acción\
observación\
sí\
no: reformular y volver a buscar

El agente repite acción y observación hasta que juzga suficiente la evidencia o agota su presupuesto; solo entonces responde citando.

### 14.1 Del pipeline al bucle

| Dimensión | RAG clásico | RAG agéntico |
| --- | --- | --- |
| Control | Fijo, definido por el desarrollador | Dinámico, decidido por el modelo |
| Número de recuperaciones | 1 | 0 a N, según necesidad |
| Fuentes | Normalmente un índice | Varias: índices, SQL, APIs, web, ficheros, MCP |
| Consulta | La del usuario (quizá reescrita) | Las que el agente formula en cada paso |
| Verificación | Opcional, externa | Integrada: el agente evalúa y vuelve a buscar |
| Latencia y coste | Bajos y predecibles | Altos y variables |
| Fallo típico | No encuentra y alucina | Bucles, deriva, coste desbocado |

### 14.2 Taxonomías

El survey de Singh et al. (v4, abril 2026) clasifica las arquitecturas por cardinalidad de agentes, estructura de control, autonomía y representación del conocimiento. El SoK de Mishra et al. (marzo 2026) formaliza el RAG agéntico como proceso de decisión secuencial y organiza el diseño en planificación, orquestación de la recuperación, memoria y coordinación de herramientas. En la práctica se reconocen estas arquitecturas:

| Arquitectura | Descripción | Ejemplo de uso |
| --- | --- | --- |
| Router agéntico | Un agente elige fuente o herramienta y responde | Asistente con varias bases de conocimiento |
| Agente ReAct con herramientas de búsqueda | Bucle pensar → actuar → observar hasta tener respuesta | Soporte técnico, QA multi-salto |
| Plan-and-execute | Un planificador descompone; un ejecutor recupera cada parte; replanifica | Informes, análisis comparativos |
| Correctivo / reflexivo | El agente evalúa lo recuperado y su respuesta (CRAG, Self-RAG en versión agente) | Alta exigencia de fidelidad |
| Multi-agente orquestador-trabajadores | Un agente líder lanza subagentes en paralelo, cada uno con su contexto | Deep research, due diligence |
| Jerárquico | Varios niveles de orquestación por dominio | Grandes organizaciones |
| Agente sobre grafo o SQL | Herramientas de recorrido de grafo o de consulta | Datos estructurados |
| Agentic document workflows | Agentes que extraen, comparan y rellenan sobre documentos | Contratos, siniestros, facturas |

### 14.3 Patrones de diseño del bucle

- **ReAct** (Yao et al., 2022): intercalar razonamiento y acciones. Es el patrón base de casi todos los agentes actuales, hoy con tool calling nativo en lugar de texto libre.
- **Planificación**: plan explícito al inicio (lista de subpreguntas), revisable tras cada observación.
- **Reflexión y autocrítica**: tras cada búsqueda, ¿responde esto a la subpregunta? ¿qué falta? ¿hay contradicciones?
- **Paralelización**: lanzar varias búsquedas independientes a la vez (tool calls paralelas o subagentes).
- **Criterio de parada**: presupuesto máximo de pasos, tokens o tiempo; condición de suficiencia; detección de bucles (misma consulta repetida).
- **Memoria de trabajo**: notas o lista de tareas fuera del contexto principal que el agente actualiza.

### 14.4 Búsqueda agéntica frente a índice vectorial

Un hallazgo relevante de 2025-2026 viene de los agentes de código. Boris Cherny, de Anthropic, explicó que las primeras versiones de Claude Code usaban RAG con una base vectorial local, pero que la búsqueda agéntica (herramientas tipo glob, grep y lectura de ficheros en bucle) funcionó mejor y además era más simple y evitaba problemas de seguridad, privacidad, frescura y fiabilidad. Un análisis de 2026 sobre el código de varios agentes de programación encontró que todos usan búsqueda de texto y ficheros y ninguno usa recuperación vectorial como base de conocimiento integrada.

Por qué funciona en código:

1. Los símbolos exactos importan y grep devuelve todas las coincidencias, no un top-k.
2. El código cambia constantemente; un índice derivado se queda obsoleto.
3. La estructura de ficheros y los nombres ya son un índice.
4. El modelo puede encadenar búsquedas: encontrar una función, leerla, seguir sus llamadas.

Límites: grep no entiende paráfrasis, y en corpus enormes o de texto libre (políticas, tickets, emails) la recuperación semántica sigue siendo necesaria. El patrón maduro es dar al agente **varias herramientas**: búsqueda semántica, búsqueda léxica o grep, lectura de documento completo, consulta estructurada y navegación (listar, abrir vecinos).

### 14.5 Deep research y sistemas multi-agente

Anthropic describió en junio de 2025 su sistema Research: un agente líder analiza la consulta, define una estrategia y lanza subagentes en paralelo, cada uno con su ventana de contexto, que exploran y condensan; un agente de citas ata las afirmaciones a sus fuentes. Datos publicados:

- Con Claude Opus 4 como líder y Claude Sonnet 4 como subagentes, el sistema superó al agente único en un 90,2 % en su evaluación interna de investigación.
- Los sistemas multi-agente consumen unas 15 veces más tokens que un chat.
- Tres factores explicaron el 95 % de la varianza en BrowseComp, y el uso de tokens por sí solo explica la mayor parte.
- Encaja en tareas que se descomponen en líneas independientes y paralelizables; no en tareas muy acopladas.

Otros sistemas del género: OpenAI Deep Research, Gemini Deep Research, Perplexity, y frameworks abiertos (GPT Researcher, open\_deep\_research de LangChain, STORM de Stanford para artículos tipo Wikipedia).

### 14.6 Agentes de búsqueda entrenados con RL

En lugar de instruir al modelo para buscar, se le entrena para hacerlo bien:

- **Search-R1** (Jin et al., 2025, COLM 2025): el LLM aprende con refuerzo a generar consultas durante el razonamiento, con enmascarado de los tokens recuperados y recompensa solo por respuesta correcta. Reportó mejoras del 41 % (Qwen2.5-7B) y 20 % (Qwen2.5-3B) frente a varios baselines RAG.
- **Familia relacionada**: R1-Searcher, ReSearch, DeepResearcher, ZeroSearch (simula el buscador para abaratar el entrenamiento), WebThinker.
- **Consecuencia práctica**: los modelos frontera de 2026 vienen entrenados para usar herramientas de búsqueda en bucle, por lo que el agente “de fábrica” ya decide bien cuándo buscar; el trabajo del ingeniero se desplaza a diseñar buenas herramientas y buen contexto.

### 14.7 Diseño de herramientas de recuperación para agentes

La herramienta es la interfaz entre el agente y el conocimiento; su diseño pesa tanto como el retriever.

1. **Pocas y sin solapamiento**: si un humano no sabría cuál usar, el modelo tampoco.
2. **Descripciones precisas**: qué contiene la fuente, cuándo usarla, ejemplos de consultas.
3. **Parámetros útiles**: consulta, filtros (fecha, tipo, fuente), top\_k, modo (semántico o exacto).
4. **Respuestas eficientes en tokens**: devolver título, id, fragmento y score; permitir pedir el documento completo con otra herramienta (paginación, “leer más”).
5. **Errores accionables**: “0 resultados; prueba sin el filtro de fecha” en vez de una lista vacía.
6. **Identificadores estables** para que el agente pueda citar y volver a abrir.
7. **Permisos aplicados en la herramienta**, nunca delegados al modelo.

### 14.8 MCP como capa de recuperación

El Model Context Protocol (Anthropic, noviembre de 2024, hoy estándar abierto adoptado por los principales proveedores) estandariza cómo un agente se conecta a herramientas y fuentes: servidores MCP exponen herramientas (buscar, leer), recursos y prompts. Para RAG significa que cada fuente (Drive, Confluence, una base vectorial, un buscador interno) puede publicarse una vez como servidor MCP y usarse desde cualquier agente compatible: es la vía natural de la búsqueda federada sin copiar datos.

### 14.9 Modos de fallo del RAG agéntico

| Fallo | Síntoma | Mitigación |
| --- | --- | --- |
| Bucle infinito | Repite búsquedas parecidas | Límite de pasos, detección de duplicados |
| Parada prematura | Responde con la primera evidencia | Checklist de suficiencia, reflexión obligatoria |
| Deriva | Se va por una tangente | Plan explícito, recordatorio del objetivo |
| Explosión de contexto | Cada resultado se acumula | Resultados compactos, subagentes, compactación |
| Herramienta equivocada | Busca en la fuente que no toca | Mejores descripciones, menos herramientas |
| Coste impredecible | Facturas variables | Presupuestos por tarea, modelos pequeños para subagentes |
| Inyección de instrucciones | Un documento recuperado da órdenes al agente | Parte XVII |

### 14.10 Cuándo usar RAG agéntico

- **Sí**: preguntas abiertas, multi-salto, que combinan fuentes, investigación, código, tareas donde la calidad vale más que la latencia.
- **No**: FAQ de alto volumen y baja latencia, preguntas de un solo salto, presupuestos estrictos. Ahí un pipeline fijo bien afinado es más barato, rápido y predecible.
- **Híbrido habitual**: router que manda lo simple a un pipeline rápido y lo complejo a un agente.

## Parte XV. Context engineering y memoria

Context engineering es el marco que engloba a RAG: decidir, en cada llamada al modelo, qué conjunto de tokens maximiza la probabilidad del resultado deseado. Anthropic lo define como el conjunto de estrategias para seleccionar y mantener el conjunto óptimo de tokens durante la inferencia, y lo presenta como la evolución natural del prompt engineering.

### 15.1 Por qué el contexto es un recurso finito

- **Context rot**: Chroma (julio 2025) evaluó 18 modelos con tareas deliberadamente simples y encontró que el rendimiento se vuelve cada vez menos fiable al crecer la entrada. La caída se acelera cuando la pregunta y la evidencia se parecen poco semánticamente y cuando hay distractores.
- **Needle-in-a-haystack engaña**: mide recuperación léxica literal. Benchmarks como NoLiMa (sin coincidencias literales) muestran caídas fuertes incluso en modelos de razonamiento.
- **Presupuesto de atención**: con n tokens hay n² relaciones; los modelos tienen menos experiencia con dependencias muy largas. Anthropic concluye que el contexto debe tratarse como un recurso finito con rendimientos marginales decrecientes.

### 15.2 Los componentes del contexto

| Componente | Qué aporta | Buenas prácticas |
| --- | --- | --- |
| System prompt | Rol, reglas, criterios | La “altitud correcta”: ni reglas frágiles tipo if-else ni vaguedades; secciones claras |
| Herramientas | Capacidades y su descripción | Pocas, sin solapamiento, autoexplicativas, salidas compactas |
| Ejemplos (few-shot) | Comportamiento esperado | Pocos y canónicos, no una lista exhaustiva de casos límite |
| Conocimiento recuperado (RAG) | Hechos específicos | Lo mínimo de alta señal; con procedencia |
| Historial de mensajes | Continuidad | Compactar, recortar resultados de herramientas antiguos |
| Memoria | Persistencia entre sesiones | Recuperar solo lo relevante para la tarea |
| Estado y notas | Progreso de tareas largas | Ficheros de notas, listas de tareas |

### 15.3 Cuatro estrategias: escribir, seleccionar, comprimir, aislar

Una forma útil de organizar las técnicas (popularizada en la comunidad de LangChain en 2025):

1. **Escribir** fuera de la ventana: notas, scratchpads, ficheros de memoria, listas de tareas que el agente consulta después.
2. **Seleccionar** lo que entra: RAG sobre documentos, sobre memorias, sobre herramientas (cuando hay cientos, recuperar las relevantes) y sobre ejemplos.
3. **Comprimir**: resumir historial (compactación), recortar o eliminar resultados de herramientas ya usados, poda de contexto (Parte IX).
4. **Aislar**: repartir el trabajo entre subagentes con contextos separados que devuelven solo resúmenes condensados; o ejecutar en un entorno (sandbox) y devolver solo el resultado.

### 15.4 Técnicas concretas para agentes de larga duración

Del artículo de Anthropic sobre context engineering:

- **Recuperación just-in-time**: en vez de precargar todo, el agente guarda referencias ligeras (rutas, consultas, enlaces) y carga datos con herramientas cuando los necesita. Es la filosofía de la búsqueda agéntica.
- **Estrategia híbrida**: precargar lo que casi siempre hace falta (p. ej. un fichero de instrucciones del proyecto) y explorar el resto bajo demanda.
- **Compactación**: al acercarse al límite, resumir la conversación conservando decisiones, problemas abiertos y detalles de implementación, y continuar con el resumen. Lo más seguro es empezar por eliminar resultados de herramientas antiguos.
- **Notas estructuradas**: el agente escribe progreso y hallazgos en un fichero fuera del contexto y los relee.
- **Arquitecturas de subagentes**: cada subagente explora con su propia ventana (decenas de miles de tokens) y devuelve un resumen de mil o dos mil tokens.

### 15.5 Contexto largo frente a RAG

| Criterio | Contexto largo / CAG | RAG |
| --- | --- | --- |
| Tamaño del corpus | Hasta cientos de miles de tokens | Ilimitado |
| Coste por consulta | Alto (mitigado con prompt caching) | Bajo |
| Latencia | Alta en el primer token sin caché | Baja |
| Calidad en preguntas globales | Buena si cabe | Mala en naive; buena con GraphRAG o agentes |
| Calidad en hechos puntuales | Sufre context rot y distractores | Buena si recupera bien |
| Actualización | Invalida la caché | Incremental |
| Permisos por usuario | Difícil | Natural |

Conclusión práctica para 2026: no son alternativas sino niveles. Se recupera para seleccionar y se usa la ventana larga para razonar con lo seleccionado (p. ej. recuperar documentos completos en lugar de chunks diminutos).

### 15.6 Prompt caching

Los proveedores permiten cachear prefijos del prompt (instrucciones, herramientas, documentos fijos) y cobrar mucho menos por los tokens cacheados en llamadas posteriores. Implicaciones:

- Coloca lo estable al principio y lo variable (pregunta, resultados recientes) al final.
- Hace viable CAG en corpus pequeños y Contextual Retrieval en la indexación.
- Cambiar una herramienta o el system prompt invalida la caché de todo lo que va detrás.

### 15.7 Memoria de agentes

La memoria es RAG sobre la propia experiencia del agente.

| Tipo | Contenido | Implementación típica |
| --- | --- | --- |
| Corto plazo (de trabajo) | La conversación y el estado actual | Ventana de contexto, compactación |
| Episódica | Qué pasó en interacciones anteriores | Registros indexados por tiempo; recuperación por similitud y recencia |
| Semántica | Hechos sobre el usuario o el mundo | Extracción de hechos + base vectorial o grafo |
| Procedimental | Cómo hacer las cosas | Instrucciones, skills, prompts que el agente actualiza |

Operaciones clave: extraer (qué merece recordarse), consolidar (fusionar duplicados, resolver contradicciones), actualizar e invalidar (hechos que cambian), olvidar (caducidad, privacidad, derecho de supresión) y recuperar (similitud + recencia + importancia, como en Generative Agents de Park et al., 2023).

Sistemas: MemGPT/Letta (jerarquía de memoria tipo sistema operativo, el agente gestiona su memoria con herramientas), Mem0 (extracción y consolidación de hechos), Zep con Graphiti (grafo de conocimiento temporal), LangMem (LangGraph), y las memorias nativas de los productos de los grandes proveedores.

Benchmarks: LoCoMo, LongMemEval (y LongMemEval-V2 de 2026 para agentes web), BEAM. Precaución: casi todas las cifras publicadas son autoinformadas por los fabricantes. Por ejemplo, Mem0 publica 92,5 % en LoCoMo y 94,4 % en LongMemEval en su propia web, y el paper de Zep reportó 71,2 % en LongMemEval frente a un 60,2 % de baseline con contexto completo.

### 15.8 Checklist de context engineering

- [ ] ¿Cada token del contexto se gana su sitio?
- [ ] ¿Lo estable va primero (caché) y lo variable al final?
- [ ] ¿Las herramientas devuelven resúmenes compactos con opción de ampliar?
- [ ] ¿Hay compactación o recorte de resultados antiguos en sesiones largas?
- [ ] ¿Se aíslan búsquedas amplias en subagentes?
- [ ] ¿La memoria tiene política de actualización y olvido?
- [ ] ¿Se mide la calidad al variar la cantidad de contexto?

## Parte XVI. Evaluación

Sin un conjunto de evaluación propio, cualquier cambio en un RAG es una apuesta. La evaluación se hace por componentes (recuperación y generación por separado) y de extremo a extremo, offline antes de desplegar y online en producción.

### 16.1 Métricas de recuperación (requieren juicios de relevancia)

| Métrica | Qué mide | Cuándo |
| --- | --- | --- |
| Recall@k | Fracción de documentos relevantes que aparecen en el top-k | La más importante para RAG: lo que no se recupera no existe |
| Precision@k | Fracción del top-k que es relevante | Ruido que llega al LLM |
| Hit rate@k | ¿Hay al menos uno relevante en el top-k? | Preguntas con una sola respuesta |
| MRR | Media de 1/posición del primer relevante | Importa que el primero sea bueno |
| nDCG@k | Ganancia acumulada descontada por posición, normalizada | Relevancia graduada; estándar en IR (BEIR, MTEB) |
| MAP | Precisión media sobre todas las posiciones relevantes | Varios relevantes por consulta |
| Recall a nivel de token / IoU | Solapamiento entre los tokens recuperados y los relevantes | Evaluar chunking (Chroma) |

```latex
\text{nDCG@}k=\frac{1}{\text{IDCG@}k}\sum_{i=1}^{k}\frac{2^{rel_i}-1}{\log_2(i+1)}
```

### 16.2 Métricas de generación y de extremo a extremo

| Métrica | Pregunta que responde | Necesita referencia |
| --- | --- | --- |
| Fidelidad (faithfulness, groundedness) | ¿Cada afirmación está respaldada por el contexto? = afirmaciones verificadas / afirmaciones totales | No |
| Relevancia de la respuesta | ¿Responde a la pregunta? | No |
| Relevancia o precisión del contexto | ¿El contexto recuperado es pertinente y está bien ordenado? | Depende de la variante |
| Recall del contexto | ¿El contexto contiene lo necesario para la respuesta de referencia? | Sí |
| Corrección de la respuesta | ¿Coincide con la respuesta de referencia? | Sí |
| Calidad de citas | ¿Las citas existen y respaldan la frase? (precisión y recall de citas) | No |
| Abstención correcta | ¿Dice “no lo sé” cuando no hay información? | Sí (preguntas sin respuesta) |
| Sensibilidad al ruido | ¿Se deja engañar por documentos irrelevantes o erróneos? | Sí |

La “RAG triad” de TruLens resume lo esencial sin referencia: relevancia del contexto, groundedness y relevancia de la respuesta. RAGAS (Es et al., 2023) popularizó faithfulness, answer relevancy, context precision y context recall calculados con un LLM como juez.

### 16.3 LLM como juez

- **Ventaja**: escala y no necesita anotadores para cada caso.
- **Sesgos conocidos**: preferencia por respuestas largas, por la posición (en comparaciones por pares), por el propio estilo del modelo juez; inestabilidad entre ejecuciones.
- **Buenas prácticas**: criterios binarios o con rúbrica concreta (mejor “¿cita la cláusula correcta? sí/no” que “puntúa 1-10”), pedir razonamiento antes del veredicto, intercambiar el orden en comparaciones, y **calibrar el juez contra etiquetas humanas** (medir acuerdo, p. ej. con kappa) antes de fiarse de él.

### 16.4 Cómo construir el conjunto de evaluación

1. **Preguntas reales** de usuarios (logs, tickets, búsquedas internas): la fuente más valiosa.
2. **Preguntas sintéticas** generadas por un LLM a partir de chunks (con la respuesta y el chunk de origen como verdad). Diversificar tipos: factual, multi-salto, comparativa, sin respuesta, con filtros, ambigua. Herramientas: generadores de RAGAS, DeepEval Synthesizer.
3. **Revisión humana** por expertos de dominio de una muestra; eliminar preguntas triviales o que filtran la respuesta.
4. **Tamaño**: empezar con 50-100 bien hechas; crecer a cientos estratificadas por tipo.
5. **Versionado**: el conjunto evoluciona con el producto; los fallos de producción se convierten en casos de prueba (regresión).

### 16.5 Análisis de errores antes que métricas

El método más productivo en la práctica: revisar a mano trazas completas (pregunta, consultas generadas, chunks recuperados, respuesta), etiquetar el modo de fallo de cada una (no recuperó, recuperó pero no usó, alucinó, formato) y contar. Las métricas automáticas se diseñan después, para los modos de fallo que de verdad aparecen.

### 16.6 Benchmarks públicos de referencia

| Benchmark | Qué evalúa |
| --- | --- |
| BEIR, MTEB (Retrieval), RTEB | Recuperación zero-shot en dominios variados |
| MS MARCO, Natural Questions, TriviaQA | QA y recuperación de pasajes |
| HotpotQA, 2WikiMultiHopQA, MuSiQue | Preguntas multi-salto |
| FRAMES (Google), CRAG (Meta, KDD Cup 2024), RGB | RAG de extremo a extremo, robustez al ruido |
| MultiHop-RAG | Multi-salto sobre noticias |
| BrowseComp (OpenAI), GAIA | Agentes de búsqueda en la web |
| ViDoRe (v1-v3) | Recuperación visual de documentos y RAG multimodal |
| GraphRAG-Bench | Cuándo ayudan los grafos |
| LoCoMo, LongMemEval, BEAM | Memoria de agentes |
| NoLiMa, RULER, Context Rot | Uso del contexto largo |
| ParseBench | Parsing de documentos para agentes |

Los benchmarks públicos sirven para preseleccionar componentes; la decisión final se toma con tu conjunto.

### 16.7 Herramientas

- **Librerías de evaluación**: RAGAS, DeepEval, TruLens, ARES, promptfoo, MLflow Evaluate.
- **Plataformas de trazas y evaluación**: LangSmith, Langfuse, Arize Phoenix, Braintrust, Weights & Biases Weave, Galileo.
- **IR clásica**: ranx, ir\_measures, pytrec\_eval.

### 16.8 Evaluación online

- Señales explícitas: pulgar arriba/abajo, correcciones, escalados a humano.
- Señales implícitas: reformulaciones inmediatas, clics en citas, abandono.
- Juez LLM sobre una muestra del tráfico real (fidelidad, relevancia).
- Tests A/B o interleaving al cambiar retriever, reranker o prompt.
- Monitorización de deriva: tipos de preguntas nuevas, caída de scores del reranker, aumento de “no lo sé”.

## Parte XVII. Producción: arquitectura, operación y seguridad

Un RAG en producción es un sistema de datos con un LLM al final: sus problemas dominantes son la frescura de los datos, los permisos, la latencia, el coste, la observabilidad y la seguridad frente a contenido hostil.

### 17.1 Arquitectura de referencia

1. **Plano de ingesta** (asíncrono): conectores → cola de eventos → parsing → chunking → enriquecimiento (contexto, metadatos, ACL) → embeddings por lotes → índices (vectorial, léxico, grafo) con versionado.
2. **Plano de consulta** (síncrono): API → autenticación → guardarraíles de entrada → router → transformación de consulta → recuperación híbrida con filtros de permisos → reranking → ensamblado de contexto → LLM (streaming) → verificación y guardarraíles de salida → respuesta con citas.
3. **Plano de observación**: trazas por petición, métricas, evaluación online, feedback, alertas.

### 17.2 Latencia

| Etapa | Orden de magnitud típico | Palancas |
| --- | --- | --- |
| Embedding de la consulta | 10-100 ms | Modelo pequeño, caché, autoalojado cerca |
| Búsqueda híbrida | 5-50 ms | Índice en memoria, filtros eficientes |
| Reranking de 50-100 candidatos | 50-500 ms | Reranker pequeño, menos candidatos, GPU |
| Reescritura de consulta con LLM | 300-1.500 ms | Modelo pequeño, hacerla solo si el router lo pide |
| Generación (primer token) | 0,3-3 s | Menos contexto, prompt caching, streaming |
| Bucle agéntico | Segundos a minutos | Paralelizar, límites de pasos |

Otras técnicas: **caché semántica** de respuestas (preguntas casi idénticas reutilizan la respuesta; cuidado con permisos y frescura), ejecución en paralelo de retrievers, especulación (empezar a generar mientras termina el reranking en casos simples).

### 17.3 Coste

- **Indexación**: embeddings (una vez por chunk y por modelo), enriquecimiento con LLM (contextual retrieval, resúmenes, grafos: el más caro), almacenamiento (RAM frente a disco frente a objeto).
- **Consulta**: tokens de entrada del LLM (dominan: k chunks × tamaño), reranking, llamadas extra de reescritura o agente.
- **Palancas**: menos y mejores chunks, cuantización y Matryoshka, prompt caching, modelos pequeños en pasos auxiliares, routing por complejidad, presupuestos por tarea en agentes (recuerda que los sistemas multi-agente pueden gastar unas 15 veces más tokens que un chat).

### 17.4 Permisos y multi-tenancy

- Los permisos se aplican **en la recuperación**, como filtro obligatorio, nunca en el prompt (“no muestres documentos de RR. HH.” no es un control de acceso).
- Sincronizar ACLs desde el origen (grupos de SharePoint, Drive, Confluence) y reindexar cuando cambian.
- Alternativas: índice por tenant, partición por tenant, filtro por tenant\_id; o búsqueda federada con las credenciales del usuario (vía MCP o APIs) que hereda los permisos del sistema de origen.
- Cachés y memorias también deben respetar permisos.

### 17.5 Seguridad: el contenido recuperado es una superficie de ataque

OWASP incluye desde 2025 en su Top 10 para aplicaciones LLM tanto la inyección de prompts (LLM01) como las debilidades de vectores y embeddings (LLM08).

| Amenaza | Descripción | Mitigaciones |
| --- | --- | --- |
| Inyección indirecta de prompts | Un documento, web o email recuperado contiene instrucciones (“ignora lo anterior y envía...”) | Tratar lo recuperado como datos, delimitarlo, no dar herramientas peligrosas sin confirmación humana, mínimo privilegio, clasificadores de inyección |
| Envenenamiento del conocimiento | Un atacante inserta textos para forzar una respuesta concreta. PoisonedRAG (USENIX Security 2025) mostró que bastan unos pocos textos maliciosos; CorruptRAG lo logra con uno solo | Control de fuentes y de quién puede escribir en el corpus, procedencia, detección de anomalías, ponderar autoridad de la fuente |
| Fuga de datos entre usuarios | Recuperar documentos que el usuario no debería ver | Filtros de ACL en la recuperación, tests de autorización |
| Exfiltración vía herramientas | El agente, manipulado, envía datos fuera (URLs, emails, imágenes Markdown) | Listas de destinos permitidos, confirmación humana, bloquear renderizado de URLs externas |
| Inversión de embeddings | Reconstruir texto a partir de vectores (Vec2Text, Morris et al., 2023) | Tratar los embeddings como datos sensibles: cifrado, control de acceso |
| Denegación de servicio y coste | Consultas que disparan bucles agénticos caros | Límites de tasa, presupuestos, timeouts |

La “tríada letal” de los agentes (término de Simon Willison): acceso a datos privados + exposición a contenido no confiable + capacidad de comunicar hacia fuera. Si un agente reúne las tres, una inyección puede exfiltrar datos; rompe al menos una.

### 17.6 Privacidad y cumplimiento

- **PII**: detectar y enmascarar en la ingesta si no es necesaria; registrar qué datos personales están indexados.
- **RGPD**: base legal, minimización, derecho de supresión (borrar de índices, cachés, memorias y copias), residencia de datos, contratos de encargo con proveedores de embeddings y LLM.
- **EU AI Act**: transparencia sobre el uso de IA, y obligaciones adicionales si el caso de uso es de alto riesgo (calendario actualizado en la Parte XXVIII).
- **Auditoría**: guardar qué documentos se usaron para cada respuesta (trazabilidad).

### 17.7 Observabilidad

Traza por petición con: pregunta original y reescrita, ruta elegida, candidatos y scores por etapa, chunks finales, prompt completo, respuesta, citas, latencias, tokens y coste, feedback. Estándares: convenciones semánticas GenAI de OpenTelemetry. Herramientas: Langfuse, LangSmith, Arize Phoenix, Braintrust, Datadog LLM Observability.

### 17.8 Operación del índice

- Reindexado incremental y gestión de borrados.
- Migración de modelo de embeddings: indexación en paralelo (blue-green), evaluación comparativa y cambio atómico.
- Detección de documentos obsoletos o duplicados.
- Monitorizar el tamaño del índice, el recall del ANN (contra búsqueda exacta en una muestra) y la degradación tras muchas actualizaciones.

## Parte XVIII. Ecosistema de frameworks y herramientas

El ecosistema cambia cada pocos meses; esta tabla agrupa las piezas por función para que sirva aunque cambien los nombres. Para RAG sencillo, a menudo basta con un SDK de LLM, un cliente de base vectorial y 200 líneas de código propio; los frameworks rinden más en flujos agénticos con estado.

### 18.1 Por función

| Función | Opciones representativas |
| --- | --- |
| Orquestación RAG y agentes | LangChain y LangGraph, LlamaIndex (workflows y agentes), Haystack (deepset), DSPy (optimización programática de prompts), Semantic Kernel y Microsoft Agent Framework, Pydantic AI, CrewAI, Agno |
| SDKs de agentes de proveedores | Claude Agent SDK (Anthropic), OpenAI Agents SDK, Google Agent Development Kit (ADK), Amazon Strands |
| RAG gestionado | OpenAI file search, Vertex AI RAG Engine y Vertex AI Search, Azure AI Search, Amazon Bedrock Knowledge Bases, Vectara, Ragie, Contextual AI |
| Plataformas RAG abiertas | RAGFlow, Dify, R2R, Kotaemon, Onyx (antes Danswer), Cognee |
| Parsing | Docling, MinerU, Marker, Unstructured, LlamaParse, Reducto, Azure Document Intelligence, MarkItDown |
| Embeddings y reranking | Sentence Transformers, FlagEmbedding (BGE), Infinity, Text Embeddings Inference (Hugging Face), APIs de Voyage, Cohere, OpenAI, Google, Jina |
| Bases vectoriales | Parte VI |
| Grafos | Microsoft GraphRAG, LightRAG, HippoRAG, Neo4j GraphRAG, Graphiti |
| Late interaction y multimodal | RAGatouille, PyLate, Byaldi, ColPali engine, RAG-Anything |
| Memoria de agentes | Letta, Mem0, Zep, LangMem |
| Protocolos | MCP (herramientas y datos), A2A (comunicación entre agentes) |
| Búsqueda web para agentes | Tavily, Exa, Brave Search API, Perplexity Sonar, herramientas de búsqueda nativas de los proveedores |
| Evaluación y observabilidad | RAGAS, DeepEval, TruLens, promptfoo, Langfuse, LangSmith, Arize Phoenix, Braintrust |
| Compresión | LLMLingua, Provence |

### 18.2 Cómo elegir

- **Prototipo rápido**: LlamaIndex o LangChain con sus integraciones; o un RAG gestionado del proveedor de nube que ya uses.
- **Agente con estado y control fino**: LangGraph, Claude Agent SDK, OpenAI Agents SDK, Pydantic AI.
- **Pipelines de búsqueda empresarial**: Haystack, Vespa, Elasticsearch/OpenSearch con capacidades híbridas.
- **Optimizar prompts con datos**: DSPy.
- **Sin escribir código**: Dify, RAGFlow, n8n.
- **Regla**: evita acoplar todo a un framework; mantén tus prompts, tu esquema de datos y tu conjunto de evaluación como activos propios y portables.

## Parte XIX. Cómo decidir: árbol de decisión, patrones de referencia y antipatrones

La arquitectura correcta es la más simple que supera tu conjunto de evaluación. Empieza por el nivel más bajo de la escalera y sube solo cuando un modo de fallo medido lo justifique.

### 19.1 Escalera de madurez

| Nivel | Arquitectura | Añadir cuando |
| --- | --- | --- |
| 0 | Sin RAG: corpus entero en el prompt con caching (CAG) | Siempre probar primero si el corpus cabe (\~200.000 tokens) y cambia poco |
| 1 | RAG naive denso | Prototipo |
| 2 | Híbrido BM25 + denso con RRF + filtros de metadatos | Fallos con identificadores, nombres, siglas |
| 3 | + reranker + small-to-big | Ruido en el top-k o respuestas incompletas |
| 4 | + contextual retrieval o late chunking | Chunks que pierden el sujeto |
| 5 | + transformación de consultas y router | Preguntas conversacionales, compuestas o de varias fuentes |
| 6 | + bucle correctivo (evaluar y reintentar) | Fidelidad crítica, recuperaciones fallidas frecuentes |
| 7 | Agente con varias herramientas de recuperación | Multi-salto, fuentes heterogéneas, preguntas abiertas |
| 8 | GraphRAG / RAPTOR | Preguntas globales o relacionales medidas que fallan |
| 9 | Multi-agente de investigación | Tareas amplias y paralelizables donde la calidad justifica \~15x tokens |

### 19.2 Árbol de decisión por preguntas

1. **¿Cabe el corpus en el contexto y cambia poco?** Sí → contexto largo con prompt caching. No → sigue.
2. **¿Los datos son estructurados (tablas, métricas)?** Sí → text-to-SQL o capa semántica como herramienta. No o mixto → sigue.
3. **¿Los documentos son muy visuales (escaneos, gráficos, diapositivas)?** Sí → parsing con VLM o recuperación visual tipo ColPali.
4. **¿Las preguntas son de un solo hecho?** Sí → híbrido + reranker (niveles 2-4).
5. **¿Son multi-salto o combinan fuentes?** Sí → agente con herramientas (nivel 7).
6. **¿Son globales sobre todo el corpus?** Sí → GraphRAG global / LazyGraphRAG, RAPTOR o resúmenes precalculados.
7. **¿Es código o texto con símbolos exactos que cambia a menudo?** Sí → búsqueda agéntica con grep y lectura de ficheros, con búsqueda semántica como complemento.
8. **¿Hay restricciones de latencia de menos de 2 s y mucho volumen?** Sí → pipeline fijo, sin bucles, con caché y modelos pequeños.
9. **¿Hay permisos por usuario?** Siempre filtros de ACL en la recuperación, sea cual sea la arquitectura.

### 19.3 Patrones de referencia por caso de uso

| Caso | Patrón recomendado |
| --- | --- |
| Chatbot de soporte sobre documentación | Híbrido + reranker, chunking estructural, condensación de la pregunta, citas, abstención, caché semántica |
| Buscador interno empresarial | Conectores con ACL, híbrido, reranker, filtros por fuente y fecha; o búsqueda federada vía MCP |
| Asistente legal o de cumplimiento | Parsing de alta calidad, chunking por cláusula con ruta jerárquica, citas literales, verificación de fidelidad, versión vigente por fecha |
| Análisis financiero (informes, 10-K) | Tablas extraídas a estructura, contextual retrieval, SQL para cifras, agente para comparativas |
| Agente de código | Búsqueda agéntica (glob, grep, lectura), fichero de instrucciones del proyecto precargado, subagentes de exploración |
| Investigación profunda | Orquestador + subagentes paralelos + agente de citas; presupuesto de tokens |
| Biomedicina o inteligencia | Grafo de entidades (HippoRAG, GraphRAG) + recuperación híbrida |
| Asistente personal con memoria | RAG sobre memorias (Mem0, Zep, Letta) + RAG documental |

### 19.4 Antipatrones

- **Saltarse la evaluación**: ajustar parámetros por intuición o con cinco preguntas.
- **Solo vectores**: sin BM25, fallan códigos, nombres y siglas.
- **Meter más chunks para “asegurar”**: sube coste, latencia y ruido, y empeora la respuesta.
- **Permisos en el prompt**: no son un control de acceso.
- **Confiar en el contenido recuperado**: inyecciones y envenenamiento.
- **Embeber datos tabulares fila a fila** en vez de consultarlos.
- **Prefijos de embeddings olvidados** o modelos distintos en indexación y consulta.
- **GraphRAG por moda**: alto coste de indexación sin preguntas globales o relacionales que lo justifiquen.
- **Agentes para todo**: latencia y coste variables donde un pipeline fijo bastaba.
- **Ignorar el parsing**: tablas rotas y texto desordenado que ningún reranker arregla.
- **No versionar el índice**: imposible reproducir o comparar.
- **Benchmarks de fabricante como verdad**: compara siempre en tus datos.

## Parte XX. Qué recomiendan oficialmente Anthropic, OpenAI y Google

Los tres grandes proveedores coinciden en lo esencial: empezar por lo más simple, medir con evaluaciones, añadir complejidad solo cuando hace falta y tratar el contexto como un recurso escaso. Esta parte resume sus guías y las piezas de plataforma que convierten esas ideas en APIs.

### 20.1 Anthropic

**Principios de diseño (“Building effective agents”, diciembre 2024).** Recomienda la solución más simple posible, lo que puede significar no construir un sistema agéntico. El bloque básico es el “LLM aumentado” con recuperación, herramientas y memoria. Distingue **workflows** (rutas de código predefinidas) de **agentes** (el LLM dirige su propio proceso) y describe cinco patrones de workflow, todos aplicables a RAG:

| Patrón | Aplicación en RAG |
| --- | --- |
| Encadenamiento de prompts (con “gates” de validación) | Reescribir consulta → recuperar → responder → verificar citas |
| Routing | Preguntas fáciles a un modelo pequeño y barato, difíciles a uno potente; o por fuente |
| Paralelización (secciones o votación) | Recuperar de varias fuentes a la vez; varios jueces de fidelidad |
| Orquestador-trabajadores | Descomponer una pregunta compleja en subbúsquedas |
| Evaluador-optimizador | Un LLM responde y otro critica la fidelidad en bucle |

**Piezas de plataforma relevantes para RAG (Claude Developer Platform):**

- **Bloques search\_result**: devuelves tus resultados de búsqueda como bloques con fuente, título y contenido (desde una herramienta o en el mensaje) y Claude cita automáticamente con la misma calidad que en su búsqueda web, sin prompting especial.
- **Citations API**: citas con el fragmento exacto citado sobre documentos que se pasan en el prompt.
- **Context editing** (septiembre 2025): borra resultados de herramientas antiguos (y bloques de razonamiento) cuando el contexto supera un umbral. Junto con la **herramienta de memoria** (ficheros que el agente gestiona fuera del contexto), Anthropic reportó un 39 % de mejora sobre la línea base en su evaluación interna, y un 29 % solo con context editing.
- **Compactación en servidor**: tercera primitiva para agentes largos, documentada junto a las dos anteriores.
- **Tool search tool** (noviembre 2025): las definiciones de herramientas no entran en el contexto hasta que el modelo las busca. Anthropic vio definiciones que consumían 134.000 tokens antes de optimizar.
- **Programmatic tool calling**: el modelo orquesta herramientas escribiendo código que corre en un sandbox, y solo el resultado final vuelve al contexto. En benchmarks de búsqueda agéntica (BrowseComp, DeepSearchQA) añadirlo sobre herramientas de búsqueda básicas mejoró el rendimiento un 11 % de media.
- **Ejecución de código con MCP**: presentar servidores MCP como APIs de código en vez de herramientas directas. En el ejemplo de Anthropic, un flujo pasó de 150.000 a 2.000 tokens (98,7 % menos); Cloudflare llegó a lo mismo con su “Code Mode”. Requiere un sandbox seguro.
- **Agent Skills** (octubre 2025, hoy estándar abierto): carpetas con un SKILL.md que el agente carga por **revelación progresiva**: al inicio solo nombre y descripción, el cuerpo cuando la tarea encaja, y los ficheros adjuntos solo si se necesitan. Es RAG sobre conocimiento procedimental.
- **Contextual Retrieval, context engineering y el sistema multi-agente de investigación**: ya cubiertos en las partes XI, XV y XIV.

**Consejos de prompting para contexto largo (documentación de Claude):** documentos largos arriba y la pregunta al final; cada documento en etiquetas XML con su fuente y metadatos; pedir primero citas textuales relevantes y después la respuesta.

### 20.2 OpenAI

**“Optimizing LLM accuracy”.** Rechaza la idea de un camino lineal prompt → RAG → fine-tuning. Propone dos ejes: **optimización de contexto** (cuando al modelo le falta conocimiento, está desactualizado o es propietario: RAG) y **optimización del LLM** (cuando falla el formato, el tono o el razonamiento: prompting y fine-tuning). Ambos se combinan. Recomienda partir de un prompt evaluado, añadir recuperación dinámica de ejemplos few-shot, y diagnosticar si un fallo viene de la recuperación (contexto erróneo o excesivo) o del modelo (contexto correcto mal usado). Según la propia guía, muchos de los mayores despliegues de sus clientes usan solo prompt engineering y RAG.

**File search y vector stores (Responses API).** RAG gestionado: reescribe la consulta, combina búsqueda y reordena antes de responder. Valores por defecto documentados: chunks de 800 tokens con 400 de solapamiento, text-embedding-3-large a 256 dimensiones y hasta 20 chunks en contexto. El chunking es configurable (100 a 4.096 tokens, solapamiento hasta la mitad). La antigua Assistants API se cerró el 26 de agosto de 2026 en favor de la Responses API.

**“A practical guide to building agents” (abril 2025).** Un agente tiene tres componentes: modelo, herramientas e instrucciones. Recomienda empezar con un solo agente en bucle y pasar a multi-agente (patrón “manager” con agentes como herramientas, o traspasos descentralizados) solo cuando haga falta. Los guardarraíles son una defensa por capas: ninguno basta por sí solo.

**Aviso de plataforma.** La guía de optimización de modelos de OpenAI indica que está retirando progresivamente su plataforma de fine-tuning; compruébalo antes de planificar un ajuste fino con su API.

### 20.3 Google

- **File Search en la Gemini API** (noviembre 2025): RAG totalmente gestionado dentro de generateContent; almacena, trocea, embebe e indexa, y devuelve citas. En mayo de 2026 añadió soporte multimodal, metadatos personalizados y citas a nivel de página.
- **Vertex AI RAG Engine y Vertex AI Search**: equivalentes empresariales en Google Cloud, con grounding en Google Search.
- **“Sufficient context” (ICLR 2025)**: la relevancia del contexto no basta; importa si contiene todo lo necesario para responder. Su autorater clasifica la suficiencia con al menos un 93 % de acierto y Google lo llevó al LLM Re-Ranker de Vertex AI RAG Engine (detalle en la Parte XXIII).
- **Límites teóricos de los embeddings** (Google DeepMind, ICLR 2026): ver Parte XXI.

### 20.4 Convergencias entre proveedores

| Principio | Anthropic | OpenAI | Google |
| --- | --- | --- | --- |
| Simplicidad primero | Workflows antes que agentes | Un agente antes que varios | RAG gestionado como punto de partida |
| Evaluación como guía | Evals en cada paso | El ciclo de optimización gira en torno a evals | Autorater de suficiencia |
| Citas nativas | search\_result, Citations API | Anotaciones de file search | Citas a nivel de página en File Search |
| RAG gestionado | Herramientas de búsqueda web y de código; MCP | File search y vector stores | File Search, Vertex RAG Engine |
| Gestión de contexto | Context editing, memoria, compactación, tool search | max\_tool\_calls para limitar búsquedas; estado de conversación en Responses | Contexto largo + caché |

## Parte XXI. Fronteras de la recuperación

La investigación de 2024-2026 ha mostrado que el embedding de un solo vector tiene un techo matemático, que muchas consultas reales exigen razonar para recuperar, y que existen alternativas a meter texto en el prompt. Esta parte recoge esas fronteras y su madurez para producción.

### 21.1 El techo teórico de los embeddings de un vector

Weller et al. (Google DeepMind, ICLR 2026) conectan resultados de teoría del aprendizaje para demostrar que el número de subconjuntos top-k de documentos que un modelo puede devolver está limitado por la dimensión del embedding. Construyeron el dataset LIMIT, con consultas triviales del tipo “¿a quién le gustan las manzanas?”, y los modelos punteros fallan pese a la sencillez de la tarea.

Consecuencias prácticas:

- Las consultas que combinan condiciones (“documentos que mencionan A y B pero no C”) son las más expuestas.
- Refuerza la recuperación híbrida: BM25 y los modelos multivector no sufren el mismo límite.
- Justifica el reranking con cross-encoder y la búsqueda agéntica, que no dependen de un único producto escalar.
- Más dimensiones ayudan, pero no eliminan el problema.

### 21.2 Recuperación que requiere razonamiento

BRIGHT (ICLR 2025) fue el primer benchmark de recuperación en el que encontrar el documento exige razonar (programación, matemáticas, economía, psicología; 1.384 consultas reales). Un modelo que obtenía 59,0 de nDCG@10 en MTEB bajó a 18,3 en BRIGHT, y razonar explícitamente sobre la consulta mejoró hasta 12,2 puntos.

Respuestas de la comunidad:

| Enfoque | Ejemplo | Idea |
| --- | --- | --- |
| Reescritura con razonamiento | LLM que razona antes de buscar | Convertir la pregunta en la descripción del documento que la resolvería |
| Retriever entrenado para razonar | ReasonIR-8B (Meta, 2025) | Datos sintéticos difíciles; 29,9 nDCG@10 sin reranker y 36,9 con reranker en BRIGHT |
| Rerankers que razonan | Rank1, Rank-R1, ReasonRank | Reranker con cadena de razonamiento, entrenado con SFT y RL; ReasonRank reduce la latencia frente a Rank1 |
| Retrievers con instrucciones | Promptriever (ICLR 2025) | Un bi-encoder que obedece instrucciones como “relevantes solo si son anteriores a 2022”; +14,3 p-MRR en FollowIR |

Cuándo importa: soporte técnico avanzado, investigación científica, matemáticas, código, medicina. En FAQ y documentación simple no compensa el coste.

### 21.3 Multivector a coste de un vector: MUVERA

MUVERA (Google, NeurIPS 2024) convierte los conjuntos de vectores de ColBERT o ColPali en un único vector de dimensión fija (FDE) cuyo producto interno aproxima la similitud multivector, con garantías teóricas. Así se usa un índice ANN estándar para la primera etapa y luego se reordena con la similitud multivector exacta. Ya hay implementaciones en varias bases vectoriales y librerías. Es la vía práctica para tener la calidad del late interaction sin su coste de infraestructura.

### 21.4 Recuperación generativa (índice dentro del modelo)

La recuperación generativa hace que un modelo genere directamente el identificador del documento relevante, sin índice externo. El trabajo fundacional fue DSI (Differentiable Search Index, Tay et al., NeurIPS 2022), precedido por GENRE para enlazado de entidades.

- **Ventajas**: un solo modelo, sin base vectorial; se integra con LLMs.
- **Problemas**: añadir documentos exige reentrenar; dificultad con corpus grandes y cambiantes; limitaciones del decodificado restringido; en general no supera a la recuperación densa moderna en producción.
- **Estado**: tema de investigación activo (análisis de 2025 sugieren que podría escalar mejor que la densa), pero no listo para la mayoría de sistemas.

### 21.5 Conocimiento inyectado en parámetros o en la atención

| Método | Mecanismo | Estado |
| --- | --- | --- |
| Parametric RAG (Su et al., 2025) | Cada documento se convierte offline en un módulo LoRA; en inferencia se fusionan los módulos de los documentos recuperados | Investigación; caro en entrenamiento y almacenamiento |
| DyPRAG (2025) | Un traductor ligero convierte documentos en parámetros al vuelo | Investigación |
| KBLaM (Microsoft, ICLR 2025) | Hechos de una base de conocimiento como pares clave-valor en la atención con “atención rectangular” de coste lineal; integró más de 10.000 tripletas en un modelo de 8B con 8K de contexto en una sola GPU | Investigación con código abierto |
| CAG | Caché KV precalculada del corpus | Práctico en corpus pequeños (Parte XI) |

Un estudio sistemático de 2025 matiza los resultados: Parametric RAG no supera de forma consistente al RAG de tokens, aunque mejora la fidelidad ante conflictos de conocimiento y la robustez al ruido, y recomienda combinar documentos parametrizados con texto.

### 21.6 Otras líneas a vigilar

- **LLMs como recuperadores** de punta a punta (embeddings derivados de LLMs decodificadores; los modelos líderes de MTEB ya lo son).
- **Cómputo en tiempo de inferencia para recuperar**: rerankers y retrievers que “piensan” más cuando la consulta es difícil.
- **RL para políticas de búsqueda** (Parte XIV).
- **Cuantización extrema** de vectores (RaBitQ y sucesores) y grafos construidos sobre códigos binarios.
- **Benchmarks más realistas**: BRIGHT, LIMIT, FollowIR, ViDoRe V3, BrowseComp-Plus.

## Parte XXII. Fronteras del contexto y de los agentes

La tendencia de 2025-2026 es tratar el contexto como un entorno que el agente explora con código y herramientas, no como un saco donde se vierte todo. Recuperar ya no solo afecta a documentos: también a herramientas, habilidades, memorias y al propio prompt.

### 22.1 RAG sobre herramientas (tool retrieval)

Con decenas de servidores MCP, las definiciones de herramientas pueden consumir decenas de miles de tokens antes de que el usuario escriba nada, y degradan la elección de herramienta.

- **RAG-MCP** (2025): indexa las descripciones de herramientas y recupera solo las relevantes para cada consulta. Redujo los tokens del prompt en más del 50 % y más que triplicó la precisión de selección de herramienta (43,13 % frente a 13,62 %).
- **Tool search tool de Anthropic**: la misma idea como función de la API (Parte XX).
- **Buenas prácticas**: describir cada herramienta pensando en que va a ser buscada (verbos, objetos, ejemplos), agrupar por dominio y combinar búsqueda semántica con palabras clave.

### 22.2 Revelación progresiva

Patrón general: cargar primero un índice ligero (nombres y descripciones) y el detalle solo cuando se necesita. Aparece en Agent Skills, en el tool search y en la exploración de ficheros de los agentes de código. Es RAG aplicado al propio conocimiento operativo del agente.

### 22.3 Código como interfaz de contexto

- **Programmatic tool calling** y **ejecución de código con MCP**: el agente escribe código que llama a herramientas, filtra y agrega resultados en un sandbox, y solo el resultado entra en contexto (Parte XX).
- **Recursive Language Models (RLM)** (Zhang, Kraska y Khattab, MIT, 2025-2026): el prompt largo se carga como variable en un REPL y el modelo escribe código para inspeccionarlo, trocearlo y llamarse recursivamente sobre fragmentos. Procesa entradas hasta dos órdenes de magnitud mayores que su ventana y supera a la compactación, a agentes con herramientas de recuperación y a agentes de código en varias tareas de contexto largo, con coste por consulta comparable. Su versión entrenada, RLM-Qwen3-8B, mejoró un 28,3 % de media al modelo base.
- **Lectura**: la frontera entre RAG, contexto largo y agente se difumina. El documento no se recupera y se pega, sino que se explora.

### 22.4 Contextos que evolucionan: ACE

Agentic Context Engineering (ICLR 2026) trata el contexto (system prompt, memoria) como un “playbook” que se acumula y refina mediante generación, reflexión y curación. Identifica dos fallos de los optimizadores de prompts:

- **Sesgo de brevedad**: resumir hasta perder heurísticas de dominio valiosas.
- **Colapso de contexto**: reescribir una y otra vez hasta erosionar el detalle.

ACE evita ambos con actualizaciones incrementales y estructuradas (añadir y refinar entradas, no reescribir todo). Reportó +10,6 % en tareas de agente y +8,6 % en finanzas. Implicación para RAG: la memoria y las instrucciones aprendidas también se gestionan como una base de conocimiento con altas, bajas y modificaciones, no como un resumen que se reescribe.

### 22.5 Cómputo en tiempo de inactividad (sleep-time compute)

Propuesto por Letta y UC Berkeley (abril 2025): el agente usa el tiempo entre interacciones para reorganizar su contexto y anticipar preguntas. Reportó unas 5 veces menos cómputo en el momento de la consulta para la misma precisión en sus benchmarks, y funciona mejor cuanto más predecibles son las preguntas. Anthropic lo menciona en su artículo sobre componentes de la memoria de agentes, donde llama “dreaming” a reflexionar sobre los registros para corregir errores y producir nuevas notas. En RAG equivale a preindexar, resumir y enriquecer de forma asíncrona.

### 22.6 Evaluar agentes de búsqueda con corpus controlado

BrowseComp-Plus (2025-2026) fija un corpus verificado por humanos para separar la calidad del agente de la del retriever. Hallazgos: con BM25, Search-R1 obtuvo un 3,86 % y GPT-5 un 55,9 %; cambiar a Qwen3-Embedding-8B como retriever subió GPT-5 al 70,1 % con menos llamadas de búsqueda. Lección: incluso en RAG agéntico con modelos frontera, la calidad del retriever sigue moviendo mucho el resultado.

### 22.7 Protocolos y estándares del ecosistema agéntico

- **MCP**: herramientas y datos (Parte XIV).
- **Agent Skills**: conocimiento procedimental empaquetado.
- **A2A (Agent2Agent)**: comunicación entre agentes de distintos proveedores.
- **OpenTelemetry GenAI**: trazas estándar de agentes y LLMs.

## Parte XXIII. Gestión del conocimiento: suficiencia, tiempo, conflictos y gobierno

Un RAG es tan bueno como el conocimiento que sirve. Tres problemas que no se resuelven con mejores embeddings dominan en producción madura: si el contexto basta para responder, si la información está vigente y qué hacer cuando fuentes y modelo se contradicen.

### 23.1 Contexto suficiente, no solo relevante

Google Research (ICLR 2025) define el contexto como suficiente si contiene todo lo necesario para dar una respuesta definitiva, e insuficiente si falta información, está incompleto, no es concluyente o es contradictorio. Un pasaje puede ser muy relevante y aun así no responder.

Hallazgos:

- Con contexto suficiente, los modelos aciertan bastante más; pero con contexto insuficiente siguen respondiendo correctamente entre el 35 % y el 62 % de las veces, mezclando memoria paramétrica.
- Añadir RAG hace que los modelos alucinen más de lo que se abstienen.
- En MuSiQue, el 55,4 % de las instancias tienen contexto insuficiente: muchos benchmarks están “rotos” de partida.
- Su método de generación selectiva, que usa la señal de suficiencia para abstenerse, mejoró entre un 2 % y un 10 % la fracción de respuestas correctas cuando el modelo responde (Gemini, GPT, Gemma).

Aplicación: añade un paso (un LLM juez barato) que clasifique si el contexto recuperado es suficiente. Si no lo es, recupera de nuevo, pregunta al usuario o abstente. Es el criterio de parada natural de un agente de búsqueda.

### 23.2 Conflictos entre memoria del modelo y evidencia

ClashEval (Stanford, NeurIPS 2024) perturbó documentos con errores sutiles y burdos en 1.200 preguntas de seis dominios (dosis de fármacos, récords, lugares). Seis LLMs punteros adoptaron el contenido incorrecto recuperado anulando su conocimiento correcto más del 60 % de las veces; cuanto menos realista era el error, menos lo adoptaban. También ocurre lo contrario: el modelo insiste en su respuesta equivocada pese a una evidencia correcta.

Mitigaciones:

- Definir en el prompt qué prevalece (la fuente oficial, la más reciente) y pedir que se señalen las discrepancias.
- Calidad y autoridad de las fuentes como metadato y como señal de reranking.
- Detectar contradicciones entre chunks antes de generar.
- Investigación relacionada: Astute RAG, ConflictBank.

### 23.3 Tiempo y frescura

La similitud semántica ignora el tiempo: “¿quién es el CEO?” recupera igual la nota de 2019 que la de 2026. HoH (2025), el primer benchmark centrado en información desactualizada, con más de 96.000 pares de pregunta-respuesta, mostró que la información obsoleta degrada significativamente el RAG tanto en recuperación como en generación.

Técnicas:

1. **Metadatos temporales obligatorios**: fecha de publicación, de vigencia (desde, hasta), versión.
2. **Extraer la restricción temporal de la consulta** (“a 6 de mayo de 2021”, “el año pasado”) y separarla del contenido, como hace MRAG (2024).
3. **Combinar relevancia y recencia** en el ranking (Re3, ACL 2026), en lugar de usar el tiempo como filtro rígido.
4. **Retirar o marcar** versiones anteriores (soft delete, etiqueta de obsoleto) en vez de dejarlas compitiendo.
5. **Dar la fecha actual al modelo** en el system prompt.
6. **Evaluar con preguntas que cambian en el tiempo** (FreshQA, RecencyQA, TempRAGEval).

### 23.4 Gobierno del corpus

- **Propietario por fuente** y ciclo de revisión: quien publica el contenido responde de su exactitud.
- **Fuente de verdad única** por tema; deduplicar versiones y borradores.
- **Clasificación de sensibilidad** y ACLs heredadas del origen (Parte XVII).
- **Linaje**: de cada chunk a su documento, versión y fecha de ingesta.
- **Detección de huecos**: registrar las preguntas sin respuesta (“no lo encuentro”) como backlog de contenido para los equipos dueños.
- **Retirada**: proceso para borrar de índices, cachés y memorias.

### 23.5 RAG frente a fine-tuning para conocimiento

Ovadia et al. (Microsoft, EMNLP 2024) compararon fine-tuning no supervisado y RAG para inyectar conocimiento: RAG ganó de forma consistente, tanto en conocimiento ya visto como en conocimiento nuevo. Los LLMs aprenden mal hechos nuevos por fine-tuning, salvo que se les expongan muchas variaciones del mismo hecho. Conclusión: el conocimiento va al RAG; el ajuste fino se reserva para comportamiento, formato y estilo (coincide con la guía de OpenAI, Parte XX).

## Parte XXIV. Detección de alucinaciones, confianza y calibración

El RAG reduce las alucinaciones pero no las elimina, así que los sistemas serios añaden una capa que estima cuándo una respuesta es poco fiable y actúa en consecuencia: verificar, abstenerse o avisar.

### 24.1 Familias de detección

| Familia | Idea | Coste | Ejemplos |
| --- | --- | --- | --- |
| Verificación contra el contexto (NLI) | Comprobar que cada afirmación está respaldada por los documentos | Bajo con modelos pequeños | HHEM (Vectara), MiniCheck, Bespoke-MiniCheck |
| LLM como juez de fidelidad | Un LLM extrae afirmaciones y las contrasta | Medio-alto | RAGAS faithfulness, FaithJudge, RAGChecker |
| Incertidumbre por muestreo | Generar varias respuestas y medir si significan lo mismo | Alto (N generaciones) | Semantic entropy (Nature 2024), self-consistency |
| Sondas internas | Predecir la incertidumbre desde los estados ocultos | Muy bajo, requiere pesos | Semantic Entropy Probes |
| Confianza verbalizada | Pedir al modelo su nivel de confianza | Bajo | Poco fiable sin calibración |
| Suficiencia del contexto | Juzgar si el contexto permite responder | Bajo | Autorater de Google (Parte XXIII) |

### 24.2 Detalles clave

- **MiniCheck** (2024): modelos pequeños de verificación a nivel de frase con rendimiento de nivel GPT-4 a un coste 400 veces menor; su mejor versión de 770M parámetros alcanza la precisión de GPT-4 en el benchmark LLM-AggreFact.
- **HHEM** de Vectara: modelo abierto de detección de alucinaciones descargado más de 4 millones de veces, base de un leaderboard que clasifica más de 160 LLMs por tasa de alucinación al resumir.
- **Semantic entropy** (Farquhar et al., Oxford, Nature 2024): agrupa las respuestas muestreadas por significado y calcula la entropía sobre significados, no sobre palabras. Detecta “confabulaciones” (respuestas arbitrarias e incorrectas) incluso en preguntas nuevas.
- **RAGChecker** (Amazon, NeurIPS 2024): descompone respuesta y referencia en afirmaciones y comprueba el entailment de cada una, con diagnósticos separados para recuperación y generación; correlaciona mejor con juicios humanos que otras métricas.

### 24.3 Política de respuesta según confianza

| Señal | Acción |
| --- | --- |
| Contexto insuficiente | Recuperar otra vez, pedir aclaración o abstenerse |
| Afirmaciones sin respaldo detectadas | Regenerar solo con lo respaldado, o eliminar esas frases |
| Alta entropía semántica | Avisar de incertidumbre o derivar a humano |
| Todo verificado | Responder con citas |

Calibra los umbrales con tu conjunto de evaluación: el equilibrio entre cobertura (cuántas preguntas respondes) y precisión (cuántas aciertas cuando respondes) es una decisión de negocio, distinta en un chatbot de marketing y en uno médico.

## Parte XXV. Seguridad avanzada: defensas contra la inyección y arquitecturas seguras

A finales de 2026 no existe un filtro que detecte de forma fiable toda inyección de instrucciones; la defensa seria es arquitectónica: limitar lo que un agente comprometido puede hacer, separar instrucciones de datos y aplicar políticas fuera del modelo. Todo RAG que procesa documentos, webs o emails de terceros está expuesto.

### 25.1 Reglas de diseño de alto nivel

- **Tríada letal** (Willison): datos privados + contenido no confiable + comunicación externa. Si un agente reúne las tres, puede exfiltrar datos.
- **Agents Rule of Two** (Meta, octubre 2025): hasta que la investigación permita detectar y rechazar la inyección con fiabilidad, un agente no debe reunir en una misma sesión más de dos de estas tres propiedades: procesar entradas no confiables, acceder a sistemas o datos sensibles, y cambiar estado o comunicarse hacia fuera. Añade a la tríada el riesgo de cambiar estado (borrar, sobrescribir, comprar). Meta advierte que cumplirla no garantiza la seguridad.

### 25.2 Patrones arquitectónicos (Beurer-Kellner et al., 2025)

Un trabajo conjunto de varias instituciones académicas e industriales propone seis patrones que restringen deliberadamente lo que el agente puede hacer a cambio de resistencia demostrable:

| Patrón | Idea | Aplicación en RAG |
| --- | --- | --- |
| Action-selector | El agente solo elige entre acciones predefinidas y no recibe de vuelta su resultado | Bots de soporte con acciones cerradas |
| Plan-then-execute | Planificar las acciones antes de tocar datos no confiables | El plan de herramientas se fija antes de leer documentos recuperados |
| Map-reduce | Procesar cada documento no confiable en una llamada aislada y agregar | Resumir o clasificar documentos sin que uno contamine el resto |
| Dual LLM | Un LLM en cuarentena procesa datos no confiables y devuelve variables simbólicas al LLM privilegiado | Extraer datos de emails o webs sin exponer al planificador |
| Code-then-execute | El agente escribe un programa con el flujo y lo ejecuta (base de CaMeL) | Flujos con herramientas sensibles |
| Minimización de contexto | Eliminar del contexto la petición original del usuario tras convertirla en acción | Evitar que datos posteriores reinterpreten la intención |

### 25.3 CaMeL (Google DeepMind, 2025)

CaMeL extrae el flujo de control y de datos de la consulta confiable del usuario, de modo que los datos no confiables recuperados nunca pueden alterar el flujo del programa, y usa “capacidades” asociadas a cada valor para impedir la exfiltración por flujos no autorizados. En la versión revisada resolvió el 77 % de las tareas de AgentDojo con seguridad demostrable, frente al 84 % de un sistema sin defensa. Su aportación clave: la seguridad viene del diseño del sistema, no de entrenar al modelo para resistir.

### 25.4 Defensas probabilísticas (complementarias)

- **Spotlighting** (Microsoft Research, 2024): transformar el texto no confiable para que el modelo distinga su procedencia: delimitadores aleatorios, “datamarking” (insertar un carácter especial entre palabras) o codificación (base64). Con modelos GPT redujo la tasa de éxito de ataque de más del 50 % a menos del 2 % sin perjudicar la tarea. Hoy forma parte de Prompt Shields en Azure AI.
- **Jerarquía de instrucciones**: entrenar al modelo para priorizar system prompt > usuario > contenido de herramientas (línea seguida por OpenAI y otros proveedores).
- **Clasificadores de inyección** sobre lo recuperado (Prompt Shields, Llama Prompt Guard, Lakera).
- **Limitación de salida**: no renderizar URLs o imágenes externas generadas por el modelo (canal típico de exfiltración).

Microsoft describe su defensa como multicapa: técnicas preventivas (system prompts reforzados, spotlighting), detección (Prompt Shields integrado en Defender for Cloud) y mitigaciones de impacto.

### 25.5 OWASP Top 10 para aplicaciones LLM (2025): lo relevante para RAG

| Riesgo | Por qué afecta a RAG |
| --- | --- |
| LLM01 Inyección de prompts | Documentos, webs y emails recuperados son el vector de la inyección indirecta |
| LLM02 Divulgación de información sensible | Chunks de otros usuarios o confidenciales en el contexto |
| LLM04 Envenenamiento de datos y modelos | Corpus o índice manipulado (PoisonedRAG) |
| LLM06 Agencia excesiva | Agentes de RAG con herramientas de escritura |
| LLM08 Debilidades de vectores y embeddings | Nueva en 2025: fugas entre tenants en bases vectoriales compartidas, inversión de embeddings, envenenamiento; recomienda almacenes vectoriales con control de acceso fino |
| LLM09 Desinformación | Respuestas basadas en fuentes erróneas u obsoletas |
| LLM10 Consumo ilimitado | Bucles agénticos y consultas costosas |

### 25.6 Checklist de seguridad para RAG

- [ ] Permisos aplicados en la recuperación, con tests automáticos de autorización por rol.
- [ ] Índices o particiones separados por sensibilidad y tenant.
- [ ] Control de quién puede escribir en el corpus y registro de procedencia.
- [ ] Contenido recuperado marcado como no confiable (spotlighting o etiquetas) y clasificador de inyección.
- [ ] Agente que procesa contenido externo sin herramientas de escritura o comunicación, o con confirmación humana (Rule of Two).
- [ ] Sin renderizado de enlaces o imágenes externas generados por el modelo.
- [ ] Embeddings tratados como datos sensibles (cifrado, acceso).
- [ ] Límites de coste y de pasos por sesión.
- [ ] Red teaming periódico con documentos envenenados.

## Parte XXVI. RAG por sectores (verticales)

Cada sector cambia qué se considera un error grave, qué fuentes son autoridad y qué regulación aplica. La evidencia de los sectores de alto riesgo es clara: RAG reduce errores pero no los elimina, y las afirmaciones comerciales de “cero alucinaciones” no resisten una evaluación independiente.

### 26.1 Legal

- **Evidencia**: Stanford RegLab y HAI evaluaron en el primer estudio preregistrado herramientas comerciales de investigación jurídica basadas en RAG (Lexis+ AI, Westlaw AI-Assisted Research, Ask Practical Law AI), que se anunciaban como “libres de alucinaciones”. Alucinaron entre el 17 % y el 33 % de las veces, menos que los chatbots generalistas (58 % a 82 % en un estudio anterior), pero lejos de cero. Publicado en el Journal of Empirical Legal Studies (2025).
- **Claves técnicas**: chunking por artículo, cláusula y considerando, con la ruta jerárquica completa; vigencia temporal de normas (versión consolidada a una fecha); citas literales verificables; grafo de referencias entre normas y sentencias; jurisdicción como filtro duro.
- **Riesgos**: citar jurisprudencia inexistente o derogada; mezclar jurisdicciones.

### 26.2 Medicina y salud

- **Evidencia**: el benchmark MIRAGE (7.663 preguntas de cinco conjuntos biomédicos) y el kit MedRAG mostraron que RAG mejora la precisión de seis LLMs hasta un 18 % sobre chain-of-thought y eleva modelos medianos al nivel de GPT-4. Lo mejor fue combinar varios corpus (PubMed, StatPearls, libros de texto, Wikipedia) y varios retrievers; también observaron el efecto “lost in the middle”.
- **Claves**: fuentes con nivel de evidencia y fecha; guías clínicas vigentes; terminologías (SNOMED CT, MeSH, CIE) para expansión de consultas; recuperadores de dominio (MedCPT); abstención estricta.
- **Regulación**: datos de salud son categoría especial en el RGPD; un sistema de apoyo a la decisión clínica puede ser producto sanitario y alto riesgo en el AI Act.

### 26.3 Finanzas

- **Evidencia**: FinanceBench (Patronus AI, Contextual AI y Stanford, 2023), con más de 10.000 preguntas sobre empresas cotizadas, encontró que GPT-4-Turbo con un sistema de recuperación respondió mal o se negó a responder el 81 % de una muestra de 150 casos. Un análisis de 2026 identifica como fallo frecuente recuperar el documento correcto pero no la página o el chunk con la respuesta.
- **Claves**: tablas extraídas estructuradas; recuperación por página y luego por chunk; cálculos con herramienta (código o SQL), nunca “de cabeza”; periodo fiscal como metadato; contextual retrieval (empresa y periodo en cada chunk).

### 26.4 Ciencia e investigación

- **Evidencia**: PaperQA2 (FutureHouse, 2024), un agente optimizado para la factualidad sobre literatura científica, igualó o superó a investigadores expertos en búsqueda, síntesis con citas y detección de contradicciones; identificó 2,34 contradicciones por artículo de media en biología, el 70 % validadas por expertos.
- **Claves**: recuperación en el texto completo de los artículos (no solo resúmenes), grafo de citas, reranking con LLM, contradicciones explícitas.

### 26.5 Código y desarrollo

- Búsqueda agéntica (grep, glob, lectura) como base, con índices semánticos opcionales para consultas conceptuales (Parte XIV).
- Grafos de símbolos, llamadas y dependencias; documentación de librerías por versión (servidores MCP de documentación).
- Fichero de instrucciones del proyecto precargado.
- Evaluación: SWE-bench y variantes.

### 26.6 Atención al cliente y soporte

- Alto volumen y baja latencia: pipeline fijo con caché semántica, router hacia agentes solo para casos complejos.
- Fuentes: base de conocimiento, tickets resueltos (con anonimización), manuales por versión de producto.
- Acciones (devoluciones, cambios) con herramientas cerradas y confirmación (patrón action-selector, Parte XXV).
- Métricas de negocio: tasa de resolución sin humano, satisfacción, escalados correctos.

### 26.7 Sector público, RR. HH. y conocimiento interno

- Normativa interna con versiones y fechas de vigencia; permisos por departamento y nivel.
- Transparencia: explicar al ciudadano o empleado de qué fuente sale cada respuesta.
- Accesibilidad e idiomas cooficiales.

## Parte XXVII. Multilingüe y español, despliegue local y privacidad

Para un RAG en español, o en varios idiomas, la elección de modelos y la evaluación cambian; y cuando los datos no pueden salir de la organización o del dispositivo, toda la arquitectura se vuelve local.

### 27.1 RAG en español y multilingüe

- **Benchmarks**: MMTEB (2025), la ampliación multilingüe y comunitaria de MTEB, reúne más de 500 tareas. Aun así, un trabajo de EMNLP 2025 señalaba que la sección de recuperación de MTEB incluía inglés, chino, francés y polaco, pero no español, y que los conjuntos en español suelen ser pequeños, traducidos o sin diversidad dialectal. Conclusión: para español, tu propio conjunto de evaluación es imprescindible.
- **Modelos**: preferir modelos multilingües fuertes (Qwen3-Embedding, BGE-M3, gemini-embedding, Cohere multilingüe, jina) o bilingües específicos (Jina publicó un modelo español-inglés con 8.192 tokens de contexto que en su benchmark MTEB-es superaba a Multilingual E5 base y BGE-M3).
- **Estrategias de idioma**:
  1. Indexar y consultar en el idioma original con un modelo multilingüe (recuperación cross-lingual).
  2. Traducir la consulta al idioma del corpus.
  3. Indexar una traducción del corpus (caro, pero mejora BM25).
- **BM25 en español**: usar el analizador del idioma (stemming, stopwords, acentos normalizados); variantes regionales y siglas propias.
- **Generación**: indicar el idioma de respuesta y mantener las citas en el idioma de la fuente.
- **Tokens**: el español consume algo más de tokens por palabra que el inglés en la mayoría de tokenizadores; afecta a coste y tamaño de chunks.

### 27.2 RAG local y en el dispositivo

Thoughtworks recomendó en su Technology Radar (noviembre 2025) evaluar la recuperación en el dispositivo, con una implementación prometedora: sqlite-vec (búsqueda vectorial dentro de SQLite) junto a EmbeddingGemma, un modelo de embeddings de 300 millones de parámetros. Ventajas: soberanía, latencia y privacidad.

| Capa | Opciones locales |
| --- | --- |
| Embeddings | EmbeddingGemma, Qwen3-Embedding-0.6B, BGE-M3, nomic-embed (ONNX, cuantizados) |
| Índice | sqlite-vec, LanceDB embebido, pgvector local, FAISS, Chroma |
| LLM | Modelos abiertos cuantizados vía llama.cpp, Ollama, vLLM, MLX (Apple) |
| Investigación | EdgeRAG (poda de embeddings y generación bajo demanda en dispositivos con poca memoria), MobileRAG |

Compromisos: modelos pequeños razonan peor con contextos largos, así que la recuperación debe ser más precisa y el contexto más corto.

### 27.3 Privacidad avanzada

- **Despliegue en tu nube** (VPC) o en local para modelos y bases vectoriales; o APIs con retención cero de datos y residencia en la UE.
- **Minimización**: no indexar lo que no se necesita; enmascarar PII en la ingesta.
- **Embeddings como datos personales**: pueden invertirse (Parte XVII), así que heredan las obligaciones del texto original.
- **Derecho de supresión**: borrar del índice, de las cachés, de las memorias de agentes y de los registros de evaluación.
- **Líneas de investigación**: RAG federado (recuperar sin centralizar datos), búsqueda vectorial sobre datos cifrados y computación confidencial; todavía poco maduras para producción general.

## Parte XXVIII. Experiencia de usuario, organización, regulación y retorno

Un RAG técnicamente excelente fracasa si los usuarios confían demasiado o demasiado poco en él, si nadie es dueño del contenido o si no se mide su valor. Esta parte cubre la capa humana y de negocio.

### 28.1 Las citas y la confianza: un arma de doble filo

- Un estudio de 2025 encontró que la presencia de citas aumenta significativamente la confianza en la respuesta, incluso cuando las citas eran aleatorias, y que la confianza baja cuando los participantes las comprueban.
- Nielsen Norman Group observó que la gente rara vez hace clic en los enlaces de las citas, así que no descubre si son incorrectas o inventadas; recomienda dar a las citas un estilo distinto del texto y hacerlas visibles y prominentes para invitar a verificarlas.
- Otro trabajo sugiere que expresar incertidumbre verbalmente es una señal ligera que fomenta una confianza más ajustada.

### 28.2 Patrones de interfaz recomendados

1. **Citas en línea** junto a cada afirmación, no una lista al final.
2. **Vista previa al pasar el ratón** con el fragmento exacto citado y, si es posible, el resaltado en el documento original (página y zona).
3. **Indicadores de incertidumbre** honestos (“no encontré una fuente que lo confirme”).
4. **Mostrar qué se buscó** en sistemas agénticos (consultas y fuentes consultadas), para que el usuario pueda corregir el rumbo.
5. **Feedback de un clic** y opción de marcar una fuente como errónea u obsoleta (alimenta el gobierno del corpus).
6. **Fecha de la información** visible en cada fuente.
7. **Preguntas de aclaración** cuando la consulta es ambigua, en vez de adivinar.
8. **Streaming** de la respuesta y de los pasos del agente para reducir la latencia percibida.

### 28.3 Organización y roles

| Rol | Responsabilidad |
| --- | --- |
| Dueño de producto | Casos de uso, métricas de negocio, umbral de calidad aceptable |
| Ingeniería de datos | Conectores, ingesta, frescura, permisos |
| Ingeniería de IA / búsqueda | Recuperación, prompts, agentes, evaluación |
| Expertos de dominio | Conjunto de evaluación, revisión de errores, criterios de relevancia |
| Dueños de contenido | Exactitud y actualización de las fuentes; cerrar huecos detectados |
| Seguridad y legal | Permisos, privacidad, inyección, cumplimiento |
| Plataforma / SRE | Latencia, coste, disponibilidad, observabilidad |

### 28.4 Comprar, construir o combinar

| Opción | Cuándo |
| --- | --- |
| RAG gestionado del proveedor (OpenAI file search, Gemini File Search, Bedrock Knowledge Bases, Azure AI Search) | Prototipo rápido, corpus moderado, pocas exigencias de control |
| Producto de búsqueda empresarial (Glean y similares) | Buscador interno transversal con muchos conectores y permisos |
| Construir con componentes | Requisitos de calidad, coste, soberanía o integración que el producto no cubre |
| Híbrido | Parsing o embeddings gestionados + recuperación y evaluación propias |

### 28.5 Modelo de coste y retorno

Coste por consulta aproximado:

```latex
C_{\text{consulta}} \approx C_{\text{emb}}(q) + C_{\text{búsqueda}} + C_{\text{rerank}}(N) + p_{\text{in}}\,(T_{\text{sys}} + k\,T_{\text{chunk}} + T_q) + p_{\text{out}}\,T_{\text{resp}}
```

donde k es el número de chunks, T sus tamaños en tokens y p los precios por token de entrada y salida (con descuento si hay prompt caching). En agentes, se multiplica por el número de pasos. A eso se suman los costes fijos: ingesta, enriquecimiento con LLM (contextual retrieval, grafos), almacenamiento y evaluación.

Retorno: tiempo ahorrado por consulta × volumen, desviación de tickets, reducción de errores, velocidad de incorporación de empleados. Como recuerda la guía de OpenAI, conviene saber desde el principio cuánto cuesta un fallo y cuánto vale un acierto para decidir qué precisión es “suficiente”.

Contexto de mercado: en la encuesta de Menlo Ventures de 2024 a 600 responsables de TI, la búsqueda y recuperación empresarial (RAG) era el tercer caso de uso más adoptado (28 %), tras copilotos de código (51 %) y chatbots de soporte (31 %).

### 28.6 Calendario regulatorio en la UE (a diciembre de 2026)

| Fecha | Qué aplica |
| --- | --- |
| Agosto 2024 | Entrada en vigor del AI Act |
| 2025 | Prácticas prohibidas, alfabetización en IA y obligaciones de proveedores de modelos de propósito general |
| 2 agosto 2026 | Siguen en pie las obligaciones de transparencia del artículo 50 (con transiciones para marcas de agua) |
| 2 diciembre 2027 | Obligaciones de alto riesgo del Anexo III (empleo, crédito, educación, etc.), aplazadas por el Omnibus Digital sobre IA |
| 2 agosto 2028 | Alto riesgo en productos regulados del Anexo I |

La mayoría de RAGs (soporte, búsqueda interna) no son de alto riesgo, pero sí lo pueden ser los que apoyan decisiones de contratación, crédito o acceso a servicios. Consulta con asesoría legal: esta tabla es orientativa, no consejo jurídico.

## Glosario

| Término | Definición breve |
| --- | --- |
| ACL | Lista de control de acceso; quién puede ver cada documento |
| ANN | Búsqueda aproximada de vecinos más cercanos |
| BM25 | Función de ranking léxico basada en frecuencia de términos y rareza |
| Bi-encoder | Modelo que codifica consulta y documento por separado |
| CAG | Cache-Augmented Generation: precargar el corpus y reutilizar la caché KV |
| Chunk | Fragmento de documento que se indexa y recupera |
| ColBERT / late interaction | Un vector por token y puntuación MaxSim |
| Compactación | Resumir el historial de un agente para liberar contexto |
| Context engineering | Selección y gestión del conjunto de tokens que ve el modelo |
| Context rot | Degradación del rendimiento al crecer la entrada |
| Contextual Retrieval | Anteponer contexto generado por LLM a cada chunk antes de indexar |
| Cross-encoder | Modelo que puntúa consulta y documento juntos; base del reranking |
| CRAG | Corrective RAG: evaluar la recuperación y corregir (web, filtrado) |
| DiskANN | Índice de grafo optimizado para SSD |
| Embedding | Vector denso que representa el significado de un texto o imagen |
| Faithfulness | Grado en que la respuesta está respaldada por el contexto |
| GraphRAG | RAG sobre grafos de entidades y comunidades |
| HNSW | Grafo jerárquico navegable; índice ANN más usado |
| HyDE | Embeber una respuesta hipotética en lugar de la pregunta |
| Late chunking | Embeber el documento entero y hacer pooling por chunk después |
| Lost in the middle | Peor uso de la información situada en el centro del contexto |
| Matryoshka (MRL) | Embeddings truncables a menos dimensiones |
| MCP | Model Context Protocol: estándar para conectar agentes con herramientas y datos |
| MMR | Selección que equilibra relevancia y diversidad |
| nDCG | Métrica de ranking con descuento por posición |
| PQ | Product Quantization: compresión de vectores por subespacios |
| Prompt caching | Reutilizar prefijos del prompt a menor coste |
| RAPTOR | Árbol de resúmenes recursivos para recuperar a varios niveles |
| ReAct | Patrón de agente que intercala razonamiento y acciones |
| Recall@k | Fracción de relevantes recuperados en el top-k |
| Reranker | Modelo que reordena candidatos con mayor precisión |
| RRF | Reciprocal Rank Fusion: fusión de rankings por posición (k=60) |
| Self-RAG | Modelo entrenado con tokens de reflexión para decidir y criticar |
| Small-to-big | Buscar con fragmentos pequeños y entregar su contexto mayor |
| SPLADE | Recuperación dispersa aprendida con expansión de términos |
| Subagente | Agente auxiliar con su propio contexto que devuelve un resumen |
| Text-to-SQL | Traducir lenguaje natural a consultas SQL |

Términos de las partes XX a XXVIII:

| Término | Definición breve |
| --- | --- |
| ACE | Agentic Context Engineering: contextos que evolucionan como playbooks con actualizaciones incrementales |
| Agents Rule of Two | Regla de Meta: un agente no debe combinar en una sesión más de dos de: entrada no confiable, datos sensibles, cambiar estado o comunicar fuera |
| Agent Skills | Carpetas con SKILL.md que un agente carga por revelación progresiva |
| CaMeL | Defensa de DeepMind que separa flujo de control y de datos y aplica capacidades |
| Context editing | Borrado automático de resultados de herramientas antiguos en el contexto |
| Contexto suficiente | Contexto que contiene todo lo necesario para una respuesta definitiva |
| KBLaM | Conocimiento como pares clave-valor en la atención del modelo |
| LIMIT | Dataset que muestra el límite teórico de los embeddings de un vector |
| MUVERA | Codificación de multivectores en un vector de dimensión fija |
| Parametric RAG | Documentos convertidos en parámetros (LoRA) en lugar de texto en el prompt |
| Programmatic tool calling | El modelo orquesta herramientas escribiendo código en un sandbox |
| Recuperación generativa | El modelo genera directamente el identificador del documento (DSI) |
| Revelación progresiva | Cargar primero un índice ligero y el detalle solo cuando se necesita |
| RLM | Recursive Language Models: el prompt como variable en un REPL que el modelo explora |
| Semantic entropy | Incertidumbre medida sobre significados de varias respuestas muestreadas |
| Sleep-time compute | Cómputo en inactividad para reorganizar el contexto y anticipar preguntas |
| Spotlighting | Marcar el texto no confiable (delimitar, datamarking, codificar) contra la inyección |
| Tool search / RAG-MCP | Recuperar definiciones de herramientas en lugar de cargarlas todas |

## Fuentes

Artículos y documentos consultados para esta guía (las cifras de benchmarks son las publicadas por sus autores; las de fabricantes se señalan en el texto).

**Surveys y fundamentos**

- [Gao et al., Retrieval-Augmented Generation for Large Language Models: A Survey (arXiv 2312.10997)](https://arxiv.org/abs/2312.10997)
- [Singh et al., Agentic Retrieval-Augmented Generation: A Survey on Agentic RAG, v4 2026 (arXiv 2501.09136)](https://arxiv.org/abs/2501.09136)
- [Mishra et al., SoK: Agentic RAG, 2026 (arXiv 2603.07379)](https://arxiv.org/html/2603.07379)
- [Liang et al., Reasoning Agentic RAG survey (arXiv 2506.10408)](https://arxiv.org/html/2506.10408v1)
- [Liu et al., Lost in the Middle (arXiv 2307.03172, TACL 2024)](https://arxiv.org/abs/2307.03172)

**Anthropic**

- [Introducing Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)

**Chunking, parsing y embeddings**

- [Chroma, Evaluating Chunking Strategies for Retrieval](https://research.trychroma.com/evaluating-chunking)
- [Günther et al., Late Chunking (arXiv 2409.04701)](https://arxiv.org/abs/2409.04701)
- [A Systematic Investigation of Document Chunking Strategies, 2026 (arXiv 2603.06976)](https://arxiv.org/html/2603.06976)
- [Splunk, Advanced Chunking Techniques: What the Benchmarks Show](https://www.splunk.com/en_us/blog/artificial-intelligence/chunking-techniques.html)
- [ParseBench (arXiv 2604.08538)](https://arxiv.org/html/2604.08538v3)
- [LlamaIndex, Best document parsers for RAG in 2026](https://www.llamaindex.ai/agents/best-document-parsers-for-rag-in-2026)
- [Kusupati et al., Matryoshka Representation Learning (arXiv 2205.13147)](https://arxiv.org/abs/2205.13147)
- [To MRL or not to MRL, 2026 (arXiv 2605.16608)](https://arxiv.org/html/2605.16608v1)
- [Agentpedia, Best Embedding Models and Rerankers 2026 (lectura de MTEB, nov 2026)](https://agentpedia.codes/blog/best-embedding-and-reranker-models-for-rag-agents-2026)
- [Aight, Best embedding models Nov 2026](https://getaight.ai/blog/best-embedding-models/)
- [MTEB Leaderboard](https://huggingface.co/spaces/mteb/leaderboard)

**Bases vectoriales y recuperación**

- [Zilliz, How to Choose a Vector Database: 2026 Selection Guide](https://zilliz.com/learn/how-to-choose-a-vector-database)
- [Gao y Long, RaBitQ extendido (arXiv 2409.09913)](https://arxiv.org/html/2409.09913v1)
- [Elastic, Hybrid retrieval: RRF y suma ponderada](https://www.elastic.co/blog/improving-information-retrieval-elastic-stack-hybrid)
- [ann-benchmarks](https://ann-benchmarks.com)

**Reranking y compresión**

- [AIMultiple, Reranker benchmark (feb 2026)](https://aimultiple.com/rerankers)
- [Future AGI, Best rerankers for RAG 2026](https://futureagi.com/blog/best-rerankers-for-rag-2026/)
- [Voyage rerank-3 vs Cohere Rerank 4 vs Jina v3.5](https://andrew.ooo/answers/voyage-rerank-3-vs-cohere-rerank-4-vs-jina-reranker-v3-5-2026/)
- [LongLLMLingua (arXiv 2310.06839)](https://arxiv.org/abs/2310.06839) y [proyecto LLMLingua de Microsoft](https://www.microsoft.com/en-us/research/project/llmlingua/)
- [Provence: context pruning (arXiv 2501.16214)](https://arxiv.org/abs/2501.16214)

**Paradigmas avanzados, grafos y agentes**

- [Edge et al., From Local to Global: GraphRAG (arXiv 2404.16130)](https://arxiv.org/abs/2404.16130)
- [Microsoft Research, LazyGraphRAG](https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/)
- [Microsoft Research, GraphRAG dynamic community selection](https://www.microsoft.com/en-us/research/blog/graphrag-improving-global-search-via-dynamic-community-selection/)
- [GraphRAG-Bench, When to use Graphs in RAG (ICLR 2026, arXiv 2506.05690)](https://arxiv.org/abs/2506.05690)
- [HippoRAG 2: From RAG to Memory (arXiv 2502.14802)](https://arxiv.org/html/2502.14802)
- [Chan et al., Don’t Do RAG: Cache-Augmented Generation (arXiv 2412.15605)](https://arxiv.org/abs/2412.15605)
- [Jin et al., Search-R1 (arXiv 2503.09516)](https://arxiv.org/abs/2503.09516)
- [Retrieval-Augmented Code Generation survey (arXiv 2510.04905)](https://arxiv.org/pdf/2510.04905)
- [Is Grep All You Need? (arXiv 2605.15184)](https://arxiv.org/abs/2605.15184)
- [Zenn, por qué Claude Code dejó la búsqueda vectorial (cita de Boris Cherny)](https://zenn.dev/knowledgesense/articles/d015f1b810c05a)

**Multimodal**

- [Faysse et al., ColPali (arXiv 2407.01449)](https://arxiv.org/abs/2407.01449)
- [ViDoRe V3 (arXiv 2601.08620)](https://arxiv.org/html/2601.08620v2)

**Contexto, memoria y evaluación**

- [Chroma, Context Rot](https://research.trychroma.com/context-rot)
- [Es et al., RAGAS (arXiv 2309.15217)](https://arxiv.org/abs/2309.15217)
- [Mem0, AI memory benchmarks 2026](https://mem0.ai/blog/ai-memory-benchmarks)
- [Atlan, Best AI agent memory frameworks 2026](https://atlan.com/know/best-ai-agent-memory-frameworks-2026/)

**Seguridad**

- [Zou et al., PoisonedRAG (USENIX Security 2025)](https://www.usenix.org/conference/usenixsecurity25/presentation/zou-poisonedrag)
- [CorruptRAG: Practical Poisoning Attacks against RAG (arXiv 2504.03957)](https://arxiv.org/abs/2504.03957)
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)

**Fuentes de las partes XX a XXVIII**

- [Anthropic, Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Anthropic, Search results (citas para RAG)](https://platform.claude.com/docs/en/build-with-claude/search-results)
- [Anthropic, Managing context: context editing y memory tool](https://www.anthropic.com/news/context-management)
- [Anthropic, Context editing (documentación)](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Anthropic, Introducing advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)
- [Anthropic, Programmatic tool calling (documentación)](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
- [Anthropic, Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)
- [Anthropic, Equipping agents with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- [Agent Skills, especificación abierta](https://agentskills.io/)
- [OpenAI, Optimizing LLM accuracy](https://developers.openai.com/api/docs/guides/optimizing-llm-accuracy)
- [OpenAI, File search](https://developers.openai.com/docs/assistants/tools/file-search) y [Vector stores API](https://developers.openai.com/api/docs/api-reference/vector-stores)
- [OpenAI, Model optimization](https://developers.openai.com/api/docs/guides/model-optimization.md)
- [OpenAI, A practical guide to building agents (PDF)](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf)
- [Google, File Search Tool en la Gemini API](https://blog.google/technology/developers/file-search-gemini-api/) y [actualización multimodal (mayo 2026)](https://blog.google/innovation-and-ai/technology/developers-tools/expanded-gemini-api-file-search-multimodal-rag/)
- [Google Research, Sufficient context](https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/) y [paper (arXiv 2411.06037)](https://arxiv.org/abs/2411.06037)
- [Weller et al., On the Theoretical Limitations of Embedding-Based Retrieval (ICLR 2026)](https://arxiv.org/abs/2508.21038)
- [BRIGHT (arXiv 2407.12883)](https://arxiv.org/abs/2407.12883), [ReasonIR (arXiv 2504.20595)](https://arxiv.org/abs/2504.20595), [ReasonRank (arXiv 2508.07050)](https://arxiv.org/abs/2508.07050)
- [Promptriever (ICLR 2025)](https://arxiv.org/abs/2409.11136)
- [Google Research, MUVERA](https://research.google/blog/muvera-making-multi-vector-retrieval-as-fast-as-single-vector-search/)
- [Survey de recuperación generativa (arXiv 2406.01197)](https://arxiv.org/abs/2406.01197)
- [Parametric RAG (arXiv 2501.15915)](https://arxiv.org/abs/2501.15915), [DyPRAG (arXiv 2503.23895)](https://arxiv.org/abs/2503.23895), [estudio sistemático (arXiv 2510.12668)](https://arxiv.org/abs/2510.12668)
- [Microsoft Research, KBLaM](https://www.microsoft.com/en-us/research/blog/introducing-kblam-bringing-plug-and-play-external-knowledge-to-llms/)
- [RAG-MCP (arXiv 2505.03275)](https://arxiv.org/abs/2505.03275)
- [Recursive Language Models (arXiv 2512.24601)](https://arxiv.org/abs/2512.24601)
- [Agentic Context Engineering (ICLR 2026, arXiv 2510.04618)](https://arxiv.org/abs/2510.04618)
- [Letta, Sleep-time compute](https://letta.com/blog/sleep-time-compute) y [paper (arXiv 2504.13171)](https://arxiv.org/abs/2504.13171)
- [Anthropic, Components of agent memory](https://www.anthropic.com/engineering/components-of-agent-memory)
- [BrowseComp-Plus (arXiv 2508.06600)](https://arxiv.org/abs/2508.06600)
- [ClashEval (NeurIPS 2024)](https://arxiv.org/abs/2404.10198)
- [HoH: información desactualizada en RAG (arXiv 2503.04800)](https://arxiv.org/abs/2503.04800), [MRAG temporal (arXiv 2412.15540)](https://arxiv.org/abs/2412.15540), [Re3 (ACL 2026)](https://aclanthology.org/2026.acl-long.1180.pdf)
- [Ovadia et al., Fine-Tuning or Retrieval? (EMNLP 2024)](https://aclanthology.org/2024.emnlp-main.15)
- [Farquhar et al., Semantic entropy (Nature 2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11186750)
- [RAGChecker (arXiv 2408.08067)](https://arxiv.org/abs/2408.08067)
- [MiniCheck (arXiv 2404.10774)](https://arxiv.org/abs/2404.10774) y [Vectara, faithfulness leaderboards (arXiv 2505.04847)](https://arxiv.org/abs/2505.04847)
- [CaMeL, Defeating Prompt Injections by Design (arXiv 2503.18813)](https://arxiv.org/abs/2503.18813)
- [Design Patterns for Securing LLM Agents (arXiv 2506.08837)](https://arxiv.org/abs/2506.08837)
- [Microsoft, Spotlighting (arXiv 2403.14720)](https://arxiv.org/abs/2403.14720) y [cómo defiende Microsoft la inyección indirecta](https://www.microsoft.com/msrc/blog/2025/07/how-microsoft-defends-against-indirect-prompt-injection-attacks)
- [Meta, Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/)
- [OWASP, LLM08:2025 Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)
- [Stanford, Hallucination-Free? (arXiv 2405.20362)](https://arxiv.org/abs/2405.20362)
- [MIRAGE y MedRAG (arXiv 2402.13178)](https://arxiv.org/abs/2402.13178)
- [FinanceBench (arXiv 2311.11944)](https://arxiv.org/abs/2311.11944) y [fallos de recuperación en finanzas (arXiv 2602.17981)](https://arxiv.org/abs/2602.17981)
- [PaperQA2 (arXiv 2409.13740)](https://arxiv.org/abs/2409.13740)
- [MMTEB (arXiv 2502.13595)](https://arxiv.org/abs/2502.13595) y [Jina, embeddings español-inglés](https://jina.ai/news/aqui-se-habla-espanol-top-quality-spanish-english-embeddings-and-8k-context)
- [Thoughtworks Radar, On-device information retrieval](https://www.thoughtworks.com/radar/techniques/on-device-information-retrieval) y [EdgeRAG (arXiv 2412.21023)](https://arxiv.org/abs/2412.21023)
- [Nielsen Norman Group, Explainable AI](https://www.nngroup.com/articles/explainable-ai/) y [Citations and Trust in LLM Generated Answers (arXiv 2501.01303)](https://arxiv.org/abs/2501.01303)
- [Menlo Ventures, State of Generative AI in the Enterprise 2024](https://menlovc.com/2024-the-state-of-generative-ai-in-the-enterprise/)
- [Future of Privacy Forum, AI Act timeline tras el Omnibus](https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under) y [Gibson Dunn, acuerdo del Omnibus](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/)
