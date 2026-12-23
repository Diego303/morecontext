---
titulo: Español, local y privacidad
descripcion: "Qué cambia en un RAG en español o en varios idiomas, cómo montarlo en local o en el dispositivo y cómo proteger los datos personales, desde los embeddings hasta el derecho de supresión."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 23
glifo: portatil
tags: [rag, espanol, local, privacidad]
relacionados: ["[[sistemas/asistente-100-local]]", "[[cursos/agentes-con-modelos-abiertos/05-rag-cien-por-cien-local]]", "[[docs/modelos-abiertos/index]]", "[[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]"]
consultas:
  - "buscador de documentos en castellano y catalán"
  - "montar recuperación aumentada sin sacar datos de la empresa"
  - "borrar los datos de una persona del índice"
---

En un RAG en español o en varios idiomas cambian dos cosas: qué modelos eliges y cómo los evalúas, porque los benchmarks públicos cubren mal el español y tu propio conjunto de preguntas pesa más que cualquier ranking. Cuando los datos no pueden salir de la empresa o del dispositivo, cambia toda la arquitectura: modelo de [[glosario/embeddings|embeddings]], índice y modelo de lenguaje pasan a correr en tu máquina, y la recuperación tiene que ser más precisa porque el modelo local aguanta peor un contexto largo. La privacidad atraviesa las dos cosas: un vector es un dato personal si lo era el texto del que sale.

## En español y en varios idiomas

### Los benchmarks cubren mal el español

