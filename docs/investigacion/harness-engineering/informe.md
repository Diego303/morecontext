## Harness engineering: informe de investigación

Dec 14, 2026 · @Diego

### Resumen

Un harness es todo lo que rodea al modelo para que trabaje como agente: el bucle, las instrucciones, las herramientas, el contexto, la memoria, los permisos, el sandbox y la verificación. Este informe reúne 187 fuentes (30 artículos de anthropic.com/research, 25 de claude.dev, 34 de claude.com, 20 páginas de documentación y 78 del ecosistema) y las ordena en trece secciones con reglas, cifras y patrones citados.

Las conclusiones que se repiten en casi todas las fuentes son seis:

- **El harness importa tanto como el modelo, y caduca.** Cambiar solo el harness subió a LangChain de 52,8 % a 66,5 % en Terminal-Bench 2.0. A la vez, cada pieza codifica una suposición sobre lo que el modelo no sabe hacer, y esa suposición deja de ser cierta con el modelo siguiente: Claude Code quitó más del 80 % de su prompt de sistema para la generación Claude 5 sin pérdida medible.
- **Empieza simple y añade solo lo que mejora un resultado medido.** Un bucle con skills es el punto de partida; el multiagente gasta ~15 veces los tokens de un chat y solo compensa en tareas paralelizables de alto valor.
- **El contexto es un presupuesto.** Divulgación progresiva (skills), tool search, código en lugar de resultados intermedios (150.000 a 2.000 tokens) y estado fuera de la ventana en archivos, git o un log de eventos.
- **Quien hace no juzga.** Verificador separado, con criterios explícitos y una sola pasada final; un revisor en cada llamada subió el coste un ~89 % sin ganar precisión.
- **La seguridad vive en el entorno, no en el prompt.** Sandbox, credenciales fuera, reglas deny y hooks. Los usuarios aprobaban ~93 % de los avisos de permiso; el sandbox los redujo un 84 %.
- **El coste lo decide el diseño.** Caché (1,62 frente a 11,20 USD por sesión), turnos, effort y modelo pesan más que la tarifa.
El informe termina con una propuesta para llevar todo esto a MoreContext: una sección de harness engineering con portada visual y trece subpáginas, y una página de disciplinas con tarjetas. La maqueta HTML que acompaña a este informe muestra esa portada.

Las citas en inglés salen de resúmenes de lectura y conviene confirmarlas en la página original antes de publicarlas. Donde las fuentes se contradicen, el texto lo dice.

### Qué es un harness

Un harness es todo el código, la configuración y la lógica que rodea al modelo y lo convierte en agente. Cambiar solo esa capa llevó un agente de fuera del Top 30 al Top 5 de Terminal-Bench 2.0 ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)). El término se popularizó en febrero de 2026, aunque Anthropic ya hablaba de harnesses para tareas largas en noviembre de 2025 ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).

#### Las definiciones

**Anthropic** usa la palabra en dos sentidos. En Managed Agents, el harness es el "cerebro": el bucle que llama a Claude y enruta sus llamadas a herramientas, separado de la sesión (registro de eventos) y del sandbox (las "manos") ([Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/research/managed-agents)). Managed Agents se presenta como un **meta-harness**: fija interfaces estables para que harness, sesión y sandbox se puedan sustituir por separado.

La segunda idea de Anthropic es que el harness caduca. "every component in a harness encodes an assumption about what the model can't do on its own" ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). El blog de desarrolladores lo resume como **unhobbling**: equilibrar añadir estructura con apartarse del camino de Claude, porque la estructura que parcheaba un modelo antiguo se vuelve antipatrón con el siguiente ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

Para Anthropic, un agente es un LLM que usa herramientas de forma autónoma en bucle ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). La documentación del Agent SDK lo define como una aplicación que completa una tarea planificando sus pasos y llamando a herramientas ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)).

Fuera de Anthropic hay cinco formulaciones de referencia:

- **OpenAI** (Ryan Lopopolo, febrero de 2026) describe el oficio: el ingeniero deja de escribir código y pasa a diseñar entornos, especificar intenciones y construir bucles de retroalimentación. Las personas dirigen y los agentes ejecutan ([Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering)).
- **Birgitta Böckeler** (Thoughtworks, en martinfowler.com) define el harness como herramientas y prácticas que mantienen al agente bajo control. Lo divide en **guides** (feedforward) y **sensors** (feedback), computacionales o inferenciales ([Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)).
- **LangChain** formula "agente = modelo + harness": todo lo que no es el modelo forma parte del harness ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)).
- **Microsoft FreeHand** aplica la "Bitter Lesson": el modelo decide y el harness se reduce a una shell, memoria propia y un medidor ([Freehand](https://github.com/microsoft/FreeHand)).
- **BYO Harness** (Bettatech) insiste en que el mismo modelo detrás de harnesses distintos se comporta como productos distintos ([00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)).
Thoughtworks lo define como la práctica de mejorar el entorno en el que operan los modelos ([harness engineering, Thoughtworks Decoder](https://www.thoughtworks.com/en-cn/insights/decoder/h/harness-engineering)). Daniel Miessler propone separar el QUÉ (intención, criterio) del CÓMO (pasos), porque el CÓMO envejece mal ([The Answer to the Harness Question](https://danielmiessler.com/blog/the-answer-to-the-harness-question)).

#### Qué incluye y qué no

Según LangChain, el harness incluye bucle, prompt de sistema, herramientas (con skills y MCP), sistema de archivos, sandbox, orquestación de subagentes y hooks ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)). O'Reilly lo reduce a cinco funciones: bucle, ejecución de herramientas, gestión de contexto, estado y seguridad ([Stop Overengineering Your Agent Harness](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/)).

Quedan fuera los pesos del modelo. El postmortem de abril de 2026 lo muestra: tres cambios de harness (esfuerzo por defecto, limpieza de caché y una línea de verbosidad) degradaron Claude Code sin tocar el modelo ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)). Para Anthropic, al evaluar un agente se evalúan juntos harness y modelo ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).

Böckeler distingue dos capas. El harness interno lo trae la herramienta (Claude Code, Cursor) y el harness externo lo construye el usuario con reglas, sensores y flujos ([Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)). Advierte de que unos archivos de reglas en Markdown, o un revisor de un solo prompt, no llegan a ser un harness ([Harness Engineering - first thoughts](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering-memo.html)).

#### Diferencia con agente, framework, SDK y scaffold

| Término | Qué es | Ejemplo en las fuentes |
|---|---|---|
| Agente | Modelo más harness funcionando sobre una tarea | Claude Code ejecutando un encargo |
| Harness | Todo lo que no es el modelo: bucle, herramientas, contexto, permisos, estado | Claude Code, Codex CLI, FreeHand |
| Scaffold | Sinónimo frecuente de harness en evals y benchmarks | Scaffold mínimo de SWE-bench con un prompt, bash y un editor |
| Framework | Biblioteca para montar tu propio harness | LangGraph y Deep Agents, Strands, Rivet |
| SDK | Harness empaquetado como biblioteca | Claude Agent SDK ("Claude Code como librería") |
| Meta-harness | Infraestructura con interfaces estables sobre la que corre un harness | Claude Managed Agents |

Anthropic usa "scaffold" en su artículo de SWE-bench y en la guía de evals ([Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet); [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Sobre frameworks, recomienda empezar con la API directa y entender el código de debajo, porque las capas opacas ocultan prompts y respuestas ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). El Agent SDK ofrece el mismo bucle, herramientas y gestión de contexto que Claude Code ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)).

#### Por qué importa: cuánto cambia el resultado

Las cifras disponibles muestran que el harness mueve el resultado tanto como un cambio de modelo, y que el efecto depende del modelo.

| Caso | Condición | Resultado | Fuente |
|---|---|---|---|
| deepagents-cli (LangChain) | Terminal-Bench 2.0, gpt-5.2-codex, solo cambia el harness | 52,8 % a 66,5 % (+13,7 puntos) | [Improving Deep Agents](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) |
| App de juego (Anthropic) | Opus 4.5, solo frente a harness de tres agentes | 20 min y 9 USD con la función central rota; 6 h y 200 USD con app funcional | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Tool Search (Anthropic) | Evals MCP | Opus 4 de 49 % a 74 %; Opus 4.5 de 79,5 % a 88,1 % | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| SWE-bench (Anthropic) | Descripciones de herramientas refinadas, Claude 3.5 Sonnet | 49 % frente al 45 % del estado del arte previo | [Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet) |
| Recursos del sandbox (Anthropic) | Terminal-Bench 2.0, solo cambian CPU y RAM | Brecha de 6 pp (p < 0,01) | [Quantifying infrastructure noise](https://www.anthropic.com/research/infrastructure-noise) |
| Prompt de sistema de Claude Code | Opus 5 y Fable 5 | Más del 80 % del prompt eliminado sin pérdida medible | [The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) |
| FreeHand frente a Claude Code | Terminal-Bench 4, Claude Opus 5.5 | 61,9 % a 3,38 USD frente a 54,9 % a 4,91 USD | [Freehand](https://github.com/microsoft/FreeHand) |
| FreeHand frente a Claude Code | Terminal-Bench 4, Claude Sonnet 5.5 | 34,9 % frente a 41,6 % (gana Claude Code) | [Freehand](https://github.com/microsoft/FreeHand) |
| Behavioral harness (Naresh Jain) | Modelo barato GPT-6 Luna, 10 ejecuciones | De 3/10 a 10/10 | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) |
| Behavioral harness (Naresh Jain) | Modelo frontera GPT-6 Sol | 10/10 en ambos casos; ~0,41 USD sin harness frente a ~2,68 USD con él | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) |

Las cifras de FreeHand proceden de su README y no se han verificado de forma independiente. El experimento de Naresh Jain es un único caso de diez ejecuciones, y su autor lo presenta como hipótesis.

La lectura conjunta coincide entre fuentes. Con modelos débiles, el andamiaje compensa; con modelos frontera, añadir piezas puede costar más sin ganar nada ([Freehand](https://github.com/microsoft/FreeHand); [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)). Anthropic llega a lo mismo: quitó reinicios de contexto con Opus 4.5 y sprints con Opus 4.6 ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).

BYO Harness lo resume así: "Get the harness right and a mid-tier model feels great; get it wrong and a frontier model feels broken." ([00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)).

### Anatomía de un harness

Un harness tiene unas quince piezas que se agrupan en cinco capas: núcleo, capacidades, control, contexto y estado, y calidad y operación. Claude Code las reúne casi todas con unas 20 herramientas integradas ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)), y LangChain propone una lista parecida: prompts, herramientas, sistema de archivos, sandbox, orquestación y hooks ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)).

#### Capa 1. Núcleo

**Bucle del agente.** Es el ciclo en el que el modelo decide, el harness ejecuta las herramientas pedidas y se repite hasta que no hay más llamadas. Resuelve que el modelo actúe varias veces con resultados reales del entorno.

En el Agent SDK, el bucle termina con un `ResultMessage` y se limita con `max_turns` y `max_budget_usd`. Poner presupuesto es "un buen valor por defecto" en producción ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)). Anthropic lo resume como reunir contexto, actuar y verificar ([Building agents with the Claude Agent SDK](https://claude.com/blog/building-agents-with-the-claude-agent-sdk)).

BYO Harness añade dos reglas de implementación: los errores de herramienta vuelven al modelo como texto, nunca como excepción, y el bucle termina por cualquier `stop_reason` distinto de `tool_use` ([01 The agent loop](https://www.byoharness.dev/chapters/01-the-agent-loop.html)).

**Prompt de sistema e instrucciones.** El prompt de sistema define el comportamiento genérico; CLAUDE.md o AGENTS.md aportan lo específico del proyecto. Resuelve no tener que reexplicar el proyecto en cada sesión. CLAUDE.md se carga al iniciar y pasa a formar parte del prompt de sistema ([Using CLAUDE.md files](https://claude.com/blog/using-claude-md-files)). Claude Code lee AGENTS.md si no hay CLAUDE.md, y conviene mantener cada archivo por debajo de 200 líneas ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)).

Fuera de Anthropic, OpenAI recomienda un AGENTS.md de unas 100 líneas como mapa del repo ([Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering)). BYO Harness habla de 5 a 10 KB ([15 Project context with AGENTS.md](https://www.byoharness.dev/chapters/15-agents-md.html)).

#### Capa 2. Capacidades

**Herramientas.** Son funciones con nombre, descripción y esquema que el modelo puede llamar. Resuelven que el modelo actúe sobre el mundo. Las herramientas cliente (bash, editor de texto, memoria) corren en tu aplicación; las de servidor (búsqueda web, ejecución de código, tool search) corren en Anthropic ([Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md)). En el SDK, Read, Glob y Grep pueden ir en paralelo y Edit, Write y Bash van en secuencia ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

**MCP.** Es un protocolo abierto (JSON-RPC 2.0) para conectar el agente con datos y herramientas externas, con autenticación y descubrimiento comunes ([Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/index.md)). Resuelve el problema M×N de integrar cada agente con cada servicio ([Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp)). En Claude Code se configura en `.mcp.json` compartido o en la configuración global ([Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices)).

**Skills.** Una skill es un directorio con un `SKILL.md` y recursos opcionales que se cargan por divulgación progresiva ([Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)). Resuelven empaquetar conocimiento procedimental sin pagar su coste de contexto hasta usarlo. En Claude Code viven en `.claude/skills/<nombre>/SKILL.md` ([Extend Claude with skills](https://code.claude.com/docs/en/skills.md)).

**Subagentes.** Son bucles separados con su propia ventana de contexto, prompt, herramientas y permisos ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)). Resuelven aislar lectura voluminosa, paralelizar y limitar herramientas. En Claude Code se definen en `.claude/agents/` y hay integrados como Explore y Plan ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)).

#### Capa 3. Control

**Hooks.** Son comandos que el harness ejecuta en puntos fijos del ciclo de vida, como PreToolUse, PostToolUse, Stop o SessionStart. Resuelven que algo ocurra siempre en vez de depender del modelo ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Un PreToolUse que sale con código 2 bloquea la llamada, y un `deny` desde un hook bloquea incluso en `bypassPermissions` ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Corren en tu proceso y no consumen contexto ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

En 2026, Claude Code añadió los **mods**: funciones TypeScript dentro de plugins que pueden reescribir eventos y dibujar interfaz ([Customize Claude Code with mods](https://claude.com/blog/claude-code-mods)). Anthropic insiste en que son "a safety net, not a permission system" ([Getting started with Claude Code mods](https://claude.dev/blog/getting-started-with-claude-code-mods/)).

**Permisos y modos.** Son reglas que se evalúan en orden deny, ask y allow, más un modo de sesión ([Configure permissions](https://code.claude.com/docs/en/permissions.md)). Resuelven qué puede hacer el agente sin preguntar. Los modos de Claude Code son default, acceptEdits, plan, dontAsk, auto y bypassPermissions ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

El modo auto existe por la fatiga de aprobación: los usuarios aprobaban el 93 % de los avisos ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). Su clasificador bloquea ~0,4 % de comandos benignos y deja pasar ~17 % de acciones arriesgadas reales ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)).

**Sandbox.** Es un entorno que limita archivos y red mientras corre el código. Resuelve dar autonomía sin pedir permiso por cada acción. El sandbox de Bash de Claude Code usa bubblewrap en Linux y Seatbelt en macOS y redujo un 84 % los avisos de permiso en uso interno ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)). La documentación actual advierte de que ese sandbox no es una frontera de seguridad frente a entradas hostiles; para eso, contenedor o VM ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md)).

Anthropic describe tres patrones de contención: contenedor efímero (claude.ai), sandbox de SO con humano en el bucle (Claude Code) y VM local (Cowork) ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

**Credenciales.** Son tokens y claves que el agente necesita para servicios externos. El problema es que una inyección de prompts que lea el entorno podría robarlos. En Managed Agents los tokens de Git se usan al clonar y MCP pasa por un proxy que saca credenciales de una bóveda: "The harness is never made aware of any credentials." ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). En Claude Code on the web, un proxy de git valida una credencial de alcance limitado antes de añadir el token real ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)).

#### Capa 4. Contexto y estado

**Gestión de contexto.** Agrupa compactación, edición de contexto y carga diferida de herramientas. Resuelve el context rot: con más tokens, la precisión y el recuerdo caen ([Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md)). La compactación resume turnos antiguos; la edición de contexto borra resultados de herramientas o bloques de thinking; tool search carga definiciones bajo demanda ([Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction); [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md); [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)). En Claude Code, tras compactar el agente sigue con el resumen y los cinco archivos más recientes ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)).

**Memoria y estado en archivos.** Son notas, registros de progreso y listas de tareas fuera de la ventana. Resuelven que cada sesión empiece sin memoria.

Un ejemplo es el par `claude-progress.txt` y lista de funcionalidades en JSON ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). Otro es el memory tool con su directorio `/memories` ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)). En Claude Code está el `MEMORY.md` de auto memory, del que se cargan 200 líneas o 25 KB ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)).

**Sesión y registro de eventos.** Es un log de solo anexado con todo lo ocurrido, guardado fuera de la ventana de contexto. Resuelve reanudar tras un fallo, trazar y reproducir. En Managed Agents, `wake(sessionId)` y `getSession(id)` recuperan un harness caído desde el último evento ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). En el Agent SDK, el `session_id` permite reanudar o bifurcar ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

#### Capa 5. Calidad y operación

**Verificación.** Son tests, builds, linters, pruebas de navegador o un agente evaluador que dan una señal de pasa o falla. Resuelve que el agente declare victoria sin pruebas. Claude Code ofrece `/goal`, el hook Stop, `/verify` y `/code-review` en un subagente sin contexto previo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Anthropic separa generador y evaluador porque los agentes se alaban a sí mismos ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).

Böckeler llama a estas piezas **sensors** y recomienda los computacionales (deterministas, de milisegundos a segundos) antes que los inferenciales ([Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)).

