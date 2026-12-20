---
titulo: Galería de harnesses
descripcion: Dieciséis harnesses reales, de Claude Code y Managed Agents a Codex, opencode, Freehand o mini-swe-agent. Qué hace cada uno, qué enseña y su fuente.
estado: revision
creado: 2026-12-19
revisado: 2026-12-19
orden: 15
glifo: rejilla
tags: [harness, agentes-de-codigo, ejemplos, comparativa]
relacionados: ["[[herramientas/index]]", "[[sistemas/harness-sdd-claude-code]]", "[[harness/construir]]", "[[sistemas/index]]"]
consultas:
  - "ejemplos reales de harness de agentes"
  - "harnesses de código abierto para agentes de programación"
  - "en qué se diferencian Claude Code, Codex y opencode por dentro"
---

El mismo modelo se comporta como productos distintos según el harness que lo rodea. LangChain subió su agente de 52,8 % a 66,5 % en Terminal-Bench 2.0 cambiando solo el harness ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)). Esta galería reúne dieciséis harnesses: los productos de Anthropic, los experimentos que ha publicado, el ecosistema abierto y el del autor de MoreContext. De cada uno, qué hace, qué enseña y dónde leer más.

Las cifras son las de cada fuente. Cuando salen del README de un proyecto y nadie las ha verificado de forma independiente, se dice.

## Productos de Anthropic

### Claude Code

Herramienta de programación agéntica: lee código, edita archivos y ejecuta comandos, en la terminal, el IDE, el escritorio y la web ([Claude Code overview](https://code.claude.com/docs/en/overview.md)). Es un bucle con unas 20 herramientas ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)), subagentes integrados como Explore y Plan ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)), skills, hooks, MCP, compactación automática y auto mode. El prompt se ordena de estático a dinámico alrededor de la caché ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).

**Qué enseña:** un harness se poda. Para la generación Claude 5 se quitó más del 80 % de su prompt de sistema sin pérdida medible en sus evaluaciones de código ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)).

Más en [[herramientas/claude-code|su ficha]] y [[docs/claude-code/index|la documentación de Claude Code en MoreContext]].

### Claude Agent SDK

Claude Code como librería, en Python y TypeScript: las mismas herramientas, el mismo bucle y la misma gestión de contexto ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Claude pide herramientas, el SDK las ejecuta y repite hasta una respuesta sin llamadas. Los límites se fijan con `max_turns` y `max_budget_usd` ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

**Qué enseña:** el ciclo de reunir contexto, actuar y verificar sirve también para agentes que no programan.

Más en [[herramientas/claude-agent-sdk|su ficha]] y [[docs/frameworks/03-claude-agent-sdk|su referencia]].

### Claude Managed Agents

Un meta-harness alojado para trabajo largo y asíncrono. Separa la **sesión** (un registro de eventos al que solo se añade), el **harness** o «cerebro» y el **sandbox** o «manos», con interfaces estables. Si el harness cae, otro retoma desde el último evento. Las credenciales de MCP pasan por un proxy con una vault: «the harness is never made aware of any credentials» ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)).

**Qué enseña:** fija las interfaces, no la implementación. Las suposiciones del harness caducan a medida que mejoran los modelos.

Más en [[docs/agentes/04-managed-agents]].

### Sistema de investigación multiagente

La función de investigación de Claude. Un agente líder planifica, lanza de 3 a 5 subagentes que buscan en paralelo y sintetiza; un agente de citas cierra el informe ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).

**Qué enseña:** mejoró un 90,2 % frente a Opus 4 solo en su eval interna, pero con unas 15 veces los tokens de un chat. Compensa en tareas de alto valor que se pueden repartir.

Más en [[sistemas/investigacion-multiagente]] y [[biblioteca/multi-agent-research-system]].

## Experimentos publicados por Anthropic

### Inicializador y agente de código

Noviembre de 2025. Dos agentes con el mismo prompt de sistema y las mismas herramientas; solo cambia el primer mensaje ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). El inicializador prepara `init.sh`, un fichero de progreso, un commit inicial y una lista de funcionalidades en JSON. El agente de código hace una por sesión y solo puede cambiar el campo `passes`.

**Qué enseña:** el estado vive en archivos y en git, como un relevo de turno.

Más en [[sistemas/agente-de-larga-duracion]], [[patrones/10-inicializador-y-agente-de-trabajo]] y [[biblioteca/effective-harnesses]].

### Planificador, generador y evaluador

Marzo de 2026. Tres agentes que se comunican por archivos. El planificador convierte un prompt corto en una especificación, el generador construye una funcionalidad cada vez y el evaluador prueba la app en vivo con Playwright ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Sin el harness, un agente solo tardó 20 minutos y costó 9 USD, con la función central rota; con el harness completo, 6 horas y 200 USD; con la versión simplificada, 3 h 50 min y 124,70 USD.

**Qué enseña:** con Opus 4.6 sobraron los sprints, pero el planificador y el evaluador se quedaron. Hay piezas que caducan y piezas que no.

Más en [[patrones/11-planificador-generador-evaluador]].

### Compilador de C con Claudes en paralelo

Febrero de 2026. Unos 16 agentes en paralelo, sin orquestador, escribieron un compilador de C en Rust capaz de compilar el kernel de Linux ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)). Cada agente reservaba su tarea con un fichero de lock en git. Cuando todos chocaban con el mismo bug, GCC sirvió de oráculo para repartir el trabajo. Fueron unas 2.000 sesiones y algo menos de 20.000 USD.

**Qué enseña:** con un harness mínimo, el verificador tiene que ser casi perfecto, o el agente resuelve el problema equivocado.

