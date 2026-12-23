// [[ruta]], [[ruta|texto]], [[ruta#ancla|texto]], ![[imagen.png]] y enlaces .md relativos → URLs del sitio.
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { visit, SKIP } from 'unist-util-visit';
import { resolverWikilink, RAIZ_CONTENIDO } from '../lib/indice-contenido.mjs';
import { urlDeArchivo } from '../lib/rutas.mjs';

const ES_PROD = process.env.NODE_ENV === 'production';
const RE = /(!?)\[\[([^\]|#]+)(#[^\]|]+)?(?:\|([^\]]+))?\]\]/g;
// Inicio de un wikilink con texto cuyo cierre «]]» está en otro nodo: «[[ruta|», «[[ruta#ancla|texto »…
const RE_ABRE = /\[\[([^\]|#[]+)(#[^\]|[]+)?\|([^\][]*)$/;
const anclaASlug = (a) => '#' + new GithubSlugger().slug(a.replace(/^#/, ''));
/** Entrada de destino, o null si no existe (en producción, un enlace a un borrador se muestra como «aún no existe»). */
function destinoDe(destino) {
  const encontrado = resolverWikilink(destino);
  return encontrado && !(ES_PROD && encontrado.estado === 'borrador') ? encontrado : null;
}

export default function remarkWikilinks() {
  return (tree, file) => {
    // 1) Enlaces markdown a archivos .md relativos (estilo Obsidian/GitHub)
    visit(tree, 'link', (node) => {
      if (/^[a-z]+:|^#|^\//i.test(node.url)) return;
      const [ruta, ancla] = node.url.split('#');
      if (!ruta.endsWith('.md') || !file.path) return;
      const abs = path.resolve(path.dirname(file.path), decodeURI(ruta));
      const rel = path.relative(RAIZ_CONTENIDO, abs);
      if (rel.startsWith('..')) return;
      node.url = urlDeArchivo(rel) + (ancla ? anclaASlug(ancla) : '');
    });

    // 2) Wikilinks cuyo texto lleva formato: [[ruta|`código`]]. El código en línea parte el texto en varios nodos,
    //    así que el inicio «[[ruta|» y el cierre «]]» quedan en hermanos distintos: se unen en un solo enlace.
    visit(tree, (n) => Array.isArray(n.children) && n.type !== 'link', (padre) => {
      const hijos = padre.children;
      for (let i = 0; i < hijos.length; i++) {
        const a = hijos[i];
        const m = a.type === 'text' ? a.value.match(RE_ABRE) : null;
        if (!m || a.value[m.index - 1] === '!') continue;
        let j = i + 1, ok = false;
        for (; j < hijos.length; j++) {
          const h = hijos[j];
          if (h.type === 'text') {
            const k = h.value.indexOf(']]');
            if (k >= 0) { ok = !h.value.slice(0, k).includes('[['); break; }
            if (h.value.includes('[[')) break;
          } else if (h.type === 'link' || h.type === 'break') break;
        }
        if (!ok) continue;
        const [, destino, ancla, prefijo] = m;
        const cierre = hijos[j], k = cierre.value.indexOf(']]');
        const dentro = [...(prefijo ? [{ type: 'text', value: prefijo }] : []), ...hijos.slice(i + 1, j),
          ...(k > 0 ? [{ type: 'text', value: cierre.value.slice(0, k) }] : [])];
        const r = destinoDe(destino);
        if (!r) file.message(`Wikilink sin destino: [[${destino}]]`, a);
        const enlace = r
          ? { type: 'link', url: r.url + (ancla ? anclaASlug(ancla) : ''), data: { hProperties: { className: ['wikilink'] } }, children: dentro }
          : { type: 'emphasis', data: { hName: 'span', hProperties: { className: ['wikilink', 'wikilink--roto'], title: `Aún no existe: ${destino}` } }, children: dentro };
        const antes = a.value.slice(0, m.index), despues = cierre.value.slice(k + 2);
        const nuevos = [...(antes ? [{ type: 'text', value: antes }] : []), enlace, ...(despues ? [{ type: 'text', value: despues }] : [])];
        hijos.splice(i, j - i + 1, ...nuevos);
        i += antes ? 1 : 0;
      }
    });

    // 3) Wikilinks dentro de texto (no dentro de enlaces ni código)
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || parent.type === 'link' || !node.value.includes('[[')) return;
      const nuevos = [];
      let ultimo = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(node.value))) {
        const [todo, bang, destino, ancla, alias] = m;
        if (m.index > ultimo) nuevos.push({ type: 'text', value: node.value.slice(ultimo, m.index) });
        if (bang && /\.(png|jpe?g|gif|svg|webp|avif)$/i.test(destino)) {
          // ![[archivo.png]] → imagen en contenido/_adjuntos
          const absImg = path.join(RAIZ_CONTENIDO, '_adjuntos', destino.trim());
          const relImg = path.relative(path.dirname(file.path ?? RAIZ_CONTENIDO), absImg).replace(/\\/g, '/');
          nuevos.push({ type: 'image', url: relImg.startsWith('.') ? relImg : './' + relImg, alt: alias?.trim() ?? '' });
        } else {
          const r = destinoDe(destino);
          const texto = alias?.trim() || r?.titulo || destino.trim();
          if (r) {
            nuevos.push({ type: 'link', url: r.url + (ancla ? anclaASlug(ancla) : ''),
              data: { hProperties: { className: ['wikilink'] } }, children: [{ type: 'text', value: texto }] });
          } else {
            file.message(`Wikilink sin destino: [[${destino}]]`, node);
            nuevos.push({ type: 'text', value: texto,
              data: { hName: 'span', hProperties: { className: ['wikilink', 'wikilink--roto'], title: `Aún no existe: ${destino}` } } });
          }
        }
        ultimo = m.index + todo.length;
      }
      if (!nuevos.length) return;
      if (ultimo < node.value.length) nuevos.push({ type: 'text', value: node.value.slice(ultimo) });
      parent.children.splice(index, 1, ...nuevos);
      return [SKIP, index + nuevos.length];
    });
  };
}
