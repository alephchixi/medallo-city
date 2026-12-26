/* Medallo City — Registro de Presentación (M02.4) Fuente única del rotulado público: versiones, etiquetas de
 * modo, títulos compactos y categorías. Consumido por navegación, SVG, escena 3D, inspector, filtros y páginas.
 * Ninguna superficie inventa versiones propias. Regla: los textos de este registro son los vigentes, conservados
 * de las superficies actuales; la corrección es solo el rotulado heredado v2.0/v3.0 de B03/B04 (contrato:
 * v1.5/v2.0). */

import { versionId } from './console-address.mjs';

/* Los dos mods homónimos conservan título e identidad en la semilla. */
export const consolePieceTitle = (id: string, title: string) =>
  id === 'mod-medayork' || id === 'mod-medetroit' ? title + ' · mod' : title;

export const WORLD_VERSION_TAG: Record<string, string> = {
  'init-ana-metellinum': 'v0',
  b01: 'v0.1',
  b02: 'v0.2',
  b03: 'v1.5',
  b04: 'v2.0',
  b05: 'CRASH',
  b06: 'VIRTUAL MACHINE',
  b07: 'v3.0'
};

/* Rótulo público único del estatuto editorial. Lo consumen EditorialBadge (SSR) y el inspector (cliente), que
 * antes usaban textos distintos. La interpretación y la decisión del proyecto no llevan rótulo público; su estado
 * técnico sigue en el modo consola. */
export { STATUS_LABEL } from './status-labels';
import { STATUS_LABEL } from './status-labels';

/* Une un texto con el rótulo de estatuto, sin separador cuando no hay rótulo. */
export function withStatus(text: string, status: string): string {
  const label = STATUS_LABEL[status] ?? status;
  return label ? (text ? `${text} · ${label}` : label) : text;
}

/** Clase CSS del badge de estatuto (compartida por SSR y cliente). */
export function statusBadgeClass(status: string): string {
  if (status === 'project-decision') return 'badge-project';
  if (status === 'pending-verification') return 'badge-pending';
  return `badge-${status}`;
}

/* Las APIs son internas salvo la de Miami, la única externa. */
export const EXTERNAL_API_IDS = new Set(['ext-miami']);

/** Tipo técnico que se muestra en fichas y metadatos (external-api / internal-api / kind). */
export function kindTag(nodeId: string, kind: string): string {
  if (kind === 'api') return EXTERNAL_API_IDS.has(nodeId) ? 'external-api' : 'internal-api';
  if (kind === 'territory') return nodeId === 'territorio' ? 'chasis' : 'pieza del chasis';
  if (kind === 'user-layer') return 'usuarios';
  if (kind === 'profiling') return 'perfilamiento';
  if (kind === 'user-profile') return nodeId === 'perfiles-usuario' ? 'perfiles' : 'rol';
  if (kind === 'profile-tag') return 'etiqueta';
  if (kind === 'permissions') return 'permisos';
  return kind;
}

/* Hardware del stack. */
export const HARDWARE_LABEL: Record<string, string> = { psu: 'PSU', 'runtime-meridiano': 'GPU', k03: 'GUI' };

/* El kernel triangular. Cada capa tiene su familia de color — cálida para el Programa Medellín, fría para la CPU,
 * verde para los Zero-day bugs, violeta para la RAM— y cada patrón su tinta dentro de la familia. */
export type KernelLayerKey = 'program' | 'cpu' | 'zero-day' | 'ram';

export const KERNEL_LAYER_PRESENTATION: Record<KernelLayerKey, { name: string; lines: string[]; category: string; ink: string }> = {
  program: { name: 'Programa Medellín', lines: ['PROGRAMA', 'MEDELLÍN'], category: 'PROGRAMA MEDELLÍN', ink: '#e8b86b' },
  cpu: { name: 'CPU', lines: ['CPU'], category: 'CPU · FUNCIÓN', ink: '#7fb0f5' },
  'zero-day': { name: 'Zero-day bugs', lines: ['ZERO-DAY', 'BUGS'], category: 'ZERO-DAY BUG', ink: '#9fdc7c' },
  ram: { name: 'RAM', lines: ['RAM'], category: 'RAM', ink: '#c9a8ff' }
};

