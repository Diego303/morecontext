// Motor isométrico del harness: proyección y primitivas (caja, prisma, cilindro, tronco, texto en un plano).
// Puerto a TypeScript de la maqueta v6 (docs/referencia/maqueta-harness-v6.html). No toca el DOM: construye
// un árbol (svg.ts) que se serializa en el build.
import { el, cajaVacia, num, type Atributos, type Caja, type Nodo } from './svg';
import { tonos, mezcla, type Tonos } from './paleta';

export type Punto = [number, number] | [number, number, number];
export interface OpcionesCara { t?: Tonos; st?: string }

export interface Kit {
  S: number;
  B: Caja;
  raiz: Nodo;
  iso(x: number, y: number, z?: number): [number, number];
  P(pts: Punto[]): string;
  el(tag: string, a?: Atributos, padre?: Nodo): Nodo;
  ext(x: number, y: number): void;
  poly(g: Nodo, pts: Punto[], fill: string, stroke?: string, a?: Atributos): Nodo;
  lin(g: Nodo, pts: Punto[], a?: Atributos): Nodo;
  box(g: Nodo, x: number, y: number, z: number, w: number, d: number, h: number, c: string, o?: OpcionesCara): { r: Nodo; f: Nodo; s: Nodo };
  prisma(g: Nodo, poly: [number, number][], z: number, h: number, c: string, o?: OpcionesCara): Nodo;
  cil(g: Nodo, cx: number, cy: number, z: number, r: number, h: number, c: string, o?: OpcionesCara): { tapa: Nodo; tx: number; ty: number; rx: number; ry: number };
  tronco(g: Nodo, x: number, y: number, z: number, w: number, d: number, h: number, ins: number, c: string, o?: OpcionesCara): Nodo;
  txt(g: Nodo, x: number, y: number, z: number, s: string, plano: 'top' | 'front' | 'right', a?: { anchor?: string; size?: number; fill?: string; cls?: string }): Nodo;
}

/** S = píxeles por unidad; (OX, OY) = origen en pantalla. */
export function crearKit(S: number, OX = 0, OY = 0, raiz: Nodo = el('g')): Kit {
  const B = cajaVacia();
  const ext = (x: number, y: number) => { if (x < B.x0) B.x0 = x; if (x > B.x1) B.x1 = x; if (y < B.y0) B.y0 = y; if (y > B.y1) B.y1 = y; };
  const iso = (x: number, y: number, z = 0): [number, number] => {
    const p: [number, number] = [OX + (x - y) * S * .866, OY + (x + y) * S * .5 - z * S];
    ext(p[0], p[1]);
    return p;
  };
  const P = (pts: Punto[]) => pts.map((p) => iso(p[0], p[1], p[2] ?? 0).map((n) => n.toFixed(1)).join(',')).join(' ');
  const nodo = (tag: string, a: Atributos = {}, padre?: Nodo) => el(tag, a, padre ?? raiz);

  const K: Kit = {
    S, B, raiz, iso, P, ext, el: nodo,
    poly: (g, pts, fill, stroke, a = {}) => nodo('polygon', { points: P(pts), fill, stroke, ...a }, g),
    lin: (g, pts, a = {}) => nodo('polyline', { points: P(pts), fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }, g),
    box(g, x, y, z, w, d, h, c, o = {}) {
      const t = o.t ?? tonos(c), st = o.st ?? t.st;
      const r = K.poly(g, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], t.d, st);
      const f = K.poly(g, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], t.i, st);
      const s = K.poly(g, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t.s, st);
      return { r, f, s };
    },
    // Prisma convexo: solo las caras laterales que miran al lector, sombreadas según su orientación.
    prisma(g, poly, z, h, c, o = {}) {
      const t = o.t ?? tonos(c), st = o.st ?? t.st, n = poly.length;
      const cx = poly.reduce((a, p) => a + p[0], 0) / n, cy = poly.reduce((a, p) => a + p[1], 0) / n;
      for (let i = 0; i < n; i++) {
        const a = poly[i], b = poly[(i + 1) % n], nx = (a[0] + b[0]) / 2 - cx, ny = (a[1] + b[1]) / 2 - cy;
        if (nx + ny <= 1e-4) continue;
        const k = (nx - ny) / (Math.abs(nx) + Math.abs(ny)); // 1 = mira a la derecha, -1 = a la izquierda
        K.poly(g, [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h]], mezcla(t.d, t.i, (k + 1) / 2), st);
      }
      return K.poly(g, poly.map((p) => [p[0], p[1], z + h] as Punto), t.s, st);
    },
    cil(g, cx, cy, z, r, h, c, o = {}) {
      const t = o.t ?? tonos(c), st = o.st ?? t.st;
      const [bx, by] = iso(cx, cy, z), [tx, ty] = iso(cx, cy, z + h), rx = 1.2247 * r * S, ry = .7071 * r * S;
      ext(bx - rx, by + ry); ext(tx + rx, ty - ry);
      nodo('path', { d: `M${num(bx - rx)},${num(by)} A${num(rx)},${num(ry)} 0 0 0 ${num(bx + rx)},${num(by)} L${num(tx + rx)},${num(ty)} A${num(rx)},${num(ry)} 0 0 1 ${num(tx - rx)},${num(ty)} Z`, fill: t.d, stroke: st }, g);
      const tapa = nodo('ellipse', { cx: tx, cy: ty, rx, ry, fill: t.s, stroke: st }, g);
      return { tapa, tx, ty, rx, ry };
    },
    tronco(g, x, y, z, w, d, h, ins, c, o = {}) {
      const t = o.t ?? tonos(c), st = o.st ?? t.st;
      K.poly(g, [[x + w, y, z], [x + w, y + d, z], [x + w - ins, y + d - ins, z + h], [x + w - ins, y + ins, z + h]], t.d, st);
      K.poly(g, [[x, y + d, z], [x + w, y + d, z], [x + w - ins, y + d - ins, z + h], [x + ins, y + d - ins, z + h]], t.i, st);
      return K.poly(g, [[x + ins, y + ins, z + h], [x + w - ins, y + ins, z + h], [x + w - ins, y + d - ins, z + h], [x + ins, y + d - ins, z + h]], t.s, st);
    },
    // Texto pegado a un plano: arriba, cara delantera (y) o cara derecha (x).
    txt(g, x, y, z, s, plano, a = {}) {
      const [ox, oy] = iso(x, y, z), k = S / 33;
      const M = plano === 'top' ? [.866, .5, -.866, .5] : plano === 'front' ? [.866, .5, 0, 1] : [.866, -.5, 0, 1];
      const e = nodo('text', {
        transform: `matrix(${M.map((v) => (v * k).toFixed(3)).join(' ')} ${ox.toFixed(1)} ${oy.toFixed(1)})`,
        'text-anchor': a.anchor ?? 'middle', 'dominant-baseline': 'middle', 'font-size': a.size ?? 10, fill: a.fill, class: a.cls ?? 'iso-tp',
      }, g);
      e.hijos.push(s);
      return e;
    },
  };
  return K;
}

export const hexP = (cx: number, cy: number, r: number): [number, number][] => Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos(k * Math.PI / 3), cy + r * Math.sin(k * Math.PI / 3)]);
export const rectP = (x: number, y: number, w: number, d: number): [number, number][] => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];

/** Plano en carriles: U = horizontal en pantalla, V = vertical (en unidades de S). */
export const W4 = (U: number, V: number): [number, number] => [(U / .866 + 2 * V) / 2, (2 * V - U / .866) / 2];
