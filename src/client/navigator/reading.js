import { title, relationText, cipher } from './codex.js';
import { reciprocal } from '../../domain/relation-direction.mjs';

// La columna sigue el espacio del Lector. Los nombres conservan el tamaño y el estado de lectura.
export function readingGraph(host, node, relations, nodes, choose) {
  const graph = document.createElement('div');
  graph.className = 'reading-graph';
  graph.setAttribute('role', 'group');
  graph.setAttribute('aria-label', 'Conexiones de ' + title(node.id));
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
    const link=document.createElement('a');link.href='/?node='+encodeURIComponent(other.id);link.textContent=title(other.id);link.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(other.id);};
    const label=document.createElement('button');label.className='reading-edge';const rl=relationText(r.id)?.l??cipher(r.id,4,10);label.textContent=rl;label.title='Leer conexión: '+rl;label.onclick=()=>choose(r.id,'relation');
    label.prepend(['← ', '→ ', '↔ '][side]);
    box.append(link, label);
    groups[side].append(box);
  }
  graph.append(...groups.filter(col => col.childElementCount > 1));
  if (!graph.childElementCount) graph.textContent = 'Sin conexiones en esta vista.';
  host.replaceChildren(graph);
}