/** Componente del kernel que agrupa cada capa (nodo `kernel-component`). */
export const KERNEL_LAYER_COMPONENT: Record<Exclude<KernelLayerKey, 'ram'>, string> = {
  program: 'programa-medellin',
  cpu: 'cpu',
  'zero-day': 'zero-day-bugs'
};

export const KERNEL_MEMBER_INK: Record<string, string> = {
  // Programa Medellín
  k07: '#ff7fbf', k08: '#ff8a70', k01: '#f2a93b', k02: '#f5e3b0', 'programa-exito': '#ffc93c', 'programa-norte': '#ff9448',
  // CPU
  k05: '#6fb1ff', 'cpu-blanqueamiento': '#e6eefb', 'cpu-elevacion': '#a39bff', k03: '#3fe0bd',
  k04: '#33c9ec', 'cpu-destruccion': '#8f7dff', 'cpu-fabricacion': '#9fbad3',
  // Zero-day bugs
  'zd-matrifocalidad': '#c2f06a', 'zd-convite': '#7ce68e', 'zd-pueblo-grande': '#dbe864', 'zd-picardia': '#9cf23f',
  'zd-despecho': '#5ee0a0', 'zd-terruno': '#e6d65a',
  // RAM
  k06: '#c9a8ff'
};

/** Tinta de los glitches: magenta con su fantasma cian (desfase RGB). */
export const GLITCH_INK = { base: '#ff4f9a', ghost: '#36e3ff' } as const;

/** Rótulo de categoría de un nodo del kernel triangular (o null si no lo es). */
export function kernelCategoryLabel(kind: string, kernelLayer?: string | null): string | null {
  if (kind === 'kernel-pattern' && kernelLayer && kernelLayer in KERNEL_LAYER_PRESENTATION) {
    return KERNEL_LAYER_PRESENTATION[kernelLayer as KernelLayerKey].category;
  }
  if (kind === 'glitch') return 'GLITCH';
  if (kind === 'kernel-component') return 'COMPONENTE DEL PACHABOARD';
  if (kind === 'runtime') return 'RUNTIME';
  return null;
}

/** Etiquetas del drawer por familia de nodo (texto exacto vigente). */
export function drawerStatusLabel(nodeId: string, kind: string, worldMode?: string | null, kernelLayer?: string | null): string {
  const kernelLabel = kernelCategoryLabel(kind, kernelLayer);
  if (kernelLabel) return kernelLabel;
  if (kind === 'world') {
    if (worldMode === 'crash') return 'CRASH SISTÉMICO';
    if (worldMode === 'virtual-machine' || worldMode === 'runtime') return 'VIRTUAL MACHINE POSCRASH';
    const tag = WORLD_VERSION_TAG[nodeId];
    return tag ? `VERSIÓN ${tag}` : 'VERSIÓN';
  }
  if (kind === 'origin') return 'VERSIÓN v0: SITIO DE ANÁ';
  if (kind === 'api') return EXTERNAL_API_IDS.has(nodeId) ? 'EXTERNAL API' : 'INTERNAL API';
  if (kind === 'api-gateway') return 'API GATEWAY';
  if (kind === 'external-model') return 'DEPENDENCIA';
  if (kind === 'mod') return 'MOD';
  if (kind === 'framework') return 'FRAMEWORK';
  if (kind === 'user-layer') return 'USER';
  if (kind === 'profiling') return 'SOFTWARE';
  if (kind === 'user-profile') return nodeId === 'perfiles-usuario' ? 'PERFILES' : 'ROL';
  if (kind === 'profile-tag') return 'ETIQUETA';
  if (kind === 'permissions') return 'ACCESO';
  if (kind === 'io') return 'I/O';
  if (kind === 'hardware') return HARDWARE_LABEL[nodeId] ?? 'HARDWARE';
  if (kind === 'gui') return 'GUI';
  if (kind === 'kernel') return 'PACHABOARD';
  if (kind === 'external-kernel') return 'KERNEL EXTERNO';
  if (kind === 'element') return 'ELEMENTO';
  if (kind === 'territory') return nodeId === 'territorio' ? 'CHASIS TERRITORIAL' : 'PIEZA DEL CHASIS';
  if (kind === 'kernel-pattern') return 'PATRÓN DEL KERNEL';
  if (kind === 'method') return 'MÉTODO AUTÓNOMO';
  return nodeId.toUpperCase();
}

