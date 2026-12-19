// Textos y cifras de la portada /harness/. Ninguna cifra sin fuente: el tipo Cifra la exige.
// Origen: informe de investigación (docs/investigacion/harness-engineering/informe.md), comprobado contra cada
// página en diciembre de 2026 (verificacion.md, en la misma carpeta). Donde la fuente matiza, el texto también.
import { F, type Fuente } from './fuentes';
import type { Familia } from '../paleta';
import type { IdPieza } from '../plano';

export interface Cifra { valor: string; texto: string; fuente: Fuente }

// ---------- Hero ----------
export const FORMULA = {
  nota: 'Formulación de LangChain. Cambiando solo el harness, con el mismo modelo, su agente pasó de 52,8 % a 66,5 % en Terminal-Bench 2.0.',
  fuente: F.langchain,
};

export const GUARDRAILS: { g: string; n: string; t: string; ok?: boolean }[] = [
  { g: 'G1', n: 'Hook de entrada', t: 'UserPromptSubmit. Revisa la petición antes de que el modelo la vea; puede bloquearla o añadir contexto.' },
  { g: 'G2', n: 'PreToolUse', t: 'Antes de cada herramienta. Si el hook deniega, la llamada se bloquea incluso en modo bypassPermissions.' },
  { g: 'G3', n: 'Permisos', t: 'Se evalúan deny → ask → allow, y las reglas deny valen en todos los modos. En auto mode, un clasificador sustituye a la pregunta.' },
  { g: 'G4', n: 'Sandbox', t: 'Escritura limitada a la carpeta del proyecto y aviso antes de conectar con sitios no permitidos. La documentación avisa: por sí solo no es una frontera de seguridad.' },
  { g: 'G5', n: 'PostToolUse', t: 'Después de ejecutar: formatear, validar, registrar.' },
  { g: 'G6', n: 'Stop hook y verificación', t: 'Cuando el modelo quiere terminar. Si el hook bloquea (código 2), el bucle sigue; tras ocho bloqueos seguidos, Claude Code lo anula.', ok: true },
];
export const FUENTES_GUARDRAILS = [F.hooks, F.permisos, F.bp, F.sandboxDocs, F.managed, F.autoMode];
export const PIE_DIAGRAMA = 'Arquitectura de referencia: el bucle y los hooks de Claude Code y el Agent SDK, y el proxy de credenciales de Managed Agents. Otros harnesses cambian piezas, no el orden de los controles. La tarea es simulada.';

// ---------- 01 · Tres frases ----------
export const TRES_FRASES: { h: string; p: string; fuentes: Fuente[] }[] = [
  { h: 'El modelo piensa; el harness le da manos, memoria y límites.', p: 'Sin harness, un modelo responde una vez. Con él, actúa en bucle: pide herramientas, el harness las ejecuta y le devuelve el resultado hasta que termina.', fuentes: [F.bucle] },
  { h: 'Cada pieza es una suposición sobre lo que el modelo no sabe hacer solo.', p: 'Por eso el harness caduca. Claude Code quitó más del 80 % de su prompt de sistema para la generación Claude 5, sin pérdida medible en sus evaluaciones de código.', fuentes: [F.harnessDesign, F.reglasCtx] },
  { h: 'Lo que debe cumplirse siempre va en código, no en el prompt.', p: 'El prompt y CLAUDE.md los lee el modelo; los hooks los ejecuta el harness sí o sí. Las reglas deny, el sandbox y el verificador obligan.', fuentes: [F.bp] },
];

// ---------- 03 · Anatomía: catorce piezas ----------
export interface Pieza {
  id: IdPieza; n: string; capa: string; forma: string;
  que: string; regla: string; cifra?: Cifra;
  ejemplo: { lang: string; codigo: string };
  anti: string; fuentes: Fuente[];
}
export const GRUPOS_ANATOMIA: [Familia, IdPieza[]][] = [['ag', ['bucle', 'sub']], ['cx', ['instr', 'contexto', 'memoria']], ['cap', ['tools', 'skills', 'mcp']], ['ct', ['hooks', 'sandbox']], ['ok', ['verif', 'obs']], ['hu', ['humano']], ['ex', ['ext']]];

