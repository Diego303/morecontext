---
titulo: Sistema multiagente
descripcion: Sistema en el que varios agentes con su propio contexto se reparten una tarea, normalmente un orquestador que delega en subagentes y combina sus resultados.
estado: publicado
creado: 2026-12-23
categoria: agentes
ingles: Multi-agent system
aliases: [multiagente, sistema multi-agente, multi-agent system, arquitectura multiagente]
tags: [agentes, multiagente]
relacionados: ["[[glosario/orquestador]]", "[[glosario/subagente]]", "[[harness/subagentes-y-multiagente]]", "[[rag/agentico]]"]
---

Un sistema multiagente reparte una tarea entre varios agentes, cada uno con su propia ventana de contexto. La forma más común es un [[glosario/orquestador|orquestador]] que analiza la tarea, lanza [[glosario/subagente|subagentes]] para las partes y combina lo que devuelven. En el sistema de investigación de Claude, un agente líder lanza de 3 a 5 subagentes en paralelo ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), Anthropic, 2025).

## En la práctica

Encaja en tareas que se dividen en líneas independientes, como investigar varias fuentes a la vez. Encaja mal cuando todos los agentes necesitan el mismo contexto o dependen mucho unos de otros. El coste es alto: según Anthropic, un agente gasta unas 4 veces los tokens de un chat y un sistema multiagente, unas 15. Prueba antes un solo agente con buenas herramientas y sube a varios cuando la evaluación lo justifique ([[roadmap/60-multiagente/01-cuando-no-usar-multiagente]]).

## No confundir con

- **[[glosario/subagente|Subagente]]**: una de las piezas del sistema, no el sistema.
- **[[glosario/workflow|Workflow]]**: los pasos los fija tu código; en un sistema multiagente los decide el orquestador.

## Ver también

- [[sistemas/investigacion-multiagente]]
- [[patrones/06-orquestador-trabajadores]]
- [[disciplinas/orquestador-y-subagentes]]
- [[cursos/sistemas-multiagente/index]]