/** Etiqueta del badge superior en tarjetas 2D (texto exacto vigente). */
export function cardCategoryLabel(nodeId: string, kind: string, isWorld: boolean): string {
  if (nodeId.startsWith('cosmograma-') || kind === 'cosmology' || kind === 'runtime') return '';
  if (kind === 'glitch') return 'GLITCH';
  if (isWorld || kind === 'world') {
    if (nodeId === 'b05' || nodeId === 'b06') return '';
    return WORLD_VERSION_TAG[nodeId] ?? 'VERSIÓN';
  }
  if (kind === 'origin') return 'GIT INIT';
  if (kind === 'api') return EXTERNAL_API_IDS.has(nodeId) ? 'EXTERNAL API' : 'INTERNAL API';
  if (kind === 'api-gateway') return 'API GATEWAY';
  if (kind === 'mod') return 'MOD';
  if (kind === 'framework') return 'FRAMEWORK';
  if (kind === 'user-layer') return 'USER';
  if (kind === 'profiling') return 'SOFTWARE';
  if (kind === 'user-profile') return nodeId === 'perfiles-usuario' ? 'PERFILES' : 'ROL';
  if (kind === 'profile-tag') return 'ETIQUETA';
  if (kind === 'permissions') return 'ACCESO';
  if (kind === 'io') return 'I/O';
  if (kind === 'hardware') return HARDWARE_LABEL[nodeId] ?? 'HARDWARE';
  if (kind === 'gui') return 'GUI';
  if (kind === 'territory') return '';
  if (kind === 'kernel-pattern') return 'PATRÓN';
  if (kind === 'external-kernel') return 'KERNEL EXTERNO';
  if (kind === 'element') return 'ELEMENTO';
  if (kind === 'method') return 'MÉTODO';
  return kind === 'external-model' ? 'DEPENDENCIA' : 'ENTIDAD';
}

/** Títulos compactos para la barra de navegación de mundos (texto exacto vigente). */
export interface WorldNavEntry {
  id: string;
  code: string;
  archetype: string;
  title: string;
  href: string;
  mode: string;
  badge: string;
}

export const WORLD_NAV_PRESENTATION: WorldNavEntry[] = [
  {
    id: 'init',
    code: 'INIT',
    archetype: 'Init',
    title: 'Sitio de Aná',
    href: '/origen/',
    mode: 'origin',
    badge: 'INIT'
  },
  {
    id: 'b01',
    code: 'B01',
    archetype: 'Versión',
    title: 'MedaYork',
    href: '/mundos/tacita-de-plata/',
    mode: 'version',
    badge: 'v0.1'
  },
  {
    id: 'b02',
    code: 'B02',
    archetype: 'Versión',
    title: 'Medetroit',
    href: '/mundos/capital-industrial/',
    mode: 'version',
    badge: 'v0.2'
  },
  {
    id: 'b03',
    code: 'B03',
    archetype: 'Versión',
    title: 'La Eterna',
    href: '/mundos/eterna-primavera/',
    mode: 'version',
    badge: 'v1.5'
  },
  {
    id: 'b04',
    code: 'B04',
    archetype: 'Versión',
    title: 'Metrallo',
    href: '/mundos/medellin-de-las-nieves/',
    mode: 'version',
    badge: 'v2.0'
  },
  {
    id: 'b05',
    code: 'B05',
    archetype: 'Crash',
    title: 'Mierdallo',
    href: '/mundos/ciudad-podrida/',
    mode: 'crash',
    badge: 'CRASH'
  },
  {
    id: 'b06',
    code: 'B06',
    archetype: 'Virtual Machine',
    title: 'Medallo City',
    href: '/mundos/medallo-city/',
    mode: 'virtual-machine',
    badge: 'VIRTUAL MACHINE'
  },
  {
    id: 'b07',
    code: 'B07',
    archetype: 'Virtual Machine',
    title: 'Medallo City',
    href: '/mundos/medellinnovation/',
    mode: 'version',
    badge: 'v3.0'
  }
];

