---
titulo: Costes del harness
descripcion: De dónde sale el coste de una tarea de agente y qué palancas lo bajan. Turnos, caché, salida y modelo, precios de la API consultados en diciembre de 2026, effort, multiagente y lo que cuesta la estructura sobrante.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 10
glifo: monitor
tags: [harness, costes, prompt-caching, produccion]
relacionados: ["[[docs/produccion/02-costes-y-limites]]", "[[cursos/harness-engineering/10-coste-y-presupuesto]]", "[[docs/contexto/02-prompt-caching]]", "[[roadmap/60-multiagente/05-coste-de-multiplicar-agentes]]", "[[glosario/presupuesto-de-tarea]]"]
consultas:
  - "por qué mi agente gasta tanto dinero"
  - "cuánto cuesta una tarea de un agente de código"
  - "cómo bajar la factura de tokens de un agente"
  - "precio por millón de tokens de Opus, Sonnet y Haiku"
---

El mismo precio por token da costes por tarea muy distintos. Lo que más pesa no es la tarifa, sino cómo trabaja el harness: cuántos turnos da, cuánto lee de caché, cuánta salida genera y qué modelo usa ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). Esta página explica de dónde sale el coste y qué palancas lo bajan, cada una con su cifra y su fuente.

## De dónde sale el coste

El modelo no tiene memoria: en cada turno, el harness reenvía la conversación entera. El coste de entrada crece con cada vuelta del bucle, aunque la pregunta nueva sea corta. Anthropic resume los cuatro factores que mandan ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)):

1. **Número de turnos.** «So the cheapest turn is the one you don't need.»
2. **Tasa de aciertos de caché.** Leer de caché cuesta una fracción de la entrada normal.
3. **Tokens de salida**, incluido el razonamiento.
4. **Modelo.**

En una tarea ilustrativa de 40 turnos con Opus 5.5, la entrada cuesta unos 1,62 USD con un 90 % leído de caché y 11,20 USD sin caché. Los propios autores avisan de que los recuentos de tokens son ilustrativos. El contexto también crece con el tiempo: entre marzo y septiembre de 2026, el contexto por petición en Claude Code se multiplicó por 2,6 ([Coding sessions are longer and use more context](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context)).

## Precios de la API

Precios por millón de tokens, en USD, de los modelos actuales, consultados el 16 de diciembre de 2026 en la [página oficial de precios](https://platform.claude.com/docs/en/about-claude/pricing). Cambian: compruébalos ahí antes de hacer cuentas.

| Modelo | Entrada | Escritura de caché (5 min) | Lectura de caché | Salida |
|---|---|---|---|---|
| Claude Fable 5.2 | 8 | 10 | 0,20 | 40 |
| Claude Opus 5.5 | 4 | 5 | 0,20 | 20 |
| Claude Sonnet 5.5 | 2 | 2,50 | 0,10 | 10 |
| Claude Haiku 5.5 (prompts de hasta 100.000 tokens) | 0,10 | 0,125 | 0,01 | 0,50 |

Lo que importa para diseñar el harness son las proporciones, que la misma página explica:

- **Escribir en caché** cuesta 1,25 veces la entrada (caché de 5 minutos) o 2 veces (de 1 hora).
- **Leer de caché** cuesta 0,1 veces la entrada en la mayoría de modelos; 0,05 veces en Opus 5.5 y Sonnet 5.5 y 0,025 veces en Fable 5.2. En Opus 5.5, la salida cuesta 100 veces lo que una lectura de caché.
- **La Batch API** tiene un 50 % de descuento en entrada y salida, para trabajo que no necesita respuesta inmediata.
- **Haiku 5.5** cobra más si el prompt pasa de 100.000 tokens, contando las lecturas de caché.

Para cálculos de presupuesto y límites de uso: [[docs/produccion/02-costes-y-limites]].

## Las palancas

| Palanca | Efecto | Cifra | Fuente |
|---|---|---|---|
| Prefijo estable y caché alta | Menos coste de entrada | 1,62 frente a 11,20 USD de entrada en la tarea ilustrativa | [What a task costs](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/) |
| `low` con reintento en `high` | Gasto solo donde falla | ~97 % a ~0,17 USD por tarea, frente a 95,3 % a 0,29 USD todo en `high` | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| MCP como API de código | Datos filtrados fuera del contexto | De 150.000 a 2.000 tokens | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) |
| Tool search | Definiciones bajo demanda | −85 % de tokens de definiciones | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| Evitar multiagente innecesario | Menos tokens | ~15x los tokens de un chat | [Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Quitar estructura sobrante | Menos turnos y tokens | Revisor en cada llamada: +89 % por ticket | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Tope de gasto en el bucle | Corta los desbordes | `max_budget_usd`: «a good default» en producción | [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md) |
| Batch API | Precio reducido | −50 % | [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) |

### Effort y modelo

Un patrón barato que publica Anthropic: correr en `low` y repetir en `high` solo los fallos. En un subconjunto de SWE-bench Pro dio ~97 % de acierto a ~0,17 USD por tarea, frente a 95,3 % a 0,29 USD con todo en `high` ([Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)). El mismo artículo propone dejar la lectura voluminosa (búsquedas, logs) a subagentes en modelos más baratos y reservar el modelo principal para decidir y editar. Ver [[glosario/esfuerzo]] y [[patrones/13-ejecutor-y-asesor]].

### Lo que cuesta la estructura sobrante

El artículo sobre *unhobbling* midió el coste por ticket de piezas heredadas, en un experimento con antipatrones plantados por los propios autores, así que las cifras son ilustrativas ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)):

