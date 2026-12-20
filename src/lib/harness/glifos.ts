// Glifos 2D con el mismo vocabulario que el isométrico (hexágono = agente, hoja = contexto, tecla = herramienta,
// puerta y escudo = control, podio = verificación, figura = persona). SVG estático hecho en el build.
// Puerto de la maqueta v6 con su versión final («contorno fino, sin rellenos ni detalles internos»): los detalles
// que la maqueta ocultaba con CSS (chips, líneas finas, órbitas, LEDs) ni siquiera se emiten.
import { escapar } from './svg';

type F = 'ag' | 'cx' | 'cap' | 'ct' | 'ok' | 'hu' | 'ex';
type Flecha = 'n' | 'c' | 'r' | 'g' | 'y' | 'p';
const f1 = (n: number) => (+n).toFixed(1);
const hxPts = (x: number, y: number, r: number) => Array.from({ length: 6 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 3; return f1(x + r * Math.cos(a)) + ',' + f1(y + r * Math.sin(a)); }).join(' ');

export const G = {
  hex: (x: number, y: number, r: number, f: F = 'ag', o: { t?: string } = {}) =>
    `<polygon points="${hxPts(x, y, r)}" class="g-${f}"/>` + (o.t ? G.t(x, y + r + 9, o.t) : ''),
  doc: (x: number, y: number, w = 16, h = 20, f: F = 'cx') => {
    const x0 = x - w / 2, y0 = y - h / 2, k = Math.min(5, w * .3);
    return `<path d="M${f1(x0)},${f1(y0)} h${f1(w - k)} l${f1(k)},${f1(k)} v${f1(h - k)} h${f1(-w)} Z" class="g-${f}"/>`;
  },
  db: (x: number, y: number, w = 22, h = 22, f: F = 'cx') => {
    const ry = w * .2, l = x - w / 2, r = x + w / 2, t = y - h / 2 + ry, b = y + h / 2 - ry;
    return `<path d="M${f1(l)},${f1(t)} V${f1(b)} A${f1(w / 2)},${f1(ry)} 0 0 0 ${f1(r)},${f1(b)} V${f1(t)}" class="g-${f}"/><ellipse cx="${x}" cy="${f1(t)}" rx="${f1(w / 2)}" ry="${f1(ry)}" class="g-${f}"/>`;
  },
  key: (x: number, y: number, s = 16, lab = '', f: F = 'cap') => {
    const i = s * .16;
    return `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${s}" height="${s}" rx="2.5" class="g-${f}"/>`
      + (lab ? `<text x="${x}" y="${f1(y - s / 2 + i * .7 + s * .33)}" class="gk" font-size="${f1(s * .42)}" text-anchor="middle" dominant-baseline="central">${escapar(lab)}</text>` : '');
  },
  cards: (x: number, y: number, hi = -1, f: F = 'cap') =>
    [-13, 0, 13].map((a, i) => { const c = i === hi ? 'cx' : f;
      return `<g transform="rotate(${a} ${x} ${y + 10})"><rect x="${x - 7}" y="${y - 10}" width="14" height="19" rx="2" class="g-${c}"/><rect x="${x - 4 + i * 2}" y="${y - 12.5}" width="6" height="3" rx="1" class="g-${c}"/></g>`; }).join(''),
  plug: (x: number, y: number, s = 1) =>
    `<line x1="${f1(x - 3 * s)}" x2="${f1(x - 3 * s)}" y1="${f1(y - 8 * s)}" y2="${f1(y - 13 * s)}" class="gs-cap"/><line x1="${f1(x + 3 * s)}" x2="${f1(x + 3 * s)}" y1="${f1(y - 8 * s)}" y2="${f1(y - 13 * s)}" class="gs-cap"/>`
    + `<circle cx="${x}" cy="${y}" r="${f1(8 * s)}" class="g-cap"/><circle cx="${x}" cy="${f1(y - 2 * s)}" r="${f1(2.2 * s)}" class="g-dato"/>`,
  gate: (x: number, y: number, h = 26, w = 18, f: F = 'ct') => {
    const t = y - h / 2;
    return `<rect x="${f1(x - w / 2)}" y="${f1(t + 3)}" width="3.2" height="${f1(h - 3)}" class="g-${f}"/><rect x="${f1(x + w / 2 - 3.2)}" y="${f1(t + 3)}" width="3.2" height="${f1(h - 3)}" class="g-${f}"/>`
      + `<rect x="${f1(x - w / 2 - 3)}" y="${f1(t)}" width="${w + 6}" height="4" rx="1" class="g-${f}"/>`;
  },
  shield: (x: number, y: number, s = 1, f: F = 'ct') =>
    `<path d="M${x},${f1(y - 10 * s)} L${f1(x + 9 * s)},${f1(y - 6.5 * s)} V${f1(y + 1 * s)} C${f1(x + 9 * s)},${f1(y + 7 * s)} ${f1(x + 4 * s)},${f1(y + 10 * s)} ${x},${f1(y + 12 * s)} C${f1(x - 4 * s)},${f1(y + 10 * s)} ${f1(x - 9 * s)},${f1(y + 7 * s)} ${f1(x - 9 * s)},${f1(y + 1 * s)} V${f1(y - 6.5 * s)} Z" class="g-${f}"/>`,
  podium: (x: number, y: number, w = 26, h = 12) =>
    `<polygon points="${f1(x - w / 2)},${f1(y + h / 2)} ${f1(x + w / 2)},${f1(y + h / 2)} ${f1(x + w / 2 - 4)},${f1(y - h / 2)} ${f1(x - w / 2 + 4)},${f1(y - h / 2)}" class="g-ok"/>`
    + `<path d="M${f1(x - 6)},${f1(y - h / 2 - 7)} l4,4 l8,-9" class="gs-ok grueso"/>`,
  check: (x: number, y: number, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" class="g-ok"/><path d="M${f1(x - r * .45)},${f1(y + r * .02)} l${f1(r * .32)},${f1(r * .34)} l${f1(r * .6)},${f1(-r * .62)}" class="gs-ok grueso"/>`,
  mon: (x: number, y: number, w = 28, h = 18) => {
    const x0 = x - w / 2, y0 = y - h / 2, v = [.3, .45, .38, .6, .52, .78, .7, .9];
    return `<line x1="${x}" x2="${x}" y1="${f1(y + h / 2)}" y2="${f1(y + h / 2 + 4)}" class="gs-ex"/><rect x="${f1(x0)}" y="${f1(y0)}" width="${w}" height="${h}" rx="2" class="g-ok"/>`
      + `<polyline points="${v.map((a, i) => f1(x0 + 3 + i * (w - 6) / 7) + ',' + f1(y0 + h - 3 - a * (h - 6))).join(' ')}" class="gs-ok"/>`;
  },
  person: (x: number, y: number, s = 1) =>
    `<path d="M${f1(x - 7 * s)},${f1(y + 9 * s)} Q${f1(x - 7 * s)},${f1(y - 1 * s)} ${x},${f1(y - 1 * s)} Q${f1(x + 7 * s)},${f1(y - 1 * s)} ${f1(x + 7 * s)},${f1(y + 9 * s)} Z" class="g-hu"/><circle cx="${x}" cy="${f1(y - 6.5 * s)}" r="${f1(4.4 * s)}" class="g-hu"/>`,
  rack: (x: number, y: number, w = 18, h = 26) => {
    let s = `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${w}" height="${h}" rx="1.5" class="g-ex"/>`;
    for (let i = 0; i < 3; i++) { const yy = y - h / 2 + 6 + i * (h - 8) / 3; s += `<line x1="${f1(x - w / 2 + 3)}" x2="${f1(x + w / 2 - 7)}" y1="${f1(yy)}" y2="${f1(yy)}" class="gs-ex"/>`; }
    return s;
  },
  lock: (x: number, y: number, s = 1) => `<path d="M${f1(x - 4 * s)},${f1(y - 2 * s)} v${f1(-3.5 * s)} a${f1(4 * s)},${f1(4 * s)} 0 0 1 ${f1(8 * s)},0 v${f1(3.5 * s)}" class="gs-ct"/><rect x="${f1(x - 6 * s)}" y="${f1(y - 2 * s)}" width="${f1(12 * s)}" height="${f1(9 * s)}" rx="1.5" class="g-ct"/>`,
  zone: (x: number, y: number, w: number, h: number, lab = '', f: F = 'ct') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="g-zona z-${f}"/>` + (lab ? `<text x="${x + 5}" y="${y + 9}" class="gt z-${f}t">${escapar(lab)}</text>` : ''),
  tank: (x: number, y: number, w = 22, h = 26, lv = .6) => {
    const x0 = x - w / 2, y0 = y - h / 2, ly = y0 + h * (1 - lv);
    return `<rect x="${f1(x0)}" y="${f1(y0)}" width="${w}" height="${h}" rx="1.5" class="g-tanque"/><rect x="${f1(x0 + 1)}" y="${f1(ly)}" width="${w - 2}" height="${f1(y0 + h - ly - 1)}" class="g-liquido"/>`;
  },
  lupa: (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="6" class="g-cx"/><line x1="${x + 4.5}" y1="${y + 4.5}" x2="${x + 9}" y2="${y + 9}" class="gs-cx grueso"/>`,
  reloj: (x: number, y: number, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" class="g-ex"/><path d="M${x},${f1(y - r * .65)} V${y} L${f1(x + r * .5)},${f1(y + r * .3)}" class="gs-ex"/>`,
  term: (x: number, y: number, w: number, h: number, filas = 5) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="g-ex"/><line x1="${x}" x2="${x + w}" y1="${y + 6}" y2="${y + 6}" class="gs-ex"/>`;
    for (let i = 0; i < filas; i++) s += `<line x1="${x + 5}" x2="${f1(x + 5 + (w - 14) * [.8, .5, .9, .35, .7, .6][i % 6])}" y1="${y + 12 + i * 5}" y2="${y + 12 + i * 5}" class="gs-ex"/>`;
    return s;
  },
  arr: (d: string, c: Flecha = 'n', extra = '') => `<path d="${d}" class="gl l-${c} ${extra}" marker-end="url(#fl-${c})"/>`,
  ln: (d: string, c: Flecha = 'n', extra = '') => `<path d="${d}" class="gl l-${c} ${extra}"/>`,
  t: (x: number, y: number, s: string, c = '', a = 'middle') => `<text x="${x}" y="${y}" class="gt ${c}" text-anchor="${a}">${escapar(s)}</text>`,
  nota: (x: number, y: number, s: string, a = 'middle', size = 13) => `<text x="${x}" y="${y}" class="gn" font-size="${size}" text-anchor="${a}">${escapar(s)}</text>`,
  X: (x: number, y: number, s = 4.5) => `<path d="M${x - s},${y - s} L${x + s},${y + s} M${x + s},${y - s} L${x - s},${y + s}" class="gx"/>`,
  fork: () => `<path d="M-8,0 H-1 M-1,0 L6,-6 M-1,0 L6,6" class="gs-ex grueso"/><circle cx="-1" cy="0" r="2" class="g-ex"/>`,
};

/** Sin notas a mano ni pies de esquema (la versión final de la galería los quitó). */
const limpiar = (s: string) => s.replace(/<text[^>]*class="gn"[^>]*>[^<]*<\/text>/g, '').replace(/<text x="[^"]*" y="(9[4-9]|10\d)(\.\d)?"[^>]*>[^<]*<\/text>/g, '');

/** SVG de un glifo. Sin `aria`, es decorativo (aria-hidden). */
export function SV(w: number, h: number, inner: string, aria = '', cls = ''): string {
  const cuerpo = cls.includes('ico') || cls.includes('libre') ? inner : limpiar(inner);
  const a11y = aria ? `role="img" aria-label="${escapar(aria)}"` : 'aria-hidden="true" focusable="false"';
  return `<svg viewBox="0 0 ${w} ${h}" class="gsvg ${cls}" ${a11y}>${cuerpo}</svg>`;
}

// ---------- Galería: un esquema por harness (220 × 104) ----------
export const ESQ: Record<string, () => string> = {
  claudecode: () =>
    G.zone(66, 6, 148, 86, 'sandbox') + G.arr('M37,50 L78,50', 'p') + G.person(24, 54)
    + G.ln('M112,44 L136,24') + G.ln('M116,52 L146,60') + G.ln('M110,58 L130,80') + G.ln('M114,56 L182,82')
    + G.hex(98, 50, 14, 'ag') + G.key(144, 22, 15, '$_') + G.key(164, 22, 15, '✎') + G.key(184, 22, 15, '↗')
    + G.hex(156, 58, 7) + G.hex(178, 58, 7) + G.cards(136, 78, 1) + G.plug(186, 84, .8),
  sdk: () =>
    G.zone(24, 10, 172, 76, 'tu proceso', 'ex')
    + G.ln('M106,48 L130,40') + G.ln('M106,52 L130,60')
    + G.hex(90, 50, 14, 'ag') + G.key(140, 38, 15, '$_') + G.key(160, 38, 15, '✎') + G.cards(150, 64, -1),
  managed: () =>
    G.zone(6, 14, 52, 70, 'sesión', 'cx') + [0, 1, 2, 3, 4].map((i) => `<rect x="14" y="${28 + i * 10}" width="${36 - (i % 2) * 8}" height="6" rx="1" class="g-cx"/>`).join('')
    + G.zone(144, 14, 70, 70, 'manos · sandbox', 'ct')
    + G.arr('M60,42 L80,42', 'c') + G.arr('M80,56 L60,56', 'c') + G.arr('M116,49 L140,49', 'y')
    + G.hex(98, 49, 14, 'ag') + G.key(164, 42, 15, '$_') + G.key(186, 42, 15, '✎') + G.key(175, 64, 15, '↗')
    + G.lock(128, 74, .9) + G.t(98, 80, 'cerebro'),
  inicial: () =>
    G.ln('M36,40 L58,22') + G.ln('M36,44 L58,48') + G.ln('M36,48 L58,74')
    + G.hex(24, 44, 12, 'ag') + G.t(24, 70, 'inicializa')
    + G.doc(66, 22, 13, 16) + G.doc(66, 48, 13, 16) + G.doc(66, 74, 13, 16)
    + G.ln('M74,48 L136,36', 'c') + G.ln('M74,48 L166,36', 'c') + G.ln('M74,48 L196,36', 'c')
    + G.arr('M145,30 L156,30', 'n') + G.arr('M175,30 L186,30', 'n')
    + G.hex(136, 30, 8) + G.hex(166, 30, 8) + G.hex(196, 30, 8) + G.t(166, 52, 'una funcionalidad')
    + G.t(166, 62, 'por sesión'),
  pge: () =>
    G.hex(22, 48, 11, 'ag', { t: 'planner' }) + G.arr('M34,48 L50,48') + G.doc(60, 48, 14, 18) + G.t(60, 70, 'spec')
    + G.arr('M68,48 L86,48', 'c') + G.hex(104, 48, 14, 'ag') + G.t(104, 76, 'generator')
    + G.arr('M121,48 L148,50', 'y') + G.podium(168, 54, 32, 14) + G.t(168, 76, 'evaluator')
    + G.arr('M168,36 C168,10 110,8 106,28', 'g') + G.t(140, 12, 'contrato · feedback', 'g'),
  compilador: () =>
    Array.from({ length: 8 }, (_, i) => { const x = 22 + (i % 4) * 30, y = 24 + Math.floor(i / 4) * 32; return G.zone(x - 12, y - 12, 24, 24, '', 'ct') + G.hex(x, y, 7); }).join('')
    + G.ln('M136,24 L162,38', 'c') + G.ln('M136,56 L162,46', 'c')
    + G.db(176, 42, 22, 24) + G.t(176, 64, 'git + locks') + G.ln('M176,70 L176,78') + G.podium(176, 86, 30, 12)
    + G.t(66, 82, '~16 agentes, uno por contenedor'),
  research: () =>
    [16, 38, 62, 84].map((y) => G.arr(`M44,50 L80,${y}`, 'y') + G.arr(`M98,${y} L132,50`, 'c')).join('')
    + G.hex(30, 50, 14, 'ag') + G.t(30, 76, 'líder')
    + [16, 38, 62, 84].map((y) => G.hex(90, y, 8)).join('') + G.hex(144, 50, 9) + G.t(144, 70, 'citas')
    + G.arr('M155,50 L178,50') + G.doc(192, 50, 16, 20) + G.t(192, 72, 'informe'),
  freehand: () =>
    G.hex(60, 46, 16, 'ag') + G.arr('M80,46 L112,46', 'y') + G.key(132, 46, 24, '$_')
    + G.ln('M150,46 L168,46', 'n', 'discont') + G.mon(190, 44, 34, 22) + G.t(190, 70, 'coste por turno', 'g')
    + G.t(60, 78, 'prompt ~200 palabras'),
  byo: () =>
    G.hex(26, 46, 13, 'ag') + G.arr('M41,46 L58,46', 'y') + G.gate(70, 46, 30, 18)
    + G.arr('M82,40 L102,26') + G.arr('M82,46 L102,46') + G.arr('M82,52 L102,66')
    + G.key(112, 24, 15, '$_') + G.key(112, 46, 15, 'rd') + G.key(112, 68, 15, 'wr')
    + G.ln('M70,64 C70,80 70,82 70,84', 'p', 'discont') + G.person(70, 92, .7)
    + G.t(176, 38, 'Go · ~1.000 líneas', 'b') + G.t(176, 52, 'deniega por defecto') + G.t(176, 64, 'aprobación con diff'),
  codex: () =>
    G.doc(26, 44, 16, 20) + G.t(26, 68, 'AGENTS.md') + G.arr('M36,44 L84,46', 'c')
    + G.zone(70, 8, 142, 82, 'workspace-write', 'ct')
    + G.hex(110, 48, 14, 'ag') + G.ln('M126,44 L150,32') + G.ln('M126,54 L156,66')
    + G.key(158, 30, 15, '$_') + G.key(180, 30, 15, '✎') + G.check(170, 66, 8) + G.t(170, 84, 'auto_review', 'g'),
  deepagents: () =>
    G.hex(70, 50, 13, 'ag')
    + G.ln('M103,44 L140,30', 'c') + G.doc(150, 28, 15, 18) + G.t(176, 31, 'FS virtual', '', 'start')
    + G.arr('M103,56 L140,70', 'y') + G.hex(150, 72, 7) + G.hex(172, 72, 7) + G.t(184, 75, 'task', '', 'start'),
  opencode: () =>
    G.hex(70, 50, 13, 'ag', { t: 'build' }) + G.hex(150, 50, 13, 'ag', { t: 'plan' }) + G.lock(160, 40, .7)
    + G.t(110, 16, 'un bucle, dos perfiles'),
  goose: () =>
    [[44, 24], [44, 76], [176, 24], [176, 76]].map(([x, y]) => G.ln(`M${x},${y} L110,50`, 'c')).join('')
    + G.hex(110, 50, 14, 'ag') + [[44, 24], [44, 76], [176, 24], [176, 76]].map(([x, y]) => G.plug(x, y + 4, .75)).join('')
    + G.doc(204, 50, 14, 18),
  aider: () =>
    G.person(26, 52) + G.arr('M40,44 L76,44', 'p') + G.arr('M76,58 L40,58', 'y')
    + G.hex(96, 50, 14, 'ag') + G.arr('M113,50 L150,50', 'c') + G.db(168, 50, 22, 24) + G.t(168, 74, 'commit')
    + G.ln('M104,64 L124,80', 'g') + G.check(130, 84, 7) + G.t(150, 87, 'lint + tests', 'g', 'start') + G.t(96, 24, 'mapa del repo'),
  swe: () =>
    G.hex(30, 50, 13, 'ag') + G.arr('M45,50 L72,50', 'y') + G.term(76, 18, 98, 64, 8)
    + G.gate(196, 50, 28, 16) + G.t(196, 80, 'linter', 'r') + G.ln('M174,50 L186,50', 'r'),
  harnessbase: () =>
    G.hex(16, 36, 9) + G.arr('M26,36 L48,36') + G.hex(58, 36, 9) + G.arr('M68,36 L90,36')
    + G.gate(104, 34, 24, 16, 'hu') + G.person(104, 37, .55) + G.arr('M115,36 L138,36') + G.hex(148, 36, 9)
    + G.arr('M158,36 L180,38') + G.podium(198, 40, 26, 11)
    + G.t(16, 58, 'explora') + G.t(58, 58, 'diseña') + G.t(104, 58, 'GATE#1', 'p') + G.t(148, 58, 'construye') + G.t(198, 58, 'revisa', 'g')
    + G.ln('M146,64 C140,76 112,80 90,84', 'r', 'discont') + G.shield(80, 86, .6) + G.t(66, 89, 'guard', 'r', 'end')
    + G.ln('M154,64 C160,74 168,78 174,82', 'c', 'discont') + G.db(184, 86, 16, 14) + G.t(196, 89, 'ledger', 'c', 'start'),
};

// ---------- Patrones y antipatrones: el mecanismo en miniatura (150 × 60) ----------
export const DIA: Record<string, () => string> = {
  'divulgacion-progresiva': () => G.cards(26, 32, 1) + G.t(26, 56, 'solo nombres') + G.arr('M42,26 C70,12 84,14 98,24', 'c') + G.hex(116, 30, 12, 'ag') + G.t(116, 56, 'cuerpo bajo demanda'),
  'salida-minima': () => G.doc(16, 24, 16, 22, 'ex') + G.doc(22, 30, 16, 22, 'ex') + G.arr('M34,30 L56,30') + G.doc(66, 30, 14, 18) + G.t(66, 54, 'a fichero')
    + G.term(88, 10, 56, 38, 2) + '<line x1="93" x2="138" y1="38" y2="38" class="gs-ct grueso"/>' + G.t(116, 54, 'ERROR: causa', 'r'),
  'poka-yoke': () => G.hex(22, 30, 11) + G.arr('M35,30 L58,30', 'y') + G.key(74, 30, 26, '/abs') + G.arr('M89,30 L112,30', 'g') + G.check(126, 30, 9) + G.t(100, 56, 'rutas absolutas'),
  'tool-search': () => Array.from({ length: 8 }, (_, i) => G.key(12 + (i % 4) * 14, 18 + Math.floor(i / 4) * 16, 11, '', 'ex')).join('') + G.lupa(76, 26) + G.arr('M88,30 L104,30', 'c') + G.key(114, 30, 13, '$_') + G.hex(136, 30, 9) + G.t(34, 56, 'en espera') + G.t(124, 56, 'la que hace falta'),
  'oraculo': () => G.podium(24, 32, 30, 14) + G.t(24, 52, 'GCC', 'g') + [12, 30, 48].map((y) => G.arr(`M42,30 L96,${y}`, 'g')).join('') + [12, 30, 48].map((y) => G.hex(106, y, 7)).join('') + G.t(132, 33, 'reparte', '', 'start'),
  'orquestador': () => G.hex(24, 30, 13, 'ag') + [12, 30, 48].map((y) => G.arr(`M40,30 L76,${y}`, 'y') + G.arr(`M92,${y} L116,30`, 'c')).join('') + [12, 30, 48].map((y) => G.hex(84, y, 7)).join('') + G.doc(128, 30, 14, 18),
  'lista-json': () => '<rect x="8" y="6" width="74" height="48" rx="2" class="g-cx"/>' + [0, 1, 2, 3].map((i) => `<rect x="14" y="${12 + i * 10}" width="7" height="7" rx="1" class="${i < 2 ? 'g-ok' : 'g-ex'}"/>` + (i < 2 ? `<path d="M15,${16 + i * 10} l2,2 l3.5,-4" class="gs-ok"/>` : '')).join('')
    + G.hex(124, 30, 12) + G.arr('M110,32 C96,34 88,36 24,36', 'y') + G.t(124, 54, 'solo passes'),
  'rutina-arranque': () => G.t(12, 32, 'pwd', 'b', 'start') + G.arr('M32,29 L42,29') + G.db(54, 29, 16, 18) + G.arr('M64,29 L76,29') + G.doc(86, 29, 13, 16) + G.arr('M95,29 L106,29') + G.key(116, 29, 15, 'init') + G.arr('M125,29 L134,29') + '<path d="M137,22 L146,29 L137,36 Z" class="g-ok"/>' + G.t(76, 54, 'git log · progreso · init.sh · prueba'),
  'comprobacion-final': () => [0, 1, 2, 3].map((i) => `<circle cx="${14 + i * 24}" cy="30" r="5" class="g-ex"/>` + G.ln(`M${19 + i * 24},30 L${33 + i * 24},30`)).join('') + G.podium(124, 34, 30, 12) + G.nota(75, 54, 'una vez, al final'),
  'vault-proxy': () => G.zone(4, 6, 76, 48, 'sandbox') + G.hex(36, 32, 11) + G.arr('M48,32 L74,32', 'y') + G.gate(84, 32, 26, 14) + G.ln('M118,32 L98,32', 'r', 'discont') + G.lock(128, 32, 1.1) + G.t(128, 54, 'token', 'r'),
  'cuarentena': () => G.zone(4, 6, 66, 48, 'sin privilegios') + G.doc(24, 34, 13, 16, 'ex') + G.hex(50, 34, 9, 'ex') + G.arr('M72,32 L100,32', 'c') + G.t(86, 26, 'resumen') + G.hex(118, 32, 11) + G.key(141, 32, 11, '$_'),
  'low-high': () => [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${12 + i * 16}" cy="38" r="5" class="${i === 2 || i === 4 ? 'g-ct' : 'g-ok'}"/>`).join('') + G.t(52, 54, 'effort low') + G.arr('M44,32 C60,10 100,8 112,18', 'r') + G.arr('M76,32 C86,18 100,16 112,22', 'r') + G.hex(126, 26, 11, 'ag') + G.t(126, 50, 'high', 'y'),
  // antipatrones
  'instrucciones-hinchadas': () => '<rect x="10" y="20" width="44" height="34" class="g-tanque"/>' + G.doc(32, 26, 26, 44, 'cx') + '<rect x="19" y="4" width="26" height="16" class="g-rojo"/>' + G.X(72, 30) + G.hex(116, 30, 12) + G.ln('M102,30 L84,30', 'n', 'discont') + G.t(116, 54, 'ignora reglas'),
  'registrar-todo': () => G.db(28, 34, 28, 30) + [0, 1, 2, 3, 4, 5].map((i) => G.doc(60 + (i % 3) * 14, 18 + Math.floor(i / 3) * 22, 11, 14, 'ex')).join('') + G.t(122, 26, '413', 'r', 'start') + G.t(122, 38, 'ficheros', '', 'start') + G.t(122, 52, '1 medalla', '', 'start'),
  'espejo-api': () => G.hex(18, 30, 11) + Array.from({ length: 12 }, (_, i) => G.key(48 + (i % 4) * 15, 12 + Math.floor(i / 4) * 17, 12, '', 'ex')).join('') + G.nota(126, 34, '¿cuál?', 'middle', 15),
  'todo-por-adelantado': () => '<rect x="8" y="8" width="86" height="42" class="g-tanque"/>' + Array.from({ length: 15 }, (_, i) => G.key(18 + (i % 5) * 16, 17 + Math.floor(i / 5) * 12, 11, '', 'ex')).join('') + G.ln('M98,30 L112,30', 'n', 'discont') + G.hex(126, 30, 11) + G.t(51, 58, 'antes de empezar', 'r'),
  'organigrama': () => G.hex(75, 10, 7) + [35, 75, 115].map((x) => G.ln(`M75,16 L${x},26`, 'r', 'discont') + G.hex(x, 30, 6) + [-12, 12].map((d) => G.ln(`M${x},35 L${x + d},44`, 'r', 'discont') + G.hex(x + d, 49, 4.5)).join('')).join(''),
  'delegacion-vaga': () => G.hex(18, 30, 11) + [12, 30, 48].map((y) => G.arr(`M30,30 L60,${y}`, 'y') + G.hex(68, y, 6) + G.arr(`M76,${y} L110,30`, 'r')).join('') + G.doc(122, 30, 13, 16, 'ct') + G.t(122, 52, '×3 lo mismo', 'r'),
  'one-shotting': () => '<rect x="10" y="12" width="70" height="36" class="g-tanque"/>' + '<rect x="14" y="24" width="118" height="10" rx="2" class="g-ag"/>' + '<line x1="80" x2="80" y1="6" y2="54" class="gs-ct grueso"/>' + G.X(104, 46) + G.t(45, 58, 'ventana') + G.t(116, 20, 'a medias', 'r'),
  'fallo-silencioso': () => G.rack(20, 30, 18, 28) + G.X(20, 30, 6) + G.arr('M34,30 L74,30', 'n', 'discont') + G.doc(88, 30, 16, 20, 'ok') + G.check(104, 20, 6) + G.nota(128, 34, '¿día tranquilo?', 'middle', 12),
  'edita-su-check': () => G.hex(20, 30, 11) + G.arr('M33,30 L72,30', 'r') + '<path d="M64,22 l6,-6 l4,4 l-6,6 z" class="g-ct"/>' + G.check(92, 30, 10) + G.X(92, 30, 7) + G.t(124, 34, '>100', 'r', 'start') + G.t(124, 46, 'aserciones', '', 'start'),
  'rondas-sin-limite': () => G.hex(24, 30, 11) + '<path d="M38,24 C60,6 88,6 106,22" class="gl l-r" marker-end="url(#fl-r)"/><path d="M106,38 C88,54 60,54 38,36" class="gl l-r" marker-end="url(#fl-r)"/>' + G.check(118, 30, 9) + G.t(72, 34, '×50', 'r'),
  'permiso-para-todo': () => G.person(20, 34) + [0, 1, 2, 3].map((i) => `<rect x="${44 + i * 6}" y="${8 + i * 6}" width="46" height="16" rx="2" class="g-hu"/><text x="${54 + i * 6}" y="${19 + i * 6}" class="gt p">✓ sí</text>`).join('') + G.t(124, 34, '93 %', 'r', 'start') + G.t(124, 46, 'aceptados', '', 'start'),
  'marca-de-tiempo': () => [['12:04', 'ct'], ['sistema', 'ex'], ['tools', 'ex'], ['CLAUDE.md', 'ex']].map(([t, f], i) => `<rect x="${6 + i * 34}" y="16" width="32" height="16" rx="1.5" class="g-${f}"/><text x="${22 + i * 34}" y="27" class="gt" text-anchor="middle">${t}</text>`).join('')
    + '<line x1="6" x2="140" y1="40" y2="40" class="gs-ct discont"/>' + G.t(73, 54, 'cambia el inicio → caché rota', 'r'),
};

// ---------- Iconos de familia (32 × 32): mapa, disciplinas, cifras y línea de tiempo ----------
export const ICO: Record<string, () => string> = {
  agente: () => G.hex(16, 17, 9, 'ag'),
  piezas: () => G.hex(11, 12, 6) + G.doc(23, 12, 8, 10) + G.key(11, 25, 8) + G.shield(23, 24, .45),
  construir: () => G.key(9, 22, 10) + G.ln('M15,19 L19,14', 'y') + G.hex(23, 11, 7),
  tanque: () => G.tank(16, 16, 18, 22, .55),
  tecla: () => G.key(10, 20, 12, '$') + G.plug(23, 18, .6),
  subagentes: () => G.hex(10, 16, 7) + G.ln('M17,14 L22,9') + G.ln('M17,18 L22,23') + G.hex(25, 8, 4) + G.hex(25, 24, 4),
  disco: () => G.db(16, 16, 18, 20),
  podio: () => G.podium(16, 21, 22, 10),
  escudo: () => G.shield(16, 15, .95),
  monitor: () => G.mon(16, 14, 22, 15),
  pares: () => '<rect x="4" y="8" width="11" height="16" rx="2" class="g-ok"/><rect x="17" y="8" width="11" height="16" rx="2" class="g-ct"/>' + G.X(22.5, 16, 3),
  rejilla: () => [[9, 9], [23, 9], [9, 23], [23, 23]].map(([x, y], i) => G.hex(x, y, 5.5, i === 3 ? 'hu' : 'ag')).join(''),
  hoja: () => G.doc(16, 16, 16, 21),
  persona: () => G.person(11, 19, .9) + G.ln('M18,16 L22,14', 'p') + G.hex(25, 12, 5.5),
  aviso: () => G.doc(16, 16, 16, 21, 'ct') + '<text x="16" y="22" class="gt r" text-anchor="middle" font-size="9">!!</text>',
  pensar: () => G.key(16, 16, 20, 'think', 'ex'),
  reinicio: () => '<path d="M24,10 A9,9 0 1 0 25,20" class="gl l-c" marker-end="url(#fl-c)"/>' + G.tank(16, 16, 8, 10, .4),
  sprints: () => [0, 1, 2].map((i) => `<rect x="${5 + i * 8}" y="${8 + i * 2}" width="6" height="${16 - i * 2}" rx="1" class="g-ex"/>`).join(''),
  recorte: () => G.doc(16, 16, 16, 21, 'cx') + '<rect x="8" y="16" width="16" height="10" class="g-rojo"/>',
  rituales: () => [0, 1, 2].map((i) => G.check(8 + i * 8, 16, 4)).join(''),
  multi: () => G.hex(10, 16, 6) + G.hex(22, 9, 5) + G.hex(22, 23, 5),
  enchufe: () => G.plug(16, 19, .9),
  busca: () => G.key(9, 22, 9, '', 'ex') + G.key(19, 24, 9, '', 'ex') + G.lupa(20, 11),
  cache: () => G.db(13, 17, 16, 20) + G.reloj(24, 23, 6),
  // añadidos para las páginas nuevas
  reloj: () => G.reloj(16, 16, 11),
  barras: () => [[5, 14], [13, 9], [21, 4]].map(([x, alto]) => `<rect x="${x}" y="${26 - (22 - alto)}" width="6" height="${22 - alto}" rx="1" class="g-ok"/>`).join('') + '<line x1="3" x2="29" y1="27" y2="27" class="gs-ex"/>',
  estandar: () => G.doc(11, 15, 13, 17) + G.plug(23, 20, .6),
};

export const ico = (k: string, cls = '') => {
  const f = ICO[k];
  if (!f) throw new Error(`harness/glifos: no existe el icono «${k}»`);
  return SV(32, 32, f(), '', 'ico ' + cls);
};

/** Fórmula: modelo + harness = agente. */
export function formulaSVG(): string {
  const modelo = '<circle cx="22" cy="26" r="14" class="g-modelo"/>' + [[16, 21], [26, 19], [22, 29], [30, 28], [15, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" class="g-neurona"/>`).join('') + G.ln('M16,21 L26,19 L22,29 L15,31 M22,29 L30,28 M26,19 L30,28', 'n');
  const harness = '<rect x="78" y="10" width="40" height="32" rx="3" class="g-zona z-ct"/>' + G.key(88, 20, 9) + G.doc(108, 20, 8, 10) + G.shield(88, 34, .4) + G.check(108, 34, 4);
  const agente = G.hex(176, 26, 13, 'ag');
  return SV(200, 52, modelo + '<text x="50" y="31" class="g-op">+</text>' + harness + '<text x="140" y="31" class="g-op">=</text>' + agente, '', 'fsvg');
}

/** Balanza del debate: menos harness frente a más harness. */
export function balanzaSVG(): string {
  const capas = (['ex', 'ct', 'cx', 'ok', 'cap'] as F[]).map((f, i) => `<rect x="118" y="${86 - i * 7}" width="36" height="6" rx="1" class="g-${f}"/>`).join('');
  return SV(170, 160, '<g><line x1="18" x2="152" y1="40" y2="58" class="gs-ex grueso"/>'
    + '<line x1="24" x2="24" y1="41" y2="74" class="gs-ex"/><line x1="136" x2="136" y1="56" y2="94" class="gs-ex"/>'
    + '<path d="M2,74 h44 l-5,7 h-34 z" class="g-ex"/><path d="M114,94 h44 l-5,7 h-34 z" class="g-ex"/>'
    + G.hex(16, 63, 8, 'ag') + G.key(35, 66, 12, '$')
    + capas + G.hex(136, 49, 7)
    + '</g><polygon points="85,48 74,128 96,128" class="g-ex"/><circle cx="85" cy="48" r="3.5" class="g-ag"/>'
    + G.t(24, 96, 'menos', 'b') + G.t(136, 116, 'más', 'b')
    + G.nota(85, 150, 'depende del modelo', 'middle', 15), '', 'libre');
}
