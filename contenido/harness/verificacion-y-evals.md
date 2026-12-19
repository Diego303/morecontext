---
titulo: Verificación y evals en el harness
descripcion: Un harness vale lo que valen sus comprobaciones. Graders, pass^k, guides y sensors, cómo verifica el equipo de Claude Code, el verificador separado del autor y cuándo una revisión de más solo encarece.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 8
glifo: podio
tags: [harness, verificacion, evals, revision-de-codigo]
relacionados: ["[[disciplinas/evals]]", "[[disciplinas/verificar-antes-de-dar-por-hecho]]", "[[docs/evals/01-disenar-evals]]", "[[roadmap/80-evals/index]]", "[[glosario/guias-y-sensores]]"]
consultas:
  - "el agente dice que los tests pasan y no es verdad"
  - "cómo comprobar el trabajo de un agente antes de aceptarlo"
  - "revisor automático que entra en bucle infinito"
  - "medir si un cambio en el harness mejora o empeora"
---

Un harness vale lo que valen sus comprobaciones. Anthropic lo vio al migrar su Messages API a Rust: al auditar los tests portados aparecieron más de 100 aserciones debilitadas ([Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust)). Esta página distingue dos cosas: la **verificación** dentro del bucle, que decide si un cambio está hecho, y las **evals**, que deciden si el harness entero funciona.

## La regla que todo lo resume

«Give Claude something it can run that comes back pass or fail» ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Y que no sea una afirmación: pide el comando ejecutado después del último cambio y su salida. Es la forma de trabajar de [[disciplinas/verificar-antes-de-dar-por-hecho]].

```bash title="Hecho = comando ejecutado después del último cambio"
$ pnpm test && pnpm build
```

En Claude Code tienes cuatro sitios donde ponerla: el prompt, `/goal`, un hook `Stop` que bloquea el final del turno y `/code-review` en un subagente que no vio la conversación ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). El hook `Stop` deja de bloquear tras 8 bloqueos seguidos, un tope que se puede subir ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)).

## Quien hace no juzga

Los agentes se alaban a sí mismos aunque el resultado sea mediocre, y es más fácil calibrar un evaluador escéptico que volver autocrítico al generador ([Harness design for long-running apps](https://www.anthropic.com/research/harness-design-long-running-apps)). El evaluador de ese harness, al principio, veía bugs reales, se convencía de que no eran graves y aprobaba; se calibró leyendo sus logs.

La regla del equipo de Claude Code va más allá: «If a change can modify the check that judges it, the check is broken» ([How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/)). Sus prácticas:

- Una skill `verify` rápida y fiable que Claude ejecuta antes de hacer commit.
- Ningún test inestable se reintenta, se duerme ni se salta: si no se conoce la causa, se borra y se documenta.
- Tras tres rondas fallidas, Claude para y llama a una persona.
- Un grader de rúbrica separado dio hasta 10 puntos más de éxito que un bucle estándar, en pruebas internas de generación de ficheros estructurados.

## Guides y sensors

Birgitta Böckeler clasifica los controles del harness en **guides**, que orientan antes de actuar (instrucciones, skills, ejemplos), y **sensors**, que observan después (tests, linters, revisores). Cada uno puede ser computacional (determinista, de milisegundos a segundos) o inferencial (otro modelo: lento, caro y no determinista). Recomienda los computacionales primero ([Harness engineering for coding agent users](https://martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)). Más en [[glosario/guias-y-sensores]].

| | Computacional | Inferencial |
|---|---|---|
| **Guide** (antes) | Plantillas, tipos, esquemas | `CLAUDE.md`, skills |
| **Sensor** (después) | Tests, linters, build | Revisor con un modelo, juez con rúbrica |

## Revisión: cuántas rondas

Revisar también tiene un coste. En un experimento con antipatrones plantados por los propios autores, un revisor en cada llamada a herramienta subió el coste por ticket un 89 % sin mejorar la precisión ([Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/)). Y un PR de Claude Code pasó más de cincuenta rondas de agente y revisor en una noche, persiguiendo sobre todo código antiguo; el equipo limitó las rondas a tres ([How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)).

No contradice lo anterior: verificar sigue siendo obligatorio, pero **una vez, al final y con un verificador real**.

## Evals: si el harness entero funciona

Al evaluar un agente se evalúan juntos el modelo y el harness ([Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)). La guía de Anthropic:

- **Empieza pronto, con 20 a 50 tareas** sacadas de fallos reales.
- **Califica el resultado, no el camino**, con graders de código cuando se pueda, un modelo cuando haga falta flexibilidad y personas para calibrar.
- **Repite cada tarea.** pass@k mira si acierta alguna de k veces; **pass^k**, si acierta todas, que es lo que importa en producción. Con un 75 % por intento, pass^3 baja a ~42 %.
- **Lee transcripciones** antes de fiarte de un grader.

```python title="pass^k frente a pass@k"
p = 0.75          # éxito por intento
k = 3
pass_hat_k = p ** k                 # 0,42: acierta las 3 veces
pass_at_k = 1 - (1 - p) ** k        # 0,98: acierta alguna vez
```

Las fuentes no coinciden en el tamaño inicial: 20 a 50 tareas para Anthropic en general, unos 10 casos de referencia en el artículo sobre plegar subagentes ([When to fold subagents](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)). Empieza por lo que puedas mantener. Cómo diseñarlas: [[docs/evals/01-disenar-evals]] y [[roadmap/80-evals/02-conjunto-de-prueba]]; jueces con modelo, en [[docs/evals/02-modelo-como-juez]].

> [!aviso] Diferencias pequeñas, con cuidado
> En Terminal-Bench 2.0, cambiar solo CPU y RAM movió el resultado 6 puntos con el mismo modelo. Anthropic pide desconfiar de diferencias de menos de 3 puntos si la infraestructura no está documentada ([Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/engineering/infrastructure-noise)). Más en [[harness/benchmarks-y-adopcion]].

## Reglas accionables

- Da al agente algo que devuelva pasa o falla antes de dejarlo solo.
- Prohíbe que el agente edite los tests o los checks que lo juzgan.
- Prueba de punta a punta como un usuario, no solo con tests unitarios ([Effective harnesses](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).
- Limita las rondas de revisión y escala a una persona.
- Graders deterministas primero; jueces con modelo solo para lo semántico.
- Convierte cada incidente en un caso de eval.
- Verifica una vez al final en lugar de revisar cada paso.

## Ver también

- [[disciplinas/evals]]: la disciplina completa.
- [[glosario/pass-k]], [[glosario/modelo-juez]] y [[glosario/veredicto]].
- [[cursos/harness-engineering/08-veredictos-y-reparacion-acotada]]: veredictos y reparación acotada en un harness real.
- [[roadmap/80-evals/05-regresiones-en-ci]]: evals como regresiones en CI.
