---
titulo: RAG por sectores
descripcion: "Cada sector cambia qué es un error grave, qué fuente manda y qué regulación aplica. Legal, salud, finanzas, ciencia, código, atención al cliente y sector público, con la evidencia publicada de cada uno."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 22
glifo: rejilla
tags: [rag, sectores]
relacionados: ["[[sistemas/rag-con-citas]]", "[[sistemas/extraccion-documental]]", "[[cursos/ia-en-la-empresa/index]]"]
consultas:
  - "asistente jurídico con citas a la norma vigente"
  - "búsqueda sobre informes financieros y sus tablas"
  - "chatbot de soporte sobre la base de conocimiento"
---

La arquitectura de un RAG es la misma en todos los sectores. Lo que cambia es qué cuenta como un error grave, qué fuente tiene la última palabra y qué regulación aplica, y eso decide dónde pones el esfuerzo: en la vigencia de las normas, en las tablas de un informe o en la [[glosario/abstencion|abstención]] ante una duda clínica. La evidencia publicada apunta en la misma dirección en todos los sectores de alto riesgo: el RAG reduce los errores, pero no los elimina. Esta página resume, sector a sector, qué se ha medido, qué piezas técnicas pesan más y qué riesgos vigilar. Ninguna de las indicaciones sustituye el consejo de un profesional del ámbito.

