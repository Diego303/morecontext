// Glifos 2D de la sección /rag/: uno por valor del campo `glifo` (content.config.ts), con el lenguaje de las piezas
// del plano (contorno fino, sin rellenos). Usa las primitivas de harness (G, SV) y sus clases g-*, gs-*, gl.
import { G, SV } from '../harness/glifos';

const ICO_RAG: Record<string, () => string> = {
  hojas: () => G.doc(12, 18, 13, 17, 'ex') + G.doc(19, 14, 13, 17, 'cx'),
  capas: () => [['ok', 6], ['cx', 12], ['cap', 18], ['ex', 24]].map(([f, y]) => `<path d="M6,${y} L16,${+y - 4} L26,${y} L16,${+y + 4} Z" class="g-${f}"/>`).join(''),
  escaner: () => G.doc(16, 19, 14, 16, 'ex') + '<rect x="6" y="7" width="3" height="16" class="g-cap"/><rect x="23" y="7" width="3" height="16" class="g-cap"/><rect x="5" y="5" width="22" height="3" rx="1" class="g-cap"/><line x1="9" x2="23" y1="15" y2="15" class="gs-cx grueso"/>',
  lonchas: () => [0, 1, 2, 3].map((i) => `<rect x="${5 + i * 6}" y="11" width="4.5" height="15" rx=".5" class="g-cap"/><rect x="${5 + i * 6}" y="7" width="4.5" height="3" rx=".5" class="g-cx"/>`).join(''),
  nube: () => '<path d="M6,26 H27 M6,26 V5" class="gs-ex"/>' + [[11, 19, 0], [14, 11, 1], [19, 14, 1], [23, 8, 0], [24, 21, 0], [10, 9, 0]].map(([x, y, k]) => k ? `<circle cx="${x}" cy="${y}" r="2.2" class="g-dato"/>` : `<circle cx="${x}" cy="${y}" r="1.7" class="g-ex"/>`).join('') + G.ln('M14,11 L19,14', 'c'),
  hnsw: () => [[24, 11, 0], [17, 8.5, 1], [10, 6, 2]].map(([y, rx, i]) => `<ellipse cx="16" cy="${y}" rx="${rx}" ry="${3.2 - i * .5}" class="g-cx"/>`).join('') + [[9, 24], [16, 22], [23, 24], [12, 11], [20, 11], [16, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" class="g-dato"/>`).join(''),
  bifurca: () => '<path d="M27,16 H17 M17,16 L6,8" class="gs-cap grueso"/><path d="M17,16 L6,24" class="gs-cx grueso"/><circle cx="17" cy="16" r="2.4" class="g-ex"/>',
  cruce: () => '<path d="M5,16 H15 M15,16 L26,7 M15,16 L26,25" class="gs-ex grueso"/><circle cx="15" cy="16" r="2.4" class="g-ex"/>',
  embudo: () => '<path d="M5,9 H27 L19,18 V26 H13 V18 Z" class="g-cap"/>' + [8, 12, 16, 20, 24].map((x) => `<line x1="${x}" x2="${x}" y1="3" y2="6.5" class="gs-ex"/>`).join('') + '<line x1="16" x2="16" y1="27" y2="30" class="gs-cx grueso"/>',
  respuesta: () => '<path d="M7,4 H21 L26,9 V28 H7 Z" class="g-ok"/><line x1="10" x2="19" y1="12" y2="12" class="gs-ex"/><line x1="10" x2="16" y1="17" y2="17" class="gs-ex"/><line x1="10" x2="18" y1="22" y2="22" class="gs-ex"/><rect x="18" y="14.5" width="5" height="4" rx="1" class="g-ok"/>',
  ciclo: () => '<path d="M24,10 A9,9 0 1 0 25.5,19" class="gl l-c" marker-end="url(#fl-c)"/>' + G.doc(16, 16, 8, 10, 'cap'),
  grafo: () => G.ln('M8,9 L17,15 L25,8 M17,15 L11,24 M17,15 L24,23 M8,9 L11,24', 'c') + [[8, 9], [17, 15], [25, 8], [11, 24], [24, 23]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 3 : 2.3}" class="g-cx"/>`).join(''),
  imagen: () => '<rect x="5" y="7" width="22" height="18" rx="2" class="g-cx"/><path d="M7,23 L13,15 L17,20 L20,17 L25,23" class="gs-cx"/><circle cx="21" cy="12" r="2" class="g-ag"/>',
  bucle: () => G.hex(16, 16, 6.5, 'ag') + '<path d="M26,12 A11,11 0 1 0 26,20" class="gl l-y" marker-end="url(#fl-y)"/>',
  podio: () => G.podium(16, 21, 22, 10),
  lista: () => '<rect x="8" y="6" width="16" height="22" rx="2" class="g-ok"/><rect x="12" y="4" width="8" height="4" rx="1" class="g-ok"/>' + [0, 1, 2].map((i) => `<path d="M11,${13 + i * 5} l1.6,1.6 l3,-3.4" class="gs-ok"/><line x1="18" x2="${22 - (i % 2) * 2}" y1="${13.5 + i * 5}" y2="${13.5 + i * 5}" class="gs-ex"/>`).join(''),
  reloj: () => G.reloj(16, 16, 11),
  candado: () => G.lock(16, 17, 1.35),
  monitor: () => G.mon(16, 14, 22, 15),
  balanza: () => '<line x1="16" x2="16" y1="6" y2="26" class="gs-ex"/><line x1="6" x2="26" y1="9" y2="9" class="gs-ex grueso"/><path d="M3,17 L6,9 L9,17 Z" class="g-cx"/><path d="M23,17 L26,9 L29,17 Z" class="g-ag"/><path d="M11,27 H21" class="gs-ex grueso"/>',
  horizonte: () => '<line x1="3" x2="29" y1="22" y2="22" class="gs-ex"/><path d="M8,22 A8,8 0 0 1 24,22" class="g-ag"/>' + [[16, 8], [7, 12], [25, 12]].map(([x, y]) => `<line x1="${x}" x2="${x + (x === 16 ? 0 : x < 16 ? -2 : 2)}" y1="${y}" y2="${y - 3}" class="gs-ag"/>`).join(''),
  rejilla: () => [[6, 6, 'cx'], [17, 6, 'ag'], [6, 17, 'ok'], [17, 17, 'ct']].map(([x, y, f]) => `<rect x="${x}" y="${y}" width="9" height="9" rx="1.5" class="g-${f}"/>`).join(''),
  portatil: () => '<rect x="7" y="8" width="18" height="12" rx="1.5" class="g-cx"/><path d="M4,24 H28 L26,21 H6 Z" class="g-ex"/>',
  persona: () => G.person(16, 18, 1.05),
  hoja: () => G.doc(16, 16, 16, 21),
};

export const GLIFOS_RAG = Object.keys(ICO_RAG);

export const icoRag = (k: string, cls = '') => {
  const f = ICO_RAG[k];
  if (!f) throw new Error(`rag/glifos: no existe el glifo «${k}»`);
  return SV(32, 32, f(), '', 'ico ' + cls);
};

/** Fórmula: respuesta = modelo + contexto recuperado. */
export function formulaSVG(): string {
  const modelo = '<circle cx="22" cy="26" r="14" class="g-modelo"/>' + [[16, 21], [26, 19], [22, 29], [30, 28], [15, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" class="g-neurona"/>`).join('') + G.ln('M16,21 L26,19 L22,29 L15,31 M22,29 L30,28 M26,19 L30,28', 'n');
  const contexto = G.doc(86, 24, 16, 20, 'ex') + G.doc(100, 28, 16, 20, 'cx') + '<line x1="94" x2="106" y1="26" y2="26" class="gs-cx"/><line x1="94" x2="103" y1="31" y2="31" class="gs-cx"/>';
  const respuesta = '<path d="M164,12 H184 L190,18 V40 H164 Z" class="g-ok"/><rect x="178" y="24" width="7" height="5" rx="1" class="g-ok"/><line x1="168" x2="176" y1="26.5" y2="26.5" class="gs-ex"/>';
  return SV(200, 52, modelo + '<text x="50" y="31" class="g-op">+</text>' + contexto + '<text x="134" y="31" class="g-op">=</text>' + respuesta, '', 'fsvg');
}
