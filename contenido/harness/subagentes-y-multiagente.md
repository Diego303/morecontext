---
titulo: Subagentes y multiagente
descripcion: Cuándo compensa repartir el trabajo entre varios agentes y cuándo volver a un solo bucle. Subagentes en Claude Code, la tendencia a plegar, patrones de coordinación y paralelismo con git.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 6
glifo: subagentes
tags: [harness, subagentes, multiagente, orquestador]
relacionados: ["[[roadmap/60-multiagente/01-cuando-no-usar-multiagente]]", "[[docs/agentes/02-subagentes]]", "[[docs/claude-code/02-subagentes]]", "[[patrones/06-orquestador-trabajadores]]", "[[sistemas/investigacion-multiagente]]"]
consultas:
  - "cuándo merece la pena usar varios agentes"
  - "mis subagentes repiten el mismo trabajo"
  - "un solo agente con skills o un equipo de agentes"
---

Un sistema multiagente gasta muchos más tokens que un agente solo: en el sistema de investigación de Anthropic, un agente gasta unas 4 veces los tokens de un chat y el sistema multiagente, unas 15 ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Solo compensa en tareas de alto valor que se pueden repartir. La recomendación que se repite en todas las fuentes es empezar por un solo bucle y añadir agentes solo ante un fallo medido.

## Subagentes en Claude Code

Un [[glosario/subagente|subagente]] tiene su propia ventana de contexto, su prompt, sus herramientas y sus permisos ([Create custom subagents](https://code.claude.com/docs/en/sub-agents.md)). Recibe una tarea y devuelve un resumen. Se definen en `.claude/agents/` y Claude Code trae algunos integrados, como Explore y Plan.

```markdown title=".claude/agents/revisor.md"
---
name: revisor
tools: Read, Grep, Glob
model: sonnet
---
Revisa el diff sin ver la conversación. Devuelve problemas concretos con fichero y línea.
```

Restringir `tools` es un control que aplica Claude Code; pedir en el prompt que no edite es solo un consejo. Cuándo usar uno, según la documentación:

| Mejor en la conversación principal | Mejor en un subagente |
|---|---|
| Hay ida y vuelta frecuente | La salida es larga y no necesitas conservarla |
| Varias fases comparten contexto | Quieres restringir herramientas o permisos |
| Es una edición puntual | El trabajo es autocontenido y vuelve como resumen |
| La latencia importa | Quieres un revisor que no vio cómo se escribió el código |

Los subagentes cuestan tokens y tiempo, y no dan una respuesta más inteligente por sí mismos ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Referencia completa: [[docs/claude-code/02-subagentes]].

## El sistema de investigación de Anthropic

La función de investigación de Claude usa un orquestador con trabajadores: un agente líder planifica, lanza de 3 a 5 subagentes que buscan en paralelo, cada uno en su ventana, y sintetiza ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Mejoró un 90,2 % frente a un solo agente en su eval interna.

Lo que aprendieron sobre delegar:

- **Cada subagente necesita objetivo, formato de salida, guía de herramientas y límites.** Con instrucciones vagas, varios subagentes duplicaron el mismo trabajo.
- **Escala el esfuerzo a la complejidad.** Una consulta simple, un agente con pocas llamadas; una investigación compleja, más subagentes.
- **No compensa en tareas con mucho contexto compartido** o muchas dependencias entre agentes, como la mayoría de las tareas de programación.

El sistema completo, desmontado: [[sistemas/investigacion-multiagente]] y [[biblioteca/multi-agent-research-system]].

## La tendencia a plegar

En 2026, Anthropic empuja hacia menos subagentes. Un artículo de octubre pide tres condiciones para mantener uno: una degradación medible del bucle único por exceso de contexto, tareas paralelas que necesitan ventanas limpias o instrucciones que se contradicen ([When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)). Un solo agente con skills a menudo rinde igual o mejor, y un cliente midió su bucle único unas 2 veces más rápido que su harness multiagente.

Dos antipatrones con nombre:

- **Arquitectura que copia el organigrama.** Un agente por departamento, con traspasos que pierden información ([When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
- **Mandato de delegar en el prompt.** En un experimento con antipatrones plantados por los propios autores, subió el coste por ticket un 55 % ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

> [!consejo] Antes de añadir un agente
> Pregúntate qué fallo medido resuelve. Si la respuesta es «así queda más ordenado», no lo añadas. Lo desarrolla [[roadmap/60-multiagente/01-cuando-no-usar-multiagente]].

## Cuando sí: patrones de coordinación

| Patrón | Cuándo | Ejemplo con fuente |
|---|---|---|
| Orquestador y subagentes | Subtareas imprevisibles, investigación abierta | Investigación de Claude: +90,2 %, ~15x tokens ([Anthropic](https://www.anthropic.com/engineering/multi-agent-research-system)) |
| Generador y evaluador | Criterios claros y salida crítica | Planner, generator y evaluator con Playwright ([Harness design](https://www.anthropic.com/research/harness-design-long-running-apps)) |
| Agentes en paralelo sobre git | Muchas tareas independientes y un verificador fiable | Compilador de C: 16 agentes sin orquestador ([Building a C compiler](https://www.anthropic.com/research/building-c-compiler)) |
| Un harness por tarea | Tareas largas, paralelas o adversariales de alto valor | Dynamic workflows de Claude Code ([A harness for every task](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)) |

Los patrones clásicos (encadenado, enrutado, paralelización, orquestador-trabajadores, evaluador-optimizador) están en [[patrones/index]], con [[patrones/06-orquestador-trabajadores]] y [[patrones/07-evaluador-optimizador]] como los más usados en harnesses.

## Paralelismo sin orquestador

El compilador de C de Anthropic usó unos 16 agentes en paralelo sin un agente central ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)). Cada uno trabajaba en su contenedor y reservaba una tarea escribiendo un fichero de lock en git: si dos elegían la misma, git obligaba al segundo a escoger otra.

Funcionó mientras había muchos tests independientes. Con un problema monolítico, compilar el kernel de Linux, los agentes chocaban con el mismo bug hasta que se añadió GCC como **oráculo de referencia** para comparar y repartir el trabajo. Fueron unas 2.000 sesiones y algo menos de 20.000 USD.

Para quien usa Claude Code, el paralelismo práctico son los [[glosario/worktree|worktrees]] de git: una sesión por worktree, integrando de una en una ([[disciplinas/trabajo-en-paralelo-con-agentes]]).

## Errores típicos

- **Delegación vaga.** Sin objetivo, formato y límites, los subagentes duplican trabajo.
- **Usar subagentes para «proteger el contexto» por defecto.** La documentación de 2026 lo incluye entre lo que puedes dejar de hacer con ventanas de 1M y autocompactación ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- **Multiagente en tareas con mucho contexto compartido**, como la mayoría de los cambios de código.
- **No medir.** Sin evals, no sabes si el equipo de agentes rinde más que uno solo.

## Ver también

- [[roadmap/60-multiagente/index]]: el nivel de multiagente del roadmap.
- [[roadmap/60-multiagente/05-coste-de-multiplicar-agentes]]: el coste en detalle.
- [[disciplinas/orquestador-y-subagentes]]: la forma de trabajar.
- [[glosario/orquestador]] y [[glosario/handoff]].