export const PIEZAS: Record<IdPieza, Pieza> = {
  bucle: { id: 'bucle', n: 'Bucle del agente', capa: 'Núcleo', forma: 'prisma hexagonal con órbita',
    que: 'El modelo decide; el harness ejecuta las herramientas pedidas y devuelve el resultado. Se repite hasta que el modelo responde sin pedir nada más.',
    regla: 'Acota el bucle desde el primer día: tope de turnos y de gasto. Un rechazo vuelve al modelo como resultado de la herramienta, no como una excepción.',
    cifra: { valor: '~4x', texto: 'tokens que gasta un agente frente a un chat.', fuente: F.multiagente },
    ejemplo: { lang: 'python', codigo: '# Agent SDK: límites del bucle\noptions = ClaudeAgentOptions(\n    max_turns=40,\n    max_budget_usd=5.0,  # poner presupuesto: «a good default» en producción\n)' },
    anti: 'Un bucle sin condición de parada: genera, revisa, vuelve a generar y nunca termina.',
    fuentes: [F.bucle, F.multiagente] },
  instr: { id: 'instr', n: 'Instrucciones', capa: 'Núcleo', forma: 'pila de hojas',
    que: 'Prompt de sistema más CLAUDE.md o AGENTS.md: lo que el agente debe saber del proyecto y no puede deducir.',
    regla: 'Menos de 200 líneas por CLAUDE.md y solo lo que Claude no encuentra leyendo el repo. Un mapa que apunta a docs/, no un manual.',
    cifra: { valor: '>80 %', texto: 'del prompt de sistema de Claude Code, eliminado para Opus 5 y Fable 5 sin pérdida medible en sus evaluaciones de código.', fuente: F.reglasCtx },
    ejemplo: { lang: 'markdown', codigo: '# CLAUDE.md\n- Tests: `pnpm test --filter changed`\n- No toques `migrations/` sin preguntar\n- Arquitectura: ver `docs/arquitectura.md`' },
    anti: 'Un fichero hinchado de IMPORTANT y MUST: con los modelos actuales, amontonar énfasis hace que apliquen la regla de más.',
    fuentes: [F.memoriaDocs, F.bp, F.reglasCtx] },
  skills: { id: 'skills', n: 'Skills', capa: 'Capacidades', forma: 'fichero de fichas',
    que: 'Carpetas con un SKILL.md y recursos. El agente ve solo el nombre y la descripción; carga el resto cuando la tarea lo pide.',
    regla: 'Divulgación progresiva: metadatos siempre, SKILL.md cuando es relevante, ficheros solo si hacen falta. La sección Gotchas es la de más señal.',
    cifra: { valor: '3 niveles', texto: 'de carga: nombre y descripción al arrancar, el SKILL.md entero si la tarea lo pide y los ficheros extra solo si hacen falta.', fuente: F.skills },
    ejemplo: { lang: 'markdown', codigo: '---\nname: verify\ndescription: Ejecuta tests y build antes de commitear\n---\n## Gotchas\n- El test de pagos necesita `STRIPE_MOCK=1`' },
    anti: 'Railroading: seis pasos numerados, con cada comando de git, para un cherry-pick que el modelo ya sabe hacer.',
    fuentes: [F.skills, F.usoSkills] },
  contexto: { id: 'contexto', n: 'Contexto', capa: 'Contexto y estado', forma: 'depósito con nivel',
    que: 'La ventana es un presupuesto. El harness decide qué entra, en qué orden y cuándo se compacta.',
    regla: 'Busca el menor conjunto posible de tokens de alta señal. Ordena de estático a dinámico para no romper la caché.',
    cifra: { valor: '2,6x', texto: 'creció el contexto por petición en Claude Code entre marzo y septiembre de 2026.', fuente: F.contextoCrece },
    ejemplo: { lang: 'text', codigo: '# orden del prefijo (de estático a dinámico)\nsistema + herramientas → CLAUDE.md → sesión → mensajes' },
    anti: 'Una sesión que acumula tareas sin relación: cada turno vuelve a leer todo lo anterior. /clear entre tareas.',
    fuentes: [F.contextEng, F.cache, F.bp] },
  hooks: { id: 'hooks', n: 'Hooks', capa: 'Control', forma: 'puerta de control',
    que: 'Código determinista que se ejecuta en momentos fijos del bucle: antes de una herramienta, después, al parar.',
    regla: 'Lo que debe cumplirse siempre va en un hook o una regla deny. Un PreToolUse que deniega bloquea incluso con --dangerously-skip-permissions.',
    cifra: { valor: '8', texto: 'bloqueos seguidos de un hook Stop antes de que Claude Code lo anule (el tope se puede subir).', fuente: F.hooks },
    ejemplo: { lang: 'json', codigo: '"PreToolUse": [{\n  "matcher": "Bash",\n  "hooks": [{ "type": "command", "command": "./guard.py" }]\n}]' },
    anti: 'Hooks de tipo prompt o agent para seguridad: le preguntan a otro modelo, así que no son deterministas.',
    fuentes: [F.hooks, F.bp] },
  tools: { id: 'tools', n: 'Herramientas', capa: 'Capacidades', forma: 'bandeja de teclas',
    que: 'Las acciones que el modelo puede pedir. Su diseño es la interfaz entre agente y ordenador.',
    regla: 'Pocas, por intención y con errores que el modelo pueda corregir. Poka-yoke: argumentos difíciles de equivocar, como rutas absolutas obligatorias.',
    cifra: { valor: '79,5 → 88,1 %', texto: 'precisión de Opus 4.5 en evals de MCP al activar tool search.', fuente: F.toolUse },
    ejemplo: { lang: 'text', codigo: '# mejor una herramienta por intención\nschedule_event(asistentes, fecha)\n# que tres: list_users + list_events + create_event' },
    anti: 'Espejo 1:1 de la API: decenas de herramientas casi iguales entre las que el agente no sabe elegir.',
    fuentes: [F.tools, F.toolUse, F.buildingAgents] },
  mcp: { id: 'mcp', n: 'MCP', capa: 'Capacidades', forma: 'conector con pines',
    que: 'Protocolo abierto para conectar el agente a servicios externos mediante servidores.',
    regla: 'Credenciales fuera del sandbox, en una vault: que el código que genera el modelo no pueda alcanzarlas. Filtra los datos en código, no en el contexto.',
    cifra: { valor: '−98,7 %', texto: 'tokens al usar MCP como API de código: de 150.000 a 2.000.', fuente: F.codeMcp },
    ejemplo: { lang: 'ts', codigo: '// el agente filtra en el sandbox, no en su contexto\nconst filas = await crm.buscar({ estado: "abierto" });\nconsole.log(filas.length);' },
    anti: 'Cargar todas las definiciones por adelantado y pasar cada resultado intermedio por la ventana.',
    fuentes: [F.codeMcp, F.managed] },
  ext: { id: 'ext', n: 'Servicios externos', capa: 'Entorno', forma: 'armario de servidores',
    que: 'GitHub, bases de datos, APIs: todo lo que el agente alcanza fuera de su sandbox.',
    regla: 'Permitir un dominio concede capacidades. Revisa qué permite cada destino de la allowlist, no solo si es de confianza.',
    cifra: { valor: '24 de 25', texto: 'intentos de exfiltrar credenciales que Claude Code completó en un red team interno, con un empleado engañado.', fuente: F.contener },
    ejemplo: { lang: 'bash', codigo: '# en el sandbox solo hay un marcador opaco\n$SLACK_BOT_TOKEN\n# la plataforma pone el token real al salir, solo hacia hosts permitidos' },
    anti: 'Ver la allowlist como un filtro: api.anthropic.com estaba permitido y sirvió para subir ficheros a la cuenta del atacante.',
    fuentes: [F.contener, F.automatizaciones] },
  sub: { id: 'sub', n: 'Subagentes', capa: 'Orquestación', forma: 'hexágonos pequeños',
    que: 'Agentes con su propia ventana, prompt y herramientas, que reciben una tarea y devuelven un resumen.',
    regla: 'Un solo agente con skills a menudo rinde igual o mejor: un cliente midió su bucle único unas 2x más rápido que su harness multiagente.',
    cifra: { valor: '+90,2 %', texto: 'del sistema de investigación multiagente sobre un solo agente, a ~15x los tokens de un chat.', fuente: F.multiagente },
    ejemplo: { lang: 'markdown', codigo: '---\nname: revisor\ntools: Read, Grep, Glob\nmodel: sonnet\n---\nRevisa el diff sin ver la conversación.' },
    anti: 'Un mandato de delegar en el prompt: ~55 % más de coste por ticket en un experimento con antipatrones plantados.',
    fuentes: [F.multiagente, F.plegar, F.unhobbling] },
  memoria: { id: 'memoria', n: 'Memoria y estado', capa: 'Contexto y estado', forma: 'discos apilados',
    que: 'Lo que sobrevive a la ventana: notas, lista de tareas, progreso, git o un log de eventos.',
    regla: 'Estado fuera de la ventana: una lista JSON en la que el agente solo cambia el campo passes, y una capa inyectada pequeña.',
    cifra: { valor: '200 líneas', texto: 'o 25 KB de MEMORY.md, lo que llegue antes: lo que Claude Code carga al arrancar con la memoria automática activa.', fuente: F.memoriaDocs },
    ejemplo: { lang: 'json', codigo: '{ "category": "chat",\n  "description": "Nueva conversación desde la barra",\n  "passes": false }' },
    anti: 'Registrarlo todo: Sonnet 3.7 escribió 413 ficheros de memoria en 225 carpetas y logró una medalla.',
    fuentes: [F.largos, F.memoria, F.memoriaDocs] },
  verif: { id: 'verif', n: 'Verificación', capa: 'Calidad', forma: 'podio con check',
    que: 'Lo que comprueba el trabajo antes de darlo por hecho: tests, navegador, oráculo o un evaluador separado.',
    regla: 'Algo que se ejecute y devuelva pasa o falla. Y si un cambio puede modificar el check que lo juzga, el check está roto.',
    cifra: { valor: '+10 pts', texto: 'de éxito, como mucho, con un grader de rúbrica separado frente a un bucle estándar (pruebas internas de generación de ficheros).', fuente: F.verificacion },
    ejemplo: { lang: 'bash', codigo: '# hecho = comando ejecutado después del último cambio\n$ pnpm test && pnpm build' },
    anti: 'Un revisor en cada llamada: ~89 % más de coste por ticket sin mejorar la precisión.',
    fuentes: [F.verificacion, F.bp, F.unhobbling] },
  obs: { id: 'obs', n: 'Trazas y coste', capa: 'Operación', forma: 'monitor con curva',
    que: 'Registro de cada paso, de los tokens y del gasto. Sin medir no se puede podar ni optimizar.',
    regla: 'Mide coste y tokens desde el principio. Turnos, aciertos de caché, tokens de salida y modelo pesan más que la tarifa.',
    cifra: { valor: '1,62 / 11,20', texto: 'USD de entrada, con y sin caché, en una tarea ilustrativa de 40 turnos con Opus 5.5.', fuente: F.costeTarea },
    ejemplo: { lang: 'text', codigo: 'turno 12 · entrada 48.210 (caché 96 %) · salida 1.904' },
    anti: 'Cambiar de modelo o de herramientas a mitad de sesión: la caché de toda la conversación se pierde.',
    fuentes: [F.costeTarea, F.cache] },
  humano: { id: 'humano', n: 'Humano', capa: 'Fuera del harness', forma: 'figura',
    que: 'Quien pide, aprueba lo que no se deshace y recibe el resultado.',
    regla: 'Pedir permiso para todo no protege: casi todo se aprueba. Mejor sandbox o auto mode, y la persona en lo irreversible.',
    cifra: { valor: '93 %', texto: 'de los avisos de permiso los aceptan los usuarios.', fuente: F.autoMode },
    ejemplo: { lang: 'text', codigo: '# tres rondas fallidas → para y llama a una persona' },
    anti: 'Un aviso en cada paso: si casi todos se aceptan, dejan de filtrar.',
    fuentes: [F.autoMode, F.sandboxing, F.verificacion] },
  sandbox: { id: 'sandbox', n: 'Sandbox y permisos', capa: 'Control', forma: 'recinto con valla',
    que: 'El límite del agente: qué archivos, procesos y red puede tocar.',
    regla: 'Contén primero en el entorno y dirige después en el modelo. Reglas en orden deny, ask, allow; las deny valen en todos los modos.',
    cifra: { valor: '0,4 %', texto: 'de falsos positivos del clasificador de auto mode en tráfico real; 17 % de falsos negativos en acciones excesivas reales.', fuente: F.autoMode },
    ejemplo: { lang: 'json', codigo: '"permissions": {\n  "deny": ["Read(./.env)", "Bash(aws *)"]\n}' },
    anti: 'Seguridad solo en el prompt: el modelo lee las instrucciones, pero nada le obliga a cumplirlas.',
    fuentes: [F.contener, F.permisos, F.bp, F.autoMode] },
};
export const ORDEN_PIEZAS: IdPieza[] = ['bucle', 'instr', 'skills', 'contexto', 'tools', 'mcp', 'hooks', 'sandbox', 'sub', 'memoria', 'verif', 'obs', 'humano', 'ext'];

