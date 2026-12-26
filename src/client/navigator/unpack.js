/* La escena llega en columnas (deltas, varints y los giros como cuaterniones) y queda en arreglos de números con
 * la disposición de la tarjeta gráfica, sin un objeto por volumen. Cada volumen son 18 números en `a`: centro,
 * sus tres ejes ya con su tamaño, color, material, identidad y zona; `mesh` dice su malla y `flow`, su
 * circulación (un índice en `flowNames`; 0, ninguna). */
export const STRIDE = 18;
export async function unpack(scene) {
  const compressed = Uint8Array.fromBase64 ? Uint8Array.fromBase64(scene.volumes)
    : Uint8Array.from(atob(scene.volumes), (c) => c.charCodeAt(0)),
    bytes = new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  if (scene.volumeEncoding !== 3) throw Error("Geometría de otra versión");
  const B = scene.basisCount, N = scene.volumeCount, bases = new Float64Array(B * 9);
  let cursor = B * 7;
  if (cursor > bytes.length) throw Error("Geometría incompleta");
  for (let b = 0; b < B; b++) {
    // tres números del cuaternión en 16 bits (dos planos de bytes); el cuarto, el mayor, sale de la raíz
    const v = [0, 1, 2].map((c) => { const u = bytes[B + c * 2 * B + b] | (bytes[B + (c * 2 + 1) * B + b] << 8); return ((u >>> 1) ^ -(u & 1)) / 46340; }),
      q = [...v];
    q.splice(bytes[b], 0, Math.sqrt(Math.max(0, 1 - v[0] * v[0] - v[1] * v[1] - v[2] * v[2])));
    const [x, y, z, w] = q;
    bases.set([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)], b * 9);
  }
  const cols = new Int32Array(13 * N);
  for (let col = 0; col < 13; col++) {
    let last = 0;
    for (let k = 0; k < N; k++) {
      let value = 0, shift = 0, byte;
      do {
        if (cursor >= bytes.length || shift > 28) throw Error("Geometría incompleta");
        byte = bytes[cursor++];
        value |= (byte & 127) << shift;
        shift += 7;
      } while (byte & 128);
      const n = (value >>> 1) ^ -(value & 1);
      cols[col * N + k] = last = (col >= 3 && col <= 7) || col >= 11 ? n : last + n;
    }
  }
  if (cursor !== bytes.length) throw Error("Geometría inválida");
  const a = new Float32Array(N * STRIDE), mesh = new Uint8Array(N), flow = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    const i = k * STRIDE, m = cols[10 * N + k] * 9, c = scene.palette[cols[6 * N + k]];
    if (m < 0 || m >= B * 9) throw Error("Geometría inválida");
    for (let j = 0; j < 3; j++) {
      const s = cols[(3 + j) * N + k] / 10000;
      a[i + j] = cols[j * N + k] / 10000;
      a[i + 3 + j * 3] = bases[m + j * 3] * s; a[i + 4 + j * 3] = bases[m + j * 3 + 1] * s; a[i + 5 + j * 3] = bases[m + j * 3 + 2] * s;
    }
    a[i + 12] = ((c >> 16) & 255) / 255; a[i + 13] = ((c >> 8) & 255) / 255; a[i + 14] = (c & 255) / 255;
    a[i + 15] = cols[7 * N + k]; a[i + 16] = cols[8 * N + k]; a[i + 17] = cols[9 * N + k];
    mesh[k] = cols[11 * N + k]; flow[k] = cols[12 * N + k];
  }
  return { n: N, a, mesh, flow, flowNames: scene.flowNames };
}
/** Un volumen suelto en esa disposición (lo que se arma en la consola: pedestales, conexiones, lo que sigue en la CPU). */
export function put(out, k, o) {
  const c = o.c, m = o.m, s = o.s, p = o.p;
  for (let axis = 0; axis < 3; axis++) {
    out[k + axis] = p[axis];
    for (let j = 0; j < 3; j++) {
      const cell = axis * 3 + j;
      out[k + 3 + cell] = m ? m[cell] * s[axis] : (axis === j ? s[axis] : 0);
    }
  }
  out[k + 12] = ((c >> 16) & 255) / 255; out[k + 13] = ((c >> 8) & 255) / 255; out[k + 14] = (c & 255) / 255;
  out[k + 15] = o.t || 0; out[k + 16] = o.id || 0; out[k + 17] = o.g ?? -1;
}
/** Suma volúmenes sueltos a una tabla. */
export function join(V, items) {
  const n = V.n + items.length, a = new Float32Array(n * STRIDE), mesh = new Uint8Array(n), flow = new Uint8Array(n);
  a.set(V.a); mesh.set(V.mesh); flow.set(V.flow);
  items.forEach((o, j) => { put(a, (V.n + j) * STRIDE, o); mesh[V.n + j] = o.mesh; });
  return { ...V, n, a, mesh, flow };
}
/** La tabla como lista de objetos, para mirarla (pruebas y herramientas): no se guarda. */
export function view(V) {
  return Array.from({ length: V.n }, (_, k) => {
    const a = V.a, i = k * STRIDE, s = [0, 1, 2].map((j) => Math.hypot(a[i + 3 + j * 3], a[i + 4 + j * 3], a[i + 5 + j * 3])), f = V.flowNames?.[V.flow[k]];
    return {
      p: [a[i], a[i + 1], a[i + 2]], s, m: Array.from({ length: 9 }, (_, j) => a[i + 3 + j] / (s[(j / 3) | 0] || 1)),
      c: (Math.round(a[i + 12] * 255) << 16) | (Math.round(a[i + 13] * 255) << 8) | Math.round(a[i + 14] * 255),
      t: a[i + 15], id: a[i + 16], g: a[i + 17], mesh: V.mesh[k], ...(f ? { flow: f } : {}), ...(V.level ? { level: V.level[k] } : {}),
    };
  });
}
/* Lo menudo va al tercer nivel (2) y solo se dibuja de cerca, en el nivel más alto de calidad: lo que mide menos
 * de 0,12 unidades en su lado mayor y no da luz. El umbral va una pizca por debajo: en 32 bits, lo que mide 0,12
 * justos queda en 0,11999999 y no es menudo. */
export function levels(V) {
  V.level ??= new Uint8Array(V.n);
  for (let k = 0; k < V.n; k++) {
    const a = V.a, i = k * STRIDE, t = a[i + 15];
    if (t !== 9 && t !== 10 && t !== 15 && t !== 19 && t !== 20 && Math.max(Math.hypot(a[i + 3], a[i + 4], a[i + 5]), Math.hypot(a[i + 6], a[i + 7], a[i + 8]), Math.hypot(a[i + 9], a[i + 10], a[i + 11])) < 0.1199) V.level[k] = 2;
  }
  return V;
}