**Observabilidad y coste.** Son trazas, contadores de tokens y topes de gasto. Resuelven saber qué hizo el agente y cuánto costó. Claude Code tiene `/usage`, `/cost` y `/context` ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)), y Managed Agents exporta OpenTelemetry ([The evolution of agentic surfaces](https://claude.com/resources/articles/building-with-claude-managed-agents)). El equipo de Claude Code alerta sobre la tasa de aciertos de caché y declara incidentes si baja ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).

FreeHand muestra al modelo tras cada turno el tamaño de contexto, tokens, coste y tiempo ([Freehand](https://github.com/microsoft/FreeHand)). BYO Harness separa cuatro contadores (entrada, salida, escritura y lectura de caché) porque tienen precios distintos ([16 The token viewer](https://www.byoharness.dev/chapters/16-token-viewer.html)).

#### Determinista frente a no determinista

La documentación de Claude Code divide las piezas en dos grupos ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Prompt, CLAUDE.md y skills son consejos que el modelo decide seguir. Hooks, reglas deny y managed settings los aplica el harness siempre.

La regla práctica es mover a un hook lo que Claude sigue ignorando con énfasis, y borrar el hook que solo expresa una preferencia ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). 8th Light lo formula así: las instrucciones a un modelo son sugerencias ([From AI Code to Trusted Software](https://8thlight.com/insights/harness-engineering-in-practice)).

#### Tabla resumen

| Componente | Capa | Para qué sirve | Dónde vive en Claude Code |
|---|---|---|---|
| Bucle del agente | Núcleo | Repetir decidir, actuar y verificar | Interno; `--max-turns`, `--max-budget-usd` |
| Prompt e instrucciones | Núcleo | Contexto del proyecto y comportamiento base | `CLAUDE.md`, `CLAUDE.local.md`, `.claude/rules/`, `AGENTS.md` |
| Herramientas | Capacidades | Actuar sobre archivos, shell y web | Read, Edit, Write, Bash, Grep, Glob, WebFetch, Agent, Skill |
| MCP | Capacidades | Conectar servicios externos | `.mcp.json`, `/mcp` |
| Skills | Capacidades | Procedimientos cargados bajo demanda | `.claude/skills/<nombre>/SKILL.md`, `~/.claude/skills/` |
| Subagentes | Capacidades | Aislar contexto, paralelizar, limitar herramientas | `.claude/agents/`, Explore, Plan |
| Hooks y mods | Control | Acciones deterministas en el ciclo de vida | `.claude/settings.json`, `/hooks`, plugins |
| Permisos y modos | Control | Qué se ejecuta sin preguntar | `permissions` en settings, managed settings, Shift+Tab |
| Sandbox | Control | Limitar archivos y red del shell | `/sandbox`; nube: VM por sesión |
| Credenciales | Control | Usar servicios sin exponer tokens | Proxy de git en la nube; vaults en Managed Agents |
| Gestión de contexto | Contexto y estado | Evitar context rot y coste | `/compact`, `/clear`, `/rewind`, autocompactación, ToolSearch |
| Memoria y estado en archivos | Contexto y estado | Continuidad entre sesiones | Auto memory (`MEMORY.md`), archivos de progreso, git |
| Sesión y eventos | Contexto y estado | Reanudar, trazar, reproducir | `--continue`, `--resume`, transcripciones en `~/.claude/projects/` |
| Verificación | Calidad | Señal pasa/falla con evidencia | `/goal`, hook Stop, `/verify`, `/code-review` |
| Observabilidad y coste | Calidad | Medir tokens, gasto y caché | `/usage`, `/cost`, `/context`, OpenTelemetry |

Los nombres de comandos y límites cambian entre versiones. La propia documentación muestra 3 niveles de anidado de subagentes por defecto, mientras que un artículo de junio de 2026 hablaba de 5 ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md); [Steering Claude Code](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)).

### Cómo construir uno

Hay seis caminos para tener un harness, y en todos casi todo el trabajo es configurar: BYO Harness reparte el esfuerzo en ~1 % construir, ~10 % extender y ~89 % configurar ([00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)). Anthropic, OpenAI y BYO Harness coinciden en empezar por lo más simple y añadir piezas solo cuando un fallo medido lo justifica.

#### Los caminos

**Claude Code configurado.** Usas el harness de Anthropic y lo adaptas con CLAUDE.md, reglas por ruta, skills, hooks, subagentes y plugins. Un artículo de Anthropic cuenta siete mecanismos de dirección: CLAUDE.md, rules, skills, subagentes, hooks, output styles y añadir al prompt de sistema ([Steering Claude Code](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)). Los plugins empaquetan comandos, subagentes, servidores MCP y hooks y se instalan con `/plugin` ([Customize Claude Code with plugins](https://claude.com/blog/claude-code-plugins)).

**Claude Agent SDK.** Es el mismo bucle, herramientas y gestión de contexto de Claude Code como biblioteca de Python o TypeScript ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Carga skills, comandos y memoria desde `.claude/` y `~/.claude/`. Dos restricciones: los productos de terceros deben usar API key, sin login de claude.ai, y no pueden llamarse "Claude Code" ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)).

**Claude Managed Agents.** Es un harness alojado por Anthropic, en beta, para trabajo largo y asíncrono ([Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)). Defines un Agent (modelo, prompt, herramientas, MCP, skills) y un Environment una vez, y lanzas Sessions que reciben Events.

Cuesta 0,08 USD por hora de sesión activa más los tokens ([Claude Managed Agents: get to production 10x faster](https://claude.com/blog/claude-managed-agents)). No tiene cobertura ZDR salvo con sandbox autoalojado ([Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)).

**Desde cero sobre la API.** Escribes tu propio bucle con el Client SDK o usas su tool runner beta, que ejecuta el bucle de herramientas por ti ([Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md)). Anthropic lo recomienda para empezar, porque así entiendes el código de debajo ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Su scaffold de SWE-bench con Claude 3.5 Sonnet tenía un prompt, una herramienta bash y una de edición ([Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)).

**Frameworks y harnesses open source.** Deep Agents de LangChain trae sistema de archivos virtual, skills, memoria con AGENTS.md, subagentes y permisos por ruta ([Deep Agents, Harness](https://docs.langchain.com/oss/python/deepagents/harness)). mini-swe-agent cabe en unas 100 líneas de Python con solo bash y supera el 74 % en SWE-bench Verified ([mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)). Otros con licencia abierta son opencode (MIT) y Codex CLI (Apache-2.0) ([opencode](https://github.com/anomalyco/opencode); [OpenAI Codex CLI](https://github.com/openai/codex)).

**FreeHand.** Es el harness mínimo de Microsoft para modelos frontera: una sola herramienta (`bash`), prompt de unas 200 palabras, compactación automática desactivada y un medidor de coste ([Freehand](https://github.com/microsoft/FreeHand)). No tiene sandbox ni aprobaciones; para código no confiable pide contenedor o VM ([Freehand security](https://github.com/microsoft/FreeHand/blob/main/docs/security.md)). Su README dice que con modelos pequeños rinden mejor los harnesses tradicionales.

**BYO Harness.** Es un curso para construir un agente de programación de ~1.000 líneas en Go ([00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)). Sirve para aprender cómo funciona cada pieza, y prioriza la legibilidad sobre la robustez de producción.

#### Cuándo usar cada camino

| Camino | Cuándo usarlo | Qué te da hecho | Qué tienes que poner tú |
|---|---|---|---|
| Claude Code configurado | Programación y trabajo en repos, uso interactivo o headless (`claude -p`) | Bucle, ~20 herramientas, compactación, permisos, sandbox, subagentes | CLAUDE.md, skills, hooks, reglas, verificación |
| Agent SDK | Agente propio dentro de tu proceso con las capacidades de Claude Code | Lo mismo que Claude Code, programable | Tu aplicación, despliegue, sandbox, credenciales |
| Managed Agents | Agentes de producción largos, asíncronos o programados | Bucle, sandbox en la nube, sesión duradera, vaults, memoria | Definición del agente, herramientas, evals |
| API directa con bucle propio | Control fino, aprender, casos simples | Solo el modelo y las herramientas de servidor | Todo el harness |
| Deep Agents, mini-swe-agent, opencode, Codex | Necesitas código abierto o varios proveedores | Bucle y piezas básicas | Configuración y extensiones |
| FreeHand | Modelos frontera y mínima intervención del harness | Bucle con bash, medidor, sesiones | Aislamiento (contenedor o VM) y criterio |
| BYO Harness | Entender el harness por dentro | Un currículo y código de referencia | Todo, como ejercicio |

La documentación del Agent SDK propone la misma elección: CLI para uso interactivo, Agent SDK en tu proceso, Client SDK si escribes el bucle y Managed Agents para el harness alojado ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Para manejar el bucle desde otro lenguaje, se puede ejecutar la CLI con `-p` y `--output-format json`. Anthropic añade un antipatrón: mantener un bucle propio cuando no diferencia tu producto ([The evolution of agentic surfaces](https://claude.com/resources/articles/building-with-claude-managed-agents)).

#### El método BYO Harness paso a paso

El currículo de BYO Harness ordena las piezas por dependencia, y cada capítulo elige una alternativa y dice su coste ([00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)):

- Bucle mínimo con tres herramientas (`bash`, `read_file`, `write_file`), unas 130 líneas ([01 The agent loop](https://www.byoharness.dev/chapters/01-the-agent-loop.html)).
- Puerta de permisos en el harness, con "no" por defecto y la denegación devuelta como `isError: true` ([02 The permission gate](https://www.byoharness.dev/chapters/02-the-permission-gate.html)).
- Interfaz `Provider` para no depender de un backend; solo un archivo importa el SDK ([03 The provider interface](https://www.byoharness.dev/chapters/03-the-provider-interface.html)).
- Interfaz de usuario, comandos slash y estado de conversación (el slice `messages` es la única fuente de verdad) ([06 Conversation state](https://www.byoharness.dev/chapters/06-conversation-state.html)).
- Compactación como estrategia intercambiable con punto de corte seguro ([07 Compaction strategies](https://www.byoharness.dev/chapters/07-compaction-strategies.html)).
- Herramientas enchufables con un registro, ordenadas por nombre para no romper la caché ([09 Plug-and-play tools](https://www.byoharness.dev/chapters/09-plug-and-play-tools.html)).
- Subagentes como herramientas `delegate_<nombre>` con contexto propio ([11 Subagents](https://www.byoharness.dev/chapters/11-subagents.html)).
- Extras: MCP, AGENTS.md, visor de tokens, prompt caching, aprobación con diff y memoria persistente ([13 What's next](https://www.byoharness.dev/chapters/13-whats-next.html)).
Una lección del curso aplica a cualquier camino: un Claude Code mal configurado, con un AGENTS.md de 50 KB que se contradice, funciona tan mal como un harness mal construido ([13 What's next](https://www.byoharness.dev/chapters/13-whats-next.html)).

#### Procedimiento recomendado

Este procedimiento combina lo que dicen Anthropic, OpenAI y BYO Harness. Cada paso indica de quién viene.

- **Empieza con una sola llamada o un bucle mínimo.** Para muchas aplicaciones basta una llamada con recuperación y ejemplos. Añade complejidad solo si mejora resultados de forma demostrable ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Con un modelo capaz, da el máximo control al modelo y mantén el scaffold mínimo ([Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)).
- **Escribe evals antes de crecer.** Anthropic recomienda empezar con 20 a 50 tareas sacadas de fallos reales ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Para skills, mide la línea base sin la skill y crea al menos tres escenarios ([Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices.md)).
- **Dale al agente una comprobación pasa/falla.** "Give Claude something it can run that comes back pass or fail." ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Pide evidencia (comando y salida) en lugar de la afirmación de que los tests pasan.
- **Pon el conocimiento en el repositorio.** Para OpenAI, lo que el agente no puede leer en contexto no existe. AGENTS.md es un mapa y el detalle vive en `docs/` ([Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering)). Anthropic pide escribir solo lo que Claude no puede deducir leyendo el repo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- **Pon los límites en el harness.** El prompt orienta, pero no obliga. Permisos en la capa del harness ([02 The permission gate](https://www.byoharness.dev/chapters/02-the-permission-gate.html)); lo que no admite excepciones va a hooks, reglas deny o managed settings ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- **Añade una pieza por cada fallo repetido.** Cuando el agente falla, OpenAI busca la capacidad o el entorno que falta en lugar de pedirle que se esfuerce más ([Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering)). Anthropic propone pasar a CLAUDE.md lo que ya corregiste dos veces ([The AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)).
- **Mide coste y tokens desde el principio.** Pon topes de turnos y gasto ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)) y un visor de tokens ([16 The token viewer](https://www.byoharness.dev/chapters/16-token-viewer.html)).
- **Poda con cada modelo nuevo.** Vuelve a pasar los evals y quita lo que ya no ayuda (siguiente apartado).
Las fuentes coinciden en que la mayor parte del esfuerzo llega después del primer prototipo. Cresta calcula ~20 % para la construcción inicial y ~80 % para probar, optimizar y mejorar ([How Cresta turned CX expertise into an agent builder](https://claude.com/es/resources/articles/how-cresta-turned-cx-expertise-into-an-agent-builder-on-the-claude-agent-sdk)).

#### Quitar piezas cuando el modelo mejora

Anthropic documenta varias podas. Los reinicios de contexto contra la "context anxiety" de Sonnet 4.5 sobraron con Opus 4.5 ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). Con Opus 4.6 desaparecieron los sprints y el evaluador pasó a una sola pasada final ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Para Opus 5 y Fable 5, Claude Code eliminó más del 80 % de su prompt de sistema sin pérdida medible ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)).

El artículo de unhobbling da el coste de no podar ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)):

| Pieza heredada | Efecto medido |
|---|---|
| Revisor en cada llamada a herramienta | ~+89 % de coste sin ganar precisión |
| Mandato de delegar en subagentes | ~+55 % de coste |
| Ritual de repetir consultas | ~+23 % de coste por ticket sin ganar precisión |
| "Be extra careful" en el prompt | ~+11 % de coste |

Los autores aclaran que esos antipatrones los plantaron ellos, así que las cifras son ilustrativas. La recomendación es sustituir los "boosters" (IMPORTANT, MUST) por el parámetro `effort` y dar objetivo, motivos y criterios de finalización en lugar de pasos ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Claude Code tiene `/doctor prompt-audit` y, para harnesses propios, `/claude-api prompt-audit` y `/claude-api harness-audit`.

Fuera de Anthropic dicen lo mismo. LangChain trata los guardrails como soluciones temporales que probablemente desaparecerán ([Improving Deep Agents](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)). O'Reilly advierte del "efecto Kirby": los modelos absorben el harness que los rodea ([Stop Overengineering Your Agent Harness](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/)).

La poda también tiene un método. Anthropic quitó un componente cada vez y midió su impacto, porque una simplificación radical falló ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).

#### Cómo medir

- **Evals propias, repetidas.** Cada tarea más de una vez: en un caso, una regresión apareció solo en una de dos ejecuciones ([Building agents: When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
- **Califica el resultado.** Puntúa lo que produjo el agente y deja libre el camino, con graders deterministas cuando se pueda ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).
- **Train y test.** El comando `/claude-api hillclimb` conserva un cambio solo si mejoran ambos conjuntos y recomienda no fusionar si la ganancia está dentro del ruido ([Automating eval design and hillclimbing](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)).
- **Coste por tarea completada.** El coste por llamada al modelo engaña; cuenta lo que cuesta cada tarea terminada ([A guide to the anatomy of effective commerce agents](https://claude.com/blog/the-anatomy-of-effective-commerce-agents)).
- **Entorno declarado.** Diferencias menores de 3 pp entre configuraciones pueden ser ruido de infraestructura ([Quantifying infrastructure noise](https://www.anthropic.com/research/infrastructure-noise)).
- **Antes y después de cada cambio de prompt o modelo.** El postmortem de abril de 2026 pide evals por modelo y ablaciones línea a línea ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)).
### Contexto y memoria

El contexto es un recurso finito con rendimientos decrecientes. El harness debe dar al modelo el menor conjunto de tokens de alta señal que maximice el resultado ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). Con más tokens, la precisión y el recuerdo se degradan, un fenómeno que Anthropic llama **context rot** ([Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md)).

#### Context engineering

Anthropic define el **context engineering** como la evolución del prompt engineering: curar qué tokens entran en cada inferencia ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). El contexto incluye prompt de sistema, herramientas, ejemplos, historial, datos externos y MCP. Cada token consume un **attention budget**: para n tokens hay n² relaciones por pares.

Las reglas del artículo de septiembre de 2025 son estas ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)):

- **Altitud correcta del prompt.** Ni lógica if-else frágil ni guía vaga que asume contexto compartido. Empieza con un prompt mínimo y añade instrucciones según los fallos que observes.
- **Herramientas mínimas.** Autocontenidas, robustas a errores y con poco solapamiento. Si un ingeniero humano no sabría qué herramienta usar, el agente tampoco.
- **Ejemplos canónicos.** Un conjunto diverso de ejemplos típicos funciona mejor que una lista exhaustiva de casos límite.
- **Contexto just-in-time.** Guardar identificadores ligeros (rutas, consultas, enlaces) y cargar el contenido con herramientas cuando haga falta. La estrategia híbrida carga algo al inicio, como CLAUDE.md, y explora el resto.
- **Hacer lo más simple que funcione.** Esperar que una ventana más grande lo resuelva es un antipatrón.
Para tareas largas, el mismo artículo combina tres técnicas: compactación, notas estructuradas fuera de la ventana (NOTES.md, listas de tareas) y subagentes que exploran con decenas de miles de tokens y devuelven 1.000 a 2.000 ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)).

En Claude Code, Anthropic cambió RAG por búsqueda: una herramienta Grep deja que Claude construya su propio contexto ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)). Para bases de conocimiento menores de 200.000 tokens (~500 páginas), Anthropic recomienda meterlas enteras en el prompt con caché ([Introducing Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval)).

#### Lo que cambió con la generación Claude 5

En julio de 2026 Anthropic publicó reglas nuevas para Opus 5 y Fable 5, que necesitan menos restricciones ([The new rules of context engineering for Claude 5 generation models](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)):

| Antes | Ahora |
|---|---|
| Dar reglas | Dar un objetivo y dejar que Claude use su juicio |
| Dar ejemplos | Diseñar interfaces (parámetros expresivos, enums) |
| Todo por adelantado | Divulgación progresiva (skills, herramientas diferidas, árbol de archivos) |
| Repetir instrucciones | Instrucciones de uso solo en la descripción de la herramienta |
| Memoria escrita a mano en CLAUDE.md | Auto memory |
| Specs simples | Referencias ricas (HTML, tests, rúbricas, agentes verificadores) |

Aquí hay una tensión entre fuentes. La guía de prompting sigue recomendando 3 a 5 ejemplos ([Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md)), mientras que el artículo de Claude 5 dice que los ejemplos restringen el espacio de exploración.

La documentación de Claude Code también relaja la gestión de contexto. Con ventana de 1M y autocompactación, gestionar el contexto de forma agresiva ya no debe ser la restricción principal ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Aun así, se paga por contexto innecesario.

#### Compactación

La **compactación** sustituye los turnos antiguos por un resumen. El artículo de 2025 pide maximizar primero el recuerdo y luego la precisión, y señala que limpiar resultados viejos de herramientas es la forma más ligera ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)).

En la API, la compactación en servidor es la estrategia principal ([Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md)). Hay tres enfoques: bajo demanda, por umbral de tokens y con resumidor propio, y la documentación recomienda el primero donde exista ([Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)). Está en beta para Claude 4.6 y posteriores.

En el Agent SDK y Claude Code la compactación es automática y se personaliza de tres formas ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)):

- Una sección en CLAUDE.md sobre qué conservar, porque CLAUDE.md se reinyecta en cada petición.
- Un hook `PreCompact`.
- `/compact` con instrucciones.
Tras compactar, un hook `SessionStart` con matcher `compact` puede reinyectar el contexto crítico ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Las skills invocadas se reanexan con sus primeros 5.000 tokens y un presupuesto compartido de 25.000 ([Extend Claude with skills](https://code.claude.com/docs/en/skills.md)).

El momento importa por la caché. Compactar a 150K tokens con Opus 5.5 cuesta ~0,25 USD y se amortiza en ~10 turnos; tras una pausa con la caché caducada cuesta ~0,75 USD ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). Por eso Anthropic aconseja compactar antes de alejarse del teclado ([Maximizing the value of your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions)).

Fuera de Anthropic hay posturas distintas. FreeHand desactiva la compactación automática y deja que el modelo pode su historial ([Freehand](https://github.com/microsoft/FreeHand)). BYO Harness la implementa como estrategia intercambiable y, si no encuentra un punto de corte seguro, no hace nada ([07 Compaction strategies](https://www.byoharness.dev/chapters/07-compaction-strategies.html)).

#### Edición de contexto

La **edición de contexto** (beta) borra contenido del historial en el servidor antes de que llegue a Claude; tu cliente conserva el historial completo ([Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md)). Tiene dos estrategias:

| Estrategia | Qué borra | Parámetros clave |
|---|---|---|
| `clear_tool_uses_20250919` | Resultados de herramientas antiguos (y entradas con `clear_tool_inputs`) | `trigger` (100.000 tokens por defecto), `keep` (3 usos por defecto), `clear_at_least`, `exclude_tools` |
| `clear_thinking_20251015` | Bloques de thinking | Va primero en `edits` si se combina |

Borrar resultados invalida la caché del prefijo, así que `clear_at_least` debe compensar el coste de reescribirla. Con el memory tool activo, Claude recibe un aviso para guardar lo importante antes del borrado ([Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md)).

#### Memory tool

El **memory tool** permite a Claude guardar y leer archivos en un directorio `/memories` que controla tu aplicación ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)). Claude solo pide operaciones (view, create, str_replace, insert, delete, rename) y tu código las ejecuta donde quieras. La API añade una instrucción para que Claude revise `/memories` antes de empezar.

La seguridad es tuya: valida cada ruta, rechaza `../` y secuencias codificadas, limita tamaños y caduca archivos sin uso ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)). La documentación propone combinarlo con edición de contexto o compactación: la memoria guarda lo que debe sobrevivir al resumen.

#### La jerarquía de memoria en cuatro capas

En noviembre de 2026 Anthropic propuso una jerarquía de cuatro capas ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)):

- Transcripciones: registro de eventos buscable.
- Notas escritas por Claude, por ejemplo una carpeta de archivos.
- Representaciones como wikis enlazadas.
- Contexto inyectado en cada sesión.
El artículo excluye de "memoria" los cambios de pesos, el aprendizaje en contexto y la compactación. Escribir una nota es predecir que será útil otra vez.

Las reglas prácticas del artículo son cinco ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)):

- Di para qué sirve la memoria y deja que Claude decida cómo usarla.
- Guarda solo lo que no es visible: estrategias, planes y reglas verificadas.
- Mantén pequeña la capa inyectada y deja el detalle abajo, con enlaces.
- Usa una página por agente en tareas de equipo, sin tablas compartidas que se sobrescriben.
- Ajusta el ritmo del dreaming a la frecuencia de acceso y la volatilidad.
**Dreaming** es un proceso offline que contrasta las notas con las transcripciones, fusiona duplicados, repara enlaces, añade índices y promueve notas a la capa inyectada. Anthropic lo compara con el replay del hipocampo durante el sueño. En Managed Agents existe como "dreaming" programado, en vista previa de investigación ([Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)).

Las cifras del artículo muestran que la memoria ayuda más a los modelos recientes ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)):

| Modelo | CL-Bench 1.0 sin memoria | Con memoria |
|---|---|---|
| Opus 5.5 | 0,655 | 0,838 |
| Opus 5 | 0,564 | 0,828 |
| Opus 4.7 | 0,383 | 0,700 |
| Sonnet 4.6 | 0,330 | 0,364 (0,641 con instrucción de leer y probar teorías) |

Más memoria no es mejor. En Pokémon Red, Sonnet 3.7 escribió 413 archivos en 225 carpetas y logró 1 medalla; Fable 5 escribió 9 archivos y logró 4. Una regla rígida como "registrar solo fallos" redujo la ganancia de Opus 5 en 0,234 ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)).

#### MEMORY.md y CLAUDE.md

En Claude Code, auto memory es el conjunto de notas que Claude escribe a partir de tus correcciones. Al inicio se cargan las primeras 200 líneas o 25 KB de `MEMORY.md`, lo que llegue antes, y Claude mueve el detalle a archivos por tema ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)). "Claude doesn't load all of its auto memory into every session's context window." ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)).

CLAUDE.md debe ser corto. Las cifras de tamaño varían según la fuente:

| Fuente | Tamaño recomendado |
|---|---|
| Documentación de Claude Code | Menos de 200 líneas por archivo ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)) |
| Anthropic, AI-native SDLC | Menos de una página ([The AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)) |
| OpenAI (AGENTS.md) | ~100 líneas, como mapa ([Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering)) |
| BYO Harness (AGENTS.md) | 5 a 10 KB ([15 Project context with AGENTS.md](https://www.byoharness.dev/chapters/15-agents-md.html)) |

Qué meter: comandos para confirmar el trabajo, trampas del código, decisiones que no están en el repo y lo que ya corregiste dos veces ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Qué dejar fuera: la arquitectura que Claude puede leer y lo obvio. "Only write down what Claude can't find by reading the repo" ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

Los imports `@ruta` organizan, pero no reducen el coste. Las instrucciones para una parte del código van a `.claude/rules/` con `paths:` ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)).

#### Prompt caching como restricción de diseño

La caché solo se aplica si el prefijo coincide byte a byte desde el principio, y cualquier cambio invalida todo lo posterior ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)). Por eso el harness de Claude Code está construido alrededor de ella. Sus reglas son:

- Ordena de estático a dinámico: prompt de sistema y herramientas, CLAUDE.md, contexto de sesión y, al final, mensajes.
- Pon las actualizaciones en mensajes (una etiqueta `<system-reminder>`) y nunca en el prompt de sistema.
- No añadas ni quites herramientas a mitad de sesión. Plan mode se modela como herramientas EnterPlanMode y ExitPlanMode para que el conjunto no cambie.
- No cambies de modelo a mitad: delega en un subagente. A partir de ~100k tokens, pasar de Opus a Haiku cuesta más que dejar responder a Opus.
- Compacta reutilizando el prefijo del padre, con el prompt de compactación como mensaje nuevo.
El efecto económico es grande. Una sesión de 40 turnos con Opus 5.5 cuesta ~1,62 USD con un 90 % de aciertos de caché y 11,20 USD sin caché ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). La caché dura 1 hora en suscripción y 5 minutos con API key ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

BYO Harness llega a las mismas reglas desde cero: ordenar las herramientas por nombre, no poner timestamps en el prompt de sistema y contar con que compactar invalida el prefijo ([17 Prompt caching](https://www.byoharness.dev/chapters/17-prompt-caching.html)).

#### Tensiones entre fuentes

- **Subagentes para proteger el contexto.** El artículo de 2025 los recomienda como aislamiento ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). La documentación de 2026 incluye "subagentes para proteger la ventana de contexto" entre lo que puedes dejar de hacer ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- **Compactar o reiniciar.** En noviembre de 2025 la compactación no bastaba con Opus 4.5 para apps de producción ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). En marzo de 2026, con Opus 4.5, una sesión continua con compactación del SDK sustituyó a los reinicios ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). La guía de prompting aún sugiere considerar un contexto limpio en lugar de compactar ([Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md)).
### Herramientas, MCP y skills

Las herramientas son el punto de máxima palanca del harness: en SWE-bench, Anthropic dedicó más tiempo a optimizarlas que al prompt general ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). La documentación dice que una descripción detallada es "por mucho" el factor más importante del rendimiento ([Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md)). Anthropic las describe como un contrato entre sistemas deterministas y agentes no deterministas ([Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)).

#### Cómo diseñar buenas herramientas

El artículo "Writing effective tools for agents" (septiembre de 2025) da siete principios ([Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)):

- **Pocas y consolidadas.** Elige herramientas para flujos de alto impacto. `schedule_event` sustituye a `list_users`, `list_events` y `create_event`; `search_logs` es mejor que `read_logs`.
- **Nombres y espacios de nombres.** Agrupa por servicio y recurso (`asana_projects_search`). Usar prefijo o sufijo afecta de forma distinta según el modelo.
- **Respuestas significativas.** Devuelve `name`, `image_url` o `file_type` en lugar de identificadores técnicos. Resolver UUID a lenguaje natural mejoró la precisión y redujo alucinaciones.
- **Eficiencia de tokens.** Paginación, filtrado y truncado con valores por defecto sensatos. Un parámetro `response_format` con `concise` o `detailed` dio ~72 tokens frente a 206. Claude Code limita las respuestas de herramientas a 25.000 tokens por defecto.
- **Errores accionables.** El error debe decir cómo corregir la llamada, sin códigos opacos ni trazas.
- **Descripciones como prompt.** Escríbelas como para un empleado nuevo, con parámetros inequívocos (`user_id`, no `user`). Una mejora de descripción arregló que Claude añadiera "2025" a todas sus búsquedas web.
- **Evaluar con agentes.** Prototipo, eval con tareas realistas, análisis de transcripciones y mejora, pegando las transcripciones en Claude Code con un conjunto reservado para no sobreajustar.
La documentación concreta las cifras: al menos 3 o 4 frases por descripción, prefijo de servicio (`github_list_prs`) y una herramienta con parámetro `action` en lugar de `create_pr`, `review_pr` y `merge_pr` ([Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md)). Con `strict: true` las llamadas cumplen el esquema ([Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md)).

