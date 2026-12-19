---
titulo: Patrones y antipatrones del harness
descripcion: Lo que funciona y lo que conviene evitar al construir un harness, por ámbito y cada uno con su fuente, y las diez reglas de diseño que lo resumen.
estado: revision
creado: 2026-12-19
revisado: 2026-12-19
orden: 14
glifo: pares
tags: [harness, patrones, antipatrones, buenas-practicas]
relacionados: ["[[patrones/index]]", "[[harness/el-harness-caduca]]", "[[harness/anatomia]]", "[[problemas/el-modelo-ignora-instrucciones]]"]
consultas:
  - "errores frecuentes al montar el bucle de un agente"
  - "qué prácticas de harness recomienda Anthropic"
  - "estructura del harness que sobra con modelos nuevos"
---

Casi todos los patrones de esta página responden a cuatro carencias del modelo: contexto finito, falta de memoria entre sesiones, tendencia a darse por bueno y acceso sin acotar. Y casi todos caducan: «Every component in a harness encodes an assumption about what the model can't do on its own» ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). Un patrón útil con un modelo puede ser un antipatrón con el siguiente; la historia está en [[harness/el-harness-caduca]].

Cada fila lleva su fuente. Los patrones de diseño de agentes en general (encadenado, enrutado, orquestador y trabajadores…) están en [[patrones/index]]; aquí van los del harness.

## Patrones

### Contexto

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Divulgación progresiva | Mucho conocimiento en una ventana finita. La skill carga el nombre y la descripción al arrancar, el cuerpo cuando la tarea lo pide y los ficheros extra solo si hacen falta. | [Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) |
| Contexto just-in-time | Cargar datos que quizá no hagan falta. Guarda rutas, consultas o enlaces y carga el contenido al usarlo. | [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| Salida mínima, error grepeable | Logs que llenan la ventana. Pocas líneas en pantalla, el resto a un fichero, y `ERROR` con la causa en la misma línea. | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| Capa inyectada pequeña | Memoria que crece sin control. Lo que se carga en cada sesión es poco y el detalle va abajo, enlazado. Claude Code carga las primeras 200 líneas o 25 KB de `MEMORY.md`. | [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory), [How Claude remembers your project](https://code.claude.com/docs/en/memory.md) |
| Prefijo de estático a dinámico | Fallos de caché. Sistema y herramientas primero y los mensajes al final; lo que cambia va en los mensajes. | [Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/) |

Más en [[harness/contexto-y-memoria]].

### Herramientas

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Poka-yoke | Errores por argumentos ambiguos. En SWE-bench, la herramienta pasó a exigir rutas absolutas y el error desapareció. | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) |
| Herramientas por intención | Cadenas de llamadas que siempre van juntas. `schedule_event` en lugar de `list_users`, `list_events` y `create_event`. | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) |
| Errores que enseñan | El agente no sabe corregir la llamada. Mensajes que dicen qué cambiar, sin códigos opacos ni trazas. | [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) |
| Tool search con carga diferida | Definiciones que ocupan la ventana. Compensa con 10 o más herramientas o más de 10.000 tokens de definiciones, y recorta un 85 % los tokens de definiciones. | [Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use) |
| MCP como API de código | Resultados intermedios que pasan por el modelo. El agente escribe código que llama a los servidores y solo vuelve el resultado: de 150.000 a 2.000 tokens en un caso. | [Code execution with MCP](https://www.anthropic.com/research/code-execution-with-mcp) |
| Herramienta general con modelos fuertes | Herramientas estrechas que limitan. Una shell con interfaz simple; las estrechas ayudan a los modelos débiles, pero limitan a los fuertes. | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |

Más en [[harness/herramientas-mcp-skills]].

### Multiagente

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Orquestador con delegación completa | Subtareas que no se pueden prever. Cada subagente recibe objetivo, formato de salida, guía de herramientas y límites. | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Generador y evaluador separados | El agente se aprueba a sí mismo. Es más fácil calibrar un evaluador escéptico que volver autocrítico al generador. | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |
| Locks en git sin orquestador | Coordinar muchos agentes sin un canal propio. Cada uno reserva su tarea con un fichero de lock; si dos eligen la misma, git obliga al segundo a cambiar. | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |
| Oráculo de referencia | Todos los agentes chocan con el mismo bug. GCC como compilador de referencia para comparar y repartir el trabajo. | [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler) |

Más en [[harness/subagentes-y-multiagente]].

### Larga duración

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Inicializador y agente de código | Proyectos que no caben en una ventana. La primera sesión prepara `init.sh`, el progreso y la lista de funcionalidades; las demás hacen una cada vez. | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Lista JSON con `passes` | Declarar victoria antes de tiempo. El agente solo cambia el campo `passes`. JSON porque el modelo tiende menos a reescribirlo que un Markdown. | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Rutina de arranque | Adivinar qué pasó en la sesión anterior. `pwd`, `git log`, progreso y lista; después `init.sh` y una prueba de punta a punta. | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) |
| Sesión como registro de eventos | Un fallo del harness pierde el trabajo. La sesión vive fuera, solo se anexa; si el harness cae, otro retoma desde el último evento. | [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Marcador por fuente y libro mayor | Huecos o repeticiones en automatizaciones. Lee cada fuente desde donde lo dejaste y guarda el último estado de cada elemento. | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) |

