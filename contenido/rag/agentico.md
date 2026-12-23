---
titulo: RAG agéntico
descripcion: "Cuando la recuperación pasa a ser una herramienta que el modelo decide usar. Del pipeline al bucle, arquitecturas, búsqueda agéntica frente a índice, deep research, diseño de herramientas, MCP y modos de fallo."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 14
glifo: bucle
tags: [rag, agentes, rag-agentico]
relacionados: ["[[glosario/rag-agentico]]", "[[docs/agentes/01-el-bucle-agentico]]", "[[sistemas/investigacion-multiagente]]", "[[disciplinas/diseno-de-herramientas]]", "[[harness/index]]"]
consultas:
  - "dar al agente una herramienta de búsqueda en lugar de recuperar siempre"
  - "grep o índice vectorial para un agente de código"
  - "el agente de búsqueda se va por las ramas o gasta demasiado"
---

En el [[glosario/rag-agentico|RAG agéntico]] la recuperación deja de ser un paso fijo y pasa a ser una herramienta: el modelo decide cuándo buscar, dónde, con qué consulta, cuántas veces y cuándo parar. Anthropic describe los agentes como modelos que usan herramientas en bucle según lo que les devuelve el entorno ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)); el RAG agéntico es ese bucle con herramientas de recuperación. Compensa con preguntas abiertas, de varios saltos o que cruzan fuentes. Para preguntas de un solo hecho con mucho volumen, un pipeline fijo bien afinado sigue siendo más barato, rápido y predecible.

## Del pipeline al bucle

El agente busca, lee lo que vuelve y decide si la evidencia basta. Si no, reformula y vuelve a buscar, hasta que puede responder o agota su presupuesto.

```mermaid
flowchart LR
  P[Pregunta] --> A[Agente]
  A -- acción --> H[Herramientas de búsqueda]
  H -- observación --> A
  A --> D{¿Basta?}
  D -- no --> A
  D -- sí --> R[Respuesta con citas]
```

Las herramientas pueden ser búsqueda semántica, BM25 o grep, SQL o un grafo, la web, leer un documento entero o un [[glosario/servidor-mcp|servidor MCP]]. El bucle es el mismo que el de cualquier agente ([[docs/agentes/01-el-bucle-agentico]]); lo que cambia es que sus herramientas traen conocimiento.

| Dimensión | Pipeline | Agéntico |
|---|---|---|
| Control | Fijo, del desarrollador | Dinámico, del modelo |
| Recuperaciones | 1 | 0 a N, según haga falta |
| Fuentes | Normalmente un índice | Índices, SQL, APIs, web, ficheros, MCP |
| Consulta | La del usuario, quizá reescrita | La que el agente formula en cada paso |
| Verificación | Opcional, externa | Integrada: evalúa y vuelve a buscar |
| Latencia y coste | Bajos y predecibles | Altos y variables |
| Fallo típico | No encuentra y alucina | Bucles, deriva, coste desbocado |

## Arquitecturas