## Harnesses abiertos

### Freehand (Microsoft)

Una sola herramienta, `bash`, un prompt de unas 200 palabras y un medidor de coste por turno ([Freehand](https://github.com/microsoft/FreeHand)). No trae sandbox ni aprobaciones: el aislamiento lo pones tú, con un contenedor o una VM. La compactación automática es opcional y viene apagada. Su README afirma 61,9 % frente a 54,9 % de Claude Code con Opus 5.5 en Terminal-Bench 4, y 34,9 % frente a 41,6 % con Sonnet 5.5. Son cifras de los autores, sin verificación independiente.

**Qué enseña:** menos harness rinde más con modelos fuertes; con los débiles, no.

### Build Your Own Coding Agent (BettaTech)

Un curso de 20 lecciones en cuatro capítulos para construir un agente de programación de unas 1.000 líneas de Go ([Build Your Own Coding Agent](https://byoharness.dev/)). Su tesis sobre el trabajo real con un harness: «~1% building, ~10% extending, and the rest configuring» ([Introduction](https://www.byoharness.dev/chapters/00-introduction.html)).

**Qué enseña:** el mismo modelo, detrás de harnesses distintos, se comporta como productos distintos.

### OpenAI Codex

El agente de programación de OpenAI. Trae un sandbox con tres modos, un revisor automático (`auto_review`) para las aprobaciones y soporte de `AGENTS.md` ([Codex · Sandbox](https://learn.chatgpt.com/docs/sandboxing)). En su artículo *Harness engineering*, de febrero de 2026, OpenAI cuenta que usa un `AGENTS.md` de unas 100 líneas como mapa que apunta a `docs/` y linters propios que imponen la arquitectura ([Harness engineering](https://openai.com/index/harness-engineering)).

**Qué enseña:** el fichero de instrucciones es un mapa, no un manual, y las reglas de arquitectura las impone código.

Más en [[biblioteca/harness-engineering-openai]].

### Deep Agents (LangChain)

Sistema de archivos virtual, subagentes con la herramienta `task`, memoria con `AGENTS.md` y skills ([Deep Agents overview](https://docs.langchain.com/oss/python/deepagents/harness)).

**Qué enseña:** es el caso del 52,8 % → 66,5 % en Terminal-Bench 2.0 con el modelo fijo: el harness mueve el resultado.

Más en [[herramientas/deepagents|su ficha]] y [[docs/frameworks/10-deep-agents|su referencia]].

### opencode

Dos agentes principales, `build` y `plan`: el mismo bucle con otro prompt y otros permisos. Plan no edita por defecto ([opencode · Agents](https://opencode.ai/docs/agents/)). En los permisos, «The last matching rule wins» ([opencode · Permissions](https://opencode.ai/docs/permissions/)).

**Qué enseña:** un agente nuevo puede ser solo un prompt y unos permisos distintos sobre el mismo bucle.

Más en [[herramientas/opencode]].

### goose

Agente sobre MCP con más de 85 proveedores y recetas: un flujo empaquetado como configuración que otro puede reutilizar ([goose · Reusable recipes](https://goose-docs.ai/docs/guides/recipes/session-recipes)). Está en la Agentic AI Foundation.

**Qué enseña:** un flujo de trabajo se puede compartir como configuración.

Más en [[herramientas/goose]].

### Aider

Programación en pareja desde la terminal, con un mapa del repositorio, commits automáticos en git y lint y tests tras cada cambio ([Aider](https://aider.chat/)).

**Qué enseña:** verificación barata en cada edición y git como red de seguridad.

Más en [[herramientas/aider]].

### mini-swe-agent

Unas 100 líneas de Python para la clase del agente y ninguna herramienta salvo bash. Supera el 74 % en SWE-bench Verified ([mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)), un benchmark que OpenAI dejó de usar en febrero de 2026 por tests defectuosos y contaminación ([Why we no longer evaluate SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)). Lo cuenta [[harness/benchmarks-y-adopcion]].

**Qué enseña:** la interfaz entre el agente y el ordenador pesa tanto como el prompt.

## El tuyo: harness-base

El harness que el autor de MoreContext usa a diario con Claude Code. La sesión principal orquesta; cuatro subagentes con contexto limpio exploran, diseñan, construyen y revisan, y entre el diseño y la construcción hay una sola puerta humana, GATE#1. Una máquina de estados en código decide qué transiciones existen.

**Qué enseña:** el modelo decide dentro de cada fase; el código decide las transiciones, el coste y los límites.

Más en [[sistemas/harness-sdd-claude-code]], [[sistemas/harness-sdd-olas]] y el curso [[cursos/harness-engineering/index]].

## Qué tienen en común

Ninguno se parece del todo a otro, pero todos resuelven las mismas piezas:

| Pieza | Cómo la resuelven |
|---|---|
| Bucle | De unas 100 líneas de Python (mini-swe-agent) a Claude Code, con unas 20 herramientas |
| Estado fuera de la ventana | Ficheros y git (inicializador, compilador), un registro de eventos (Managed Agents), un sistema de archivos virtual (Deep Agents) |
| Verificación | Evaluador con Playwright (planificador-generador-evaluador), GCC como oráculo (compilador), lint y tests en cada cambio (Aider), revisor automático (Codex) |
| Contención | Sandbox (Claude Code, Codex), proxy de credenciales (Managed Agents) o nada, y la pones tú (Freehand) |
| Instrucciones | `CLAUDE.md`, `AGENTS.md` (Codex, Deep Agents) o recetas (goose) |

Para elegir el tuyo, empieza por [[harness/construir]]; los patrones que comparten están en [[harness/patrones]].