// ---------- 04 · Escalera de madurez ----------
export const ESCALERA: { n: string; add: string[]; por: string; para: string; fuente: Fuente }[] = [
  { n: 'Llamada aumentada', add: ['Modelo con recuperación, herramientas y memoria', 'Sin bucle'], por: 'Para muchas aplicaciones basta una llamada bien montada.', para: 'La tarea necesita varios pasos con resultados del entorno.', fuente: F.buildingAgents },
  { n: 'Bucle con herramientas', add: ['Bucle hasta una respuesta sin llamadas', 'Pocas herramientas generales', 'Tope de turnos y de gasto'], por: 'El modelo actúa sobre el entorno real y ve el resultado.', para: 'Repites a mano las mismas correcciones.', fuente: F.bucle },
  { n: 'Instrucciones y límites', add: ['CLAUDE.md o AGENTS.md corto', 'Permisos y sandbox', 'Un comando que pasa o falla'], por: 'El prompt orienta; los permisos y el sandbox obligan.', para: 'El contexto se llena de conocimiento que casi nunca se usa.', fuente: F.bp },
  { n: 'Skills, MCP y hooks', add: ['Skills con divulgación progresiva', 'MCP para servicios', 'Hooks deterministas'], por: 'Conocimiento bajo demanda y reglas que no dependen del modelo.', para: 'El agente se aprueba a sí mismo o una ventana no basta.', fuente: F.dirigir },
  { n: 'Verificador y subagentes', add: ['Evaluador separado del autor', 'Subagentes con contexto limpio', 'Evals en CI'], por: 'La exploración no ensucia la ventana principal y el juicio no lo emite quien hizo el trabajo.', para: 'La tarea dura más que una sesión.', fuente: F.harnessDesign },
  { n: 'Larga duración y equipo', add: ['Estado fuera: JSON, progreso, git', 'Sesión como log de eventos', 'Agentes en paralelo con locks'], por: 'Proyectos de horas o semanas que no caben en una ventana.', para: 'Ojo al coste: un sistema multiagente gasta ~15x los tokens de un chat. Solo para tareas de alto valor.', fuente: F.largos },
];

