/* Capa de presentación, no semilla: lee las versiones de la genealogía (Sitio de Aná y v0.1–v3.0) con sus
 * nombres, IDs y orden vigentes, y les asigna una dirección propia dentro de /experiencia/. No renombra, no añade
 * nodos ni relaciones y no toca las rutas de lectura de cada mundo. */
// Solo en el servidor: las páginas leen aquí títulos y subtítulos de la semilla.
import { SEED_NODES } from '../data/seed/nodes';
import { SEED_RELATIONS } from '../data/seed/relations';
import { EXPERIENCE_ENTRIES, EXPERIENCE_SLUGS } from './experience-routes';

/* Orden de los cinco elementos que tiñen el fondo. */
export const ELEMENT_ORDER = ['elemento-tierra', 'elemento-agua', 'elemento-fuego', 'elemento-aire', 'elemento-eter'] as const;

export interface ExperienceElement {
  id: string;
  name: string;
  /** Rótulo de la relación `imbues` en la semilla («calderas y hollín»). */
  label: string;
}

export interface ExperienceWorld {
  /** ID de la semilla (`init-ana-metellinum`, `b01`…`b07`). */
  nodeId: string;
  /** Segmento de /experiencia/<slug>/: el mismo de su ruta de lectura. */
  slug: string;
  /** Rótulo corto: el número de versión de su placa. */
  pad: string;
  /** Insignia vigente de la navegación de mundos. */
  badge: string;
  title: string;
  /** Segunda línea del subtítulo de la semilla (framework, exploit o versión). */
  framework: string;
  href: string;
  /** Ruta de lectura del mismo mundo en Arquitectura. */
  readingHref: string;
  /** Modo de la navegación vigente: origin o version. */
  mode: string;
  /** Elementos que la semilla liga al mundo con relaciones `imbues`, en su orden. */
  elements: ExperienceElement[];
  /** Pesos de Tierra, Agua, Fuego, Aire y Éter para el cielo y el valle. */
  weights: number[];
}

export const EXPERIENCE_WORLDS: ExperienceWorld[] = EXPERIENCE_ENTRIES.map((entry, index) => {
  const { nodeId, slug } = EXPERIENCE_SLUGS[index];
  const node = SEED_NODES.find((item) => item.id === nodeId);
  if (!node) throw new Error(`Mundo de Experiencia sin nodo en la semilla: ${nodeId}`);
  const parts = (node.subtitle ?? '').split('|').map((part) => part.trim()).filter(Boolean);
  const elements = SEED_RELATIONS
    .filter((relation) => relation.kind === 'imbues' && relation.targetId === nodeId && (ELEMENT_ORDER as readonly string[]).includes(relation.sourceId))
    .map((relation) => ({ id: relation.sourceId, name: SEED_NODES.find((item) => item.id === relation.sourceId)!.title, label: relation.label ?? '' }));
  return {
    mode: entry.mode,
    elements,
    weights: ELEMENT_ORDER.map((id) => (elements.some((element) => element.id === id) ? 1 : 0)),
    nodeId,
    slug,
    pad: EXPERIENCE_SLUGS[index].pad,
    badge: entry.badge,
    title: node.title,
    // Solo el nombre del framework, sin el rótulo «Framework:»
    framework: (parts.at(-1) ?? '').replace(/^Versión v[\d.]+:\s*/, '').replace(/^Framework:\s*/, ''),
    href: EXPERIENCE_SLUGS[index].href,
    readingHref: entry.href
  };
});
