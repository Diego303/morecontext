// Dibuja el plano de RAG (plano.ts) con el motor isométrico de harness (iso.ts, svg.ts, paleta.ts). Devuelve el SVG
// serializado y la geometría que necesita el reproductor de cliente: el mismo contrato que construirArquitectura.
// Puerto de construirRag de TMP/rag/maqueta-rag.html; los colores sueltos de la maqueta pasan a tokens.
import { crearKit, rectP, W4, type Kit, type Punto } from '../harness/iso';
import { el, crudo, aTexto, num, viewBox, type Nodo } from '../harness/svg';
import { T, tonos, mezcla, OSCURO_D } from '../harness/paleta';
import { CEREBRO, PORTAPAPELES, type DatosArq } from '../harness/arquitectura';
import { FAM_RAG as FAM } from './familias';
import { NODOS, RUTAS, INSIGNIAS, type IdNodo, type NodoPlano } from './plano';

export interface DatosRag extends DatosArq {
  inicioDocs: [number, number];   // cima de los documentos: donde arranca la indexación
}
export interface ArquitecturaRag { contenido: string; viewBox: string; datos: DatosRag }

const RAD: Record<string, number> = { docs: .95, escaner: .9, lonchas: .95, nube: .85, fichero: .85, hnsw: .9, persona: .45, cruce: .7, candado: .8, bifurca: .7, fusion: .7, embudo: .85, barrera: .9, archivos: 1.0, cerebro: .95, lista: .9, respuesta: .95 };
const MEDIDOR_W = 58;

type NodoDib = NodoPlano & { id: IdNodo; x: number; y: number; grupo: Nodo; alto: number; cabeza?: [number, number] };

