---
titulo: "Anatomía de un harness: las catorce piezas"
descripcion: Las catorce piezas de un harness agrupadas por capas. Qué resuelve cada una, la regla que más repiten las fuentes, una cifra con su fuente y el error típico.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 2
glifo: piezas
tags: [harness, componentes, claude-code]
relacionados: ["[[roadmap/90-harness/02-las-piezas-de-un-harness]]", "[[cursos/harness-engineering/03-las-quince-piezas]]", "[[glosario/hook]]", "[[glosario/sandbox]]", "[[glosario/skill]]"]
consultas:
  - "qué componentes tiene un harness de agente"
  - "piezas de Claude Code por dentro: hooks, permisos, skills, memoria"
  - "qué parte del harness es determinista y cuál no"
---

Un harness tiene unas catorce piezas. Se agrupan en capas: el **núcleo** (bucle e instrucciones), las **capacidades** (herramientas, MCP, skills), la **orquestación** (subagentes), el **control** (hooks, sandbox y permisos), el **contexto y estado** (contexto, memoria), la **calidad y operación** (verificación, trazas y coste) y dos piezas que no son harness pero lo delimitan: el **humano** y los **servicios externos**. Claude Code reúne casi todas con unas 20 herramientas integradas ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)).

En la [portada de la sección](/harness/) puedes pulsar cada pieza del diagrama para ver su ficha.

## Núcleo

**Bucle del agente.** El modelo decide; el harness ejecuta las herramientas pedidas y devuelve el resultado. Se repite hasta que el modelo responde sin pedir nada más. En el Agent SDK se limita con `max_turns` y `max_budget_usd`, y poner presupuesto es «a good default» en producción ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)). Un error de herramienta vuelve al modelo como resultado, no como excepción, para que pueda corregirse. Más en [[glosario/bucle-agentico]] y [[docs/agentes/01-el-bucle-agentico]].

**Instrucciones.** El prompt de sistema define el comportamiento genérico; `CLAUDE.md` o `AGENTS.md` aportan lo del proyecto. La documentación de Claude Code pide mantener cada archivo por debajo de 200 líneas ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)) y escribir solo lo que Claude no puede deducir leyendo el repo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). OpenAI recomienda un `AGENTS.md` de unas 100 líneas que funcione como mapa hacia `docs/` ([Harness engineering](https://openai.com/index/harness-engineering)).

```markdown title="CLAUDE.md"
- Tests: `pnpm test --filter changed`
- No toques `migrations/` sin preguntar
- Arquitectura: ver `docs/arquitectura.md`
```

## Capacidades

**Herramientas.** Las acciones que el modelo puede pedir: su diseño es la interfaz entre agente y ordenador. Pocas, por intención y con errores que el modelo pueda corregir ([Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)). Lo cuenta a fondo [[harness/herramientas-mcp-skills]].

**MCP.** Protocolo abierto para conectar el agente con servicios externos mediante servidores. La especificación avisa: «Tools represent arbitrary code execution and must be treated with appropriate caution» ([Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/index)). Usarlo como API de código en vez de llamada a llamada bajó un caso de 150.000 a 2.000 tokens ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)).

**Skills.** Carpetas con un `SKILL.md` y recursos. El agente ve solo el nombre y la descripción al arrancar, lee el `SKILL.md` si la tarea lo pide y los ficheros extra solo si hacen falta: tres niveles de [[glosario/divulgacion-progresiva|divulgación progresiva]] ([Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)).

## Orquestación

**Subagentes.** Agentes con su propia ventana, prompt y herramientas que reciben una tarea y devuelven un resumen ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)). Sirven para aislar lectura voluminosa y paralelizar, pero no son gratis: [[harness/subagentes-y-multiagente]] explica cuándo compensan.

## Control

**Hooks.** Código determinista que corre en momentos fijos del bucle: `PreToolUse`, `PostToolUse`, `Stop`, `SessionStart`. Un `PreToolUse` que sale con código 2 bloquea la llamada, y una denegación desde un hook vale incluso en `bypassPermissions` ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Los hooks corren en tu proceso y no consumen contexto ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)).

```json title=".claude/settings.json"
"PreToolUse": [{
  "matcher": "Bash",
  "hooks": [{ "type": "command", "command": "./guard.py" }]
}]
```

