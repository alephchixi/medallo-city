/* El gobernador de la calidad. Mide el tiempo entre dos cuadros dibujados y, según lo que el equipo sostiene,
 * sube o baja de nivel. Aparte lleva el paso: lo que se mueve solo se dibuja a 30 cuadros por segundo o, donde el
 * equipo los da, a 60. Reglas: primero la calidad, después los 60 cuadros; nunca se sacrifica la calidad por los
 * 60. Si el promedio baja de unos 26 cuadros por segundo, baja un nivel. Cuando el equipo va holgado prueba el
 * siguiente; si no lo aguanta, vuelve y espera cada vez más antes de probar otra vez (tres intentos). */
export const TIERS = [
  [0.5, 0, 0, 1, 0],
  [0.64, 0, 0, 1, 0],
  [0.8, 0, 0, 1, 0],
  [0.8, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
  [1, 1, 1, 0, 0],
  [1, 2, 1, 0, 0],
  // Por encima de todo el detalle, los efectos, del más barato al más caro de quitar: la sombra proyectada (1), la
  // oclusión y el contorno entre objetos (2) y el resplandor (3). Al bajar, se apaga primero el resplandor, después
  // la oclusión y por último la sombra
  [1, 2, 1, 0, 1],
  [1, 2, 1, 0, 2],
  [1, 2, 1, 0, 3],
];
export const TOP = TIERS.length - 1;
/** El nivel con que arranca cada equipo: el teléfono y la tableta, donde estaban (la mitad del detalle y de lo que se
 * mueve, sin efectos); el resto, arriba, con todos. Desde ahí lo mueve la medida, y el nivel en que queda se recuerda. */
export const startTier = (coarse) => (coarse ? 4 : TOP);
export function governor(start) {
  let gaps = [], last = 0, skip = 12, next = 0, trial = null;
  const wait = [0, 0], fails = [0, 0];
  const reset = () => { gaps = []; last = 0; skip = 6; trial = null; };
  const g = {
    q: start, fast: false, pinned: false, start, top: TOP,
    get tier() { return TIERS[g.q]; },
    /** el intervalo entre dos cuadros de lo que se mueve solo, en milisegundos */
    get period() { return g.fast ? 1000 / 60 : 1000 / 30; },
    /** fija un nivel (pruebas, medidas, `?calidad=`) y deja de medir; `auto` vuelve a gobernar */
    restore(q, fast) {
      const valid = Number.isInteger(q) && q >= 0 && q <= TOP;
      g.q = valid ? q : start;
      g.fast = valid && !!fast;
      reset();
    },
    pin(q, fast = false) { g.restore(q, fast); g.pinned = true; },
    auto() { g.pinned = false; reset(); },
    /** Una vez por cuadro. `drew`: se dibujó; `active`: la máquina está a la vista y algo la mueve (si no, la cuenta
     * empieza de nuevo); `gpu`: lo que tardó la tarjeta gráfica en el último cuadro, si el navegador lo deja medir.
     * Devuelve true cuando cambia el nivel o el paso. */
    sample(now, drew, active, gpu) {
      if (g.pinned) return false;
      if (!active) { gaps.length = 0; last = 0; return false; }
      if (!drew) return false;
      if (last) { if (skip > 0) skip--; else gaps.push(now - last); }
      last = now;
      if (gaps.length < (g.fast ? 48 : 30)) return false;
      // el promedio sin el 15 % más largo: una tarea ajena al dibujo (una carga, la basura) no cuenta como lentitud
      gaps.sort((a, b) => a - b);
      const n = Math.ceil(gaps.length * 0.85);
      let mean = 0;
      for (let k = 0; k < n; k++) mean += gaps[k] / n;
      gaps = [];
      const slow = mean > (g.fast ? 21 : 38), easy = mean < (g.fast ? 18.5 : 36);
      if (trial) {
        const t = trial;
        trial = null;
        if (easy) { next = now + 1200; return false; }
        // no lo aguanta: vuelve, y espera el doble cada vez antes de probar de nuevo
        [g.q, g.fast] = t.prev;
        wait[t.kind] = now + 20000 * 2 ** fails[t.kind]++;
        skip = 6;
        return true;
      }
      if (slow) {
        const kind = g.fast ? 1 : 0;
        if (g.fast) g.fast = false;
        else if (g.q > 0) g.q--;
        else return false;
        wait[kind] = now + 20000 * 2 ** fails[kind]++;
        skip = 6;
        return true;
      }
      if (!easy || now < next) return false;
      const prev = [g.q, g.fast];
      if (g.q < TOP && fails[0] < 3 && now >= wait[0] && (gpu == null || gpu < g.period * 0.55)) { g.q++; trial = { prev, kind: 0 }; }
      else if (!g.fast && fails[1] < 3 && now >= wait[1] && (gpu == null || gpu < 11)) { g.fast = true; trial = { prev, kind: 1 }; }
      else return false;
      skip = 6;
      return true;
    },
  };
  return g;
}