// ---------- 05 · Caminos (la torre: capas que te dan hechas) ----------
export const CAMINOS: { n: string; para: string; dan: string; pones: string; dadas: number[]; fuente: Fuente }[] = [
  { n: 'Claude Code configurado', para: 'Programar y trabajar en repos, en interactivo o con claude -p.', dan: 'Bucle, ~20 herramientas, compactación, permisos, sandbox, subagentes.', pones: 'CLAUDE.md, skills, hooks, reglas y verificación.', dadas: [0, 1, 2, 3, 4], fuente: F.verComoAgente },
  { n: 'Agent SDK', para: 'Un agente propio dentro de tu proceso, con las capacidades de Claude Code.', dan: 'Lo mismo que Claude Code, programable en Python o TypeScript.', pones: 'Tu aplicación, el despliegue, el sandbox y las credenciales.', dadas: [1, 2, 3], fuente: F.sdk },
  { n: 'Managed Agents', para: 'Agentes de producción largos, asíncronos o programados.', dan: 'Bucle, sandbox en la nube, sesión duradera, vaults y memoria.', pones: 'La definición del agente, sus herramientas y las evals.', dadas: [0, 1, 2, 3, 4], fuente: F.managedDocs },
  { n: 'API con bucle propio', para: 'Control fino, aprender o casos simples.', dan: 'Solo el modelo y las herramientas de servidor.', pones: 'Todo el harness.', dadas: [], fuente: F.toolUseDocs },
  { n: 'Harness abierto', para: 'Código abierto o varios proveedores: Codex, opencode, Deep Agents, mini-swe-agent.', dan: 'El bucle y las piezas básicas.', pones: 'Configuración y extensiones.', dadas: [1, 2, 3, 4], fuente: F.deepAgents },
  { n: 'Freehand', para: 'Modelos frontera con la mínima intervención del harness.', dan: 'Bucle con bash, medidor de coste por turno, sesiones.', pones: 'Aislamiento (contenedor o VM) y criterio: no trae sandbox ni aprobaciones.', dadas: [1, 2, 3], fuente: F.freehand },
  { n: 'Construirlo tú', para: 'Entender el harness por dentro construyéndolo.', dan: 'Un curso de 20 lecciones con código de referencia en Go.', pones: 'Todo, como ejercicio: unas 1.000 líneas de Go.', dadas: [], fuente: F.byo },
];

