---
titulo: Deep research
descripcion: "Agente de investigación que hace muchas búsquedas, a menudo con subagentes en paralelo, y redacta un informe con citas. Gasta muchos más tokens que un chat."
estado: publicado
creado: 2026-12-23
categoria: agentes
ingles: Deep research
aliases: [investigación profunda, agente de investigación, research agent]
tags: [rag, agentes, multiagente]
relacionados: ["[[rag/agentico]]", "[[sistemas/investigacion-multiagente]]", "[[glosario/subagente]]", "[[glosario/busqueda-agentica]]"]
---

*Deep research* es el nombre que se da a los agentes que investigan una pregunta abierta: planifican, buscan en muchas fuentes y redactan un informe con citas. OpenAI presentó el suyo en febrero de 2025 ([Introducing deep research](https://openai.com/index/introducing-deep-research/)), y Anthropic ha descrito cómo construyó el sistema de investigación de Claude.

## En la práctica

En el sistema de investigación de Claude, un agente líder define la estrategia y lanza de 3 a 5 [[glosario/subagente|subagentes]] en paralelo, cada uno con su ventana, y al final un agente de citas ata cada afirmación a su fuente. Según Anthropic, un agente gasta unas 4 veces los tokens de un chat y un sistema multiagente, unas 15 ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). Encaja en preguntas que se dividen en líneas independientes y donde la calidad vale más que la latencia. Encaja mal cuando todos los agentes necesitan el mismo contexto. Ponle un presupuesto de pasos y de tokens.

## No confundir con

- **[[glosario/busqueda-agentica|Búsqueda agéntica]]**: la técnica de buscar con herramientas, que también usa un agente de código para una sola tarea. *Deep research* es un producto o sistema completo, de investigación y con informe final.

## Ver también

- [[rag/agentico]]
- [[sistemas/investigacion-multiagente]]
- [[roadmap/60-multiagente/05-coste-de-multiplicar-agentes]]
- [[glosario/presupuesto-de-tarea]]
- [[biblioteca/search-r1]]