Más en [[harness/tareas-largas]].

### Verificación

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Algo que devuelva pasa o falla | Un «hecho» que es solo una afirmación. «Give Claude something it can run that comes back pass or fail». | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) |
| Comprobación de cierre | Revisar en cada paso. Un hook `Stop` ejecuta tu script cuando el modelo quiere terminar; tras 8 bloqueos seguidos, Claude Code lo anula, y el tope se puede subir. | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md), [Hooks guide](https://code.claude.com/docs/en/hooks-guide.md) |
| Checks fuera del alcance del cambio | Tests que el propio cambio debilita. «If a change can modify the check that judges it, the check is broken». | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| Tope de rondas y una persona | Bucles de corrección sin fin. Tras tres rondas fallidas, Claude para y llama a una persona. | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| Guides y sensors | Solo orientar o solo comprobar. Controles antes de actuar (guides) y después (sensors), los computacionales primero. Lo propone Birgitta Böckeler. | [Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html) |

Más en [[harness/verificacion-y-evals]].

### Seguridad

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Contener primero en el entorno | Avisos que se aprueban sin leer. Sandbox, contenedor o VM limitan lo que el agente alcanza; el modelo se dirige después. | [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude) |
| Credenciales en una vault | Tokens robados desde el sandbox. El sandbox solo ve un marcador y el token real se añade al salir, hacia hosts permitidos. | [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/), [Scaling Managed Agents](https://www.anthropic.com/research/managed-agents) |
| Regla de dos | Una inyección que acaba en daño. En una sesión, como mucho dos de tres: entradas no fiables, sistemas sensibles o datos privados, y cambiar estado o comunicar hacia fuera. Es de Meta. | [Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/) |
| Cuarentena | Inyección desde contenido externo. Quien lee contenido no fiable no tiene privilegios; quien actúa solo ve resúmenes. | [A harness for every task](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/) |
| `deny` y `PreToolUse` para lo innegociable | Reglas del prompt que a veces se saltan. Las reglas `deny` valen en todos los modos, y un `PreToolUse` que deniega bloquea incluso en `bypassPermissions`. | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md), [Hooks guide](https://code.claude.com/docs/en/hooks-guide.md) |

Más en [[harness/seguridad]].

### Coste

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| `low` con reintentos en `high` | Pagar esfuerzo alto en tareas fáciles. ~97 % a ~0,17 USD por tarea frente a 95,3 % a 0,29 USD con todo en `high`, en un subconjunto de SWE-bench Pro. | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| Lectura voluminosa en un modelo barato | Gastar el modelo principal en leer. Búsquedas y logs, a subagentes con modelos más baratos; el principal decide y edita. | [Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/) |
| Tope de gasto | Tareas que se desbordan. `max_turns` y `max_budget_usd` en el Agent SDK: «Setting a budget is a good default for production agents». | [How the agent loop works](https://code.claude.com/docs/en/agent-sdk/agent-loop.md) |

Más en [[harness/costes]].

### Instrucciones

| Patrón | Qué resuelve y cómo | Fuente |
|---|---|---|
| Objetivo, motivos y criterio de «hecho» | Pasos fijos que limitan al modelo. Di qué quieres, por qué y cómo se comprueba, y deja que el modelo decida cómo. | [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) |
| Fichero de instrucciones como mapa | Manuales que nadie lee. OpenAI usa un `AGENTS.md` de unas 100 líneas que apunta a `docs/`. | [Harness engineering (OpenAI)](https://openai.com/index/harness-engineering) |
| Sección Gotchas | Repetir lo que el modelo ya sabe. En las skills del equipo de Claude Code, la lista de fallos reales es la parte de más señal. | [How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/) |
| Simplificación metódica | Piezas que sobran con el modelo nuevo. Quita una pieza cada vez y mide: una simplificación radical falló. | [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps) |

## Antipatrones

Cada uno con lo que pasa y qué hacer en su lugar. La fuente va en la descripción.

### Contexto

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Fichero de instrucciones hinchado | Más de 200 líneas gastan contexto y pueden reducir el cumplimiento ([How Claude remembers your project](https://code.claude.com/docs/en/memory.md)). | Menos de 200 líneas; el detalle, en ficheros enlazados o reglas por ruta. |
| Decir lo obvio | Describir en `CLAUDE.md` lo que Claude encuentra leyendo el repositorio ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). | Escribir solo lo que no puede deducir: comandos, trampas y decisiones. |
| Sesión que acumula tareas | Cada turno vuelve a leer todo lo anterior y el contexto se mezcla ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). | `/clear` entre tareas sin relación. |
| Registrar todo en memoria | Sonnet 3.7 escribió 413 ficheros en 225 carpetas y consiguió una medalla ([The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)). | Guardar solo lo que se ha comprobado que sirve. |

### Herramientas

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Espejo 1:1 de la API | Decenas de herramientas casi iguales: más herramientas no siempre dan mejor resultado ([Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)). | Pocas herramientas, por intención. |
| Todas las definiciones por adelantado | 58 herramientas de cinco servidores MCP ocupaban unos 55.000 tokens antes de empezar ([Introducing advanced tool use](https://www.anthropic.com/research/advanced-tool-use)). | Tool search: cargar solo las que hacen falta. |
| Respuestas con identificadores opacos | Identificadores técnicos que el agente tiene que interpretar en lugar de nombres ([Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)). | Devolver nombres y tipos con significado. |

### Multiagente

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Arquitectura que copia el organigrama | Un agente por departamento y traspasos que pierden información ([When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)). | Un agente con skills; subagentes solo ante una degradación medida. |
| Mandato de delegar | En un experimento con antipatrones plantados por los autores, subió el coste por ticket un 55 % ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). | Quitar el mandato y delegar solo cuando haya un motivo medido. |
| Delegación vaga | Con instrucciones vagas, varios subagentes duplicaron el mismo trabajo ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). | Objetivo, formato de salida, guía de herramientas y límites. |
| Multiagente con mucho contexto compartido | No compensa en tareas con muchas dependencias entre agentes, como la mayoría de las de programación ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). | Un solo agente. |

### Larga duración

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| One-shotting | Intentar la app entera de una vez agota el contexto a medias ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). | Una funcionalidad por sesión. |
| Estado solo en la conversación | Lo que no está en un fichero, en git o en un registro de eventos se pierde al compactar o reiniciar ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). | Progreso, lista de funcionalidades y commits. |
| Ventana fija de tiempo | Leer «las últimas 24 horas» acaba repitiendo u omitiendo elementos ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)). | Un marcador por fuente. |
| Fallo silencioso como «nada nuevo» | Una fuente que no se pudo leer parece un día tranquilo ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)). | Informar de la fuente como ilegible. |