// ---------- 06 · Galería ----------
export type GrupoGaleria = 'anthropic' | 'experimental' | 'abierto' | 'tuyo';
export const GRUPOS_GALERIA: [GrupoGaleria, string][] = [['anthropic', 'Anthropic'], ['experimental', 'Experimentales'], ['abierto', 'Abiertos'], ['tuyo', 'El tuyo']];
export interface Harness { n: string; t: string; g: GrupoGaleria; esq: string; p: string; en: string; fuente?: Fuente; interno?: string }
export const GALERIA: Harness[] = [
  { n: 'Claude Code', t: 'Anthropic', g: 'anthropic', esq: 'claudecode', p: 'Un bucle con ~20 herramientas, subagentes, skills, hooks, MCP y auto mode.', en: 'Un harness se poda: quitó más del 80 % de su prompt de sistema.', fuente: F.verComoAgente },
  { n: 'Claude Agent SDK', t: 'Anthropic', g: 'anthropic', esq: 'sdk', p: 'Claude Code como librería en Python y TypeScript, con max_turns y max_budget_usd.', en: 'Reunir contexto, actuar y verificar sirve también fuera del código.', fuente: F.sdk },
  { n: 'Managed Agents', t: 'Anthropic', g: 'anthropic', esq: 'managed', p: 'Meta-harness alojado: sesión, cerebro y manos separados con interfaces estables.', en: 'Fija interfaces, no implementaciones: las suposiciones del harness caducan.', fuente: F.managed },
  { n: 'Inicializador + agente de código', t: 'Experimental', g: 'experimental', esq: 'inicial', p: 'La primera sesión prepara init.sh, el progreso y una lista de funcionalidades; las demás hacen una cada vez.', en: 'El estado vive en archivos y en git, como un relevo de turno.', fuente: F.largos },
  { n: 'Planner · generator · evaluator', t: 'Experimental', g: 'experimental', esq: 'pge', p: 'Tres agentes que se comunican por archivos y un evaluador que prueba la app en vivo con Playwright.', en: 'Con las mejoras de Opus 4.6 sobraron los sprints; el planificador y el evaluador se quedaron.', fuente: F.harnessDesign },
  { n: 'Compilador de C', t: 'Experimental', g: 'experimental', esq: 'compilador', p: '16 Claudes en paralelo sin orquestador, locks en git y GCC como oráculo.', en: 'El verificador tiene que ser casi perfecto. Algo menos de 20.000 USD.', fuente: F.compilador },
  { n: 'Research multiagente', t: 'Anthropic', g: 'anthropic', esq: 'research', p: 'Un líder lanza de 3 a 5 subagentes en paralelo y un agente de citas cierra.', en: '+90,2 % sobre un solo agente, a ~15x los tokens de un chat.', fuente: F.multiagente },
  { n: 'Freehand', t: 'Abierto · Microsoft', g: 'abierto', esq: 'freehand', p: 'Una sola herramienta bash, unas 200 palabras de prompt y un medidor de coste por turno.', en: 'Menos harness rinde más con modelos fuertes; con los débiles, no.', fuente: F.freehand },
  { n: 'Build Your Own Coding Agent', t: 'Curso · BettaTech', g: 'abierto', esq: 'byo', p: 'Un agente de programación de unas 1.000 líneas de Go, lección a lección.', en: 'El mismo modelo detrás de harnesses distintos se comporta como productos distintos.', fuente: F.byo },
  { n: 'OpenAI Codex', t: 'Abierto · OpenAI', g: 'abierto', esq: 'codex', p: 'Sandbox con tres modos, revisor automático (auto_review) y AGENTS.md.', en: 'Un AGENTS.md de ~100 líneas como mapa y linters que imponen la arquitectura.', fuente: F.codexSandbox },
  { n: 'Deep Agents', t: 'Abierto · LangChain', g: 'abierto', esq: 'deepagents', p: 'Sistema de archivos virtual, subagentes con la herramienta task, memoria con AGENTS.md y skills.', en: '52,8 → 66,5 % en Terminal-Bench 2.0 cambiando solo el harness.', fuente: F.deepAgents },
  { n: 'opencode', t: 'Abierto', g: 'abierto', esq: 'opencode', p: 'Agentes build y plan: el mismo bucle con otro prompt y otros permisos.', en: 'Plan no edita por defecto; en los permisos gana la última regla que coincide.', fuente: F.opencode },
  { n: 'goose', t: 'Abierto · AAIF', g: 'abierto', esq: 'goose', p: 'Agente sobre MCP con más de 85 proveedores y recetas que se comparten.', en: 'Empaquetar un flujo como configuración que otro puede reutilizar.', fuente: F.goose },
  { n: 'Aider', t: 'Abierto', g: 'abierto', esq: 'aider', p: 'Pareja en la terminal con mapa del repo, commits automáticos y lint y tests tras cada cambio.', en: 'Verificación barata en cada edición y git como red.', fuente: F.aider },
  { n: 'mini-swe-agent', t: 'Investigación', g: 'abierto', esq: 'swe', p: 'Unas 100 líneas de Python para la clase del agente y ninguna herramienta salvo bash.', en: 'Más del 74 % en SWE-bench Verified: la interfaz pesa tanto como el prompt.', fuente: F.miniSwe },
  { n: 'harness-base', t: 'El tuyo · MoreContext', g: 'tuyo', esq: 'harnessbase', p: 'Orquestador con subagentes, GATE#1 humano y una máquina de estados que decide las transiciones.', en: 'El modelo decide dentro de cada fase; el código decide transiciones, coste y límites.', interno: 'sistemas/harness-sdd-claude-code' },
];

// ---------- 07 · Diez reglas ----------
export const REGLAS: [string, Fuente][] = [
  ['Empieza por lo más simple y añade complejidad solo cuando haga falta.', F.buildingAgents],
  ['Trata cada componente como una suposición que caduca y revísalo con cada modelo.', F.harnessDesign],
  ['Da objetivo, motivos y criterio de «hecho» en lugar de pasos.', F.unhobbling],
  ['Lo que deba cumplirse siempre va en un hook o una regla deny, no en el prompt.', F.bp],
  ['Contén primero en el entorno y dirige después en el modelo.', F.contener],
  ['Da al agente algo que pueda ejecutar y que devuelva pasa o falla.', F.bp],
  ['Que un cambio nunca pueda modificar el check que lo juzga.', F.verificacion],
  ['Guarda el estado fuera de la ventana: ficheros, git o un log de eventos.', F.largos],
  ['Mantén estable el prefijo: no cambies herramientas ni modelo a mitad de sesión.', F.cache],
  ['Reserva el multiagente para tareas de alto valor: gasta ~15x los tokens de un chat.', F.multiagente],
];

