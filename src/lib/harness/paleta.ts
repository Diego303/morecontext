// Colores del diagrama, leídos de src/styles/tokens.css (una sola fuente). Las sombras de las caras
// isométricas se calculan mezclando esos tokens; no hay ningún color suelto que no salga de ahí.
import tokens from '../../styles/tokens.css?raw';

function token(nombre: string): string {
  const m = tokens.match(new RegExp(`--${nombre}:\\s*(#[0-9a-fA-F]{6})\\b`));
  if (!m) throw new Error(`harness/paleta: falta el token --${nombre} en tokens.css`);
  return m[1].toLowerCase();
}

export const T = {
  void: token('bg-void'),
  surface: token('bg-surface'),
  hover: token('bg-surface-hover'),
  code: token('code-bg'),
  border: token('border'),
  border2: token('border-2'),
  ghost: token('text-ghost'),
  faint: token('text-faint'),
  muted: token('text-muted'),
  text2: token('text-2'),
  text: token('text'),
  yellow: token('accent-yellow'),
  cyan: token('accent-cyan'),
  pink: token('accent-pink'),
  green: token('accent-green'),
  red: token('accent-red'),
};

/** Familias del vocabulario visual: cada pieza del harness tiene un color y una forma. */
export type Familia = 'ag' | 'cx' | 'cap' | 'ct' | 'ok' | 'hu' | 'ex';
export interface DatosFamilia { c: string; css: string; n: string; forma: string; piezas: string }

export const FAM: Record<Familia, DatosFamilia> = {
  ag: { c: T.yellow, css: 'var(--accent-yellow)', n: 'Agentes', forma: 'hexágono con órbita', piezas: 'bucle del agente, subagentes' },
  cx: { c: T.cyan, css: 'var(--accent-cyan)', n: 'Contexto y estado', forma: 'hojas, depósito, cilindros', piezas: 'instrucciones, ventana, memoria' },
  cap: { c: T.text2, css: 'var(--text-2)', n: 'Capacidades', forma: 'teclas, fichas, conector', piezas: 'herramientas, skills, MCP' },
  ct: { c: T.red, css: 'var(--accent-red)', n: 'Control y límites', forma: 'puerta, escudo, recinto', piezas: 'hooks, permisos, sandbox' },
  ok: { c: T.green, css: 'var(--accent-green)', n: 'Verificación y señales', forma: 'podio con check, monitor', piezas: 'verificación, trazas y coste' },
  hu: { c: T.pink, css: 'var(--accent-pink)', n: 'Personas', forma: 'figura', piezas: 'quien pide y aprueba' },
  ex: { c: T.faint, css: 'var(--text-faint)', n: 'Fuera del harness', forma: 'armario de servidores', piezas: 'GitHub, bases de datos, APIs' },
};

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** t = peso del primer color (1 = solo a). */
export function mezcla(a: string, b: string, t: number): string {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v * t + B[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
}

export interface Tonos { s: string; d: string; i: string; st: string }
/** Caras de un volumen: arriba (s), derecha (d), izquierda (i) y arista (st). */
export const OSCURO_D = mezcla(T.surface, T.void, .55);
export const OSCURO_I = mezcla(T.surface, T.void, .15);
export const tonos = (c: string): Tonos => ({ s: mezcla(c, T.surface, .07), d: OSCURO_D, i: OSCURO_I, st: mezcla(c, T.border, .7) });
