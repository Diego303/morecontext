// Mapa del contenido (/mapa-del-contenido/): chips por colección y campo por título que resaltan sus puntos, y una
// etiqueta con título y colección al pasar el ratón, tocar o enfocar un punto. Solo se carga en esa página.
const svg = document.querySelector<SVGSVGElement>('svg[data-mc]');
if (svg) {
  const puntos = [...svg.querySelectorAll<SVGAElement>('.puntos a')];
  const etiqueta = document.querySelector<HTMLElement>('[data-mc-etiqueta]');
  const campo = document.querySelector<HTMLInputElement>('[data-mc-titulo]');
  let coleccion = '*';
  const sinTildes = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function aplicar() {
    const q = sinTildes(campo?.value.trim() ?? '');
    const filtra = coleccion !== '*' || q !== '';
    svg!.classList.toggle('filtrado', filtra);
    for (const p of puntos) {
      const ok = (coleccion === '*' || p.dataset.c === coleccion) && (!q || sinTildes(p.dataset.t ?? '').includes(q));
      p.classList.toggle('sel', filtra && ok);
    }
  }
  document.querySelector('[data-mc-filtros]')?.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-c]');
    if (!b) return;
    b.parentElement?.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    coleccion = b.dataset.c!;
    aplicar();
  });
  campo?.addEventListener('input', aplicar);

  const mostrar = (e: Event) => {
    const a = (e.target as Element).closest<SVGAElement>('.puntos a');
    if (!a || !etiqueta) return;
    etiqueta.textContent = a.querySelector('title')?.textContent ?? '';
    etiqueta.hidden = false;
  };
  svg.addEventListener('pointerover', mostrar);
  svg.addEventListener('pointerdown', mostrar);
  svg.addEventListener('focusin', mostrar);
  svg.addEventListener('pointerleave', () => { if (etiqueta) etiqueta.hidden = true; });
}
export {};
