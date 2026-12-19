# Verificación de fuentes · sección /harness/

Comprobación página a página (diciembre de 2026) de cada cifra y afirmación que usa la portada /harness/ y la tarjeta de /disciplinas/. Cada fuente se abrió y se leyó entera; donde la herramienta solo resumió una parte, se indica. **Regla aplicada:** si la página no dice la cifra, la cifra no se publica; si la dice con matices, el texto de la web recoge el matiz.

Leyenda: ✓ confirmada tal cual · ≈ confirmada con matiz (se reformula) · ✗ no está en la fuente (se quita o se cambia de fuente).

## Cambios respecto a la maqueta y al informe

| Dato (maqueta) | Estado | Qué dice la fuente | Qué publica la web |
|---|---|---|---|
| 1,62 / 11,20 USD «por sesión» de 40 turnos (claude.dev, *What a task costs on Opus 5.5*) | ≈ | «With 90% read from cache, the input costs about $1.62» / «$11.20 if none come from cache»; «The token counts are illustrations» | Coste **de entrada** de una tarea **ilustrativa** de 40 turnos |
| ~83 % de acciones excesivas detectadas (auto mode) | ≈ | «The 17% false-negative rate on real overeager actions is the honest number» (n=52) | 17 % de falsos negativos |
| BYO Harness «Build Your Own Harness», 20 capítulos | ≈ | Título: «Build Your Own Coding Agent»; «20 lessons, in four chapters»; «Built with <3 by BettaTech» | Nombre real, 20 lecciones, BettaTech |
| ~100 tokens por skill (skills de Claude Code) | ✗ | El post no da cifra de tokens | Se sustituye por los tres niveles de carga (*Equipping agents with Agent Skills*) |
| «Los modelos recientes sobreaplican IMPORTANT/MUST» (*New rules of context engineering*) | ✗ en esa fuente | Lo dice *Best practices for Claude Code*: «piling on emphasis mostly makes Claude over-apply the rule» | Cambio de fuente |
| 2,6x de contexto por petición (*Prompt caching is everything*) | ✗ en esa fuente | Lo dice claude.com, *Coding sessions are longer and use more context* (marzo–septiembre de 2026) | Cambio de fuente |
| −85 % con tool search «de ~55K a ~8,7K» | ≈ | «85% reduction in token usage»; 55K son 58 herramientas y 8,7K el total con Tool Search, no un antes/después | Solo el −85 % |
| Unhobbling: +89 / +55 / +23 / +11 % «sin ganar precisión» | ≈ | Solo +89 % y +23 % dicen «sin mejora»; +55 % y +11 % solo hablan de coste. «We planted these patterns ourselves, so treat this as illustrative» | Nota: antipatrones plantados por los autores; cifras ilustrativas |
| Un mandato de delegar subió ~55 % el coste (*When to fold subagents*) | ✗ en esa fuente | Está en *Unhobbling agent harnesses* | Cambio de fuente |
| «Empieza con un bucle» (*When to fold subagents*) | ✗ literal | «a single agent with skills frequently outperformed both»; un cliente midió su bucle único «roughly 2x faster» | Se cita lo que dice |
| Quien hace no juzga (verificación) | ✗ literal | «If a change can modify the check that judges it, the check is broken»; tras tres rondas fallidas, «Claude stops and brings in a human» | Se cita lo que dice |
| Timeout fijo de 30 s = 403 llamadas (FreeHand) | ✗ | No aparece ni en el README ni en docs/benchmarks.md | **Se quita** el antipatrón; entra «Todas las definiciones por adelantado» (*Advanced tool use*) |
| Poka-yoke: «edición solo con coincidencia única» | ✗ | *Building effective agents*: «we changed the tool to always require absolute filepaths» | Solo rutas absolutas |
| Sandbox de Bash como límite de red | ≈ | *Bash sandboxing overview*: escritura en la carpeta del proyecto; avisa antes de conectar a sitios no permitidos; «Bash sandboxing isn't a security boundary» | G4 lo dice así |
| `Bash(git push --force:*)` | ≈ | La sintaxis `:*` existe; el ejemplo exacto no | Se mantiene en la traza simulada |
| La herramienta think «a retirar» | ≈ | *Unhobbling*: «dedicated think tools became unnecessary in most cases» | Se cita así |
| Opus 4.5 «eliminó» la context anxiety | ≈ | «Opus 4.5 largely removed that behavior» | «en gran parte» |
| Vault + proxy en Managed Agents | ≈ | Vault fuera del sandbox para tokens OAuth de MCP; para git el token se cablea al iniciar | Se habla de MCP |
| Claude Code: «deny gana en cualquier modo» | ✓ en *Best practices* | «`deny` rules hold in every permission mode, including auto and `bypassPermissions`» | Fuente: Best practices |
| /goal = comprobación única al final | ≈ | /goal comprueba tras cada turno; el hook Stop corre al terminar el turno | Patrón descrito con el hook Stop |
| Sesión «fregadero» | ≈ | No usa el término; sí: «/clear between unrelated tasks» y «after two failed corrections run /clear» | Se describe sin el término |
| FreeHand «sin compactación» | ≈ | Compactación automática opcional y apagada por defecto | «apagada por defecto» |
| goose: «recipes compartibles» | ✓ en su documentación | goose-docs.ai: «Share your recipe…»; el README no lo explica | Fuente: documentación de goose |
| Codex: modos de sandbox, auto_review, AGENTS.md | ✓ en su documentación | learn.chatgpt.com (docs de Codex); el README de GitHub no lo dice | Fuente: documentación de Codex |
| opencode: gana la última regla | ✓ en su documentación | opencode.ai/docs/permissions: «The last matching rule wins» | Fuente: documentación de opencode |