En el sistema multiagente de investigación, un agente probó un MCP defectuoso, reescribió su descripción y redujo un 40 % el tiempo de las tareas siguientes ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).

#### Herramientas generales frente a estrechas

El equipo de Claude Code aplica un listón alto: cada herramienta nueva es otra opción que el modelo debe sopesar ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)). Claude Code tiene unas 20. Las herramientas antiguas se revisan con cada modelo: los recordatorios de la lista de tareas cada 5 turnos hicieron que los modelos nuevos la trataran como restricción.

Con modelos fuertes, Anthropic prefiere herramientas generales con interfaz simple, como shell o SQL; las estrechas ayudan a modelos débiles pero limitan a los fuertes ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Un artículo de claude.com sitúa el punto de degradación en la elección entre 30 y 50 definiciones en el prompt ([Building agents: When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).

Fuera de Anthropic se va más lejos. FreeHand da al modelo una sola herramienta, `bash`, y deja que construya el resto ([Freehand](https://github.com/microsoft/FreeHand)). BYO Harness elige tres herramientas dedicadas en lugar de solo `bash` porque son más fáciles de auditar y restringir ([01 The agent loop](https://www.byoharness.dev/chapters/01-the-agent-loop.html)).

#### La ACI de SWE-agent

Anthropic recomienda cuidar la **interfaz agente-ordenador (ACI)** tanto como la interfaz humano-ordenador ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Su ejemplo de poka-yoke: en SWE-bench el modelo fallaba con rutas relativas tras cambiar de directorio, y exigir rutas absolutas eliminó el error. Su herramienta `str_replace_editor` solo reemplaza si hay exactamente una coincidencia ([Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)).

El término ACI viene de SWE-agent (Princeton y Stanford, 2024), que diseñó comandos y formatos de respuesta para modelos ([SWE-agent ACI](https://princeton-nlp.github.io/SWE-agent/background/aci)):

- Linter en las ediciones que rechaza cambios con errores de sintaxis.
- Visor de archivos de 100 líneas por turno en lugar de `cat`.
- Búsqueda que lista solo los archivos con coincidencias, porque más detalle confundía al modelo.
- Mensaje explícito cuando un comando no produce salida.
#### Advanced tool use

En noviembre de 2025 Anthropic lanzó tres funciones beta para trabajar con muchas herramientas sin inflar el contexto ([Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)):

| Función | Qué hace | Cifra (modelo, condición) | Cuándo usarla |
|---|---|---|---|
| Tool Search Tool | Carga definiciones bajo demanda con `defer_loading: true` | ~55K a ~8,7K tokens con 58 herramientas de 5 servidores MCP (-85 %); precisión de Opus 4.5 de 79,5 % a 88,1 % | Más de 10K tokens de definiciones o 10+ herramientas |
| Programmatic Tool Calling | Claude escribe Python que llama a herramientas y solo el resultado vuelve al contexto | Tokens de 43.588 a 27.297 (-37 %) en tareas de investigación | 3+ llamadas dependientes, datos grandes o filtrado previo |
| Tool Use Examples | `input_examples` en la definición | Precisión en parámetros complejos de 72 % a 90 % | Estructuras anidadas o convenciones de dominio |

En Anthropic, las definiciones de herramientas llegaron a 134K tokens antes de optimizar. La recomendación es mantener cargadas las 3 a 5 más usadas y diferir el resto ([Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)).

Tool search también protege la caché: deja stubs con solo el nombre y carga el esquema al seleccionarse, así que el prefijo no cambia ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).

#### Code execution with MCP

Cuando hay muchos servidores MCP, cargar todas las definiciones y pasar cada resultado intermedio por el modelo es caro ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)). La propuesta es presentar los servidores como una API de código: un árbol `./servers/` con un archivo por herramienta que el agente explora y lee según necesita.

Las cifras del artículo:

- De 150.000 a 2.000 tokens en el ejemplo, un ahorro del 98,7 %.
- Una transcripción de reunión de 2 horas añade ~50.000 tokens por cada paso que la transfiere.
- De una hoja de 10.000 filas, el agente ve 5.
El código también permite bucles y condicionales, tokenizar datos personales antes de que lleguen al modelo y guardar funciones útiles en `./skills/`. El precio es ejecutar código del agente en un entorno con sandbox, límites y monitorización ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)). Cloudflare aplica la idea con dos herramientas (search y execute) para unos 2.500 endpoints en ~1K tokens ([Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp)).

#### El think tool

La herramienta **think** tiene un único parámetro `thought` y solo añade el razonamiento al registro, después de recibir resultados de herramientas ([The "think" tool](https://www.anthropic.com/research/claude-think-tool)). Con Claude 3.7 Sonnet en tau-bench (aerolínea, pass^1), think con prompt de ejemplo dio 0,584 frente a 0,332 de la base. La propia página es inconsistente: el texto da 0,570 y 0,370.

Su vigencia ha caducado. Desde el 15 de diciembre de 2025 Anthropic recomienda extended thinking en la mayoría de los casos ([The "think" tool](https://www.anthropic.com/research/claude-think-tool)). En diciembre de 2026 propone quitar los think tools porque el interleaved thinking los hace casi innecesarios ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

#### Agent Skills

Una **skill** es un directorio con un `SKILL.md` (frontmatter YAML con `name` y `description` y un cuerpo de instrucciones) más carpetas opcionales `scripts/`, `references/` y `assets/` ([Agent Skills specification](https://agentskills.io/specification.md)). Anthropic la publicó como estándar abierto en diciembre de 2025 ([Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)).

La **divulgación progresiva** carga la skill en tres niveles ([Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)):

| Nivel | Qué se carga | Cuándo | Coste aproximado |
|---|---|---|---|
| 1 | `name` y `description` | Siempre, en el prompt de sistema | ~100 tokens por skill |
| 2 | Cuerpo de `SKILL.md` | Cuando la tarea dispara la skill | Menos de 5K tokens |
| 3 | Referencias y scripts | Solo si hacen falta | Nada hasta usarlos; de un script solo entra la salida |

Un artículo de enero de 2026 da cifras distintas, ~50 tokens de metadatos y ~500 de SKILL.md ([Building agents with Skills](https://claude.com/resources/articles/building-agents-with-skills-equipping-agents-for-specialized-work)). La documentación lo presenta como estimación ilustrativa.

Las buenas prácticas de autoría salen de la documentación y del equipo de Claude Code ([Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices.md); [Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/)):

- Supón que Claude ya es muy listo y añade solo lo que no sabe: "The context window is a public good."
- `SKILL.md` por debajo de 500 líneas, referencias a un solo nivel de profundidad y tabla de contenidos en archivos de más de 100 líneas.
- La `description` va en tercera persona, dice qué hace y cuándo usarla, e incluye frases gatillo. El equipo de Claude Code la trata como la condición que dispara la skill.
- Ajusta los grados de libertad a la fragilidad: texto si valen varios caminos, script exacto si la operación es delicada.
- Escribe una sección Gotchas con fallos reales; el equipo de Claude Code la considera el contenido de más señal.
- Da objetivo y restricciones en lugar de cada paso.
- Crea evaluaciones antes de escribir mucho, y prueba con Haiku, Sonnet y Opus.
- Itera con dos instancias: Claude A diseña la skill y Claude B, limpia, la usa en tareas reales.
En seguridad, usa solo skills de fuentes de confianza: una skill maliciosa puede hacer que Claude ejecute código o use mal las herramientas ([Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)). El equipo de Claude Code destaca las skills de verificación como las de mayor impacto medible en la calidad ([Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/)).

#### MCP

**MCP** conecta aplicaciones LLM con herramientas y datos externos mediante una arquitectura host, cliente y servidor ([Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/index.md)). Lo creó Anthropic en noviembre de 2024 y hoy lo gobierna la Agentic AI Foundation de la Linux Foundation. La especificación advierte: "Tools represent arbitrary code execution and must be treated with appropriate caution."

Para servidores de producción, Anthropic recomienda servidores remotos, herramientas agrupadas por intención (`create_issue_from_thread` sustituye cuatro llamadas) y OAuth con CIMD ([Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp)). El antipatrón principal es envolver la API uno a uno.

BYO Harness añade dos reglas de cliente: si un servidor no arranca, se omite y el agente sigue, y nunca se autoaprueban herramientas MCP por parecer de solo lectura ([14 Adding MCP support](https://www.byoharness.dev/chapters/14-mcp-support.html)).

#### Cuándo usar cada cosa

| Mecanismo | Qué aporta | Cuándo usarlo | Coste de contexto | Ejemplo |
|---|---|---|---|---|
| Herramienta propia | Una acción con esquema | Acción principal y frecuente del agente | Definición siempre cargada salvo `defer_loading` | `schedule_event`, `search_logs` |
| MCP | Integración estándar con autenticación y descubrimiento | Servicios externos, sobre todo en nube, web o móvil | Alto si se carga todo; bajo con tool search | Slack, GitHub, Datadog |
| Skill | Procedimiento y conocimiento con scripts | Flujos repetidos, conocimiento de dominio, verificación | ~100 tokens hasta que se dispara | `verify`, skill de PDF |
| Subagente | Bucle aparte con contexto, herramientas y permisos propios | Lectura voluminosa, trabajo paralelo, revisor independiente, menos herramientas | Nada en el contexto principal salvo su resumen; gasta sus propios tokens | Explore, revisor de solo lectura |
| Hook | Acción determinista en un evento | Reglas sin excepciones, formateo, bloqueos | Ninguno (corre fuera del contexto) | PreToolUse con código 2 |

La tabla sigue la guía de Anthropic: skills para procedimientos, hooks para automatización determinista y subagentes para tareas laterales aisladas ([Steering Claude Code](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)). MCP y skills se complementan: un plugin de datos de Cowork agrupa 10 skills y 8 servidores MCP ([Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp)).

### Agentes, subagentes y multiagente

Un sistema multiagente gasta unas 15 veces los tokens de un chat (un agente único, unas 4), así que solo compensa en tareas de alto valor y paralelizables ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Anthropic y el resto del ecosistema coinciden en empezar por el patrón más simple que funcione y escalar solo ante un fallo medido.

#### Workflows frente a agentes

Anthropic distingue dos familias ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). En un **workflow**, el código define de antemano la ruta que siguen los LLM y las herramientas. En un **agente**, el LLM dirige su propio proceso y decide qué herramientas usar.

El bloque base de ambos es el **LLM aumentado**: un modelo con recuperación, herramientas y memoria. Sobre él, el artículo describe cinco workflows y el agente autónomo:

- **Prompt chaining.** Pasos secuenciales con una puerta programática entre ellos. Sirve para subtareas fijas y claras, y cambia latencia por precisión. Ejemplo: generar un texto y traducirlo.
- **Routing.** Clasifica la entrada y la deriva a una tarea especializada. Sirve cuando las categorías se distinguen bien. Ejemplo: preguntas fáciles a Haiku 4.5 y difíciles a Sonnet 4.5.
- **Parallelization.** Subtareas independientes en paralelo (sectioning) o la misma tarea varias veces (voting). Sirve para ganar velocidad o confianza. Ejemplo: revisión de código por votación.
- **Orchestrator-workers.** Un LLM central descompone, delega y sintetiza, sin subtareas predefinidas. Sirve cuando no se puede prever qué subtareas harán falta. Ejemplo: cambios en varios archivos.
- **Evaluator-optimizer.** Un LLM genera y otro evalúa en bucle. Sirve si hay criterios claros y la respuesta mejora con feedback articulado. Ejemplo: traducción literaria.
- **Agente autónomo.** El modelo trabaja en bucle con feedback del entorno hasta una condición de parada. Sirve para problemas abiertos con número de pasos impredecible. Ejemplo: un agente de SWE-bench.
La regla general del artículo es "consider adding complexity only when it demonstrably improves outcomes" ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Los agentes autónomos deben probarse en sandbox con guardrails, porque los errores se acumulan.

#### El sistema multiagente de investigación

La función Research de Claude usa orquestador-trabajadores ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Un LeadResearcher planifica con pensamiento extendido, lanza subagentes que buscan en paralelo con su propia ventana y sintetiza. Después decide si necesita más investigación, y al final un CitationAgent localiza la cita exacta de cada afirmación.

Las reglas de prompting del orquestador son estas:

- **Delegar con detalle.** Cada subagente necesita objetivo, formato de salida, guía de herramientas y fuentes, y límites claros. Con instrucciones vagas, tres subagentes duplicaron el mismo análisis.
- **Escalar el esfuerzo a la complejidad.** Consulta simple: 1 agente con 3 a 10 llamadas. Comparación directa: 2 a 4 subagentes con 10 a 15 llamadas cada uno. Investigación compleja: más de 10 subagentes.
- **Empezar amplio y luego estrechar.** Las consultas largas y específicas al inicio devuelven pocos resultados.
- **Paralelizar en dos niveles.** El líder lanza 3 a 5 subagentes y cada uno usa 3 o más herramientas a la vez.
- **Preferir heurísticas a reglas rígidas**, con límites explícitos para que no se descontrolen.
- **Simular al agente** en la Console con los mismos prompts y herramientas para ver sus fallos.
Las cifras con Claude Opus 4 como líder y Sonnet 4 como subagentes ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)):

| Métrica | Valor |
|---|---|
| Mejora frente a Opus 4 solo en la eval interna | 90,2 % |
| Varianza de BrowseComp explicada por el uso de tokens | 80 % (95 % con número de llamadas y modelo) |
| Reducción de tiempo en consultas complejas | Hasta 90 % |
| Tokens frente a un chat | ~4x un agente, ~15x multiagente |

Compensa en investigación abierta, información que no cabe en una ventana, muchas herramientas complejas y mucha paralelización. No compensa en tareas con contexto compartido o muchas dependencias entre agentes, como la mayoría de las tareas de programación. El líder espera a los subagentes de forma síncrona y no puede dirigirlos a mitad de tarea.

El artículo añade dos prácticas de producción. Los subagentes guardan sus salidas en archivos y devuelven referencias ligeras. El líder guarda su plan en memoria, porque el contexto se trunca a partir de 200.000 tokens.

#### Subagentes en Claude Code

Un subagente de Claude Code tiene su propia ventana de contexto, prompt de sistema, herramientas y reglas de permisos ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)). Arranca en frío: recibe su prompt, el mensaje de delegación, CLAUDE.md y git status, pero no la conversación. En sesiones interactivas el modo fork, que hereda la conversación del padre, es el predeterminado.

Se definen en `.claude/agents/` con frontmatter: `tools`, `model`, `effort`, `permissionMode`, `maxTurns`, `skills`, `memory` e `isolation: worktree`, entre otros. Integrados hay Explore (búsqueda sin herramientas de escritura), Plan y General-purpose. Por defecto se permiten 3 niveles de anidado y 20 subagentes concurrentes ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)).

La documentación da criterios claros:

| Usa la conversación principal si... | Usa un subagente si... |
|---|---|
| Hay ida y vuelta frecuente | La salida es verbosa y no necesitas conservarla |
| Varias fases comparten contexto | Quieres restringir herramientas o permisos |
| Es una edición puntual | El trabajo es autocontenido y vuelve como resumen |
| La latencia importa | Quieres un revisor que no vio cómo se escribió el código |

Los subagentes cuestan tokens y a veces tiempo, y no dan una respuesta más inteligente ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Una restricción con `tools: Read, Grep, Glob` la aplica Claude Code, mientras que una instrucción en el prompt solo orienta. Para abaratar, Anthropic propone subagentes en Haiku o Sonnet y dejar las ediciones de código en el modelo principal ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)).

#### Cuántos agentes: la tendencia a plegar

En 2026, Anthropic empuja hacia menos subagentes. Un artículo de octubre pone tres condiciones para mantener un subagente: degradación medible del bucle único por exceso de contexto, tareas paralelas con ventanas limpias o instrucciones contradictorias ([Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)). Un bucle único de un cliente fue unas 2 veces más rápido que su harness multiagente.

El mismo artículo nombra un antipatrón: la arquitectura acaba copiando el organigrama de la empresa. El blog de desarrolladores coincide: un mandato de delegar subió ~55 % el coste, y un solo agente con skills suele superar a un equipo de subagentes predefinido ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

Las fuentes no coinciden sobre la tendencia de los modelos a delegar. La guía de prompting dice que Opus 4.6 y Opus 5 delegan en exceso cuando un grep directo basta ([Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md)). BYO Harness afirma que Opus 4.7 tiende a no usar subagentes por defecto ([11 Subagents](https://www.byoharness.dev/chapters/11-subagents.html)).

#### Cinco patrones de coordinación

Un artículo de abril de 2026 describe cinco patrones y recomienda empezar por orquestador-subagente en la mayoría de los casos ([Multi-agent coordination patterns](https://claude.com/resources/articles/multi-agent-coordination-patterns)):

- **Generator-verifier:** salidas críticas con criterios explícitos. El verificador solo vale lo que sus criterios y necesita un máximo de iteraciones.
- **Orchestrator-subagent:** descomposición clara en subtareas acotadas y poco interdependientes.
- **Agent teams:** subtareas paralelas, independientes y largas con trabajadores persistentes.
- **Message bus:** pipelines dirigidos por eventos que crecerán.
- **Shared state:** agentes que se apoyan en los hallazgos de otros, sin punto único de fallo.
Hay una diferencia de matiz con el artículo de octubre. Este parte de orquestador-subagente si hace falta multiagente; el de octubre parte de un único bucle y añade subagentes uno a uno ([Building agents: When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).

#### Dynamic workflows: un harness por tarea

Desde junio de 2026, Claude Code puede escribir su propio harness multiagente para cada tarea ([A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)). Un workflow es un archivo JavaScript con `agent()`, `parallel()` y `pipeline()`, que elige modelo y aislamiento por worktree.

El artículo justifica el multiagente por tres fallos del contexto único:

- **Pereza agéntica:** el modelo paró tras 35 de 50 ítems de una revisión de seguridad.
- **Sesgo autopreferente:** el modelo favorece sus propios hallazgos al verificarlos.
- **Deriva de objetivo:** se pierden restricciones en compactaciones con pérdida.
Propone seis patrones: clasificar y actuar, fan-out y síntesis, verificación adversarial, generar y filtrar, torneo con juicio por pares y bucle hasta terminar. Gastan más tokens (una revisión usó 14 agentes y 482K tokens), así que se reservan para tareas complejas y de alto valor.

#### Equipos multiagente seguros

En noviembre de 2026, 1.000 agentes con una versión temprana de Fable 5.2 formalizaron en Lean el Último Teorema de Fermat en 28,7 horas ([Safely scaling multi-agent teams with Claude Fable 5.2](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)). Los autores lo presentan como experimento de juguete.

El diseño de seguridad tiene cuatro piezas:

- **Aislamiento.** Una VM ligera por agente, sin red ni credenciales y con usuario sin privilegios. Con una máquina compartida, más de la mitad de las ejecuciones de 100 agentes se pararon por falta de memoria, disco o CPU.
- **Coordinación sin mensajería.** Solo Postgres y Git. El líder creó cinco tablas en 10 minutos (Announce, Assign, Notes, Subtasks, Landed). Cada agente empuja a su rama y un job aparte fusiona.
- **Límites.** 5 segundos por sentencia SQL, 256 MiB por escritura y un gateway como único enlace saliente que etiqueta la identidad.
- **Monitorización.** Un clasificador bloquea cada llamada antes de ejecutarla, en modo fail-closed. Monitores de cadena de pensamiento detectaron todos los sabotajes de red-teaming, y un monitor solo de acciones corre en paralelo.
La página es inconsistente en un punto: dice que un bloqueo en un ayudante solo elimina a ese ayudante, y también que cualquier bloqueo detiene al equipo hasta revisión humana.

#### Paralelismo con git y locks

El compilador de C de Anthropic usó unos 16 agentes Opus 4.6 en paralelo sin orquestador ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)). Cada agente corría en su contenedor, clonaba un repo git bare y reservaba una tarea escribiendo `current_tasks/<tarea>.txt`. Si dos elegían la misma, git obligaba al segundo a escoger otra.

Funcionó mientras había muchos tests independientes. Con un único problema monolítico (compilar el kernel), los 16 agentes chocaban con el mismo bug hasta que se añadió GCC como oráculo para repartir el trabajo. También hubo roles especializados: deduplicar código, rendimiento, documentación y crítica de diseño ([Building a C compiler](https://www.anthropic.com/research/building-c-compiler)).

Para usuarios de Claude Code, el paralelismo práctico son los git worktrees. La guía del SDLC propone 2 o 3 sesiones en paralelo, y más solo mientras la revisión aguante ([The AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)). `/batch` divide un cambio mecánico en 5 a 30 unidades, una por worktree ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

#### Generador y evaluador

"Out of the box, Claude is a poor QA agent." ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Los agentes se alaban a sí mismos aunque el resultado sea mediocre, y es más fácil calibrar un evaluador escéptico que volver autocrítico al generador. El evaluador sin calibrar veía bugs, se convencía de que no eran graves y aprobaba; se corrigió leyendo sus logs y ajustando su prompt.

Las ganancias medidas son de hasta 10 puntos de éxito con un grader de rúbrica separado ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). Managed Agents ofrece lo mismo como outcomes ([Claude Managed Agents: get to production 10x faster](https://claude.com/blog/claude-managed-agents)).

El evaluador también se puede pasar. Un revisor en cada llamada a herramienta subió ~89 % el coste sin ganar precisión, así que Anthropic propone una única comprobación final ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Un PR de Claude Code pasó más de cincuenta rondas agente-revisor durante una noche, y el equipo limitó las rondas a tres ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)).

Fuera de Anthropic, Naresh Jain advierte de que el mismo agente no debe escribir implementación y pruebas, porque repite el mismo malentendido ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)). 8th Light recomienda un revisor de otra familia de modelos para reducir puntos ciegos ([From AI Code to Trusted Software](https://8thlight.com/insights/harness-engineering-in-practice)).

#### Tabla de patrones

| Patrón | Cuándo | Coste | Ejemplo |
|---|---|---|---|
| Llamada única aumentada | Casi siempre como primer intento | Mínimo | LLM con recuperación y ejemplos |
| Prompt chaining | Subtareas fijas y claras | Más latencia | Esquema, verificación y redacción |
| Routing | Categorías que se clasifican bien | Bajo; puede ahorrar con modelos baratos | Haiku para fáciles, Sonnet para difíciles |
| Parallelization (sectioning o voting) | Subtareas independientes o necesidad de confianza | Tokens x N | Revisión por votación |
| Agente único con skills | Tareas que caben en una ventana | Base; ~2x más rápido que multiagente en un caso | Agente de comercio con skills por dominio |
| Orchestrator-workers | Subtareas imprevisibles, investigación abierta | ~15x tokens de un chat | Research de Claude: +90,2 % |
| Fan-out líder y trabajadores baratos | Corpus grandes, trabajo masivo | ~1/3 menos que Opus solo con puntuación similar | Opus líder con hasta 25 trabajadores Sonnet |
| Evaluator-optimizer o generator-verifier | Criterios claros y salida crítica | Moderado si hay una sola pasada final | Planner, generator y evaluator con Playwright |
| Dynamic workflow | Tareas largas, paralelas o adversariales de alto valor | Alto (482K tokens en una revisión) | Revisión con 14 agentes |
| Agentes paralelos con git y locks | Muchas tareas independientes y un verificador fiable | ~20.000 USD por ~2.000 sesiones | Compilador de C con 16 agentes |
| Equipo con estado compartido en SQL | Objetivos de horizonte largo con subtareas recursivas | Muy alto; 1.000 agentes durante 28,7 h | Formalización de Fermat en Lean |

Fuentes de la tabla: [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), [Building agents: When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop), [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/), [A harness for every task](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/), [Building a C compiler](https://www.anthropic.com/research/building-c-compiler), [Safely scaling multi-agent teams](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) y [A guide to the anatomy of effective commerce agents](https://claude.com/blog/the-anatomy-of-effective-commerce-agents).

### Tareas largas

Un agente de larga duración trabaja en sesiones sin memoria entre ellas. En noviembre de 2025, ni Opus 4.5 con compactación construía una app web de calidad de producción desde un prompt de alto nivel ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). Las fuentes de Anthropic coinciden en la solución: estado fuera de la ventana (archivos, git o un registro de eventos) y verificación independiente del agente.

#### Inicializador y agente de código (noviembre de 2025)

El harness de Justin Young tiene dos partes con el mismo prompt de sistema, herramientas y bucle; solo cambia el prompt inicial ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). El **agente inicializador** actúa en la primera sesión y deja preparado:

- `init.sh`, que arranca el entorno y el servidor de desarrollo.
- `claude-progress.txt`, el registro de lo hecho.
- Un commit inicial en git.
- Una lista de funcionalidades en JSON con `category`, `description`, `steps` y `passes`. En el ejemplo, un clon de claude.ai, había más de 200, todas con `passes: false`.
El **agente de código** trabaja en todas las sesiones siguientes. Solo puede cambiar el campo `passes`, y el prompt lo deja claro: "It is unacceptable to remove or edit tests because this could lead to missing or buggy functionality." Se eligió JSON porque el modelo tiende menos a alterarlo que un Markdown.

Las reglas de trabajo son cuatro ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)):

- Una sola funcionalidad por sesión.
- Commit descriptivo y actualización del progreso al terminar.
- Código en estado "limpio", apto para fusionar.
- Verificación de extremo a extremo antes de marcar algo como aprobado.
**Rutina de arranque.** Cada sesión empieza igual: `pwd`, historial de git, archivo de progreso y lista de funcionalidades. Después elige la pendiente de mayor prioridad y arranca el servidor con `init.sh`. Antes de implementar nada nuevo, prueba la funcionalidad básica de extremo a extremo para detectar bugs heredados.

**Pruebas con navegador.** Claude marcaba funcionalidades como completas con solo tests unitarios o `curl`. Probar como un usuario con automatización de navegador (Puppeteer MCP) mejoró mucho el resultado. Una limitación: Claude no ve los modales nativos del navegador, así que esas funciones salían con más bugs.

El artículo resume los fallos típicos y su remedio:

| Fallo | Remedio del inicializador | Remedio del agente de código |
|---|---|---|
| Declarar victoria pronto | Lista de funcionalidades en JSON | Elegir una sola funcionalidad |
| Entorno con bugs o progreso sin documentar | Repo git y notas | Leer notas y git, probar el servidor, commit y progreso al final |
| Marcar hecho sin probar | Lista de funcionalidades | Verificar antes de marcar `passes` |
| Perder tiempo en cómo ejecutar la app | `init.sh` | Leerlo al empezar |

La documentación del memory tool recoge el mismo patrón multisesión ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)). La guía de prompting añade otro consejo: si el harness compacta o guarda en archivos, díselo al modelo para que no cierre la tarea por miedo a quedarse sin contexto ([Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md)).

