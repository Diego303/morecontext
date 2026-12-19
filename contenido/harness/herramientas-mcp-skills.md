---
titulo: Herramientas, MCP y skills
descripcion: La interfaz entre agente y ordenador. Cómo diseñar herramientas, cuántas dar, tool search y MCP como código para no llenar el contexto, skills con divulgación progresiva y cuándo usar cada mecanismo.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 5
glifo: tecla
tags: [harness, herramientas, mcp, skills, diseno-de-herramientas]
relacionados: ["[[disciplinas/diseno-de-herramientas]]", "[[docs/herramientas/05-busqueda-y-carga-diferida]]", "[[docs/herramientas/06-llamada-programatica]]", "[[docs/claude-code/03-skills]]", "[[docs/herramientas/02-mcp]]"]
consultas:
  - "cuántas herramientas darle a un agente"
  - "el agente elige mal entre herramientas parecidas"
  - "definiciones de MCP ocupan demasiados tokens"
  - "skill, herramienta, MCP, subagente o hook: cuál usar"
---

Las herramientas son la interfaz entre el agente y el ordenador, y el punto de más palanca del harness: en SWE-bench, Anthropic dedicó más tiempo a optimizarlas que al prompt general ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). Esta página cubre cómo diseñarlas, cómo no llenar el contexto con ellas y dónde encajan MCP y las skills.

## Cómo diseñar una herramienta

Los principios de [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents):

- **Pocas y por intención.** Una `schedule_event` en vez de `list_users`, `list_events` y `create_event`. Una `search_logs` en vez de `read_logs`.
- **Nombres con espacio de nombres**, agrupados por servicio y recurso (`asana_projects_search`).
- **Respuestas con significado.** Devuelve nombres y tipos en vez de identificadores técnicos opacos.
- **Eficientes en tokens.** Paginación, filtrado y truncado con valores por defecto razonables.
- **Errores que enseñan a corregir la llamada**, sin códigos opacos ni trazas.
- **Descripciones escritas como para alguien nuevo en el equipo**, con parámetros inequívocos (`user_id`, no `user`).

Y un principio de diseño de interfaces que Anthropic llama **poka-yoke**: argumentos difíciles de equivocar. En SWE-bench, el modelo se equivocaba con rutas relativas tras cambiar de directorio; la herramienta pasó a exigir rutas absolutas y el error desapareció ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)). La disciplina completa está en [[disciplinas/diseno-de-herramientas]].

```text title="Una herramienta por intención"
schedule_event(asistentes, fecha)
# en vez de
list_users() + list_events() + create_event()
```

## Cuántas herramientas

Cada herramienta nueva es una opción más que el modelo tiene que sopesar. Claude Code se queda en unas 20 y revisa las antiguas con cada modelo ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)). Con modelos fuertes, Anthropic prefiere herramientas generales con interfaz simple, como una shell; las estrechas ayudan a modelos débiles pero limitan a los fuertes ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

Los extremos del ecosistema: FreeHand da al modelo una sola herramienta, `bash` ([Freehand](https://github.com/microsoft/FreeHand)); mini-swe-agent, también solo bash ([mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)). El antipatrón contrario es el **espejo 1:1 de la API**: decenas de herramientas casi iguales entre las que el agente no sabe elegir.

## No llenar el contexto con definiciones

Cuando hay muchas herramientas, cargar todas sus definiciones por adelantado es caro. En el ejemplo de Anthropic, 58 herramientas de cinco servidores MCP ocupaban unos 55.000 tokens antes de empezar a trabajar ([Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)). Hay dos respuestas:

| Técnica | Qué hace | Cifra | Fuente |
|---|---|---|---|
| Tool search | Carga las definiciones bajo demanda (`defer_loading`) | −85 % de tokens de definiciones; precisión de Opus 4.5 de 79,5 % a 88,1 % en evals de MCP | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| MCP como código | El agente ve los servidores como un árbol de ficheros y escribe código que los llama; solo el resultado vuelve al contexto | De 150.000 a 2.000 tokens (−98,7 %) | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) |

Tool search compensa con 10 o más herramientas o más de 10.000 tokens de definiciones. Además protege la caché: deja el nombre y carga el esquema al usarlo, así que el prefijo no cambia ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)). Cómo se usa en la API: [[docs/herramientas/05-busqueda-y-carga-diferida]] y [[docs/herramientas/06-llamada-programatica]].

