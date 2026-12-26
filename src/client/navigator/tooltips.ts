// Una sola ayuda para la consola, en la capa superior de la ventana.
export function installTooltips(root: HTMLElement) {
  const tip = document.createElement('div');
  tip.className = 'mc-tooltip';
  tip.setAttribute('aria-hidden', 'true');
  tip.setAttribute('popover', 'manual');
  tip.hidden = true;
  root.append(tip);

  const control = (target: EventTarget | null) => target instanceof Element
    ? target.closest<HTMLElement>('[data-tip]:not(.mc-element)') : null;
  let active: HTMLElement | null = null;
  function hide() {
    if (!active) return;
    active = null;
    tip.hidePopover?.();
    tip.hidden = true;
  }
  function show(el: HTMLElement | null) {
    // Con «Explicar» encendido, lo dice su panel
    if (!el || el === active || !el.dataset.tip || 'explaining' in root.dataset) return;
    hide();
    active = el;
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    tip.showPopover?.();
    position(el);
  }
  function position(el: HTMLElement) {
    const anchor = el.getBoundingClientRect(), { width, height } = tip.getBoundingClientRect();
    const left = Math.max(6, Math.min(innerWidth - width - 6, anchor.left + (anchor.width - width) / 2));
    const up = anchor.top - height - 6, down = anchor.bottom + 6;
    const top = !el.hasAttribute('data-tip-down') && up >= 6 || down + height > innerHeight - 6
      ? Math.max(6, up) : down;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  root.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') show(control(e.target)); });
  root.addEventListener('pointerout', e => { if (active && control(e.relatedTarget) !== active) hide(); });
  root.addEventListener('focusin', e => { if (e.target instanceof Element && e.target.matches(':focus-visible')) show(control(e.target)); });
  root.addEventListener('focusout', hide);
  root.addEventListener('pointerdown', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => {
    if (!active) return;
    if (active.matches(':hover,:focus-visible')) position(active);
    else hide();
  }, true);
  addEventListener('resize', hide);
}
