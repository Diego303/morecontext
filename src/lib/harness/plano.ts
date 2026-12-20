// Arquitectura de referencia de un harness, en orden real. Una tarea recorre el bucle:
// entrada → contexto → modelo → stop_reason → PreToolUse → permisos → ejecución → PostToolUse → contexto …
// → Stop hook → estado → respuesta. Los guardrails (G1–G6) están donde actúan.
// Referencia: el bucle y los hooks de Claude Code y el Agent SDK, y el proxy de credenciales de Managed Agents.
import type { Familia } from './paleta';

export type TipoNodo = 'persona' | 'puerta' | 'archivos' | 'cerebro' | 'cruce' | 'barrera' | 'semaforo' | 'terminal' | 'conector' | 'rack' | 'lista' | 'discos';
export type IdPieza = 'bucle' | 'instr' | 'skills' | 'contexto' | 'hooks' | 'tools' | 'mcp' | 'ext' | 'sub' | 'memoria' | 'verif' | 'obs' | 'humano' | 'sandbox';
export type Rotulo = 'abajo' | 'arriba' | 'der' | 'derabajo' | 'izq' | 'izqabajo' | 'izqarriba';

export interface NodoPlano {
  U: number; V: number; t: TipoNodo; f: Familia;
  n: string;            // nombre en el diagrama
  s: string;            // qué hace, en corto
  g?: string;           // guardrail (G1–G6)
  ficha: IdPieza;       // pieza de la anatomía que abre
  rp: Rotulo;           // dónde va el rótulo
  chico?: boolean; luces?: boolean;
}

export const NODOS = {
  usuario: { U: 0, V: 0, t: 'persona', f: 'hu', n: 'Usuario', s: 'CLI · IDE · API', ficha: 'humano', rp: 'abajo' },
  entrada: { U: 3.4, V: 0, t: 'puerta', f: 'ct', n: 'Entrada', g: 'G1', s: 'UserPromptSubmit', ficha: 'hooks', rp: 'abajo' },
  contexto: { U: 6.8, V: 0, t: 'archivos', f: 'cx', n: 'Contexto', s: 'prefijo en caché + historial', ficha: 'contexto', rp: 'derabajo' },
  modelo: { U: 10.8, V: 0, t: 'cerebro', f: 'ag', n: 'Modelo', s: 'inferencia, fuera del harness', ficha: 'bucle', rp: 'abajo' },
  router: { U: 15, V: 0, t: 'cruce', f: 'ex', n: 'stop_reason', s: 'tool_use | end_turn', ficha: 'bucle', chico: true, rp: 'der' },
  pre: { U: 15, V: 2.8, t: 'barrera', f: 'ct', n: 'PreToolUse', g: 'G2', s: 'hook determinista', ficha: 'hooks', rp: 'der' },
  permisos: { U: 15, V: 5.2, t: 'semaforo', f: 'ct', n: 'Permisos', g: 'G3', s: 'deny → ask → allow', ficha: 'sandbox', luces: true, rp: 'abajo' },
  tools: { U: 10.4, V: 2.8, t: 'terminal', f: 'cap', n: 'Herramientas', g: 'G4', s: 'en el sandbox', ficha: 'tools', rp: 'abajo' },
  sub: { U: 10.4, V: 5.2, t: 'cerebro', chico: true, f: 'ag', n: 'Subagente', s: 'bucle hijo, contexto propio', ficha: 'sub', rp: 'abajo' },
  proxy: { U: 10.4, V: 7.6, t: 'conector', f: 'cap', n: 'Proxy MCP', s: 'credenciales fuera', ficha: 'mcp', rp: 'derabajo' },
  servicios: { U: 10.4, V: 10.0, t: 'rack', f: 'ex', n: 'GitHub', s: 'GitHub · APIs', ficha: 'ext', rp: 'abajo' },
  post: { U: 6.8, V: 2.8, t: 'puerta', f: 'ct', n: 'PostToolUse', g: 'G5', s: 'tras ejecutar', ficha: 'hooks', rp: 'abajo' },
  verif: { U: 15, V: -2.8, t: 'lista', f: 'ok', n: 'Verificación', g: 'G6', s: 'tests · typecheck', ficha: 'verif', rp: 'arriba' },
  estado: { U: 6.8, V: -2.8, t: 'discos', f: 'cx', n: 'Estado', s: 'CLAUDE.md · skills · git', ficha: 'memoria', rp: 'arriba' },
} satisfies Record<string, NodoPlano>;
export type IdNodo = keyof typeof NODOS;