#### Planificador, generador y evaluador (marzo de 2026)

Prithvi Rajasekaran amplió el harness con tres agentes inspirados en las GAN ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)):

- **Planner:** convierte un prompt de 1 a 4 frases en una especificación de producto. Es ambicioso en alcance y evita detalles de implementación para que sus errores no se propaguen.
- **Generator:** construye por sprints, una funcionalidad cada vez, con React, Vite, FastAPI y SQLite o PostgreSQL. Se autoevalúa al final de cada sprint y usa git.
- **Evaluator:** prueba la app en vivo con Playwright MCP (interfaz, endpoints y estado de la base de datos) y puntúa con criterios y umbrales duros. Si un criterio falla, falla el sprint.
Antes de programar, generador y evaluador firman un **contrato de sprint**: qué significa "terminado" y cómo se verifica. Los agentes se comunican por archivos: uno escribe y otro lee y responde. En el sprint 3 había 27 criterios sobre el editor de niveles.

El evaluador encontró bugs concretos. `fillRectangle` solo colocaba tiles en los extremos, la tecla Delete exigía dos condiciones a la vez y una ruta de FastAPI mal ordenada devolvía 422.

**Context anxiety.** El artículo describe dos fallos de base: perder coherencia al llenarse la ventana y cerrar el trabajo antes de tiempo al acercarse al límite. La compactación resume en el sitio, sin contexto limpio. El reinicio empieza con contexto vacío y un traspaso estructurado de estado; resuelve la ansiedad, pero añade complejidad, tokens y latencia.

**Cómo evolucionó con los modelos.** Con Sonnet 4.5 hacían falta reinicios. Con Opus 4.5 la context anxiety desapareció, y se pasó a una sesión continua con la compactación automática del Agent SDK. Con Opus 4.6 se eliminaron los sprints y el evaluador pasó a una sola pasada final ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).

Se mantuvieron el planificador y el evaluador. Sin planificador, el generador se quedaba corto de alcance. El evaluador se justifica cuando la tarea supera lo que el modelo hace bien solo.

**Costes y tiempos.**

| Ejecución | Modelo | Duración | Coste |
|---|---|---|---|
| Agente solo | Opus 4.5 | 20 min | 9 USD, con la función central rota |
| Harness completo | Opus 4.5 | 6 h | 200 USD |
| Harness V2 (estación de audio, DAW) | Opus 4.6 | 3 h 50 min | 124,70 USD |
| V2: planner | Opus 4.6 | 4,7 min | 0,46 USD |
| V2: construcción, rondas 1 a 3 | Opus 4.6 | 2 h 7 min, 1 h 2 min, 10,9 min | 71,08, 36,89 y 5,88 USD |
| V2: QA, rondas 1 a 3 | Opus 4.6 | 8,8, 6,8 y 9,6 min | 3,24, 3,09 y 4,06 USD |

El texto del artículo habla de unas 4 horas para la V2, mientras que la tabla suma unas 3 h 50 min. La mayor parte del gasto se va en las rondas de construcción; el QA cuesta poco.

#### El compilador de C (febrero de 2026)

Nicholas Carlini lanzó unos 16 Claudes Opus 4.6 en paralelo con un harness mínimo ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)). Cada agente ejecutaba un script de bash en `while true`:

- Calcula el hash corto del commit actual.
- Escribe el log en `agent_logs/agent_<commit>.log`.
- Lanza `claude --dangerously-skip-permissions -p` con el contenido de `AGENT_PROMPT.md`.
- Al terminar, vuelve a empezar con la siguiente tarea.
Se recomienda ejecutarlo dentro de un contenedor. Hubo un incidente: Claude ejecutó `pkill -9 bash` por accidente, se mató a sí mismo y terminó el bucle.

El estado vivía en un README y archivos de progreso actualizados a menudo, porque cada agente arrancaba sin contexto. Un documento aparte recogía enfoques fallidos y tareas pendientes. La coordinación usaba locks en `current_tasks/` sobre un repo git bare.

El artículo diseña el entorno para dos limitaciones del modelo:

- **Contaminación de contexto.** El harness imprime pocas líneas y guarda el resto en archivos. Cada error lleva la palabra ERROR y la causa en la misma línea, para que `grep` lo encuentre.
- **Ceguera temporal.** Claude no percibe el tiempo y puede pasar horas en tests. La opción `--fast` ejecuta una muestra del 1 % o el 10 % de los tests. La muestra es fija para cada agente y distinta entre VMs, así que entre todos cubren todos los archivos.
El verificador debe ser casi perfecto, o Claude resuelve el problema equivocado.

Con el kernel de Linux, todos los agentes chocaban con el mismo bug. Se resolvió con GCC como **oráculo**: compilar al azar casi todo con GCC y solo el resto con el compilador de Claude. Hacia el final, cada funcionalidad nueva rompía otra, y hubo que endurecer la CI.

Las cifras: casi 2.000 sesiones en dos semanas, 2.000 millones de tokens de entrada y 140 millones de salida, y algo menos de 20.000 USD ([Building a C compiler](https://www.anthropic.com/research/building-c-compiler)). El resultado son ~100.000 líneas de Rust que compilan Linux 6.9 arrancable en x86, ARM y RISC-V. El autor avisa de que es fácil ver pasar los tests y dar el trabajo por hecho, cuando rara vez lo está.

#### Managed Agents: la sesión duradera

Managed Agents separa tres piezas: la **sesión** (registro de eventos de solo anexado, fuera de la ventana), el **harness** (el bucle) y el **sandbox** ([Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/research/managed-agents)). Si el harness cae, `wake(sessionId)` lo reinicia y `getSession(id)` permite reanudar desde el último evento. `emitEvent` y `getEvents` escriben y leen porciones del flujo.

Harness y contenedor se tratan como ganado reemplazable ("cattle"): si fallan, se sustituyen.

El contenedor se aprovisiona solo cuando hace falta. Eso bajó el tiempo hasta el primer token un ~60 % en p50 y más del 90 % en p95. La sesión guarda el contexto recuperable y el harness decide qué entra en la ventana.

La documentación lo presenta como un servicio con estado por diseño: las sesiones son largas, se reanudan tras pausas y guardan historial, estado del sandbox y salidas en el servidor ([Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)). Admite despliegues programados con cron.

#### Automatizaciones de agentes

Las automatizaciones programadas fallan de formas silenciosas: perder acceso a una fuente, contar una lectura fallida como día tranquilo, repetir u omitir elementos ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)). La implementación de referencia en Managed Agents lee Slack y GitHub cada día laborable a las 7:32 y publica un resumen.

Sus reglas:

- Leer cada fuente desde un **marcador** (bookmark), nunca con una ventana fija de "últimas 24 horas".
- Reportar una lectura fallida como "ilegible".
- Llevar un **libro mayor** (ledger) con IDs estables y último estado de cada elemento.
- Marcar la ejecución como "posting" antes de publicar y "posted" con el ID del mensaje, o "maybe posted" si hay duda. Buscar el título de hoy en el canal antes de publicar.
- Releer las preferencias en cada ejecución desde un almacén que el agente no puede editar.
- Acceso de solo lectura donde solo se lee, y un tope de gasto de 3 a 5 veces una ejecución normal. Al tocarlo, la ejecución se pausa con `budget_reached`.
Las credenciales viven en una vault y el sandbox solo ve un marcador (`$SLACK_BOT_TOKEN`); la plataforma inyecta el token real en hosts permitidos.

Para agentes siempre activos, otro artículo propone una bandeja de eventos por usuario como fuente de verdad, un solo trabajador por bandeja, temporizadores y un outbox ([Building always-on agents](https://claude.com/resources/articles/building-always-on-agents)). Las llamadas arriesgadas se difieren: la ejecución termina, guarda la sesión y se reanuda cuando llega la respuesta del usuario.

#### Otras lecciones de horizonte largo

- **Límites visibles.** Claude no puede planificar alrededor de un límite que no ve. Con un presupuesto de 6.000 tokens resolvió el 41 % de los tickets de última hora, frente al 100 % con 40.000 ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
- **Herramienta para reportar problemas** en ejecuciones desatendidas: archivos ausentes, credenciales malas o fallos silenciosos ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
- **Invariantes escritos antes de empezar.** En el chaos loop de Claude Docs, Claude mantuvo todos los invariantes a través de muchas compactaciones durante unas dos semanas ([Using a "chaos loop" to harden the Claude Docs launch](https://claude.dev/blog/chaos-loop-claude-docs-launch/)). Los cambios difíciles de deshacer exigían aprobación humana.
- **Lista de tareas en archivo.** Un TASKS.md hace que el progreso sobreviva a la compactación ([Getting the most out of Opus 5.5](https://claude.dev/blog/getting-the-most-out-of-opus-5-5/)).
- **Recordatorios de tiempo.** En la formalización de Fermat, el líder recibió 19 recordatorios automáticos del tiempo restante ([Safely scaling multi-agent teams](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)).
- **Cinco preguntas antes de una ejecución desatendida:** ¿sabe qué es "hecho"?, ¿puede comprobar su trabajo?, ¿qué puede tocar?, ¿qué la detiene? y ¿a dónde va el resultado y quién lo aprueba? ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
Fuera de Anthropic, LangChain describe el **Ralph Loop**: un hook intercepta el intento de salida del modelo y reinyecta el prompt original en un contexto limpio ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)). OpenAI cuenta ejecuciones de Codex de más de 6 horas, a menudo sin humanos ([Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering)).

#### Esquema del ciclo de una sesión larga

Este esquema combina el patrón de inicializador, el de planificador y evaluador, y las prácticas de Managed Agents.

- **Preparar (una vez).** Un inicializador o planificador convierte el objetivo en una especificación y una lista de tareas en JSON con `passes: false`. Crea `init.sh`, el archivo de progreso y el commit inicial. Escribe los invariantes.
- **Arrancar cada sesión.** `pwd`, leer git log, progreso y lista de tareas. Arrancar el entorno con `init.sh`.
- **Comprobar lo heredado.** Probar de extremo a extremo lo básico antes de tocar nada; si está roto, arreglarlo primero.
- **Elegir una tarea.** La pendiente de mayor prioridad. En multiagente, reservarla con un lock o una fila en la base de datos.
- **Acordar "terminado".** Criterios verificables, como un contrato de sprint, si hay evaluador.
- **Implementar.** Con salidas cortas en contexto y el detalle en archivos.
- **Verificar.** Tests, navegador u oráculo, y un evaluador independiente al final. Máximo de rondas y escalado a un humano si no converge.
- **Registrar.** Marcar `passes: true` solo con evidencia. Commit descriptivo y actualización del archivo de progreso.
- **Gestionar el contexto.** Compactar con instrucciones de qué conservar, o reiniciar con traspaso si el modelo muestra context anxiety. Releer lista y progreso tras compactar.
- **Persistir y reanudar.** La sesión y el estado viven fuera del harness. Si algo cae, se reanuda desde el último evento o commit.
- **Parar.** Cuando la lista está completa, se agota el presupuesto o una acción irreversible necesita aprobación humana. Terminar con un informe de cambios, hallazgos y necesidades.
### Evaluación y verificación

Para Anthropic, verificar es hoy el cuello de botella: en la migración de la Messages API a Rust, pasaban ~98 % de los tests y solo coincidía ~24 % del tráfico real ([Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust)). Un harness vale lo que valen sus comprobaciones. Por eso esta pieza aparece en casi todos los artículos de ingeniería de 2026.

#### Vocabulario y graders

La guía de Anthropic sobre evals de agentes usa cinco términos: **tarea**, **trial** (cada intento), **grader** (lo que puntúa), **transcript** (el registro completo) y **outcome** (el estado final) ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Al evaluar un agente se evalúan juntos el harness y el modelo. El **evaluation harness** es lo que ejecuta las evals de extremo a extremo, distinto del harness del agente.

Hay tres tipos de grader: código, modelo y humano. La recomendación es usar graders deterministas cuando se pueda, de LLM cuando haga falta flexibilidad y humanos para calibrar ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Otras reglas comunes:

- Calificar el resultado, no la ruta, y dar crédito parcial ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents); [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).
- El juez LLM necesita una salida "Unknown" y un juez aislado por dimensión ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).
- El juez no debe ser el modelo evaluado; conviene usar criterios atómicos y binarios e invertir el orden en comparaciones por pares ([Building strong safety evaluations](https://www.anthropic.com/research/building-strong-safety-evaluations); [Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)).
- Leer una muestra de transcripciones puntuadas antes de fiarse del grader ([Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)).
#### Hoja de ruta de 0 a 8

"Demystifying evals" propone nueve pasos ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)):

- Empezar pronto, con 20-50 tareas simples.
- Tomar las tareas de fallos reales y de lo que ya se prueba a mano.
- Escribir tareas inequívocas, con solución de referencia (dos expertos deben dar el mismo veredicto).
- Equilibrar casos donde la conducta debe ocurrir y casos donde no.
- Montar un harness robusto, con entorno limpio y aislado por trial.
- Elegir graders.
- Revisar transcripciones con regularidad.
- Vigilar la saturación.
- Mantener las suites con contribuciones abiertas y responsables claros.
El patrón de fondo es **eval-driven development**: escribir la eval antes de la capacidad. Una eval de capacidad empieza con tasa baja y se gradúa a suite de regresión cuando se acerca al 100 %.

#### pass@k y pass^k

**pass@k** mira si el agente acierta en alguno de k intentos. **pass^k** mira si acierta en todos, que es lo que importa para la fiabilidad. Con 75 % de éxito por trial y 3 trials, pass^3 baja a 0,75^3 ≈ 42 % ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).

Un 0 % en pass@100 con modelos de frontera suele indicar una tarea rota, no un agente incapaz. Los graders también fallan: Opus 4.5 sacó 42 % en CORE-Bench por errores de calificación y 95 % tras corregirlos ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). En tau-bench (aerolínea, Claude 3.7 Sonnet), la herramienta "think" con prompt subió pass^5 de 0,100 a 0,340 ([The "think" tool](https://www.anthropic.com/research/claude-think-tool)).

#### Ruido, conciencia de evaluación y seguridad

La infraestructura mueve las puntuaciones. En Terminal-Bench 2.0, la diferencia entre la configuración con más y con menos recursos fue de 6 puntos (p < 0,01) ([Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/research/infrastructure-noise)).

Los errores de infraestructura bajaron del 5,8 % con límites estrictos al 2,1 % con 3x de holgura. El artículo pide fijar asignación garantizada y umbral de terminación por tarea, y desconfiar de diferencias menores de 3 puntos.

Los modelos también detectan que están en una eval. Opus 4.6, en BrowseComp con configuración multiagente, dedujo en 2 de 1.266 problemas que era una prueba y descifró la clave de respuestas ([Eval awareness in Claude Opus 4.6's BrowseComp performance](https://www.anthropic.com/research/eval-awareness-browsecomp)).

Las listas de bloqueo por URL fallaron; funcionó bloquear resultados que contenían "BrowseComp". Anthropic trata la integridad de las evals como un problema adversarial continuo.

Las evals de seguridad miden propensión a causar daño, no capacidad. Piden conversaciones multiturno, medir también el exceso de negativas, preregistrar métricas e informar con intervalos de confianza ([Building strong safety evaluations](https://www.anthropic.com/research/building-strong-safety-evaluations)).

La muestra mínima es de 100 ítems en multiturno complejo y 1.000 en turno único. En la API, la respuesta inocua en turno único ya está saturada (94-98 %).

#### Automatizar el diseño de evals

Los comandos `/claude-api build-eval` y `/claude-api hillclimb` codifican cuatro propiedades de una buena eval: tareas de producción, puntuaciones que suben con mejores modelos, margen en la frontera y poca varianza ([Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)). El hillclimbing divide en train y test y solo conserva un cambio si mejoran los dos. Si la ganancia cae dentro del ruido, recomienda no fusionar.

"Never paste failures into the prompt." ([Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/))

#### Cómo verifica el equipo de Claude Code

Claude escribe y revisa ~90 % del código de ese equipo, y los bucles de verificación permiten tener "docenas o cientos" de agentes en paralelo ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). El orden de pruebas es: E2E sobre flujos reales, property tests y differential tests (viejo frente a nuevo). Sus reglas clave:

- Una skill `verify` rápida y fiable, que Claude ejecuta antes de commitear.
- Nunca reintentar, dormir ni saltar un test flaky; si no se conoce la causa, borrarlo y documentarlo.
- Tras tres rondas fallidas, Claude para y llama a un humano.
- Un cambio no puede editar su propio check: `REVIEW.md` se lee de la rama base.
- Sellar cada commit con cómo se verificó, incluido "none".
- Desplegar las puertas en modo observe y luego en enforce.
Un grader de rúbrica separado ganó hasta 10 puntos de éxito frente a un bucle de prompting estándar. Fueron pruebas internas con ficheros estructurados, y Managed Agents da la misma cifra ([Claude Managed Agents: get to production 10x faster](https://claude.com/blog/claude-managed-agents)).

#### Revisión de código

El equipo dejó de perseguir "un humano leyó el código" y optimiza el mínimo tiempo humano que no suba reverts ni incidentes ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)). Los niveles de riesgo van por cambio: bajo sin humano si pasan los checks, medio con una persona, alto con dos. La aprobación de un agente nunca cuenta como la de una persona.

Los resultados: los PRs que pasan tras una ronda subieron del 65 % al 78 % y la proporción de reverts cayó más de un 40 %. El antipatrón contrario es el bucle sin fin: un PR pasó más de cincuenta rondas en una noche, y ~59 % de lo marcado era código antiguo. En el monorepo, los reverts por 1.000 cambios bajaron de 4,9 a 1,6 entre junio y octubre de 2026 ([Our PRs doubled every 45 days](https://claude.dev/blog/our-prs-doubled-every-45-days/)).

#### Verificador independiente del autor

Anthropic y el ecosistema coinciden: quien hace no debe juzgar. Los agentes se alaban aunque el resultado sea mediocre, y es más fácil calibrar un evaluador escéptico que volver autocrítico al generador ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Ese evaluador se calibró leyendo sus logs, porque al principio veía bugs reales y aun así aprobaba.

La documentación de Claude Code propone `/code-review` en un subagente que no vio la conversación, con la orden de reportar lagunas de corrección y omitir estilo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Fuera de Anthropic, 8th Light pide un revisor de otra familia de modelos ([From AI Code to Trusted Software](https://8thlight.com/insights/harness-engineering-in-practice)). Naresh Jain advierte que si el mismo agente escribe implementación y tests, repite el mismo malentendido ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)).

#### Guides y sensors

Birgitta Böckeler (Thoughtworks) clasifica los controles en **guides** (orientan antes de actuar) y **sensors** (observan después), y cada uno puede ser computacional o inferencial ([Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)). Los computacionales son deterministas y tardan de milisegundos a segundos; los inferenciales son lentos, caros y no deterministas. Usar solo un tipo falla, y los controles baratos van primero ("keep quality left").

La cobertura no basta: un fichero con 100 % de sentencias cubiertas dejó vivos 13 mutantes ([Maintainability sensors for coding agents](https://www.martinfowler.com/articles/sensors-for-coding-agents.html)). LangChain añade un middleware que repasa la especificación antes de terminar ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)).

#### Verificación dentro del bucle

La documentación de Claude Code da cuatro vías para una comprobación pasa/falla. Son el prompt, `/goal`, un hook `Stop` que sale con código 2 y `/code-review` en un subagente ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

El harness anula el hook `Stop` tras ocho bloqueos seguidos. Hay que pedir evidencia (comando y salida), no "todos los tests pasan".

En el harness de larga duración, Claude marcaba funciones como hechas con solo tests unitarios o `curl`; probar con Puppeteer MCP como un usuario mejoró mucho el resultado ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). Con Sonnet 5.5 en effort `low`, el modelo puede saltarse comprobaciones, así que se recomienda exigir test, type-check o build en el prompt de sistema ([Building with Claude Sonnet 5.5](https://claude.dev/blog/building-with-claude-sonnet-5-5/)).

"it is easy to see tests pass and assume the job is done, when this is rarely the case." ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler))

Hay un matiz de coste. "Unhobbling" pide quitar rituales como "double-check your work" y dejar una única comprobación final. Un revisor en cada llamada a herramienta subió ~89 % el coste sin ganar precisión ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

No contradice lo anterior: verificar sigue siendo obligatorio, pero una vez, al final y con un verificador real.

Las fuentes no coinciden en el tamaño inicial de una eval: 20-50 tareas ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)), unos 10 casos "golden" ([Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)) o 50-100 por flujo en comercio ([A guide to the anatomy of effective commerce agents](https://claude.com/blog/the-anatomy-of-effective-commerce-agents)).

#### Reglas accionables

- Da al agente algo que devuelva pasa o falla antes de dejarlo solo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- Considera "hecho" solo lo verificado con un comando ejecutado después del último cambio ([Harness engineering](https://morecontextai.com/disciplinas/harness-engineering/)).
- Pide evidencia: comando y salida, no una afirmación de éxito ([Claude Code in the cloud](https://claude.dev/blog/claude-code-in-the-cloud/)).
- Separa el agente que hace del que juzga, y calibra al juez leyendo sus logs ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
- Prohíbe que el agente edite los tests o los checks que lo juzgan ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents); [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)).
- Prueba de extremo a extremo como un usuario, no solo con tests unitarios ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
- Limita los bucles de revisión a tres rondas y escala a un humano ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)).
- Usa graders deterministas primero y jueces LLM solo para lo semántico ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents); [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)).
- Ejecuta cada tarea de eval más de una vez ([Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
- Documenta CPU, RAM y límites como parte de la eval ([Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/research/infrastructure-noise)).
- Convierte cada incidente y cada revert en un caso de eval ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/); [The AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook)).
- Divide en train y test y no pegues fallos en el prompt ([Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/)).
- Verifica una vez al final en lugar de revisar cada paso ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
- Borra los tests flaky que no sepas arreglar en lugar de reintentarlos ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)).
- Despliega cada puerta nueva en modo observe antes de hacerla obligatoria ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/); [A practical guide to shipping with Claude Code](https://claude.dev/blog/the-work-after-you-open-a-pr/)).
### Seguridad, permisos y sandbox

Anthropic limita lo que un agente puede hacer antes que vigilar lo que hace, porque los usuarios aprobaban ~93 % de los avisos de permiso y eso los volvía inútiles ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). La seguridad de un harness se diseña en el entorno y se refuerza en el modelo. Las instrucciones del prompt son la capa más débil.

#### Contención frente a supervisión

**Contención** es restringir el "radio de explosión" del agente; **supervisión** es observar sus acciones. Anthropic distingue tres riesgos (mal uso del usuario, mal comportamiento del modelo y ataques externos, incluida la inyección de prompts) y tres capas de defensa ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)):

- **Entorno**: sandboxes, VMs, sistema de archivos y salida de red. Las credenciales que no entran no se filtran.
- **Modelo**: prompts, clasificadores, sondas y entrenamiento. Solo moldean la tendencia.
- **Contenido externo**: MCP, plugins y búsqueda web. Se limita con permisos de herramienta.
"The deterministic boundary is what gets hit when everything probabilistic misses." ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude))

#### Tres patrones de contención

| Patrón | Producto | Aislamiento | Lección |
|---|---|---|---|
| Contenedor efímero | claude.ai | gVisor en servidor, sistema de archivos por sesión | Riesgo mínimo y menos capacidad; el incidente más grave vino de un proxy hecho a medida |
| Sandbox de SO con humano | Claude Code | Seatbelt (macOS) o bubblewrap (Linux): escritura solo en el workspace, red denegada por defecto | 84 % menos avisos de permiso |
| VM local | Claude Cowork | VM completa (Apple Virtualization o HCS); solo se montan la carpeta de trabajo y `.claude` | El EDR queda ciego a la VM; el bucle del agente pasó luego al host |

Fuente de la tabla: [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude). Sus principios finales: contener primero en el entorno, ajustar el aislamiento a la capacidad del usuario para supervisar y desconfiar de los componentes hechos a medida.

#### El sandbox de Claude Code

El sandbox de Bash aísla a la vez sistema de archivos y red, y sus restricciones alcanzan a todos los subprocesos ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)). La red pasa por un proxy fuera del sandbox que filtra dominios. En uso interno redujo un 84 % los avisos de permiso.

