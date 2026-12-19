---
titulo: Tareas largas
descripcion: Cómo trabaja un agente durante horas o días sin memoria entre sesiones. Inicializador y agente de código, planificador-generador-evaluador, sesiones duraderas y automatizaciones fiables.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 7
glifo: disco
tags: [harness, larga-duracion, estado, managed-agents]
relacionados: ["[[patrones/10-inicializador-y-agente-de-trabajo]]", "[[patrones/11-planificador-generador-evaluador]]", "[[sistemas/agente-de-larga-duracion]]", "[[biblioteca/effective-harnesses]]", "[[cursos/harness-engineering/11-sesiones-largas]]"]
consultas:
  - "el agente da la tarea por terminada antes de tiempo"
  - "cómo retomar el trabajo de un agente en otra sesión"
  - "agente que trabaja varias horas sin supervisión"
  - "automatización diaria con un agente que no se salte cosas"
---

Un agente de larga duración trabaja en sesiones sin memoria entre ellas. En noviembre de 2025, ni Opus 4.5 con compactación construía una app web de calidad de producción a partir de un prompt de alto nivel ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)). Las fuentes coinciden en la solución: **estado fuera de la ventana** (ficheros, git o un registro de eventos) y **verificación independiente** del agente.

## Inicializador y agente de código

El primer harness largo que publicó Anthropic (noviembre de 2025) tiene dos agentes con el mismo prompt de sistema y las mismas herramientas; solo cambia el primer mensaje ([Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)).

El **inicializador** actúa en la primera sesión y deja preparado un `init.sh` que arranca el entorno, un `claude-progress.txt` con lo hecho, un commit inicial y una lista de funcionalidades en JSON, todas con `passes: false`.

```json title="features.json (una entrada)"
{ "category": "chat",
  "description": "Nueva conversación desde la barra",
  "passes": false }
```

El **agente de código** trabaja en las sesiones siguientes y solo puede cambiar el campo `passes`. Se eligió JSON porque el modelo tiende menos a reescribirlo que un Markdown. Sus reglas:

1. **Rutina de arranque**: `pwd`, `git log`, fichero de progreso y lista de funcionalidades; después `init.sh` y una prueba de punta a punta de lo básico, antes de tocar nada.
2. **Una funcionalidad por sesión.** Intentar la app entera de una vez agota el contexto a medias.
3. **Verificar como un usuario** antes de marcar `passes: true`. Con solo tests unitarios o `curl`, Claude marcaba como hechas funcionalidades que no lo estaban; con automatización de navegador mejoró mucho.
4. **Commit descriptivo y progreso actualizado** al terminar.

El patrón completo está en [[patrones/10-inicializador-y-agente-de-trabajo]].

## Planificador, generador y evaluador

En marzo de 2026, Anthropic amplió el harness con tres agentes ([Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)):

- **Planificador**: convierte un prompt de una a cuatro frases en una especificación de producto ambiciosa, sin detalles de implementación.
- **Generador**: construye una funcionalidad cada vez.
- **Evaluador**: prueba la app en vivo con Playwright y puntúa con criterios y umbrales duros. Si un criterio falla, falla la ronda.

Antes de programar, generador y evaluador acuerdan qué significa «terminado» y cómo se comprueba. Se separan porque «out of the box, Claude is a poor QA agent»: los agentes se alaban a sí mismos, y es más fácil calibrar un evaluador escéptico que volver autocrítico al generador.

| Ejecución | Duración | Coste |
|---|---|---|
| Agente solo (Opus 4.5) | 20 min | 9 USD, con la función central rota |
| Harness completo (Opus 4.5) | 6 h | 200 USD |
| Harness V2, simplificado | 3 h 50 min | 124,70 USD |

Con los modelos, el harness adelgazó. Sonnet 4.5 cerraba el trabajo antes de tiempo al acercarse al límite de contexto (*context anxiety*) y necesitaba reinicios con traspaso de estado. Opus 4.5 eliminó en gran parte ese comportamiento, y una sesión continua con compactación automática sustituyó a los reinicios. Con Opus 4.6 sobraron los sprints. Se quedaron el planificador (sin él, el generador se quedaba corto de alcance) y el evaluador. La historia completa está en [[harness/el-harness-caduca]] y el patrón, en [[patrones/11-planificador-generador-evaluador]].

## El compilador de C: harness mínimo, verificador casi perfecto

En febrero de 2026, unos 16 agentes en paralelo escribieron un compilador de C en Rust capaz de compilar el kernel de Linux ([Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)). Cada agente ejecutaba un bucle de bash sin fin que lanzaba Claude Code sin interfaz con el mismo prompt, dentro de un contenedor. El estado vivía en un README y en ficheros de progreso.

El harness se diseñó para dos limitaciones del modelo:

- **Contaminación de contexto.** Pocas líneas en pantalla y el resto en ficheros. Cada error lleva la palabra `ERROR` y la causa en la misma línea, para encontrarlo con grep.
- **Ceguera temporal.** Claude no percibe el paso del tiempo y puede pasarse horas ejecutando tests. Una opción `--fast` ejecuta una muestra fija, distinta en cada agente.

La lección del autor: el verificador tiene que ser casi perfecto, o Claude resuelve el problema equivocado. Fueron unas 2.000 sesiones y algo menos de 20.000 USD.

## La sesión duradera

Managed Agents separa la **sesión** (un registro de eventos de solo anexado, fuera de la ventana), el **harness** (el bucle) y el **sandbox** ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). Si el harness cae, se levanta otro y retoma desde el último evento. Harness y contenedor son reemplazables; la sesión no se pierde. Ver [[docs/agentes/04-managed-agents]] y [[glosario/ejecucion-duradera]].

## Automatizaciones que no fallan en silencio

Las automatizaciones programadas fallan de formas silenciosas: perder acceso a una fuente, contar una lectura fallida como un día tranquilo, repetir u omitir elementos ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)). Sus reglas:

- Lee cada fuente desde un **marcador** de dónde lo dejaste, nunca con una ventana fija de «últimas 24 horas».
- Informa de una lectura fallida como **ilegible**, no como «nada nuevo».
- Lleva un **libro mayor** con identificadores estables y el último estado de cada elemento.
- Pon un **tope de gasto** y acceso de solo lectura donde solo se lee.
- Las credenciales, en una vault: el sandbox solo ve un marcador opaco como `$SLACK_BOT_TOKEN`.

## Cinco preguntas antes de dejarlo solo

La documentación de Claude Code propone revisar esto antes de una ejecución desatendida ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)):

1. ¿Sabe qué es «hecho»?
2. ¿Puede comprobar su propio trabajo?
3. ¿Qué puede tocar?
4. ¿Qué lo detiene?
5. ¿A dónde va el resultado y quién lo aprueba?

## Errores típicos

- **One-shotting**: intentar la app entera en una sesión.
- **Declarar victoria pronto**: marcar como hecho sin una prueba de punta a punta.
- **Estado en la conversación**: lo que no está en un fichero, en git o en el log de eventos se pierde al compactar o reiniciar.
- **Fallo silencioso**: tratar una fuente que no se pudo leer como si no hubiera novedades.

## Ver también

- [[sistemas/agente-de-larga-duracion]]: un sistema completo, con su diagrama.
- [[cursos/harness-engineering/11-sesiones-largas]]: sesiones largas en un harness real.
- [[glosario/traspaso-de-sesion]] y el bucle Ralph: [[glosario/bucle-ralph|el término]] y [[patrones/12-bucle-ralph|el patrón]].
