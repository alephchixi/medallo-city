// V1 conserva su formato. La revisión también invalida las muestras en vuelo del Lector.
import { savedState } from './saved-state.js';
export const STORE = 'mcs-escucha';
export function warnStorage() {
  const note = document.getElementById('mc-volatile');
  if (note) { note.hidden = false; note.dataset.on = ''; }
}
// El único lector de lo guardado. Lo que sale de aquí ya está limpio.
export function stored() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { /* sin memoria o ilegible */ }
  return savedState(saved);
}
export const revision = () => stored().resetAt;