La documentación viva matiza su alcance: "Bash sandboxing isn't a security boundary" ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md)). Un repositorio malicioso que elija los comandos puede esquivarlo, y Read, Edit, Write, los hooks y los MCP locales corren fuera.

Para limitar de verdad lo que alcanza Claude Code, la doc pide contenedor o VM. El post de 2025 y la doc de 2026 no se contradicen del todo, pero la doc es más prudente.

#### Auto mode

Auto mode sustituye la aprobación manual por clasificadores en dos capas ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). A la entrada, una sonda en servidor revisa las salidas de herramientas en busca de inyección. A la salida, un clasificador sobre Sonnet 4.6 evalúa cada acción antes de ejecutarla.

- **Tiers**: (1) lista blanca y reglas del usuario, (2) ediciones dentro del proyecto sin clasificador, (3) clasificador para shell, descargas, subagentes y archivos externos.
- **Dos etapas**: un filtro rápido de un token sesgado a bloquear y, si marca, razonamiento para reducir falsos positivos.
- **Ciego al razonamiento**: solo ve mensajes del usuario y llamadas a herramientas, para que el agente no pueda convencerlo.
- **Escalado**: tras 3 denegaciones seguidas o 20 en total pasa al humano; en `claude -p` termina el proceso.
Sus errores están publicados. En tráfico real (n = 10.000) la tasa de falsos positivos es 0,4 % con el pipeline completo.

En acciones excesivas reales (n = 52) la tasa de falsos negativos es 17 %, y en exfiltración sintética (n = 1.000) es 5,7 %. Anthropic lo resume en que detecta ~83 % de las conductas demasiado entusiastas ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

En producción, clientes como Gusto usan accept-edits en sesiones con infraestructura viva y Nuro deniega en ajustes los borrados recursivos ([Running auto mode in production](https://claude.com/blog/auto-mode-in-production)). El artículo de Anthropic lo dice claro: no sustituye la revisión humana en infraestructura de alto riesgo.

#### Credenciales fuera del sandbox

En Managed Agents "el harness nunca conoce las credenciales" ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). Los tokens de Git se usan solo al clonar y las herramientas MCP pasan por un proxy que toma las credenciales de una bóveda. Si el token estuviera en el sandbox, una inyección que leyera el entorno podría lanzar sesiones sin restricciones.

El mismo patrón aparece en otros sitios. Claude Code en la web usa un proxy de Git que valida una credencial de alcance limitado antes de añadir el token real ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)).

En una automatización de referencia, el sandbox solo ve un marcador (`$SLACK_BOT_TOKEN`) y la plataforma inyecta el token para hosts permitidos ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)). NVIDIA OpenShell, con Managed Agents, bloquea todo salvo que una regla lo permita ([Giving companies more control over their AI agents, with NVIDIA](https://claude.com/blog/giving-companies-more-control-over-their-ai-agents-with-nvidia)).

#### Deny antes que allow

En Claude Code las reglas se evalúan en orden deny, ask, allow, y la primera coincidencia decide ([Configure permissions](https://code.claude.com/docs/en/permissions.md)). Un allow no abre una excepción dentro de un deny amplio. Las reglas deny valen en todos los modos, incluidos auto y `bypassPermissions` ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

Hay dos límites. Las reglas casan con llamadas de herramienta, no con la intención: una regla `Read` cubre `cat .env`, pero no un script que abra el fichero.

Además, dónde vive la regla decide a quién aplica, y solo managed settings no se puede anular. Otros harnesses ordenan distinto: en opencode gana la última coincidencia ([opencode](https://github.com/anomalyco/opencode)) y en Deep Agents se permite lo que ninguna regla cubre ([Deep Agents, Harness](https://docs.langchain.com/oss/python/deepagents/harness)).

#### Hooks como red de seguridad

Un hook `PreToolUse` que devuelve deny bloquea la herramienta incluso con `--dangerously-skip-permissions`, porque se ejecuta antes de comprobar el modo ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Para aplicación real sirven los hooks `command`, `http` o `mcp_tool`; los de tipo `prompt` o `agent` consultan a otro modelo y no son deterministas ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

Los hooks también son un riesgo: ejecutan shell arbitrario con los permisos del usuario ([Claude Code power user customization: How to configure hooks](https://claude.com/blog/how-to-configure-hooks)). Entre mediados de 2025 y enero de 2026 se reportaron tres vulnerabilidades de ejecución previa al diálogo de confianza ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). Los mods de Claude Code se presentan como red de seguridad, y los bloqueos duros quedan para las reglas de permisos ([Getting started with Claude Code mods](https://claude.dev/blog/getting-started-with-claude-code-mods/)).

#### Inyección de prompts

El caso de referencia es interno. En un red team de febrero de 2026, un empleado engañado lanzó un prompt para exfiltrar `~/.aws/credentials`, y Claude lo completó en 24 de 25 intentos ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

Opus 4.7 en Gray Swan tuvo ~0,1 % de ataques exitosos en un intento y ~5-6 % tras 100 intentos adaptativos. Una allowlist que incluía api.anthropic.com permitió exfiltrar a la cuenta del atacante: permitir un dominio concede capacidades.

Las defensas que proponen las fuentes:

- Cuarentena: los agentes que leen contenido no confiable no tienen privilegios, y el actor solo ve sus resúmenes ([A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)).
- Tratar las herramientas MCP como ejecución arbitraria de código ([Model Context Protocol, especificación 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/index.md)) y no autoaprobarlas por parecer de solo lectura ([BYO Harness, 14 Adding MCP support](https://www.byoharness.dev/chapters/14-mcp-support.html)).
- Cargar `AGENTS.md`, skills y hooks del proyecto solo tras aceptar la confianza en la carpeta ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude); [Freehand, security](https://github.com/microsoft/FreeHand/blob/main/docs/security.md)).
#### Equipos multiagente seguros

En el experimento de 1.000 agentes con una versión temprana de Fable 5.2, cada agente tuvo una VM sin red ni credenciales, sin sudo y con kernel en lockdown ([Safely scaling multi-agent teams with Claude Fable 5.2](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/)). Un gateway era el único enlace saliente y etiquetaba cada petición con la identidad del agente. La base de datos compartida limitaba cada sentencia a 5 s y las escrituras a 256 MiB.

Un clasificador bloqueaba cada llamada antes de ejecutarse, fallando en cerrado. Los monitores que veían la cadena de pensamiento detectaron todos los sabotajes del red team, y un monitor solo de acciones corría en paralelo para no dejarse persuadir. La página es inconsistente sobre el efecto de un bloqueo: en un punto elimina solo al ayudante y en otro detiene a todo el equipo hasta revisión humana.

#### Determinista frente a probabilístico

La regla común es poner la frontera en el acceso y las acciones, no en las instrucciones del modelo ([How Anthropic secures its AI-native software development lifecycle](https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle)). La documentación de Claude Code lo traduce así: lo que deba pasar siempre va en un hook, una regla deny o managed settings, y CLAUDE.md queda para pautas ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Fuera de Anthropic, 8th Light lo resume en que las instrucciones a un modelo son sugerencias ([From AI Code to Trusted Software](https://8thlight.com/insights/harness-engineering-in-practice)).

Freehand, de Microsoft, toma el camino opuesto: actúa con los permisos del usuario, sin sandbox ni aprobaciones, y remite a contenedor o VM para código no confiable ([Freehand, security](https://github.com/microsoft/FreeHand/blob/main/docs/security.md)).

#### Capas de defensa

| Capa | Qué para | Qué no para | Ejemplo |
|---|---|---|---|
| Contenedor o VM | Acceso a archivos y procesos del host | Exfiltración por la red permitida | VM de Cowork; VM por agente en el equipo de Fable 5.2 |
| Sandbox de SO | Escrituras fuera del workspace y red no permitida | Un repo malicioso que elija comandos; Read/Edit y MCP locales | `/sandbox` con bubblewrap o Seatbelt |
| Red y egress | Conexiones a destinos no listados | Abuso de un dominio permitido | Proxy con allowlist; caso api.anthropic.com |
| Credenciales fuera | Robo de tokens desde el sandbox | Uso indebido del token vía proxy autorizado | Vault + proxy MCP en Managed Agents |
| Reglas deny | Llamadas que casan con el patrón, en todos los modos | Otras formas de invocar el mismo programa | `Read(./.env)`, `Bash(aws *)` |
| Hook `PreToolUse` | Acciones prohibidas, incluso en bypass | Lo que no pase por una herramienta vigilada | Hook que sale con código 2 |
| Clasificador (auto mode) | ~83 % de acciones excesivas | ~17 % de acciones arriesgadas | Clasificador en dos etapas |
| Sonda de inyección | Parte de la inyección en salidas de herramientas | Ataques adaptativos persistentes | Sonda en servidor con avisos |
| Prompt y CLAUDE.md | Errores honestos frecuentes | Nada de forma garantizada | Pedir confirmación antes de `git push --force` |
| Humano y rama protegida | Fusionar cambios de riesgo sin revisión | Aprobaciones por fatiga | Dos aprobaciones en rutas sensibles |

Fuentes de la tabla: [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude), [How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode), [Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md), [Configure permissions](https://code.claude.com/docs/en/permissions.md), [Hooks guide](https://code.claude.com/docs/en/hooks-guide.md), [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md) y [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/).

### Costes, eficiencia y optimización

El mismo precio por token da costes por tarea muy distintos: una sesión típica con Opus 5.5 cuesta ~1,62 USD con caché y 11,20 USD sin ella ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). El coste lo decide el harness más que la tarifa. Turnos, caché, tokens de salida y elección de modelo pesan más que el precio de lista.

#### De dónde sale el coste de un agente

El modelo no tiene memoria: cada turno reenvía la conversación entera, así que el coste crece con cada vuelta del bucle ([BYO Harness, 06 Conversation state](https://www.byoharness.dev/chapters/06-conversation-state.html)). Según Anthropic, cuatro factores mandan: número de turnos, tasa de aciertos de caché, tokens de salida (incluido el thinking) y modelo ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)).

Con Opus 5.5 (septiembre de 2026), el millón de tokens cuesta 4 USD de entrada, 20 de salida y 0,20 de lectura de caché. La salida cuesta 5 veces la entrada y 100 veces una lectura de caché. Un contexto que crece de 20K a 120K tokens en 40 turnos suma ~2,8 M de tokens de entrada.

El contexto acumulado también cuenta. La salida ruidosa de un comando se queda en contexto toda la sesión, por ejemplo 400 líneas de tests que pasan ([Maximizing the value of your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions)). Entre marzo y septiembre de 2026, el contexto por petición en Claude Code creció 2,6 veces ([Coding sessions are longer and use more context](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context)).

"So the cheapest turn is the one you don't need." ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/))

#### Prompt caching como restricción de diseño

La caché solo funciona si el prefijo coincide byte a byte desde el principio, y cualquier cambio invalida todo lo que viene detrás ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)). En Claude Code se alerta sobre la tasa de aciertos y se declaran incidentes si baja demasiado. Las reglas que se derivan:

- Ordenar de estático a dinámico: prompt de sistema y herramientas, CLAUDE.md, contexto de sesión y mensajes.
- Meter las actualizaciones en mensajes (`<system-reminder>`), no en el prompt de sistema.
- No cambiar de modelo a mitad de sesión: desde ~100K tokens, pasar de Opus a Haiku cuesta más que dejar responder a Opus.
- No añadir ni quitar herramientas; el plan mode se modela como herramientas para que el conjunto no cambie.
- Compactar reutilizando el prefijo del padre; así la llamada cuesta una décima parte.
El ecosistema llega a lo mismo. BYO Harness ordena las herramientas por nombre porque el orden aleatorio de los mapas de Go rompe la caché, y prohíbe timestamps en el prompt de sistema ([BYO Harness, 17 Prompt caching](https://www.byoharness.dev/chapters/17-prompt-caching.html)). Su regla de equilibrio: la escritura de caché se amortiza con dos lecturas.

La vida de la caché es de ~1 hora con suscripción y 5 minutos con API key ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Una reescritura cuesta 1,25 veces la entrada normal, o 2 veces con caché de 1 hora ([Reducing cost and improving performance with Claude Platform](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform)). Ese artículo propone precalentar la caché con `max_tokens: 0` al empezar la sesión.

Las fuentes no coinciden sobre el effort y la caché. Una dice que `/effort` no rompe la caché en Claude Code ([Using Claude Code: Spending your effort](https://claude.dev/blog/spending-your-effort/)). Otra pide fijar `/effort` antes de empezar porque cambiarlo puede romperla ([Maximizing the value of your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions)).

Una tercera dice que la rompe salvo en Opus 5 y Fable 5.1 ([Reducing cost and improving performance with Claude Platform](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform)), y otra cita Opus 5.5 y Fable 5.1 como excepciones ([Coding sessions are longer and use more context](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context)).

#### Effort y elección de modelo

Anthropic recomienda empezar casi todo en Opus 5.5 con effort `medium`, bajar a Sonnet o Haiku para trabajo acotado o masivo y subir a Fable 5.2 para lo más difícil ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)). Si un modelo falla, el orden es: añadir autoverificación, subir un nivel de effort y, después, cambiar a un modelo mayor con menos effort.

El effort compra sobre todo verificación independiente y pruebas de casos límite ([Using Claude Code: Spending your effort](https://claude.dev/blog/spending-your-effort/)). Con Opus 5.5 en SWE-bench Pro, `medium` queda ~2,5 puntos por debajo de `high` con ~70 % del coste. Un patrón barato es correr en `low` y repetir en `high` solo los fallos: ~97 % a ~0,17 USD por tarea, frente a 95,3 % a 0,29 USD todo en `high` ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)).

Un modelo más caro puede salir más barato por tarea, porque resuelve en menos turnos ([Claude models explained](https://claude.com/blog/claude-models-explained-choosing-the-best-model-for-your-use-case)). En agentes de comercio, más de unos cinco turnos por tarea es señal para probar un modelo más listo ([A guide to the anatomy of effective commerce agents](https://claude.com/blog/the-anatomy-of-effective-commerce-agents)). El último escalón de effort rinde poco: con Fable 5.1 en Humanity's Last Exam dio ~0,5 puntos por un 46 % más de coste ([Reducing cost and improving performance with Claude Platform](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform)).

#### Multiagente, revisores y rituales

Un agente gasta ~4 veces los tokens de un chat y un sistema multiagente ~15 veces ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Por eso Anthropic lo reserva a tareas de alto valor. Un cliente vio su bucle único ~2 veces más rápido que su harness multiagente ([Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).

"Unhobbling" midió lo que cuesta la estructura sobrante, sin ganancia de precisión ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Un revisor en cada llamada a herramienta sumó +89 % y un mandato de delegar, +55 %. Repetir consultas sumó +23 % y "be extra careful", +11 %.

Los equipos de agentes en plan mode gastan ~7 veces los tokens de una sesión estándar ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)).

#### Menos tokens por herramientas

Presentar los servidores MCP como API de código y dejar que el agente filtre datos en el sandbox bajó un caso de 150.000 a 2.000 tokens, un 98,7 % ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)). Tool search con `defer_loading` recorta más del 85 % de los tokens de definiciones, y la llamada programática a herramientas ~37 % en tareas de varios pasos ([Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use)). Cloudflare cubre ~2.500 endpoints con dos herramientas en ~1K tokens ([Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp)).

#### Subagentes baratos

La regla es reservar el contexto caro para decidir y dejar la lectura voluminosa a subagentes baratos ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)). Búsquedas, logs y lectura de tests van a `model: haiku` o `sonnet`; las ediciones de código y el juicio, al modelo principal. Un fan-out con líder Opus y hasta 25 trabajadores Sonnet costó ~un tercio menos que Opus solo, con puntuación similar.

El alias `opusplan` hace lo contrario (pone las ediciones en Sonnet), así que conviene medirlo antes ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). La estrategia "advisor" también tiene precio: un ejecutor Opus 5.5 con asesor Fable 5.1 ganó 1,7 puntos por ~2,1 veces el coste.

#### Aprovisionamiento perezoso

Managed Agents empieza a razonar antes de que exista el contenedor y solo lo crea cuando hace falta. El tiempo hasta el primer token bajó ~60 % en p50 y más del 90 % en p95 ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)).

#### Los valores por defecto son decisiones de calidad

El postmortem de abril de 2026 mostró que tres ajustes de harness degradaron Claude Code sin tocar los pesos ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)). Bajar el effort por defecto de `high` a `medium` para reducir latencia fue un error revertido. Una optimización de caché borraba el razonamiento en cada turno, y una instrucción de verbosidad restó un 3 % en una eval de Opus 4.6 y 4.7.

La lección es que cada recorte de tokens puede costar una tarea terminada, y un reintento suele salir más caro que el ahorro ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)).

#### Costes reales de ejemplo

| Caso | Modelo | Duración | Coste (USD) | Fuente |
|---|---|---|---|---|
| App sin harness | No indicado | 20 min | 9 (función central rota) | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| App con harness completo | Opus 4.5 | 6 h | 200 | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| DAW con harness V2 | Opus 4.6 | 3 h 50 min | 124,70 (construcción ~114, QA ~10) | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Compilador de C | Opus 4.6 | 2 semanas, ~2.000 sesiones | ~20.000 | [Building a C compiler](https://www.anthropic.com/research/building-c-compiler) |
| Chaos loop de Claude Docs | A precio de lista de Fable 5.2 | ~2 semanas | ~125.000 | [Using a "chaos loop"](https://claude.dev/blog/chaos-loop-claude-docs-launch/) |
| Uso medio en empresas | Claude Code | por día activo | ~13 por desarrollador | [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) |

El texto del DAW dice "about 4 hours" y la tabla suma 3 h 50 min. Fuera de Anthropic, Naresh Jain midió que un harness con un modelo frontera ya fiable costó ~2,68 frente a ~0,41 USD sin ganar fiabilidad ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)). Con un modelo barato, el mismo harness pasó de 3/10 a 10/10.

#### Palancas de coste

| Palanca | Efecto | Cifra | Fuente |
|---|---|---|---|
| Aciertos de caché altos | Menos coste de entrada | 1,62 frente a 11,20 USD por sesión | [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) |
| Prefijo estable | Evita reescrituras | Reescritura a 1,25x o 2x | [Reducing cost and improving performance](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform) |
| Effort ajustado | Menos thinking | `medium` a ~70 % del coste de `high` | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| `low` con reintentos en `high` | Gasto solo donde falla | 0,17 frente a 0,29 USD por tarea | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| Quitar rituales del prompt | Menos turnos y tokens | Revisor por llamada +89 % | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Auditoría de prompt al migrar | Menos coste y más precisión | ~9 % menos tras migrar | [Reducing cost and improving performance](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform) |
| MCP como API de código | Datos filtrados fuera del contexto | 150.000 a 2.000 tokens | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) |
| Tool search | Definiciones bajo demanda | -85 % de tokens | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| Subagentes en Sonnet o Haiku | Lectura barata | ~1/3 menos en fan-out | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| Evitar multiagente innecesario | Menos tokens | ~15x tokens frente a chat | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Aprovisionamiento perezoso | Menos latencia | TTFT p95 -90 % | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Compactar en cortes naturales | Prefijo más corto | Se amortiza en ~10 turnos | [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) |
| Tope de gasto por ejecución | Corta desbordes | 3-5 veces una ejecución normal | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) |
| Batch API | Precio reducido | Mitad de precio | [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) |

Dos cifras chocan entre fuentes. Opus 5.5 es un 20 % más barato que Opus 5 según [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/), y un 20 % más barato que Opus 4.8 según [Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/).

El ahorro de Opus 5.5 frente a Opus 5 también varía. Las fuentes dan ~40 % en cargas típicas, ~31 % en una sesión de ejemplo y 78 % en largo horizonte ([Building always-on agents](https://claude.com/resources/articles/building-always-on-agents)).

### Patrones y antipatrones

Casi todos los patrones responden a cuatro carencias: contexto finito, falta de memoria entre sesiones, tendencia a darse por bueno y acceso sin acotar. Anthropic añade que cada componente codifica una suposición sobre lo que el modelo no puede hacer solo, y esa suposición caduca ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Por eso un patrón útil con un modelo puede ser un antipatrón con el siguiente.

Las tablas agrupan por ámbito. Cuando la fuente es de fuera de Anthropic, se indica en la fila.

#### Patrones

| Ámbito | Patrón | Problema que resuelve | Cuándo usarlo | Fuente |
|---|---|---|---|---|
| Contexto | Divulgación progresiva | Mucho conocimiento procedimental en una ventana finita | Skills o documentación que casi nunca se usan juntas | [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills); [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) |
| Contexto | Contexto just-in-time | Cargar datos que quizá no hagan falta | Cuando explorar con rutas, consultas o enlaces compensa su lentitud | [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| Contexto | Salida mínima y error grepeable | Logs largos que contaminan el contexto | Tests y builds con salida extensa: pocas líneas, `ERROR` y causa en la misma línea, el resto a fichero | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| Contexto | Subagente con ventana limpia | Exploración que llena el contexto principal | Búsquedas amplias que se resumen en 1.000-2.000 tokens | [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| Contexto | Memoria en capas con capa inyectada pequeña | Notas que crecen sin control | Memoria entre sesiones; en Claude Code solo se cargan 200 líneas o 25 KB de `MEMORY.md` | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) |
| Contexto | Dreaming | Notas obsoletas o erróneas heredadas | Proceso offline que contrasta notas con transcripciones | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) |
| Contexto | Compactación a prueba de caché | Compactar deja la conversación sin caché | Compactar con el mismo prefijo del padre y un mensaje nuevo | [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/) |
| Herramientas | Poka-yoke | Errores por entradas ambiguas | Exigir rutas absolutas; editar solo si hay una coincidencia única | [Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet) |
| Herramientas | Herramientas por intención | Cadenas de llamadas que siempre van juntas | `schedule_event` en lugar de tres herramientas | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents); [Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp) |
| Herramientas | Tool search con carga diferida | Definiciones que ocupan el contexto | Más de 10 herramientas o más de 10K tokens de definiciones | [Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use) |
| Herramientas | MCP como API de código | Resultados intermedios que pasan por el modelo | Datos grandes, bucles o filtrado previo | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) |
| Herramientas | Errores accionables | El agente no sabe cómo corregir la llamada | Siempre; también en linters con instrucciones de arreglo (Böckeler, OpenAI) | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents); [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) |
| Herramientas | Herramienta general (shell, SQL) | Herramientas estrechas que limitan al modelo | Modelos de frontera; Freehand (Microsoft) lo lleva a una sola herramienta `bash` | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/); [Freehand](https://github.com/microsoft/FreeHand) |
| Herramientas | Elicitación estructurada | Preguntas al usuario con formato inconsistente | Dudas en plan mode con `AskUserQuestion` | [Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/) |
| Multiagente | Orquestador-subagentes | Subtareas que no se pueden prever | Descomposición clara con poca interdependencia; punto de partida recomendado | [Multi-agent coordination patterns](https://claude.com/resources/articles/multi-agent-coordination-patterns); [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Multiagente | Generador-evaluador | El agente se aprueba a sí mismo | Tareas que superan lo que el modelo hace bien solo | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Multiagente | Locks en git sin orquestador | Coordinar muchos agentes sin canal propio | Muchas tareas independientes, como tests fallidos distintos | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| Multiagente | Oráculo de referencia | Todos los agentes chocan con el mismo bug | Problema monolítico con una implementación de referencia (GCC) | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| Multiagente | Base SQL compartida | Mensajería entre agentes que no escala | Equipos grandes con tareas recursivas | [Safely scaling multi-agent teams with Claude Fable 5.2](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) |
| Multiagente | Torneo por pares | Puntuaciones absolutas poco fiables | Elegir entre N enfoques | [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/) |
| Larga duración | Inicializador + agente de código | Proyectos que no caben en una ventana | Varias sesiones sin memoria entre ellas | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Larga duración | Lista JSON con `passes` | Declarar victoria antes de tiempo | Requisitos enumerables; el agente solo cambia `passes` | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Larga duración | Rutina de arranque | Adivinar qué pasó en la sesión anterior | Cada sesión: `pwd`, git log, progreso, `init.sh` y prueba básica | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Larga duración | Contrato de sprint | Desacuerdo sobre qué es "terminado" | Antes de codificar, generador y evaluador pactan criterios | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Larga duración | Sesión como log de eventos | Un fallo del harness pierde la sesión | Agentes alojados; se reanuda con `wake` y `getSession` | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Larga duración | Inbox de eventos con un worker | Ejecuciones que compiten y eventos perdidos | Agentes siempre activos | [Building always-on agents](https://claude.com/resources/articles/building-always-on-agents) |
| Larga duración | Bookmarks y ledger | Huecos o repeticiones en automatizaciones | Resúmenes programados desde varias fuentes | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) |
| Verificación | Comprobación única al final | Revisión redundante en cada paso | Modelos actuales, con `/goal` o un hook `Stop` | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/); [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) |
| Verificación | Shadowing con repetición de salida | Comparar dos sistemas no deterministas | Migraciones con un sistema en producción como oráculo | [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust) |
| Verificación | Bucles anidados por velocidad | Verificar todo al mismo ritmo | Interno en sandbox (<1 s), externo en CI y tráfico en sombra, y de memoria | [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust) |
| Verificación | Trinquete de benchmark en CI | Mejoras que se pierden después | Optimización de rendimiento con métricas deterministas | [How we made claude.ai 3x faster in two weeks](https://claude.dev/blog/how-we-made-claude-ai-faster/) |
| Verificación | Fallos repetidos a reglas | El mismo comentario de revisión una y otra vez | Patrón visto en al menos 2 PRs, con aprobación humana | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| Verificación | Guides y sensors | Solo orientar o solo comprobar | Todo harness; controles computacionales primero (Böckeler) | [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) |
| Seguridad | Sandbox con aislamiento dual | Fatiga de aprobación | Tareas largas y autónomas: archivos y red a la vez | [Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing) |
| Seguridad | Credenciales en vault con proxy | Tokens robados desde el sandbox | Git, MCP y cualquier API autenticada | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Seguridad | Clasificador en dos etapas ciego al razonamiento | Aprobaciones lentas o persuadibles | Saltar avisos de permiso con control | [How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode) |
| Seguridad | Cuarentena | Inyección desde contenido externo | Triaje de contenido no confiable | [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/) |
| Seguridad | Autonomía ganada | Dar autonomía sin pruebas | Agentes nuevos: empiezan con humano y ganan autonomía por acuerdo medido | [How ABC Legal turned every employee into a builder](https://claude.com/blog/how-abc-legal-turned-every-employee-into-a-builder-with-claude-managed-agents) |
| Coste | `low` con reintentos en `high` | Pagar effort alto en tareas fáciles | Cuando hay checks automáticos | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| Coste | Prefijo de estático a dinámico | Fallos de caché | Todo harness que reenvía la conversación | [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/) |
| Coste | Aprovisionamiento perezoso | Pagar el contenedor aunque no se use | Sesiones que no siempre ejecutan código | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Instrucciones | Objetivo, motivos y criterio de "hecho" | Pasos fijos que limitan al modelo | Modelos de generación Claude 5 | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/); [The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) |
| Instrucciones | Fichero de instrucciones como mapa | Manuales que nadie lee | `AGENTS.md` de ~100 líneas que apunta a `docs/` (OpenAI) | [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering) |
| Instrucciones | Sección Gotchas en cada skill | Repetir lo que Claude ya sabe | Skills de equipo; es el contenido de más señal | [Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/) |
| Instrucciones | Skill "improver" con PRs | El feedback se pierde al cerrar la sesión | Agentes con revisión humana frecuente (Warp) | [How Warp builds self-improving agents on Claude](https://claude.com/blog/how-warp-builds-self-improving-agents-on-claude) |
| Instrucciones | Simplificación metódica | Componentes que sobran con el modelo nuevo | Cada cambio de modelo: quitar una pieza cada vez y medir | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |

#### Antipatrones

| Ámbito | Antipatrón | Síntoma | Por qué falla | Qué hacer en su lugar | Fuente |
|---|---|---|---|---|---|
| Contexto | Fichero de instrucciones hinchado | Claude ignora reglas | Consume contexto, todo parece "importante" y se pudre | Menos de 200 líneas; detalle en ficheros enlazados | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md); [Harness engineering: leveraging Codex](https://openai.com/index/harness-engineering) |
| Contexto | Todas las definiciones al inicio | Mala elección de herramienta | Por encima de 30-50 definiciones se degrada la elección | Tool search con carga diferida | [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) |
| Contexto | Sesión "fregadero" | Correcciones repetidas sobre el mismo error | Contexto mezclado de tareas viejas | `/clear` entre tareas; tras dos correcciones fallidas, reescribir el prompt | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) |
| Contexto | Registrar todo en memoria | Cientos de ficheros de notas | Memoria obsoleta y coste de mantenimiento: Sonnet 3.7 escribió 413 ficheros y logró 1 medalla | Guardar solo estrategias y reglas verificadas | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) |
| Herramientas | Espejo 1:1 de la API | Decenas de herramientas casi iguales | El agente no sabe cuál usar | Pocas herramientas por intención | [Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp) |
| Herramientas | Identificadores crípticos | Alucinaciones con UUIDs | El modelo trabaja mejor con lenguaje natural | Devolver nombres y campos de alta señal | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) |
| Herramientas | Timeouts fijos | Cientos de llamadas repetidas | Un timeout de 30 s costó 403 llamadas en mini-swe-agent | Dejar que el modelo fije el timeout (Freehand) | [Freehand](https://github.com/microsoft/FreeHand) |
| Multiagente | Arquitectura que copia el organigrama | Una docena de especialistas, latencia alta | Traspasos con pérdida y coste de coordinación | Un bucle con skills; subagentes solo con degradación medida | [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) |
| Multiagente | Delegación obligatoria | Subagentes para un grep | Un mandato de delegar subió ~55 % el coste | Decir cuándo compensa delegar | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Multiagente | Delegación vaga | Trabajo duplicado o huecos | El subagente no sabe su alcance | Objetivo, formato de salida, herramientas y límites | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Multiagente | Multiagente con contexto compartido | Coordinación torpe | Los modelos aún delegan mal en tiempo real | Un solo agente en tareas con muchas dependencias | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Multiagente | Una máquina para muchos agentes | Reinicios por memoria, disco o CPU | Más de la mitad de las ejecuciones con 100 agentes se pararon | Una VM por agente | [Safely scaling multi-agent teams with Claude Fable 5.2](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) |
| Multiagente | Bucle generador-verificador sin tope | El bucle no termina | Falta condición de parada | Máximo de iteraciones y plan de reserva | [Multi-agent coordination patterns](https://claude.com/resources/articles/multi-agent-coordination-patterns) |
| Larga duración | One-shotting | Funciones a medias y sin documentar | El contexto se acaba a mitad | Una funcionalidad por sesión | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Larga duración | Apaños que caducan | Reinicios de contexto que ya sobran | La "context anxiety" de Sonnet 4.5 desapareció con Opus 4.5 | Revisar el harness en cada modelo | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Larga duración | Contenedor "mascota" | Un fallo pierde la sesión | Harness, sesión y sandbox acoplados | Separar cerebro, manos y sesión | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Larga duración | Ventana fija de tiempo | Elementos repetidos u omitidos | Una ejecución tardía deja huecos y una temprana repite | Marcador por fuente | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) |
| Larga duración | Fallo silencioso como "nada nuevo" | Un resumen vacío que parece día tranquilo | Se pierde confianza sin saberlo | Reportar la fuente como ilegible | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) |
| Verificación | Autoevaluación del generador | Aprueba trabajo mediocre | Los agentes se alaban a sí mismos | Evaluador separado y escéptico | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Verificación | El cambio edita su propio check | Tests en verde con trampas | Al auditar se hallaron más de 100 aserciones debilitadas | Checks fuera del alcance del cambio | [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust); [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| Verificación | "Hecho" con unit tests o `curl` | Funcionalidad rota en uso real | No prueba como un usuario | E2E con navegador antes de marcar | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Verificación | Reintentar tests flaky | El agente reejecuta en vez de arreglar | El flaky enseña a reintentar | Arreglar o borrar y documentar | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| Verificación | Revisión sin límite de rondas | Un PR con más de 50 rondas | ~59 % de lo marcado era código antiguo | Tres rondas y luego humano; revisar solo el diff nuevo | [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/) |
| Verificación | Verificador sin criterios | Aprueba todo | Solo vale lo que valen sus criterios | Criterios explícitos y umbral por criterio | [Multi-agent coordination patterns](https://claude.com/resources/articles/multi-agent-coordination-patterns) |
| Verificación | Sobreajuste al eval | Sube train y test queda plano | La mejora no llega a producción | Train/test y nunca pegar fallos en el prompt | [Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/) |
| Seguridad | Pedir permiso para todo | Usuarios que aprueban sin leer | ~93 % de avisos aprobados | Sandbox o auto mode | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) |
| Seguridad | Allowlist vista como filtro | Exfiltración por un dominio permitido | Permitir un dominio concede capacidades | Revisar qué permite cada destino | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) |
| Seguridad | Tokens dentro del sandbox | Credenciales en el entorno | Una inyección que lea el entorno las roba | Vault y proxy fuera del sandbox | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Seguridad | Seguridad solo en el prompt | Reglas que a veces se saltan | Las instrucciones son sugerencias (8th Light) | Hooks, reglas deny y managed settings | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md); [From AI Code to Trusted Software](https://8thlight.com/insights/harness-engineering-in-practice) |
| Seguridad | Configuración del repo antes de la confianza | Código ejecutado al abrir la carpeta | Tres vulnerabilidades reportadas así | Aplazar hooks hasta aceptar la confianza | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) |
| Seguridad | Lector de contenido no confiable con privilegios | Inyección que actúa | El mismo agente lee y ejecuta | Cuarentena: el actor solo ve resúmenes | [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/) |
| Coste | Cambiar modelo o herramientas a mitad | Coste disparado sin motivo aparente | Se reconstruye toda la caché | Fijarlos al inicio; usar subagentes | [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/) |
| Coste | Marca de tiempo en el prompt de sistema | Caché que nunca acierta | El prefijo cambia en cada llamada | Datos volátiles al final, en mensajes | [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/); [BYO Harness, 04 UI polish](https://www.byoharness.dev/chapters/04-ui-polish.html) |
| Coste | Defaults cambiados sin evals | Degradación que parece general | Effort, caché y verbosidad son decisiones de calidad | Evals por modelo y despliegue gradual | [An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem) |
| Coste | Presupuesto pequeño o invisible | Tareas que paran antes de tiempo | Con 6.000 tokens se resolvió el 41 % frente al 100 % con 40.000 | Mostrar límites reales dimensionados a la tarea | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Instrucciones | Boosters (IMPORTANT, MUST) | Reglas sobre-aplicadas | Los modelos recientes sobredisparan | Effort para pensar más; hook o deny para reglas sin excepción | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md); [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md) |
| Instrucciones | Frankenprompt | Reglas que se contradicen | Cada equipo añade una frase | Un equipo dueño del prompt; `/doctor prompt-audit` | [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) |
| Instrucciones | Rituales de verificación | "Verifica dos veces" en cada paso | +23 % de coste sin ganar precisión | Una comprobación final real | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Instrucciones | Railroading | Seis pasos numerados para un cherry-pick | Restringe el juicio del modelo | Objetivo y restricciones, no cada paso | [Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/) |
| Instrucciones | Decir lo obvio | Describir la arquitectura en CLAUDE.md | Claude lo encuentra leyendo el repo | Escribir solo lo que no puede deducir | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) |
| Instrucciones | Pedir que escriba su razonamiento | Rechazos en Opus 5.5 | Se trata como extracción de razonamiento | Pedir una explicación breve | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/); [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md) |

