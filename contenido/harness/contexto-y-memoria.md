---
titulo: Contexto y memoria en el harness
descripcion: Cómo decide el harness qué entra en la ventana, cuándo compacta y qué guarda fuera de ella. Context engineering, compactación, edición de contexto, memoria en capas y prompt caching como restricción de diseño.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 4
glifo: tanque
tags: [harness, contexto, memoria, prompt-caching, compactacion]
relacionados: ["[[disciplinas/context-engineering]]", "[[docs/contexto/05-compactacion-y-limpieza-en-el-servidor]]", "[[docs/contexto/04-memoria]]", "[[docs/contexto/02-prompt-caching]]", "[[roadmap/90-harness/04-estado-coste-y-contexto]]"]
consultas:
  - "qué hace el harness cuando se llena la ventana de contexto"
  - "cómo guarda memoria un agente entre sesiones"
  - "por qué no cambiar herramientas a mitad de sesión"
  - "cuánto debe ocupar CLAUDE.md o MEMORY.md"
---

El contexto es un recurso finito con rendimientos decrecientes. El trabajo del harness es dar al modelo «the smallest possible set of high-signal tokens» que maximice el resultado ([Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)). Con más tokens, la precisión y el recuerdo caen: es el [[glosario/context-rot|context rot]] ([Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows.md)). Esta página recorre las cuatro herramientas del harness para manejarlo: qué cargar, cuándo compactar, qué guardar fuera y cómo no romper la caché.

## Qué cargar

Las reglas del artículo de Anthropic sobre context engineering ([Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)):

- **Prompt a la altura correcta.** Ni lógica if-else frágil ni guías vagas. Empieza con un prompt mínimo y añade instrucciones según los fallos que veas.
- **Herramientas mínimas y sin solapamiento.** Si una persona no sabría qué herramienta usar, el agente tampoco.
- **Contexto just-in-time.** Guarda identificadores ligeros (rutas, consultas, enlaces) y carga el contenido cuando haga falta. Claude Code cambió la recuperación vectorial por búsqueda con Grep, para que el agente construya su propio contexto ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)).

Con la generación Claude 5, Anthropic relajó varias reglas: dar un objetivo en lugar de reglas, divulgación progresiva en lugar de cargar todo por adelantado y memoria automática en lugar de memoria escrita a mano ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)). La disciplina completa está en [[disciplinas/context-engineering]].

## Cuándo compactar

La **[[glosario/compactacion|compactación]]** sustituye los turnos antiguos por un resumen. La forma más ligera es limpiar resultados viejos de herramientas ([Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)).

| Mecanismo | Qué hace | Dónde |
|---|---|---|
| Compactación en servidor | Resume la conversación al pasar un umbral o bajo demanda | API ([Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)) |
| Edición de contexto | Borra resultados de herramientas o bloques de thinking antiguos antes de que lleguen al modelo | API ([Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing.md)) |
| Autocompactación | Compacta sola cuando la ventana se llena | Claude Code y Agent SDK |
| `/compact` con instrucciones | Compacta ahora, diciendo qué conservar | Claude Code |
| Hook `PreCompact` y `SessionStart` con matcher `compact` | Guarda o reinyecta lo crítico alrededor de la compactación | Claude Code ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)) |

Borrar resultados invalida la caché del prefijo: compacta pocas veces y bien. El detalle de la API está en [[docs/contexto/05-compactacion-y-limpieza-en-el-servidor]].

> [!nota] Fuentes que se contradicen
> En noviembre de 2025, Anthropic decía que la compactación no bastaba para apps largas con Opus 4.5 y reiniciaba el contexto con un traspaso de estado ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). En marzo de 2026, con el mismo modelo, una sesión continua con compactación automática sustituyó a los reinicios ([Harness design for long-running apps](https://www.anthropic.com/research/harness-design-long-running-apps)). La segunda es la práctica vigente; la primera explica por qué verás reinicios en harnesses antiguos.

## Qué guardar fuera de la ventana

En noviembre de 2026, Anthropic propuso una jerarquía de memoria en cuatro capas ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)):

