---
titulo: Qué es un harness
descripcion: Las definiciones de Anthropic, OpenAI, LangChain y Thoughtworks, qué entra en el harness y qué no, en qué se diferencia de un framework o un SDK y cuánto cambia el resultado.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 1
glifo: agente
tags: [harness, agentes, definiciones]
relacionados: ["[[disciplinas/harness-engineering]]", "[[glosario/harness]]", "[[glosario/harness-engineering]]", "[[roadmap/90-harness/01-que-es-un-harness]]", "[[cursos/harness-engineering/01-del-prompt-al-harness]]"]
consultas:
  - "diferencia entre agente, modelo y el código que lo rodea"
  - "qué significa agente igual a modelo más harness"
  - "harness frente a framework, SDK y scaffold"
---

Un **harness** es todo el código, la configuración y la lógica que rodea al modelo y lo convierte en agente: el bucle, las instrucciones, las herramientas, el contexto, la memoria, los permisos, el sandbox y la verificación. El modelo decide qué hacer; el harness le da manos, memoria y límites. Si buscas la versión breve, la tienes en [[disciplinas/harness-engineering]].

## Las definiciones

No hay una definición oficial, pero las fuentes que más se citan coinciden en lo esencial.

- **LangChain** lo resume en una fórmula: agente = modelo + harness. Todo lo que no es el modelo forma parte del harness ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)).
- **Anthropic** usa la palabra en dos sentidos. En Managed Agents, el harness es el «cerebro»: el bucle que llama a Claude y enruta sus llamadas a herramientas, separado de la sesión (el registro de eventos) y del sandbox (las «manos») ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). En sus artículos de diseño, el harness es el conjunto de piezas que compensan lo que el modelo no sabe hacer solo: «every component in a harness encodes an assumption about what the model can't do on its own» ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
- **OpenAI** (febrero de 2026) describe el oficio: quien programa deja de escribir código y pasa a diseñar entornos, especificar intenciones y construir bucles de retroalimentación ([Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering)). Ese artículo popularizó el término.
- **Birgitta Böckeler** (Thoughtworks, en martinfowler.com) lo define como las herramientas y prácticas que mantienen al agente bajo control, y lo divide en **guides**, que orientan antes de actuar, y **sensors**, que observan después ([Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)). En MoreContext lo tienes en [[glosario/guias-y-sensores]].

Anthropic define un agente como un modelo que usa herramientas de forma autónoma en bucle ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). El bucle, y todo lo que lo rodea, es el harness.

## Qué entra y qué no

Según LangChain, el harness incluye el bucle, el prompt de sistema, las herramientas (con skills y MCP), el sistema de archivos, el sandbox, la orquestación de subagentes y los hooks ([The Anatomy of an Agent Harness](https://langchain.com/blog/the-anatomy-of-an-agent-harness)). La [[harness/anatomia|anatomía]] de esta sección lo ordena en catorce piezas.

Quedan fuera los pesos del modelo. El postmortem de abril de 2026 lo ilustra bien: tres cambios de harness (el esfuerzo por defecto, una limpieza del razonamiento ligada a la caché y una instrucción para reducir la verbosidad) degradaron Claude Code, mientras la API no se vio afectada ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)). Por eso Anthropic insiste en que, al evaluar un agente, se evalúan juntos el modelo y el harness ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).

Böckeler distingue dos capas. El **harness interno** lo trae la herramienta (Claude Code, Codex, Cursor). El **harness externo** lo construyes tú encima, con reglas, sensores y flujos ([Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)). Casi todo lo que harás en tu día a día es la capa externa: [[harness/construir]] recorre los caminos.

## Harness, framework, SDK y scaffold

| Término | Qué es | Ejemplo |
|---|---|---|
| Agente | Modelo más harness trabajando en una tarea | Claude Code ejecutando un encargo |
| Harness | Todo lo que no es el modelo | Claude Code, Codex CLI, FreeHand |
| Scaffold | Sinónimo de harness en evals y benchmarks | El scaffold de SWE-bench con un prompt, bash y un editor |
| Framework | Biblioteca para montar tu propio harness | LangGraph, Deep Agents |
| SDK | Un harness empaquetado como biblioteca | Claude Agent SDK |
| Meta-harness | Infraestructura con interfaces estables sobre la que corre un harness | Claude Managed Agents |

Anthropic usa «scaffold» en su artículo de SWE-bench ([Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)). El Agent SDK ofrece el mismo bucle, las mismas herramientas y la misma gestión de contexto que Claude Code ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Sobre frameworks, Anthropic recomienda empezar por la API directa y entender el código de debajo, porque las capas opacas ocultan los prompts y las respuestas ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Comparativa de frameworks: [[glosario/framework-de-agentes]].

## Cuánto cambia el resultado

Las cifras publicadas muestran que el harness mueve el resultado tanto como un cambio de modelo, y que el efecto depende del modelo.

| Caso | Condición | Resultado | Fuente |
|---|---|---|---|
| Deep Agents (LangChain) | Terminal-Bench 2.0, mismo modelo, solo cambia el harness | 52,8 % → 66,5 % | [Improving Deep Agents](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) |
| App de juego (Anthropic) | Opus 4.5 solo frente a harness de tres agentes | 20 min y 9 USD, con la función central rota; 6 h y 200 USD, con la app funcionando | [Harness design for long-running apps](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Tool search (Anthropic) | Evals de MCP, Opus 4.5 | 79,5 % → 88,1 % | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| Recursos del sandbox (Anthropic) | Terminal-Bench 2.0, solo cambian CPU y RAM | 6 puntos de diferencia (p < 0,01) | [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise) |
| Prompt de sistema de Claude Code | Generación Claude 5 | Más del 80 % del prompt eliminado sin pérdida medible | [The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) |
| Behavioral harness (Naresh Jain) | Modelo barato, 10 ejecuciones | 3/10 → 10/10 | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) |
| Behavioral harness (Naresh Jain) | Modelo frontera, 10 ejecuciones | 10/10 en los dos casos; ~0,41 frente a ~2,68 USD | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) |

El experimento de Naresh Jain es un solo caso de diez ejecuciones y su autor lo presenta como hipótesis. La lectura conjunta coincide entre fuentes: con modelos débiles, el andamiaje compensa; con modelos frontera, añadir piezas puede costar más sin ganar nada. El debate entero está en [[harness/el-harness-caduca]].

> [!nota] Una pieza, una suposición
> Si recuerdas una sola idea de esta sección, que sea esta: cada pieza del harness existe porque alguien supuso que el modelo no sabía hacer algo solo. Cuando el modelo mejora, revisa la suposición.

## Ver también

- [[harness/anatomia]]: las catorce piezas, una a una.
- [[roadmap/90-harness/01-que-es-un-harness]]: la lección del roadmap, con ejercicio.
- [[biblioteca/harness-engineering-openai]] y [[biblioteca/effective-harnesses]]: los dos artículos que más se citan, comentados.
- [[glosario/bucle-agentico]]: el corazón del harness.
