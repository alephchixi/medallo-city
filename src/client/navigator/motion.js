// Lo que se mueve, en la tarjeta gráfica. Cada ruta se vuelve a muestrear por largo en W puntos y se guarda en
// una textura (posición y zona; normal); cada mecanismo, en cuatro texeles (lugar y escala; su marco). Lo que
// sigue una ruta (la materia, los vehículos, los arrieros, las cabinas) y lo que gira o brota en un mecanismo se
// sube una sola vez, con su ruta o su mecanismo, su fase y su paso: el shader lo pone en su sitio en cada cuadro.
import { frame, matrix, transform } from "./math.js";
export const W = 1024;
const PER_ROW = 256;
/** Una instancia cruda: los 18 números que lee el shader, en el orden de sus atributos. */
const raw = (a, b, c, color, t, id, g) => ({ raw: [...a, ...b, ...c, 0, 0, 0, ((color >> 16) & 255) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255, t, id, g] });
/* Una recua es el arriero y tres mulas (antes, dos). */
export const RECUA = 4;
export const FLOW_ORDER = ["water", "money", "gold", "rail", "fire", "energy", "blood", "smoke", "road", "signal", "metro", "mule", "oil", "snow"];
// 252 guarda el aislamiento y 253 el chasis. Los dos conductos nuevos comparten
// la casilla de su materia móvil, dentro del mismo intervalo que entiende el shader.
export const conduitId = index => (index < 12 ? 240 : 224) + index;
export const matterCount = (profile, length) => Math.min(profile.limit, Math.max(2, Math.ceil(length / profile.spacing)));
const tagOf = (k) => { const i = FLOW_ORDER.indexOf(k); return i < 0 ? 0 : 224 + i; };
/** El largo de una ruta y sus W puntos por largo, con la zona del tramo en que cae cada uno. */
export function resample(r) {
  const pts = r.points, lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), sum = lens.reduce((a, b) => a + b, 0);
  const pos = new Float32Array(W * 4), up = new Float32Array(W * 4);
  let seg = 0, acc = 0;
  for (let k = 0; k < W; k++) {
    const d = (k / (W - 1)) * sum;
    while (seg < lens.length - 1 && acc + lens[seg] < d) acc += lens[seg++];
    const u = lens[seg] ? Math.min(1, (d - acc) / lens[seg]) : 0, a = pts[seg], b = pts[seg + 1], ua = r.up?.[seg] ?? [0, 0, 1], ub = r.up?.[seg + 1] ?? ua;
    for (let j = 0; j < 3; j++) { pos[k * 4 + j] = a[j] + (b[j] - a[j]) * u; up[k * 4 + j] = ua[j] + (ub[j] - ua[j]) * u; }
    pos[k * 4 + 3] = r.zones?.[seg] ?? -1;
  }
  return { sum, pos, up };
}
/** El punto de una ruta en la fase u, con su marco, leído de la misma tabla que el shader (para lo que queda en la CPU). */
export function at(table, u, dir = 1) {
  const x = (((u % 1) + 1) % 1) * (W - 1), i = Math.min(W - 2, Math.floor(x)), f = x - i, P = table.pos, U = table.up;
  const p = [0, 1, 2].map((j) => P[i * 4 + j] + (P[i * 4 + 4 + j] - P[i * 4 + j]) * f);
  const t = [0, 1, 2].map((j) => (P[i * 4 + 4 + j] - P[i * 4 + j]) * dir), n = [0, 1, 2].map((j) => U[i * 4 + j] + (U[i * 4 + 4 + j] - U[i * 4 + j]) * f);
  return { p, m: frame(t, n), zone: P[i * 4 + 3] };
}
/** La textura del movimiento: dos filas por ruta y, debajo, los mecanismos de a 256 por fila. */
export function motionTexture(routes, tables, mounts) {
  const rows = routes.length * 2 + Math.ceil(mounts.length / PER_ROW), data = new Float32Array(W * Math.max(1, rows) * 4);
  tables.forEach((t, r) => { data.set(t.pos, r * 2 * W * 4); data.set(t.up, (r * 2 + 1) * W * 4); });
  const base = routes.length * 2;
  mounts.forEach((a, k) => {
    const o = ((base + Math.floor(k / PER_ROW)) * W + (k % PER_ROW) * 4) * 4;
    data.set([...a.p, a.scale], o);
    for (let q = 0; q < 3; q++) data.set([a.m[q * 3], a.m[q * 3 + 1], a.m[q * 3 + 2], 0], o + 4 + q * 4);
  });
  return { data, width: W, height: Math.max(1, rows), mountRow: base };
}
/* Las instancias que siguen una ruta. `level` 1 es la mitad que se deja de dibujar en el teléfono. */
export function followers(scene, tables) {
  const KITS = scene.kits ?? {}, out = [];
  const put = (level, item) => { item.level = level; out.push(item); };
  scene.routes.forEach((r, row) => {
    // el desvanecido en los extremos de una ruta abierta: la materia se encoge (1), los vehículos se ocultan (2)
    const len = tables[row].sum, tag = tagOf(r.kind), vehicleFade = r.closed ? 0 : 2, fade = r.closed ? 0 : 1;
    /** Un juego declarado (navigator-kits.mjs) que viaja por la ruta: cada parte, con su lugar en el marco de la ruta. */
    const kit = (name, level, phase, speed, off, paint, anim, seed, id = tag, fd = vehicleFade) => {
      for (const [dx, dy, dz, sx, sy, sz, c, t, mesh = 0] of KITS[name] ?? [])
        put(level, { mesh, ...raw([row, phase, speed], [off[0] + dx, off[1] + dy, off[2] + dz], [sx, sy, sz], c < 0 ? paint : c, t, id, -1), anim, seed, fade: fd });
    };
    if (r.kind === "mule" || r.kind === "metro") {
      // La arriería (un arriero adelante y sus mulas cargadas) y las cabinas del metrocable
      const mule = r.kind === "mule", n = Math.max(2, Math.ceil(len / (mule ? 3.4 : 2.6))), v = (mule ? 0.75 : 1.1) / len;
      for (let i = 0; i < n; i++) {
        const rev = mule && i % 2 === 1, sp = rev ? -v : v;
        if (!mule) { kit("cabina", i % 2, i / n, sp, [0, 0.24 - 0.9, 0], 0, 0, 0, tag, 0); continue; }
        for (let c = 0; c < RECUA; c++) kit(c ? "mula" : "arriero", i % 2, i / n - ((rev ? -1 : 1) * c * 0.75) / len, sp, [0, 0.22, 0], [0xb3322a, 0x2f5d8a, 0x8a6a2c][i % 3], 3, i + c, tag, 0);
      }
      return;
    }
    const vehicle = r.kind === "road" || r.kind === "rail";
    const profile = scene.matter?.[r.kind];
    const n = profile ? matterCount(profile, len) : vehicle ? Math.max(2, r.kind === "road" ? 2 * Math.floor(len / 5.2) : Math.floor(len / 6))
      : Math.min(70, Math.max(24, Math.ceil(len / 1.8)));
    const v = (vehicle ? (r.kind === "road" ? 2.3 : 1.8) : profile?.speed ?? 3.8) / len;
    for (let i = 0; i < n; i++) {
      const level = i % 2, reverse = r.kind === "road" && i % 2 === 0, sp = reverse ? -v : v, ph = i / n;
      if (r.kind === "rail") {
        // los coches de cada vía (r.kits): tres del metro, la locomotora con dos vagones o un tranvía
        const metro = r.id === "linea-metro", id = tagOf(metro ? "metro" : "rail");
        r.kits.forEach((name, c) => { kit(name, level, ph - (c * 1.3) / len, sp, [0, 0.24, 0], 0, 0, 0, id); if (metro && c === 0) kit("metroHead", level, ph, sp, [0, 0.24, 0], 0, 0, 0, id); });
      } else if (vehicle) {
        kit(r.mil?.[i] ?? r.kits[i % r.kits.length], level, ph, sp, [0.18, 0.24, 0], [0xa1e1c8, 0xf3bc54, 0xd37859, 0x7dbbcb, 0xe2dcad][i % 5], 0, 0);
        // motos y bicicletas en el hueco entre dos coches de su carril
        for (const [name, gap, every] of [["moto", 1, 2], ["bici", 1.5, 3]]) if (!(i % every)) kit(name, level, ph + ((reverse ? -1 : 1) * gap) / n, sp, [0.18, 0.24, 0], [0xd94929, 0x2f9a6c, 0xf3bc54, 0x7dbbcb][i % 4], 0, 0);
      } else {
        const m = (mesh, o, s, c, t, anim = 0) => put(level, { mesh, ...raw([row, ph, sp], o, s, c, t, tag, -1), anim, seed: i, fade });
        if (profile) {
          for (const [x,y,z,w,h,l,color,material,mesh,gesture] of profile.beds[i % profile.beds.length])
            m(mesh, [x,y,z], [w,h,l], color, material, gesture);
        }
        else if (r.kind === "energy") m(0, [0, 0.24, 0], [0.07, 0.07, 0.62], 0x6dff8a, 10);
        else m(0, [0, 0.24, 0], [0.12, 0.12, 0.35], r.color, 9);
      }
    }
  });
  return out.map((o) => { o.raw[9] = o.anim ?? 0; o.raw[10] = o.seed ?? 0; o.raw[11] = o.fade ?? 0; return o; });
}
/** Lo que gira o brota en un mecanismo (rueda, ventilador, carrete, reloj; humo, fuego, agua, viento), en la tarjeta
 * gráfica; lo demás (pistón, banda, polipasto, parlante) y los cubos fijos se quedan en la CPU. */
