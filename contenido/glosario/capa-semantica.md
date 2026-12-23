---
titulo: Capa semántica
descripcion: Capa que define de antemano las métricas y las relaciones entre tablas de un negocio, para que personas y agentes las consulten por nombre en lugar de escribir SQL libre.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Semantic layer
aliases: [semantic layer, capa de métricas, metrics layer]
tags: [rag, datos]
relacionados: ["[[rag/grafos-y-datos]]", "[[glosario/text-to-sql]]", "[[glosario/mcp]]"]
---

Una capa semántica guarda en un solo sitio qué significa cada métrica del negocio y cómo se calcula: qué tablas se unen, qué filtros aplican y qué cuenta como «ingresos» o «cliente activo». Quien pregunta, persona o agente, pide la métrica por su nombre y la capa genera la consulta. Herramientas como el [dbt Semantic Layer](https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl), [Cube](https://cube.dev/docs/product/introduction) o [LookML](https://cloud.google.com/looker/docs/what-is-lookml), de Looker, funcionan así.

## En la práctica

Para un agente sobre datos tabulares es un punto intermedio entre las consultas fijas con parámetros, las más seguras, y el SQL libre: el agente elige métrica, dimensiones y filtros, y no escribe SQL. «Ingresos» significa lo mismo cada vez y se cometen menos errores de negocio ([[rag/grafos-y-datos]]). Algunas ya se conectan a agentes: dbt documenta que herramientas como Claude acceden a su capa semántica a través de su servidor [[glosario/mcp|MCP]]. El precio es mantener las definiciones al día.

## No confundir con

- **[[glosario/text-to-sql|Text-to-SQL]]**: el modelo escribe el SQL a partir del esquema. Es más flexible y se equivoca más.

## Ver también

- [[rag/grafos-y-datos]]
- [[sistemas/asistente-de-datos-con-mcp]]
- [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]