/* Lectura de los tres planos del cosmograma, presentada en /cosmograma/ y en el modal de cada pacha. CAPA DE
 * PRESENTACIÓN DECLARADA. Lo que cada plano sitúa NO se escribe aquí: se deriva de las relaciones `situates` de
 * la semilla (única fuente), para que página, modal y grafo no puedan divergir. */
export interface CosmogramReading {
  id: string;
  anchor: string;
  name: string;
  realm: string;
  colorVar: string;
  description: string;
}

export const COSMOGRAM_READING: CosmogramReading[] = [
  {
    id: "cosmograma-hanan",
    anchor: "hanan",
    name: "Hanan Pacha",
    realm: "Mundo de Arriba / Lo etéreo, lo onírico, la altura",
    colorVar: "--color-hanan",
    description:
      "Hanan Pacha abre la pregunta por la altura y la imaginación: el arriba-afuera, lo luminoso. La flor de La Eterna y la escucha de volumen bajo en Medallo City ofrecen entradas hacia lo sutil. Arriba no es mejor que abajo: la misma escucha cruza los otros planos, y cada obra sonora necesita su propio recorrido."
  },
  {
    id: "cosmograma-kay",
    anchor: "kay",
    name: "Kay Pacha",
    realm: "Mundo del Medio / La máquina y la superficie",
    colorVar: "--color-kay",
    description:
      "Kay Pacha sitúa la máquina en lo que se manifiesta aquí y ahora. La placa, las versiones y el Sitio de Aná se encuentran con el trabajo, la infraestructura y las imágenes de ciudad. Desde aquí se viven los otros planos: el Visaje permite seguir lo que se muestra, y la escucha pregunta por las relaciones que sostienen esa superficie."
  },
  {
    id: "cosmograma-uku",
    anchor: "uku",
    name: "Uku Pacha",
    realm: "Mundo de Abajo / El adentro, el subsuelo y lo que se oculta",
    colorVar: "--color-uku",
    description:
      "Uku Pacha baja hacia adentro: lo oculto, lo recordado, lo sembrado y el agua que corre bajo la calle. Es también el plano del oído, donde Rivera sitúa lo auditivo y kinestésico. El despecho, el rizoma punk y los recorridos de Metrallo y Mierdallo abren preguntas distintas sobre lo que una imagen pública deja fuera. Abajo conserva esas diferencias: escucha el duelo sin convertirlo en espectáculo y no hace equivalentes el dolor y el daño."
  }
];

