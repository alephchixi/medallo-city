import { title, nodeText, relationText, cipher } from './codex.js';
import { reciprocal } from '../../domain/relation-direction.mjs';

// La columna sigue el espacio del Lector. Los nombres conservan el tamaño y el estado de lectura.
export function readingGraph(host, node, relations, nodes, choose) {
  const graph = document.createElement('div');
  graph.className = 'reading-graph';
  graph.setAttribute('role', 'group');
  // Etiqueta accesible legible cuando la pieza sigue en cifra (sin exponer glifos Unicode crudos)
  graph.setAttribute('aria-label', nodeText(node.id) ? 'Conexiones de ' + title(node.id) : 'Conexiones de la pieza seleccionada, sin decodificar');
  const groups = ['Entran', 'Salen', 'Recíprocas'].map(name => {
    const col = document.createElement('div'), label = document.createElement('strong');
    label.textContent = name;
    col.append(label);
    return col;
  });
  for (const r of relations) {
    const incoming = r.targetId === node.id;
    const other = nodes.find(n => n.id === (incoming ? r.sourceId : r.targetId));
    if (!other) continue;
    const side = reciprocal(r.kind) ? 2 : incoming ? 0 : 1;
    const box = document.createElement('div');
    box.className = 'reading-node';
    const otherKnown = Boolean(nodeText(other.id));
    const link=document.createElement('a');link.href='/?node='+encodeURIComponent(other.id);
    if (otherKnown) link.textContent = title(other.id);
    else { link.setAttribute('aria-label', 'Pieza conectada sin decodificar'); const glyph = document.createElement('span'); glyph.setAttribute('aria-hidden', 'true'); glyph.textContent = title(other.id); link.append(glyph); }
    link.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(other.id);};
    const label=document.createElement('button');label.className='reading-edge';const rel=relationText(r.id), rl=rel?.l??cipher(r.id,4,10);
    if (rel) { label.textContent = rl; label.title = 'Leer conexión: ' + rl; label.prepend(['← ', '→ ', '↔ '][side]); }
    else { label.setAttribute('aria-label', 'Leer conexión sin decodificar'); label.title = 'Leer conexión sin decodificar'; const glyph = document.createElement('span'); glyph.setAttribute('aria-hidden', 'true'); glyph.textContent = ['← ', '→ ', '↔ '][side] + rl; label.append(glyph); }
    label.onclick=()=>choose(r.id,'relation');
    box.append(link, label);
    groups[side].append(box);
  }
  graph.append(...groups.filter(col => col.childElementCount > 1));
  if (!graph.childElementCount) graph.textContent = 'Sin conexiones en esta vista.';
  host.replaceChildren(graph);
}
