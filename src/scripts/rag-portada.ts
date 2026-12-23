// Interacción de la portada /rag/: fichas de las piezas (desde el diagrama y sus botones), torre de capas, escalera,
// calculadora RRF, tamaño del chunking, asistente del árbol y trifecta. Sin JS, todo se lee en el HTML (vista estática).
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const activar = (el: Element, f: () => void) => {
  el.addEventListener('click', f);
  el.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'Enter' || k === ' ') { e.preventDefault(); f(); }
  });
};

// ---------- Fichas de las piezas ----------
const panel = document.querySelector<HTMLElement>('[data-piezas]');
if (panel) {
  const fichas = [...panel.querySelectorAll<HTMLElement>('[data-pieza]')];
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.rg-comps [data-comp]')];
  let origen: HTMLElement | SVGElement | null = null;
  const abrir = (id: string, desde: HTMLElement | SVGElement) => {
    origen = desde;
    document.dispatchEvent(new CustomEvent('rag:ficha', { detail: { nodo: id } }));
    panel.classList.add('abierta');
    fichas.forEach((f) => f.classList.toggle('on', f.dataset.pieza === id));
    chips.forEach((c) => c.setAttribute('aria-expanded', String(c.dataset.comp === id)));
    const f = fichas.find((x) => x.dataset.pieza === id);
    if (f) {
      f.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' });
      f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true });
    }
  };
  const cerrar = () => {
    panel.classList.remove('abierta'); fichas.forEach((f) => f.classList.remove('on'));
    chips.forEach((c) => c.setAttribute('aria-expanded', 'false'));
    (origen as HTMLElement | null)?.focus?.();
  };
  panel.querySelectorAll<HTMLButtonElement>('[data-cerrar]').forEach((b) => { b.hidden = false; b.addEventListener('click', cerrar); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  chips.forEach((c) => c.addEventListener('click', () => abrir(c.dataset.comp!, c)));
  document.querySelectorAll<SVGGElement>('.rg-escena .hz-interactivo .n4[data-id]').forEach((n) => activar(n, () => abrir(n.dataset.id!, n)));
}

// ---------- Ocho capas ----------
const capas = document.querySelector<HTMLElement>('[data-capas]');
if (capas) {
  const grupos = [...capas.querySelectorAll<SVGGElement>('.capa-g')];
  const fichas = [...capas.querySelectorAll<HTMLElement>('[data-capa]')];
  const elegir = (i: number) => {
    grupos.forEach((g) => { const s = +g.dataset.i! === i; g.classList.toggle('sel', s); g.setAttribute('aria-pressed', String(s)); });
    fichas.forEach((f) => f.classList.toggle('on', +f.dataset.capa! === i));
  };
  grupos.forEach((g) => activar(g, () => elegir(+g.dataset.i!)));
}

// ---------- Escalera ----------
const esc = document.querySelector<HTMLElement>('[data-escalera]');
if (esc) {
  const cols = [...esc.querySelectorAll<SVGGElement>('.esc-col')];
  const labs = [...esc.querySelectorAll<HTMLButtonElement>('.esc-lab')];
  const dets = [...esc.querySelectorAll<HTMLElement>('[data-nivel]')];
  const elegir = (i: number) => {
    cols.forEach((c) => c.classList.toggle('sel', +c.dataset.i! === i));
    labs.forEach((l) => l.setAttribute('aria-pressed', String(+l.dataset.i! === i)));
    dets.forEach((d) => d.classList.toggle('on', +d.dataset.nivel! === i));
  };
  labs.forEach((l) => l.addEventListener('click', () => elegir(+l.dataset.i!)));
  cols.forEach((c) => c.addEventListener('click', () => elegir(+c.dataset.i!)));
}

// ---------- Calculadora RRF ----------
const rrf = document.querySelector<HTMLElement>('[data-rrf]');
if (rrf) {
  const a = rrf.querySelector<HTMLInputElement>('[data-rrf-a]')!, b = rrf.querySelector<HTMLInputElement>('[data-rrf-b]')!;
  const f = rrf.querySelector<HTMLElement>('[data-rrf-f]')!, s = rrf.querySelector<HTMLElement>('[data-rrf-s]')!;
  const K = 60, pos = (i: HTMLInputElement) => Math.min(1000, Math.max(1, Math.round(+i.value) || 1));
  const calcula = () => {
    const x = pos(a), y = pos(b);
    f.textContent = `1/(${K}+${x}) + 1/(${K}+${y}) =`;
    s.textContent = (1 / (K + x) + 1 / (K + y)).toFixed(4).replace('.', ',');
  };
  a.addEventListener('input', calcula); b.addEventListener('input', calcula);
}

// ---------- Chunking: tamaño del fragmento ----------
const ch = document.querySelector<HTMLElement>('[data-chunking]');
if (ch) {
  const r = ch.querySelector<HTMLInputElement>('[data-ch-t]')!, out = ch.querySelector<HTMLOutputElement>('[data-ch-v]')!;
  const vars = [...ch.querySelectorAll<HTMLElement>('[data-tam]')];
  const nombres = vars.map((v) => v.querySelector('.ch-var-h')!.textContent!.replace(/^Trozo /, ''));
  r.addEventListener('input', () => {
    const i = +r.value;
    vars.forEach((v) => v.classList.toggle('on', +v.dataset.tam! === i));
    out.textContent = nombres[i]; r.setAttribute('aria-valuetext', nombres[i]);
  });
}

// ---------- ¿Qué construyo? ----------
const arbol = document.querySelector<HTMLElement>('[data-arbol]');
if (arbol) {
  const D = JSON.parse(arbol.dataset.arbol!) as { arbol: { q: string; r: string; nivel: string }[]; final: { h: string; p: string }; siempre: string };
  const $ = <T extends Element>(s: string) => arbol.querySelector<T>(s)!;
  const caja = $<HTMLElement>('[data-arbol-q]'), lv = $<HTMLElement>('[data-q-lv]'), h = $<HTMLElement>('[data-q-h]');
  const p = $<HTMLElement>('[data-q-p]'), sm = $<HTMLElement>('[data-q-s]');
  const si = $<HTMLButtonElement>('[data-si]'), no = $<HTMLButtonElement>('[data-no]'), otra = $<HTMLButtonElement>('[data-otra]');
  const items = [...arbol.querySelectorAll<HTMLLIElement>('[data-camino] li')];
  let i = 0;
  const marca = (fin: number | null) => items.forEach((li) => {
    const j = +li.dataset.i!;
    li.classList.toggle('act', fin === null && j === i);
    li.classList.toggle('no', j < (fin ?? i) );
    li.classList.toggle('res', fin !== null && j === fin);
  });
  const pinta = () => {
    lv.textContent = `pregunta ${i + 1} de ${D.arbol.length}`; h.textContent = D.arbol[i].q;
    p.hidden = true; sm.hidden = true; otra.hidden = true; si.hidden = false; no.hidden = false; marca(null);
  };
  const resultado = (titulo: string, texto: string, nivel: string, fin: number) => {
    lv.textContent = nivel; h.textContent = titulo; p.textContent = texto;
    p.hidden = false; sm.hidden = false; si.hidden = true; no.hidden = true; otra.hidden = false; marca(fin);
    otra.focus();
  };
  si.addEventListener('click', () => { const a = D.arbol[i]; resultado('Punto de partida', a.r, a.nivel, i); });
  no.addEventListener('click', () => {
    i++;
    if (i < D.arbol.length) { pinta(); si.focus(); }
    else resultado(D.final.h, D.final.p, 'Punto de partida', D.arbol.length);
  });
  otra.addEventListener('click', () => { i = 0; pinta(); si.focus(); });
  caja.hidden = false; arbol.classList.add('asistente');
  pinta();
}

// ---------- Trifecta letal ----------
const tri = document.querySelector<HTMLElement>('[data-trifecta]');
if (tri) {
  const textos = JSON.parse(tri.dataset.trifecta!) as Record<string, string>;
  const botones = [...tri.querySelectorAll<HTMLButtonElement>('[data-tri-b]')];
  const circulos = [...tri.querySelectorAll<SVGElement>('[data-tri]')], rotulos = [...tri.querySelectorAll<SVGElement>('[data-tri-t]')];
  const centro = tri.querySelectorAll<SVGElement>('.tr-x, .tr-m'), msg = tri.querySelector<HTMLElement>('[data-tri-m]')!;
  const on = botones.map((b) => b.getAttribute('aria-pressed') === 'true');
  const pinta = () => {
    const n = on.filter(Boolean).length;
    botones.forEach((b, i) => b.setAttribute('aria-pressed', String(on[i])));
    circulos.forEach((c, i) => c.classList.toggle('on', on[i])); rotulos.forEach((t, i) => t.classList.toggle('on', on[i]));
    centro.forEach((c) => c.classList.toggle('on', n === 3));
    msg.textContent = textos[n]; msg.classList.toggle('alarma', n === 3);
  };
  botones.forEach((b, i) => b.addEventListener('click', () => { on[i] = !on[i]; pinta(); }));
  pinta();
}

export {};   // módulo: sus constantes no chocan con las de harness-portada.ts
