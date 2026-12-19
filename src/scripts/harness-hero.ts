// Reproductor del hero de /harness/: mueve la bola por el SVG ya dibujado en el build siguiendo el guion
// (plano.ts). Separado en tres partes: escena (piezas del SVG), reproductor (tiempo, pausa, velocidad) y guion.
// Movimiento reducido: no anima; se queda la vista estática que trae el HTML (traza completa).
// Fuera de pantalla o con la pestaña oculta, se pausa solo.
import { GUION, NODOS, destinoDe, textoTraza, type ColorBola, type IdNodo, type Paso } from '../lib/harness/plano';
import type { DatosArq } from '../lib/harness/arquitectura';

type XY = [number, number];
const COLOR: Record<ColorBola, string> = { y: 'var(--ag)', c: 'var(--cx)', r: 'var(--ct)', g: 'var(--ok)' };
const famCss = (id: IdNodo) => `var(--${NODOS[id].f})`;

// ---------- Escena: acceso a las piezas del SVG ----------
function escena(svg: SVGSVGElement, D: DatosArq) {
  const bola = svg.querySelector<SVGGElement>('.bola4')!;
  const estela = [...bola.querySelectorAll<SVGCircleElement>('.estela4')];
  const halo = bola.querySelector<SVGCircleElement>('.halo4')!;
  const nucleo = bola.querySelector<SVGCircleElement>('.bola-n')!;
  const medidor = svg.querySelector<SVGRectElement>('[data-medidor]');
  const ask = svg.querySelector<SVGPathElement>('.ask4');
  const bub = svg.querySelector<SVGGElement>('.bub4');
  const bubT = bub?.querySelector('text') ?? null;
  const nodo = (id: string) => svg.querySelector<SVGGElement>(`.n4[data-id="${id}"]`)!;
  const arista = (k: string) => svg.querySelector<SVGElement>(`[data-arista="${k}"]`);
  const insignia = (k: string) => svg.querySelector<SVGElement>(`.b4[data-insignia~="${k}"]`);
  const hist: XY[] = [];
  return {
    D, ask, bub,
    nodo, arista, insignia,
    colocar(x: number, y: number) {
      for (const c of [halo, nucleo]) { c.setAttribute('cx', String(x)); c.setAttribute('cy', String(y)); }
      hist.unshift([x, y]); if (hist.length > estela.length) hist.pop();
      estela.forEach((c, i) => { const q = hist[Math.min(i, hist.length - 1)]; c.setAttribute('cx', String(q[0])); c.setAttribute('cy', String(q[1])); });
    },
    color(k: ColorBola) { bola.style.setProperty('--bc', COLOR[k]); halo.setAttribute('fill', `url(#halo-${k})`); },
    visible(v: boolean) { bola.style.opacity = v ? '1' : '0'; },
    olvidar() { hist.length = 0; },
    recorrido(k: string, inv = false): XY[] { const p = D.rutas[k]; return inv ? [...p].reverse() : p; },
    nivel(v: number) {
      if (!medidor) return;
      const f = Math.min(1, v / .82) * .85;
      medidor.setAttribute('width', (f * D.medidorW).toFixed(1));
      medidor.classList.toggle('lleno', f > .8);
    },
    dice(t: string | null) { if (!bub || !bubT) return; if (t === null) { bub.classList.remove('on'); return; } bubT.textContent = t; bub.classList.add('on'); },
    limpiar() {
      svg.querySelectorAll('.n4').forEach((n) => n.classList.remove('proc', 'sel', 'hecho'));
      svg.querySelectorAll('.luz4').forEach((l) => l.classList.remove('on'));
      ask?.classList.remove('on'); bub?.classList.remove('on');
    },
  };
}


