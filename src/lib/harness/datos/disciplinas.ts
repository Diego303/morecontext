// Tarjetas de /disciplinas/: icono y un dato con fuente por disciplina (la frase sale del frontmatter).
// Las cifras están comprobadas en docs/investigacion/harness-engineering/verificacion.md.
import { F, type Fuente } from './fuentes';

export interface DatoDisciplina { icono: string; dato?: { html: string; fuente: Fuente } }
export const DATOS_DISCIPLINA: Record<string, DatoDisciplina> = {
  'context-engineering': { icono: 'tanque', dato: { html: 'Busca el <b>menor conjunto</b> de tokens de alta señal.', fuente: F.contextEng } },
  evals: { icono: 'podio', dato: { html: 'Empieza con <b>20-50 tareas</b> sacadas de fallos reales.', fuente: F.evals } },
  observabilidad: { icono: 'monitor', dato: { html: 'Entrada de una tarea ilustrativa: <b>1,62</b> USD con caché, <b>11,20</b> sin ella.', fuente: F.costeTarea } },
  seguridad: { icono: 'escudo', dato: { html: 'Los usuarios aceptan el <b>93 %</b> de los avisos de permiso.', fuente: F.autoMode } },
  'diseno-de-herramientas': { icono: 'tecla', dato: { html: 'Tool search: <b>−85 %</b> de tokens de definiciones.', fuente: F.toolUse } },
  'ux-de-agentes': { icono: 'persona' },
};
