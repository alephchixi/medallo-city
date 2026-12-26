/* Medallo City — Resolver Canónico de Navegación Traduce cualquier nodo a un destino URL navegable validado. */

import type { NodeRecord } from '../domain/types';
import { CANONICAL_ROUTES_P0 } from '../domain/routes-manifest';

/* Acerca dejó de ser una página. La semilla sigue navegando a `/acerca/` y a sus anclas, que se leen ahora al
 * final del método; la dirección vieja se conserva como reenvío. */
const MOVED_PAGES: Record<string, string> = { '/acerca/': '/metodo/#estatuto' };

export interface ResolvedNavigation {
  isAvailable: boolean;
  href: string;
  kind: 'page' | 'anchor' | 'unavailable';
  reason?: string;
}

export function resolveNavigation(
  node: NodeRecord,
  allNodesMap: Map<string, NodeRecord>,
  seen: Set<string> = new Set()
): ResolvedNavigation {
  // Protección ante ciclos de propietarios de ancla (M02.5): si un
  // propietario vuelve a resolverse dentro de la misma cadena, el destino
  // queda como no disponible con causa explícita.
  if (seen.has(node.id)) {
    return {
      isAvailable: false,
      href: '#',
      kind: 'unavailable',
      reason: `Ciclo de propietarios de ancla al resolver '${node.id}'.`
    };
  }
  seen.add(node.id);

  const target = node.navigation;

  if (target.kind === 'unavailable') {
    return {
      isAvailable: false,
      href: '#',
      kind: 'unavailable',
      reason: target.reason
    };
  }

  if (target.kind === 'page') {
    // Validar que la ruta existe en el manifiesto canónico
    const routeExists = CANONICAL_ROUTES_P0.some((r) => r.path === target.path);
    if (!routeExists) {
      return {
        isAvailable: false,
        href: '#',
        kind: 'unavailable',
        reason: `La ruta '${target.path}' no existe en el manifiesto canónico de P0.`
      };
    }
    // una página que se mudó a un ancla de otra se lee como ancla
    const moved = MOVED_PAGES[target.path];
    return {
      isAvailable: true,
      href: moved ?? target.path,
      kind: moved ? 'anchor' : 'page'
    };
  }

  if (target.kind === 'anchor') {
    const owner = allNodesMap.get(target.ownerId);
    if (!owner) {
      return {
        isAvailable: false,
        href: '#',
        kind: 'unavailable',
        reason: `El nodo propietario '${target.ownerId}' no existe.`
      };
    }

    // Resolver la página del propietario (reutilizando el control de ciclos)
    const ownerNav = resolveNavigation(owner, allNodesMap, seen);
    if (!ownerNav.isAvailable) {
      // Propagar la causa real: un ciclo no se reporta como «página no alcanzable»
      const reason = ownerNav.reason?.includes('Ciclo de propietarios')
        ? ownerNav.reason
        : `El propietario '${target.ownerId}' no tiene una página alcanzable.`;
      return {
        isAvailable: false,
        href: '#',
        kind: 'unavailable',
        reason
      };
    }

    const cleanBase = ownerNav.href.split('#')[0];

    return {
      isAvailable: true,
      href: `${cleanBase}#${target.anchor}`,
      kind: 'anchor'
    };
  }

  return {
    isAvailable: false,
    href: '#',
    kind: 'unavailable',
    reason: 'Destino de navegación no reconocido.'
  };
}
