---
titulo: Benchmarks y adopción
descripcion: Qué miden los benchmarks de agentes y por qué siempre miden también el harness. Terminal-Bench, SWE-bench Pro, pass^k, el ruido de la infraestructura y los datos públicos de adopción, con cómo leer cada cifra.
estado: revision
creado: 2026-12-16
revisado: 2026-12-19
orden: 12
glifo: barras
tags: [harness, benchmarks, evals, adopcion]
relacionados: ["[[docs/evals/03-benchmarks-publicos]]", "[[glosario/contaminacion-de-benchmark]]", "[[radar/2026-10-24-swe-bench-verified-retirado]]", "[[glosario/pass-k]]"]
consultas:
  - "por qué el mismo modelo saca notas distintas en un benchmark"
  - "qué benchmark mirar para agentes de código"
  - "cuánto se usan los agentes de código en la práctica"
  - "estadísticas de uso de agentes de programación en 2026"
---

Cuando lees «el modelo X saca tanto en el benchmark Y», lo que se midió es un sistema: modelo, harness e infraestructura. Al evaluar un agente se evalúan juntos el modelo y el harness ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Esta página resume qué miden los benchmarks de agentes desde el punto de vista del harness y qué datos públicos hay sobre adopción. El mapa completo de benchmarks está en [[docs/evals/03-benchmarks-publicos]].

## El harness mueve la cifra

