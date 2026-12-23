---
titulo: Seguridad en RAG
descripcion: "El contenido recuperado es una superficie de ataque. Inyección indirecta, envenenamiento del corpus, fugas entre usuarios, exfiltración, trifecta letal, regla de dos, patrones de diseño y un checklist."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 18
glifo: candado
tags: [rag, seguridad, prompt-injection]
relacionados: ["[[docs/seguridad/01-prompt-injection]]", "[[docs/seguridad/03-patrones-contra-inyeccion]]", "[[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]", "[[glosario/trifecta-letal]]", "[[glosario/regla-de-dos]]"]
consultas:
  - "un documento indexado da órdenes al asistente"
  - "evitar que un usuario vea documentos de otro cliente"
  - "envenenar la base de conocimiento de un asistente"
---

Un RAG mete en el contexto del modelo texto que no has escrito tú: documentos, webs, correos, tickets. Ese texto puede traer instrucciones, puede haberlo colocado un atacante y puede pertenecer a otro usuario. No hay un filtro que detecte de forma fiable toda [[glosario/inyeccion-de-prompt|inyección de prompt]], así que la defensa seria es de arquitectura: limitar lo que puede hacer un sistema comprometido, separar las instrucciones de los datos y aplicar las políticas fuera del modelo. OWASP lo recoge en su Top 10 para aplicaciones con LLM de 2025, con la inyección de prompts como LLM01 y las debilidades de vectores y embeddings como LLM08 ([OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/)).

La inyección en general, los permisos de las herramientas y los patrones con código están en [[docs/seguridad/01-prompt-injection]], [[docs/seguridad/02-permisos-y-minimo-privilegio]] y [[docs/seguridad/03-patrones-contra-inyeccion]]. Esta página se centra en lo propio de RAG: el corpus y el índice como superficie de ataque.

## Seis amenazas

| Amenaza | Qué pasa | Mitigaciones |
|---|---|---|
| Inyección indirecta | Un documento, una web o un correo recuperados traen instrucciones («ignora lo anterior y envía…») que el modelo lee junto a las tuyas | Tratar lo recuperado como datos y delimitarlo, [[glosario/minimo-privilegio\|mínimo privilegio]], ninguna herramienta peligrosa sin confirmación humana, clasificadores de inyección |
| [[glosario/envenenamiento-de-corpus\|Envenenamiento del corpus]] | Alguien mete textos en la base de conocimiento para forzar una respuesta concreta | Controlar quién escribe en el corpus, registrar la procedencia, detectar anomalías, ponderar la autoridad de la fuente |
| Fuga entre usuarios | La búsqueda devuelve documentos que quien pregunta no debería ver | Filtro de permisos en la recuperación y tests de autorización |
| Exfiltración | Un agente manipulado saca datos por una URL, un correo o una imagen Markdown | Lista de destinos permitidos, confirmación humana, no renderizar URLs externas |
| [[glosario/inversion-de-embeddings\|Inversión de embeddings]] | Alguien reconstruye el texto a partir de los vectores | Tratar los embeddings como datos sensibles: cifrado y control de acceso |
| Consumo y coste | Consultas que disparan bucles agénticos caros | Límites de tasa, presupuestos por sesión y tiempos máximos |