| Pieza | Coste por ticket |
|---|---|
| Revisor en cada llamada a herramienta | +89 %, sin mejorar la precisión |
| Mandato de delegar en subagentes | +55 % |
| Repetir consultas | +23 %, sin mejorar la precisión |
| «Be extra careful» en el prompt | +11 % |

## Casos reales

| Caso | Duración | Coste | Fuente |
|---|---|---|---|
| App de juego, agente solo (Opus 4.5) | 20 min | 9 USD, con la función central rota | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| La misma app, harness completo (Opus 4.5) | 6 h | 200 USD | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Harness V2, simplificado | 3 h 50 min | 124,70 USD | [Harness design](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Compilador de C, ~16 agentes | ~2.000 sesiones | Algo menos de 20.000 USD | [Building a C compiler](https://www.anthropic.com/research/building-c-compiler) |
| Behavioral harness con un modelo frontera | 10 ejecuciones | ~2,68 USD con harness frente a ~0,41 sin él, con el mismo 10/10 | [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html) |

> [!aviso] Recortar tokens también cuesta
> El postmortem de abril de 2026 mostró que bajar el esfuerzo por defecto de Claude Code de `high` a `medium` lo degradó, y se revirtió ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)). Una tarea que falla y se repite sale más cara que el ahorro. Mide coste **por tarea terminada**, no por llamada.

## Cómo medirlo

- **Desde el primer día**: tokens de entrada, salida, escritura y lectura de caché por separado, porque tienen precios distintos. En Claude Code: `/usage`, `/cost` y `/context`.
- **Tasa de aciertos de caché.** El equipo de Claude Code alerta cuando baja y la trata como incidente ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).
- **Coste por tarea terminada**, junto a la tasa de acierto de tus evals.

Cómo montarlo con trazas: [[docs/produccion/01-observabilidad|la referencia de observabilidad]] y [[disciplinas/observabilidad|la observabilidad como forma de trabajar]].

## Ver también

- [[harness/contexto-y-memoria]]: la caché como restricción de diseño.
- [[cursos/harness-engineering/10-coste-y-presupuesto]]: coste y presupuesto en un harness real.
- [[glosario/presupuesto-de-tarea]], [[glosario/prompt-caching]] y [[glosario/token]].
