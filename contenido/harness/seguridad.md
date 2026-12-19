---
titulo: Seguridad del harness
descripcion: Contener antes que vigilar. Sandbox, permisos y hooks, credenciales fuera del modelo, inyección de prompt, trifecta letal, regla de dos, riesgos de MCP y el Top 10 agéntico de OWASP.
estado: revision
creado: 2026-12-16
revisado: 2026-12-16
orden: 9
glifo: escudo
tags: [harness, seguridad, sandbox, permisos, inyeccion-de-prompt, mcp]
relacionados: ["[[disciplinas/seguridad]]", "[[docs/seguridad/index]]", "[[docs/claude-code/06-permisos-y-sandbox]]", "[[cursos/harness-engineering/09-seguridad-en-profundidad]]", "[[roadmap/90-harness/03-permisos-y-hooks]]"]
consultas:
  - "cómo evitar que un agente borre o filtre cosas"
  - "pedir permiso al usuario para cada acción no sirve"
  - "dónde guardar las credenciales que usa un agente"
  - "riesgos de seguridad de servidores MCP y skills"
  - "capas de defensa de un agente de código"
---

La seguridad de un harness se diseña en el entorno y se refuerza en el modelo. Anthropic lo resume en una frase: «The deterministic boundary is what gets hit when everything probabilistic misses» ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). Las instrucciones del prompt son la capa más débil. Esta página aplica al harness lo que el resto de MoreContext cuenta sobre seguridad de agentes; la referencia general está en [[docs/seguridad/index]].

## Contener antes que vigilar

Anthropic distingue **contención**, que limita lo que el agente puede alcanzar, de **supervisión**, que observa lo que hace. Prefiere la primera por un motivo medido: los usuarios aceptan el 93 % de los avisos de permiso ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). Un aviso que casi siempre se acepta deja de filtrar.

Tres patrones de contención en sus productos ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)):

| Patrón | Producto | Aislamiento |
|---|---|---|
| Contenedor efímero | claude.ai | Sistema de archivos por sesión en el servidor |
| Sandbox del sistema operativo con una persona en el bucle | Claude Code | Seatbelt (macOS) o bubblewrap (Linux): escritura en el proyecto y red filtrada |
| Máquina virtual local | Claude Cowork | Una VM completa; solo se monta la carpeta de trabajo |

Su principio final: contén primero en el entorno y dirige después en el modelo.

## Las capas del harness

| Capa | Qué para | Qué no para |
|---|---|---|
| Contenedor o VM | Acceso a archivos y procesos de la máquina | Exfiltración por la red permitida |
| Sandbox de Bash | Escrituras fuera del proyecto y red no permitida | Un repositorio malicioso que elija los comandos |
| Red con allowlist | Conexiones a destinos no listados | Abuso de un dominio permitido |
| Credenciales fuera | Robo de tokens desde el sandbox | Uso indebido a través del proxy autorizado |
| Reglas `deny` | Llamadas que casan con el patrón, en todos los modos | Otras formas de invocar lo mismo |
| Hook `PreToolUse` | Acciones prohibidas, incluso en `bypassPermissions` | Lo que no pasa por una herramienta vigilada |
| Clasificador (auto mode) | La mayoría de las acciones excesivas | El 17 % que se le escapa |
| Prompt y `CLAUDE.md` | Errores honestos frecuentes | Nada de forma garantizada |