El *survey* de Singh et al. propone una taxonomía de arquitecturas de RAG agéntico según cuántos agentes hay, cómo se estructura el control, cuánta autonomía tienen y cómo se representa el conocimiento ([Agentic Retrieval-Augmented Generation: A Survey](https://arxiv.org/abs/2501.09136), versión 4 de abril de 2026). En la práctica se ven estas ocho:

| Arquitectura | Cómo funciona | Dónde encaja |
|---|---|---|
| Router agéntico | Un agente elige la fuente o la herramienta y responde | Asistente con varias bases de conocimiento |
| Agente [[glosario/react\|ReAct]] con búsqueda | Piensa, actúa y observa hasta tener la respuesta | Soporte técnico, preguntas de varios saltos |
| Planificar y ejecutar | Un planificador descompone, un ejecutor recupera cada parte y se replanifica | Informes, análisis comparativos |
| Correctivo o reflexivo | El agente evalúa lo recuperado y su respuesta, y corrige ([[rag/paradigmas-avanzados\|Self-RAG y CRAG]]) | Fidelidad crítica |
| Orquestador y trabajadores | Un líder lanza [[glosario/subagente\|subagentes]] en paralelo, cada uno con su contexto | *[[glosario/deep-research\|Deep research]]*, *due diligence* |
| Jerárquico | Varios niveles de orquestación por dominio | Organizaciones grandes |
| Agente sobre grafo o SQL | Herramientas para recorrer un grafo o consultar tablas ([[rag/grafos-y-datos\|grafos y datos]]) | Datos estructurados |
| Flujos agénticos sobre documentos | Agentes que extraen, comparan y rellenan | Contratos, siniestros, facturas |

El router es la más barata y la que conviene probar primero ([[patrones/04-enrutado]]). El orquestador con trabajadores es la más cara ([[patrones/06-orquestador-trabajadores]]).

## Patrones del bucle

Casi todos los agentes actuales combinan los mismos patrones, hoy con llamadas a herramientas nativas en vez de texto libre:

- **ReAct** ([Yao et al., 2022](https://arxiv.org/abs/2210.03629)): intercalar razonamiento y acciones. Es la base.
- **Planificación**: una lista de subpreguntas al principio, que se revisa tras cada observación ([[roadmap/40-primer-agente/04-planificar-antes-de-actuar]]).
- **Reflexión**: después de cada búsqueda, ¿responde esto a la subpregunta?, ¿qué falta?, ¿hay contradicciones?
- **Paralelizar**: lanzar a la vez las búsquedas independientes, con llamadas paralelas o con subagentes.
- **Criterio de parada**: un máximo de pasos, tokens o tiempo, una condición de suficiencia y la detección de bucles, como la misma consulta repetida ([[roadmap/40-primer-agente/03-condiciones-de-parada]], [[glosario/presupuesto-de-tarea]]).
- **Memoria de trabajo**: notas o una lista de tareas fuera del contexto principal, que el agente actualiza.

## Búsqueda agéntica frente a índice

El caso más citado viene de los agentes de código. El equipo de Claude Code probó bases vectoriales locales para buscar en el código. Ganaron glob y grep, guiados por el modelo: los índices se quedaban viejos y los permisos se complicaban ([Building Claude Code with Boris Cherny](https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny), The Pragmatic Engineer, 2026).

Funciona en código por cuatro razones:

1. Los símbolos exactos importan, y grep devuelve todas las coincidencias, no un top-k.
2. El código cambia sin parar y un índice derivado se queda viejo.
3. La estructura de ficheros y los nombres ya hacen de índice.
4. El modelo encadena búsquedas: encuentra una función, la lee y sigue sus llamadas.

Tiene límites. grep no entiende paráfrasis, y en corpus enormes de texto libre (políticas, tickets, correos) la búsqueda semántica sigue haciendo falta. El patrón maduro es darle al agente **varias herramientas**: búsqueda semántica, búsqueda léxica o grep, leer un documento entero, una consulta estructurada y navegación (listar, abrir los vecinos). Cómo se combinan las señales léxica y densa está en [[rag/recuperacion]].

## Deep research y multiagente

En el sistema de investigación de Claude, un agente líder analiza la pregunta, define una estrategia y lanza de 3 a 5 subagentes en paralelo, cada uno con su propia ventana. Al final, un agente de citas ata cada afirmación a su fuente ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), Anthropic, junio de 2025). Lo que publicaron:

- Con Claude Opus 4 como líder y Claude Sonnet 4 en los subagentes, el sistema superó en un 90,2 % a Opus 4 solo en su evaluación interna de investigación.
- Un agente gasta unas 4 veces los tokens de un chat; un sistema [[glosario/sistema-multiagente|multiagente]], unas 15.
- En BrowseComp, tres factores explicaron el 95 % de la varianza del rendimiento. El uso de tokens explica por sí solo el 80 %; los otros dos son el número de llamadas a herramientas y el modelo elegido.

OpenAI presentó su propio *deep research* en febrero de 2025 ([Introducing deep research](https://openai.com/index/introducing-deep-research/)), un agente de investigación que también busca en muchas fuentes antes de redactar.

Encaja en tareas que se dividen en líneas independientes. Encaja mal cuando todos los agentes necesitan el mismo contexto o dependen mucho unos de otros, y la mayoría de las tareas de código tienen menos partes paralelizables que la investigación. El sistema completo, con código, está en [[sistemas/investigacion-multiagente]], y el coste de multiplicar agentes, en [[roadmap/60-multiagente/05-coste-de-multiplicar-agentes]].

> [!aviso] El 90,2 % es de una evaluación interna
> Es la cifra de Anthropic sobre su propio conjunto de investigación, con modelos de 2025. Sirve para ver el orden de magnitud de la mejora y del gasto; para decidir, mide con tus tareas y tu presupuesto.

## Agentes entrenados para buscar

En vez de instruir al modelo para que busque, se le puede entrenar para buscar bien. Search-R1 aprende con aprendizaje por refuerzo a generar consultas mientras razona, enmascarando los tokens recuperados y premiando solo la respuesta correcta. En siete conjuntos de preguntas mejoró un 41 % (Qwen2.5-7B) y un 20 % (Qwen2.5-3B) frente a varios baselines de RAG en las mismas condiciones ([Search-R1](https://arxiv.org/abs/2503.09516)). Son las cifras de la versión actual del artículo; la primera versión publicaba otras.

El recuperador sigue importando. BrowseComp-Plus fija un corpus para separar la calidad del agente de la del recuperador: con BM25, Search-R1 acertó el 3,86 % y GPT-5 el 55,9 %; con Qwen3-Embedding-8B como recuperador, GPT-5 subió al 70,1 % y con menos búsquedas ([BrowseComp-Plus](https://arxiv.org/abs/2508.06600)). La consecuencia práctica: los modelos frontera ya saben buscar en bucle, y tu trabajo se desplaza a darles buenas herramientas y buen contexto.

## Diseñar herramientas de recuperación

La herramienta es la interfaz entre el agente y el conocimiento, y su diseño pesa tanto como el recuperador ([[disciplinas/diseno-de-herramientas]]):

1. **Pocas y sin solaparse.** Si una persona no sabría cuál usar, el modelo tampoco.
2. **Descripciones precisas**: qué contiene la fuente, cuándo usarla y ejemplos de consultas.
3. **Parámetros útiles**: la consulta, filtros de fecha, tipo o fuente, top-k y el modo, semántico o exacto.
4. **Respuestas cortas en tokens**: título, id, fragmento y puntuación. El documento entero, con otra herramienta que pagine o «lea más».
5. **Errores que digan qué hacer**: «0 resultados; prueba sin el filtro de fecha» en vez de una lista vacía.
6. **Identificadores estables**, para que el agente pueda citar y volver a abrir.
7. **Permisos aplicados en la herramienta**, nunca delegados al modelo.

Si la herramienta devuelve sus resultados como bloques `search_result`, Claude los cita igual que los de su búsqueda web, sin instrucciones especiales ([[rag/generacion]]).

## MCP como capa de recuperación

[[glosario/mcp|MCP]] estandariza cómo un agente se conecta a fuentes y herramientas: cada servidor expone herramientas (buscar, leer), recursos y prompts. Para RAG significa que cada fuente, sea Drive, Confluence, una base vectorial o un buscador interno, se publica una vez como servidor y se usa desde cualquier agente compatible. Es la vía natural de la [[glosario/busqueda-federada|búsqueda federada]]: el agente consulta cada fuente donde está, sin copiar los datos a un índice central.

Dos cuidados. Un servidor MCP que lee contenido externo trae también sus instrucciones, así que lo recuperado se trata como no confiable ([[glosario/inyeccion-de-prompt]], [[glosario/trifecta-letal]], [[rag/seguridad]]). Y si los resultados son grandes, conviene que el agente los procese en código en vez de pegarlos en el contexto: presentar los servidores MCP como una API de código bajó un flujo de 150.000 a 2.000 tokens ([Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp), [[glosario/llamada-programatica]]).

## Recuperar herramientas y divulgación progresiva

Con decenas de servidores MCP, las definiciones de herramientas ocupan contexto antes de que el usuario escriba nada, y el modelo elige peor cuantas más opciones parecidas tiene. La salida es hacer RAG sobre las propias herramientas. RAG-MCP indexa sus descripciones y recupera solo las relevantes para cada consulta: el acierto al elegir herramienta pasó del 13,62 % al 43,13 % ([RAG-MCP](https://arxiv.org/abs/2505.03275)). La API de Claude ofrece la misma idea como [[glosario/carga-diferida-de-herramientas|búsqueda de herramientas con carga diferida]] ([[docs/herramientas/05-busqueda-y-carga-diferida]]).

Es un caso de un patrón general, la [[glosario/divulgacion-progresiva|divulgación progresiva]]: primero un índice ligero de nombres y descripciones, y el detalle solo cuando hace falta. Lo usan las [[glosario/skill|skills]], la búsqueda de herramientas y la exploración de ficheros de los agentes de código. Describe cada herramienta pensando en que la van a buscar: verbos, objetos y ejemplos.

## Contexto en agentes largos

Un agente que busca acumula resultados, y el contexto es un recurso finito. Anthropic propone cinco técnicas ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), septiembre de 2025):

- **Recuperación justo a tiempo**: el agente guarda referencias ligeras (rutas, consultas guardadas, enlaces) y carga los datos con herramientas cuando los necesita. Es la filosofía de la [[glosario/busqueda-agentica|búsqueda agéntica]].
- **Estrategia híbrida**: precargar lo que casi siempre hace falta, como el CLAUDE.md del proyecto, y explorar el resto con glob y grep.
- **[[glosario/compactacion|Compactación]]**: resumir la conversación al acercarse al límite. Lo más seguro es empezar por borrar resultados de herramientas antiguos.
- **Notas estructuradas**: el agente escribe sus hallazgos fuera de la ventana y los relee.
- **Subagentes**: cada uno explora con decenas de miles de tokens y devuelve un resumen, a menudo de 1.000 a 2.000.

La memoria del agente es RAG sobre su propia experiencia: qué pasó, qué sabe del usuario y cómo se hacen las cosas, con las mismas preguntas de qué guardar, cómo recuperarlo y cuándo olvidarlo ([[docs/contexto/04-memoria]], [[disciplinas/context-engineering]]).

## Modos de fallo

| Fallo | Síntoma | Mitigación |
|---|---|---|
| Bucle infinito | Repite búsquedas parecidas | Límite de pasos y detección de duplicados |
| Parada prematura | Responde con la primera evidencia | Lista de suficiencia y reflexión obligatoria |
| Deriva | Se va por una tangente | Plan explícito y recordatorio del objetivo |
| Explosión de contexto | Cada resultado se acumula | Resultados compactos, subagentes, compactación |
| Herramienta equivocada | Busca en la fuente que no toca | Mejores descripciones y menos herramientas |
| Coste impredecible | Facturas variables | Presupuesto por tarea y modelos pequeños en los subagentes |
| Inyección de instrucciones | Un documento recuperado da órdenes al agente | Contenido marcado como no confiable, sin herramientas de escritura al leer fuera |

Casi todos se ven en las trazas antes que en las métricas: registra cada búsqueda, su consulta y lo que devolvió ([[roadmap/40-primer-agente/06-depurar-con-trazas]]).

## Cuándo usarlo

- **Sí**: preguntas abiertas o de varios saltos, que combinan fuentes, investigación, código y tareas donde la calidad vale más que la latencia.
- **No**: preguntas frecuentes con mucho volumen y poca latencia, preguntas de un solo salto y presupuestos estrictos. Ahí un pipeline fijo es más barato, rápido y predecible.
- **Híbrido habitual**: un router que manda lo simple a un pipeline rápido y lo complejo a un agente.

Dónde encaja en la escalera, del contexto largo al multiagente, está en [[rag/decidir]].

> [!consejo] Para practicarlo
> Monta un orquestador con subagentes que buscan en paralelo y un paso de citas en [[sistemas/investigacion-multiagente]]. Para un agente con tus propias herramientas de búsqueda, empieza por [[recetas/agente-con-claude-agent-sdk]].

## Ver también

- [[rag/recuperacion]]
- [[rag/generacion]]
- [[rag/decidir]]
- [[docs/agentes/01-el-bucle-agentico]]
- [[harness/subagentes-y-multiagente]]
- [[disciplinas/diseno-de-herramientas]]
- [[glosario/rag-agentico]]
