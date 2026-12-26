// Método unificado con desbloqueo progresivo al completar las tres señales (100 %) de cada versión. Se carga bajo
// demanda al abrir el modal. La regla vive en el códice y es la misma en la Terminal; /metodo/ lo abre entero
// para leerlo.
import { METHOD_TRANCHES } from '../../domain/method-tranches';
import { terminalBody, terminalGroup } from './terminal-document.js';
import { readSession } from './reader-clock.js';
import * as codex from './codex.js';
import { button, el } from './mode-dom.js';

export function installMethodModal(dialog) {
  const body = dialog.querySelector('#mc-method-body');
  const counter = dialog.querySelector('#mc-method-count');
  const closeBtn = dialog.querySelector('[data-method-close]');
  let pending = 0, painted = '';
  const signature = () => codex.methodOpen() + METHOD_TRANCHES.map(t => codex.versionShare(t.version)).join();

  async function render() {
    const token = ++pending;
    if (!painted) body.replaceChildren(el('p', 'Cargando el método…', 'mc-method-loading'));
    try {
      const [entries, session] = await Promise.all([terminalGroup('metodo'), readSession(), codex.ready]);
      if (token !== pending) return;
      const allOpen = codex.methodOpen(), top = body.scrollTop;
      let openCount = 0;
      const nav = el('nav', undefined, 'mc-method-toc');
      nav.setAttribute('aria-label', 'Tramos del método');
      const sections = [];

      for (const tranche of METHOD_TRANCHES) {
        const pct = codex.versionShare(tranche.version);
        const unlocked = allOpen || pct >= 100;
        if (unlocked) openCount++;
        const firstEntry = entries.get(tranche.anchors[0]);
        const trancheId = `mc-method-${tranche.version}`;

        const chip = el('a', `${tranche.pad} · ${unlocked ? 'abierto' : pct + '%'}`, unlocked ? 'mc-method-chip is-open' : 'mc-method-chip');
        chip.href = `#${trancheId}`;
        chip.onclick = e => { e.preventDefault(); document.getElementById(trancheId)?.scrollIntoView({ block: 'start' }); };
        nav.append(chip);

        const block = el('section', undefined, unlocked ? 'mc-method-tranche is-open' : 'mc-method-tranche is-locked');
        block.id = trancheId;
        block.dataset.version = tranche.version;
        block.dataset.unlocked = unlocked ? '1' : '0';

        const header = el('header', undefined, 'mc-method-tranche-head');
        header.append(el('span', tranche.pad, 'mc-method-pad'));
        const versionLabel = session?.rules?.versionNames?.[tranche.version] ?? tranche.pad;
        header.append(el('span', unlocked ? versionLabel + (pct === 100 ? ' · 100%' : '') : `Tramo cifrado · ${pct}%`, 'mc-method-state'));
        block.append(header);

        if (unlocked) {
          for (const anchor of tranche.anchors) {
            const entry = entries.get(anchor);
            if (!entry) continue;
            const part = el('article', undefined, 'mc-method-part');
            part.append(el('h3', entry.title));
            const content = el('div', undefined, 'mc-method-prose');
            terminalBody(content, { ...entry, subtitle: '', body: '', meta: [] }, true);
            part.append(content);
            block.append(part);
          }
        } else {
          const cipherTitle = firstEntry ? codex.cipher(tranche.anchors[0], 14, 28) : tranche.pad;
          block.append(el('h3', cipherTitle, 'mc-method-cipher'));
          const bar = el('progress');
          bar.max = 100;
          bar.value = pct;
          bar.setAttribute('aria-label', `Avance de ${tranche.pad}: ${pct}%`);
          block.append(bar);
          block.append(el('p', `Completa las tres señales de ${tranche.pad} para abrir este tramo del método (${pct}% / 100%).`, 'mc-method-hint'));
        }
        sections.push(block);
      }

      counter.textContent = `${openCount} / ${METHOD_TRANCHES.length} tramos`;
      const intro = el('p', codex.isAll()
        ? 'Lectura completa activa: los siete tramos del método están abiertos.'
        : allOpen
          ? 'El artículo completo, para leerlo de corrido. Abrirlo así no cambia lo decodificado por escucha.'
          : 'Cada tramo se abre al completar las tres señales (100 %) de su versión en el Decodificador. ',
        'mc-method-lead');
      if (!allOpen) intro.append(button('Leer el artículo completo', () => { codex.openMethod(); closeBtn?.focus({ preventScroll: true }); }, 'mc-key'));
      body.replaceChildren(intro, nav, ...sections);
      if (painted) body.scrollTop = top;
      painted = signature();
    } catch {
      if (token !== pending) return;
      body.replaceChildren(
        el('p', 'No se pudo cargar el texto del método. Vuelve a intentarlo.'),
        button('Reintentar', () => void render(), 'mc-key'),
      );
    }
  }

  function open() {
    if (dialog.open && painted) return;
    painted = '';
    if (!dialog.open) dialog.showModal();
    body.scrollTop = 0;
    void render();
    closeBtn?.focus({ preventScroll: true });
  }

  // cerrar y devolver el foco es de la consola (machine-console.ts), que también abre la ventana si esto no llega
  dialog.addEventListener('close', () => { pending++; });
  codex.on(() => { if (dialog.open && painted !== signature()) void render(); });
  return open;
}