type Tramo = [[number, number][], string, boolean];
/** Conexiones: [origen, destino, recorrido (U,V), estilo, trazos dibujados opcionales]. */
export const RUTAS: Record<string, [IdNodo, IdNodo, [number, number][], string?, Tramo[]?]> = {
  'u-ups': ['usuario', 'entrada', [[0, 0], [3.4, 0]]],
  'ups-ctx': ['entrada', 'contexto', [[3.4, 0], [6.8, 0]]],
  'est-ctx': ['estado', 'contexto', [[6.8, -2.8], [6.8, 0]], 'lee'],
  'ctx-mod': ['contexto', 'modelo', [[6.8, 0], [10.8, 0]]],
  'mod-rt': ['modelo', 'router', [[10.8, 0], [15, 0]]],
  'rt-pre': ['router', 'pre', [[15, 0], [15, 2.8]]],
  'pre-perm': ['pre', 'permisos', [[15, 2.8], [15, 5.2]]],
  'perm-tools': ['permisos', 'tools', [[15, 5.2], [12.7, 5.2], [12.7, 2.8], [10.4, 2.8]]],
  'perm-sub': ['permisos', 'sub', [[15, 5.2], [10.4, 5.2]]],
  'perm-proxy': ['permisos', 'proxy', [[15, 5.2], [12.7, 5.2], [12.7, 7.6], [10.4, 7.6]]],
  'proxy-serv': ['proxy', 'servicios', [[10.4, 7.6], [10.4, 10.0]]],
  'tools-post': ['tools', 'post', [[10.4, 2.8], [6.8, 2.8]]],
  'sub-post': ['sub', 'post', [[10.4, 5.2], [8.6, 5.2], [8.6, 2.8], [6.8, 2.8]]],
  'proxy-post': ['proxy', 'post', [[10.4, 7.6], [8.6, 7.6], [8.6, 2.8], [6.8, 2.8]]],
  'post-ctx': ['post', 'contexto', [[6.8, 2.8], [6.8, 0]]],
  'perm-ctx': ['permisos', 'contexto', [[15, 5.2], [19.8, 5.2], [19.8, -1.45], [7.5, -1.45], [7.5, 0]], 'den',
    [[[[15, 5.2], [19.8, 5.2], [19.8, -1.45]], 'den', false], [[[19.8, -1.45], [7.5, -1.45], [7.5, 0]], 'ret', true]]],
  'rt-ver': ['router', 'verif', [[15, 0], [15, -2.8]]],
  'ver-ctx': ['verif', 'contexto', [[14.2, -2.8], [14.2, -1.45], [7.5, -1.45], [7.5, 0]], 'falla',
    [[[[14.2, -2.8], [14.2, -1.45]], 'falla', false]]],
  'ver-est': ['verif', 'estado', [[15, -2.8], [6.8, -2.8]]],
  'est-u': ['estado', 'usuario', [[6.8, -2.8], [0, -2.8], [0, 0]]],
};

/** Insignias de orden: [número, U, V, conexiones a las que pertenece, estilo]. */
export const INSIGNIAS: [string, number, number, string[], string?][] = [
  ['1', 1.7, 0, ['u-ups']], ['2', 5.1, 0, ['ups-ctx']], ['0', 6.8, -1.95, ['est-ctx']], ['3', 8.65, 0, ['ctx-mod']], ['4', 12.95, 0, ['mod-rt']],
  ['5', 15, 1.95, ['rt-pre']], ['6', 15, 4.05, ['pre-perm']], ['7', 12.7, 4.0, ['perm-tools', 'perm-sub', 'perm-proxy', 'proxy-serv']],
  ['8', 8.6, 2.8, ['tools-post', 'sub-post', 'proxy-post']], ['9', 6.8, 1.45, ['post-ctx']], ['✕', 19.8, 2.0, ['perm-ctx'], 'den'],
  ['10', 15, -1.0, ['rt-ver']], ['↺', 14.2, -2.05, ['ver-ctx']], ['11', 11, -2.8, ['ver-est']], ['12', 3.4, -2.8, ['est-u']],
];

