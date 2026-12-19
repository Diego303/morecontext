---
titulo: Harness engineering
descripcion: Todo lo que rodea al modelo y lo convierte en agente, pieza a pieza y con fuentes, desde el bucle y el contexto hasta los permisos, el sandbox y la verificación.
creado: 2026-12-16
orden: 17
tags: [harness, agentes, agentes-de-codigo]
relacionados: ["[[disciplinas/harness-engineering]]", "[[cursos/harness-engineering/index]]", "[[roadmap/90-harness/index]]", "[[glosario/harness]]"]
---

El harness es todo lo que rodea al modelo y lo convierte en agente: el bucle, las instrucciones, las herramientas, el contexto, la memoria, los permisos y la verificación. Esta sección lo recorre entero, pieza a pieza, con lo que dicen Anthropic y el resto del ecosistema. Si buscas la versión breve, está en [[disciplinas/harness-engineering]]; si prefieres aprenderlo con ejercicios, en [[cursos/harness-engineering/index]].

La fórmula más citada es de LangChain: agente = modelo + harness. Cambiando solo el harness, con el mismo modelo, su agente pasó de 52,8 % a 66,5 % en Terminal-Bench 2.0 ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)).

La portada dibuja una arquitectura de referencia: el bucle y los hooks de Claude Code y el Agent SDK, y el proxy de credenciales de Managed Agents. Una tarea simulada («arregla el login») la recorre en orden: hook de entrada, contexto, modelo, PreToolUse, permisos, ejecución en el sandbox, PostToolUse y vuelta al contexto, hasta que el modelo termina y un Stop hook verifica. Otros harnesses cambian piezas, no el orden de los controles. Los seis guardrails, en ese orden:

1. **Hook de entrada** (UserPromptSubmit): revisa la petición antes de que el modelo la vea.
2. **PreToolUse**: antes de cada herramienta. Si deniega, la llamada se bloquea incluso en modo `bypassPermissions` ([Automate actions with hooks](https://code.claude.com/docs/en/hooks-guide.md)).
3. **Permisos**: se evalúan deny → ask → allow, y las reglas deny valen en todos los modos ([Configure permissions](https://code.claude.com/docs/en/permissions.md), [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
4. **Sandbox**: escritura limitada a la carpeta del proyecto y aviso antes de conectar con sitios no permitidos; por sí solo no es una frontera de seguridad ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md)).
5. **PostToolUse**: después de ejecutar, para formatear, validar o registrar.
6. **Stop hook y verificación**: si el hook bloquea, el bucle sigue; tras ocho bloqueos seguidos, Claude Code lo anula.

## La idea en tres frases

- **El modelo piensa; el harness le da manos, memoria y límites.** Sin harness, un modelo responde una vez. Con él, actúa en bucle: pide herramientas, el harness las ejecuta y le devuelve el resultado hasta que termina ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).
- **Cada pieza es una suposición sobre lo que el modelo no sabe hacer solo.** Por eso el harness caduca ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Claude Code quitó más del 80 % de su prompt de sistema para la generación Claude 5, sin pérdida medible en sus evaluaciones de código ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)).
- **Lo que debe cumplirse siempre va en código, no en el prompt.** El prompt y CLAUDE.md los lee el modelo; los hooks los ejecuta el harness sí o sí ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

## Mapa de la sección

La sección se divide en páginas que se pueden leer en orden o por separado: qué es un harness, su anatomía, cómo construir uno, contexto y memoria, herramientas, MCP y skills, subagentes y multiagente, tareas largas, verificación y evals, seguridad, costes, el harness caduca, benchmarks y adopción, estándares abiertos, patrones y antipatrones, la galería de harnesses y las fuentes.

## Anatomía: pieza a pieza

Catorce piezas agrupadas por familia:

- **Agentes**: el bucle del agente y los subagentes. Un agente gasta unas 4 veces los tokens de un chat y un sistema multiagente unas 15 ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).
- **Contexto y estado**: instrucciones (CLAUDE.md por debajo de 200 líneas, [How Claude remembers your project](https://code.claude.com/docs/en/memory.md)), la ventana de contexto (el menor conjunto posible de tokens de alta señal, [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)) y la memoria fuera de la ventana.
- **Capacidades**: herramientas por intención y no un espejo de la API ([Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)), skills con divulgación progresiva ([Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)) y MCP, que usado como API de código bajó un caso de 150.000 a 2.000 tokens ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)).
- **Control y límites**: hooks deterministas, permisos y sandbox. Contén primero en el entorno y dirige después en el modelo ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).
- **Verificación y señales**: algo que se ejecute y devuelva pasa o falla; si un cambio puede modificar el check que lo juzga, el check está roto ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). Y trazas de coste y tokens desde el primer día.
- **Personas**: quien pide y aprueba. Los usuarios aceptan el 93 % de los avisos de permiso ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)).
- **Fuera del harness**: los servicios externos. Permitir un dominio concede capacidades: en un red team interno, Claude completó 24 de 25 intentos de exfiltrar credenciales ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

## Escalera de madurez

Seis niveles, cada uno sobre el anterior: llamada aumentada, bucle con herramientas, instrucciones y límites, skills con MCP y hooks, verificador y subagentes, y larga duración en equipo. Solo se sube cuando el nivel actual se queda corto en algo medido: cada bloque cuesta tokens, latencia y mantenimiento. Para muchas aplicaciones basta una llamada bien montada ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).

## Elige cómo construirlo