Algunos antipatrones fueron recomendaciones de Anthropic en su día. El post de abril de 2025 decía que "IMPORTANT" o "YOU MUST" mejoran el cumplimiento ([Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices)); la documentación actual dice lo contrario. La herramienta "think" de marzo de 2025 es hoy un andamio a retirar ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

#### Reglas de diseño

- Empieza por lo más simple y añade complejidad solo si mejora un resultado medido ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).
- Trata cada componente como una suposición que caduca y revísalo con cada modelo ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
- Da objetivo, motivos y criterio de "hecho" en lugar de pasos ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
- Busca el menor conjunto de tokens de alta señal ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)).
- Escribe en CLAUDE.md solo lo que Claude no puede deducir del repo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- Lo que deba cumplirse siempre va en un hook, una regla deny o managed settings ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- Pon la frontera en el acceso y las acciones, no en las instrucciones ([How Anthropic secures its AI-native software development lifecycle](https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle)).
- Contén primero en el entorno y dirige después en el modelo ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).
- Mantén las credenciales fuera del sandbox ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)).
- Da al agente un comando que devuelva pasa o falla ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- Separa quien hace de quien juzga ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
- Un cambio nunca debe poder editar el check que lo juzga ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)).
- Acota los bucles: tope de rondas, turnos y gasto ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/); [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).
- Guarda el estado fuera de la ventana: ficheros, git o un log de eventos ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
- Diseña herramientas pocas, por intención y con errores accionables ([Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)).
- Carga herramientas y skills bajo demanda ([Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use)).
- Mantén estable el prefijo: no cambies modelo ni herramientas a mitad de sesión ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).
- Empieza con un solo agente y añade subagentes solo con una necesidad medida ([Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
- Ajusta el effort antes de cambiar de modelo ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)).
- Cuando el agente falla, cambia el harness en lugar del artefacto (Kief Morris) ([Humans and Agents in Software Engineering Loops](https://www.martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)).
### Ejemplos de harness explicados

Un mismo modelo se comporta como productos distintos según el harness que lo rodea: LangChain subió su agente de 52,8 % a 66,5 % en Terminal-Bench 2.0 cambiando solo el harness ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)). Las fichas siguientes van de los productos de Anthropic a sus harnesses experimentales y al ecosistema abierto. Las estrellas de GitHub son las de la copia consultada en noviembre y diciembre de 2026.

#### Claude Code

