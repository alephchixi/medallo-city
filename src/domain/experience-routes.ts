/* Direcciones de los mundos de Experiencia, sin leer la semilla: el manifiesto de rutas que las usa también viaja
 * al cliente. */
import { WORLD_NAV_PRESENTATION } from './presentation';

const PAD_LABEL: Record<string, string> = { INIT: 'v0' };

// Puras: el grafo del cliente importa el manifiesto, pero no estas rutas.
/* Experiencia y Objeto muestran solo las versiones (v0 a v3.0). El crash (Mierdallo) y la Virtual Machine
 * (Medallo City) siguen en Arquitectura. */
export const EXPERIENCE_ENTRIES = /*#__PURE__*/ WORLD_NAV_PRESENTATION.filter((entry) => entry.mode === 'origin' || entry.mode === 'version');
export const EXPERIENCE_SLUGS = /*#__PURE__*/ EXPERIENCE_ENTRIES.map((entry) => ({
  nodeId: entry.id === 'init' ? 'init-ana-metellinum' : entry.id,
  slug: entry.href.replace(/\/$/, '').split('/').at(-1)!,
  pad: PAD_LABEL[entry.badge] ?? entry.badge,
  title: entry.title,
  href: `/experiencia/${entry.href.replace(/\/$/, '').split('/').at(-1)!}/`
}));

