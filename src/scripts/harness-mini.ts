// Miniatura de la tarjeta de harness en /disciplinas/: el mismo plano, con una bola dando vueltas al bucle.
// Movimiento reducido: no se anima (la bola no aparece). Fuera de pantalla o con la pestaña oculta, se para.
import { VUELTA_MINI } from '../lib/harness/plano';

const svg = document.querySelector<SVGSVGElement>('[data-mini-iso]');
if (svg && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const rutas = JSON.parse(svg.dataset.rutas!) as Record<string, [number, number][]>;
  const bola = svg.querySelector<SVGGElement>('.bola4')!;
  const estela = [...bola.querySelectorAll<SVGCircleElement>('.estela4')];
  const nucleos = [...bola.querySelectorAll<SVGCircleElement>('.halo4, .bola-n')];
  const halo = bola.querySelector<SVGCircleElement>('.halo4')!;
  const arista = (k: string) => svg.querySelector(`[data-arista="${k}"]`);
  const hist: [number, number][] = [];
  const colocar = (x: number, y: number) => {
    nucleos.forEach((c) => { c.setAttribute('cx', String(x)); c.setAttribute('cy', String(y)); });
    hist.unshift([x, y]); if (hist.length > estela.length) hist.pop();
    estela.forEach((c, i) => { const q = hist[Math.min(i, hist.length - 1)]; c.setAttribute('cx', String(q[0])); c.setAttribute('cy', String(q[1])); });
  };
  const color = (k: 'y' | 'c') => { bola.style.setProperty('--bc', k === 'y' ? 'var(--ag)' : 'var(--cx)'); halo.setAttribute('fill', `url(#halo-${k})`); };

  let i = 0, d = 0, prev = performance.now(), activo = true;
  let pts = rutas[VUELTA_MINI[0]];
  const largos = (p: [number, number][]) => p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1]));
  let L = largos(pts);
  bola.style.opacity = '1'; color('y'); arista(VUELTA_MINI[0])?.classList.add('vivo');

  const paso = (now: number) => {
    const dt = Math.min(60, now - prev); prev = now;
    if (activo) {
      d += dt * .12;
      const tot = L.reduce((a, b) => a + b, 0);
      if (d >= tot) {
        arista(VUELTA_MINI[i])?.classList.remove('vivo');
        i = (i + 1) % VUELTA_MINI.length; pts = rutas[VUELTA_MINI[i]]; L = largos(pts); d = 0;
        color(i >= 5 ? 'c' : 'y');   // tras la herramienta, vuelve un resultado
        arista(VUELTA_MINI[i])?.classList.add('vivo');
      }
      let r = d, j = 0; while (j < L.length - 1 && r > L[j]) { r -= L[j]; j++; }
      const u = L[j] ? r / L[j] : 1;
      if (pts[j + 1]) colocar(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u);
    }
    requestAnimationFrame(paso);
  };
  let enVista = true;
  const actualiza = () => { activo = enVista && !document.hidden; };
  new IntersectionObserver((es) => { enVista = es[0].isIntersecting; actualiza(); }).observe(svg);
  document.addEventListener('visibilitychange', actualiza);
  requestAnimationFrame(paso);
}