**Sandbox y permisos.** El límite del agente: qué archivos, procesos y red puede tocar. Las reglas se evalúan en orden deny, ask y allow ([Configure permissions](https://code.claude.com/docs/en/permissions.md)), y las `deny` valen en todos los modos, incluidos auto y `bypassPermissions` ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). El sandbox de Bash redujo un 84 % los avisos de permiso en uso interno ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)), pero la documentación avisa de que no es una frontera de seguridad frente a entradas hostiles ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md)). Todo esto está en [[harness/seguridad]].

## Contexto y estado

**Contexto.** La ventana es un presupuesto: el harness decide qué entra, en qué orden y cuándo se compacta. El objetivo es «the smallest possible set of high-signal tokens» ([Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)), ordenado de estático a dinámico para no romper la caché ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).

**Memoria y estado.** Lo que sobrevive a la ventana: notas, lista de tareas, progreso, git o un log de eventos. Con la memoria automática, Claude Code carga 200 líneas o 25 KB de `MEMORY.md`, lo que llegue antes ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)). Las dos piezas se tratan juntas en [[harness/contexto-y-memoria]].

## Calidad y operación

**Verificación.** Lo que comprueba el trabajo antes de darlo por hecho: tests, navegador, un oráculo o un evaluador separado. La regla del equipo de Claude Code: si un cambio puede modificar el check que lo juzga, el check está roto ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). Detalle en [[harness/verificacion-y-evals]].

**Trazas y coste.** Registro de cada paso, de los tokens y del gasto. Claude Code tiene `/usage`, `/cost` y `/context` ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). Sin medir no puedes podar: [[harness/costes]].

## Fuera del harness

**Humano.** Quien pide, aprueba lo que no se deshace y recibe el resultado. Pedir permiso para todo no protege: los usuarios aceptan el 93 % de los avisos ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). Mejor sandbox o auto mode, y la persona en lo irreversible. Ver [[glosario/humano-en-el-bucle]].

**Servicios externos.** GitHub, bases de datos, APIs: lo que el agente alcanza fuera de su sandbox. Permitir un dominio concede capacidades. En un red team interno, `api.anthropic.com` estaba en la allowlist y sirvió para subir ficheros a una cuenta del atacante ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).

## Consejo o garantía

La documentación de Claude Code divide las piezas en dos grupos ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)):

| Consejos que el modelo decide seguir | Controles que el harness aplica siempre |
|---|---|
| Prompt de sistema, `CLAUDE.md`, skills | Hooks, reglas `deny`, managed settings, sandbox |

La regla práctica: lo que Claude sigue ignorando aunque lo repitas, muévelo a un hook; el hook que solo expresa una preferencia, bórralo. Las instrucciones para un modelo son sugerencias; los controles, no.

## Resumen

| Pieza | Capa | Dónde vive en Claude Code |
|---|---|---|
| Bucle | Núcleo | Interno; `--max-turns`, `--max-budget-usd` |
| Instrucciones | Núcleo | `CLAUDE.md`, `.claude/rules/`, `AGENTS.md` |
| Herramientas | Capacidades | Read, Edit, Write, Bash, Grep, Glob, WebFetch |
| MCP | Capacidades | `.mcp.json`, `/mcp` |
| Skills | Capacidades | `.claude/skills/<nombre>/SKILL.md` |
| Subagentes | Orquestación | `.claude/agents/`, Explore, Plan |
| Hooks | Control | `settings.json`, `/hooks` |
| Sandbox y permisos | Control | `permissions`, `/sandbox` |
| Contexto | Contexto y estado | `/compact`, `/clear`, autocompactación |
| Memoria y estado | Contexto y estado | `MEMORY.md`, ficheros de progreso, git |
| Verificación | Calidad | hook Stop, `/verify`, `/code-review` |
| Trazas y coste | Operación | `/usage`, `/cost`, `/context` |

Los nombres de comandos y los límites cambian entre versiones; comprueba la documentación de tu versión.

## Ver también

- [[roadmap/90-harness/02-las-piezas-de-un-harness]]: las piezas con ejercicio.
- [[cursos/harness-engineering/03-las-quince-piezas]]: las mismas piezas en un harness real.
- [[docs/claude-code/04-hooks]] y [[docs/claude-code/06-permisos-y-sandbox]]: referencia de Claude Code.