Siete caminos, de más hecho a menos: Claude Code configurado, el Agent SDK, Managed Agents, la API con un bucle propio, un harness abierto (Codex, opencode, Deep Agents, mini-swe-agent), Freehand y construirlo desde cero como ejercicio ([Build Your Own Coding Agent](https://byoharness.dev/)). Cuanto más te dan hecho, menos capas pones tú: bucle, herramientas, contexto, permisos y sandbox, instrucciones, verificación y despliegue.

## Galería de harnesses

Dieciséis harnesses reales y lo que enseña cada uno: Claude Code, el Agent SDK, Managed Agents, el inicializador con agente de código, planner-generator-evaluator, el compilador de C con 16 Claudes en paralelo, el sistema de investigación multiagente, Freehand, Build Your Own Coding Agent, OpenAI Codex, Deep Agents, opencode, goose, Aider, mini-swe-agent y [[sistemas/harness-sdd-claude-code]].

## Diez reglas de oro

1. Empieza por lo más simple y añade complejidad solo cuando haga falta.
2. Trata cada componente como una suposición que caduca y revísalo con cada modelo.
3. Da objetivo, motivos y criterio de «hecho» en lugar de pasos ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
4. Lo que deba cumplirse siempre va en un hook o una regla deny, no en el prompt.
5. Contén primero en el entorno y dirige después en el modelo.
6. Da al agente algo que pueda ejecutar y que devuelva pasa o falla.
7. Que un cambio nunca pueda modificar el check que lo juzga.
8. Guarda el estado fuera de la ventana: ficheros, git o un log de eventos ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
9. Mantén estable el prefijo: no cambies herramientas ni modelo a mitad de sesión ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).
10. Reserva el multiagente para tareas de alto valor.

## Patrones y antipatrones

Una muestra por ámbito. Patrones: divulgación progresiva, salida mínima con error grepeable, poka-yoke, tool search, oráculo de referencia, orquestador con subagentes bien delegados, lista JSON con `passes`, rutina de arranque, comprobación de cierre con un hook Stop, credenciales en una vault, cuarentena y `low` con reintentos en `high`. Antipatrones: instrucciones hinchadas, registrar todo en memoria, espejo de la API, todas las definiciones por adelantado, arquitectura que copia el organigrama, delegación vaga, one-shotting, fallo silencioso como «nada nuevo», el cambio que edita su propio check, revisión sin límite de rondas, pedir permiso para todo y marca de tiempo en el prompt de sistema.

## Costes: lo decide el diseño

El mismo precio por token da costes por tarea muy distintos. En una tarea ilustrativa de 40 turnos con Opus 5.5, la entrada cuesta unos 1,62 USD con caché y 11,20 USD sin ella ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). Tool search recorta un 85 % los tokens de definiciones ([Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)). La estructura sobrante también cuesta: con antipatrones plantados para medirlos, un revisor en cada llamada subió el coste por ticket un 89 % sin mejorar la precisión ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Construir una app costó 9 USD con un agente solo, pero la función central no funcionaba; el harness completo, 200 USD; su versión simplificada, 124,70 USD ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).

## El harness en cifras

Más del 40 % de los pull requests de GitHub empezaban con el borrador de un agente en septiembre de 2026, frente al 17 % de marzo ([Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/)). El 59 % de los encuestados por Stack Overflow usa agentes en el trabajo (31 % en 2025), pero el 68 % prefiere un solo agente, el 63 % rara vez o nunca lo deja en piloto automático y el 60 % le impide cambiar sistemas sin aprobación ([Agents on a leash](https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work/)). Los SDK de MCP superan los 5.000 millones de descargas ([Two Years of MCP Builders](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/)). Con el mismo modelo, Claude Opus 4.6, nueve harnesses distintos van del 58,0 % al 76,4 % en Terminal-Bench 2.0 ([leaderboard](https://www.tbench.ai/leaderboard/terminal-bench/2.0), consultado el 19 de diciembre de 2026). Y la duración de las tareas que los modelos completan al 50 % se duplica cada ~3,6 meses en las pruebas de METR ([METR, noviembre de 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)): por eso caducan las piezas.

## El harness caduca

Piezas que se añadieron y luego sobraron: la herramienta «think» (en tau-bench aerolínea subió pass^5 de 0,100 a 0,340 con Claude 3.7 Sonnet, [The «think» tool](https://www.anthropic.com/research/claude-think-tool); hoy ya no hace falta en la mayoría de casos), el énfasis con «IMPORTANT» y «YOU MUST» que recomendaban las buenas prácticas de abril de 2025, los reinicios de contexto por la «context anxiety» de Sonnet 4.5, los sprints que sobraron con Opus 4.6 y más del 80 % del prompt de sistema de Claude Code con la generación Claude 5.

## ¿Más harness o menos?

Depende del modelo. Freehand, con una sola herramienta `bash`, afirma 61,9 % frente a 54,9 % de Claude Code con Opus 5.5 en Terminal-Bench 4, pero pierde con Sonnet 5.5, 34,9 % frente a 41,6 %: son cifras de su README, sin verificación independiente ([Freehand](https://github.com/microsoft/FreeHand)). En un experimento de diez ejecuciones, un harness llevó un modelo barato de 3 a 10 aciertos y no mejoró a un modelo frontera que ya acertaba siempre, pero multiplicó su coste ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)). Resumen: poda lo que suple al modelo (pasos, rituales, recordatorios) y conserva lo que lo limita y lo comprueba (sandbox, permisos, verificador, estado fuera de la ventana).

## Para leer primero

[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps), [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents), [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents), [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude), [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/), [Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/), [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html), [Freehand](https://github.com/microsoft/FreeHand) y [Build Your Own Coding Agent](https://byoharness.dev/).