## Confirmadas tal cual

- *Effective context engineering* (29-09-2025): «the smallest possible set of high-signal tokens».
- *Demystifying evals* (09-01-2026): «20-50 simple tasks drawn from real failures»; pass^k.
- *Advanced tool use* (24-11-2025): Opus 4.5 de 79,5 % a 88,1 % con Tool Search; usar con «10+ tools» o «>10K tokens».
- *Code execution with MCP* (04-11-2025): 150.000 → 2.000 tokens, 98,7 %.
- *Multi-agent research system* (13-06-2025): +90,2 % sobre Opus 4 solo; ~4x y ~15x tokens frente a un chat; 3-5 subagentes en paralelo; tareas vagas → trabajo duplicado.
- *Writing effective tools* (11-09-2025): `schedule_event` en vez de `list_users` + `list_events` + `create_event`.
- *Building effective agents* (19-12-2024): la solución más simple; augmented LLM; poka-yoke con rutas absolutas.
- *Equipping agents with Agent Skills* (16-10-2025): divulgación progresiva en tres niveles.
- *Components of agent memory* (06-11-2026): Sonnet 3.7, 413 ficheros en 225 carpetas, una medalla.
- *Harness design for long-running apps* (24-03-2026): solo 20 min / 9 USD; harness completo 6 h / 200 USD; V2 3 h 50 min / 124,70 USD; «every component in a harness encodes an assumption about what the model can't do on its own»; sprints retirados con Opus 4.6.
- *Scaling Managed Agents* (08-04-2026): cerebro y manos desacoplados; las suposiciones «can go stale as models improve».
- *How we contain Claude* (25-05-2026): 24 de 25 exfiltraciones; allowlist de api.anthropic.com en Claude Cowork; «Design for containment at the environment layer first».
- *Beyond permission prompts* (20-10-2025): −84 % de avisos de permiso; bubblewrap y Seatbelt.
- *Building a C compiler* (05-02-2026): 16 agentes sin orquestador, locks en git, GCC como oráculo, ~2.000 sesiones, algo menos de 20.000 USD; salida mínima y `ERROR` grepeable.
- *The «think» tool* (20-03-2025): tau-bench aerolínea, pass^5 de 0,100 a 0,340 (tabla).
- *Claude Code best practices* (18-04-2025, ya no se mantiene): «adding emphasis with "IMPORTANT" or "YOU MUST"» para mejorar el cumplimiento.
- *Migrating our Messages API to Rust* (25-11-2026): más de 100 aserciones debilitadas.
- *Coding sessions are longer…* (24-09-2026): 2,6x de contexto por petición.
- *Unhobbling agent harnesses* (08-12-2026): objetivo, motivos y criterio de fin; evitar boosters.
- *Prompt caching is everything* (30-04-2026): estático primero; cambiar herramientas invalida la caché; marca de tiempo.
- *New rules of context engineering* (24-07-2026): «We removed over 80% of Claude Code's system prompt… with no measurable loss on our coding evaluations».
- *How we use skills* (03-06-2026): Gotchas; «Avoid railroading Claude».
- *How the Claude Code team thinks about verification* (16-11-2026): hasta 10 puntos con un grader de rúbrica (generación de ficheros estructurados).
- *How the Claude Code team does code review* (15-10-2026): más de 50 rondas en una noche; ~59 % código antiguo.
- *Which Claude model should you build with?* (09-11-2026): `low` con reintentos en `high`, ~97 % a ~0,17 USD frente a 95,3 % a 0,29 USD (subconjunto de SWE-bench Pro).
- *Building effective agent automations* (08-10-2026): marcador `$SLACK_BOT_TOKEN`; fallo de lectura como «nothing new».
- *A harness for every task* (02-06-2026): patrón de cuarentena.
- *When to fold subagents* (22-10-2026): arquitectura que copia el organigrama; bucle único ~2x más rápido.
- *Seeing like an agent* (10-04-2026): ~20 herramientas en Claude Code.
- Docs de Claude Code: memoria (<200 líneas; MEMORY.md 200 líneas o 25 KB con auto memory), hooks (8 bloqueos del Stop, deny de PreToolUse en bypass, exit 2), permisos (deny → ask → allow; `Read(./.env)`), Agent SDK (`max_turns`, `max_budget_usd`, «a good default for production agents»).
- FreeHand (README): una herramienta `bash`, ~200 palabras, medidor por turno, sin sandbox; Terminal-Bench 4: Opus 5.5 61,9 % (3,38 USD) frente a 54,9 % (4,91 USD) de Claude Code; Sonnet 5.5 34,9 % frente a 41,6 %. **Cifras del README, sin verificación independiente.**
- *Are Harnesses Worth the Cost?* (Naresh Jain, 13-10-2026): GPT-6 Luna de 3/10 a 10/10; GPT-6 Sol 10/10 en ambos, ~0,41 frente a ~2,68 USD (estimación equivalente de API; 10 ejecuciones por modelo).
- *Harness engineering for coding agent users* (Birgitta Böckeler, 02-04-2026): guides y sensors.
- OpenAI, *Harness engineering* (11-02-2026): AGENTS.md de ~100 líneas como mapa; linters propios.
- LangChain, *Improving Deep Agents with harness engineering*: 52,8 → 66,5 en Terminal-Bench 2.0 con el modelo fijo (URL nueva tras redirección 301).
- mini-swe-agent: «some 100 lines of python for the agent class»; solo bash; >74 % en SWE-bench Verified.

