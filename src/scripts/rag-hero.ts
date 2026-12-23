// Reproductor del hero de /rag/: mueve la bola por el SVG dibujado en el build siguiendo el guion (rag/plano.ts):
// se indexa una vez y llegan dos preguntas; la segunda acaba en abstención. Misma estructura que harness-hero.ts
// (escena, reproductor, guion). Movimiento reducido: no anima y se queda la vista estática del HTML (traza completa).
// Fuera de pantalla o con la pestaña oculta, se pausa solo.
import { GUION, NODOS, claveDe, destinoDe, type ColorBola, type IdNodo, type Paso } from '../lib/rag/plano';
import type { DatosRag } from '../lib/rag/arquitectura';

type XY = [number, number];
const COLOR: Record<ColorBola, string> = { y: 'var(--ag)', c: 'var(--cx)', r: 'var(--ct)', g: 'var(--ok)' };
const famCss = (id: IdNodo) => `var(--${NODOS[id].f})`;

// ---------- Escena: acceso a las piezas del SVG ----------
function escena(svg: SVGSVGElement, D: DatosRag) {
  const bola = svg.querySelector<SVGGElement>('.bola4')!;
  const estela = [...bola.querySelectorAll<SVGCircleElement>('.estela4')];
  const halo = bola.querySelector<SVGCircleElement>('.halo4')!;
  const nucleo = bola.querySelector<SVGCircleElement>('.bola-n')!;
  const medidor = svg.querySelector<SVGRectElement>('[data-medidor]');
  const bub = svg.querySelector<SVGGElement>('.bub4');
  const bubR = bub?.querySelector('rect') ?? null, bubT = bub?.querySelector('text') ?? null;
  const bubW = bubR ? +bubR.getAttribute('width')! : 0, bubX = bubT ? +bubT.getAttribute('x')! : 0;
  const nodo = (id: string) => svg.querySelector<SVGGElement>(`.n4[data-id="${id}"]`)!;
  const arista = (k: string) => svg.querySelector<SVGElement>(`[data-arista="${k}"]`);
  const insignia = (k: string) => svg.querySelector<SVGElement>(`.b4[data-insignia~="${k}"]`);
  const hist: XY[] = [];
  return {
    D, nodo, arista, insignia,
    colocar(x: number, y: number) {
      for (const c of [halo, nucleo]) { c.setAttribute('cx', String(x)); c.setAttribute('cy', String(y)); }
      hist.unshift([x, y]); if (hist.length > estela.length) hist.pop();
      estela.forEach((c, i) => { const q = hist[Math.min(i, hist.length - 1)]; c.setAttribute('cx', String(q[0])); c.setAttribute('cy', String(q[1])); });
    },
    color(k: ColorBola) { bola.style.setProperty('--bc', COLOR[k]); halo.setAttribute('fill', `url(#halo-${k})`); },
    visible(v: boolean) { bola.style.opacity = v ? '1' : '0'; },
    olvidar() { hist.length = 0; },
    recorrido(k: string, inv = false): XY[] { const p = D.rutas[k]; return inv ? [...p].reverse() : p; },
    /** Ocupación de la ventana de contexto, de 0 a 1. */
    nivel(v: number) { medidor?.setAttribute('width', (Math.min(1, v) * D.medidorW).toFixed(1)); },
    /** Bocadillo de la persona; el recuadro se ajusta al texto. */
    dice(t: string | null) {
      if (!bub || !bubT || !bubR) return;
      if (t === null) { bub.classList.remove('on'); return; }
      bubT.textContent = t;
      const w = Math.max(bubW * .75, bubT.getComputedTextLength() + 28);
      bubR.setAttribute('width', w.toFixed(1)); bubR.setAttribute('x', (bubX - w / 2).toFixed(1));
      bub.classList.add('on');
    },
    limpiar() {
      svg.querySelectorAll('.n4').forEach((n) => n.classList.remove('proc', 'sel', 'hecho', 'abre', 'cierra'));
      svg.querySelectorAll('.e4.vivo, .b4.on').forEach((e) => e.classList.remove('vivo', 'on'));
      bub?.classList.remove('on');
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
  const A = escena(svg, JSON.parse(raiz.dataset.arq!) as DatosRag);
  const R = reproductor(), { ctl } = R;
  const $ = <T extends Element>(s: string) => raiz.querySelector<T>(s)!;
  const log = $<HTMLOListElement>('[data-log]'), pie = $<HTMLElement>('[data-pie]'), num = $<HTMLElement>('[data-num]');
  const tf = $<HTMLElement>('[data-f]'), tq = $<HTMLElement>('[data-q]'), tn = $<HTMLElement>('[data-n]'), te = $<HTMLElement>('[data-estado]');
  const bP = $<HTMLButtonElement>('[data-b="pausa"]'), bV = $<HTMLButtonElement>('[data-b="vel"]');
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.rg-comps [data-comp]')];
  let preguntando = false;

  const linea = (li: HTMLLIElement) => {
    log.querySelectorAll('li.ult').forEach((x) => x.classList.remove('ult'));
    li.classList.add('ult'); log.append(li);
    while (log.children.length > 40) log.firstElementChild!.remove();
    const caja = log.parentElement!; caja.scrollTop = caja.scrollHeight;
  };
  const escribe = (k: string, destino: IdNodo, texto: string | null | undefined, col: string) => {
    if (!texto) return;
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = A.D.insignia[k] ?? '·';
    const i = document.createElement('i'); i.style.background = col;
    const sp = document.createElement('span'); const em = document.createElement('em');
    em.textContent = NODOS[destino].n; sp.append(em, ' ' + texto);
    li.append(b, i, sp); linea(li);
  };
  const reset = () => {
    log.replaceChildren(); tf.textContent = '—'; tq.textContent = '—'; tn.textContent = '—'; te.textContent = 'en curso';
    A.nivel(0); A.limpiar(); A.visible(false); A.olvidar(); preguntando = false;
  };

  async function fase(s: Paso) {
    const li = document.createElement('li'); li.className = 'fase';
    li.textContent = s.fase! + (s.pregunta ? ` · «${s.pregunta}»` : ''); linea(li);
    tf.textContent = s.fase!; tq.textContent = s.pregunta ? `«${s.pregunta}»` : '—'; tn.textContent = '—';
    A.limpiar(); A.olvidar(); A.nivel(0);
    if (s.pregunta) { A.colocar(...A.D.inicio); A.dice(s.pregunta); preguntando = true; te.textContent = 'en curso'; }
    else A.colocar(...A.D.inicioDocs);
    A.visible(true);
    await R.espera(s.pausa ?? 700);
  }

  async function ejecutar(s: Paso) {
    if (s.fase) return fase(s);
    const k = claveDe(s), dest = destinoDe(s), bd = A.insignia(k);
    chips.forEach((c) => c.classList.toggle('on', c.dataset.comp === dest));
    if (s.pie) pie.textContent = s.pie;
    num.textContent = A.D.insignia[k] ?? '·';
    if (s.en) {   // trabajo dentro de una pieza: la bola se queda quieta
      bd?.classList.add('on');
      const n = A.nodo(dest); n.classList.add('proc');
      escribe(k, dest, s.log, famCss(dest));
      await R.espera(s.ms ?? 600);
      n.classList.remove('proc'); bd?.classList.remove('on');
      return;
    }
    const ar = A.arista(k);
    A.color(s.c ?? 'y'); A.visible(true);
    ar?.classList.add('vivo'); bd?.classList.add('on');
    await R.mover(A.recorrido(k, s.inv), A.colocar); if (ctl.reinicio) return;
    if (preguntando) { A.dice(null); preguntando = false; }
    ar?.classList.remove('vivo'); bd?.classList.remove('on');
    const n = A.nodo(dest); n.classList.add('proc');
    if (s.cand !== undefined) tn.textContent = String(s.cand);
    if (s.abre) n.classList.add('abre');
    if (s.rojo) { n.classList.add('cierra'); A.color('r'); }
    escribe(k, dest, s.log, s.rojo ? 'var(--ct)' : famCss(dest));
    if (s.ctx !== undefined) A.nivel(s.ctx);
    await R.espera(s.ms ?? 600);
    if (s.verde) { A.color('g'); te.textContent = 'verificada'; A.nodo('verif').classList.add('hecho'); }
    if (s.fin) { A.dice(s.fin); te.textContent = s.c === 'r' ? 'abstención' : 'respondida'; }
    n.classList.remove('proc');
  }

  async function correr() {
    for (;;) {
      reset();
      for (const s of GUION) {
        await R.puerta(); if (ctl.reinicio) break;
        const unPaso = ctl.unPaso; await ejecutar(s); if (unPaso) ctl.unPaso = false;
        if (ctl.reinicio) break;
      }
      if (ctl.reinicio) { ctl.reinicio = false; continue; }
      te.textContent = 'terminada';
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

  // al abrir una ficha (desde el diagrama o los botones), se pausa y se resalta la pieza
  document.addEventListener('rag:ficha', (e) => {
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
  const marco = raiz.querySelector<HTMLElement>('[data-marco]');
  if (marco && marco.scrollWidth > marco.clientWidth) marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * .3;
  correr();
}

const raiz = document.querySelector<HTMLElement>('[data-hero-rag]');
if (raiz && !matchMedia('(prefers-reduced-motion: reduce)').matches) iniciar(raiz);
