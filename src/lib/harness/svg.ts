// Árbol SVG mínimo que se serializa en el build: el diagrama sale en el HTML, sin JavaScript para pintarlo.
// El script de cliente solo anima lo que ya está (clases, atributos y la bola).

export type Valor = string | number | undefined | null | false;
export type Atributos = Record<string, Valor>;
export interface Nodo { tag: string; a: Atributos; hijos: (Nodo | string)[]; crudo?: string }

/** Crea un nodo y, si se da, lo cuelga del padre. */
export function el(tag: string, a: Atributos = {}, padre?: Nodo): Nodo {
  const n: Nodo = { tag, a, hijos: [] };
  padre?.hijos.push(n);
  return n;
}

/** Nodo con marcado ya serializado dentro (glifos 2D que se construyen como texto). */
export function crudo(tag: string, a: Atributos, html: string, padre?: Nodo): Nodo {
  const n = el(tag, a, padre);
  n.crudo = html;
  return n;
}

export const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Números con dos decimales como mucho: el SVG pesa menos y el resultado es estable entre builds. */
export const num = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};

function valor(v: Exclude<Valor, undefined | null | false>): string {
  return typeof v === 'number' ? num(v) : escapar(v);
}

export function aTexto(n: Nodo | string): string {
  if (typeof n === 'string') return escapar(n);
  const attrs = Object.entries(n.a)
    .filter((e): e is [string, Exclude<Valor, undefined | null | false>] => e[1] !== undefined && e[1] !== null && e[1] !== false)
    .map(([k, v]) => ` ${k}="${valor(v)}"`).join('');
  const dentro = (n.crudo ?? '') + n.hijos.map(aTexto).join('');
  return dentro ? `<${n.tag}${attrs}>${dentro}</${n.tag}>` : `<${n.tag}${attrs}/>`;
}

/** Caja que encierra todo lo dibujado (para el viewBox). */
export interface Caja { x0: number; y0: number; x1: number; y1: number }
export const cajaVacia = (): Caja => ({ x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
export const viewBox = (B: Caja, izq: number, arr = izq, der = izq, abj = arr) =>
  `${Math.round(B.x0 - izq)} ${Math.round(B.y0 - arr)} ${Math.round(B.x1 - B.x0 + izq + der)} ${Math.round(B.y1 - B.y0 + arr + abj)}`;