// ---------- 08 · Patrones y antipatrones (muestra) ----------
export const AMBITOS = ['Contexto', 'Herramientas', 'Multiagente', 'Larga duración', 'Verificación', 'Seguridad', 'Coste'] as const;
export type Ambito = (typeof AMBITOS)[number];
export interface Patron { a: Ambito; n: string; p: string; dia: string; fuente: Fuente; arreglo?: string }
export const PATRONES: Patron[] = [
  { a: 'Contexto', n: 'Divulgación progresiva', p: 'Skills que solo cargan su cuerpo cuando la tarea lo pide.', dia: 'divulgacion-progresiva', fuente: F.skills },
  { a: 'Contexto', n: 'Salida mínima, error grepeable', p: 'Pocas líneas; ERROR y la causa en la misma línea; el resto, a un fichero.', dia: 'salida-minima', fuente: F.compilador },
  { a: 'Herramientas', n: 'Poka-yoke', p: 'Argumentos difíciles de equivocar: la herramienta exige rutas absolutas.', dia: 'poka-yoke', fuente: F.buildingAgents },
  { a: 'Herramientas', n: 'Tool search con carga diferida', p: 'Con 10 o más herramientas, o más de 10K tokens de definiciones.', dia: 'tool-search', fuente: F.toolUse },
  { a: 'Multiagente', n: 'Oráculo de referencia', p: 'GCC como compilador de referencia para comparar y repartir el trabajo entre 16 agentes.', dia: 'oraculo', fuente: F.compilador },
  { a: 'Multiagente', n: 'Orquestador y subagentes', p: 'El líder reparte; cada subagente recibe objetivo, formato, herramientas y límites.', dia: 'orquestador', fuente: F.multiagente },
  { a: 'Larga duración', n: 'Lista JSON con passes', p: 'El agente solo cambia el campo passes: no puede declarar victoria antes de tiempo.', dia: 'lista-json', fuente: F.largos },
  { a: 'Larga duración', n: 'Rutina de arranque', p: 'pwd, git log y progreso; init.sh y una prueba de punta a punta antes de seguir.', dia: 'rutina-arranque', fuente: F.largos },
  { a: 'Verificación', n: 'Comprobación de cierre', p: 'Un hook Stop que ejecuta tu script cuando el modelo quiere terminar, no un ritual en cada paso.', dia: 'comprobacion-final', fuente: F.bp },
  { a: 'Seguridad', n: 'Credenciales en vault', p: 'El sandbox solo ve un marcador; el token real se añade al salir, hacia hosts permitidos.', dia: 'vault-proxy', fuente: F.automatizaciones },
  { a: 'Seguridad', n: 'Cuarentena', p: 'Quien lee contenido no confiable no tiene privilegios; quien actúa solo ve resúmenes.', dia: 'cuarentena', fuente: F.dinamicos },
  { a: 'Coste', n: 'Low con reintentos en high', p: '~97 % a ~0,17 USD por tarea frente a 95,3 % a 0,29 USD todo en high.', dia: 'low-high', fuente: F.modelo },
];
export const ANTIPATRONES: Patron[] = [
  { a: 'Contexto', n: 'Fichero de instrucciones hinchado', p: 'Más de 200 líneas gastan contexto y pueden reducir el cumplimiento.', arreglo: 'Menos de 200 líneas; el detalle, en ficheros enlazados.', dia: 'instrucciones-hinchadas', fuente: F.memoriaDocs },
  { a: 'Contexto', n: 'Registrar todo en memoria', p: '413 ficheros de memoria y una medalla.', arreglo: 'Guardar solo lo que se ha comprobado que sirve.', dia: 'registrar-todo', fuente: F.memoria },
  { a: 'Herramientas', n: 'Espejo 1:1 de la API', p: 'Más herramientas no siempre dan mejor resultado.', arreglo: 'Pocas herramientas, por intención.', dia: 'espejo-api', fuente: F.tools },
  { a: 'Herramientas', n: 'Todas las definiciones por adelantado', p: '58 herramientas ocupaban ~55K tokens antes de empezar.', arreglo: 'Tool search: cargar solo las que hacen falta.', dia: 'todo-por-adelantado', fuente: F.toolUse },
  { a: 'Multiagente', n: 'Arquitectura que copia el organigrama', p: 'Una docena de especialistas y traspasos con pérdida.', arreglo: 'Un agente con skills.', dia: 'organigrama', fuente: F.plegar },
  { a: 'Multiagente', n: 'Delegación vaga', p: 'Sin tareas detalladas, los subagentes duplican trabajo o dejan huecos.', arreglo: 'Objetivo, formato de salida, herramientas y límites.', dia: 'delegacion-vaga', fuente: F.multiagente },
  { a: 'Larga duración', n: 'One-shotting', p: 'Intentar la app entera de una vez: el contexto se acaba a medias.', arreglo: 'Una funcionalidad por sesión.', dia: 'one-shotting', fuente: F.largos },
  { a: 'Larga duración', n: 'Fallo silencioso como «nada nuevo»', p: 'Una fuente que no se pudo leer parece un día tranquilo.', arreglo: 'Informar de la fuente como ilegible.', dia: 'fallo-silencioso', fuente: F.automatizaciones },
  { a: 'Verificación', n: 'El cambio edita su propio check', p: 'Al auditar unos tests portados aparecieron más de 100 aserciones debilitadas.', arreglo: 'Checks fuera del alcance del cambio.', dia: 'edita-su-check', fuente: F.rust },
  { a: 'Verificación', n: 'Revisión sin límite de rondas', p: 'Un PR pasó más de cincuenta rondas de revisión en una noche.', arreglo: 'Tres rondas y luego una persona.', dia: 'rondas-sin-limite', fuente: F.revision },
  { a: 'Seguridad', n: 'Pedir permiso para todo', p: 'Los usuarios aceptan el 93 % de los avisos.', arreglo: 'Sandbox o auto mode.', dia: 'permiso-para-todo', fuente: F.autoMode },
  { a: 'Coste', n: 'Marca de tiempo en el prompt de sistema', p: 'Cambia el inicio del prompt y la caché no acierta.', arreglo: 'Lo variable, al final, en los mensajes.', dia: 'marca-de-tiempo', fuente: F.cache },
];