const SPIN = { wheel: [12, 0.65, 0.7], fan: [4, 3.2, 0.7], reel: [4, 0.65, 0.7], clock: [2, 0.15, 0.22] };
// Los datos, que saltan en arco de una antena a la siguiente (15)
const EMIT = { smoke: [11, 0.4], fire: [12, 0.8], water: [13, 0.4], wind: [14, 0.4], data: [15, 0.22] };
export function mounted(mechanisms) {
  const out = [], still = [], I = matrix(Math.PI / 2, 0, 0);
  mechanisms.forEach((a, k) => {
    const tag = a.core ? a.id : tagOf({ wheel: "water", fan: "smoke", wind: "smoke", clock: "energy", reel: "signal", speaker: "signal", piston: "energy", hoist: "energy", conveyor: "energy", data: "signal" }[a.kind] ?? a.kind);
    const off = (a.p[0] + a.p[1]) * 0.17, level = k % 2, sc = a.scale, put = (anim, q, rate, o, s, c, t, mesh) => out.push({ mesh, level: anim < 11 ? 0 : level, ...raw([k, off, rate], o, s, c, t, tag, a.g), spin: [anim, q] });
    if (SPIN[a.kind]) {
      const [n, speed, r] = SPIN[a.kind], wheel = a.kind === "wheel";
      // el cubo no gira a la vista: va fijo, con la escena
      const hub = [transform(I.slice(0, 3), a.m), transform(I.slice(3, 6), a.m), transform(I.slice(6, 9), a.m)].flat();
      still.push({ p: a.p, s: [0.3, 0.18, 0.3].map((v) => v * sc), c: 0xd5ac62, t: 5, id: tag, g: a.g, m: hub, mesh: 1 });
      for (let j = 0; j < n; j++) {
        const q = (j * Math.PI * 2) / n;
        put(10, q, speed, [r, 0, 0], [wheel ? 0.24 : 0.13, 0.17, wheel ? 0.3 : 0.8], a.kind === "fan" ? 0x9fe7c2 : 0xe4ac42, 5, 0);
        if (wheel && j % 3 === 0) put(10, q, speed, [0.36, 0, 0], [0.1, 0.13, 0.7], 0xb86b35, 5, 0);
      }
    } else if (EMIT[a.kind]) {
      const [anim, rate] = EMIT[a.kind];
      for (let j = 0; j < 9; j++) {
        if (a.kind === "data") { put(anim, j, rate, [0, 0, 0], [0.1 / sc, 0.1 / sc, 0.1 / sc], j % 3 ? 0x7fe9f0 : 0xd2ffec, 10, 0); continue; }
        const c = a.kind === "smoke" ? (j % 2 ? 0x73867e : 0xaab8a6) : a.kind === "fire" ? [0xffe08b, 0xff953b, 0xd94929][j % 3] : a.kind === "water" ? (j % 2 ? 0x78e7db : 0xd2ffec) : j % 3 ? 0xb9d9c2 : 0x7dba5a;
        put(anim, j, rate, [0, 0, 0], a.kind === "water" ? [0.08, 0.08, 0.24] : a.kind === "wind" ? [0.25, 0.045, 0.06] : [1, 1, 1], c, a.kind === "smoke" ? 4 : a.kind === "fire" ? 10 : a.kind === "water" ? 6 : 4, a.kind === "smoke" ? 3 : a.kind === "water" ? 0 : 2);
      }
    }
  });
  for (const o of out) { o.raw[9] = o.spin[0]; o.raw[10] = o.spin[1]; o.raw[11] = 0; }
  return { out, still };
}
/* Los mecanismos que siguen en la CPU, y los que la escena repite con una regla, ya puestos uno por uno. */
export const onCpu = (a) => !SPIN[a.kind] && !EMIT[a.kind];
/* Ordena una lista por nivel: primero lo que se dibuja siempre, después la mitad que el teléfono deja. */
export function byLevel(items) {
  const a = items.filter((o) => !o.level), b = items.filter((o) => o.level);
  return { items: a.concat(b), n0: a.length };
}
