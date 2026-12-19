---
titulo: El harness caduca
descripcion: Cada pieza del harness codifica una suposición sobre el modelo y caduca cuando mejora. Las piezas que Anthropic añadió y luego quitó, el debate sobre más o menos harness y cómo podar.
estado: revision
creado: 2026-12-16
revisado: 2026-12-19
orden: 11
glifo: reloj
tags: [harness, unhobbling, mantenimiento, modelos]
relacionados: ["[[cursos/harness-engineering/12-probar-y-evolucionar-el-harness]]", "[[blog/2026-10-26-auditar-tu-propio-harness]]", "[[radar/2026-10-22-harness-engineering]]", "[[problemas/el-modelo-ignora-instrucciones]]"]
consultas:
  - "mi prompt antiguo funciona peor con el modelo nuevo"
  - "qué quitar del harness al cambiar de modelo"
  - "hacen falta IMPORTANT y MUST en el prompt"
  - "harness mínimo o harness completo"
  - "buenas prácticas de Claude Code que ya no hacen falta"
---

«Every component in a harness encodes an assumption about what the model can't do on its own» ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Cuando el modelo mejora, la suposición deja de ser cierta y la pieza pasa de ayudar a estorbar. Anthropic llama a quitarlas *unhobbling*: la estructura que parcheaba un modelo antiguo se vuelve un antipatrón con el siguiente ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

No le pasa solo a Anthropic. Manus reconstruyó cuatro veces el framework de su agente, «each time after discovering a better way to shape context» ([Context Engineering for AI Agents: Lessons from Building Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)). LangChain avisa de que su propio detector de bucles es una heurística para los fallos de hoy: «As models improve, these guardrails will likely be unnecessary» ([Improving Deep Agents with harness engineering](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering)). Y la idea es antigua: en 2019, Rich Sutton resumió setenta años de investigación en IA en que los métodos generales que aprovechan el cómputo acaban ganando, «and by a large margin», a los que codifican conocimiento humano ([The Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)).

## Por qué caduca tan deprisa

METR mide el *horizonte temporal*: cuánto tardaría un experto humano en las tareas que un modelo completa con un 50 % de éxito. En noviembre de 2026, con sus pruebas TH1.1 y TH2, ese horizonte se duplicaba aproximadamente cada 3,6 meses (intervalo del 95 %: de 2,1 a 4,9 meses), parecido a los 105 días de su tendencia anterior. En marzo de 2025 el mejor modelo rondaba una hora (Claude 3.7 Sonnet); en menos de un año los modelos saturaron TH1.1, con tareas de hasta 30 horas, y hoy llegan a 27 horas en la parte verificable de TH2 ([METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)). La serie larga, desde 2019, se duplicaba cada siete meses ([Kwa et al.](https://arxiv.org/abs/2503.14499)).

Con ese ritmo, una pieza calibrada para el modelo de hace medio año puede estar parcheando un hueco que ya no existe. Vercel lo resume así: «Build for the model that you'll have in six months, not for the one that you have today» ([We removed 80% of our agent's tools](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools)).

## Piezas que se añadieron y luego sobraron