/** Grupo en el que se lista una entidad situada por un plano (mundo, kernel, forks ch’ixi, territorio). */
export function cosmogramGroupFor(
  node: { id: string; kind: string; worldIds?: string[] },
  worldTitle: (id: string) => string | undefined
): { key: string; label: string; order: number } {
  const worldOrder = ['b01', 'b02', 'b03', 'b04', 'b05', 'b07'];
  const worldId = versionId(node.kind === 'world' ? node.id : node.worldIds?.length === 1 ? node.worldIds[0] : null);
  // El INIT tiene su grupo, antes de las versiones. Las piezas del Sitio de Aná van en su grupo.
  if (node.kind === 'origin' || worldId === 'init-ana-metellinum') return { key: 'origin', label: 'Sitio de Aná · v0', order: -1 };
  if (node.kind === 'kernel' || node.kind === 'kernel-pattern' || node.kind === 'kernel-component' || node.kind === 'glitch') return { key: 'kernel', label: 'Pachaboard', order: 10 };
  if (node.kind === 'runtime' || node.kind === 'hardware' || node.kind === 'gui') return { key: 'hardware', label: 'Hardware, GUI y runtimes', order: 9 };
  if (node.kind === 'mod') return { key: 'mods', label: 'Mods', order: 7 };
  if (node.kind === 'method') return { key: 'method', label: 'Método', order: 11 };
  if (node.kind === 'external-model' || node.kind === 'api' || node.kind === 'api-gateway' || node.kind === 'external-kernel' || node.kind === 'io') return { key: 'forks', label: 'Dependencias, APIs y pasarela', order: 12 };
  if (node.kind === 'territory') return { key: 'territory', label: 'Chasis territorial', order: 13 };
  if (worldId) {
    const tag = WORLD_VERSION_TAG[worldId];
    return { key: worldId, label: `${worldTitle(worldId) ?? worldId}${tag ? ` · ${tag}` : ''}`, order: worldOrder.indexOf(worldId) };
  }
  return { key: 'other', label: 'Otras entidades', order: 20 };
}

/* Los cinco elementos. `glyph` es el signo alquímico clásico, dibujado con trazos alrededor de (0, 0) en una caja
 * de ±7: el fuego y el aire suben (el aire lleva barra), el agua y la tierra bajan (la tierra lleva barra), y el
 * éter es el círculo de la quintaesencia. Lo que impregna cada elemento no se escribe aquí: se deriva de sus
 * relaciones `imbues`. */
export interface ElementPresentation {
  id: string;
  key: 'agua' | 'fuego' | 'tierra' | 'aire' | 'eter';
  name: string;
  colorVar: string;
  glyph: string;
}

const UP = 'M 0 -6.5 L 6.2 5 L -6.2 5 Z';
const DOWN = 'M 0 6.5 L 6.2 -5 L -6.2 -5 Z';
export const ELEMENT_PRESENTATION: ElementPresentation[] = [
  { id: 'elemento-agua', key: 'agua', name: 'Agua', colorVar: '--element-agua', glyph: DOWN },
  { id: 'elemento-fuego', key: 'fuego', name: 'Fuego', colorVar: '--element-fuego', glyph: UP },
  { id: 'elemento-tierra', key: 'tierra', name: 'Tierra', colorVar: '--element-tierra', glyph: `${DOWN} M -6 0.6 H 6` },
  { id: 'elemento-aire', key: 'aire', name: 'Aire', colorVar: '--element-aire', glyph: `${UP} M -6 -0.6 H 6` },
  { id: 'elemento-eter', key: 'eter', name: 'Éter', colorVar: '--element-eter', glyph: 'M 6.5 0 A 6.5 6.5 0 1 1 -6.5 0 A 6.5 6.5 0 1 1 6.5 0 Z M 2 0 A 2 2 0 1 1 -2 0 A 2 2 0 1 1 2 0 Z' }
];

/** Grupo en que se lista lo que impregna un elemento (página /elementos/ y su modal). */
export function elementGroupFor(node: { kind: string }): { key: string; label: string; order: number } {
  if (node.kind === 'world' || node.kind === 'origin') return { key: 'versions', label: 'Versiones', order: 0 };
  if (node.kind === 'framework') return { key: 'frameworks', label: 'Frameworks', order: 0.25 };
  if (node.kind === 'mod') return { key: 'mods', label: 'Mods', order: 0.5 };
  if (node.kind === 'external-model' || node.kind === 'api' || node.kind === 'api-gateway') return { key: 'forks', label: 'Dependencias, APIs y pasarela', order: 1 };
  if (node.kind === 'external-kernel' || node.kind === 'io') return { key: 'kernels', label: 'Kernels externos e I/O', order: 2 };
  if (node.kind === 'territory') return { key: 'territory', label: 'Chasis territorial', order: 3 };
  return { key: 'other', label: 'Otras entidades', order: 4 };
}

/* Límites junto a los rótulos conservados; */
export { NODE_SCOPE_NOTE } from './status-labels';
