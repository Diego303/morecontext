// Interacción de la portada /harness/: fichas de la anatomía (también desde el diagrama y sus chips), escalera de
// madurez, torre de caminos y órbitas de las piezas. Los filtros de galería y patrones los lleva filtros.ts.
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Anatomía ----------
const anat = document.querySelector<HTMLElement>('[data-anatomia]');
const botones = [...(anat?.querySelectorAll<HTMLButtonElement>('button[data-k]') ?? [])];
const fichas = [...(anat?.querySelectorAll<HTMLElement>('[data-ficha]') ?? [])];
function abrirFicha(k: string, desplazar = false) {
  botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  fichas.forEach((f) => f.classList.toggle('on', f.dataset.ficha === k));
  const f = fichas.find((x) => x.dataset.ficha === k);
  if (desplazar && f) {
    f.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true });
  }
}
botones.forEach((b) => b.addEventListener('click', () => abrirFicha(b.dataset.k!)));

// Piezas del diagrama y chips: abren su ficha y pausan el hero
const desdeDiagrama = (nodo: string, ficha: string) => {
  document.dispatchEvent(new CustomEvent('harness:ficha', { detail: { nodo } }));
  abrirFicha(ficha, true);
};
document.querySelectorAll<SVGGElement>('.hz-interactivo .n4[data-ficha]').forEach((n) => {
  n.addEventListener('click', () => desdeDiagrama(n.dataset.id!, n.dataset.ficha!));
  n.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); desdeDiagrama(n.dataset.id!, n.dataset.ficha!); }
  });
});
document.querySelectorAll<HTMLButtonElement>('.hz-comps [data-comp]').forEach((b) =>
  b.addEventListener('click', () => desdeDiagrama(b.dataset.comp!, b.dataset.ficha!)));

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

// ---------- Caminos: la torre ----------
const cam = document.querySelector<HTMLElement>('[data-caminos]');
if (cam) {
  const tabs = [...cam.querySelectorAll<HTMLButtonElement>('button[data-i]')];
  const textos = [...cam.querySelectorAll<HTMLElement>('[data-camino]')];
  const capas = [...cam.querySelectorAll<SVGGElement>('[data-capa]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    const i = +t.dataset.i!, dadas = new Set((t.dataset.dadas ?? '').split(' ').filter(Boolean).map(Number));
    tabs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
    textos.forEach((x) => x.classList.toggle('on', +x.dataset.camino! === i));
    capas.forEach((c) => c.classList.toggle('es-dada', dadas.has(+c.dataset.capa!)));
  }));
}

// ---------- Órbitas de las piezas (solo la ficha visible) ----------
if (!reducido) {
  const ISO = (x: number, y: number, z: number, S: number) => [(x - y) * .866 * S, ((x + y) * .5 - z) * S];
  const puntos = [...document.querySelectorAll<SVGCircleElement>('.orb-punto[data-orbita]')].map((p) => {
    const [cx, cy, z, R, S, vel] = p.dataset.orbita!.split(' ').map(Number);
    return { p, cx, cy, z, R, S, vel };
  });
  if (puntos.length) {
    const t0 = performance.now();
    const bucle = (now: number) => {
      if (!document.hidden) for (const o of puntos) {
        if (!o.p.closest('.on')) continue;
        const a = (now - t0) * o.vel, [x, y] = ISO(o.cx + o.R * Math.cos(a), o.cy + o.R * Math.sin(a), o.z, o.S);
        o.p.setAttribute('cx', x.toFixed(1)); o.p.setAttribute('cy', y.toFixed(1));
      }
      requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);
  }
}