[MMTEB](https://arxiv.org/abs/2502.13595) (Enevoldsen et al., ICLR 2025) amplió [[glosario/mteb|MTEB]] a más de 500 tareas en más de 250 idiomas, y es la base de la columna multilingüe del leaderboard. Aun así, el español llega tarde a la parte que más importa para un RAG. Cuando los autores de MessIRve escribieron su artículo, en 2024, la sección de recuperación de MTEB tenía conjuntos en inglés, chino, francés y polaco, y ninguno en español. Los conjuntos de recuperación en español que encontraron eran pequeños, traducidos del inglés o sin variedad dialectal. MessIRve, presentado en EMNLP 2025, responde a eso con casi 700.000 consultas reales del autocompletado de Google, de casi todos los países hispanohablantes, sobre documentos de Wikipedia ([Valentini et al.](https://arxiv.org/abs/2409.05994)).

La consecuencia práctica es la de [[rag/evaluacion]]: para un corpus en español, el ranking solo sirve para elegir candidatos, y decide tu conjunto de evaluación, con preguntas escritas como las escribe tu gente, con sus siglas y sus giros. La tabla de modelos y cómo leer MTEB sin engañarse están en [[rag/embeddings]].

### Modelos

Elige un modelo multilingüe por su columna de recuperación, más que por la media: Qwen3-Embedding, BGE-M3 o multilingual-e5 entre los abiertos, gemini-embedding o los multilingües de Cohere y Voyage entre los de API. La tabla con sus cifras y su licencia, fechada, está en [[rag/embeddings]]. Dos detalles que pesan más en español:

- **La licencia y el acceso desde la UE.** KaLM-Embedding, segundo en esa tabla, bloquea en su ficha el acceso desde la UE. Comprueba licencia y acceso antes de elegir por una cifra.
- **Los prefijos de consulta y documento.** Si el modelo los pide, olvidarlos baja el recall igual en todos los idiomas, y en un corpus pequeño en español no tienes margen para perderlo.

### Tres estrategias de idioma

Cuando el corpus y las preguntas no están en el mismo idioma, o mezclan varios:

| Estrategia | Cómo funciona | Coste | Cuándo |
|---|---|---|---|
| Recuperación cruzada | Indexas y consultas en el idioma original con un modelo multilingüe | Ninguno extra | Punto de partida; mídelo en tu par de idiomas |
| Traducir la consulta | Un modelo traduce la pregunta al idioma del corpus antes de buscar | Una llamada por pregunta | Corpus en un idioma y usuarios en varios ([[rag/consultas-y-routing]]) |
| Traducir el corpus | Indexas también una traducción de los documentos | Traducir todo el corpus, y mantenerlo | Cuando la búsqueda léxica tiene que funcionar en los dos idiomas |

Las tres se combinan: búsqueda cruzada en el índice vectorial y BM25 sobre la consulta traducida, fusionadas con [[glosario/rrf|RRF]].

### BM25 con el analizador del idioma

La parte léxica de la [[glosario/busqueda-hibrida|búsqueda híbrida]] depende del analizador: cómo se parte el texto, qué palabras vacías se quitan, cómo se reducen «contratos» y «contratar» a una raíz y qué se hace con los acentos. Con un analizador pensado para otro idioma, [[glosario/bm25|BM25]] saca mal las raíces y las palabras vacías, y si no normalizas los acentos, «política» y «politica» son términos distintos.

- **[[herramientas/elasticsearch|Elasticsearch]] y [[herramientas/opensearch|OpenSearch]]** traen analizadores para español y también para catalán, gallego y vasco ([Language analyzers](https://www.elastic.co/docs/reference/text-analysis/analysis-lang-analyzer)). Con un corpus en castellano y catalán, usa un campo por idioma con su analizador, o detecta el idioma en la ingesta y guárdalo como metadato.
- **PostgreSQL** tiene la configuración de búsqueda de texto `spanish` y la extensión `unaccent`, que quita los acentos antes de indexar ([unaccent](https://www.postgresql.org/docs/current/unaccent.html)). Úsala si tus usuarios escriben sin tildes.
- **Siglas y variantes regionales**: un diccionario de sinónimos del dominio («IRPF», «renta»; «ordenador», «computadora») ayuda a BM25 donde los embeddings ya acertaban.

Cómo se fusionan las dos señales está en [[rag/recuperacion]].

### Generación y tokens

Pide en el prompt el idioma de la respuesta, y que las citas literales se queden en el idioma de la fuente: si el modelo traduce la cita, tu código ya no la encuentra en el documento ([[rag/generacion]]). El tamaño de los fragmentos y el coste se cuentan en [[glosario/token|tokens]], y cada [[glosario/tokenizador|tokenizador]] parte el español a su manera: cuenta los tokens de tus propios documentos con el tokenizador de tu modelo antes de fijar el tamaño de los fragmentos ([[rag/chunking]]).

## En local y en el dispositivo

Thoughtworks incluyó en su Technology Radar del 5 de noviembre de 2025, en el anillo de evaluar, la recuperación en el dispositivo: búsqueda y RAG que corren enteros en el móvil, el portátil o un equipo en el borde. Como implementación prometedora citaba sqlite-vec, una extensión de SQLite para búsqueda vectorial, junto a EmbeddingGemma, un modelo de embeddings de 300 millones de parámetros, y la recomendaba para aplicaciones *local-first* y casos donde la soberanía de los datos, la latencia y la privacidad son críticas ([On-device information retrieval](https://www.thoughtworks.com/radar/techniques/on-device-information-retrieval)). La entrada ya no figura en la edición vigente del radar.

Según su ficha, EmbeddingGemma se entrenó con datos de más de 100 idiomas, acepta 2.000 tokens de entrada y da vectores de 768 dimensiones que se pueden recortar a 512, 256 o 128 con [[glosario/matryoshka|Matryoshka]]. Se distribuye con la licencia de Gemma ([ficha de EmbeddingGemma](https://ai.google.dev/gemma/docs/embeddinggemma/model_card)).

Las piezas, capa a capa:

| Capa | Opciones locales | Dónde está el detalle |
|---|---|---|
| Embeddings | EmbeddingGemma, Qwen3-Embedding-0.6B, BGE-M3, nomic-embed, cuantizados o en ONNX | [[docs/modelos-abiertos/04-embeddings-y-rerankers]] |
| Índice | sqlite-vec, [[herramientas/lancedb\|LanceDB]] embebido, [[herramientas/pgvector\|pgvector]] local, [[herramientas/faiss\|FAISS]], [[herramientas/chroma\|Chroma]] | [[docs/modelos-abiertos/05-bases-vectoriales]] y [[rag/indices]] |
| Modelo de lenguaje | Modelos de [[glosario/pesos-abiertos\|pesos abiertos]] cuantizados con [[herramientas/ollama\|Ollama]], [[herramientas/llama-cpp\|llama.cpp]], [[herramientas/vllm\|vLLM]] o MLX en Apple | [[docs/modelos-abiertos/01-ollama]] |
| Investigación | EdgeRAG poda los embeddings y genera los que faltan al recuperar, para caber en dispositivos con poca memoria ([Seemakhupt et al., 2024](https://arxiv.org/abs/2412.21023)) | Línea de investigación |

El compromiso principal: un modelo pequeño razona peor con un contexto largo y lleno de ruido. En local, la recuperación tiene que ser más precisa y el contexto más corto. Pon un [[glosario/reranking|reranker]] pequeño, baja el número de fragmentos y mide la [[glosario/fidelidad|fidelidad]] con tu conjunto antes de culpar al modelo ([[rag/reranking-y-contexto]]).

Dos montajes completos con piezas abiertas, con código ejecutado: la lección [[cursos/agentes-con-modelos-abiertos/05-rag-cien-por-cien-local]] (Ollama, pgvector y búsqueda híbrida) y el sistema [[sistemas/asistente-100-local]], que le añade un agente, aprobación humana y trazas sin salir de tu servidor.

## Privacidad avanzada

[[rag/produccion]] resume lo básico: detectar datos personales en la ingesta, base legal, residencia y auditoría. Lo que sigue va un paso más allá.

- **Dónde corre cada pieza.** Las opciones van de todo en local a todo en una API: modelos y base vectorial en tu nube privada (VPC) o en tus servidores, o APIs con acuerdos de retención cero y residencia de los datos en la UE. Pide el acuerdo por escrito y comprueba qué cubre: el modelo de lenguaje, los embeddings, el reranker y las trazas pueden tener condiciones distintas.
- **Minimización.** Lo que no indexas no se puede fugar. Deja fuera los documentos que el asistente no necesita y enmascara los datos personales en la ingesta cuando la tarea no los usa ([[rag/ingesta]]).
- **Los embeddings son datos personales si lo era el texto.** Vec2Text recupera exactamente el 92 % de los textos de 32 tokens a partir de sus embeddings ([Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816)). Cifra la base vectorial, controla quién la lee y aplica a los vectores la misma retención que a los documentos ([[rag/seguridad]]).
- **El derecho de supresión llega a todas partes.** Cuando una persona ejerce su derecho de supresión ([RGPD, artículo 17](https://eur-lex.europa.eu/eli/reg/2016/679/oj)), sus datos tienen que salir del índice vectorial, del índice léxico, de las cachés de respuestas, de las memorias de los agentes, de las trazas y de los conjuntos de evaluación. Eso solo es posible con [[glosario/metadatos|metadatos]] de linaje: de cada fragmento a su documento y de cada documento a las personas que menciona ([[rag/conocimiento]]).
- **Aislamiento entre clientes.** En un servicio con varios clientes, el filtro de permisos va en la recuperación y lo pone tu código ([[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]).

> [!aviso] Esto no es consejo jurídico
> La lista describe prácticas técnicas. Qué base legal te ampara, qué datos son especiales y qué plazos aplicas lo deciden tu responsable de protección de datos o tu asesoría.

Tres líneas de investigación buscan quitar el compromiso entre utilidad y privacidad: el RAG federado, que recupera sin centralizar los datos; la búsqueda vectorial sobre datos cifrados, y la computación confidencial, que protege los datos mientras se procesan. Vigílalas, pero no diseñes hoy un sistema que dependa de ellas.

> [!consejo] Para practicarlo
> Monta un RAG con embeddings, índice y modelo locales en [[cursos/agentes-con-modelos-abiertos/05-rag-cien-por-cien-local]] o con la receta [[recetas/rag-local-con-pgvector]]. Después prueba el borrado: elimina un documento y comprueba que ninguna búsqueda lo devuelve.

## Ver también

- [[rag/embeddings]]
- [[rag/recuperacion]]
- [[rag/seguridad]]
- [[rag/produccion]]
- [[sistemas/asistente-100-local]]
- [[docs/modelos-abiertos/index]]
- [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]
