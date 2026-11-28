// Callouts estilo Obsidian/GitHub:  > [!consejo] Título opcional   |  > [!aviso]- Plegado
import { visit } from 'unist-util-visit';

export const TIPOS = {
  nota: 'info', note: 'info', info: 'info', abstract: 'info', resumen: 'info',
  consejo: 'consejo', tip: 'consejo', hint: 'consejo', important: 'consejo', importante: 'consejo',
  aviso: 'aviso', warning: 'aviso', caution: 'aviso', attention: 'aviso', atencion: 'aviso',
  peligro: 'peligro', danger: 'peligro', error: 'peligro', bug: 'peligro', failure: 'peligro',
  ejemplo: 'ejemplo', example: 'ejemplo', ejercicio: 'ejercicio', exercise: 'ejercicio',
  pregunta: 'pregunta', question: 'pregunta', faq: 'pregunta', cita: 'cita', quote: 'cita',
};
export const ETIQUETAS = { info: 'Nota', consejo: 'Consejo', aviso: 'Aviso', peligro: 'Peligro',
  ejemplo: 'Ejemplo', ejercicio: 'Ejercicio', pregunta: 'Pregunta', cita: 'Cita' };

/**
 * Si el blockquote es un aviso, quita de su primer párrafo el marcador y el título (todo lo que hay hasta el primer
 * salto de línea, con su formato: `código`, *énfasis*, enlaces…) y devuelve { tipo, plegado, titulo }, con titulo
 * como nodos mdast (vacío si no hay o si repite la etiqueta). Lo usan la web y el Markdown para agentes.
 */
export function extraerAviso(node) {
  const p = node.children[0];
  const t = p?.type === 'paragraph' ? p.children[0] : null;
  if (!t || t.type !== 'text') return null;
  const m = t.value.match(/^\[!([\p{L}-]+)\]([+-]?)[ \t]*/u);
  if (!m) return null;
  const tipo = TIPOS[m[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')] ?? 'info';
  t.value = t.value.slice(m[0].length);
  const titulo = [];
  while (p.children.length) {
    const n = p.children[0];
    if (n.type === 'break') { p.children.shift(); break; }
    if (n.type === 'text' && n.value.includes('\n')) {
      const i = n.value.indexOf('\n');
      if (i > 0) titulo.push({ type: 'text', value: n.value.slice(0, i) });
      n.value = n.value.slice(i + 1);
      if (!n.value) p.children.shift();
      break;
    }
    titulo.push(p.children.shift());
  }
  if (!p.children.length) node.children.shift();
  // Recorta espacios en los extremos y descarta el título si queda vacío o si solo repite la etiqueta
  const primero = titulo[0], ultimo = titulo.at(-1);
  if (primero?.type === 'text') primero.value = primero.value.trimStart();
  if (ultimo?.type === 'text') ultimo.value = ultimo.value.trimEnd();
  const limpio = titulo.filter((n) => n.type !== 'text' || n.value);
  const soloEtiqueta = limpio.length === 1 && limpio[0].type === 'text' && limpio[0].value === ETIQUETAS[tipo];
  return { tipo, plegado: m[2], titulo: soloEtiqueta ? [] : limpio };
}

export default function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const aviso = extraerAviso(node);
      if (!aviso) return;
      const { tipo, titulo } = aviso;
      const plegable = aviso.plegado !== '';

      node.data = { hName: plegable ? 'details' : 'aside',
        hProperties: { className: ['callout', `callout--${tipo}`], dataCallout: tipo, ...(aviso.plegado === '+' ? { open: true } : {}) } };
      node.children.unshift({
        type: 'paragraph',
        data: { hName: plegable ? 'summary' : 'p', hProperties: { className: ['callout__titulo'] } },
        children: [
          { type: 'text', value: ETIQUETAS[tipo], data: { hName: 'span', hProperties: { className: ['callout__tipo'] } } },
          ...(titulo.length ? titulo : [{ type: 'text', value: '' }]),
        ],
      });
    });
  };
}
