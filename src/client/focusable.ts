/** Orden de tabulación de controles presentes y operables, incluidos SVG y controles de formularios. */
export function focusable(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('a[href],area[href],button,input,select,textarea,summary,iframe,[tabindex],[contenteditable]')]
    .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[hidden],[inert],[aria-hidden="true"]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible')
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

/** Avanza por el ámbito activo, independientemente de la preferencia de tabulación del motor. */
export function cycleFocus(event: KeyboardEvent, scope: Element) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const controls = focusable(scope), at = controls.indexOf(document.activeElement as HTMLElement);
  event.preventDefault();
  controls[at < 0 ? (event.shiftKey ? controls.length - 1 : 0) : (at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus();
}
