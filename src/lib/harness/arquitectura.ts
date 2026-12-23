// Dibuja el plano (plano.ts) con el motor isométrico (iso.ts). Devuelve el SVG ya serializado y la geometría
// que necesita el reproductor de cliente (recorridos de la bola en coordenadas de pantalla).
import { crearKit, W4, type Kit, type Punto } from './iso';
import { el, crudo, aTexto, num, viewBox, type Nodo } from './svg';
import { FAM, T, tonos, mezcla, OSCURO_D } from './paleta';
import { G } from './glifos';
import { NODOS, RUTAS, INSIGNIAS, type IdNodo, type NodoPlano } from './plano';

export interface DatosArq {
  rutas: Record<string, [number, number][]>;   // recorrido de cada conexión, de origen a destino
  insignia: Record<string, string>;            // conexión → número de paso
  nombres: Record<string, string>;             // nodo → nombre
  familias: Record<string, string>;            // nodo → familia
  destinos: Record<string, [string, string]>;  // conexión → [origen, destino]
  inicio: [number, number];                    // cima del usuario: donde arranca la bola
  medidorW: number;
}
export interface Arquitectura { contenido: string; viewBox: string; datos: DatosArq }

const RAD: Record<string, number> = { puerta: .9, barrera: .9, semaforo: .9, terminal: .9, conector: .9, lista: .9, cruce: .7, cerebro: .95, archivos: 1.0, rack: .75, discos: .8, persona: .45 };

export const CEREBRO = `<path class="cer-c" d="M-26,6 C-30,-6 -24,-20 -12,-22 C-8,-28 4,-29 10,-24 C20,-26 29,-16 27,-6 C32,2 27,12 18,13 C15,19 6,20 2,16 C-2,21 -12,20 -14,14 C-24,16 -29,12 -26,6 Z"/>`
  + '<path class="cer-s" d="M-15,-10 C-9,-15 -3,-12 -1,-6 M2,-18 C6,-12 12,-12 16,-16 M-21,2 C-15,-3 -9,1 -5,6 M5,2 C11,-3 17,0 21,4 M-1,-6 C-3,0 -1,6 3,9"/>'
  + '<path class="cer-c tallo" d="M5,16 C6,21 8,25 11,27"/>'
  + '<circle class="cer-n" cx="-12" cy="-8" r="1.8"/><circle class="cer-n" cx="9" cy="-12" r="1.8"/><circle class="cer-n" cx="-6" cy="8" r="1.8"/><circle class="cer-n" cx="14" cy="4" r="1.8"/>';
export const PORTAPAPELES = '<rect class="cl-b" x="-13" y="-16" width="26" height="33" rx="2"/><rect class="cl-c" x="-6" y="-19" width="12" height="6" rx="1.5"/>'
  + [0, 1, 2].map((i) => `<rect class="cl-x" x="-8.5" y="${-8 + i * 8}" width="4.5" height="4.5" rx=".8"/><path class="cl-t" pathLength="1" d="M-8,${-5.5 + i * 8} l1.6,1.6 l3,-3.6"/><line class="cl-l" x1="-1" x2="${8 - (i % 2) * 3}" y1="${-5.7 + i * 8}" y2="${-5.7 + i * 8}"/>`).join('');
const SEMAFORO = '<rect class="sem-b" x="-7.5" y="-21" width="15" height="40" rx="3"/><circle class="luz4 deny" cx="0" cy="-11.5" r="4"/><circle class="luz4 ask" cx="0" cy="-1" r="4"/><circle class="luz4 allow" cx="0" cy="9.5" r="4"/>';

type NodoDib = NodoPlano & { id: IdNodo; x: number; y: number; grupo: Nodo; alto: number; cabeza?: [number, number] };

