// Piezas sueltas en isométrico (ficha de anatomía), escalera de madurez y torre de capas de los caminos.
// Puerto de la maqueta v6; todo se dibuja en el build.
import { crearKit, hexP, W4, type Kit } from './iso';
import { el, aTexto, num, viewBox, type Nodo } from './svg';
import { FAM, T, tonos, mezcla, OSCURO_D, type Familia } from './paleta';
import type { IdPieza } from './plano';

type Obj = (K: Kit, P: Nodo, cx: number, cy: number) => void;

// Órbita del bucle: arco de atrás, arco de delante y un punto que el script de cliente hace girar.
function orbita(K: Kit, g: Nodo, cx: number, cy: number, z: number, R: number, c: string, vel: number) {
  const arco = (a0: number, a1: number) => Array.from({ length: 29 }, (_, i) => { const a = a0 + (a1 - a0) * i / 28; return [cx + R * Math.cos(a), cy + R * Math.sin(a), z] as [number, number, number]; });
  K.lin(g, arco(Math.PI * .75, Math.PI * 1.75), { stroke: c, 'stroke-opacity': .18 });
  return () => {
    K.lin(g, arco(-Math.PI * .25, Math.PI * .75), { stroke: c, 'stroke-opacity': .3 });
    const [px, py] = K.iso(cx + R, cy, z);
    el('circle', { cx: px, cy: py, r: Math.max(1.6, K.S * .065), fill: c, class: 'orb-punto', 'data-orbita': [cx, cy, z, R, K.S, vel].map(num).join(' ') }, g);
  };
}

