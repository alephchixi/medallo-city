// Observa el contador de cuadros visibles. Una segunda pasada de GPU dentro del mismo
// cuadro no crea un intervalo de presentación. También funciona con builds anteriores.
export async function measureDraws(scene, ms = 4000) {
  const gaps = [];
  let callbacks = 0, last, count = scene.draws;
  const start = performance.now();
  const end = await new Promise(done => {
    function sample(now) {
      callbacks++;
      if (scene.draws !== count) {
        const time = scene.lastDraw ?? now;
        if (last !== undefined) gaps.push(time - last);
        last = time;
        count = scene.draws;
      }
      if (now - start < ms) requestAnimationFrame(sample);
      else done(now);
    }
    requestAnimationFrame(sample);
  });
  gaps.sort((a, b) => a - b);
  const round = v => Math.round(v * 10) / 10;
  const rate = n => round(1000 * n / (end - start));
  const percentile = p => gaps.length ? round(gaps[Math.floor(gaps.length * p)]) : null;
  return { cuadros: rate(last === undefined ? 0 : gaps.length + 1), callbacks: rate(callbacks),
    mediana: percentile(0.5), p95: percentile(0.95), largos: gaps.filter(g => g > 50).length };
}
