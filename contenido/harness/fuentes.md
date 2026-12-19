---
titulo: Fuentes de la sección Harness engineering
descripcion: Todas las fuentes que usa la sección /harness/, agrupadas por tema y con su fecha, y cómo se comprobó cada cifra antes de publicarla.
estado: revision
creado: 2026-12-19
revisado: 2026-12-19
orden: 16
glifo: hoja
tags: [harness, fuentes, referencias]
relacionados: ["[[paginas/fuentes]]", "[[biblioteca/index]]", "[[harness/el-harness-caduca]]"]
sin_relacionadas: true
consultas:
  - "artículos de Anthropic sobre harnesses de agentes"
  - "bibliografía de harness engineering"
  - "de dónde salen las cifras de la sección harness"
---

Esta es la lista completa de fuentes de la sección: la portada y sus dieciséis páginas. Casi todas son primarias, es decir, documentación oficial o artículos de los equipos que construyen los harnesses. Las fechas son las de publicación cuando la fuente la indica.

## Cómo se comprobaron

- **Cada cifra se leyó en su fuente** en diciembre de 2026. Si la página no decía la cifra, no se publicó. Si la decía con matices, el texto de MoreContext recoge el matiz: «ilustrativa», «cifra de los autores», «en un subconjunto».
- **Las cifras de un README** que nadie ha verificado de forma independiente se marcan así, como las de Freehand.
- **Los precios** llevan la fecha en que se consultaron y remiten a la página oficial, porque cambian.
- **Todas las URL respondían** el 19 de diciembre de 2026. La de The Bitter Lesson solo existe en `http`.
- **Las fuentes caducan.** Las buenas prácticas de Claude Code de abril de 2025 recomendaban lo que la documentación actual desaconseja. Por eso cada página lleva la fecha de su última revisión. La historia está en [[harness/el-harness-caduca]].