// ---------- 09 · Costes ----------
export const CIFRAS_COSTE: (Cifra & { icono: string })[] = [
  { icono: 'multi', valor: '~15x', texto: 'tokens de un sistema multiagente frente a un chat (un agente solo: ~4x).', fuente: F.multiagente },
  { icono: 'enchufe', valor: '−98,7 %', texto: 'tokens al usar MCP como API de código: de 150.000 a 2.000.', fuente: F.codeMcp },
  { icono: 'busca', valor: '−85 %', texto: 'tokens de definiciones de herramientas con tool search.', fuente: F.toolUse },
  { icono: 'cache', valor: '~7x', texto: 'cuesta la entrada sin caché: 11,20 frente a 1,62 USD en una tarea ilustrativa de 40 turnos con Opus 5.5.', fuente: F.costeTarea },
];
export const SOBRANTE = {
  titulo: 'Lo que cuesta la estructura sobrante',
  barras: [['Revisor en cada llamada', 89], ['Mandato de delegar', 55], ['Repetir consultas', 23], ['«Be extra careful»', 11]] as [string, number][],
  nota: 'Coste por ticket. Antipatrones plantados por los autores para medirlos: las cifras son ilustrativas. El revisor y la consulta repetida no mejoraron la precisión.',
  fuente: F.unhobbling,
};
export const APP = {
  titulo: 'Construir una app: sin harness frente a con harness',
  barras: [['Agente solo · 20 min', 9, '9 USD', ''], ['Harness completo · 6 h', 200, '200 USD', 'y'], ['Harness V2 · 3 h 50 min', 124.7, '124,70 USD', 'g']] as [string, number, string, string][],
  nota: 'El agente solo salió más barato, pero la función central de la app no funcionaba. La versión simplificada del harness, sin sprints, costó menos que la completa.',
  fuente: F.harnessDesign,
};

// ---------- 10 · El harness en cifras ----------
export const CIFRAS_MUNDO: (Cifra & { icono: string })[] = [
  { icono: 'agente', valor: '>40 %', texto: 'de los pull requests de GitHub empezaban con el borrador de un agente en septiembre de 2026. En marzo, el 17 %.', fuente: F.octoverse },
  { icono: 'persona', valor: '59 %', texto: 'de los encuestados por Stack Overflow usa agentes en el trabajo, con cualquier frecuencia. En 2025, el 31 %.', fuente: F.soPulso },
  { icono: 'enchufe', valor: '>5.000 M', texto: 'descargas de los SDK de MCP en sus dos primeros años; más de 4.500 millones, en el último.', fuente: F.mcpDos },
  { icono: 'reloj', valor: '~3,6 meses', texto: 'tarda en duplicarse la duración de las tareas que los modelos completan al 50 % en las pruebas de METR.', fuente: F.metr },
];
// Leaderboard de Terminal-Bench 2.0 con Claude Opus 4.6, consultado el 19-12-2026 (envíos con fecha 5-2-2026).
export const MISMO_MODELO = {
  titulo: 'Mismo modelo, nueve harnesses',
  barras: [['Meta-Harness', 76.4], ['Capy', 75.3], ['Terminus-KIRA', 74.7], ['TongAgents', 71.9], ['Droid', 69.9], ['Crux', 66.9], ['Mux', 66.5], ['Terminus 2', 62.9], ['Claude Code', 58.0]] as [string, number][],
  nota: 'Claude Opus 4.6 en Terminal-Bench 2.0: 18,4 puntos entre el primero y el último. Margen de ±2,4 a ±2,9 puntos con un 95 % de confianza (Crux no lo publica). Leaderboard consultado el 19 de diciembre de 2026.',
  fuente: F.tbench,
};
export const CORREA = {
  titulo: 'Agentes con correa',
  barras: [['Prefiere un solo agente', 68], ['Casi nunca en automático', 63], ['Bloquea cambios no aprobados', 60]] as [string, number][],
  nota: '1.100 profesionales encuestados por Stack Overflow a finales de abril de 2026. Prefieren configuraciones de un solo agente a las multiagente, rara vez o nunca dejan al agente en piloto automático y le impiden cambiar sistemas sin aprobación.',
  fuente: F.soPulso,
};