1. **Transcripciones**: el registro de eventos, buscable.
2. **Notas** que escribe el propio agente, por ejemplo una carpeta de archivos.
3. **Representaciones** más elaboradas, como wikis enlazadas.
4. **Contexto inyectado** en cada sesión, que debe ser pequeño.

Sus reglas: di para qué sirve la memoria y deja que el modelo decida cómo usarla; guarda solo lo que no es visible en el código (estrategias, planes, reglas comprobadas); mantén pequeña la capa inyectada y deja el detalle abajo, enlazado. Y no guardes todo: en su experimento con Pokémon Red, Sonnet 3.7 escribió 413 ficheros de memoria en 225 carpetas y consiguió una medalla.

En Claude Code, la memoria automática carga al arrancar las primeras 200 líneas o 25 KB de `MEMORY.md`, lo que llegue antes, y el detalle va a ficheros por tema ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)). En la API, el *memory tool* permite a Claude leer y escribir en un directorio `/memories` que controla tu aplicación; validar rutas y limitar tamaños es tarea tuya ([Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)). Tipos de memoria y cuándo usar cada uno: [[docs/contexto/04-memoria]] y [[glosario/tipos-de-memoria]].

### CLAUDE.md y AGENTS.md: cuánto

| Fuente | Tamaño recomendado |
|---|---|
| Documentación de Claude Code | Menos de 200 líneas por archivo ([memoria](https://code.claude.com/docs/en/memory.md)) |
| OpenAI | Un `AGENTS.md` de unas 100 líneas, como mapa ([Harness engineering](https://openai.com/index/harness-engineering)) |

Qué meter: comandos para comprobar el trabajo, trampas del código, decisiones que no están en el repo y lo que ya corregiste dos veces. Qué dejar fuera: lo que Claude encuentra leyendo el repo ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Ver [[docs/claude-code/01-memoria-claude-md-y-agents-md]].

## La caché como restricción de diseño

La caché de prompts solo se aplica si el prefijo coincide byte a byte desde el principio; cualquier cambio invalida todo lo que viene detrás. Por eso el harness de Claude Code está construido alrededor de ella ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)):

- Ordena de estático a dinámico: sistema y herramientas, `CLAUDE.md`, contexto de sesión y, al final, los mensajes.
- Las novedades van en mensajes, nunca en el prompt de sistema. Una marca de tiempo detallada en el prompt de sistema estático rompió la caché en Claude Code; la fecha va en los mensajes.
- No añadas ni quites herramientas a mitad de sesión. El modo plan se modela como herramientas para que el conjunto no cambie.
- No cambies de modelo a mitad de sesión: delega en un subagente.

```text title="Orden del prefijo"
sistema + herramientas → CLAUDE.md → contexto de sesión → mensajes
          (estático)                                       (dinámico)
```

El efecto económico es grande. En una tarea ilustrativa de 40 turnos con Opus 5.5, la entrada cuesta unos 1,62 USD con un 90 % leído de caché y 11,20 USD sin caché ([What a task costs on Opus 5.5](https://claude.dev/blog/what-a-task-costs-on-opus-5-5/)). Más cifras en [[harness/costes]] y la mecánica en [[docs/contexto/02-prompt-caching]].

## Errores típicos

- **Una sesión que acumula tareas sin relación.** Cada turno vuelve a leer todo lo anterior. `/clear` entre tareas ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
- **Esperar que una ventana más grande lo arregle.** El context rot empieza mucho antes del límite.
- **Un `CLAUDE.md` que crece sin poda.** Si pasa de 200 líneas, divide en reglas por ruta (`.claude/rules/` con `paths:`).
- **Memoria que lo registra todo.** Escribir una nota es apostar a que será útil otra vez.

## Ver también

- [[roadmap/90-harness/04-estado-coste-y-contexto]]: estado, coste y contexto en un harness mínimo.
- [[harness/tareas-largas]]: el estado fuera de la ventana cuando la tarea dura horas.
- [[glosario/ventana-de-contexto]], [[glosario/prompt-caching]] y [[glosario/canario-de-contexto]].