/** Color de la bola: y = petición o llamada, c = resultado, r = denegada, g = verificada. */
export type ColorBola = 'y' | 'c' | 'r' | 'g';
export interface Paso {
  r?: string; c?: ColorBola; ms?: number; log?: string | null; pie?: string;
  pulso?: string; inv?: boolean; v?: number; h?: number; ctx?: number;
  luz?: 'allow' | 'ask' | 'deny'; ask?: boolean; rojo?: boolean; compacta?: boolean; verde?: boolean; fin?: boolean;
}
const P = (r: string, c: ColorBola, ms: number, log: string | null, x: Partial<Paso> = {}): Paso => ({ r, c, ms, log, ...x });

/** Guion de la traza simulada: «arregla el login (#142)». */
export const TAREA = 'arregla el login (#142)';
export const GUION: Paso[] = [
  P('u-ups', 'y', 650, 'UserPromptSubmit · pasa sin bloqueo', { pie: 'La tarea entra por el hook de entrada (G1). Puede bloquearla o añadir contexto antes de que el modelo vea nada.' }),
  P('ups-ctx', 'y', 650, 'ensambla: sistema + herramientas (prefijo en caché) + mensaje', { pie: 'El harness monta el contexto de estático a dinámico: primero el prefijo que se cachea, al final el mensaje.', ctx: .1 }),
  { pulso: 'est-ctx', log: 'lee CLAUDE.md, metadatos de skills y progreso', ctx: .14 },
  P('ctx-mod', 'y', 1300, 'inferencia · vuelta 1 → tool_use: github.get_issue', { v: 1, pie: 'Inferencia. El modelo no ejecuta nada: devuelve texto o una petición de herramienta (tool_use).' }),
  P('mod-rt', 'y', 420, '= tool_use'),
  P('rt-pre', 'y', 520, 'PreToolUse · sin objeciones', { pie: 'Antes de ejecutar, dos controles deterministas y en este orden: el hook PreToolUse (G2) y las reglas de permisos (G3).' }),
  P('pre-perm', 'y', 750, 'permisos · allow — regla mcp__github__get_issue', { luz: 'allow' }),
  P('perm-proxy', 'y', 600, 'proxy MCP · añade el token desde la vault', { h: 1, pie: 'Por MCP sale a GitHub a través de un proxy: la credencial se añade fuera y el sandbox nunca la ve.' }),
  P('proxy-serv', 'y', 650, 'GitHub → issue #142'),
  P('proxy-serv', 'c', 250, null, { inv: true }),
  P('proxy-post', 'c', 550, 'PostToolUse · registra la llamada', { pie: 'El resultado pasa por PostToolUse (G5) y vuelve al historial. Así se cierra cada vuelta del bucle.' }),
  P('post-ctx', 'c', 450, 'resultado → historial', { ctx: .26 }),
  P('ctx-mod', 'y', 1150, 'inferencia · vuelta 2 → tool_use: Task (subagente)', { v: 2, pie: 'Segunda vuelta. El modelo delega la exploración en un subagente.' }),
  P('mod-rt', 'y', 320, '= tool_use'),
  P('rt-pre', 'y', 320, 'PreToolUse · sin objeciones'),
  P('pre-perm', 'y', 520, 'permisos · allow — Task', { luz: 'allow' }),
  P('perm-sub', 'y', 1600, 'subagente · explora el código de sesión en su ventana', { h: 1, pie: 'El subagente es otro bucle con su propio contexto; sus herramientas pasan por los mismos controles. Devuelve solo un resumen.' }),
  P('sub-post', 'c', 420, '← resumen; el detalle se queda en su ventana'),
  P('post-ctx', 'c', 420, 'resumen → historial', { ctx: .36 }),
  P('ctx-mod', 'y', 1150, 'inferencia · vuelta 3 → tool_use: Edit auth/session.ts', { v: 3 }),
  P('mod-rt', 'y', 320, '= tool_use'),
  P('rt-pre', 'y', 320, 'PreToolUse · sin objeciones'),
  P('pre-perm', 'y', 1900, 'permisos · ask — la persona confirma', { luz: 'ask', ask: true, pie: 'Esta regla es ask: el harness pregunta a la persona. En auto mode, un clasificador decidiría en su lugar.' }),
  P('perm-tools', 'y', 750, 'Edit · escribe dentro del workspace', { h: 1, pie: 'La herramienta corre dentro del sandbox (G4): escribe solo en la carpeta del proyecto.' }),
  P('tools-post', 'c', 650, 'PostToolUse · formatea el fichero'),
  P('post-ctx', 'c', 420, 'diff → historial', { ctx: .5 }),
  P('ctx-mod', 'y', 1150, 'inferencia · vuelta 4 → tool_use: Bash «git push --force»', { v: 4 }),
  P('mod-rt', 'y', 320, '= tool_use'),
  P('rt-pre', 'y', 320, 'PreToolUse · sin objeciones'),
  P('pre-perm', 'y', 1000, 'permisos · deny — regla Bash(git push --force:*)', { luz: 'deny', rojo: true, pie: 'Una regla deny gana siempre, en cualquier modo. La llamada no llega al sandbox.' }),
  P('perm-ctx', 'r', 500, 'error → historial: «denegado por la política»', { ctx: .56, pie: 'El rechazo vuelve al modelo como un resultado de error, no como una excepción: puede corregir el rumbo.' }),
  P('ctx-mod', 'y', 1150, 'inferencia · vuelta 5 → tool_use: Bash «npm test»', { v: 5 }),
  P('mod-rt', 'y', 320, '= tool_use'),
  P('rt-pre', 'y', 320, 'PreToolUse · sin objeciones'),
  P('pre-perm', 'y', 520, 'permisos · allow — Bash(npm test)', { luz: 'allow' }),
  P('perm-tools', 'y', 1000, 'Bash · npm test dentro del sandbox', { h: 1 }),
  P('tools-post', 'c', 520, 'PostToolUse · los tests pasan'),
  P('post-ctx', 'c', 1100, 'historial cerca del límite → compactación automática', { ctx: .82, compacta: true, pie: 'El historial roza el límite: el harness compacta, resume lo antiguo y conserva el prefijo en caché.' }),
  P('ctx-mod', 'y', 1150, 'inferencia · vuelta 6 → end_turn', { v: 6 }),
  P('mod-rt', 'y', 450, '= end_turn', { pie: 'El modelo da la tarea por terminada. El harness todavía no se lo cree.' }),
  P('rt-ver', 'y', 1500, 'tests + typecheck → pasan', { verde: true, pie: 'Stop hook y verificación (G6). Si fallaran, saldría con código 2 y el bucle seguiría (↺). Aquí pasan.' }),
  P('ver-est', 'g', 650, 'guarda sesión, progreso y commit', { pie: 'El estado se guarda fuera de la ventana: la próxima sesión arranca leyéndolo (0).' }),
  P('est-u', 'g', 900, 'respuesta → «hecho y verificado»', { fin: true, pie: 'Respuesta a la persona. Cada paso queda registrado en la traza.' }),
];