```ts title="El agente filtra en el sandbox, no en su contexto"
const filas = await crm.buscar({ estado: "abierto" });
console.log(filas.length); // solo este número vuelve al modelo
```

El precio de MCP como código es ejecutar el código del agente en un entorno con sandbox, límites y monitorización ([Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp)).

## MCP en el harness

[[glosario/mcp|MCP]] conecta el agente con servicios externos mediante servidores. Para el harness, tres reglas:

- **Las credenciales, fuera del sandbox.** En Managed Agents, MCP pasa por un proxy que saca los tokens de una vault: el harness nunca los ve ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). Es el paso 7 del diagrama de la [portada](/harness/).
- **Un servidor de terceros es una dependencia.** Sus descripciones entran en el contexto y el modelo las obedece: envenenamiento de herramientas, *rug pull*. Lo cuenta [[harness/seguridad]].
- **Filtra en código, no en la ventana.** Es la lección de MCP como código.

El protocolo en sí, la revisión vigente y cómo gobernarlo están en [[harness/estandares-abiertos]].

## Skills

Una [[glosario/skill|skill]] es una carpeta con un `SKILL.md` (nombre, descripción e instrucciones) y recursos opcionales. Se carga en tres niveles: el nombre y la descripción al arrancar, el `SKILL.md` cuando la tarea lo pide y los ficheros extra solo si hacen falta ([Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)). Por eso puedes instalar muchas sin pagar su contexto en cada llamada.

Lo que ha aprendido el equipo de Claude Code escribiéndolas ([How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/)):

- La sección **Gotchas**, con fallos reales, es la de más señal.
- Evita el *railroading*: no escribas cada paso de algo que el modelo ya sabe hacer. Da objetivo y restricciones.
- La descripción es la condición que dispara la skill: di qué hace y cuándo usarla.

```markdown title=".claude/skills/verify/SKILL.md"
---
name: verify
description: Ejecuta tests y build antes de dar un cambio por terminado
---
## Gotchas
- El test de pagos necesita `STRIPE_MOCK=1`
```

Para aprender a escribirlas: [[roadmap/50-skills/index]]. El formato abierto: [[docs/estandares/04-agent-skills-y-agents-md]].

## Cuándo usar cada mecanismo

| Mecanismo | Úsalo para | Coste de contexto |
|---|---|---|
| Herramienta propia | La acción principal y frecuente del agente | Siempre cargada, salvo carga diferida |
| MCP | Servicios externos con autenticación y descubrimiento | Alto si cargas todo; bajo con tool search |
| Skill | Procedimientos repetidos y conocimiento de dominio | Nombre y descripción hasta que se activa |
| Subagente | Lectura voluminosa, trabajo en paralelo, un revisor independiente | Solo su resumen, aunque gasta sus propios tokens |
| Hook | Reglas sin excepciones, formateo, bloqueos | Ninguno: corre fuera del contexto |

Es el reparto que propone Anthropic: skills para procedimientos, hooks para lo determinista y subagentes para tareas laterales aisladas ([Steering Claude Code](https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more)).

## Ver también

- [[docs/herramientas/01-uso-de-herramientas]]: el mecanismo de tool use en la API.
- [[docs/claude-code/07-mcp-en-claude-code]] y [[docs/claude-code/03-skills]]: cómo se configuran en Claude Code.
- [[glosario/carga-diferida-de-herramientas]] y [[glosario/llamada-programatica]].