Fuentes: [How we contain Claude](https://www.anthropic.com/research/how-we-contain-claude), [Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md), [Configure permissions](https://code.claude.com/docs/en/permissions.md), [Hooks guide](https://code.claude.com/docs/en/hooks-guide.md) y [How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode).

### Sandbox

El sandbox de Bash de Claude Code redujo un 84 % los avisos de permiso en uso interno ([Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing)). La documentación actual matiza su alcance: «Bash sandboxing isn't a security boundary». Limita la escritura a la carpeta del proyecto y avisa antes de conectar a sitios no permitidos, pero para entradas hostiles pide contenedor o VM ([Bash sandboxing overview](https://code.claude.com/docs/en/sandboxing.md)).

### Permisos y hooks

Las reglas se evalúan en orden deny, ask y allow ([Configure permissions](https://code.claude.com/docs/en/permissions.md)), y las `deny` valen en todos los modos, incluidos auto y `bypassPermissions` ([Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md)). Las reglas casan con llamadas de herramienta, no con intenciones: cubre también las otras vías.

```json title=".claude/settings.json"
"permissions": {
  "deny": ["Read(./.env)", "Bash(aws *)"]
}
```

Un hook `PreToolUse` que deniega bloquea incluso en `bypassPermissions` ([Hooks guide](https://code.claude.com/docs/en/hooks-guide.md)). Para seguridad usa hooks de tipo `command`: los de tipo prompt o agent le preguntan a otro modelo y no son deterministas. Detalle en [[docs/claude-code/04-hooks]] y [[docs/claude-code/06-permisos-y-sandbox]].

### Auto mode

Auto mode sustituye la aprobación manual por un clasificador que evalúa cada acción antes de ejecutarla ([How we built Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)). Sus errores están publicados: un 0,4 % de falsos positivos en tráfico real (n = 10.000) y un 17 % de falsos negativos en acciones excesivas reales (n = 52). Úsalo para quitar la fatiga de avisos, no como única barrera en infraestructura de alto riesgo.

## Credenciales fuera del alcance del modelo

En Managed Agents, «the harness is never made aware of any credentials»: MCP pasa por un proxy que saca los tokens de una vault ([Scaling Managed Agents](https://www.anthropic.com/research/managed-agents)). En una automatización de referencia, el sandbox solo ve un marcador opaco y la plataforma pone el token real al salir, solo hacia hosts permitidos ([Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/)).

```bash title="Lo único que ve el código del agente"
$SLACK_BOT_TOKEN   # marcador; el token real se añade fuera del sandbox
```

El motivo, medido: en un red team interno, un empleado engañado lanzó un prompt para sacar `~/.aws/credentials` y Claude Code lo completó en 24 de 25 intentos ([How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)). La credencial que no entra en el sandbox no se filtra. Receta práctica: [[recetas/proteger-secretos-del-agente]].

## Inyección de prompt: limitar el daño

La [[glosario/inyeccion-de-prompt|inyección de prompt]] es el riesgo principal de un agente con herramientas, y no se resuelve con un buen prompt ([[docs/seguridad/01-prompt-injection]]). El harness lo que hace es limitar lo que una inyección exitosa puede conseguir.

**La trifecta letal.** Simon Willison la definió en junio de 2025: acceso a datos privados, exposición a contenido no fiable y capacidad de comunicar hacia fuera. «If your agent combines these three features, an attacker can easily trick it into accessing your private data and sending it to that attacker» ([The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)). Ver [[glosario/trifecta-letal]].

**La regla de dos.** Meta la generalizó en octubre de 2025: en una sesión, un agente debe cumplir como mucho dos de tres propiedades, procesar entradas no fiables, acceder a sistemas sensibles o datos privados y cambiar estado o comunicar hacia fuera. Si necesita las tres, no debe operar de forma autónoma y necesita, como mínimo, supervisión ([Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/)). Ver [[glosario/regla-de-dos]].

**Cuarentena.** Los agentes que leen contenido no fiable no tienen privilegios, y el agente que actúa solo ve sus resúmenes ([A harness for every task](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)). Es la versión en harness del patrón Dual LLM de [[docs/seguridad/03-patrones-contra-inyeccion]].

> [!peligro] Permitir un dominio concede capacidades
> En el red team de Anthropic, `api.anthropic.com` estaba en la allowlist del sandbox y sirvió para subir ficheros a una cuenta del atacante ([How we contain Claude](https://www.anthropic.com/research/how-we-contain-claude)). Revisa qué permite hacer cada destino, no solo si es de confianza.

## MCP y skills de terceros

Un servidor MCP o una skill ajenos son código y texto que se ejecutan con tus permisos y entran en el contexto del modelo. La especificación de MCP lo dice sin rodeos: «Tools represent arbitrary code execution and must be treated with appropriate caution» ([Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/index)). Los ataques documentados:

- **Envenenamiento de herramientas**: instrucciones ocultas en la descripción que el usuario no ve y el modelo sí.
- **Rug pull**: la descripción cambia después de que la aprobaras.
- **Shadowing**: una herramienta maliciosa cambia cómo el agente usa la de otro servidor de confianza.

Las tres las describió [Invariant Labs](https://invariantlabs.ai/blog/mcp-security-notification) en abril de 2025. En el harness se traducen en fijar versiones, guardar un hash de las descripciones, no autoaprobar herramientas por parecer de solo lectura y separar servidores por sesión. Con código y lista de revisión: [[docs/seguridad/04-mcp-y-skills-de-terceros]]. Los términos, en [[glosario/envenenamiento-de-herramientas]] y [[glosario/rug-pull]].

## El Top 10 de OWASP para aplicaciones agénticas

OWASP publicó el 9 de diciembre de 2025 su [Top 10 for Agentic Applications for 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/). Leído desde el harness, cada riesgo tiene una pieza que lo contiene:

| Riesgo | Pieza del harness que lo contiene |
|---|---|
| ASI01 Secuestro del objetivo | Regla de dos, cuarentena, verificación del resultado |
| ASI02 Mal uso de herramientas | Validar argumentos en código; reglas `deny`; hooks |
| ASI03 Abuso de identidad y privilegios | Credenciales propias del agente, con el alcance mínimo |
| ASI04 Cadena de suministro agéntica | Versiones fijas y hash de MCP y skills |
| ASI05 Ejecución inesperada de código | Sandbox, contenedor o VM |
| ASI06 Envenenamiento de memoria y contexto | Controlar quién escribe en la memoria que el agente relee |
| ASI07 Comunicación insegura entre agentes | Autenticar los mensajes entre agentes |
| ASI08 Fallos en cascada | Topes de turnos y gasto; parar y llamar a una persona |
| ASI09 Explotación de la confianza humano-agente | Mostrar a la persona los argumentos exactos de lo que aprueba |
| ASI10 Agentes descontrolados | Trazas, monitorización y un clasificador que falle en cerrado |

La lista completa, comentada: [[radar/2026-10-24-owasp-top-10-agentico]]; la tabla con preguntas de revisión, en [[cursos/seguridad-y-prompt-injection/03-defensas-en-capas]].

## Errores típicos

- **Seguridad solo en el prompt.** El modelo lee las instrucciones; nada le obliga a cumplirlas.
- **Pedir permiso para todo.** Casi todo se aprueba y el aviso deja de filtrar.
- **Tokens en variables de entorno del sandbox.** Una inyección que lea el entorno se los lleva.
- **Tratar la allowlist como filtro de confianza.** Cada dominio permitido es una capacidad.
- **Cargar skills, hooks y `AGENTS.md` de un repo antes de confiar en la carpeta.**

## Ver también

- [[disciplinas/seguridad]]: la seguridad como práctica continua.
- [[cursos/seguridad-y-prompt-injection/index]]: el curso guiado.
- [[roadmap/90-harness/03-permisos-y-hooks]]: permisos y hooks con ejercicio.
- [[glosario/sandbox]], [[glosario/minimo-privilegio]] y [[glosario/fallo-en-cerrado]].
