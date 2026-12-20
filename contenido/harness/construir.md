---
titulo: Cómo construir un harness
descripcion: Siete caminos para tener un harness, de configurar Claude Code a escribir el bucle tú, qué te da hecho cada uno y un procedimiento en siete pasos que combina lo que dicen Anthropic, OpenAI y BYO Harness.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 3
glifo: construir
tags: [harness, agent-sdk, claude-code, managed-agents]
relacionados: ["[[roadmap/90-harness/05-un-harness-minimo]]", "[[cursos/harness-engineering/index]]", "[[sistemas/harness-sdd-claude-code]]", "[[docs/agentes/04-managed-agents]]", "[[cursos/harness-engineering/12-probar-y-evolucionar-el-harness]]"]
consultas:
  - "elegir entre Agent SDK, Managed Agents o bucle propio"
  - "por dónde empiezo a montar mi propio agente"
  - "pasos para configurar un harness sobre Claude Code"
---

Hay siete caminos para tener un harness, y en casi todos la mayor parte del trabajo es configurar, no programar. BYO Harness lo cuantifica: quien trabaja con agentes dedica ~1 % del tiempo a construir, ~10 % a extender y el resto a configurar ([Introduction](https://www.byoharness.dev/chapters/00-introduction.html)). Anthropic, OpenAI y BYO Harness coinciden en el método: empieza por lo más simple y añade una pieza solo cuando un fallo medido la justifica.

## Los siete caminos

**Claude Code configurado.** Usas el harness de Anthropic y lo adaptas con `CLAUDE.md`, reglas por ruta, skills, hooks, subagentes y plugins. Anthropic cuenta siete mecanismos para dirigirlo ([Steering Claude Code](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)). Sirve para trabajo interactivo y para ejecución sin interfaz con `claude -p` ([[docs/claude-code/08-modo-headless-y-ci]]).

**Claude Agent SDK.** El mismo bucle, las mismas herramientas y la misma gestión de contexto que Claude Code, como biblioteca de Python o TypeScript ([Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Lo usas cuando el agente vive dentro de tu aplicación. El despliegue, el sandbox y las credenciales los pones tú.

**Claude Managed Agents.** Un harness alojado por Anthropic para trabajo largo y asíncrono: defines un agente y un entorno una vez y lanzas sesiones ([Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)). La sesión es un registro de eventos duradero y el sandbox, unas manos intercambiables ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). Más en [[docs/agentes/04-managed-agents]].

**API con bucle propio.** Escribes el bucle con el Client SDK ([Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md)). Anthropic lo recomienda para empezar, porque así entiendes el código de debajo ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Su scaffold de SWE-bench tenía un prompt, una herramienta bash y una de edición ([Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)).

**Harness abierto.** Deep Agents de LangChain trae sistema de archivos virtual, skills, memoria con `AGENTS.md` y subagentes ([Deep Agents overview](https://docs.langchain.com/oss/python/deepagents/harness)). mini-swe-agent cabe en unas 100 líneas de Python con solo bash y supera el 74 % en SWE-bench Verified ([mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)). opencode y Codex CLI también son abiertos. Los tienes todos, comparados, en [[harness/galeria]].

**FreeHand.** El harness mínimo de Microsoft para modelos frontera: una sola herramienta `bash`, un prompt de unas 200 palabras y un medidor de coste por turno. No tiene sandbox ni aprobaciones: para código no confiable pide contenedor o VM ([Freehand](https://github.com/microsoft/FreeHand)).

**Construirlo tú para aprender.** BYO Harness es un curso de 20 lecciones para construir un agente de programación propio, pieza a pieza ([Build Your Own Coding Agent](https://byoharness.dev/)). Prioriza entender sobre la robustez de producción.

## Qué te da hecho cada uno

| Camino | Cuándo | Te da hecho | Pones tú |
|---|---|---|---|
| Claude Code configurado | Programar y trabajar en repos | Bucle, ~20 herramientas, compactación, permisos, sandbox, subagentes | `CLAUDE.md`, skills, hooks, reglas, verificación |
| Agent SDK | Un agente dentro de tu proceso | Lo mismo que Claude Code, programable | Aplicación, despliegue, sandbox, credenciales |
| Managed Agents | Agentes largos, asíncronos o programados | Bucle, sandbox en la nube, sesión duradera, vaults | Definición del agente, herramientas, evals |
| API con bucle propio | Control fino, aprender, casos simples | El modelo y las herramientas de servidor | Todo el harness |
| Harness abierto | Código abierto o varios proveedores | Bucle y piezas básicas | Configuración y extensiones |
| FreeHand | Modelos frontera, harness mínimo | Bucle con bash, medidor, sesiones | Aislamiento y criterio |
| Construirlo tú | Entender el harness por dentro | Un currículo y código de referencia | Todo, como ejercicio |

En la portada, la sección [«Elige cómo construirlo»](/harness/#elige-cómo-construirlo) dibuja la torre de capas de cada camino. Antes de escribir tu bucle, ten en cuenta lo que dice Anthropic: «For most organizations, maintaining a harness is overhead that doesn't differentiate their product» ([The evolution of agentic surfaces](https://claude.com/resources/articles/building-with-claude-managed-agents)).

## Un procedimiento en siete pasos

1. **Empieza con una llamada o un bucle mínimo.** Para muchas aplicaciones basta una llamada con recuperación y ejemplos; añade complejidad solo si mejora el resultado de forma demostrable ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).
2. **Escribe evals antes de crecer.** Entre 20 y 50 tareas sacadas de fallos reales ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Ver [[harness/verificacion-y-evals]].
3. **Dale al agente algo que pase o falle.** «Give Claude something it can run that comes back pass or fail» ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Pide el comando y su salida, no la afirmación de que los tests pasan.
4. **Pon el conocimiento en el repositorio.** Para OpenAI, lo que el agente no puede leer en contexto no existe: `AGENTS.md` es el mapa y el detalle vive en `docs/` ([Harness engineering](https://openai.com/index/harness-engineering)).
5. **Pon los límites en el harness, no en el prompt.** Lo que no admite excepciones va a hooks, reglas `deny` o managed settings ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
6. **Añade una pieza por cada fallo repetido.** Cuando el agente falla, OpenAI busca la capacidad o el entorno que falta en lugar de pedirle que se esfuerce más ([Harness engineering](https://openai.com/index/harness-engineering)).
7. **Mide coste y tokens desde el principio, y poda con cada modelo nuevo.** Topes de turnos y gasto en el bucle ([How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)); cómo podar, en [[harness/el-harness-caduca]].

```python title="agente_minimo.py"
# Paso 1 con el Agent SDK: un bucle acotado desde el primer día
from claude_agent_sdk import ClaudeAgentOptions, query

options = ClaudeAgentOptions(
    allowed_tools=["Read", "Grep", "Glob", "Bash"],
    max_turns=40,
    max_budget_usd=5.0,
)

async def main():
    async for mensaje in query(prompt="Arregla el test roto de login", options=options):
        print(mensaje)
```

> [!aviso] Configurar mal también es construir mal
> BYO Harness lo resume así: un Claude Code mal configurado, con un `AGENTS.md` de 50 KB que se contradice, se nota tan roto como un harness mal construido ([What's next](https://www.byoharness.dev/chapters/13-whats-next.html)). Elegir el camino fácil no te ahorra el trabajo de criterio.

## Cómo saber si una pieza ayuda

- **Repite cada tarea.** En un caso documentado, una regresión apareció solo en una de dos ejecuciones ([When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
- **Califica el resultado, no el camino**, con graders deterministas cuando se pueda ([Demystifying evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)).
- **Desconfía de diferencias pequeñas.** Menos de 3 puntos entre configuraciones puede ser ruido de infraestructura ([Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise)).
- **Quita una pieza cada vez.** Anthropic midió el impacto de retirar cada componente por separado, porque una simplificación radical falló ([Harness design for long-running apps](https://www.anthropic.com/research/harness-design-long-running-apps)).

## Ver también

- [[roadmap/90-harness/05-un-harness-minimo]]: un harness mínimo con permisos, un hook, un registro y un presupuesto.
- [[cursos/harness-engineering/index]]: desmonta un harness real pieza a pieza.
- [[sistemas/harness-sdd-claude-code]]: el harness del autor de MoreContext.
- [[patrones/09-elegir-patron]]: elegir entre workflow y agente antes de elegir harness.