const OBJ: Record<string, Obj> = {
  // Agente: prisma hexagonal con núcleo y órbita (el bucle)
  agente(K, P, cx, cy) { agente(K, P, cx, cy, 1.2, 1.5, .0012); },
  sub(K, P, cx, cy) { agente(K, P, cx, cy, .62, .8, .0019); },
  // Instrucciones: pila de hojas, la de arriba con líneas de texto
  instr(K, P, cx, cy) {
    const c = FAM.cx.c, g = el('g', {}, P), w = 1.8, d = 1.3;
    [[.14, -.08, 0], [0, .05, .14], [-.1, 0, .28]].forEach(([dx, dy, z], i) =>
      K.box(g, cx - w / 2 + dx, cy - d / 2 + dy, z, w, d, .1, c, i < 2 ? { t: tonos(mezcla(c, T.ghost, .45)) } : {}));
    const x = cx - w / 2 - .1, y = cy - d / 2, z = .38;
    [1.15, .8].forEach((L, i) => K.lin(g, [[x + .3, y + .4 + i * .3, z], [x + .3 + L, y + .4 + i * .3, z]], { stroke: c, 'stroke-opacity': .5 }));
  },
  // Skills: fichero de fichas con pestañas; la que hace falta sale
  skills(K, P, cx, cy) {
    const c = FAM.cap.c, g = el('g', {}, P), w = 1.6;
    K.box(g, cx - 1, cy - .65, 0, 2, 1.3, .14, c, { t: tonos(mezcla(c, T.border2, .45)) });
    const altos = [1.0, .78, .9, .66], pest = [.12, .62, 1.05, .38];
    altos.forEach((h, i) => {
      const y = cy - .52 + i * .3, x = cx - w / 2, esClave = i === 2, col = esClave ? FAM.cx.c : c;
      const cg = el('g', { class: 'iso-carta' + (esClave ? ' clave sube' : '') }, g);
      const t = esClave ? tonos(FAM.cx.c) : tonos(mezcla(c, T.border2, .45));
      K.box(cg, x, y, .14, w, .08, h, col, { t });
      K.box(cg, x + pest[i], y, .14 + h, .34, .08, .13, col, { t });
    });
  },
  // Contexto: depósito de vidrio; el nivel es lo que ocupa la ventana
  contexto(K, P, cx, cy) {
    const c = FAM.cx.c, g = el('g', {}, P), w = 2.0, d = 1.25, h = 1.15, x = cx - w / 2, y = cy - d / 2, st = mezcla(c, T.surface, .45);
    K.poly(g, [[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]], mezcla(c, T.void, .08), st);
    K.poly(g, [[x, y, 0], [x + w, y, 0], [x + w, y, h], [x, y, h]], 'none', st);
    K.poly(g, [[x, y, 0], [x, y + d, 0], [x, y + d, h], [x, y, h]], 'none', st);
    const z = .62 * h;
    K.poly(g, [[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, z], [x + w, y, z]], mezcla(c, T.surface, .16), 'none');
    K.poly(g, [[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, z], [x, y + d, z]], mezcla(c, T.void, .12), 'none');
    K.poly(g, [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], mezcla(c, T.surface, .22), c, { 'stroke-opacity': .7 });
    const u = .86 * h;
    K.lin(g, [[x, y + d, u], [x + w, y + d, u], [x + w, y, u]], { stroke: FAM.ct.c, 'stroke-dasharray': '2 4', 'stroke-opacity': .6 });
    K.poly(g, [[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], 'none', c, { 'stroke-opacity': .6 });
    K.poly(g, [[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], 'none', c, { 'stroke-opacity': .6 });
    K.poly(g, [[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]], 'none', c, { 'stroke-opacity': .75 });
  },
  // Hooks: una puerta por la que pasa cada llamada
  hooks(K, P, cx, cy) {
    const c = FAM.ct.c, g = el('g', {}, P), x = cx - .13, y1 = cy - .74, y2 = cy + .48, h = 1.1;
    K.box(g, x, y1, 0, .26, .26, h, c);
    K.box(g, x, y2, 0, .26, .26, h, c);
    K.box(g, x - .1, y1 - .14, h, .46, (y2 + .4) - (y1 - .14), .2, c);
    const [lx, ly] = K.iso(x + .13, (y1 + y2 + .26) / 2, h + .2);
    el('circle', { cx: lx, cy: ly - 3, r: Math.max(2, K.S * .1), class: 'iso-lampara' }, g);
  },
  // Herramientas: bandeja con teclas ($_ bash, ✎ editar, ↗ web)
  tools(K, P, cx, cy) {
    const c = FAM.cap.c, g = el('g', {}, P), w = 2.1, d = 1.4, x = cx - w / 2, y = cy - d / 2;
    K.box(g, x, y, 0, w, d, .16, c, { t: tonos(mezcla(c, T.border2, .4)) });
    [0, 1, 2].forEach((i) => K.tronco(el('g', { class: 'iso-tecla' }, g), x + .15 + i * .66, y + .4, .16, .54, .62, .3, .07, c));
  },
  // MCP: conector cilíndrico con pines y franja de datos
  mcp(K, P, cx, cy) {
    const c = FAM.cap.c, g = el('g', {}, P), r = .72, h = .62;
    K.cil(g, cx, cy, 0, r, h, c);
    const [mx, my] = K.iso(cx, cy, h * .42), rx = 1.2247 * r * K.S, ry = .7071 * r * K.S;
    el('path', { d: `M${num(mx - rx)},${num(my)} A${num(rx)},${num(ry)} 0 0 0 ${num(mx + rx)},${num(my)}`, fill: 'none', stroke: FAM.cx.c, 'stroke-opacity': .7 }, g);
    [[-.26, -.14], [.24, -.16], [0, .24]].forEach(([dx, dy]) => K.box(g, cx + dx - .07, cy + dy - .07, h, .14, .14, .3, c));
  },
  // Servicios externos: armario con ranuras
  ext(K, P, cx, cy) {
    const c = FAM.ex.c, g = el('g', {}, P), w = 1.3, d = 1.1, h = 1.9, x = cx - w / 2, y = cy - d / 2;
    K.box(g, x, y, 0, w, d, h, c);
    for (let k = 0; k < 2; k++) {
      const z = .5 + k * .6;
      K.lin(g, [[x + .2, y + d, z], [x + w - .46, y + d, z]], { stroke: T.border2 });
      const [lx, ly] = K.iso(x + w - .22, y + d, z);
      el('circle', { cx: lx, cy: ly, r: Math.max(1.6, K.S * .07), class: 'iso-led' + (k === 0 ? ' vivo' : '') }, g);
    }
  },
  // Memoria y estado: pila de discos (base de datos o git)
  memoria(K, P, cx, cy) { const g = el('g', {}, P); [0, .32, .64].forEach((z) => K.cil(g, cx, cy, z, .8, .24, FAM.cx.c)); },
  // Verificación: podio con un check
  verif(K, P, cx, cy) {
    const c = FAM.ok.c, g = el('g', {}, P), w = 2.0, d = 1.4, h = .5, x = cx - w / 2, y = cy - d / 2;
    K.tronco(g, x, y, 0, w, d, h, .28, c);
    const pts: [number, number, number][] = [[cx - .38, cy, h + .62], [cx - .1, cy, h + .36], [cx + .42, cy, h + .95]];
    K.lin(g, pts, { stroke: c, 'stroke-width': 1.8 });
  },
  // Trazas y coste: monitor con la curva de gasto
  obs(K, P, cx, cy) {
    const c = FAM.ok.c, g = el('g', {}, P), x = cx - .85, y = cy - .07;
    K.box(g, cx - .15, cy - .15, 0, .3, .3, .32, FAM.ex.c);
    K.box(g, x, y, .32, 1.7, .14, 1.0, c);
    const v = [.22, .36, .3, .52, .46, .66, .6, .8], pts = v.map((a, i) => [x + .15 + i * .2, y + .14, .32 + .2 + a * .6] as [number, number, number]);
    K.lin(g, pts, { stroke: c, 'stroke-width': 1.3 });
  },
  // Humano: figura (el rosa de las notas a mano de la web)
  humano(K, P, cx, cy) {
    const c = FAM.hu.c, g = el('g', {}, P);
    K.cil(g, cx, cy, 0, .42, .8, c);
    const [hx, hy] = K.iso(cx, cy, 1.16), R = .3 * K.S;
    K.ext(hx - R, hy - R);
    el('circle', { cx: hx, cy: hy, r: R, fill: OSCURO_D, stroke: tonos(c).st }, g);
  },
};

function agente(K: Kit, P: Nodo, cx: number, cy: number, r: number, h: number, vel: number) {
  const c = FAM.ag.c, g = el('g', {}, P);
  const cerrar = orbita(K, g, cx, cy, h * .5, r * 1.6, c, vel);
  K.prisma(g, hexP(cx, cy, r), 0, h, c);
  K.poly(g, hexP(cx, cy, r * .55).map((p) => [p[0], p[1], h] as [number, number, number]), 'none', c, { 'stroke-opacity': .55 });
  const [px, py] = K.iso(cx, cy, h);
  el('ellipse', { cx: px, cy: py, rx: r * .14 * K.S * 1.2247, ry: r * .14 * K.S * .7071, class: 'iso-cerebro' }, g);
  cerrar();
}

// Recinto del sandbox: suelo discontinuo
function recinto(K: Kit, g: Nodo, x0: number, y0: number, x1: number, y1: number) {
  K.poly(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 'none', FAM.ct.c, { 'stroke-dasharray': '3 5', 'stroke-opacity': .55 });
}

export const FAMILIA_DE: Record<IdPieza, Familia> = {
  bucle: 'ag', sub: 'ag', instr: 'cx', contexto: 'cx', memoria: 'cx', tools: 'cap', skills: 'cap', mcp: 'cap',
  hooks: 'ct', sandbox: 'ct', verif: 'ok', obs: 'ok', humano: 'hu', ext: 'ex',
};

/** Una pieza sola, grande, sobre un trozo de suelo (ficha de anatomía). */
export function objetoSolo(id: IdPieza, S = 44, pad = 14): { contenido: string; viewBox: string } {
  const raiz = el('g', { class: 'iso-obj solo', style: `--gl:${FAM[FAMILIA_DE[id]].css}` });
  const K = crearKit(S, 0, 0, raiz);
  const suelo = el('g', {}, raiz);
  for (let i = -2; i <= 2; i++) { K.lin(suelo, [[i, -2.4, 0], [i, 2.4, 0]], { class: 'iso-red' }); K.lin(suelo, [[-2.4, i, 0], [2.4, i, 0]], { class: 'iso-red' }); }
  if (id === 'sandbox') { recinto(K, raiz, -2.2, -1.8, 2.2, 1.8); OBJ.sub(K, raiz, -.8, -.3); OBJ.tools(K, raiz, 1.0, .5); }
  else if (id === 'sub') { OBJ.sub(K, raiz, -.8, -.6); OBJ.sub(K, raiz, .9, .8); }
  else if (id === 'bucle') OBJ.agente(K, raiz, 0, 0);
  else OBJ[id](K, raiz, 0, 0);
  return { contenido: aTexto(raiz), viewBox: viewBox(K.B, pad) };
}

// ---------- Escalera de madurez: cada nivel añade un bloque sobre los anteriores ----------
export const FAM_ESCALERA: Familia[] = ['ag', 'cap', 'ct', 'cx', 'ok', 'ag'];
/** Seis columnas; cada una lleva su versión normal y la seleccionada (el CSS muestra una u otra). */
export function escaleraSVG(): { contenido: string; viewBox: string } {
  const S = 20, colW = 5.2, alto = .36, paso = .46, raiz = el('g'), K = crearKit(S, 0, 0, raiz);
  const [ax, ay] = K.iso(...W4(.6, 0), 0), [bx, by] = K.iso(...W4(6 * colW - .6, 0), 0);
  el('line', { x1: ax, y1: ay + 18, x2: bx, y2: by + 18, class: 'esc-suelo' }, raiz);
  for (let i = 0; i < 6; i++) {
    const [x, y] = W4((i + .5) * colW, 0);
    const col = el('g', { class: 'esc-col', 'data-i': i }, raiz);
    for (const sel of [false, true]) {
      const v = el('g', { class: sel ? 'v-sel' : 'v-norm' }, col);
      for (let k = 0; k <= i; k++) {
        const nuevo = k === i, c0 = FAM[FAM_ESCALERA[k]].c;
        const c = sel ? (nuevo ? c0 : mezcla(c0, T.surface, .5)) : mezcla(c0, T.surface, nuevo ? .55 : .28);
        K.box(el('g', { class: 'esc-bloque' + (nuevo ? ' nuevo' : '') }, v), x - .75, y - .75, k * paso, 1.5, 1.5, alto, c);
      }
    }
    const [, ty] = K.iso(x - .75, y - .75, i * paso + alto), [cx2] = K.iso(x, y, 0);
    el('text', { x: cx2, y: ty - 10, 'text-anchor': 'middle', class: 'esc-mas' }, col).hijos.push('+');
  }
  const B = K.B;
  return { contenido: aTexto(raiz), viewBox: `0 ${Math.round(B.y0 - 22)} ${Math.round(6 * colW * S)} ${Math.round(B.y1 - B.y0 + 46)}` };
}

// ---------- Torre de capas: qué te da hecho cada camino y qué pones tú ----------
export const CAPAS_TORRE: [string, Familia][] = [['Despliegue y sesión', 'ex'], ['Bucle', 'ag'], ['Herramientas', 'cap'], ['Contexto y compactación', 'cx'],
  ['Permisos y sandbox', 'ct'], ['Instrucciones y skills', 'cx'], ['Verificación', 'ok']];
/** Cada capa lleva sus dos versiones (hecha / la pones tú); el script elige según el camino. */
export function torreSVG(dadasIniciales: number[]): { contenido: string; viewBox: string } {
  const raiz = el('g'), K = crearKit(22, 0, 0, raiz), x = -1.2, y = -.8, w = 2.4, d = 1.6, h = .34, paso = .86;
  const tu = FAM.hu.c;
  CAPAS_TORRE.forEach(([n, f], i) => {
    const z = i * paso, c = FAM[f].c;
    const capa = el('g', { 'data-capa': i, class: dadasIniciales.includes(i) ? 'es-dada' : '' }, raiz);
    const dada = el('g', { class: 'dada', style: `animation-delay:${i * 70}ms` }, capa);
    K.box(dada, x, y, z, w, d, h, c);
    const tuya = el('g', { class: 'tuya' }, capa);
    const st = { stroke: tu, 'stroke-dasharray': '4 3', 'stroke-width': 1.2, 'stroke-opacity': .9 };
    K.poly(tuya, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], mezcla(tu, T.void, .035), 'none');
    K.poly(tuya, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], mezcla(tu, T.void, .05), 'none');
    K.lin(tuya, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h], [x, y, z + h]], st);
    K.lin(tuya, [[x, y + d, z + h], [x, y + d, z], [x + w, y + d, z], [x + w, y, z], [x + w, y, z + h]], st);
    K.lin(tuya, [[x + w, y + d, z], [x + w, y + d, z + h]], st);
    const [lx, ly] = K.iso(x + w, y, z + h / 2);
    el('line', { x1: lx + 2, y1: ly, x2: lx + 10, y2: ly, stroke: c, 'stroke-opacity': .6 }, dada);
    el('text', { x: lx + 14, y: ly + 4, class: 'torre-t', fill: c }, dada).hijos.push(n);
    el('line', { x1: lx + 2, y1: ly, x2: lx + 10, y2: ly, stroke: tu, 'stroke-opacity': .6 }, tuya);
    el('text', { x: lx + 14, y: ly + 4, class: 'torre-tu', fill: tu }, tuya).hijos.push('tú · ' + n);
  });
  const B = K.B;
  return { contenido: aTexto(raiz), viewBox: `${Math.round(B.x0 - 8)} ${Math.round(B.y0 - 10)} ${Math.round(B.x1 - B.x0 + 200)} ${Math.round(B.y1 - B.y0 + 20)}` };
}

