// Cuánto se oyó entre dos posiciones de un reproductor. Los mensajes llegan a destiempo: uno tarde dice de menos
// y el siguiente de más. Lo que faltó en uno se completa con el que sigue, hasta tres cuartos de segundo, y nunca
// se cuenta más tiempo del que pasó. Una pausa no suma, y un salto o un silencio largo empiezan de nuevo.
const SPARE = 750, GAP = 3000, JITTER = 90;
export function playbackMeter(position, at) {
  let counted = at; // el reloj de pared está contado hasta aquí
  return {
    /** El tramo oído, con su comienzo y su final en milisegundos de reloj, o nada. */
    step(nextPosition, now, rate = 1) {
      const elapsed = now - at, advanced = (nextPosition - position) * 1000 / rate, spare = at - counted;
      const together = elapsed > 0 && elapsed < GAP && advanced >= 0 && advanced <= elapsed + spare + JITTER;
      position = nextPosition;
      at = now;
      if (!together) { counted = now; return null; }
      const start = counted, end = Math.min(now, start + advanced);
      counted = Math.max(end, now - SPARE);
      return end > start ? { start, end } : null;
    }
  };
}
