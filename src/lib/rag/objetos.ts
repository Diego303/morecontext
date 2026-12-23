// Objetos SVG de la portada /rag/ hechos en el build: torre de ocho capas, escalera de diez niveles, curva de
// «lost in the middle» (forma cualitativa), trifecta letal y la figura «busca pequeño, entrega grande».
// Los estados por defecto salen en el HTML; rag-portada.ts solo cambia clases.
import { crearKit, W4 } from '../harness/iso';
import { el, aTexto, num } from '../harness/svg';
import { T, mezcla } from '../harness/paleta';
import { FAM_RAG as FAM, type Familia } from './familias';

export interface SVGHecho { contenido: string; viewBox: string }

// ---------- Ocho capas: cada una con su versión normal y su versión elegida ----------
export function torreSVG(capas: { n: string; f: Familia }[], elegida: number, ids: (i: number) => string): SVGHecho {
  const raiz = el('g'), K = crearKit(30, 0, 0, raiz), x = -1.3, y = -.9, w = 2.6, d = 1.8, h = .3, paso = .5;
  capas.forEach(({ n, f }, i) => {
    const z = i * paso, c0 = FAM[f].c, sel = i === elegida;
    const g = el('g', {
      class: 'capa-g' + (sel ? ' sel' : ''), 'data-i': i, style: `--gl:${FAM[f].css}`,
      tabindex: 0, role: 'button', 'aria-pressed': sel ? 'true' : 'false', 'aria-controls': ids(i), 'aria-label': `Capa ${i + 1}: ${n}`,
    }, raiz);
    K.box(el('g', { class: 'v-norm' }, g), x, y, z, w, d, h, mezcla(c0, T.surface, .42));
    K.box(el('g', { class: 'v-sel' }, g), x, y, z, w, d, h, c0);
    const [lx, ly] = K.iso(x + w, y, z + h / 2);
    el('line', { x1: lx + 3, y1: ly, x2: lx + 14, y2: ly, class: 'capa-l' }, g);
    el('text', { x: lx + 18, y: ly + 4, class: 'capa-t' }, g).hijos.push(`${i + 1} · ${n}`);
  });
  const B = K.B;
  return { contenido: aTexto(raiz), viewBox: `${Math.round(B.x0 - 8)} ${Math.round(B.y0 - 10)} ${Math.round(B.x1 - B.x0 + 190)} ${Math.round(B.y1 - B.y0 + 20)}` };
}

// ---------- Escalera de madurez: diez columnas de bloques ----------
export function escaleraSVG(fams: Familia[], elegido: number): SVGHecho {
  const N = fams.length, S = 14, colW = 4.4, alto = .34, paso = .44, raiz = el('g'), K = crearKit(S, 0, 0, raiz);
  for (let i = 0; i < N; i++) {
    const [x, y] = W4((i + .5) * colW, 0);
    const col = el('g', { class: 'esc-col' + (i === elegido ? ' sel' : ''), 'data-i': i }, raiz);
    for (const sel of [false, true]) {
      const v = el('g', { class: sel ? 'v-sel' : 'v-norm' }, col);
      for (let k = 0; k <= i; k++) {
        const nuevo = k === i, c0 = FAM[fams[k]].c;
        const c = sel ? (nuevo ? c0 : mezcla(c0, T.surface, .5)) : mezcla(c0, T.surface, nuevo ? .55 : .28);
        K.box(el('g', { class: 'esc-bloque' + (nuevo ? ' nuevo' : '') }, v), x - .7, y - .7, k * paso, 1.4, 1.4, alto, c);
      }
    }
  }
  const B = K.B;
  return { contenido: aTexto(raiz), viewBox: `${Math.round(B.x0 - 6)} ${Math.round(B.y0 - 10)} ${Math.round(B.x1 - B.x0 + 12)} ${Math.round(B.y1 - B.y0 + 16)}` };
}

