---
titulo: Estándares abiertos del harness
descripcion: Las piezas del harness que se comparten entre productos. MCP para herramientas, AGENTS.md para instrucciones, Agent Skills para procedimientos y A2A entre agentes, quién los gobierna y qué riesgos traen.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 13
glifo: estandar
tags: [harness, estandares, mcp, agents-md, skills, a2a]
relacionados: ["[[docs/estandares/index]]", "[[docs/estandares/04-agent-skills-y-agents-md]]", "[[docs/estandares/01-mcp-2026-07-28]]", "[[glosario/agents-md]]", "[[glosario/mcp]]"]
consultas:
  - "qué formatos sirven para varios agentes de código a la vez"
  - "un solo fichero de instrucciones para Claude Code y Codex"
  - "quién mantiene MCP y Agent Skills"
---

Buena parte del harness ya no es de un solo producto. Las herramientas, las instrucciones del proyecto y los procedimientos tienen hoy formatos abiertos que leen varios harnesses: escribes la pieza una vez y la usas con Claude Code, Codex, opencode o goose. Esta página los sitúa en el harness; la referencia de cada uno está en [[docs/estandares/index]].

## Qué pieza del harness cubre cada uno

| Pieza del harness | Estándar | Qué intercambias |
|---|---|---|
| Herramientas y servicios externos | [[glosario/mcp\|MCP]] | Herramientas, recursos y prompts de un servidor |
| Instrucciones del proyecto | [[glosario/agents-md\|AGENTS.md]] | Un Markdown en la raíz del repositorio |
| Procedimientos y conocimiento | Agent Skills | Una carpeta con `SKILL.md`, scripts y referencias |
| Delegar en otro agente | [[glosario/a2a\|A2A]] | Tareas con estado, mensajes y artefactos |

MCP y A2A son protocolos: mensajes entre procesos. AGENTS.md y Agent Skills son formatos de archivo: lo que el agente lee del disco.

## Quién los gobierna

Los cuatro están en la [Agentic AI Foundation](https://aaif.io/) (AAIF), de la Linux Foundation, que se presenta como una fundación neutral y abierta para el desarrollo de agentes.

- **AGENTS.md**: «AGENTS.md is now stewarded by the Agentic AI Foundation under the Linux Foundation». Su web dice que lo usan más de 60.000 proyectos abiertos ([agents.md](https://agents.md/)).
- **Agent Skills**: Anthropic donó el estándar a la AAIF el 22 de octubre de 2026 ([Donating Agent Skills](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)).
- **MCP**: la revisión vigente de la especificación es la [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/index). Sus cambios están en [[docs/estandares/01-mcp-2026-07-28]].
- **A2A**: la 1.0 y su paso a la AAIF están en [[docs/estandares/03-a2a]].

Que un estándar esté en una fundación neutral importa para el harness: ninguna empresa puede cambiarlo sola y es razonable apostar por él en un proyecto que vaya a durar.

## AGENTS.md y CLAUDE.md

OpenAI usa un `AGENTS.md` de unas 100 líneas como mapa que apunta a `docs/` ([Harness engineering](https://openai.com/index/harness-engineering)). Claude Code tiene su propio `CLAUDE.md` y lee `AGENTS.md` de forma nativa en las versiones recientes; por defecto, solo si no hay `CLAUDE.md`. La forma más robusta de tener un único archivo para todas las herramientas es un `CLAUDE.md` mínimo que lo importe:

```markdown title="CLAUDE.md"
@AGENTS.md

## Solo para Claude Code
- Usa el subagente `revisor` antes de cada commit
```

Precedencia y ajustes: [[docs/claude-code/01-memoria-claude-md-y-agents-md]]. Plantillas listas: [[plantillas/agents-md]] y [[plantillas/claude-md]].

## Skills: el mismo formato en varios harnesses

Una skill es una carpeta con un `SKILL.md`. El agente carga el nombre y la descripción al arrancar, el cuerpo cuando la tarea lo pide y los ficheros extra solo si hacen falta ([Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)). Deep Agents de LangChain, por ejemplo, también trae skills y memoria con `AGENTS.md` ([Deep Agents](https://docs.langchain.com/oss/python/deepagents/harness)). Cómo escribirlas: [[harness/herramientas-mcp-skills]] y [[roadmap/50-skills/index]].

## Abierto no significa seguro

Un servidor MCP, una skill o un `AGENTS.md` de un repositorio ajeno son texto y código de terceros que entran en tu agente. La especificación de MCP avisa de que las herramientas son ejecución arbitraria de código ([Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/index)). Fija versiones, revisa descripciones y scripts, y carga las instrucciones de un repositorio solo tras confiar en la carpeta. Lo cuenta [[harness/seguridad]], y con código [[docs/seguridad/04-mcp-y-skills-de-terceros]].

## Ver también

- [[docs/estandares/index]]: los cuatro estándares en detalle.
- [[docs/herramientas/02-mcp]]: cómo funciona MCP.
- [[docs/estandares/02-extensiones-mcp]]: extensiones y registro de MCP.