/** S = escala; rotulos = nombres, insignias, bocadillo y rejilla (el hero); interactivo = piezas enfocables. */
export function construirRag(cfg: { S: number; rotulos?: boolean; interactivo?: boolean; rejilla?: boolean }): ArquitecturaRag {
  const S = cfg.S, rot = cfg.rotulos !== false, raiz = el('g');
  const K: Kit = crearKit(S, 0, 0, raiz);
  const capaRej = el('g', { class: 'rej4' }, raiz);   // se rellena al final; va debajo de todo
  const [capaZ, capaE, capaN, capaB, capaR, capaX] = Array.from({ length: 6 }, () => el('g', {}, raiz));

  // --- zonas: indexación (offline) y consulta (en cada pregunta)
  const zona = (U0: number, V0: number, U1: number, V1: number, cls: string, lab: string) => {
    K.poly(capaZ, [W4(U0, V0), W4(U1, V0), W4(U1, V1), W4(U0, V1)], 'none', undefined, { class: 'zona4 ' + cls });
    if (!rot) return;
    const abajo = cls === 'q', [tx, ty] = K.iso(...W4(U0, abajo ? V1 : V0), 0);
    el('text', { x: tx + (abajo ? 6 : -4), y: ty - 8, class: 'zt4 ' + cls }, capaZ).hijos.push(lab);
  };
  zona(-1.7, -5.3, 19.9, .55, 'ix', 'indexación · offline, una vez y en cada cambio');
  zona(-1.7, 1.45, 19.9, 9.4, 'q', 'consulta · en cada pregunta');

  // --- conexiones, recortadas al borde de cada pieza y con flecha
  const radio = (id: IdNodo) => { const n: NodoPlano = NODOS[id]; return n.chico ? .6 : (RAD[n.t] ?? .8); };
  const recorta = (pts: [number, number][], r0: number, r1: number) => {
    const p = pts.map((q) => [...q] as [number, number]);
    const a = p[0], b = p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > r0) { a[0] += (b[0] - a[0]) / L * r0; a[1] += (b[1] - a[1]) / L * r0; }
    const n = p.length, c = p[n - 1], d = p[n - 2], M = Math.hypot(c[0] - d[0], c[1] - d[1]);
    if (M > r1) { c[0] -= (c[0] - d[0]) / M * r1; c[1] -= (c[1] - d[1]) / M * r1; }
    return p;
  };
  const uv = (pts: [number, number][]) => pts.map((p) => W4(p[0], p[1]));
  for (const [k, [a, b, pts, est]] of Object.entries(RUTAS)) {
    const q = recorta(uv(pts), radio(a), radio(b));
    K.lin(capaE, q.map((p): Punto => [p[0], p[1], .02]), { class: 'e4 ' + (est ?? ''), 'marker-end': `url(#fl-${est === 'den' ? 'r' : 'n'})`, 'data-arista': k });
  }

  // --- piezas: una forma por componente
  const placa = (g: Nodo, n: NodoDib, m = .6) => K.box(g, n.x - m, n.y - m, 0, 2 * m, 2 * m, .05, FAM[n.f].c);
  const anillo = (g: Nodo, x: number, y: number, z: number, R: number) => { const [ax, ay] = K.iso(x, y, z); el('ellipse', { cx: ax, cy: ay, rx: 1.2247 * R * S, ry: .7071 * R * S, class: 'anillo4' }, g); };
  // icono plano que mira al lector, apoyado en un punto del espacio
  const cartel = (g: Nodo, x: number, y: number, z: number, html: string, k = S / 36, cls = '') => { const [sx, sy] = K.iso(x, y, z); return crudo('g', { transform: `translate(${num(sx)} ${num(sy)}) scale(${k.toFixed(3)})`, class: 'cartel ' + cls }, html, g); };
  // icono tumbado en el plano del suelo
  const suelo = (g: Nodo, x: number, y: number, z: number, html: string, k = S / 30) => {
    const [ox, oy] = K.iso(x, y, z), m = [.866, .5, -.866, .5].map((v) => (v * k).toFixed(3)).join(' ');
    return crudo('g', { transform: `matrix(${m} ${num(ox)} ${num(oy)})`, class: 'ico4' }, html, g);
  };
  const barra = (g: Nodo, x0: number, y0: number, x1: number, y1: number, z: number, h: number, an: number, c: string) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), px = -dy / L * an / 2, py = dx / L * an / 2;
    return K.prisma(g, [[x0 + px, y0 + py], [x1 + px, y1 + py], [x1 - px, y1 - py], [x0 - px, y0 - py]], z, h, c);
  };
  // pila de hojas con la esquina doblada; devuelve la altura
  const hojas = (g: Nodo, n: NodoDib, c: string, k = 4, lineas = true) => {
    const w = 1.0, d = 1.25, cut = .26;
    for (let i = 0; i < k; i++) {
      const [dx, dy] = [[-.06, .04], [.05, -.03], [-.02, .06], [.04, 0]][i % 4];
      const x = n.x - w / 2 + dx, y = n.y - d / 2 + dy, z = i * .1, arriba = i === k - 1;
      K.prisma(g, [[x, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + d], [x, y + d]], z, .035, c,
        arriba ? {} : { t: { ...tonos(c), s: mezcla(c, T.surface, .04) }, st: mezcla(c, T.border, .42) });
      if (arriba) {
        K.poly(g, [[x + w - cut, y, z + .035], [x + w - cut, y + cut, z + .035], [x + w, y + cut, z + .035]], mezcla(c, T.surface, .18), mezcla(c, T.border, .7));
        if (lineas) [.7, .5, .62].forEach((L, j) => K.lin(g, [[x + .18, y + .4 + j * .24, z + .036], [x + .18 + L, y + .4 + j * .24, z + .036]], { stroke: c, 'stroke-opacity': .5 }));
      }
    }
    return (k - 1) * .1 + .04;
  };
  const cuadro = (g: Nodo, n: NodoDib, icono: string) => {
    const m = .45; K.box(g, n.x - m, n.y - m, 0, 2 * m, 2 * m, .14, T.muted);
    suelo(g, n.x, n.y, .14, icono);
    n.alto = .2; anillo(g, n.x, n.y, .05, .62);
  };

  const DIB: Record<string, (g: Nodo, n: NodoDib) => void> = {
    // Documentos: pila de páginas con la esquina doblada
    docs(g, n) { n.alto = hojas(g, n, FAM.ex.c, 4) + .2; anillo(g, n.x, n.y, .02, .95); },
    // Parsing: página plana bajo un pórtico que la escanea
    escaner(g, n) { const c = FAM.cap.c, e = FAM.ex.c; placa(g, n);
      const x = n.x - .42, y = n.y - .55, w = .84, d = 1.1;
      K.prisma(g, rectP(x, y, w, d), .05, .03, e, { t: { ...tonos(e), s: mezcla(e, T.surface, .06) } });
      [.55, .35, .5].forEach((L, j) => K.lin(g, [[x + .14, y + .3 + j * .26, .085], [x + .14 + L, y + .3 + j * .26, .085]], { stroke: e, 'stroke-opacity': .45 }));
      K.box(g, n.x - .62, n.y - .08, .05, .12, .16, .62, c); K.box(g, n.x + .5, n.y - .08, .05, .12, .16, .62, c);
      barra(g, n.x - .62, n.y, n.x + .62, n.y, .67, .09, .16, c);
      K.lin(g, [[n.x - .42, n.y, .09], [n.x + .42, n.y, .09]], { class: 'haz', stroke: FAM.cx.c, 'stroke-width': 1.6 });
      n.alto = .8; anillo(g, n.x, n.y, .05, .8); },
    // Chunking: el documento en lonchas; cada una lleva encima su capa de contexto (cian)
    lonchas(g, n) { const c = FAM.cap.c, x0 = n.x - .7, d = 1.15, y = n.y - d / 2;
      for (let i = 0; i < 4; i++) {
        const x = x0 + i * .38, lg = el('g', { class: 'loncha' }, g);
        K.box(lg, x, y, 0, .26, d, .42, c, { t: tonos(mezcla(c, T.border2, .5)) });
        K.box(lg, x, y, .42, .26, d, .07, FAM.cx.c, { t: tonos(FAM.cx.c) });
      }
      n.alto = .62; anillo(g, n.x, n.y, .02, .95); },
    // Embeddings: el texto convertido en puntos de un espacio
    nube(g, n) { const ch = n.chico, m = ch ? .42 : .6; placa(g, n, m);
      const s = '<path class="nb-ax" d="M-16,12 H18 M-16,12 V-20"/>'
        + [[-8, 2, 0], [-3, -9, 1], [3, -5, 1], [9, -14, 0], [12, 4, 0], [-11, -14, 0], [5, 6, 0]]
          .map(([x, y, k]) => `<circle class="nb-p${k ? ' k' : ''}" cx="${x}" cy="${y}" r="${k ? 2.6 : 2}"/>`).join('')
        + '<path class="nb-l" d="M-3,-9 L3,-5"/>';
      cartel(g, n.x, n.y, ch ? .5 : .75, s, S / (ch ? 50 : 36), 'nube');
      n.alto = ch ? .95 : 1.35; anillo(g, n.x, n.y, .05, m + .2); },
    // Índice BM25: fichero de cajones (de cada término, sus documentos)
    fichero(g, n) { const c = FAM.cx.c, w = 1.1, d = .9, h = .9, x = n.x - w / 2, y = n.y - d / 2;
      K.box(g, x, y, 0, w, d, h, c);
      [.22, .52].forEach((z) => {
        K.lin(g, [[x + .08, y + d, z + .22], [x + w - .08, y + d, z + .22]], { stroke: mezcla(c, T.border, .5) });
        K.lin(g, [[x + w / 2 - .12, y + d, z + .1], [x + w / 2 + .12, y + d, z + .1]], { stroke: c, 'stroke-opacity': .8, 'stroke-width': 1.4 });
      });
      K.txt(g, n.x, n.y, h + .002, 'BM25', 'top', { size: 9, fill: c, cls: 'iso-tp rg-mono' });
      n.alto = h; anillo(g, n.x, n.y, .02, .85); },
    // Índice vectorial: capas del grafo HNSW, cada una con sus nodos y aristas
    hnsw(g, n) { const c = FAM.cx.c, r = .72;
      [0, .34, .68].forEach((z, i) => {
        K.cil(g, n.x, n.y, z, r - i * .1, .2, c);
        const R = (r - i * .1) * .62, pts: [number, number, number][] = [0, 1.4, 2.6, 3.9, 5.1].slice(0, 5 - i).map((a) => [n.x + R * Math.cos(a), n.y + R * Math.sin(a), z + .2]);
        K.lin(g, [...pts, pts[0]], { stroke: c, 'stroke-opacity': .35 });
        pts.forEach((p) => { const [px, py] = K.iso(p[0], p[1], p[2]); el('circle', { cx: px, cy: py, r: Math.max(.7, 1.6 * S / 34), class: 'hn-n' }, g); });
      });
      n.alto = .9; anillo(g, n.x, n.y, .02, .9); },
    persona(g, n) { K.cil(g, n.x, n.y, 0, .36, .72, FAM.hu.c);
      const [hx, hy] = K.iso(n.x, n.y, 1.06);
      el('circle', { cx: hx, cy: hy, r: .26 * S, fill: OSCURO_D, stroke: tonos(FAM.hu.c).st }, g);
      n.cabeza = [hx, hy]; n.alto = 1.5; anillo(g, n.x, n.y, .02, .55); },
    // Reescritura y enrutado: un cruce de caminos
    cruce(g, n) { cuadro(g, n, '<path d="M-8,0 H-1 M-1,0 L6,-6 M-1,0 L6,6" class="gs-ex grueso"/><circle cx="-1" cy="0" r="2" class="g-ex"/>'); },
    // Filtros y permisos: candado sobre su peana
    candado(g, n) { const c = FAM.ct.c; placa(g, n, .5); K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .4, c);
      cartel(g, n.x, n.y, .95, '<path class="ck-a" d="M-7,-3 v-6 a7,7 0 0 1 14,0 v6"/><rect class="ck-b" x="-10" y="-3" width="20" height="16" rx="2"/><circle class="ck-o" cx="0" cy="4" r="2.4"/><path class="ck-o" d="M0,5 v4"/>', S / 34, 'candado');
      n.alto = 1.45; anillo(g, n.x, n.y, .05, .7); },
    // Recuperación híbrida: una consulta, dos caminos (léxico y denso)
    bifurca(g, n) { cuadro(g, n, '<path d="M8,0 H1 M1,0 L-6,-6" class="gs-cap grueso"/><path d="M1,0 L-6,6" class="gs-cx grueso"/><circle cx="1" cy="0" r="2" class="g-ex"/>'); },
    // Fusión RRF: dos listas que se vuelven una
    fusion(g, n) { cuadro(g, n, '<path d="M-8,-6 L-1,0 M-8,6 L-1,0" class="gs-cap grueso"/><path d="M-1,0 H8" class="gs-cx grueso"/><circle cx="-1" cy="0" r="2" class="g-ex"/>'); },
    // Reranker: embudo; entran muchos candidatos y salen pocos, ordenados
    embudo(g, n) { const c = FAM.cap.c; placa(g, n, .5); K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .3, c);
      cartel(g, n.x, n.y, 1.05, '<path class="em-f" d="M-17,-16 H17 L4,0 V12 H-4 V0 Z"/>' + [-12, -6, 0, 6, 12].map((x) => `<line class="em-e" x1="${x}" x2="${x}" y1="-25" y2="-19"/>`).join('') + '<line class="em-s" x1="0" x2="0" y1="15" y2="21"/>', S / 34, 'embudo');
      n.alto = 1.55; anillo(g, n.x, n.y, .05, .7); },
    // Umbral: barrera; se levanta si el mejor candidato lo supera
    barrera(g, n) { const c = FAM.ct.c; placa(g, n);
      const px = n.x - .42, py = n.y + .42;
      K.box(g, px - .08, py - .08, .05, .16, .16, .6, c);
      barra(el('g', { class: 'brazo-h' }, g), px, py, n.x + .6, n.y - .6, .5, .08, .1, c);
      K.box(el('g', { class: 'brazo-v' }, g), px - .05, py - .05, .6, .1, .1, .85, c);
      n.alto = .75; anillo(g, n.x, n.y, .05, .8); },
    // Contexto: hojas apiladas; el medidor de la ventana va en su rótulo
    archivos(g, n) { n.alto = hojas(g, n, FAM.cx.c, 4) + .01; anillo(g, n.x, n.y, .02, .95); },
    cerebro(g, n) { const r = .7; K.cil(g, n.x, n.y, 0, r, .1, FAM.ag.c);
      cartel(g, n.x, n.y, .85, CEREBRO, S / 38, 'cerebro'); n.alto = 1.55; anillo(g, n.x, n.y, .1, r + .15); },
    lista(g, n) { placa(g, n); K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .3, FAM.ok.c);
      cartel(g, n.x, n.y, .95, PORTAPAPELES, S / 34, 'lista5'); n.alto = 1.55; anillo(g, n.x, n.y, .05, .8); },
    // Respuesta: una hoja con sus marcas de cita
    respuesta(g, n) { placa(g, n, .5); K.box(g, n.x - .05, n.y - .05, .05, .1, .1, .3, FAM.ok.c);
      cartel(g, n.x, n.y, 1.0, '<path class="rs-b" d="M-13,-17 H7 L13,-11 V17 H-13 Z"/><line class="rs-l" x1="-8" x2="6" y1="-9" y2="-9"/><line class="rs-l" x1="-8" x2="2" y1="-2" y2="-2"/><line class="rs-l" x1="-8" x2="5" y1="5" y2="5"/>'
        + '<rect class="rs-c" x="3" y="-4.5" width="7" height="5" rx="1"/><rect class="rs-c" x="7" y="2.5" width="7" height="5" rx="1"/>', S / 34, 'resp');
      n.alto = 1.55; anillo(g, n.x, n.y, .05, .7); },
  };

  const nodos = {} as Record<IdNodo, NodoDib>;
  (Object.entries(NODOS) as [IdNodo, NodoPlano][])
    .map(([id, n0]) => { const [x, y] = W4(n0.U, n0.V); return { ...n0, id, x, y } as NodoDib; })
    .sort((a, b) => (a.x + a.y) - (b.x + b.y))
    .forEach((n) => {
      nodos[n.id] = n;
      n.grupo = el('g', {
        class: 'n4 t-' + n.t, 'data-id': n.id, style: `--gl:${FAM[n.f].css}`,
        ...(cfg.interactivo ? { tabindex: 0, role: 'button', 'aria-label': `${n.n}: ${n.s}. Abrir su ficha.` } : {}),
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
      const r = n.t === 'persona' ? .4 : (RAD[n.t] ?? .8) * .7;
      const bajo = K.iso(n.x + r, n.y + r, 0)[1], der = K.iso(n.x + r, n.y - r, 0)[0], izq = K.iso(n.x - r, n.y + r, 0)[0], [cx, cy] = K.iso(n.x, n.y, n.alto / 2);
      let x = cx, y1: number, an = 'middle';
      if (n.rp === 'der') { x = der + 10; an = 'start'; y1 = cy + 4; }
      else if (n.rp === 'izq') { x = izq - 10; an = 'end'; y1 = cy + 4; }
      else if (n.rp === 'izqabajo') { x = izq + 4; an = 'end'; y1 = bajo + 4; }
      else { y1 = bajo + 15; }
      const g = el('g', { class: 'r4' }, capaR);
      el('text', { x, y: y1, 'text-anchor': an, class: 'nm' }, g).hijos.push(n.n);
      if (n.id === 'contexto') {
        const x0 = x - MEDIDOR_W / 2, yb = y1 + 7;
        el('rect', { x: x0, y: yb, width: MEDIDOR_W, height: 4, rx: 1, class: 'med-f' }, g);
        el('rect', { x: x0, y: yb, width: 0, height: 4, rx: 1, class: 'med-v', 'data-medidor': '' }, g);
        el('text', { x: x0, y: yb + 15, 'text-anchor': 'start', class: 'med-t' }, g).hijos.push('ventana');
      }
      K.ext(x - 80, y1 + 12); K.ext(x + 80, y1 - 10);
    }
    // bocadillo de la persona
    const [cx, cy] = nodos.usuario.cabeza!, bw = 214, bx = cx - 30, by = cy - 66;
    const bub = el('g', { class: 'bub4' }, capaX);
    K.ext(bx, by); K.ext(bx + bw, by);
    el('rect', { x: bx, y: by, width: bw, height: 26, rx: 2 }, bub);
    el('path', { d: `M${num(bx + 30)},${num(by + 26)} L${num(cx)},${num(cy - 14)}`, class: 'bub4-cola' }, bub);
    el('text', { x: bx + bw / 2, y: by + 18, 'text-anchor': 'middle' }, bub);
  }

  // --- la bola: estela, halo y núcleo (el reproductor la mueve)
  const bola = el('g', { class: 'bola4', style: 'opacity:0' }, raiz);
  for (let i = 0; i < 12; i++) el('circle', { r: Math.max(.6, 3.6 * (1 - i / 12)) * S / 38, class: 'estela4', 'fill-opacity': (.5 * (1 - i / 12)).toFixed(2) }, bola);
  el('circle', { r: 15 * S / 38, fill: 'url(#halo-y)', class: 'halo4' }, bola);
  el('circle', { r: 4 * S / 38, class: 'bola-n' }, bola);

  // --- recorridos en pantalla, para el reproductor
  const cima = (id: IdNodo) => K.iso(nodos[id].x, nodos[id].y, nodos[id].alto + .25).map((v) => +num(v)) as [number, number];
  const rutas: Record<string, [number, number][]> = {};
  const destinos: Record<string, [string, string]> = {};
  for (const [k, [a, b, pts]] of Object.entries(RUTAS)) {
    rutas[k] = [cima(a), ...pts.slice(1, -1).map((q) => K.iso(...W4(q[0], q[1]), .3)), cima(b)].map(([x, y]) => [+num(x), +num(y)] as [number, number]);
    destinos[k] = [a, b];
  }

  // encuadre antes de la rejilla, que se dibuja debajo de todo y no cuenta
  const caja = { ...K.B };
  if (rot && cfg.rejilla !== false) for (let k = -14; k <= 26; k++) { K.lin(capaRej, [[k, -16, 0], [k, 20, 0]]); K.lin(capaRej, [[-6, k - 8, 0], [26, k - 8, 0]]); }

  return {
    contenido: aTexto(raiz),
    viewBox: rot ? viewBox(caja, 16, 26, 20, 14) : viewBox(caja, 4),
    datos: {
      rutas, insignia, destinos, inicio: cima('usuario'), inicioDocs: cima('docs'), medidorW: MEDIDOR_W,
      nombres: Object.fromEntries(Object.entries(NODOS).map(([id, n]) => [id, n.n])),
      familias: Object.fromEntries(Object.entries(NODOS).map(([id, n]) => [id, n.f])),
    },
  };
}
