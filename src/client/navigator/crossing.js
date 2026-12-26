import { folio } from './reader-folio.js';

export function crossings(box) {
  const members = JSON.parse(box.dataset.members);
  const route = box.querySelector('.vm-route'), status = box.querySelector('[role=status]');
  const selects = [...box.querySelectorAll('select')];
  let front, current, voice, grants = [], revision = 0, times = new Map();
  function draw(s) {
    const row = times.get(s.value);
    s.parentElement.nextElementSibling.replaceChildren(...(row ? [row.cloneNode(true)] : []));
  }
  for (const s of selects) s.onchange = () => {
    const other = selects.find(t => t !== s);
    if (times.size > 1 && s.value === other.value) {
      other.value = [...times.keys()].find(id => id !== s.value);
      draw(other);
    }
    draw(s);
  };
  async function load() {
    const token = ++revision;
    if (!front || !box.open) return;
    status.textContent = 'Cargando el cruce…';
    try {
      const [primary, ...others] = await Promise.allSettled([front, ...grants.filter(id => id !== front)].map(folio));
      if (token !== revision) return;
      if (primary.status === 'rejected') throw primary.reason;
      const pages = [primary.value, ...others.filter(r => r.status === 'fulfilled').map(r => r.value)];
      const fragments = pages.map(p => p.querySelector('template[data-crossing]').content);
      route.replaceChildren(fragments[0].querySelector('.vm-journey').cloneNode(true));
      markStep();
      times = new Map(fragments.flatMap(f => [...f.querySelectorAll('[data-time]')].map(r => [r.dataset.time,r])));
      selects.forEach((s,i) => {
        const old = s.value;
        s.replaceChildren(...[...times].map(([id,r]) => new Option(r.dataset.label,id)));
        s.closest(".vm-lane").hidden = i >= times.size;
        if (i >= times.size) { draw(s); return; }
        s.selectedIndex = i;
        if (times.has(old)) s.value = old;
        if (voice && i === 0 && times.has(voice)) s.value = voice;
        if (i === 1 && selects[0].value === s.value) s.selectedIndex = s.selectedIndex === 0 ? 1 : 0;
        draw(s);
      });
      voice = null;
      status.textContent = others.some(r => r.status === 'rejected') ? 'Faltan voces por cargar. Cierra y vuelve a abrir para reintentar.' : times.size === 1 ? 'Una voz disponible. Al abrir otra podrás comparar sus tiempos.' : '';
    } catch {
      if (token === revision) status.textContent = 'No se pudo cargar el cruce. Cierra y vuelve a abrir para reintentar.';
    }
  }
  function markStep() {
    for (const a of route.querySelectorAll('a')) {
      const url = new URL(a.href);
      if (current === (url.searchParams.get('relation') || url.searchParams.get('node'))) a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    }
  }
  box.ontoggle = load;
  box.closest('.sp-reading').addEventListener('click', e => {
    const a = e.target.closest('[data-compare]');
    if (!a || box.hidden || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    voice = a.dataset.compare;
    if (box.open) load();
    else box.open = true;
    box.querySelector('summary').focus();
  });
  box.addEventListener('click', e => {
    if (e.target.closest('.vm-origin a,[data-cross-mode]') && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      box.querySelector('summary').focus({preventScroll:true});
    }
  });
  function update(piece, available, opened) {
    const data = available.filter(f => Object.hasOwn(members, f.id) && opened.includes(f.id));
    const ids = data.map(f => f.id);
    const own = data.find(f => f.target.id === piece)?.id;
    const next = own ?? ids.find(id => members[id]?.includes(piece));
    if (current === piece && next === front && ids.join() === grants.join()) return;
    current = piece;
    const changed = next !== front, refresh = changed || ids.join() !== grants.join();
    front = next; grants = ids;
    box.hidden = !front;
    box.dataset.ana = String(front === 'version-uray');
    const kind = piece?.startsWith('rel-') ? 'relation' : 'node';
    for (const a of box.querySelectorAll('[data-cross-mode]')) a.href = '/?mode='+a.dataset.crossMode+'&'+kind+'='+encodeURIComponent(piece);
    if (changed) {
      revision++;
      voice = null;
      box.open = false;
      route.replaceChildren();
      times.clear();
      for (const s of selects) { s.replaceChildren(); draw(s); }
    }
    if (refresh && box.open) load();
    markStep();
  }
  return { update };
}