| Qué cambió | Benchmark | Efecto | Fuente |
|---|---|---|---|
| Solo el harness, mismo modelo | Terminal-Bench 2.0 | 52,8 % → 66,5 % | [LangChain](https://www.langchain.com/blog/improving-deep-agents-with-harness-engineering) |
| Solo CPU y RAM del contenedor | Terminal-Bench 2.0 | 6 puntos entre la configuración con más y con menos recursos (p < 0,01) | [Anthropic](https://www.anthropic.com/engineering/infrastructure-noise) |
| Harness mínimo frente a Claude Code, con Opus 5.5 | Terminal-Bench 4 | 61,9 % frente a 54,9 % (cifra de los autores) | [Freehand](https://github.com/microsoft/FreeHand) |
| El mismo par, con Sonnet 5.5 | Terminal-Bench 4 | 34,9 % frente a 41,6 % | [Freehand](https://github.com/microsoft/FreeHand) |
| Nueve harnesses con Claude Opus 4.6 | Terminal-Bench 2.0 | Del 58,0 % al 76,4 %, con márgenes de ±2,4 a ±2,9 puntos | [Leaderboard](https://www.tbench.ai/leaderboard/terminal-bench/2.0), consultado el 19-12-2026 |
| Nueve harnesses con GPT-5.3-Codex | Terminal-Bench 2.0 | Del 64,7 % al 78,4 % | [Leaderboard](https://www.tbench.ai/leaderboard/terminal-bench/2.0), consultado el 19-12-2026 |
| Tool search activado, Opus 4.5 | Evals internas de MCP | 79,5 % → 88,1 % | [Anthropic](https://www.anthropic.com/research/advanced-tool-use) |

La lectura conjunta: un harness distinto puede valer más que un modelo distinto, y el efecto cambia de signo según el modelo. Por eso una tabla que compara modelos con harnesses distintos compara sistemas, no modelos.

## Los benchmarks que más se citan para agentes

| Benchmark | Qué mide | Lo que tienes que saber |
|---|---|---|
| Terminal-Bench 2.0 | Tareas realistas en una terminal | Muy sensible a los recursos del contenedor ([Anthropic](https://www.anthropic.com/engineering/infrastructure-noise)) |
| SWE-bench Pro | Issues largos de software, a menudo multiarchivo | OpenAI lo recomienda como sustituto de SWE-bench Verified |
| SWE-bench Verified | Issues reales de Python con tests | OpenAI dejó de reportarlo en febrero de 2026: al menos el 59,4 % de los problemas auditados tienen tests que rechazan soluciones correctas, y los modelos frontera reproducían el arreglo original ([OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)) |
| τ-bench | Conversaciones con herramientas y políticas de negocio | De aquí viene pass^k: acertar las k veces |
| Horizonte temporal de METR | Duración de las tareas humanas que el modelo completa al 50 % | Se ha duplicado aproximadamente cada siete meses desde 2019 ([Kwa et al.](https://arxiv.org/abs/2503.14499)). En noviembre de 2026, con sus pruebas actuales, cada ~3,6 meses, y los modelos llegan a 27 horas en la parte verificable ([METR](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)) |

Detalle de cada uno y de su contaminación: [[docs/evals/03-benchmarks-publicos]] y [[glosario/contaminacion-de-benchmark]].

## Cómo leer una cifra

Las cinco preguntas que conviene hacerse antes de creerse una tabla:

1. **¿Con qué harness?** Una cifra del propio laboratorio con su harness no es comparable con otra medida con uno genérico.
2. **¿Cuántos intentos y qué métrica?** pass@1, pass@k o [[glosario/pass-k|pass^k]]. Para producción importa pass^k.
3. **¿Qué conjunto?** Público, verificado o reservado; y cuánto tiempo lleva en internet.
4. **¿Supera el ruido?** Anthropic pide desconfiar de diferencias de menos de 3 puntos mientras la configuración no esté documentada y sea la misma ([Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise)).
5. **¿Se parece a tu tarea?** Un benchmark de terminal no dice nada de tu agente de soporte.

> [!aviso] Cifras de autor
> Las cifras de FreeHand vienen de su README y no tienen verificación independiente. Las de un laboratorio sobre su propio producto, tampoco. No son falsas por eso, pero léelas como lo que son.

## Adopción: lo que dicen los datos públicos

Hay tres tipos de datos de adopción, y cada uno tiene su sesgo: encuestas, telemetría de plataformas y lo que los laboratorios publican sobre sí mismos.

### Encuestas

| Dato | Cifra | Fuente |
|---|---|---|
| Usuarios de IA que usan agentes de código | 66 %; el 73 % de quienes usan asistentes o agentes de código los usa a diario | [Stack Overflow, Developer Survey 2026](https://stackoverflow.blog/2026/10/06/the-results-of-the-2026-developer-survey-are-here/) (más de 30.000 respuestas) |
| Profesionales que usan agentes en el trabajo | 59 %, frente al 31 % de la encuesta de 2025 | [Agents on a leash](https://stackoverflow.blog/2026/05/27/agents-on-a-leash-agentic-ai-remains-mostly-monitored-at-work/) (1.100 respuestas, abril de 2026) |
| Prefieren un solo agente a configuraciones multiagente | 68 % | Ídem |
| Rara vez o nunca dejan al agente en piloto automático | 63 % | Ídem |
| Impiden al agente cambiar sistemas sin aprobación | 60 % | Ídem |
| Profesionales del software que usan IA | 90 %, con una mediana de dos horas al día; el 30 % confía poco o nada en lo que produce | [DORA 2025](https://blog.google/innovation-and-ai/technology/developers-tools/dora-report-2025/) (casi 5.000 respuestas) |
| Miembros de la AAIF con IA agéntica en producción a escala | 51 %; el 89 % usa o evalúa MCP | [AAIF turns one](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents) (encuesta a sus miembros) |

### Telemetría y recuentos

| Dato | Cifra | Fuente |
|---|---|---|
| Pull requests de GitHub que empiezan con el borrador de un agente | Más del 40 % en septiembre de 2026 (110 millones ese mes), frente al 17 % en marzo | [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) |
| PR con agente fusionados en dos semanas | 90 % en septiembre, frente a ~86 % de los PR sin agente detectado | Ídem |
| Repos nuevos con un fichero de configuración de agente | Ocho veces más commits de media que los que no lo tienen | Ídem |
| Usuarios mensuales de Copilot que usan funciones agénticas | 55 %, frente al 35 % de un año antes | Ídem |
| Descargas de los SDK de MCP | Más de 5.000 millones; más de 4.500 millones en el último año | [Two Years of MCP Builders](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/) |
| Miembros de la Agentic AI Foundation | De 49 a 310 organizaciones en un año; de 3 a 10 proyectos | [AAIF turns one](https://aaif.io/blog/aaif-turns-one-the-people-building-the-internet-of-agents) |
| Proyectos abiertos que usan `AGENTS.md` | Más de 60.000 | [agents.md](https://agents.md/) |
| Conversaciones de automatización (la IA hace la tarea) | 79 % en Claude Code frente al 49 % en Claude.ai, sobre 500.000 interacciones de abril de 2025 | [Anthropic Economic Index: AI's impact on software development](https://www.anthropic.com/research/impact-software-development) |

### Lo que Anthropic publica sobre sus equipos

| Dato | Cifra | Fuente |
|---|---|---|
| Código del equipo de Claude Code escrito y revisado por Claude | ~90 % | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) |
| PRs de Claude Code y las apps de Claude | Se duplicaban cada ~45 días (junio a octubre de 2026) | [Our PRs doubled every 45 days](https://claude.dev/blog/our-prs-doubled-every-45-days/) |
| Reverts por cada 1.000 cambios, mismo periodo | De 4,9 a 1,6 | [Our PRs doubled every 45 days](https://claude.dev/blog/our-prs-doubled-every-45-days/) |
| Contexto por petición en Claude Code | ×2,6 entre marzo y septiembre de 2026 | [Coding sessions are longer and use more context](https://claude.com/blog/claude-opus-5-5-built-for-coding-sessions-that-use-more-context) |

Que los reverts bajaran mientras se multiplicaban los cambios es el argumento de Anthropic a favor de la verificación automática ([[harness/verificacion-y-evals]]).

> [!aviso] Cómo leer una cifra de adopción
> Las encuestas de Stack Overflow responden sus lectores, que se apuntan solos; la de la AAIF, sus propios miembros. GitHub cuenta lo que detecta, así que su cifra de agentes es un suelo, y los ocho commits de más de los repos con fichero de agente son una correlación, no una causa. Las cifras de un laboratorio sobre su producto no tienen verificación independiente. Ninguna es falsa por eso; léelas como lo que son.

## Tus evals antes que el leaderboard

Un benchmark responde «¿qué merece la pena probar?». La pregunta «¿qué uso?» solo la responden tus evals, con tu harness y tu infraestructura: entre 20 y 50 tareas sacadas de fallos reales, varias ejecuciones por tarea y coste junto a la tasa de acierto ([Demystifying evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). Cómo montarlas: [[docs/evals/01-disenar-evals]].

## Ver también

- [[harness/que-es]]: más casos en los que el harness movió el resultado.
- [[radar/2026-10-24-swe-bench-verified-retirado]]: la retirada de SWE-bench Verified en dos minutos.
- [[disciplinas/evals]]: la disciplina de medir.