## Anthropic: ingeniería e investigación

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), 19 de diciembre de 2024. La solución más simple primero; el LLM aumentado; poka-yoke.
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), 13 de junio de 2025. Orquestador y subagentes; +90,2 %; ~4x y ~15x tokens.
- [The "think" tool: Enabling Claude to stop and think in complex tool use situations](https://www.anthropic.com/research/claude-think-tool), 20 de marzo de 2025.
- [Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices), 18 de abril de 2025. Ya no se mantiene; se cita como ejemplo de lo que caduca.
- [Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet](https://www.anthropic.com/engineering/swe-bench-sonnet).
- [Anthropic Economic Index: AI's impact on software development](https://www.anthropic.com/research/impact-software-development), 28 de abril de 2025. Claude Code: 79 % de conversaciones de automatización frente al 49 % en Claude.ai.
- [Writing effective tools for agents — with agents](https://www.anthropic.com/research/writing-tools-for-agents), 11 de septiembre de 2025.
- [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), 29 de septiembre de 2025.
- [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills), 16 de octubre de 2025.
- [Beyond permission prompts: making Claude Code more secure and autonomous](https://www.anthropic.com/research/claude-code-sandboxing), 20 de octubre de 2025.
- [Code execution with MCP: Building more efficient agents](https://www.anthropic.com/research/code-execution-with-mcp), 4 de noviembre de 2025.
- [Introducing advanced tool use on the Claude Developer Platform](https://www.anthropic.com/research/advanced-tool-use), 24 de noviembre de 2025.
- [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), noviembre de 2025.
- [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), 9 de enero de 2026.
- [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler), 5 de febrero de 2026.
- [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps), 24 de marzo de 2026.
- [Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/research/managed-agents), 8 de abril de 2026.
- [An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem), abril de 2026. El postmortem del esfuerzo por defecto.
- [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude), 25 de mayo de 2026.
- [How we built Claude Code auto mode: a safer way to skip permissions](https://www.anthropic.com/research/claude-code-auto-mode).
- [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory), 6 de noviembre de 2026.
- [Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust), 25 de noviembre de 2026.
- [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise).
- [Donating Agent Skills to the Agentic AI Foundation](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation), 22 de octubre de 2026.

## Anthropic: blogs de Claude

- [Seeing like an agent: how we design tools in Claude Code](https://claude.dev/blog/seeing-like-an-agent/), 10 de abril de 2026.
- [Lessons from building Claude Code: Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/), 30 de abril de 2026.
- [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/), 2 de junio de 2026.
- [Lessons from building Claude Code: How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/), 3 de junio de 2026.
- [The new rules of context engineering for Claude 5 generation models](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/), 24 de julio de 2026.
- [Coding sessions are longer and use more context. Claude Opus 5.5 is built with that in mind.](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context), 24 de septiembre de 2026.
- [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/), 8 de octubre de 2026.
- [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/), 15 de octubre de 2026.
- [Building agents: When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop), 22 de octubre de 2026.
- [Which Claude model should you build with? Fable, Opus, Sonnet, or Haiku](https://claude.dev/blog/which-claude-model-should-you-build-with/), 9 de noviembre de 2026.
- [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/), 16 de noviembre de 2026.
- [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/), 8 de diciembre de 2026.
- [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/), 16 de diciembre de 2026. Las buenas prácticas pasan del prompt al entorno; auto mode por defecto desde agosto.
- [What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/).
- [Our PRs doubled every 45 days. Here's how code review kept up.](https://claude.dev/blog/our-prs-doubled-every-45-days/)
- [Steering Claude Code: when to use CLAUDE.md, skills, hooks, and subagents](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more).
- [The evolution of agentic surfaces: building with Claude Managed Agents](https://claude.com/resources/articles/building-with-claude-managed-agents).

## Documentación de Claude Code y del Agent SDK

- [Claude Code overview](https://code.claude.com/docs/en/overview.md).
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md). La fuente más citada de la sección.
- [How Claude remembers your project](https://code.claude.com/docs/en/memory.md): `CLAUDE.md`, reglas y memoria automática.
- [Automate actions with hooks](https://code.claude.com/docs/en/hooks-guide.md).
- [Configure permissions](https://code.claude.com/docs/en/permissions.md).
- [Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md).
- [Create custom subagents](https://code.claude.com/docs/en/sub-agents.md).
- [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md).
- [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md).

## Documentación de la plataforma Claude

- [Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview).
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md).
- [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool).
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md).
- [Compaction overview](https://platform.claude.com/docs/en/build-with-claude/compaction).
- [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md).
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing). Consultada el 16 de diciembre de 2026.

## Seguridad

- [The lethal trifecta for AI agents: private data, untrusted content, and external communication](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) (Simon Willison), 16 de junio de 2025.
- [MCP Security Notification: Tool Poisoning Attacks](https://invariantlabs.ai/blog/mcp-security-notification) (Invariant Labs), abril de 2025.
- [Agents Rule of Two: A Practical Approach to AI Agent Security](https://ai.meta.com/blog/practical-ai-agent-security/) (Meta), 31 de octubre de 2025.
- [OWASP Top 10 for Agentic Applications for 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/), 9 de diciembre de 2025.

## Estándares abiertos

- [Model Context Protocol, especificación 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/index).
- [AGENTS.md](https://agents.md/).
- [Agentic AI Foundation](https://aaif.io/) y [AAIF turns one: the people building the internet of agents](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents), 9 de diciembre de 2026: de 49 a 310 miembros.
- [Two Years of MCP Builders](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/), 24 de noviembre de 2026: más de 5.000 millones de descargas de los SDK.

## Benchmarks y medición

- [Why we no longer evaluate SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) (OpenAI), 23 de febrero de 2026.
- [Measuring AI Ability to Complete Long Software Tasks](https://arxiv.org/abs/2503.14499) (METR, Kwa et al.), marzo de 2025.
- [AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) (METR), 20 de noviembre de 2026. Horizonte temporal duplicado cada ~3,6 meses.
- [Terminal-Bench 2.0 · leaderboard](https://www.tbench.ai/leaderboard/terminal-bench/2.0). Consultado el 19 de diciembre de 2026; cambia con cada envío.
- [Octoverse: Commits, pushes, reach new highs in 2026 as developers build with agents](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) (GitHub), 28 de octubre de 2026.
- [The results of the 2026 Developer Survey are here!](https://stackoverflow.blog/2026/10/06/the-results-of-the-2026-developer-survey-are-here/) (Stack Overflow), 6 de octubre de 2026.
- [Agents on a leash: Agentic AI remains mostly single-agent and monitored at work](https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work/) (Stack Overflow), 27 de mayo de 2026.
- [How are developers using AI? Inside our 2025 DORA report](https://blog.google/innovation-and-ai/technology/developers-tools/dora-report-2025/) (Google), 2025.
- [Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) (LangChain): 52,8 % → 66,5 % en Terminal-Bench 2.0 cambiando solo el harness.

## Ecosistema abierto

- [Freehand](https://github.com/microsoft/FreeHand) (Microsoft). Sus cifras de Terminal-Bench 4 son de los autores, sin verificación independiente.
- [Build Your Own Coding Agent](https://byoharness.dev/) (BettaTech), con los capítulos [Introduction](https://www.byoharness.dev/chapters/00-introduction.html) y [What's next](https://www.byoharness.dev/chapters/13-whats-next.html).
- [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering) (OpenAI), 11 de febrero de 2026.
- [Codex · Sandbox](https://learn.chatgpt.com/docs/sandboxing).
- [Deep Agents overview](https://docs.langchain.com/oss/python/deepagents/harness) y [The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness) (LangChain).
- [opencode · Agents](https://opencode.ai/docs/agents/) y [opencode · Permissions](https://opencode.ai/docs/permissions/).
- [goose · Reusable Recipes](https://goose-docs.ai/docs/guides/recipes/session-recipes).
- [Aider: AI pair programming in your terminal](https://aider.chat/).
- [mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent).
- [We removed 80% of our agent's tools](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools) (Vercel), 22 de diciembre de 2025.
- [Context Engineering for AI Agents: Lessons from Building Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) (Manus), 18 de julio de 2025.

## Análisis independientes

- [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) (Birgitta Böckeler), 2 de abril de 2026. Guides y sensors.
- [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) (Naresh Jain), 13 de octubre de 2026. El experimento de las diez ejecuciones.

## Antecedentes

- [The Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html) (Rich Sutton), 13 de marzo de 2019. Los métodos generales que aprovechan el cómputo acaban ganando.

## Ver también

- [[paginas/fuentes]]: las fuentes que usamos para seguir el campo de los agentes en general.
- [[biblioteca/index]]: los artículos clave, resumidos y comentados.