// ---------- 11 · El harness caduca ----------
export interface Hito { f: string; n: string; p: string; quita?: string; icono: string; modo: 'quita' | 'pon'; y?: boolean }
export const LINEA: Hito[] = [
  { f: 'Primera versión interna de Claude Code', n: 'Del RAG precargado a Grep', p: 'Una base vectorial indexaba el código y el harness entregaba fragmentos antes de cada respuesta. La sustituyó una herramienta Grep: Claude busca y construye su propio contexto.', quita: 'RAG precargado', icono: 'busca', modo: 'quita' },
  { f: 'Marzo de 2025', n: 'La herramienta «think»', p: 'En tau-bench aerolínea, con Claude 3.7 Sonnet y un prompt optimizado, subió pass^5 de 0,100 a 0,340. Hoy las herramientas think dedicadas dejaron de hacer falta en la mayoría de casos.', quita: 'think tool', icono: 'pensar', modo: 'quita' },
  { f: 'Abril de 2025', n: '«IMPORTANT» y «YOU MUST» para que cumpla', p: 'Las primeras buenas prácticas de Claude Code lo recomendaban. Hoy su documentación dice lo contrario: amontonar énfasis hace que el modelo aplique la regla de más.', quita: 'énfasis en mayúsculas', icono: 'aviso', modo: 'quita' },
  { f: 'Sonnet 4.5', n: 'Reinicios de contexto por «context anxiety»', p: 'El modelo cerraba el trabajo antes de tiempo al acercarse al límite; hacía falta reiniciar con traspaso de estado.', icono: 'reinicio', modo: 'pon' },
  { f: 'Opus 4.5', n: 'Sesión continua con compactación automática', p: 'El modelo eliminó en gran parte la context anxiety y los reinicios sobraron.', quita: 'reinicios de contexto', icono: 'tanque', modo: 'pon' },
  { f: 'Opus 4.5', n: 'De TodoWrite a la herramienta Task', p: 'Los recordatorios de la lista cada 5 turnos hacían que Claude se ciñera a ella aunque tuviera que cambiar de rumbo. La sustituyó Task: tareas con dependencias que comparten los subagentes.', quita: 'TodoWrite', icono: 'subagentes', modo: 'quita' },
  { f: 'Diciembre de 2025', n: 'Vercel deja su agente con dos herramientas', p: 'Su agente de SQL pasó de 17 herramientas especializadas a bash en un sandbox y la ejecución de SQL. En 5 consultas de prueba: del 80 % al 100 % de acierto, 3,5 veces más rápido y un 37 % menos de tokens.', quita: 'herramientas especializadas', icono: 'tecla', modo: 'quita' },
  { f: 'Opus 4.6', n: 'Fuera los sprints', p: 'Se mantuvieron el planificador y el evaluador. Sin planificador, el generador se quedaba corto de alcance.', quita: 'sprints', icono: 'sprints', modo: 'quita' },
  { f: 'Generación Claude 5', n: 'Más del 80 % del prompt de sistema, eliminado', p: 'Sin pérdida medible en las evaluaciones de código de Claude Code.', quita: '80 % del prompt', icono: 'recorte', modo: 'quita', y: true },
  { f: 'Julio de 2026', n: 'De los ejemplos de uso a las interfaces', p: 'Dar ejemplos de cada herramienta era la regla número uno; con los modelos nuevos, los ejemplos acotan la exploración. Ahora se cuida el diseño: parámetros expresivos que ya indican el uso.', quita: 'ejemplos de uso', icono: 'hoja', modo: 'quita' },
  { f: 'Agosto de 2026', n: 'Auto mode, por defecto', p: 'Claude Code deja de pedir aprobación para casi cada edición y comando. Un clasificador revisa lo que no sea leer o editar en el proyecto; lo irreversible se cierra con reglas deny.', quita: 'aprobar a mano', icono: 'escudo', modo: 'pon' },
  { f: 'Diciembre de 2026', n: 'Unhobbling: medir lo que sobra', p: 'Revisor por llamada +89 %, mandato de delegar +55 %, repetir consultas +23 %, «be extra careful» +11 % de coste por ticket, con antipatrones plantados para medirlos.', quita: 'rituales', icono: 'rituales', modo: 'quita', y: true },
];
export const FUENTES_LINEA = [F.verComoAgente, F.think, F.bp2025, F.bp, F.harnessDesign, F.vercel, F.reglasCtx, F.repensar, F.unhobbling];

// ---------- 12 · ¿Más harness o menos? ----------
export const DEBATE = {
  menos: [
    'Freehand (Microsoft): una sola herramienta bash y un prompt de unas 200 palabras. Su README afirma 61,9 % frente a 54,9 % de Claude Code con Opus 5.5 en Terminal-Bench 4 (cifra de los autores, sin verificación independiente).',
    'Anthropic: con los modelos actuales, da objetivo, motivos y criterio de fin en vez de pasos.',
    'Con un modelo frontera que ya acertaba 10 de 10, un harness subió el coste de ~0,41 a ~2,68 USD sin ganar fiabilidad (10 ejecuciones).',
  ],
  mas: [
    'El mismo harness llevó un modelo barato de 3 a 10 aciertos en 10 ejecuciones.',
    'Con Sonnet 5.5, Freehand pierde frente a Claude Code: 34,9 % frente a 41,6 %.',
    'La verificación independiente y la contención en el entorno no caducan: las piden todas las fuentes.',
  ],
  resumen: 'poda lo que suple al modelo (pasos, rituales, recordatorios) y conserva lo que lo limita y lo comprueba (sandbox, permisos, verificador, estado fuera de la ventana).',
  fuentes: [F.freehand, F.jain, F.unhobbling],
};

// ---------- 13 · Para leer primero ----------
export const LECTURAS: Fuente[] = [
  F.buildingAgents, F.largos, F.harnessDesign, F.managed, F.contextEng, F.tools,
  F.contener, F.unhobbling, F.cache, F.bockeler, F.freehand, F.byo,
];
export const dominio = (u: string) => new URL(u).hostname.replace(/^www\./, '');