// ---------- Lost in the middle: forma cualitativa de la curva en U ----------
export function curvaSVG(): SVGHecho {
  const W = 420, H = 210, x0 = 40, x1 = 400, y0 = 26, y1 = 160;
  const f = (u: number) => .9 - 1.55 * u * (1 - u) * (1 - .25 * u);
  const pts = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return `${num(x0 + u * (x1 - x0))},${num(y1 - f(u) * (y1 - y0))}`; }).join(' ');
  const pos = [0, .25, .5, .75, 1];
  const cajas = pos.map((u, i) => {
    const x = x0 + u * (x1 - x0), extremo = i === 0 || i === 4;
    return `<rect x="${num(x - 14)}" y="${y1 + 10}" width="28" height="18" rx="2" class="lm-d${extremo ? ' y' : ''}"/>`
      + `<text x="${num(x)}" y="${y1 + 23}" class="lm-n" text-anchor="middle">${i === 0 ? '1º' : i === 4 ? '2º' : '·'}</text>`;
  }).join('');
  const contenido = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" class="lm-ax"/><line x1="${x0}" y1="${y0 - 8}" x2="${x0}" y2="${y1}" class="lm-ax"/>`
    + `<text x="${x0 - 8}" y="${y0}" class="lm-t" text-anchor="end">usa</text><text x="${x0 - 8}" y="${y0 + 12}" class="lm-t" text-anchor="end">mejor</text>`
    + `<polygon points="${x0},${y1} ${pts} ${x1},${y1}" class="lm-a"/><polyline points="${pts}" class="lm-c"/>` + cajas
    + `<text x="${x0}" y="${H - 4}" class="lm-t">principio</text><text x="${(x0 + x1) / 2}" y="${H - 4}" class="lm-t" text-anchor="middle">medio del contexto</text><text x="${x1}" y="${H - 4}" class="lm-t" text-anchor="end">final</text>`
    + `<text x="${(x0 + x1) / 2}" y="${y1 - 30}" class="lm-t r" text-anchor="middle">aquí se pierde</text>`;
  return { contenido, viewBox: `0 0 ${W} ${H}` };
}

// ---------- Trifecta letal: tres círculos; el centro común es la exfiltración ----------
export interface PropiedadTrifecta { n: string; corto: string; f: Familia; x: number; y: number; tx: number; ty: number }
export const TRIFECTA_GEO: PropiedadTrifecta[] = [
  { n: 'Datos privados', corto: 'datos privados', f: 'cx', x: 120, y: 112, tx: 92, ty: 78 },
  { n: 'Contenido no confiable', corto: 'no confiable', f: 'ct', x: 220, y: 112, tx: 248, ty: 78 },
  { n: 'Comunicación hacia fuera', corto: 'hacia fuera', f: 'ag', x: 170, y: 190, tx: 170, ty: 240 },
];
export function trifectaSVG(encendidas: boolean[]): SVGHecho {
  const r = 78, n = encendidas.filter(Boolean).length, [a, b, c] = TRIFECTA_GEO;
  const contenido = `<defs><clipPath id="rg-tc0"><circle cx="${a.x}" cy="${a.y}" r="${r}"/></clipPath><clipPath id="rg-tc1"><circle cx="${b.x}" cy="${b.y}" r="${r}"/></clipPath></defs>`
    + TRIFECTA_GEO.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${r}" class="tr-c${encendidas[i] ? ' on' : ''}" data-tri="${i}" style="--gl:${FAM[p.f].css}"/>`).join('')
    + `<g clip-path="url(#rg-tc0)"><g clip-path="url(#rg-tc1)"><circle cx="${c.x}" cy="${c.y}" r="${r}" class="tr-x${n === 3 ? ' on' : ''}"/></g></g>`
    + TRIFECTA_GEO.map((p, i) => `<text x="${p.tx}" y="${p.ty}" class="tr-t${encendidas[i] ? ' on' : ''}" data-tri-t="${i}" text-anchor="middle">${p.corto}</text>`).join('')
    + `<text x="170" y="150" class="tr-m${n === 3 ? ' on' : ''}" text-anchor="middle">exfiltración</text>`;
  return { contenido, viewBox: '0 28 340 248' };
}

// ---------- Busca pequeño, entrega grande ----------
export function padreSVG(): SVGHecho {
  const hijos = [[34, 26, false], [68, 26, true], [102, 26, false], [136, 22, false]] as const;
  const contenido = '<rect x="12" y="20" width="150" height="150" rx="3" class="pd-p"/><text x="20" y="14" class="pd-t">sección (padre)</text>'
    + hijos.map(([y, h, on]) => `<rect x="24" y="${y}" width="126" height="${h}" rx="2" class="pd-h${on ? ' on' : ''}"/>`).join('')
    + '<text x="144" y="85" class="pd-t on" text-anchor="end">hijo encontrado</text>'
    + '<path d="M168,81 H214" class="pd-f" marker-end="url(#fl-c)"/>'
    + '<rect x="222" y="20" width="126" height="150" rx="3" class="pd-e"/>'
    + '<text x="285" y="96" text-anchor="middle" class="pd-t">al modelo:</text><text x="285" y="112" text-anchor="middle" class="pd-t on">el padre entero</text>';
  return { contenido, viewBox: '0 0 360 190' };
}