/** S = escala; rotulos = nombres, insignias, bocadillo y rejilla (el hero); interactivo = piezas enfocables. */
export function construirArquitectura(cfg: { S: number; rotulos?: boolean; interactivo?: boolean; rejilla?: boolean }): Arquitectura {
  const S = cfg.S, rot = cfg.rotulos !== false, raiz = el('g');
  const K: Kit = crearKit(S, 0, 0, raiz);
  const capaRej = el('g', { class: 'rej4' }, raiz);   // se rellena al final; va debajo de todo
  const [capaZ, capaE, capaN, capaB, capaR, capaX] = Array.from({ length: 6 }, () => el('g', {}, raiz));

  // --- zonas: harness, API del modelo y sandbox
  const zona = (U0: number, V0: number, U1: number, V1: number, cls: string, lab: string | null) => {
    K.poly(capaZ, [W4(U0, V0), W4(U1, V0), W4(U1, V1), W4(U0, V1)], 'none', undefined, { class: 'zona4 ' + cls });
    if (lab && rot) { const [tx, ty] = K.iso(...W4(U0, V1), 0); el('text', { x: tx + 6, y: ty - 6, class: 'zt4 ' + cls }, capaZ).hijos.push(lab); }
  };
  zona(1.75, -4.6, 20.6, 8.9, 'h', 'harness');
  zona(9.15, -1.15, 12.45, 1.75, 'api', null);
  zona(9.05, 2.0, 11.75, 4.05, 'sb', null);

  // --- conexiones, recortadas al borde de cada módulo y con flecha
  const radio = (id: IdNodo) => { const n: NodoPlano = NODOS[id]; return n.t === 'cerebro' && n.chico ? .65 : (RAD[n.t] ?? .8); };
  const recorta = (pts: [number, number][], r0: number, r1: number) => {
    const p = pts.map((q) => [...q] as [number, number]);
    const a = p[0], b = p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > r0) { a[0] += (b[0] - a[0]) / L * r0; a[1] += (b[1] - a[1]) / L * r0; }
    const n = p.length, c = p[n - 1], d = p[n - 2], M = Math.hypot(c[0] - d[0], c[1] - d[1]);
    if (M > r1) { c[0] -= (c[0] - d[0]) / M * r1; c[1] -= (c[1] - d[1]) / M * r1; }
    return p;
  };
  const uv = (pts: [number, number][]) => pts.map((p) => W4(p[0], p[1]));
  const marca = (e?: string) => `url(#fl-${e === 'den' ? 'r' : e === 'lee' ? 'c' : 'n'})`;
  const suelo = (q: [number, number][]): Punto[] => q.map((p) => [p[0], p[1], .02]);
  for (const [k, [a, b, pts, est, trazos]] of Object.entries(RUTAS)) {
    if (trazos) {
      const gs = el('g', { class: 'e4g', 'data-arista': k }, capaE);
      trazos.forEach(([tp, e, flecha], ix) => {
        let q = uv(tp);
        if (ix === 0) q = recorta(q, radio(a), 0);
        if (flecha) q = recorta(q, 0, .4);
        K.lin(gs, suelo(q), { class: 'e4 ' + e, 'marker-end': flecha ? marca(e) : undefined });
      });
      continue;
    }
    K.lin(capaE, suelo(recorta(uv(pts), radio(a), radio(b))), { class: 'e4 ' + (est ?? ''), 'marker-end': marca(est), 'data-arista': k });
  }

  // --- módulos, de atrás hacia delante
  const anillo = (g: Nodo, x: number, y: number, z: number, R: number) => { const [ax, ay] = K.iso(x, y, z); el('ellipse', { cx: ax, cy: ay, rx: 1.2247 * R * S, ry: .7071 * R * S, class: 'anillo4' }, g); };
  // icono plano que mira al lector, apoyado en un punto del espacio
  const cartel = (g: Nodo, x: number, y: number, z: number, html: string, k = S / 36, cls = '') => { const [sx, sy] = K.iso(x, y, z); return crudo('g', { transform: `translate(${num(sx)} ${num(sy)}) scale(${k.toFixed(3)})`, class: 'cartel ' + cls }, html, g); };
  const placa = (g: Nodo, n: NodoDib, m = .6) => K.box(g, n.x - m, n.y - m, 0, 2 * m, 2 * m, .05, FAM[n.f].c);
  const barra = (g: Nodo, x0: number, y0: number, x1: number, y1: number, z: number, h: number, an: number, c: string) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), px = -dy / L * an / 2, py = dx / L * an / 2;
    return K.prisma(g, [[x0 + px, y0 + py], [x1 + px, y1 + py], [x1 - px, y1 - py], [x0 - px, y0 - py]], z, h, c);
  };
  const DIB: Record<string, (g: Nodo, n: NodoDib) => void> = {
    // hook: una puerta que la tarea atraviesa
    puerta(g, n) { placa(g, n);
      cartel(g, n.x, n.y, .05, '<rect class="arco" x="-12" y="-26" width="3.5" height="26"/><rect class="arco" x="8.5" y="-26" width="3.5" height="26"/><rect class="arco" x="-15" y="-31" width="30" height="5" rx="1"/><line class="escan6" x1="-7" x2="7" y1="-23" y2="-23"/>', S / 30, 'arco-g');
      n.alto = 1.05; anillo(g, n.x, n.y, .05, .8); },
    // PreToolUse: barrera que se levanta si no hay objeción
    barrera(g, n) { const c = FAM[n.f].c; placa(g, n);
      const px = n.x - .42, py = n.y + .42;
      K.box(g, px - .08, py - .08, .05, .16, .16, .6, c);
      barra(el('g', { class: 'brazo-h' }, g), px, py, n.x + .6, n.y - .6, .5, .08, .1, c);
      K.box(el('g', { class: 'brazo-v' }, g), px - .05, py - .05, .6, .1, .1, .85, c);
      n.alto = .75; anillo(g, n.x, n.y, .05, .8); },
    // Permisos: semáforo deny / ask / allow
    semaforo(g, n) { const c = FAM[n.f].c; placa(g, n);
      K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .55, c);
      cartel(g, n.x, n.y, 1.15, SEMAFORO, S / 34);
      n.alto = 1.75; anillo(g, n.x, n.y, .05, .8); },
    // Modelo y subagente: un cerebro sobre su peana
    cerebro(g, n) { const ch = n.chico, r = ch ? .45 : .7;
      K.cil(g, n.x, n.y, 0, r, .1, FAM.ag.c);
      cartel(g, n.x, n.y, ch ? .55 : .85, CEREBRO, S / (ch ? 58 : 38), 'cerebro');
      n.alto = ch ? 1.0 : 1.55; anillo(g, n.x, n.y, .1, r + .15); },
    // Herramientas: un terminal
    terminal(g, n) { const c = FAM[n.f].c; placa(g, n);
      K.box(g, n.x - .5, n.y + .1, .05, 1.0, .42, .05, c);
      K.box(g, n.x - .5, n.y - .2, .05, 1.0, .08, .7, c);
      K.txt(g, n.x - .36, n.y - .12, .52, '$_', 'front', { anchor: 'start', size: 12, fill: T.text2, cls: 'term-t' });
      K.txt(g, n.x + .02, n.y - .12, .52, '▍', 'front', { anchor: 'start', size: 11, fill: FAM.cx.c, cls: 'term-cur' });
      n.alto = .85; anillo(g, n.x, n.y, .05, .8); },
    // Proxy MCP: un conector con candado
    conector(g, n) { const c = FAM.cap.c; placa(g, n);
      K.cil(g, n.x, n.y, .05, .4, .32, c);
      [[-.14, -.1], [.12, .14]].forEach(([dx, dy]) => K.box(g, n.x + dx - .05, n.y + dy - .05, .37, .1, .1, .22, c));
      cartel(g, n.x + .55, n.y - .55, .55, G.lock(0, 0, 1.1), S / 30, 'candado5');
      n.alto = .7; anillo(g, n.x, n.y, .05, .8); },
    // stop_reason: un cruce
    cruce(g, n) { const m = .45; K.box(g, n.x - m, n.y - m, 0, 2 * m, 2 * m, .14, T.muted);
      const [ox, oy] = K.iso(n.x, n.y, .14), k = S / 30, mt = [.866, .5, -.866, .5].map((v) => (v * k).toFixed(3)).join(' ');
      crudo('g', { transform: `matrix(${mt} ${num(ox)} ${num(oy)})`, class: 'ico4' }, G.fork(), g);
      n.alto = .2; anillo(g, n.x, n.y, .05, .62); },
    // Verificación: una lista de comprobación
    lista(g, n) { placa(g, n); K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .3, FAM.ok.c);
      cartel(g, n.x, n.y, .95, PORTAPAPELES, S / 34, 'lista5');
      n.alto = 1.55; anillo(g, n.x, n.y, .05, .8); },
    rack(g, n) { K.box(g, n.x - .5, n.y - .42, 0, 1.0, .84, 1.15, FAM.ex.c);
      for (let k = 0; k < 2; k++) K.lin(g, [[n.x - .34, n.y + .42, .4 + k * .42], [n.x + .16, n.y + .42, .4 + k * .42]], { stroke: T.border2 });
      n.alto = 1.15; anillo(g, n.x, n.y, .02, .7); },
    discos(g, n) { [0, .3, .6].forEach((z) => K.cil(g, n.x, n.y, z, .7, .22, FAM.cx.c)); n.alto = .84; anillo(g, n.x, n.y, .02, .85); },
    persona(g, n) { K.cil(g, n.x, n.y, 0, .36, .72, FAM.hu.c);
      const [hx, hy] = K.iso(n.x, n.y, 1.06);
      el('circle', { cx: hx, cy: hy, r: .26 * S, fill: OSCURO_D, stroke: tonos(FAM.hu.c).st }, g);
      n.cabeza = [hx, hy]; n.alto = 1.5; anillo(g, n.x, n.y, .02, .55); },
    // Contexto: ficheros planos apilados (prompt de sistema, CLAUDE.md, historial, mensaje)
    archivos(g, n) { const c = FAM.cx.c, w = 1.05, d = 1.3, cut = .28;
      [[-.06, .04], [.05, -.03], [-.02, .06], [.04, 0]].forEach(([dx, dy], i) => {
        const x = n.x - w / 2 + dx, y = n.y - d / 2 + dy, z = i * .1;
        const hoja: [number, number][] = [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + d], [x, y + d]];
        K.prisma(g, hoja, z, .035, c, i === 3 ? {} : { t: { ...tonos(c), s: mezcla(c, T.surface, .04) }, st: mezcla(c, T.border, .42) });
        if (i === 3) {
          K.poly(g, [[x + w - cut, y, z + .035], [x + w - cut, y + cut, z + .035], [x + w, y + cut, z + .035]], mezcla(c, T.surface, .18), mezcla(c, T.border, .7));
          [.75, .55, .68].forEach((L, j) => K.lin(g, [[x + .2, y + .42 + j * .24, z + .036], [x + .2 + L, y + .42 + j * .24, z + .036]], { stroke: c, 'stroke-opacity': .55 }));
        }
      });
      n.alto = .45; anillo(g, n.x, n.y, .02, .95); },
  };
  const nodos = {} as Record<IdNodo, NodoDib>;
  (Object.entries(NODOS) as [IdNodo, NodoPlano][])
    .map(([id, n0]) => { const [x, y] = W4(n0.U, n0.V); return { ...n0, id, x, y } as NodoDib; })
    .sort((a, b) => (a.x + a.y) - (b.x + b.y))
    .forEach((n) => {
      nodos[n.id] = n;
      n.grupo = el('g', {
        class: 'n4 t-' + n.t, 'data-id': n.id, 'data-ficha': n.ficha, style: `--gl:${FAM[n.f].css}`,
        ...(cfg.interactivo ? { tabindex: 0, role: 'button', 'aria-label': `${n.n}${n.g ? ` (${n.g})` : ''}: ${n.s}. Abrir su ficha en la anatomía.` } : {}),
      }, capaN);
      DIB[n.t](n.grupo, n);
    });

  // --- insignias de orden y rótulos
  const insignia: Record<string, string> = {};
  for (const [numero, , , ks] of INSIGNIAS) for (const k of ks) insignia[k] = numero;
  if (rot) {
    for (const [numero, U, V, ks, cls] of INSIGNIAS) {
      const [bx, by] = K.iso(...W4(U, V), .02);
      const g = el('g', { class: 'b4 ' + (cls ?? ''), transform: `translate(${num(bx)} ${num(by)})`, 'data-insignia': ks.join(' ') }, capaB);
      el('circle', { r: numero.length > 1 ? 8.5 : 7.5 }, g);
      el('text', { y: 3.2, 'text-anchor': 'middle' }, g).hijos.push(numero);
    }
    for (const n of Object.values(nodos)) {
      const r = n.t === 'cerebro' ? (n.chico ? .45 : .7) : n.t === 'archivos' ? .75 : n.t === 'cruce' ? .45 : n.t === 'persona' ? .4 : .6;
      const bajo = K.iso(n.x + r, n.y + r, 0)[1], alto = K.iso(n.x - r, n.y - r, n.alto)[1] - (n.t === 'persona' ? 4 : 0);
      const der = K.iso(n.x + r, n.y - r, 0)[0], izq = K.iso(n.x - r, n.y + r, 0)[0], [cx, cy] = K.iso(n.x, n.y, n.alto / 2);
      let x = cx, y1: number, y2: number, an = 'middle';
      if (n.rp === 'arriba') { y1 = alto - 10; y2 = alto - 6; }
      else if (n.rp === 'der') { x = der + 10; an = 'start'; y1 = cy + 4; y2 = cy + 10; }
      else if (n.rp === 'derabajo') { x = der - 6; an = 'start'; y1 = bajo + 6; y2 = bajo + 17; }
      else if (n.rp === 'izqabajo') { x = izq + 6; an = 'end'; y1 = bajo - 2; y2 = bajo + 13; }
      else if (n.rp === 'izq') { x = izq - 10; an = 'end'; y1 = cy + 4; y2 = cy + 10; }
      else if (n.rp === 'izqarriba') { x = izq - 2; an = 'end'; y1 = cy - 26; y2 = cy - 15; }
      else { y1 = bajo + 14; y2 = bajo + 25; }
      const g = el('g', { class: 'r4' }, capaR);
      el('text', { x, y: y1, 'text-anchor': an, class: 'nm' }, g).hijos.push(n.n);
      if (n.id === 'contexto') {
        const W = 58, x0 = an === 'end' ? x - W : an === 'start' ? x : x - W / 2, yb = y1 + 7;
        el('rect', { x: x0, y: yb, width: W, height: 4, rx: 1, class: 'med-f' }, g);
        el('rect', { x: x0, y: yb, width: 0, height: 4, rx: 1, class: 'med-v', 'data-medidor': '' }, g);
        el('line', { x1: x0 + W * .85, x2: x0 + W * .85, y1: yb - 2, y2: yb + 6, class: 'med-l' }, g);
        el('text', { x: x0, y: yb + 15, 'text-anchor': 'start', class: 'med-t' }, g).hijos.push('ventana');
      }
      K.ext(x - 70, y2 + 4); K.ext(x + 70, y1 - 10);
    }
  }

  // --- extras: enlace de aprobación y bocadillo del usuario
  if (rot) {
    const u = nodos.usuario, p = nodos.permisos, [cx, cy] = u.cabeza!;
    const [px, py] = K.iso(p.x, p.y, .5);
    el('path', { d: `M${num(px - 30)},${num(py + 6)} C${num(px - 250)},${num(py + 150)} ${num(cx + 60)},${num(cy + 260)} ${num(cx + 6)},${num(cy + 26)}`, class: 'ask4', 'marker-end': 'url(#fl-p)' }, capaX);
    const bub = el('g', { class: 'bub4' }, capaX), bx = cx - 71, by = cy - 78;
    K.ext(bx, by);
    el('rect', { x: bx, y: by, width: 142, height: 26, rx: 2 }, bub);
    el('path', { d: `M${num(bx + 71)},${num(by + 26)} L${num(cx)},${num(cy - 40)}`, class: 'bub4-cola' }, bub);
    el('text', { x: bx + 71, y: by + 18, 'text-anchor': 'middle' }, bub);
  }

  // --- la bola: estela, halo y núcleo (el reproductor la mueve)
  const bola = el('g', { class: 'bola4', style: 'opacity:0' }, raiz);
  for (let i = 0; i < 12; i++) el('circle', { r: Math.max(.6, 3.6 * (1 - i / 12)) * S / 38, class: 'estela4', 'fill-opacity': (.5 * (1 - i / 12)).toFixed(2) }, bola);
  el('circle', { r: 15 * S / 38, fill: 'url(#halo-y)', class: 'halo4' }, bola);
  el('circle', { r: 4 * S / 38, class: 'bola-n' }, bola);

  // --- recorridos en pantalla, para el reproductor
  const cima = (id: IdNodo) => K.iso(nodos[id].x, nodos[id].y, nodos[id].alto + .25);
  const rutas: Record<string, [number, number][]> = {};
  const destinos: Record<string, [string, string]> = {};
  for (const [k, [a, b, pts]] of Object.entries(RUTAS)) {
    rutas[k] = [cima(a), ...pts.slice(1, -1).map((q) => K.iso(...W4(q[0], q[1]), .3)), cima(b)].map(([x, y]) => [+num(x), +num(y)] as [number, number]);
    destinos[k] = [a, b];
  }
  const inicio = cima('usuario').map((v) => +num(v)) as [number, number];

  // encuadre antes de la rejilla, que se dibuja debajo de todo y no cuenta
  const caja = { ...K.B };
  if (rot && cfg.rejilla !== false) for (let k = -14; k <= 24; k++) { K.lin(capaRej, [[k, -14, 0], [k, 18, 0]]); K.lin(capaRej, [[-6, k - 8, 0], [24, k - 8, 0]]); }

  return {
    contenido: aTexto(raiz),
    viewBox: rot ? viewBox(caja, 14, 30, 26, 14) : viewBox(caja, 4),
    datos: {
      rutas, insignia, destinos, inicio, medidorW: 58,
      nombres: Object.fromEntries(Object.entries(NODOS).map(([id, n]) => [id, n.n])),
      familias: Object.fromEntries(Object.entries(NODOS).map(([id, n]) => [id, n.f])),
    },
  };
}