### Verificación

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| El generador se juzga a sí mismo | «Out of the box, Claude is a poor QA agent»: los agentes se alaban aunque el resultado sea mediocre ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)). | Un evaluador separado y escéptico. |
| El cambio edita su propio check | Al auditar los tests portados a Rust aparecieron más de 100 aserciones debilitadas ([Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust)). | Checks fuera del alcance del cambio. |
| «Hecho» con tests unitarios o `curl` | Claude marcaba como hechas funcionalidades que no funcionaban de punta a punta ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). | Probar como un usuario, con automatización de navegador. |
| Reintentar el test inestable | Reintentarlo, esperar o saltarlo esconde el fallo. | Ninguno se reintenta: si no se conoce la causa, se borra y se documenta ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). |
| Revisión sin límite de rondas | Un PR pasó más de cincuenta rondas de agente y revisor en una noche, persiguiendo sobre todo código antiguo ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)). | Tres rondas y luego una persona. |
| Revisor en cada llamada | Subió el coste por ticket un 89 % sin mejorar la precisión, con antipatrones plantados por los autores ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). | Una comprobación al final, con un verificador real. |

### Seguridad

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Pedir permiso para todo | Los usuarios aceptan el 93 % de los avisos y el aviso deja de filtrar ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). | Sandbox o auto mode. |
| Seguridad solo en el prompt | El modelo lee las instrucciones, pero nada le obliga a cumplirlas. «The deterministic boundary is what gets hit when everything probabilistic misses» ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). | Hooks, reglas `deny` y sandbox. |
| Tokens dentro del sandbox | En un red team interno, Claude Code completó 24 de 25 intentos de sacar `~/.aws/credentials` ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). | Vault y proxy fuera del sandbox. |
| La allowlist como filtro de confianza | `api.anthropic.com`, permitido en el sandbox, sirvió para subir ficheros a la cuenta de un atacante ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). | Revisar qué permite hacer cada destino. |