## Ampliación del 19-12-2026: cifras generales y «El harness caduca»

- *Best practices for Claude Code* (docs): «piling on emphasis mostly makes Claude over-apply the rule»; tabla «What you can stop doing» con siete filas (transcritas en el-harness-caduca).
- *Octoverse 2026* (GitHub, 28-10-2026): >40 % de PR iniciados por agente en septiembre (17 % en marzo; 110 M ese mes); PR con agente fusionados en dos semanas 90 % frente a ~86 %; 8x commits en repos nuevos con fichero de configuración de agente; 55 % de usuarios mensuales de Copilot con funciones agénticas (35 % un año antes). La señal de agente es «a floor».
- *Stack Overflow Developer Survey 2026* (06-10-2026): >30.000 respuestas; 73 % de usuarios de asistentes o agentes de código los usan a diario; 66 % de usuarios de IA usan agentes de código.
- *Agents on a leash* (Stack Overflow, 27-05-2026): 1.100 respuestas, finales de abril; 59 % usa agentes en el trabajo (31 % en 2025); 63 % rara vez o nunca en piloto automático; 60 % bloquea cambios no aprobados; 68 % prefiere un solo agente.
- *DORA 2025* (Google): casi 5.000 respuestas; 90 % usa IA; mediana de dos horas al día; confianza «a little» 23 % y «not at all» 7 %.
- *Two Years of MCP Builders* (24-11-2026): «our SDKs just crossed 5 billion total downloads, and more than 4.5 billion of those came in the past year».
- *AAIF turns one* (09-12-2026): 49 → 310 miembros; 3 → 10 proyectos; encuesta de miembros: 51 % en producción a escala, 89 % usa o evalúa MCP.
- *METR* (20-11-2026): duplicación cada 3,61 meses (IC 95 % 2,08–4,94) en TH1.1+TH2; tendencia anterior de TH1.1, 105 días; ~1 h en marzo de 2025 (Sonnet 3.7); TH1.1 saturado (tareas de hasta 30 h); hasta 27 h en la parte verificable de TH2.
- *Terminal-Bench 2.0* (leaderboard renderizado con Playwright el 19-12-2026): Claude Opus 4.6 con 9 agentes de 58,0 % (Claude Code, ±2,9) a 76,4 % (Meta-Harness, ±2,4); Crux sin margen; GPT-5.3-Codex con 9 agentes de 64,7 % a 78,4 %.
- *We removed 80% of our agent's tools* (Vercel, 22-12-2025): 17 herramientas en el código → ExecuteCommand + ExecuteSQL; 5 consultas: 274,8 → 77,4 s, 4/5 → 5/5, ~102k → ~61k tokens, ~12 → ~7 pasos; Claude Opus 4.5.
- *Lessons from Building Manus* (18-07-2025): «rebuilt our agent framework four times».
- LangChain, *Improving Deep Agents*: «As models improve, these guardrails will likely be unnecessary».
- *Seeing like an agent* (10-04-2026): RAG con base vectorial → Grep; TodoWrite con recordatorios cada 5 turnos → Task (con Opus 4.5).
- *The new rules of context engineering* (24-07-2026): ejemplos → interfaces; todo por adelantado → divulgación progresiva; memoria en CLAUDE.md → memoria automática.
- *Rethinking Claude Code best practices* (Lydia Hallie, 16-12-2026): auto mode por defecto desde agosto; tabla «What we used to do / What does it now»; `/doctor prompt-audit`.
- *Unhobbling agent harnesses*: lista completa de antipatrones; 6.000 tokens → 41 % de los cinco últimos tickets frente al 100 % con 40.000; auditorías −23 % de coste (ilustrativo).
- *Anthropic Economic Index* (28-04-2025): 500.000 interacciones; 79 % automatización en Claude Code frente a 49 % en Claude.ai.
- *The Bitter Lesson* (Sutton, 13-03-2019): solo disponible por `http`.
