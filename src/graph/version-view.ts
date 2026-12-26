import type { NodeRecord, RelationRecord } from '../domain/types';
import type { Fiche } from '../domain/isc-schemas';
import { versionId } from '../domain/console-address.mjs';
import readingNotes from '../data/reversal-notes.json';

const merge = <T>(a: readonly T[], b: readonly T[]) => [...new Set([...a, ...b])];

const cityNoteChanges: Record<string, { text: string; title?: string }> = {
  'journey-historico-r4-hp': { text: 'En julio de 2010 HP anuncia un centro global de servicios y empieza Ruta N. Son parte de la entrada tecnológica que Medallo City vuelve a ejecutar como Medellinnovation.' },
  'journey-historico-r4-cti': { text: 'El 14 de julio de 2021, el Acto Legislativo 01 organiza a Medellín como distrito de innovación. El Distrito entra en Medallo City v3.0 a través de Medellinnovation.' },
  'journey-dependencias-paso-5': { text: 'Medellinnovation mira hacia Silicon Valley desde la misma ciudad que circula como imagen. El parecido con ese modelo tecnológico deja abiertas las preguntas sobre su infraestructura y su memoria.' },
  'journey-ciudad-primavera-paso-4': { text: 'En Medallo City, las plataformas y el reconocimiento institucional de Medellinnovation alimentan el mismo relato urbano. El anuncio de City of the Year fecha un reconocimiento dentro de esa historia.' },
  'journey-libro-paso-1': { title: 'La máquina presente', text: 'El aplauso del Escudo de Oro y el video de Medallo City abren una lectura desde el presente de la Virtual Machine v3.0. Cada acontecimiento conserva su propia fecha.' },
};

export const cityReadingNotes = readingNotes.filter(note => versionId(note.owner) === 'b07')
  .map(note => ({ ...note, ...cityNoteChanges[note.id] }));

export function versionNodes(nodes: NodeRecord[]): NodeRecord[] {
  const image = nodes.find(n => n.id === 'b06');
  if (!image || !nodes.some(n => n.id === 'b07')) return nodes;
  return nodes.filter(n => n.id !== 'b06').map(n => {
    const navigation = n.navigation.kind === 'anchor' ? { ...n.navigation, ownerId: versionId(n.navigation.ownerId) } : n.navigation;
    const owner = { parentId: versionId(n.parentId), worldIds: [...new Set(n.worldIds.map(versionId))], navigation };
    if (n.id === 'framework-b07') return {
      ...n, ...owner, title: 'Medellinnovation · El Valle del Software',
      subtitle: 'Entrada tecnológica de Medallo City',
    };
    if (n.id !== 'b07') return { ...n, ...owner };
    return {
      ...n, ...owner, worldMode: 'virtual-machine',
      subtitle: 'Virtual Machine v3.0 · Medellín, aquí todo florece',
      aliases: merge(n.aliases, image.aliases),
      summary: 'Una sola ciudad virtual vuelve a ejecutar sus versiones después del crash. Maluma abre Papi Juancho con «Medallo City». El video, estrenado en diciembre de 2020, empieza en lo alto de la torre Coltejer. En 2024 la Alcaldía vuelve a convocar a la Tacita de Plata y en 2025 presenta el licenciamiento de «Medellín, aquí todo florece». Medellinnovation reúne otra entrada a esa imagen. En 2010, al comienzo de Ruta N, HP anuncia su centro de servicios. En 2021 la ciudad se organiza como Distrito Especial de Ciencia, Tecnología e Innovación. Entre la pantalla y el suelo circulan el reggaetón, la medellificación, el turismo y los datos que sostiene la infraestructura.',
      limits: image.limits + ' ' + n.limits,
      sourceIds: merge(n.sourceIds, image.sourceIds),
      claimIds: merge(n.claimIds, image.claimIds),
      navigation: image.navigation,
    };
  });
}

export function versionRelations(relations: RelationRecord[]): RelationRecord[] {
  return relations.flatMap(r => {
    const sourceId = versionId(r.sourceId), targetId = versionId(r.targetId);
    if (sourceId === r.sourceId && targetId === r.targetId) return [r];
    return sourceId === targetId ? [] : [{ ...r, sourceId, targetId }];
  });
}

export function versionFiche(main?: Fiche, image?: Fiche): Fiche | undefined {
  if (!main || !image) return main ?? image;
  return {
    ...main,
    sections: main.sections.map(section => {
      const other = image.sections.find(s => s.key === section.key);
      if (!other) return section;
      return {
        ...section,
        text: merge([section.text], [other.text]).filter(Boolean).join(' ') || null,
        absenceReason: section.absenceReason ?? other.absenceReason,
        nodeIds: [...new Set([...section.nodeIds, ...other.nodeIds].map(versionId))].filter(id => id !== 'b07'),
        claimIds: merge(section.claimIds, other.claimIds),
        eventIds: merge(section.eventIds, other.eventIds),
        culturalRefIds: merge(section.culturalRefIds, other.culturalRefIds),
      };
    }).concat(image.sections.filter(s => !main.sections.some(m => m.key === s.key))),
    culturalRefs: [...new Map([...image.culturalRefs, ...main.culturalRefs].map(ref => [ref.id, ref])).values()],
    mediaSlots: [...new Map([...image.mediaSlots, ...main.mediaSlots].map(slot => [slot.id, slot])).values()],
  };
}
