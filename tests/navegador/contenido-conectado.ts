// Pruebas de navegador de la fase 14 (contenido conectado), a 400 y 1440 px, contra la preview.
// Uso: pnpm build && pnpm preview   →   pnpm test:navegador [--base http://localhost:4321]
import fs from 'node:fs';
import { chromium, type Page } from 'playwright';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const BASE = (arg('--base') ?? 'http://localhost:4321').replace(/\/$/, '');
const ANCHOS = [400, 1440];
const fallos: string[] = [];
const comprobar = (cond: boolean, m: string) => { console.log(`${cond ? '✓' : '✗'} ${m}`); if (!cond) fallos.push(m); };

// Una frase del campo `consultas` cuyas palabras («colgado», «esperando»…) no están en el texto visible de su página
const SOLO_EN_CONSULTAS = { q: 'langgraph se queda colgado esperando al humano', url: '/problemas/langgraph-no-reanuda-tras-interrupt/' };

for (let i = 0; ; i++) {
  try { if ((await fetch(`${BASE}/pagefind/pagefind.js`)).ok) break; } catch { /* aún no responde */ }
  if (i === 60) throw new Error(`No responde ${BASE}: levanta antes la preview (pnpm preview)`);
  await new Promise((r) => setTimeout(r, 1000));
}

const relacionadas = (fs.existsSync('src/data/relacionadas.json') ? JSON.parse(fs.readFileSync('src/data/relacionadas.json', 'utf8')) : {}) as Record<string, { u: string }[]>;
const mapa = JSON.parse(fs.readFileSync('src/data/mapa.json', 'utf8')) as { puntos: { u: string; c: string }[] };
const conBloque = Object.keys(relacionadas).find((u) => u.startsWith('/recetas/'));
const sinBloque = mapa.puntos.map((p) => p.u).find((u) => u.startsWith('/recetas/') && !relacionadas[u]);
comprobar(!!conBloque && !!sinBloque, `parecidas: hay una receta con bloque (${conBloque ?? 'ninguna'}) y otra sin él (${sinBloque ?? 'ninguna'})`);

const sinScroll = (p: Page) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
async function abrir(p: Page, url: string) { const js: string[] = []; p.on('request', (r) => { if (/\.m?js(\?|$)/.test(r.url())) js.push(r.url()); }); await p.goto(BASE + url, { waitUntil: 'networkidle' }); return js; }