| Cuándo | Pieza | Qué pasó |
|---|---|---|
| Primera versión interna de Claude Code | RAG precargado | Una base vectorial indexaba el código y el harness entregaba fragmentos antes de cada respuesta. Lo sustituyó una herramienta Grep: Claude busca y construye su propio contexto ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)). |
| Marzo de 2025 | Herramienta «think» | En tau-bench aerolínea, con Claude 3.7 Sonnet y un prompt optimizado, subió pass^5 de 0,100 a 0,340 ([The "think" tool](https://www.anthropic.com/research/claude-think-tool)). Hoy las herramientas think dedicadas dejaron de hacer falta en la mayoría de casos ([Unhobbling](https://claude.dev/blog/unhobbling-agent-harnesses/)). |
| Abril de 2025 | «IMPORTANT» y «YOU MUST» | Las primeras buenas prácticas de Claude Code los recomendaban para mejorar el cumplimiento ([Claude Code: Best practices for agentic coding](https://www.anthropic.com/research/claude-code-best-practices)). La documentación actual dice lo contrario: si añades énfasis a una línea y Claude sigue sin cumplirla, esa línea debe ir a un hook ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). |
| Sonnet 4.5 | Reinicios de contexto | El modelo cerraba el trabajo antes de tiempo al acercarse al límite (*context anxiety*) y hacía falta reiniciar con traspaso de estado ([Harness design](https://www.anthropic.com/research/harness-design-long-running-apps)). |
| Opus 4.5 | Sesión continua con compactación | El modelo eliminó en gran parte ese comportamiento y los reinicios sobraron ([Harness design](https://www.anthropic.com/research/harness-design-long-running-apps)). |
| Opus 4.5 | TodoWrite | La lista de tareas con recordatorios cada 5 turnos hacía que Claude se ciñera a ella aunque tuviera que cambiar de rumbo. La sustituyó la herramienta Task, con dependencias y compartida entre subagentes ([Seeing like an agent](https://claude.dev/blog/seeing-like-an-agent/)). |
| Diciembre de 2025 | Herramientas especializadas (Vercel) | Su agente de SQL d0 pasó de 17 herramientas a dos: bash en un sandbox y la ejecución de SQL ([Vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools)). Detalle más abajo. |
| Opus 4.6 | Fuera los sprints | Se mantuvieron el planificador y el evaluador: sin planificador, el generador se quedaba corto de alcance ([Harness design](https://www.anthropic.com/research/harness-design-long-running-apps)). |
| Generación Claude 5 | Prompt de sistema | «We removed over 80% of Claude Code's system prompt… with no measurable loss on our coding evaluations» ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)). |
| Julio de 2026 | Ejemplos de uso en las herramientas | Eran «the number one rule»; con los modelos nuevos, los ejemplos acotan la exploración. Ahora se cuida la interfaz de la herramienta. En el mismo artículo, la memoria en `CLAUDE.md` deja paso a la memoria automática y el «ponlo todo por adelantado», a la divulgación progresiva ([The new rules of context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/)). |
| Agosto de 2026 | Aprobar cada comando a mano | Auto mode pasa a ser el modo de permisos por defecto de Claude Code: un clasificador revisa lo que no sea leer o editar en el proyecto ([Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/)). |
| Diciembre de 2026 | Rituales | Revisor en cada llamada +89 %, mandato de delegar +55 %, repetir consultas +23 % y «be extra careful» +11 % de coste por ticket, con antipatrones plantados por los autores para medirlos ([Unhobbling](https://claude.dev/blog/unhobbling-agent-harnesses/)). |

> [!nota] La fuente antigua no miente, caduca
> La recomendación de abril de 2025 de escribir «IMPORTANT» era correcta para los modelos de entonces. Por eso cada página de esta sección lleva la fecha de su última revisión, y por eso conviene fechar también las reglas de tu `CLAUDE.md`.

## Lo que la guía de Claude Code dice que ya puedes dejar de hacer

La guía oficial tiene una tabla con consejos que sobran: «Every one of these was good advice when it was written. Most were workarounds for something the model couldn't reliably do yet, and the models have since caught up» ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).

| Consejo antiguo | Por qué sobra | Qué queda |
|---|---|---|
| Gestionar el contexto de forma agresiva | Casi todos los modelos actuales tienen 1M de tokens y la compactación es automática | `/clear` entre tareas, porque un contexto enfocado responde mejor y cuesta menos |
| «IMPORTANT» o mayúsculas en lo que no cumple | Una línea escrita con claridad basta; amontonar énfasis hace que aplique la regla de más | Si no puede doblarse, un hook o una regla deny; si se pierde, un fichero más corto |
| Subagentes para proteger la ventana | Quedarse sin contexto ya rara vez es el problema | Subagentes para trabajo en paralelo, salida ruidosa y revisión independiente, sabiendo que cuestan tokens |
| Delegar en un subagente para mejorar la respuesta | La misma tarea en otro agente no sale mejor | Un revisor nuevo sí ayuda: no ha visto tu razonamiento |
| «think hard», «think harder», «be thorough» | El control es el esfuerzo (*effort*); esas frases son texto normal | `ultrathink` pide más razonamiento en un solo turno |
| «Sigue», «no pares hasta terminar», «don't be lazy» | Los modelos siguen solos y esas líneas provocan trabajo de más | Una comprobación que tenga que pasar; `/goal` o un hook Stop si nadie mira |
| Describir la arquitectura en `CLAUDE.md` | Claude lee el repositorio | Solo lo que no está en el código |

Y cierra con un criterio que sirve para cualquier harness: si un consejo empieza a parecer trabajo de trámite, probablemente también sobra.

## El catálogo del unhobbling

El artículo de diciembre de 2026 enumera las piezas que hoy estorban, con su coste medido en un banco de pruebas de atención al cliente de juguete y antipatrones plantados uno a uno. Las cifras son ilustrativas ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).

| Pieza que sobra | Qué pasa con los modelos actuales | Qué hacer |
|---|---|---|
| Rituales de verificación («double-check your work») | Desde Opus 5, el modelo comprueba su trabajo sin pedírselo. Pedirle que vuelva a consultar el pedido tras cada reembolso o escalado: +23 % de coste sin mejorar | Comprobar el trabajo terminado contra criterios claros |
| Revisión en cada paso intermedio | Un revisor en cada llamada: +89 % de coste sin mejorar la precisión | Una sola comprobación final, por ejemplo con `/goal` |
| Andamios de razonamiento (etiquetas `<brainstorm>`, herramientas think) | El pensamiento intercalado lo hace de forma nativa desde Claude 4 | Controlar el esfuerzo con `effort` |
| Pasos fijos y reglas por adelantado | Claude Code quitó más del 80 % de su prompt de sistema sin pérdida medible | Objetivo, motivos y criterio de «hecho» |
| Herramientas estrechas | Para un modelo capaz, la herramienta estrecha es un techo | Herramientas generales (shell, SQL); conservar las estrechas que imponen un límite |
| Delegación obligatoria en subagentes | Obligar a delegar la búsqueda de datos: +55 % de coste | Decir cuándo merece la pena delegar, sin obligar |
| Presupuestos de tokens pequeños | Con 6.000 tokens para 12 tickets resolvió el 41 % de los cinco últimos; con 40.000, el 100 % | Mostrar los límites reales y dejar topes duros solo como red |
| Sin noción del tiempo | Sin reloj, el modelo calcula mal cuánto le queda | Mostrarle el tiempo transcurrido frente al límite |
| *Boosters* («IMPORTANT», «MUST», «CRITICAL») | Son una señal de esfuerzo sin calibrar. «Be extra careful on every ticket»: +11 % de coste | Usar `effort` |

## Dónde fueron a parar las viejas prácticas

Las buenas prácticas de Claude Code pasaron en 2026 del prompt al entorno. Lo que antes hacía la persona en cada paso ahora lo hace otra pieza ([Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/)):

| Lo que hacías tú | Quién lo hace ahora |
|---|---|
| Guiar la sesión | El modelo |
| Aprobar cada acción | Auto mode |
| Decir que no | Las reglas deny y el entorno |
| Comprobar el resultado | Tus tests, tus hooks, la CI y un revisor nuevo |
| Arrancar sesiones | Tú, o una sesión principal |

«Almost everything we used to do ourselves is now either the model, the harness or the environment.» Fíjate en la columna de la derecha: lo que caduca son las instrucciones; lo que limita y comprueba se queda y crece.

## Fuera de Anthropic: el agente de Vercel

Vercel construyó d0, un agente que traduce preguntas a SQL, con herramientas especializadas, mucho prompt y recuperación de esquema hecha a mano. «Every model update meant re-calibrating our constraints.» Lo dejó con dos herramientas, bash en un sandbox y la ejecución de SQL, para que Claude Opus 4.5 leyera directamente los ficheros de su capa semántica ([We removed 80% of our agent's tools](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools)).

| Métrica (5 consultas representativas) | Antes | Después |
|---|---|---|
| Tiempo medio | 274,8 s | 77,4 s |
| Acierto | 4 de 5 | 5 de 5 |
| Tokens de media | ~102.000 | ~61.000 |
| Pasos de media | ~12 | ~7 |

Son cinco consultas y cifras de la propia empresa. Y el artículo pone la condición: funcionó porque su capa semántica ya era buena documentación; con un modelo de datos desordenado, «you'll just get faster bad queries».

## Qué cambia con los modelos actuales

El artículo sobre *unhobbling* da el criterio: en lugar de pasos, da **objetivo, motivos y criterio de «hecho»**, y deja que el modelo decida cómo. Evita los *boosters* («IMPORTANT», «MUST», «CRITICAL»), que funcionan como una señal de esfuerzo sin calibrar, y controla cuánto trabaja el modelo con el parámetro `effort` ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Con modelos fuertes, prefiere herramientas generales con interfaz simple; las estrechas ayudan a modelos débiles pero limitan a los fuertes.

```text title="Antes y después"
Antes:  IMPORTANT: YOU MUST run the tests. Step 1… Step 2… Step 3…
Ahora:  Objetivo: arreglar el login sin romper la sesión.
        Por qué: los usuarios pierden el carrito al reiniciar sesión.
        Hecho: `pnpm test` y el flujo de login en el navegador pasan.
```

El mismo cambio con skills: el equipo de Claude Code pide evitar el *railroading*, escribir cada paso de algo que el modelo ya sabe hacer ([How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/)). Si el modelo ignora una instrucción, revisa [[problemas/el-modelo-ignora-instrucciones]] antes de subir el tono.

## ¿Más harness o menos?

Es el debate abierto de 2026, y los datos dicen que depende del modelo.

**A favor de menos.**

- FreeHand (Microsoft) usa una sola herramienta `bash` y un prompt de unas 200 palabras. Su README afirma 61,9 % frente a 54,9 % de Claude Code con Opus 5.5 en Terminal-Bench 4, una cifra de los autores sin verificación independiente ([Freehand](https://github.com/microsoft/FreeHand)).
- Con un modelo frontera que ya acertaba 10 de 10, un harness subió el coste de ~0,41 a ~2,68 USD sin ganar fiabilidad, en 10 ejecuciones ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)).

**A favor de más.**

- El mismo harness llevó un modelo barato de 3 a 10 aciertos en 10 ejecuciones ([Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html)).
- Con Sonnet 5.5, FreeHand pierde frente a Claude Code: 34,9 % frente a 41,6 % ([Freehand](https://github.com/microsoft/FreeHand)).
- La verificación independiente y la contención en el entorno no aparecen en ninguna lista de piezas retiradas: las piden todas las fuentes.

**Resumen**: poda lo que suple al modelo (pasos, rituales, recordatorios) y conserva lo que lo limita y lo comprueba (sandbox, permisos, verificador, estado fuera de la ventana).

| Suele caducar | No caduca |
|---|---|
| Pasos numerados para tareas que el modelo sabe hacer | Sandbox y permisos |
| Énfasis en mayúsculas | Verificación independiente |
| Revisores en cada paso | Estado fuera de la ventana |
| Reinicios de contexto programados | Credenciales fuera del alcance del modelo |
| Herramientas muy estrechas | Topes de turnos y de gasto |
| Ejemplos de uso en cada herramienta | Reglas deny para lo irreversible |
| Listas de tareas con recordatorios | Un hook que comprueba al terminar |
| Presupuestos ajustados a un modelo antiguo | La misma CI para todos los cambios |
| Aprobar cada comando a mano | Una herramienta para que el agente informe de problemas del entorno |

## Cómo podar sin romper nada

1. **Ten evals antes de tocar nada.** Sin una línea base no sabes si quitar una pieza empeora el resultado ([[harness/verificacion-y-evals]]).
2. **Quita una pieza cada vez.** Anthropic midió el impacto de cada componente por separado, porque una simplificación radical falló ([Harness design](https://www.anthropic.com/research/harness-design-long-running-apps)).
3. **Repite las ejecuciones.** Una regresión puede aparecer solo en una de dos ([When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)).
4. **Mide coste y acierto juntos.** Una pieza que no mejora el acierto y sube el coste sobra.
5. **Repite con cada modelo nuevo.** La pieza que hoy ayuda puede estorbar con el siguiente: es cuando tus instrucciones se quedan viejas ([Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/)).
6. **Usa las auditorías.** En Claude Code, `/doctor prompt-audit` revisa `CLAUDE.md` y las skills frente al modelo que usas. Para un harness propio, `/claude-api prompt-audit` y `/claude-api harness-audit`. Con ocho antipatrones plantados en su banco de pruebas, las auditorías bajaron el coste por ticket un 23 % de media; los autores piden tomarlo como ilustrativo ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
7. **Deja que el agente te diga qué sobra.** En ejecuciones desatendidas, dale una herramienta para informar de problemas con la tarea o el entorno: un fichero que falta, una credencial que no funciona. Esos informes destapan fallos del harness.

## Ver también

- [[cursos/harness-engineering/12-probar-y-evolucionar-el-harness]]: probar y evolucionar un harness real.
- [[blog/2026-10-26-auditar-tu-propio-harness]]: una auditoría contada en primera persona.
- [[harness/patrones]]: los patrones, antipatrones y reglas de la sección.