### Coste

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Marca de tiempo en el prompt de sistema | Una marca de tiempo detallada en el prompt de sistema estático rompió la caché de Claude Code ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)). | Lo variable, al final, en los mensajes. |
| Cambiar modelo o herramientas a mitad de sesión | Se invalida la caché de todo lo que viene detrás ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)). | Fijarlos al inicio; otro modelo, en un subagente. |
| Cambiar valores por defecto sin evals | Bajar el esfuerzo por defecto de Claude Code de `high` a `medium` lo degradó y se revirtió ([An update on recent Claude Code quality reports](https://www.anthropic.com/research/april-23-postmortem)). | Medir coste por tarea terminada, con evals delante. |

### Instrucciones

| Antipatrón | Qué pasa | En su lugar |
|---|---|---|
| Énfasis en mayúsculas | «IMPORTANT», «MUST» o «CRITICAL» son una señal de esfuerzo sin calibrar ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Si añades énfasis y la regla sigue sin cumplirse, esa línea pertenece a un hook ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). | `effort` para cuánto trabaja; hook o `deny` para lo innegociable. |
| Railroading | Escribir cada paso de algo que el modelo ya sabe hacer ([How we use skills](https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/)). | Objetivo y restricciones. |
| Rituales | «Be extra careful» subió el coste por ticket un 11 %, y repetir consultas, un 23 % sin mejorar la precisión ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). | Quitarlos y medir. |

## Diez reglas de diseño

1. Empieza por lo más simple y añade complejidad solo cuando haga falta ([Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)).
2. Trata cada componente como una suposición que caduca y revísalo con cada modelo ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)).
3. Da objetivo, motivos y criterio de «hecho» en lugar de pasos ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)).
4. Lo que deba cumplirse siempre va en un hook o una regla `deny`, no en el prompt ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
5. Contén primero en el entorno y dirige después en el modelo ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)).
6. Da al agente algo que pueda ejecutar y que devuelva pasa o falla ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)).
7. Que un cambio nunca pueda modificar el check que lo juzga ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)).
8. Guarda el estado fuera de la ventana: ficheros, git o un registro de eventos ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
9. Mantén estable el prefijo: no cambies herramientas ni modelo a mitad de sesión ([Prompt caching is everything](https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/)).
10. Reserva el multiagente para tareas de alto valor: gasta unas 15 veces los tokens de un chat ([How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)).

## Ver también

- [[harness/galeria]]: los harnesses reales de donde salen muchos de estos patrones.
- [[harness/el-harness-caduca]]: cómo un patrón se vuelve antipatrón.
- [[problemas/el-modelo-ignora-instrucciones]]: qué revisar antes de subir el tono.
- [[patrones/index]]: los patrones de diseño de agentes.