const navegador = await chromium.launch();
for (const ancho of ANCHOS) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 900 } });
  const p = await ctx.newPage();
  console.log(`\n— ${ancho} px —`);

  // Páginas parecidas
  if (conBloque && sinBloque) {
  const jsCon = await abrir(p, conBloque);
  const enlaces = await p.locator('section[aria-labelledby="h-parecidas"] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
  comprobar(enlaces.length >= 2 && enlaces.length <= 5, `parecidas: ${conBloque} muestra ${enlaces.length} enlaces (2–5)`);
  const estados = await Promise.all(enlaces.map(async (u) => (await fetch(BASE + u)).status));
  comprobar(estados.every((s) => s === 200), `parecidas: todos responden 200 (${estados.join(' ')})`);
  comprobar(await sinScroll(p), 'parecidas: sin scroll horizontal');
  const p2 = await ctx.newPage();
  const jsSin = await abrir(p2, sinBloque);
  comprobar(await p2.locator('section[aria-labelledby="h-parecidas"]').count() === 0, `parecidas: ${sinBloque}, sin datos, no muestra el bloque`);
  comprobar(jsCon.length === jsSin.length, `parecidas: el bloque no añade JavaScript (peticiones .js: ${jsCon.length} con bloque, ${jsSin.length} sin él)`);
  await p2.close();
  }
  await abrir(p, '/');

  // Búsqueda
  const dlg = p.locator('#buscador');
  await p.keyboard.press('/');
  comprobar(await dlg.evaluate((d) => (d as HTMLDialogElement).open), 'búsqueda: «/» abre la paleta');
  await p.keyboard.press('Escape');
  comprobar(!(await dlg.evaluate((d) => (d as HTMLDialogElement).open)), 'búsqueda: Esc la cierra');
  await p.keyboard.press('Control+k');
  comprobar(await dlg.evaluate((d) => (d as HTMLDialogElement).open), 'búsqueda: Ctrl K la abre');
  await p.keyboard.type(SOLO_EN_CONSULTAS.q);
  await p.waitForFunction(() => document.querySelectorAll('#buscador [data-resultados] a').length > 0, null, { timeout: 15000 }).catch(() => {});
  const urls = await p.locator('#buscador [data-resultados] a').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  comprobar(urls.includes(SOLO_EN_CONSULTAS.url), `búsqueda: «${SOLO_EN_CONSULTAS.q}» encuentra ${SOLO_EN_CONSULTAS.url} gracias a «consultas» (posición ${urls.indexOf(SOLO_EN_CONSULTAS.url) + 1})`);
  await p.keyboard.press('ArrowDown');
  const sel = p.locator('#buscador [data-resultados] a.is-sel');
  const destino = urls.length > 1 ? await sel.evaluate((a) => new URL((a as HTMLAnchorElement).href).pathname) : null;
  comprobar(destino !== null && destino === urls[1], `búsqueda: la flecha abajo marca el segundo resultado (hay ${urls.length})`);
  if (destino) {
    await Promise.all([p.waitForURL((u) => u.pathname === destino, { timeout: 15000 }).catch(() => {}), p.keyboard.press('Enter')]);
    comprobar(new URL(p.url()).pathname === destino, `búsqueda: Enter abre el resultado marcado (${destino})`);
  }

  // Mapa del contenido
  await abrir(p, '/mapa-del-contenido/');
  comprobar(await p.locator('svg[data-mc] .puntos a').count() === mapa.puntos.length, `mapa: un punto por página del mapa (${mapa.puntos.length})`);
  await p.locator('button[data-c="recetas"]').click();
  const resaltados = await p.locator('svg[data-mc] .puntos a.sel').evaluateAll((as) => as.map((a) => (a as SVGElement).dataset.c));
  comprobar(resaltados.length > 0 && resaltados.every((c) => c === 'recetas'), `mapa: el chip «Recetas» resalta solo recetas (${resaltados.length})`);
  comprobar(await sinScroll(p), 'mapa: sin scroll horizontal');
  await p.keyboard.press('Control+k');
  await p.keyboard.type('Mapa del contenido');
  await p.waitForFunction(() => !document.querySelector('#buscador [data-resultados]')?.hasAttribute('aria-busy') && document.querySelectorAll('#buscador [data-resultados] li').length > 0, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(500);
  const enPaleta = await p.locator('#buscador [data-resultados] a').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  comprobar(!enPaleta.includes('/mapa-del-contenido/'), 'mapa: buscar «Mapa del contenido» en la paleta no devuelve esta página');

  // Portada /rag/: interacción, anclas y sin scroll
  const errores: string[] = [];
  const pr = await ctx.newPage();
  pr.on('pageerror', (e) => errores.push(e.message));
  pr.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await abrir(pr, '/rag/');
  comprobar(await sinScroll(pr), 'rag: sin scroll horizontal');
  comprobar(await pr.locator('[data-hero-rag][data-animando]').count() === 1, 'rag: el hero se anima');
  comprobar(await pr.locator('[data-hero-rag] [data-controles]').isVisible(), 'rag: los controles del hero se ven');
  const ids = await pr.locator('.hz h2[id]').evaluateAll((hs) => hs.map((h) => h.id));
  comprobar(ids.length === 16 && new Set(ids).size === 16, `rag: 16 bloques con id único (${ids.length})`);
  await pr.locator('.rg-comps [data-comp="rerank"]').click();
  comprobar(await pr.locator('.rg-pieza.on').count() === 1 && await pr.locator('#pieza-rerank').isVisible(), 'rag: un botón de pieza abre solo su ficha');
  comprobar(await pr.locator('[data-b="pausa"]').getAttribute('aria-pressed') === 'true', 'rag: abrir una ficha pausa el hero');
  await pr.keyboard.press('Escape');
  comprobar(!(await pr.locator('#pieza-rerank').isVisible()), 'rag: Esc cierra la ficha');
  await pr.locator('.capa-g[data-i="5"] .capa-t').click();
  comprobar(await pr.locator('#capa-6').isVisible() && !(await pr.locator('#capa-3').isVisible()), 'rag: la torre cambia la ficha de capa');
  await pr.locator('[data-arbol] [data-no]').click();
  await pr.locator('[data-arbol] [data-si]').click();
  comprobar((await pr.locator('[data-q-p]').textContent())?.includes('SQL') === true, 'rag: árbol, «no» y «sí» llevan a datos estructurados');
  await pr.locator('[data-tri-b="2"]').click();
  comprobar((await pr.locator('[data-tri-m]').textContent())?.startsWith('Dos de tres') === true, 'rag: apagar una propiedad cambia el mensaje de la trifecta');
  await pr.locator('[data-rrf-a]').fill('1');
  await pr.locator('[data-rrf-b]').fill('1');
  comprobar((await pr.locator('[data-rrf-s]').textContent()) === '0,0328', 'rag: RRF con 1 y 1 da 0,0328');
  comprobar(errores.length === 0, `rag: sin errores en la consola${errores.length ? ` (${errores.join(' | ')})` : ''}`);
  await abrir(pr, '/disciplinas/');
  comprobar(await sinScroll(pr) && await pr.locator('[data-mini-rag]').count() === 1, 'disciplinas: tarjeta de RAG con su plano y sin scroll horizontal');
  await abrir(pr, '/rag/fuentes/');
  comprobar(await sinScroll(pr) && await pr.locator('.rg-cabecera .n4').count() === 18, 'rag/fuentes: plano con sus 18 piezas en la cabecera y sin scroll horizontal');
  await pr.close();
  await ctx.close();
}

// /rag/ sin JavaScript y con movimiento reducido: la vista estática se lee entera
const sinJs = await navegador.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
const ps = await sinJs.newPage();
await ps.goto(`${BASE}/rag/`);
comprobar(await ps.locator('.rg-pieza:visible').count() === 18, 'rag sin JS: se leen las 18 fichas de piezas');
comprobar(await ps.locator('.capa-ficha:visible').count() === 8 && await ps.locator('.rg-esc-det:visible').count() === 10, 'rag sin JS: se leen las 8 capas y los 10 niveles');
comprobar(await ps.locator('[data-log] li').count() > 20 && !(await ps.locator('[data-controles]').isVisible()), 'rag sin JS: traza completa y sin controles');
await sinJs.close();
const reducido = await navegador.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
const pm = await reducido.newPage();
await pm.goto(`${BASE}/rag/`, { waitUntil: 'networkidle' });
comprobar(await pm.locator('[data-hero-rag][data-animando]').count() === 0, 'rag con movimiento reducido: el hero no se anima');
await reducido.close();

// Markdown y corpus (no dependen del ancho)
const receta = mapa.puntos.find((x) => x.c === 'recetas')!.u;
const mdUrl = `${receta.slice(0, -1)}.md`;
const r = await fetch(BASE + mdUrl);
const texto = await r.text();
comprobar(r.status === 200 && texto.startsWith('# '), `markdown: ${mdUrl} responde ${r.status} y empieza por «# »`);
comprobar((await (await fetch(`${BASE}/llms.txt`)).text()).includes(`https://morecontextai.com${mdUrl}`), 'markdown: llms.txt contiene esa URL');
const m = await fetch(`${BASE}/corpus/manifest.json`);
const manifest = m.ok ? await m.json() : { n: -1 };
const lineas = (await (await fetch(`${BASE}/corpus/fragmentos.jsonl`)).text()).split('\n').filter(Boolean).length;
comprobar(m.status === 200 && manifest.n === lineas, `corpus: manifest.json responde ${m.status} y su n (${manifest.n}) coincide con fragmentos.jsonl (${lineas})`);

await navegador.close();
console.log(fallos.length ? `\n${fallos.length} ${fallos.length === 1 ? 'prueba falla' : 'pruebas fallan'}` : '\nTodas las pruebas pasan');
process.exit(fallos.length ? 1 : 0);