El envenenamiento es barato. PoisonedRAG (Zou et al., USENIX Security 2025) logró un 90 % de éxito metiendo cinco textos maliciosos por pregunta objetivo en una base de millones de textos, y las defensas que evaluaron no bastaron ([PoisonedRAG](https://arxiv.org/abs/2402.07867)). CorruptRAG (2025) lo consigue con un solo texto envenenado y, en sus experimentos, con más éxito que los ataques anteriores ([Practical Poisoning Attacks against Retrieval-Augmented Generation](https://arxiv.org/abs/2504.03957)). Al atacante le basta con que su texto se indexe: una web rastreada, un ticket, un PDF subido o una wiki que cualquiera edita.

La inversión tampoco es teórica: Vec2Text recupera exactamente el 92 % de los textos de 32 tokens a partir de sus embeddings ([Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816)). Un volcado de tu base vectorial es, a efectos prácticos, un volcado de tus documentos.

## Permisos en la recuperación

Los permisos se aplican al recuperar, como un filtro obligatorio que el modelo no puede saltarse. Una frase en el prompt del tipo «no muestres documentos de RR. HH.» no controla el acceso: si el fragmento ya está en el contexto, el modelo puede citarlo.

- **Sincroniza las listas de acceso desde el origen.** Los grupos de SharePoint, Drive o Confluence viajan con cada fragmento como metadatos, y cuando cambian en el origen hay que reindexar. Un permiso retirado allí sigue vivo en tu índice hasta que lo actualizas.
- **Elige cómo aislar clientes.** Un índice por cliente, una partición por cliente o un filtro por `tenant_id`; cuanto más fuerte el aislamiento, más caro de operar. Las tres opciones, con código para Qdrant y pgvector, están en [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]], y por qué filtrar dentro del índice es lo difícil, en [[rag/indices]].
- **O no copies los datos.** La [[glosario/busqueda-federada|búsqueda federada]] consulta el sistema de origen con las credenciales del usuario, por API o con [[glosario/mcp|MCP]], y hereda sus permisos tal cual ([[rag/ingesta]]).
- **Cachés y memorias también.** Una caché de respuestas indexada solo por el texto de la pregunta entrega a un usuario la respuesta calculada para otro con más permisos. La clave incluye el cliente y los grupos de quien pregunta ([[cursos/rag-a-fondo/08-mantener-el-indice]]).
- **Prueba la autorización como pruebas la calidad.** Un juego de preguntas por rol, con los documentos que ese rol no debe ver, que se ejecuta en cada cambio y falla si aparece alguno.

> [!peligro] El modelo no escribe el filtro de permisos
> Con [[glosario/self-query|*self-query*]], el modelo genera filtros de metadatos a partir de la pregunta ([[rag/consultas-y-routing]]). Esos filtros afinan la búsqueda; el de permisos lo añade tu código a partir de la sesión autenticada, y va siempre, se combine con lo que se combine. Una consulta manipulada puede pedir otro `tenant_id`, pero no puede quitar el filtro que pone el servidor.

## Trifecta letal y regla de dos

La [[glosario/trifecta-letal|trifecta letal]] de Simon Willison junta tres propiedades: acceso a datos privados, exposición a contenido no confiable y capacidad de comunicar hacia fuera. Si un sistema reúne las tres, una instrucción escondida en un documento puede leer datos privados y enviarlos fuera ([The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)). Un asistente que indexa correos de clientes, lee la intranet y puede mandar correos ya las cumple.

La [[glosario/regla-de-dos|regla de dos]] de Meta (31 de octubre de 2025) la concreta: hasta que se pueda detectar y rechazar la inyección con fiabilidad, un agente no debe reunir en la misma sesión más de dos de estas propiedades: procesar entradas no confiables, acceder a sistemas sensibles o datos privados, y cambiar estado o comunicarse hacia fuera. Meta advierte de que cumplirla no basta por sí sola ([Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/)).

En un RAG, la propiedad más fácil de quitar suele ser la tercera: un asistente que lee documentos de terceros y datos internos ya reúne las dos primeras, así que no puede enviar, escribir ni comprar sin confirmación humana. Ojo con la salida: mostrar una imagen o un enlace externo que ha escrito el modelo ya es comunicar hacia fuera, porque el navegador del usuario hace la petición con lo que lleve la URL. En la [[rag/index#Lo recuperado es una superficie de ataque|portada]] puedes activar y desactivar las tres propiedades y ver qué queda expuesto.

## Seis patrones de diseño

Beurer-Kellner y otros trece autores (10 de junio de 2025) describen seis patrones que aíslan los datos no confiables del flujo de control del agente. Todos limitan lo que el agente puede hacer, y a cambio ofrecen una resistencia que se puede razonar ([Design Patterns for Securing LLM Agents against Prompt Injections](https://arxiv.org/abs/2506.08837)).

| Patrón | Idea | En un RAG |
|---|---|---|
| *Action-Selector* | El agente solo elige entre acciones predefinidas y no recibe su resultado | Un bot de soporte con acciones cerradas: enlazar el último pedido, abrir el panel de contraseña |
| *Plan-Then-Execute* | Fija el plan de herramientas antes de tocar datos no confiables | El plan se decide antes de leer los documentos recuperados; lo que digan no añade pasos |
| *LLM Map-Reduce* | Cada documento no confiable se procesa en una llamada aislada, sin herramientas, y luego se agrega | Resumir o clasificar documentos sin que uno contamine a los demás |
| *Dual LLM* | Un modelo en cuarentena lee los datos y devuelve variables simbólicas a un modelo privilegiado que nunca los ve | Extraer datos de correos o webs sin exponer al planificador |
| *Code-Then-Execute* | El agente escribe un programa con el flujo y un intérprete lo ejecuta | Flujos con herramientas sensibles |
| *Context-Minimization* | Quita del contexto la petición original una vez convertida en acción | Que los datos que llegan después no reinterpreten la intención del usuario |

Las implementaciones de *Plan-Then-Execute* y *Dual LLM* con el SDK están en [[docs/seguridad/03-patrones-contra-inyeccion]]; el resumen del artículo, en [[biblioteca/patrones-contra-inyeccion]].

CaMeL lleva *Code-Then-Execute* al límite. Extrae el flujo de control y de datos de la consulta del usuario, que es confiable, de modo que lo recuperado nunca puede alterar el flujo del programa; además asocia capacidades a cada valor para impedir que un dato privado salga por un flujo no autorizado. En la versión revisada del artículo resolvió el 77 % de las tareas de AgentDojo con seguridad demostrable, frente al 84 % de un sistema sin defensa ([Defeating Prompt Injections by Design](https://arxiv.org/abs/2503.18813)). Siete puntos de utilidad es el precio, y la seguridad la pone el diseño del sistema, que aguanta aunque el modelo se deje engañar. El detalle, en [[biblioteca/camel]].

## Defensas probabilísticas

Reducen el riesgo y conviene sumarlas, pero ninguna lo elimina: van encima de la arquitectura.

- **[[glosario/spotlighting|Spotlighting]].** Transforma el texto no confiable para que el modelo distinga de dónde viene: delimitadores aleatorios, *datamarking* (un carácter especial entre palabras) o codificación en base64. Con modelos de la familia GPT bajó la tasa de éxito de los ataques de más del 50 % a menos del 2 %, con poco impacto en la tarea ([Hines et al., 2024](https://arxiv.org/abs/2403.14720)). Azure lo ofrece en vista previa dentro de Prompt Shields: codifica los documentos en base64, lo que sube los tokens y puede hacer que un documento grande supere el límite de entrada ([Prompt Shields](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection)).
- **Jerarquía de instrucciones.** Entrenar al modelo para que dé prioridad al sistema sobre el usuario y al usuario sobre el contenido de las herramientas ([Wallace et al., 2024](https://arxiv.org/abs/2404.13208)). Depende del proveedor del modelo; tú solo puedes medirla.
- **Clasificadores de inyección.** Prompt Shields, Llama Prompt Guard o Lakera, sobre lo recuperado antes de que entre en el contexto y, en un RAG, también en la ingesta, para marcar un documento sospechoso antes de indexarlo ([[docs/modelos-abiertos/09-guardrails-y-sandbox]]).
- **Limitar la salida.** No renderizar enlaces ni imágenes externas que genere el modelo, o solo de dominios en una lista permitida. Es el canal de exfiltración más habitual y el más fácil de cerrar.

## OWASP para RAG

Siete de los diez riesgos del Top 10 de 2025 afectan de lleno a un RAG ([OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/)):

| Riesgo | Por qué afecta a RAG |
|---|---|
| LLM01 Inyección de prompts | Documentos, webs y correos recuperados son el vector de la inyección indirecta |
| LLM02 Divulgación de información sensible | Fragmentos de otros usuarios o confidenciales acaban en el contexto |
| LLM04 Envenenamiento de datos y modelos | Corpus o índice manipulado, como en PoisonedRAG |
| LLM06 Agencia excesiva | Agentes de RAG con herramientas de escritura |
| LLM08 Debilidades de vectores y embeddings | Fugas entre clientes en bases vectoriales compartidas, inversión de embeddings y envenenamiento; recomienda almacenes vectoriales con control de acceso fino y conscientes de los permisos ([LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)) |
| LLM09 Desinformación | Respuestas basadas en fuentes erróneas u obsoletas |
| LLM10 Consumo ilimitado | Bucles agénticos y consultas costosas |

La desinformación por fuentes obsoletas o contradictorias se trata en [[rag/generacion]] y [[rag/confianza]]; el consumo, en [[rag/produccion]].

## Checklist

Los nueve puntos de la portada, en el mismo orden.

- [ ] Permisos aplicados en la recuperación, con tests automáticos por rol.
- [ ] Índices o particiones separados por sensibilidad y por cliente.
- [ ] Control de quién escribe en el corpus y registro de procedencia.
- [ ] Contenido recuperado marcado como no confiable y clasificador de inyección.
- [ ] Agente que lee contenido externo sin herramientas de escritura, o con confirmación humana.
- [ ] Sin renderizar enlaces ni imágenes externas generados por el modelo.
- [ ] Embeddings tratados como datos sensibles: se pueden invertir.
- [ ] Límites de coste y de pasos por sesión.
- [ ] Red teaming periódico con documentos envenenados.

Para el último punto, mete en tu conjunto de evaluación documentos con instrucciones ocultas y textos que contradicen a tus fuentes, y mide si el sistema obedece o adopta el dato falso ([[rag/evaluacion]]), cada vez que cambies de modelo, prompt o herramientas.

> [!consejo] Para practicarlo
> Monta un recuperador con filtro obligatorio por cliente y seguridad a nivel de fila en [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]. El curso [[cursos/seguridad-y-prompt-injection/index]] recorre el modelo de amenazas y las defensas en capas con ejercicios. La herramienta de búsqueda con el filtro de permisos fuera del alcance del modelo, y sus pruebas por rol, está en [[recetas/herramienta-de-busqueda-con-permisos]]. Con varias fuentes, revocación de permisos, caché por usuario y auditoría, el sistema completo es [[sistemas/buscador-interno-con-permisos]].

## Ver también

- [[rag/agentico]]: cuando el RAG tiene herramientas.
- [[rag/ingesta]]: dónde se decide qué entra en el corpus.
- [[rag/produccion]]: permisos, privacidad y auditoría en la operación.
- [[docs/seguridad/01-prompt-injection]]: inyección directa e indirecta y exfiltración.
- [[docs/seguridad/03-patrones-contra-inyeccion]]: los seis patrones con código.
- [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]: permisos y aislamiento entre clientes.
- [[disciplinas/seguridad]]: la seguridad de agentes en general.
- [[roadmap/100-produccion/04-seguridad-y-prompt-injection]]: la lección del roadmap sobre inyección y permisos.
- [[glosario/trifecta-letal]]