> [!aviso] «Cero alucinaciones» no resiste una evaluación independiente
> En derecho, varios proveedores anunciaron que su RAG «eliminaba» o «evitaba» las alucinaciones, o que garantizaba citas «libres de alucinaciones». La primera evaluación independiente y preregistrada les encontró entre un 17 % y un 33 % ([Magesh et al., 2024](https://arxiv.org/abs/2405.20362)). Pide siempre la evaluación con tus propias preguntas antes de creer una cifra comercial ([[rag/evaluacion]]).

## De un vistazo

| Sector | Error más grave | Fuente que manda | Pieza que más pesa |
|---|---|---|---|
| Legal | Citar una norma derogada o una sentencia inexistente | La versión consolidada vigente | Vigencia y citas literales |
| Salud | Responder con seguridad lo que no está respaldado | Guías clínicas vigentes | Abstención estricta |
| Finanzas | Una cifra de otro periodo o mal calculada | El informe oficial del periodo | Tablas estructuradas y cálculo con herramienta |
| Ciencia | Presentar como consenso lo que dice un artículo | El texto completo de los artículos | Contradicciones explícitas |
| Código | Usar la API de otra versión | El repositorio y su documentación | Búsqueda agéntica |
| Soporte | Prometer lo que la política no permite | La base de conocimiento por versión | Acciones cerradas con confirmación |
| Sector público | Responder con la norma equivocada | La normativa con su fecha | Vigencia, permisos y transparencia |

## Legal

**Evidencia.** Stanford RegLab y HAI evaluaron Lexis+ AI, de LexisNexis, y Westlaw AI-Assisted Research y Ask Practical Law AI, de Thomson Reuters: cada una alucinó entre el 17 % y el 33 % de las veces. Es menos que los chatbots generalistas, que según un estudio anterior del mismo grupo alucinaban de media entre el 58 % y el 82 % de las veces en preguntas jurídicas, pero queda lejos de cero ([Magesh et al., 2024](https://arxiv.org/abs/2405.20362), que resume el estudio anterior de [Dahl et al., 2024](https://arxiv.org/abs/2401.01301)). También encontraron diferencias grandes entre herramientas en cuánto respondían y con qué acierto. La ficha del estudio está en [[biblioteca/alucinaciones-en-herramientas-juridicas]].

**Claves técnicas.**

- Trocea por artículo, cláusula o considerando, y guarda en cada fragmento la ruta jerárquica completa: ley, título, capítulo, artículo ([[rag/chunking]]).
- La vigencia manda. Indexa la versión consolidada con su fecha y filtra por la fecha que importa a la pregunta ([[rag/conocimiento]]).
- La jurisdicción va como filtro duro, antes del ranking.
- Citas literales que se comprueban en código ([[rag/generacion]]).
- Las referencias entre normas y sentencias forman un grafo natural ([[rag/grafos-y-datos]]).

El sistema completo, con troceado por apartado, vigencia por intervalos, avisos de reformas y derogaciones, y código probado, está en [[sistemas/asistente-legal-con-citas]].

**Riesgos.** Citar jurisprudencia inexistente o derogada, y mezclar jurisdicciones.

## Medicina y salud

**Evidencia.** MIRAGE reúne 7.663 preguntas de cinco conjuntos de preguntas médicas. Con él, sus autores probaron 41 combinaciones de corpus, recuperadores y modelos con el kit MedRAG: el RAG mejoró la precisión de seis modelos hasta un 18 % frente a la cadena de pensamiento sin recuperación, y llevó a GPT-3.5 y Mixtral al nivel de GPT-4. Lo mejor fue combinar varios corpus médicos y varios recuperadores, y también vieron el efecto de *lost in the middle*: lo que queda en el centro del contexto se aprovecha peor ([Xiong et al., 2024](https://arxiv.org/abs/2402.13178)).

**Claves técnicas.**

- Cada fuente con su nivel de evidencia y su fecha; las guías clínicas, en su versión vigente.
- Terminologías médicas como SNOMED CT o MeSH para ampliar la consulta con sinónimos ([[rag/consultas-y-routing]]).
- Abstención estricta: ante la duda, el sistema dice que no lo sabe ([[rag/confianza]]).

**Regulación.** Los datos de salud son una categoría especial de datos personales ([artículo 9 del RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/HTML/?uri=CELEX:32016R0679)). Un sistema de apoyo a la decisión clínica puede ser un producto sanitario, y los productos ya regulados entran en el alto riesgo del anexo I del AI Act ([[radar/2026-10-28-ai-act-aplaza-alto-riesgo]], [[rag/producto]]).

## Finanzas

**Evidencia.** FinanceBench reúne 10.231 preguntas sobre informes de empresas cotizadas. En una muestra de 150, GPT-4-Turbo con un sistema de recuperación respondió mal o se negó a responder el 81 % de las veces ([Islam et al., 2023](https://arxiv.org/abs/2311.11944)). Un análisis de 2026 sobre esa misma muestra describe un fallo frecuente: el sistema recupera el documento correcto, pero no la página ni el fragmento con la respuesta, y el modelo extrapola desde un contexto incompleto. Un clasificador de páginas ajustado al dominio, como paso intermedio entre el documento y el fragmento, mejoró la recuperación ([Kobeissi y Langlais, 2026](https://arxiv.org/abs/2602.17981)).

**Claves técnicas.**

- Tablas extraídas con su estructura de filas y columnas ([[rag/ingesta]]).
- Recuperar por documento, luego por página y luego por fragmento.
- Los cálculos, siempre con una herramienta, código o SQL ([[rag/grafos-y-datos]]).
- El periodo fiscal y la empresa como [[glosario/metadatos|metadatos]], y también dentro del texto de cada fragmento con [[glosario/recuperacion-contextual|recuperación contextual]].

**Riesgos.** Mezclar periodos o empresas parecidas, y cifras que el modelo calcula mal sin decirlo.

## Ciencia e investigación

**Evidencia.** PaperQA2 es un agente optimizado para la exactitud sobre literatura científica. Igualó o superó a investigadores expertos en tres tareas reales de investigación bibliográfica, sin limitarles a ellos el acceso a internet, a buscadores ni el tiempo. Aplicado a detectar contradicciones, encontró de media 2,34 por artículo en una muestra de artículos de biología, y los expertos validaron el 70 % ([Skarlinski et al., 2024](https://arxiv.org/abs/2409.13740)).

**Claves técnicas.**

- Recuperar sobre el texto completo de los artículos, además de los resúmenes.
- El grafo de citas como fuente de candidatos.
- Reranking con un modelo de lenguaje ([[rag/reranking-y-contexto]]).
- Las contradicciones entre artículos, señaladas de forma explícita en la respuesta.

**Riesgos.** Dar por establecido lo que solo dice un artículo, y citar trabajos retirados.

## Código y desarrollo

**Evidencia.** El caso más citado es el de Claude Code: su equipo probó bases vectoriales locales y se quedó con glob y grep guiados por el modelo, porque los índices se quedaban viejos y los permisos se complicaban. El detalle y sus límites están en [[rag/agentico]].

**Claves técnicas.**

- La [[glosario/busqueda-agentica|búsqueda agéntica]] (grep, glob, leer ficheros) como base, con un índice semántico opcional para preguntas conceptuales.
- Grafos de símbolos, llamadas y dependencias para seguir el código.
- Documentación de las librerías en la versión que usa el proyecto, por ejemplo con un [[glosario/servidor-mcp|servidor MCP]] de documentación.
- Un fichero de instrucciones del proyecto cargado desde el principio, como `AGENTS.md` ([[docs/estandares/04-agent-skills-y-agents-md]]).

**Riesgos.** Documentación de otra versión de la librería, y código de ejemplo que se copia sin pasar los tests. El sistema completo está en [[sistemas/agente-de-codigo]].

## Atención al cliente y soporte

**Evidencia.** Hay poca evaluación independiente publicada; las cifras que circulan suelen ser de los propios proveedores. Mide con tus tickets reales.

**Claves técnicas.**

- Mucho volumen y poca latencia: un pipeline fijo con [[glosario/cache-semantica|caché semántica]], y un router que manda a un agente solo los casos complejos ([[rag/produccion]], [[rag/consultas-y-routing]]).
- Fuentes: la base de conocimiento, los tickets resueltos (anonimizados) y los manuales por versión de producto.
- Las acciones, como una devolución o un cambio de dirección, con herramientas cerradas y confirmación. Es el patrón *Action-Selector* de [[rag/seguridad]].
- Métricas de negocio: resolución sin intervención humana, satisfacción y escalados correctos.

**Riesgos.** Prometer lo que la política no permite, y que un ticket con instrucciones ocultas mueva al asistente. Para practicar la clasificación de tickets, [[recetas/clasificar-y-enrutar-tickets]]; el sistema con aprobación humana, en [[sistemas/soporte-con-aprobacion-humana]].

## Sector público, recursos humanos y conocimiento interno

**Evidencia.** Tampoco aquí hay cifras independientes que generalizar. Lo que pesa es el diseño:

- **Normativa interna con versiones** y fechas de vigencia, para no responder con la circular derogada ([[rag/conocimiento]]).
- **Permisos por departamento y nivel**, aplicados al recuperar ([[rag/seguridad]]).
- **Transparencia**: decir al ciudadano o al empleado de qué fuente sale cada respuesta, con citas ([[sistemas/rag-con-citas]]).
- **Accesibilidad y lenguas cooficiales**, con modelos y analizadores para cada idioma ([[rag/espanol-y-local]]).

**Riesgos.** Una respuesta oficial con la norma equivocada, y que un empleado vea documentos de otro departamento.

> [!consejo] Para practicarlo
> Monta un asistente con citas verificables y abstención con [[sistemas/rag-con-citas]], y después elige el caso de uso de tu organización con [[cursos/ia-en-la-empresa/index]].

## Ver también

- [[rag/producto]]: citas, interfaz y el calendario del AI Act.
- [[rag/conocimiento]]: vigencia, conflictos y gobierno del corpus.
- [[rag/seguridad]]: permisos y patrones de diseño.
- [[rag/decidir]]: patrones por caso de uso.
- [[sistemas/extraccion-documental]]
- [[cursos/ia-en-la-empresa/index]]