// ---------- Reproductor: tiempo controlable (pausa, paso, velocidad, reinicio) ----------
function reproductor() {
  const ctl = { pausa: false, oculto: false, vel: 1, unPaso: false, reinicio: false };
  const parado = () => (ctl.pausa || ctl.oculto) && !ctl.unPaso;
  const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
  return {
    ctl,
    async espera(ms: number) {
      let t = 0, prev = performance.now();
      while (t < ms) { const now = await frame(); const dt = Math.min(60, now - prev); prev = now; if (!parado()) t += dt * ctl.vel; if (ctl.reinicio) return; }
    },
    async mover(pts: XY[], colocar: (x: number, y: number) => void) {
      const L: number[] = []; let tot = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
      let d = 0, prev = performance.now();
      while (d < tot) {
        const now = await frame(); const dt = Math.min(60, now - prev); prev = now;
        if (ctl.reinicio) return;
        if (!parado()) d = Math.min(tot, d + dt * .3 * ctl.vel);
        let r = d, i = 0; while (i < L.length - 1 && r > L[i]) { r -= L[i]; i++; }
        const u = L[i] ? r / L[i] : 1;
        colocar(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u);
      }
    },
    async puerta() { while (parado() && !ctl.reinicio) await frame(); },
  };
}

// ---------- Guion: ejecuta los pasos sobre la escena y escribe la traza ----------
function iniciar(raiz: HTMLElement) {
  const svg = raiz.querySelector<SVGSVGElement>('.hz-iso')!;
  const A = escena(svg, JSON.parse(raiz.dataset.arq!) as DatosArq);
  const R = reproductor(), { ctl } = R;
  const $ = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
  const log = $<HTMLOListElement>('[data-log]'), pie = $<HTMLElement>('[data-pie]'), num = $<HTMLElement>('[data-num]');
  const tv = $<HTMLElement>('[data-v]'), th = $<HTMLElement>('[data-h]'), te = $<HTMLElement>('[data-estado]');
  const bP = $<HTMLButtonElement>('[data-b="pausa"]'), bV = $<HTMLButtonElement>('[data-b="vel"]');
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.hz-comps [data-comp]')];
  let herramientas = 0;

  const escribe = (k: string, destino: IdNodo, texto: string | null | undefined, col: string) => {
    if (!texto) return;
    log.querySelectorAll('li.ult').forEach((li) => li.classList.remove('ult'));
    const li = document.createElement('li'); li.className = 'ult';
    const b = document.createElement('b'); b.textContent = A.D.insignia[k] ?? '·';
    const i = document.createElement('i'); i.style.background = col;
    const sp = document.createElement('span'); const em = document.createElement('em');
    em.textContent = NODOS[destino].n; sp.append(em, ' ' + textoTraza(destino, texto));
    li.append(b, i, sp); log.append(li);
    while (log.children.length > 40) log.firstElementChild!.remove();
    const caja = log.parentElement!; caja.scrollTop = caja.scrollHeight;
  };
  const reset = () => {
    log.replaceChildren(); herramientas = 0; tv.textContent = '0'; th.textContent = '0'; te.textContent = 'en curso';
    A.nivel(.1); A.limpiar(); A.visible(false); A.olvidar();
  };

  async function ejecutar(s: Paso) {
    if (s.pulso) {
      const ar = A.arista(s.pulso), bd = A.insignia(s.pulso);
      ar?.classList.add('vivo'); bd?.classList.add('on');
      A.color('c'); A.olvidar(); await R.mover(A.recorrido(s.pulso), A.colocar); A.color('y');
      escribe(s.pulso, 'contexto', s.log, famCss('contexto')); if (s.ctx) A.nivel(s.ctx);
      ar?.classList.remove('vivo'); bd?.classList.remove('on');
      return;
    }
    const k = s.r!, dest = destinoDe(s), ar = A.arista(k), bd = A.insignia(k);
    A.color(s.c ?? 'y'); A.visible(true);
    ar?.classList.add('vivo'); bd?.classList.add('on');
    chips.forEach((c) => c.classList.toggle('on', c.dataset.comp === dest));
    if (s.pie) pie.textContent = s.pie;
    num.textContent = A.D.insignia[k] ?? '·';
    await R.mover(A.recorrido(k, s.inv), A.colocar); if (ctl.reinicio) return;
    ar?.classList.remove('vivo'); bd?.classList.remove('on');
    const n = A.nodo(dest); n.classList.add('proc');
    if (s.v) tv.textContent = String(s.v);
    if (s.h) { herramientas += s.h; th.textContent = String(herramientas); }
    if (s.luz) { n.querySelectorAll('.luz4').forEach((l) => l.classList.remove('on')); n.querySelector(`.luz4.${s.luz}`)?.classList.add('on'); }
    if (s.rojo) A.color('r');
    if (s.ask) { A.ask?.classList.add('on'); A.dice('¿editar session.ts?'); setTimeout(() => { if (!ctl.reinicio) A.dice('sí, adelante'); }, 900 / ctl.vel); }
    escribe(k, dest, s.log, s.rojo ? 'var(--ct)' : famCss(dest));
    if (s.ctx) A.nivel(s.ctx);
    await R.espera(s.ms ?? 600);
    if (s.compacta) { A.nivel(.3); escribe(k, 'contexto', 'compactado: resumen + prefijo en caché intacto', famCss('contexto')); await R.espera(500); }
    if (s.verde) { A.color('g'); te.textContent = 'verificado'; A.nodo('verif').classList.add('hecho'); }
    if (s.ask) { A.ask?.classList.remove('on'); A.dice(null); }
    if (s.fin) { A.dice('✓ hecho y verificado'); te.textContent = 'terminado'; }
    n.classList.remove('proc');
  }

  async function correr() {
    for (;;) {
      reset(); A.visible(true); A.colocar(...A.D.inicio);
      for (const s of GUION) {
        await R.puerta(); if (ctl.reinicio) break;
        const unPaso = ctl.unPaso; await ejecutar(s); if (unPaso) ctl.unPaso = false;
        if (ctl.reinicio) break;
      }
      if (ctl.reinicio) { ctl.reinicio = false; continue; }
      await R.espera(2600); if (ctl.reinicio) { ctl.reinicio = false; continue; }
      A.dice(null);
    }
  }

  // controles
  const pintaPausa = () => {
    bP.textContent = ctl.pausa ? '▶ Reanudar' : '❚❚ Pausar';
    bP.setAttribute('aria-pressed', String(ctl.pausa));
    bP.setAttribute('aria-label', ctl.pausa ? 'Reanudar la animación' : 'Pausar la animación');
  };
  const pausar = () => { ctl.pausa = true; pintaPausa(); };
  raiz.querySelector('[data-controles]')!.removeAttribute('hidden');
  bP.addEventListener('click', () => { ctl.pausa = !ctl.pausa; pintaPausa(); });
  $<HTMLButtonElement>('[data-b="paso"]').addEventListener('click', () => { ctl.unPaso = true; pausar(); });
  $<HTMLButtonElement>('[data-b="rei"]').addEventListener('click', () => { ctl.reinicio = true; });
  bV.addEventListener('click', () => {
    ctl.vel = ctl.vel === 1 ? 2 : ctl.vel === 2 ? .5 : 1;
    const t = (ctl.vel === .5 ? '½' : String(ctl.vel)) + '×';
    bV.textContent = t; bV.setAttribute('aria-label', `Velocidad: ${t}`);
  });
  pintaPausa();

  // al abrir una ficha desde el diagrama, se pausa y se resalta la pieza
  document.addEventListener('harness:ficha', (e) => {
    const id = (e as CustomEvent<{ nodo?: string }>).detail.nodo;
    if (!id) return;
    pausar();
    svg.querySelectorAll('.n4').forEach((n) => n.classList.toggle('sel', (n as SVGGElement).dataset.id === id));
  });

  // pausa automática fuera de pantalla o con la pestaña oculta
  let enVista = true;
  const actualiza = () => { ctl.oculto = !enVista || document.hidden; };
  new IntersectionObserver((es) => { enVista = es[0].isIntersecting; actualiza(); }).observe(raiz);
  document.addEventListener('visibilitychange', actualiza);

  raiz.dataset.animando = '';
  pie.textContent = GUION[0].pie ?? '';
  const marco = raiz.querySelector<HTMLElement>('[data-marco]');
  if (marco && marco.scrollWidth > marco.clientWidth) marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .4;
  correr();
}

const raiz = document.querySelector<HTMLElement>('[data-hero]');
if (raiz && !matchMedia('(prefers-reduced-motion: reduce)').matches) iniciar(raiz);