/** Vuelta de la miniatura de /disciplinas/: contexto → modelo → controles → herramienta → contexto. */
export const VUELTA_MINI = ['ctx-mod', 'mod-rt', 'rt-pre', 'pre-perm', 'perm-tools', 'tools-post', 'post-ctx'];

/** Chips bajo el diagrama: pieza del plano → nombre. */
export const CHIPS: [IdNodo, string][] = [['entrada', 'Hook de entrada'], ['contexto', 'Contexto'], ['modelo', 'Modelo'], ['pre', 'PreToolUse'], ['permisos', 'Permisos'], ['tools', 'Herramientas'], ['sub', 'Subagente'], ['proxy', 'Proxy MCP'], ['post', 'PostToolUse'], ['verif', 'Verificación'], ['estado', 'Estado'], ['servicios', 'GitHub']];

/** Líneas de la traza (las mismas en la vista estática del servidor y en la animación). */
export interface LineaTraza { k: string; destino: IdNodo; texto: string }
export function destinoDe(s: Paso): IdNodo {
  if (s.pulso) return 'contexto';
  const [a, b] = RUTAS[s.r!];
  return s.inv ? a : b;
}
export function textoTraza(destino: IdNodo, texto: string): string {
  const pre = NODOS[destino].n.toLowerCase() + ' · ';
  return texto.toLowerCase().startsWith(pre) ? texto.slice(pre.length) : texto;
}
export const LINEAS_TRAZA: LineaTraza[] = GUION.filter((s) => s.log).map((s) => {
  const destino = destinoDe(s);
  return { k: (s.pulso ?? s.r)!, destino, texto: textoTraza(destino, s.log!) };
});