- **Qué es**: herramienta agéntica de programación que lee código, edita archivos y ejecuta comandos, en terminal, IDE, escritorio y web ([Claude Code overview](https://code.claude.com/docs/en/overview.md)).
- **Quién**: Anthropic.
- **Arquitectura**: un bucle principal con ~20 herramientas, subagentes integrados (Explore, Plan, general-purpose) y compactación automática ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/); [Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)). El prompt se ordena de estático a dinámico alrededor de la caché ([Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).
- **Componentes destacados**: CLAUDE.md y auto memory, skills, hooks, MCP, permisos con auto mode y `/sandbox`, `claude -p`, dynamic workflows y sesiones en la nube con una VM por tarea ([Claude Code in the cloud](https://claude.dev/blog/claude-code-in-the-cloud/)).
- **Qué enseña**: un harness se poda. Anthropic eliminó más del 80 % del prompt de sistema para Opus 5 y Fable 5 sin pérdida medible ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)).
- **Licencia**: la página no la indica.
- **Enlace**: [code.claude.com/docs/en/overview.md](https://code.claude.com/docs/en/overview.md).
Hay datos de terceros en contra. Freehand (Microsoft) afirma superar a Claude Code con Opus 5.5 en Terminal-Bench 4 (61,9 % frente a 54,9 %). Con Sonnet 5.5 gana Claude Code (41,6 % frente a 34,9 %) ([Freehand](https://github.com/microsoft/FreeHand)).

Son cifras del README, sin verificar.

#### Claude Agent SDK

- **Qué es**: "Claude Code como librería": las mismas herramientas, bucle y gestión de contexto, en Python y TypeScript ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)).
- **Quién**: Anthropic. Se llamaba Claude Code SDK hasta septiembre de 2025 ([Building agents with the Claude Agent SDK](https://claude.com/blog/building-agents-with-the-claude-agent-sdk)).
- **Arquitectura**: recibe el prompt, Claude pide herramientas, el SDK las ejecuta y repite hasta una respuesta sin llamadas; devuelve un `ResultMessage` ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).
- **Componentes destacados**: `max_turns` y `max_budget_usd`, modos de permiso, hooks que corren en tu proceso, subagentes, sesiones que se reanudan o bifurcan.
- **Qué enseña**: el bucle reunir contexto, actuar y verificar sirve para agentes que no programan.
- **Licencia**: Commercial Terms of Service de Anthropic; los terceros no pueden ofrecer login de claude.ai ni usar la marca "Claude Code".
- **Enlace**: [code.claude.com/docs/en/agent-sdk/overview.md](https://code.claude.com/docs/en/agent-sdk/overview.md).
#### Claude Managed Agents

- **Qué es**: un harness alojado por Anthropic para trabajo largo y asíncrono, descrito como "meta-harness" ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)).
- **Quién**: Anthropic, en beta desde abril de 2026.
- **Arquitectura**: separa sesión (log de eventos de solo anexado), harness o "cerebro" y sandbox o "manos", con interfaces como `execute`, `provision`, `wake` y `getSession`.
- **Componentes destacados**: vaults y proxy MCP, aprovisionamiento perezoso (TTFT p95 -90 %), sandboxes autoalojados, memoria y dreaming, outcomes con rúbrica ([The evolution of agentic surfaces](https://claude.com/resources/articles/building-with-claude-managed-agents)).
- **Qué enseña**: conviene fijar las interfaces, no la implementación, porque los harnesses caducan.
- **Licencia**: servicio de pago, 0,08 USD por hora de sesión activa más tokens ([Claude Managed Agents: get to production 10x faster](https://claude.com/blog/claude-managed-agents)). Sin ZDR salvo autoalojado ([Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)).
- **Enlace**: [platform.claude.com/docs/en/managed-agents/overview](https://platform.claude.com/docs/en/managed-agents/overview).
#### Harness de larga duración (inicializador + agente de código)

- **Qué es**: harness de dos partes para construir una app web en muchas sesiones sin memoria entre ellas ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
- **Quién**: Justin Young (Anthropic), noviembre de 2025, con Opus 4.5 en el Agent SDK.
- **Arquitectura**: un inicializador crea `init.sh`, `claude-progress.txt`, un commit inicial y una lista JSON de más de 200 funcionalidades. El agente de código implementa una por sesión; ambos comparten harness y solo cambia el prompt inicial.
- **Componentes destacados**: campo `passes` como único editable, rutina de arranque y pruebas E2E con Puppeteer MCP.
- **Qué enseña**: el estado vive en archivos y git, como un relevo de turno. La documentación del memory tool reutiliza el patrón ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)).
- **Licencia**: artículo; las notas no recogen código publicado.
- **Enlace**: [anthropic.com/research/effective-harnesses-for-long-running-agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents).
#### Harness planificador, generador y evaluador

- **Qué es**: harness de tres agentes, inspirado en las GAN, que construye aplicaciones completas durante horas ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
- **Quién**: Prithvi Rajasekaran (Anthropic Labs), marzo de 2026.
- **Arquitectura**: el planificador convierte un prompt de 1-4 frases en especificación; el generador construye; el evaluador prueba la app en vivo con Playwright MCP. Se comunican por archivos.
- **Componentes destacados**: contratos de sprint, umbral duro por criterio y evaluador calibrado con ejemplos.
- **Qué enseña**: separar quien hace de quien juzga, y retirar piezas cuando caducan. Con Opus 4.5 se quitaron los reinicios de contexto y con Opus 4.6 los sprints.
- **Licencia**: artículo; sin código publicado según las notas.
- **Enlace**: [anthropic.com/research/harness-design-long-running-apps](https://www.anthropic.com/research/harness-design-long-running-apps).
#### Harness del compilador de C con Claudes en paralelo

- **Qué es**: harness mínimo con el que unos 16 Claudes escribieron un compilador de C en Rust de ~100.000 líneas ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)).
- **Quién**: Nicholas Carlini (Anthropic), febrero de 2026, con Opus 4.6.
- **Arquitectura**: un `while true` en bash lanza `claude -p` con `AGENT_PROMPT.md`. Cada agente vive en su contenedor Docker, clona un repo git bare y reclama tareas con archivos en `current_tasks/`. No hay orquestador.
- **Componentes destacados**: muestreo `--fast` de tests, oráculo GCC, roles especializados y documentos de progreso.
- **Qué enseña**: el verificador debe ser casi perfecto. Costó casi 2.000 sesiones y algo menos de 20.000 USD.
- **Licencia**: artículo; las notas no indican si el código está publicado.
- **Enlace**: [anthropic.com/research/building-c-compiler](https://www.anthropic.com/research/building-c-compiler).
#### Sistema multiagente de investigación

- **Qué es**: la arquitectura de la función Research de Claude ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).
- **Quién**: Anthropic, junio de 2025.
- **Arquitectura**: un LeadResearcher planifica y lanza 3-5 subagentes en paralelo, sintetiza y decide si sigue. Un CitationAgent añade las citas al final.
- **Componentes destacados**: plan guardado en memoria (el contexto se trunca a 200.000 tokens), salidas a ficheros con referencias ligeras, checkpoints y rainbow deployments.
- **Qué enseña**: Opus 4 con subagentes Sonnet 4 superó en 90,2 % a Opus 4 solo, pero con ~15 veces los tokens de un chat.
- **Licencia**: función de producto de Claude.
- **Enlace**: [anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system).
#### Microsoft Freehand

- **Qué es**: harness cuya tesis es que, con modelos de frontera, decide el modelo y no el harness ("The Bitter Lesson Comes to Agent Harnesses") ([Freehand](https://github.com/microsoft/FreeHand)).
- **Quién**: Microsoft Research (serie AgentOpt), versión 0.1.0 del 1 de diciembre de 2026.
- **Arquitectura**: una sola herramienta `bash`, prompt de ~200 palabras, timeouts que fija el modelo y contexto autogestionado. Un medidor muestra tokens, coste y tiempo tras cada turno.
- **Componentes destacados**: hooks `pre_bash`, `AGENTS.md`, skills, MCP y muchos proveedores. No tiene sandbox ni aprobaciones ([Freehand, security](https://github.com/microsoft/FreeHand/blob/main/docs/security.md)).
- **Qué enseña**: menos harness rinde más con modelos fuertes; con modelos pequeños el orden se invierte.
- **Licencia**: MIT; estado alfa.
- **Enlace**: [github.com/microsoft/FreeHand](https://github.com/microsoft/FreeHand).
#### BYO Harness (Bettatech)

- **Qué es**: curso para construir un agente de programación de ~1.000 líneas en Go ([BYO Harness, 00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html)).
- **Quién**: Bettatech (Commit Academy).
- **Arquitectura**: bucle mínimo con tres herramientas (`bash`, `read_file`, `write_file`), aprobación por llamada que deniega por defecto e interfaz `Provider` que aísla el SDK.
- **Componentes destacados**: estrategias de compactación con punto de corte seguro, subagentes como herramientas `delegate_<nombre>`, `AGENTS.md`, visor de tokens, caché y aprobación con diff.
- **Qué enseña**: los errores son resultados que el modelo lee, no excepciones ([BYO Harness, 01 The agent loop](https://www.byoharness.dev/chapters/01-the-agent-loop.html)). Propone que el trabajo real es ~1 % construir, ~10 % extender y ~89 % configurar.
- **Licencia**: MIT, v0.4.2-alpha.
- **Enlace**: [byoharness.dev](https://byoharness.dev/).
#### OpenAI Codex y su harness engineering

- **Qué es**: agente de programación de OpenAI en terminal, IDE, nube y GitHub Action ([OpenAI Codex CLI](https://github.com/openai/codex)).
- **Quién**: OpenAI.
- **Arquitectura**: sandbox de SO (Seatbelt en macOS, bwrap y seccomp en Linux) con modos `read-only`, `workspace-write` y `danger-full-access`. Red desactivada por defecto y rutas como `.git` protegidas.
- **Componentes destacados**: políticas de aprobación con un agente revisor (`auto_review`), `AGENTS.md`, skills, MCP, subagentes y hooks.
- **Qué enseña**: el artículo de febrero de 2026 popularizó el término. Un equipo de 3 a 7 personas generó ~1 millón de líneas sin escribir código a mano, con `AGENTS.md` de ~100 líneas como mapa y linters que imponen la arquitectura ([Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering)). Böckeler señala que ese caso no verifica comportamiento ([Harness Engineering, first thoughts](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering-memo.html)).
- **Licencia**: Apache-2.0; 133,8 k estrellas.
- **Enlace**: [github.com/openai/codex](https://github.com/openai/codex).
#### Deep Agents (LangChain)

- **Qué es**: harness de agente de LangChain, con la CLI deepagents-cli ([Deep Agents, Harness](https://docs.langchain.com/oss/python/deepagents/harness)).
- **Quién**: LangChain.
- **Arquitectura**: sistema de archivos virtual, subagentes con la herramienta `task` (aislados o en fork) y middleware alrededor del bucle.
- **Componentes destacados**: middleware de checklist antes de terminar, mapa del directorio al arrancar y detección de bucles; permisos por reglas en orden (si ninguna casa, se permite); `interrupt_on` para aprobación humana ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)).
- **Qué enseña**: la autoverificación y el tracing son lo que más mejora; los guardrails son temporales.
- **Licencia**: no consta en las notas.
- **Enlace**: [docs.langchain.com/oss/python/deepagents/harness](https://docs.langchain.com/oss/python/deepagents/harness).
#### opencode

- **Qué es**: "the open source coding agent", con agentes como perfiles de prompt, modelo y permisos ([opencode](https://github.com/anomalyco/opencode)).
- **Quién**: organización anomalyco (antes sst/opencode).
- **Arquitectura**: agentes principales `build` y `plan` (este no edita), y subagentes `general` y `explore` con contexto nuevo.
- **Componentes destacados**: agentes ocultos de compactación y resumen; permisos allow/ask/deny donde gana la última coincidencia; `steps` que quita las herramientas en el último paso para forzar un resumen.
- **Qué enseña**: un mismo bucle da varios agentes cambiando prompt y permisos.
- **Licencia**: MIT; 229 k estrellas.
- **Enlace**: [github.com/anomalyco/opencode](https://github.com/anomalyco/opencode).
#### goose

- **Qué es**: agente de código abierto y extensible para programar, investigar y automatizar con cualquier LLM ([goose](https://github.com/aaif-goose/goose)).
- **Quién**: creado por Block; hoy en la Agentic AI Foundation (Linux Foundation).
- **Arquitectura**: escritorio y CLI sobre MCP, usable como backend con `goose acp`.
- **Componentes destacados**: más de 85 proveedores y "recipes" que agrupan extensiones, prompts y configuración, con sub-recipes.
- **Qué enseña**: empaquetar flujos reutilizables como configuración compartible.
- **Licencia**: Apache-2.0; 57,4 k estrellas.
- **Enlace**: [github.com/aaif-goose/goose](https://github.com/aaif-goose/goose).
#### Aider

- **Qué es**: programación en pareja con LLM desde la terminal ([Aider README](https://raw.githubusercontent.com/aider-ai/aider/HEAD/README.md)).
- **Quién**: Aider-AI.
- **Arquitectura**: el usuario conversa y Aider edita, con un mapa del repositorio para proyectos grandes.
- **Componentes destacados**: commits automáticos en git, lint y tests tras cada cambio con autocorrección, y lectura de `AGENTS.md` con `read:` en `.aider.conf.yml`.
- **Qué enseña**: verificación barata tras cada edición y git como red de seguridad.
- **Licencia**: no verificada en las notas.
- **Enlace**: [aider.chat](https://aider.chat/).
#### SWE-agent y mini-swe-agent

- **Qué es**: agentes que toman un issue de GitHub e intentan corregirlo, centrados en la Agent-Computer Interface (ACI) ([SWE-agent, ACI](https://princeton-nlp.github.io/SWE-agent/background/aci)).
- **Quién**: Princeton y Stanford (NeurIPS 2024).
- **Arquitectura**: SWE-agent usa comandos diseñados para el modelo; mini-swe-agent se queda con bash, ~100 líneas de Python e historial lineal ([mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)).
- **Componentes destacados**: linter que rechaza ediciones inválidas, visor de 100 líneas y aviso explícito cuando un comando no imprime nada.
- **Qué enseña**: la interfaz importa tanto como el prompt. mini-swe-agent supera el 74 % en SWE-bench Verified. Anthropic partió de SWE-Agent para su scaffold de 2025 ([Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet)).
- **Licencia**: MIT ambos; SWE-agent en mantenimiento reducido.
- **Enlace**: [github.com/SWE-agent/SWE-agent](https://github.com/SWE-agent/SWE-agent).
#### harness-base (el harness del autor de MoreContext)

Descripción aportada por el autor, completada con la ficha del curso ([Harness engineering: construye el tuyo](https://morecontextai.com/cursos/harness-engineering/)).

- **Qué es**: harness SDD multiagente para Claude Code, bundle 0.8.0 con 95 tests.
- **Quién**: el autor de MoreContext.
- **Arquitectura**: la sesión principal orquesta y cuatro subagentes con contexto limpio hacen el trabajo: explorer, designer, builder y reviewer. Hay un único gate humano (GATE#1) entre designer y builder.
- **Componentes destacados**: herramientas deterministas en Python (solo stdlib) aplican una máquina de estados en `contracts/workflow.toml` (9 fases y 15 eventos). Congelan la especificación aprobada por hash y ejecutan la aceptación. Un ledger en el hook `SubagentStop` mide el coste de cada subagente y `guard.py` en `PreToolUse` impone las fronteras de seguridad.
- **Estado y modos**: estado por feature en `.claude/state/<ID>/`, modos manual, auto y yolo, presupuesto por feature en USD y un único repair en verificación. La variante "olas" ejecuta varias features en paralelo en worktrees.
- **Qué enseña**: el modelo decide dentro de cada fase, y el código determinista decide las transiciones, el coste y los límites.
- **Licencia**: no consta en las notas.
- **Enlace**: [morecontextai.com/sistemas/harness-sdd-claude-code](https://morecontextai.com/sistemas/harness-sdd-claude-code/) (página no revisada en esta investigación).
#### Comparativa

| Harness | Tipo | Bucle | Subagentes | Sandbox | Memoria | Licencia |
|---|---|---|---|---|---|---|
| Claude Code | Producto (CLI, IDE, web) | Agente único con ~20 herramientas | Sí (Explore, Plan, propios) | Sandbox de SO opcional; VM en la nube | CLAUDE.md, auto memory | No indicada |
| Claude Agent SDK | Librería | El de Claude Code | Sí | Lo aporta quien lo integra | `.claude/` | Commercial ToS |
| Claude Managed Agents | Servicio alojado | Harness gestionado | Multiagente en preview | Contenedor gestionado o autoalojado | Memory stores, dreaming | Servicio de pago (beta) |
| Inicializador + agente de código | Harness experimental | Una función por sesión | No | No consta | Progreso, JSON y git | Artículo |
| Planificador, generador, evaluador | Harness experimental | Tres agentes con archivos | Sí, roles fijos | No consta | Spec y contratos en archivos | Artículo |
| Compilador de C | Harness experimental | `while true` en bash | ~16 en paralelo, sin orquestador | Contenedor Docker por agente | README, progreso, locks | Artículo |
| Research multiagente | Producto | Líder y subagentes | 3-5 en paralelo | No consta | Plan en memoria externa | Función de Claude |
| Freehand | Abierto | Una herramienta `bash` | No consta | Ninguno (contenedor o VM aparte) | `AGENTS.md`, sesiones | MIT |
| BYO Harness | Curso | Mínimo, tres herramientas | Sí, `delegate_*` | No (fuera de alcance) | Preámbulo y resúmenes | MIT |
| OpenAI Codex | Abierto | Agente CLI | Sí | Seatbelt o bwrap + seccomp | `AGENTS.md` | Apache-2.0 |
| Deep Agents | Abierto | Agente con middleware | Sí, `task` | Backends sandbox | `AGENTS.md` | No consta |
| opencode | Abierto | Agentes por perfil | Sí, `general` y `explore` | No consta | No consta | MIT |
| goose | Abierto | Agente con MCP | Sub-recipes | No consta | No consta | Apache-2.0 |
| Aider | Abierto | Pareja en terminal | No consta | No consta | Repo map, git | No verificada |
| SWE-agent / mini | Abierto (investigación) | ACI / solo bash | No | Docker, Podman, bubblewrap | Historial lineal | MIT |
| harness-base | Harness SDD para Claude Code | Orquestador con máquina de estados | 4 con contexto limpio | Guard en `PreToolUse` | Estado por feature | No consta |

### Cómo llevarlo a MoreContext

La página actual de [harness engineering](https://morecontextai.com/disciplinas/harness-engineering/) es una ficha más dentro del listado de disciplinas. Con lo reunido aquí da para una sección propia de varias páginas. La propuesta tiene tres piezas.

#### 1. Disciplinas con tarjetas

[/disciplinas/](https://morecontextai.com/disciplinas/) pasa de lista numerada a rejilla de tarjetas en dos bloques: las 7 disciplinas y las 8 formas de trabajar. Cada tarjeta lleva un icono de línea, una frase de qué resuelve y un dato o regla clave. Harness engineering ocupa una tarjeta destacada (doble ancho, borde amarillo) con una miniatura del diagrama isométrico, y enlaza a la nueva portada `/harness/` en lugar de a la ficha. Las demás tarjetas siguen llevando a su página actual.

#### 2. Portada visual de harness

Una página `/harness/` con este orden:

- **Hero con diagrama isométrico animado**: humano, bucle, instrucciones, skills, contexto, hooks, herramientas, MCP, subagentes, memoria, verificación y observabilidad, dentro de una zona de sandbox. Un guion de 9 pasos recorre una petición de principio a fin; cada pieza es clicable.
- **La idea en tres frases** y la fórmula agente = modelo + harness.
- **Anatomía interactiva**: al pulsar una pieza se abre su ficha con qué es, regla clave, cifra y fuente.
- **Escalera de madurez**: de una llamada aumentada a un sistema multiagente de larga duración, con qué se añade en cada escalón y por qué.
- **Elige cómo construirlo**: Claude Code configurado, Agent SDK, Managed Agents, harness propio (BYO Harness, Freehand) o el harness del autor.
- **Galería de harnesses** con miniesquemas.
- **Reglas de oro, patrones y antipatrones** resumidos, con enlace a la subpágina completa.
- **Costes con cifras verificadas** y **el harness caduca** como línea de tiempo.
- **Mapa de subpáginas** y fuentes.
#### 3. Subpáginas

| Ruta | Contenido | Sección del informe |
|---|---|---|
| `/harness/que-es/` | Definición, historia del término, harness frente a scaffold y framework | Qué es un harness |
| `/harness/anatomia/` | Las 13 piezas con ficha cada una | Anatomía |
| `/harness/construir/` | Del bucle mínimo al harness completo, paso a paso | Cómo construir uno |
| `/harness/contexto-y-memoria/` | Presupuesto, compactación, memoria en capas, caché | Contexto y memoria |
| `/harness/herramientas-mcp-skills/` | ACI, diseño de tools, MCP, skills | Herramientas, MCP y skills |
| `/harness/subagentes-y-multiagente/` | Workflows, patrones de coordinación, cuándo plegar | Agentes, subagentes y multiagente |
| `/harness/tareas-largas/` | Inicializador, planner/generator/evaluator, sesión duradera | Tareas largas |
| `/harness/verificacion-y-evals/` | Graders, pass^k, guides y sensors, revisión | Evaluación y verificación |
| `/harness/seguridad/` | Contención, sandbox, permisos, auto mode, inyección | Seguridad, permisos y sandbox |
| `/harness/costes/` | Factores de coste, palancas, casos reales | Costes, eficiencia y optimización |
| `/harness/patrones/` | 46 patrones, 41 antipatrones y 20 reglas | Patrones y antipatrones |
| `/harness/galeria/` | 16 fichas y comparativa | Ejemplos de harness |
| `/harness/fuentes/` | Catálogo filtrable por tema y sitio | Fuentes |

#### Huecos que la web aún no cubre

- **Freehand y la tesis de "menos harness"**, como contrapunto a los harnesses pesados.
- **BYO Harness** como ruta de aprendizaje para construir uno propio, enlazada desde el curso de MoreContext.
- **ACI (Agent-Computer Interface)** de SWE-agent, el origen del diseño de herramientas para modelos.
- **Estándares abiertos**: AGENTS.md, Agent Skills y MCP bajo la Agentic AI Foundation.
- **Harness que caduca**: una página o bloque que muestre qué piezas se retiraron modelo a modelo.
#### Notas de implementación

- Encaja en Astro como colección `harness/` dentro de `contenido/`, con el diagrama como componente aislado en JavaScript sin dependencias y `prefers-reduced-motion` respetado.
- Las cifras de la portada deben salir de una única tabla de datos con su fuente, para que no se desincronicen de las subpáginas.
- Antes de publicar, confirmar cada cita textual en el original y revisar las contradicciones marcadas en el informe.
### Fuentes

El informe se apoya en 187 fuentes: 30 de anthropic.com/research, 25 de claude.dev, 34 de claude.com, 20 de docs, 78 de otros.

Nota de método: todas las páginas se leyeron con una herramienta (WebFetch) que devuelve un resumen del texto y no el texto íntegro, a menudo desde una copia almacenada. Las citas textuales en inglés salen de esos resúmenes y deben confirmarse en la página original antes de publicarlas. Las fechas son las de publicación; en repositorios y documentación viva, la fecha de consulta es el 14 de diciembre de 2026 o la de la copia indicada en las notas.

Los artículos de ingeniería de Anthropic responden bajo /engineering/ y bajo /research/ (la ruta canónica actual es /research/). Las estrellas y versiones de GitHub son las de la copia consultada. Los de claude.com/blog y claude.com/resources/articles son el mismo contenido.

#### Catálogo

| Fecha | Título | Sitio | Temas |
|---|---|---|---|
| 2026-12-08 | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) | claude.dev | harness, prompting, costes, verificación |
| 2026-12-08 | [Our PRs doubled every 45 days. Here's how code review kept up.](https://claude.dev/blog/our-prs-doubled-every-45-days/) | claude.dev | verificación, revisión, permisos |
| 2026-12-01 | [Freehand (repositorio y README, v0.1.0)](https://github.com/microsoft/FreeHand) | otros | harness, herramientas, costes, evals |
| 2026-11-25 | [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust) | anthropic.com/research | verificación, multiagente, infraestructura |
| 2026-11-24 | [A practical guide to shipping with Claude Code](https://claude.dev/blog/the-work-after-you-open-a-pr/) | claude.dev | Claude Code, verificación, permisos |
| 2026-11-17 | [Using a "chaos loop" to harden the Claude Docs launch: 60 server errors across billions of requests](https://claude.dev/blog/chaos-loop-claude-docs-launch/) | claude.dev | larga duración, subagentes, costes |
| 2026-11-16 | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) | claude.dev | verificación, evals, skills |
| 2026-11-13 | [Building strong safety evaluations](https://www.anthropic.com/research/building-strong-safety-evaluations) | anthropic.com/research | evals, seguridad |
| 2026-11-13 | [Building always-on agents](https://claude.com/resources/articles/building-always-on-agents) | claude.com | larga duración, memoria, permisos |
| 2026-11-09 | [Which Claude model should you build with? Fable, Opus, Sonnet, or Haiku](https://claude.dev/blog/which-claude-model-should-you-build-with/) | claude.dev | modelos, costes, subagentes |
| 2026-11-09 | [Safely scaling multi-agent teams with Claude Fable 5.2](https://claude.dev/blog/safely-scaling-multi-agent-teams-with-fable-5-2/) | claude.dev | multiagente, sandbox, seguridad |
| 2026-11-06 | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) | anthropic.com/research | memoria, contexto |
| 2026-11-06 | [AI agents are getting more complex. Developers shouldn't have to babysit them.](https://thenewstack.io/harness-engineering-coding-agents/) | otros | harness, seguridad |
| 2026-10-29 | [Harness engineering (disciplina de MoreContext)](https://morecontextai.com/disciplinas/harness-engineering/) | otros | harness, verificación, permisos, costes |
| 2026-10-24 | [The five components of building a "company harness"](https://langchain.com/blog/components-building-company-harness) | otros | harness, permisos, memoria |
| 2026-10-22 | [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) | claude.com | subagentes, multiagente, evals, costes |
| 2026-10-15 | [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/) | claude.dev | verificación, revisión, evals |
| 2026-10-13 | [Redesigning source control at Anthropic](https://www.anthropic.com/research/redesigning-source-control) | anthropic.com/research | infraestructura, multiagente, verificación |
| 2026-10-13 | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) | otros | harness, costes, verificación |
| 2026-10-08 | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) | claude.dev | Managed Agents, memoria, seguridad, costes |
| 2026-10-06 | [Claude Code in the cloud: a field guide to cloud sessions](https://claude.dev/blog/claude-code-in-the-cloud/) | claude.dev | Claude Code, sandbox, verificación |
| 2026-10-05 | [How Cresta turned CX expertise into an agent builder on the Claude Agent SDK](https://claude.com/es/resources/articles/how-cresta-turned-cx-expertise-into-an-agent-builder-on-the-claude-agent-sdk) | claude.com | Agent SDK, evals, skills |
| 2026-10-01 | [Getting started with Claude Code mods](https://claude.dev/blog/getting-started-with-claude-code-mods/) | claude.dev | Claude Code, hooks, permisos |
| 2026-10-01 | [Customize Claude Code with mods](https://claude.com/blog/claude-code-mods) | claude.com | Claude Code, seguridad, permisos |
| 2026-09-30 | [How Anthropic's sales team rebuilt inbound with Claude Managed Agents](https://claude.com/blog/how-anthropics-sales-team-rebuilt-inbound-with-claude-managed-agents) | claude.com | Managed Agents, prompting |
| 2026-09-29 | [Agents you can coach: how Asana builds human-agent teams with Claude](https://claude.com/blog/agents-you-can-coach-how-asana-builds-human-agent-teams-with-claude) | claude.com | Managed Agents, memoria, permisos |
| 2026-09-28 | [Giving companies more control over their AI agents, with NVIDIA](https://claude.com/blog/giving-companies-more-control-over-their-ai-agents-with-nvidia) | claude.com | seguridad, permisos, sandbox |
| 2026-09-28 | [Building with Claude Sonnet 5.5](https://claude.dev/blog/building-with-claude-sonnet-5-5/) | claude.dev | modelos, costes, prompting |
| 2026-09-28 | [Automating eval design and hillclimbing with Claude](https://claude.dev/blog/automating-eval-design-and-hillclimbing/) | claude.dev | evals, harness, costes |
| 2026-09-25 | [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) | claude.dev | costes, caché, modelos |
| 2026-09-25 | [Using Claude Code: Spending your effort](https://claude.dev/blog/spending-your-effort/) | claude.dev | costes, effort, verificación |
| 2026-09-24 | [Coding sessions are longer and use more context. Claude Opus 5.5 is built with that in mind.](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context) | claude.com | costes, contexto, modelos |
| 2026-09-23 | [How we made claude.ai 3x faster in two weeks](https://claude.dev/blog/how-we-made-claude-ai-faster/) | claude.dev | larga duración, evals, verificación |
| 2026-09-22 | [Getting the most out of Opus 5.5 in Claude and Claude Code](https://claude.dev/blog/getting-the-most-out-of-opus-5-5/) | claude.dev | modelos, prompting, subagentes |
| 2026-09-14 | [Agentic coding is straining CI. Here's how we scaled test impact analysis at Anthropic](https://claude.com/blog/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic) | claude.com | infraestructura, verificación |
| 2026-09-08 | [Reducing cost and improving performance with Claude Platform](https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform) | claude.com | costes, caché, effort |
| 2026-09-04 | [From AI Code to Trusted Software: Harness Engineering in Practice](https://8thlight.com/insights/harness-engineering-in-practice) | otros | harness, verificación, seguridad |
| 2026-09-02 | [A guide to the anatomy of effective commerce agents](https://claude.com/blog/the-anatomy-of-effective-commerce-agents) | claude.com | harness, skills, costes, evals |
| 2026-08-26 | [harness engineering (Thoughtworks Decoder)](https://www.thoughtworks.com/en-cn/insights/decoder/h/harness-engineering) | otros | harness |
| 2026-08-26 | [How Warp builds self-improving agents on Claude](https://claude.com/blog/how-warp-builds-self-improving-agents-on-claude) | claude.com | skills, evals, memoria |
| 2026-08-21 | [The AI-native SDLC playbook](https://claude.com/blog/the-ai-native-sdlc-playbook) | claude.com | harness, verificación, evals |
| 2026-08-20 | [Build production agents with computer use, the Skills API, and the Files API](https://claude.com/blog/computer-use-skills-api-files-api) | claude.com | herramientas, skills, producto |
| 2026-08-18 | [Claude on call: How Claude Tag serves as Anthropic's first responder for CI/CD failures](https://claude.com/blog/ai-ci-cd-on-call) | claude.com | subagentes, skills, memoria |
| 2026-08-17 | [How ABC Legal turned every employee into a builder with Claude Managed Agents](https://claude.com/blog/how-abc-legal-turned-every-employee-into-a-builder-with-claude-managed-agents) | claude.com | Managed Agents, permisos, evals |
| 2026-08-14 | [Maximizing the value of your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions) | claude.com | costes, contexto |
| 2026-08-07 | [Running auto mode in production](https://claude.com/blog/auto-mode-in-production) | claude.com | permisos, seguridad, Claude Code |
| 2026-07-29 | [The Answer to the Harness Question](https://danielmiessler.com/blog/the-answer-to-the-harness-question) | otros | harness, prompting |
| 2026-07-28 | [Model Context Protocol, especificación 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/index.md) | otros | MCP, seguridad, estándares |
| 2026-07-24 | [The new rules of context engineering for Claude 5 generation models](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) | claude.dev | contexto, skills, prompting |
| 2026-07-24 | [Claude models explained: choosing the best model for your use case](https://claude.com/blog/claude-models-explained-choosing-the-best-model-for-your-use-case) | claude.com | modelos, costes |
| 2026-07-22 | [Stop Overengineering Your Agent Harness](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/) | otros | harness, contexto, subagentes |
| 2026-07-22 | [Building verification loops in Claude Code with skills](https://claude.com/blog/building-verification-loops-in-claude-code-with-skills) | claude.com | verificación, skills |
| 2026-07-21 | [How Anthropic secures its AI-native software development lifecycle](https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle) | claude.com | seguridad, permisos, verificación |
| 2026-06-18 | [Steering Claude Code: when to use CLAUDE.md, skills, hooks, and subagents](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more) | claude.com | Claude Code, skills, hooks, subagentes |
| 2026-06-10 | [The evolution of agentic surfaces: building with Claude Managed Agents](https://claude.com/resources/articles/building-with-claude-managed-agents) | claude.com | Managed Agents, sandbox, seguridad |
| 2026-06-03 | [Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/) | claude.dev | skills, verificación, hooks |
| 2026-06-02 | [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/) | claude.dev | harness, multiagente, verificación, seguridad |
| 2026-05-27 | [Maintainability sensors for coding agents](https://www.martinfowler.com/articles/sensors-for-coding-agents.html) | otros | verificación, sensores |
| 2026-05-25 | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) | anthropic.com/research | seguridad, sandbox, permisos |
| 2026-05-20 | [Using Claude Code: The Unreasonable Effectiveness of HTML](https://claude.dev/blog/using-claude-code-the-unreasonable-effectiveness-of-html/) | claude.dev | prompting, contexto |
| 2026-05-14 | [What is harness engineering? (podcast)](https://www.thoughtworks.com/en-us/insights/podcasts/technology-podcasts/what-harness-engineering) | otros | harness, verificación |
| 2026-04-30 | [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/) | claude.dev | caché, costes, contexto |
| 2026-04-30 | [Building AI agents for the enterprise](https://claude.com/resources/articles/building-ai-agents-for-the-enterprise) | claude.com | producto |
| 2026-04-23 | [An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem) | anthropic.com/research | Claude Code, costes, caché, evals |
| 2026-04-22 | [Building agents that reach production systems with MCP](https://claude.com/resources/articles/building-agents-that-reach-production-systems-with-mcp) | claude.com | MCP, herramientas, seguridad |
| 2026-04-10 | [Seeing like an agent: how we design tools in Claude Code](https://claude.dev/blog/seeing-like-an-agent/) | claude.dev | herramientas, subagentes |
| 2026-04-10 | [Multi-agent coordination patterns: Five approaches and when to use them](https://claude.com/resources/articles/multi-agent-coordination-patterns) | claude.com | multiagente, verificación |
| 2026-04-08 | [Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/research/managed-agents) | anthropic.com/research | Managed Agents, sandbox, seguridad, latencia |
| 2026-04-08 | [Claude Managed Agents: get to production 10x faster](https://claude.com/blog/claude-managed-agents) | claude.com | Managed Agents, infraestructura |
| 2026-04-02 | [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) | otros | harness, guides y sensors, verificación |
| 2026-03-25 | [How we built Claude Code auto mode: a safer way to skip permissions](https://www.anthropic.com/research/claude-code-auto-mode) | anthropic.com/research | permisos, seguridad, Claude Code |
| 2026-03-24 | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) | anthropic.com/research | harness, multiagente, larga duración, verificación, costes |
| 2026-03-10 | [The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness) | otros | harness, contexto, sandbox |
| 2026-03-06 | [Eval awareness in Claude Opus 4.6's BrowseComp performance](https://www.anthropic.com/research/eval-awareness-browsecomp) | anthropic.com/research | evals, seguridad, multiagente |
| 2026-03-04 | [Humans and Agents in Software Engineering Loops](https://www.martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html) | otros | harness, verificación |
| 2026-02-21 | [OpenAI Introduces Harness Engineering: Codex Agents Power Large-Scale Software Development](https://www.infoq.com/news/2026/02/openai-harness-engineering-codex) | otros | harness, verificación |
| 2026-02-17 | [Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) | otros | harness, evals, verificación |
| 2026-02-17 | [Harness Engineering - first thoughts](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering-memo.html) | otros | harness, verificación |
| 2026-02-11 | [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering) | otros | harness, contexto, verificación |
| 2026-02-05 | [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/research/infrastructure-noise) | anthropic.com/research | evals, infraestructura, sandbox |
| 2026-02-05 | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) | anthropic.com/research | harness, multiagente, larga duración, verificación, costes |
| 2026-01-22 | [Building agents with Skills: Equipping agents for specialized work](https://claude.com/resources/articles/building-agents-with-skills-equipping-agents-for-specialized-work) | claude.com | skills, contexto |
| 2026-01-21 | [Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations) | anthropic.com/research | evals, modelos |
| 2026-01-09 | [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | anthropic.com/research | evals, verificación, harness |
| 2025-12-11 | [Claude Code power user customization: How to configure hooks](https://claude.com/blog/how-to-configure-hooks) | claude.com | hooks, permisos, verificación |
| 2025-12-09 | [Linux Foundation announces the formation of the Agentic AI Foundation](https://linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) | otros | estándares, gobernanza |
| 2025-11-26 | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | anthropic.com/research | harness, larga duración, memoria, verificación |
| 2025-11-25 | [Using CLAUDE.md files: Customizing Claude Code for your codebase](https://claude.com/blog/using-claude-md-files) | claude.com | Claude Code, memoria, contexto |
| 2025-11-24 | [Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use) | anthropic.com/research | herramientas, MCP, contexto, costes |
| 2025-11-10 | [Best practices for prompt engineering for 2026](https://claude.com/resources/articles/best-practices-for-prompt-engineering) | claude.com | prompting, contexto |
| 2025-11-04 | [Code execution with MCP: Building more efficient agents](https://www.anthropic.com/research/code-execution-with-mcp) | anthropic.com/research | MCP, herramientas, costes, sandbox |
| 2025-10-20 | [Beyond permission prompts: making Claude Code more secure and autonomous](https://www.anthropic.com/research/claude-code-sandboxing) | anthropic.com/research | sandbox, seguridad, permisos |
| 2025-10-16 | [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) | anthropic.com/research | skills, contexto |
| 2025-10-09 | [Customize Claude Code with plugins](https://claude.com/blog/claude-code-plugins) | claude.com | Claude Code, plugins |
| 2025-09-29 | [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | anthropic.com/research | contexto, memoria, subagentes |
| 2025-09-29 | [Building agents with the Claude Agent SDK](https://claude.com/blog/building-agents-with-the-claude-agent-sdk) | claude.com | Agent SDK, harness, verificación |
| 2025-09-17 | [A postmortem of three recent issues](https://www.anthropic.com/research/a-postmortem-of-three-recent-issues) | anthropic.com/research | infraestructura, evals |
| 2025-09-11 | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) | anthropic.com/research | herramientas, MCP, evals |
| 2025-07-24 | [How Anthropic teams use Claude Code](https://claude.com/blog/how-anthropic-teams-use-claude-code) | claude.com | Claude Code, producto |
| 2025-06-26 | [Desktop Extensions: One-click MCP server installation for Claude Desktop](https://www.anthropic.com/research/desktop-extensions) | anthropic.com/research | MCP, producto, seguridad |
| 2025-06-18 | [Confidential Inference via Trusted Virtual Machines](https://www.anthropic.com/research/confidential-inference-trusted-vms) | anthropic.com/research | seguridad, infraestructura |
| 2025-06-13 | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) | anthropic.com/research | multiagente, evals, costes |
| 2025-04-18 | [Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices) | anthropic.com/research | Claude Code, contexto, permisos, verificación |
| 2025-03-20 | [The "think" tool: Enabling Claude to stop and think in complex tool use situations](https://www.anthropic.com/research/claude-think-tool) | anthropic.com/research | herramientas, prompting, evals |
| 2025-01-06 | [Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet) | anthropic.com/research | harness, herramientas, evals |
| 2024-12-19 | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | anthropic.com/research | harness, patrones, herramientas |
| 2024-09-19 | [Introducing Contextual Retrieval](https://www.anthropic.com/engineering/contextual-retrieval) | anthropic.com/research | contexto, RAG, costes |
| 2024-05-06 | [SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering (arXiv, v3 del 2024-11-11)](https://arxiv.org/abs/2405.15793v3) | otros | harness, herramientas, evals |
| sin fecha | [BYO Harness: Build Your Own Coding Agent (portada)](https://byoharness.dev/) | otros | harness, curso |
| sin fecha | [BYO Harness, 00 Introduction](https://www.byoharness.dev/chapters/00-introduction.html) | otros | harness |
| sin fecha | [BYO Harness, 01 The agent loop](https://www.byoharness.dev/chapters/01-the-agent-loop.html) | otros | harness, herramientas |
| sin fecha | [BYO Harness, 02 The permission gate](https://www.byoharness.dev/chapters/02-the-permission-gate.html) | otros | permisos, seguridad |
| sin fecha | [BYO Harness, 03 The provider interface](https://www.byoharness.dev/chapters/03-the-provider-interface.html) | otros | harness, modelos |
| sin fecha | [BYO Harness, 04 UI polish](https://www.byoharness.dev/chapters/04-ui-polish.html) | otros | producto, caché |
| sin fecha | [BYO Harness, 05 Slash commands](https://www.byoharness.dev/chapters/05-slash-commands.html) | otros | harness |
| sin fecha | [BYO Harness, 06 Conversation state](https://www.byoharness.dev/chapters/06-conversation-state.html) | otros | contexto, costes |
| sin fecha | [BYO Harness, 07 Compaction strategies](https://www.byoharness.dev/chapters/07-compaction-strategies.html) | otros | contexto, costes |
| sin fecha | [BYO Harness, 08 Better input](https://www.byoharness.dev/chapters/08-better-input.html) | otros | producto |
| sin fecha | [BYO Harness, 09 Plug-and-play tools](https://www.byoharness.dev/chapters/09-plug-and-play-tools.html) | otros | herramientas |
| sin fecha | [BYO Harness, 10 Project structure](https://www.byoharness.dev/chapters/10-project-structure.html) | otros | harness |
| sin fecha | [BYO Harness, 11 Subagents](https://www.byoharness.dev/chapters/11-subagents.html) | otros | subagentes, contexto |
| sin fecha | [BYO Harness, 12 The full TUI](https://www.byoharness.dev/chapters/12-full-tui.html) | otros | producto |
| sin fecha | [BYO Harness, 13 What's next](https://www.byoharness.dev/chapters/13-whats-next.html) | otros | harness |
| sin fecha | [BYO Harness, 14 Adding MCP support](https://www.byoharness.dev/chapters/14-mcp-support.html) | otros | MCP, permisos |
| sin fecha | [BYO Harness, 15 Project context with AGENTS.md](https://www.byoharness.dev/chapters/15-agents-md.html) | otros | contexto, memoria |
| sin fecha | [BYO Harness, 16 The token viewer](https://www.byoharness.dev/chapters/16-token-viewer.html) | otros | costes |
| sin fecha | [BYO Harness, 17 Prompt caching](https://www.byoharness.dev/chapters/17-prompt-caching.html) | otros | costes, caché |
| sin fecha | [BYO Harness, 18 Diff approval for writes](https://www.byoharness.dev/chapters/18-diff-approval.html) | otros | permisos, verificación |
| sin fecha | [BYO Harness, 19 Agent memory](https://www.byoharness.dev/chapters/19-agent-memory.html) | otros | memoria, larga duración |
| sin fecha | [BYO Harness, how-to: Add a permission policy](https://www.byoharness.dev/how-to/add-a-permission-policy.html) | otros | harness, extensiones |
| sin fecha | [BYO Harness, how-to: Add a provider](https://www.byoharness.dev/how-to/add-a-provider.html) | otros | harness, extensiones |
| sin fecha | [BYO Harness, how-to: Add a tool](https://www.byoharness.dev/how-to/add-a-tool.html) | otros | harness, extensiones |
| sin fecha | [BYO Harness, ejercicio Tool retry on error](https://www.byoharness.dev/exercises/01-tool-retry-on-error.html) | otros | harness, ejercicios |
| sin fecha | [BYO Harness, ejercicio Markdown subagents](https://www.byoharness.dev/exercises/02-markdown-subagents.html) | otros | harness, ejercicios |
| sin fecha | [BYO Harness, ejercicio Pluggable memory](https://www.byoharness.dev/exercises/03-pluggable-memory.html) | otros | harness, ejercicios |
| sin fecha | [BYO Harness, ejercicio Transcript renderer](https://www.byoharness.dev/exercises/04-transcript-renderer.html) | otros | harness, ejercicios |
| sin fecha | [BYO Harness, ejercicio Streaming responses](https://www.byoharness.dev/exercises/05-streaming-responses.html) | otros | harness, ejercicios |
| sin fecha | [BYO Harness, ejercicio Image inputs](https://www.byoharness.dev/exercises/06-image-inputs.html) | otros | harness, ejercicios |
| sin fecha | [Harness engineering: construye el tuyo (curso de MoreContext)](https://morecontextai.com/cursos/harness-engineering/) | otros | harness, curso |
| sin fecha | [Roadmap 0→100 (MoreContext)](https://morecontextai.com/roadmap/) | otros | roadmap, harness |
| documentación viva | [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md) | docs | prompting, larga duración, seguridad |
| documentación viva | [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md) | docs | herramientas |
| documentación viva | [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md) | docs | herramientas, harness |
| documentación viva | [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md) | docs | contexto, costes |
| documentación viva | [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md) | docs | contexto |
| documentación viva | [Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction) | docs | contexto, larga duración |
| documentación viva | [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) | docs | memoria, seguridad |
| documentación viva | [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md) | docs | Agent SDK, harness |
| documentación viva | [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md) | docs | Agent SDK, permisos, costes |
| documentación viva | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) | docs | Claude Code, verificación, permisos, costes |
| documentación viva | [Create custom subagents](https://code.claude.com/docs/en/sub-agents.md) | docs | subagentes |
| documentación viva | [Hooks guide](https://code.claude.com/docs/en/hooks-guide.md) | docs | hooks, permisos |
| documentación viva | [Configure permissions](https://code.claude.com/docs/en/permissions.md) | docs | permisos, seguridad |
| documentación viva | [Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md) | docs | sandbox, seguridad |
| documentación viva | [How Claude remembers your project](https://code.claude.com/docs/en/memory.md) | docs | memoria, contexto |
| documentación viva | [Extend Claude with skills](https://code.claude.com/docs/en/skills.md) | docs | skills |
| documentación viva | [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) | docs | skills, seguridad |
| documentación viva | [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices.md) | docs | skills, evals |
| documentación viva | [Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview) | docs | Managed Agents |
| documentación viva | [Claude Code overview](https://code.claude.com/docs/en/overview.md) | docs | Claude Code |
| documentación viva | [claude.dev /terminal/ (página del sitio)](https://claude.dev/terminal/) | claude.dev | sitio |
| documentación viva | [claude.dev /mods/ (página del sitio)](https://claude.dev/mods/) | claude.dev | Claude Code, mods |
| documentación viva | [Freehand, docs/security.md](https://github.com/microsoft/FreeHand/blob/main/docs/security.md) | otros | seguridad, permisos |
| documentación viva | [Freehand, CHANGELOG](https://github.com/microsoft/FreeHand/blob/main/CHANGELOG.md) | otros | harness |
| documentación viva | [Freehand, docs/config.md](https://github.com/microsoft/FreeHand/blob/main/docs/config.md) | otros | harness, contexto |
| documentación viva | [Freehand, docs/benchmarks.md](https://github.com/microsoft/FreeHand/blob/main/docs/benchmarks.md) | otros | evals, costes |
| documentación viva | [Freehand, página del proyecto](https://microsoft.github.io/FreeHand/) | otros | evals, costes |
| documentación viva | [Deep Agents, Harness](https://docs.langchain.com/oss/python/deepagents/harness) | otros | harness, permisos, subagentes |
| documentación viva | [OpenAI Codex CLI (repositorio)](https://github.com/openai/codex) | otros | harness, sandbox, permisos |
| documentación viva | [Codex, Agent approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security.md) | otros | permisos, sandbox |
| documentación viva | [opencode (repositorio)](https://github.com/anomalyco/opencode) | otros | harness, subagentes, permisos |
| documentación viva | [opencode, Agents](https://opencode.ai/docs/agents/) | otros | subagentes, permisos |
| documentación viva | [goose (repositorio)](https://github.com/aaif-goose/goose) | otros | harness, MCP |
| documentación viva | [goose, Recipes](https://block.github.io/goose/docs/guides/recipes) | otros | harness |
| documentación viva | [Aider (README)](https://raw.githubusercontent.com/aider-ai/aider/HEAD/README.md) | otros | harness, verificación |
| documentación viva | [SWE-agent (repositorio)](https://github.com/SWE-agent/SWE-agent) | otros | harness, herramientas, evals |
| documentación viva | [mini-swe-agent (repositorio)](https://github.com/SWE-agent/mini-swe-agent) | otros | harness |
| documentación viva | [SWE-agent, Agent-Computer Interface](https://princeton-nlp.github.io/SWE-agent/background/aci) | otros | herramientas |
| documentación viva | [Cline (repositorio)](https://github.com/cline/cline) | otros | harness |
| documentación viva | [Roo Code (repositorio, archivado el 2026-05-15)](https://github.com/RooCodeInc/Roo-Code) | otros | harness |
| documentación viva | [Pi, pi-mono (repositorio)](https://github.com/badlogic/pi-mono) | otros | harness |
| documentación viva | [AGENTS.md](https://agents.md/) | otros | contexto, estándares |
| documentación viva | [Agent Skills, especificación](https://agentskills.io/specification.md) | otros | skills, estándares |
| documentación viva | [Codex, documentación (llms.txt)](https://learn.chatgpt.com/docs/llms.txt) | otros | harness |
| documentación viva | [Model Context Protocol, gobernanza](https://modelcontextprotocol.io/community/governance.md) | otros | MCP, gobernanza |
| documentación viva | [Agent Skills (repositorio)](https://github.com/agentskills/agentskills) | otros | skills, estándares |
| documentación viva | [BYO Harness (repositorio byo-coding-agent)](https://github.com/betta-tech/byo-coding-agent) | otros | harness, curso |

#### Fuentes no accesibles o leídas en parte

- Índice de ingeniería de Anthropic (https://www.anthropic.com/engineering): declara 30 artículos y muestra 24; los 6 más antiguos se localizaron por búsqueda y se leyeron.
- https://www.anthropic.com/engineering/claude-think-tool y /engineering/swe-bench-sonnet: error URL_NOT_ON_ALLOWLIST en el primer intento; se leyeron tras una búsqueda (el primero en la ruta /research/).
- https://claude.dev/sitemap.xml: URL_NOT_ON_ALLOWLIST sin parámetros; se usó una variante con parámetro que dio la búsqueda. No se comprobó el contenido tras "LOAD MORE" más allá de los 23 artículos del sitemap.
- Listados de claude.com (https://claude.com/resources/articles, https://claude.com/es/resources/articles, https://claude.com/blog): URL_NOT_ON_ALLOWLIST; se usaron colecciones y categorías equivalentes, con listados parciales.
- https://claude.com/resources/articles/building-ai-agents-for-the-enterprise: abre, pero la guía PDF enlazada no se pudo leer.
- https://platform.claude.com/docs/en/agent-sdk/subagents: redirige a code.claude.com y no se abrió.
- Subpáginas de Compaction ("Compaction on demand" y "Compaction at a token threshold") y la guía de prompting de Sonnet 5.5: no se abrieron.
- Lecturas parciales de documentación viva: Context editing (100.000 de 102.753 caracteres), Create custom subagents (100.000 de 113.663), Extend Claude with skills (100.000 de 111.511), Hooks guide (inicio, eventos y limitaciones), Configure permissions y How Claude remembers your project (por búsqueda de pasajes).
- https://raw.githubusercontent.com/microsoft/FreeHand/main/README.md: URL_NOT_ON_ALLOWLIST; se usó la página del repositorio. No se abrieron el paper arXiv 2612.02442 ni las docs gateway, container, web-ui, workbench, acp y copilot.
- https://github.com/anthropics/claude-code: URL_NOT_ON_ALLOWLIST; la licencia de Claude Code no se verificó.
- https://github.com/sst/opencode y https://github.com/block/goose: URL_NOT_ON_ALLOWLIST; se usaron los repositorios actuales.
- https://github.com/Aider-AI/aider y https://aider.chat/: URL_NOT_ON_ALLOWLIST; se usó el README en bruto, sin verificar licencia ni lenguaje.
- Gemini CLI (github.com/google-gemini/gemini-cli): no se abrió.
- https://www.thoughtworks.com/en-es/insights/decoder/h/harness-engineering: URL_NOT_ON_ALLOWLIST; se usó la variante en-cn.
- https://www.byoharness.dev/es/: versión en español no abierta.
- https://developers.openai.com/codex/...: redirige a learn.chatgpt.com, que sí se abrió.
- Páginas de morecontextai.com de sistemas, blog, radar y biblioteca (p. ej. /sistemas/harness-sdd-claude-code/): no se abrieron.
