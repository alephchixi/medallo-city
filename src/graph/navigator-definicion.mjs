// La definición de cerca de cada pieza. Sobre el juego de formas de su catálogo, y sin cambiarlo, cada pieza
// recibe lo que se ve al acercarse: los vanos de sus muros (según la época de su bahía), los pernos de sus
// tanques y tambores, lo menudo del borde de su losa, una luz por cada afirmación que la sostiene y, si es una
// decisión de arquitectura, las marcas de replanteo de un plano. Es presentación: nada de esto afirma un hecho.
// La cuenta de luces y las marcas salen de datos que la semilla ya tiene (las afirmaciones de la pieza y su
// estatuto). Todo va por reglas, en el archivo de detalle, es de su pieza (viaja y se decodifica con ella) y no
// se dibuja en el nivel con que arranca el teléfono.

/** Los vanos de un muro según la bahía (8: el núcleo). Aná no tiene: sus muros son de tierra y paja. */
export const VANOS = [
  null,
  { c: 0x4a3423, t: 0, w: 0.07, h: 0.1 }, // la Villa: postigo de madera
  { c: 0x9fd6e0, t: 3, w: 0.08, h: 0.11 }, // La Pequeña Detroit: vidrio de fábrica
  { c: 0x2f9a6c, t: 0, w: 0.07, h: 0.09, sill: 0xde4f9e }, // La Eterna: postigo verde con su matera
  { c: 0x20262a, t: 8, w: 0.07, h: 0.08, bar: 0x7c8a8a }, // Metrallo: ventana con reja
  { c: 0x15191a, t: 8, w: 0.08, h: 0.09 }, // Mierdallo: el hueco, sin marco
  { c: 0x7fe9f0, t: 3, w: 0.06, h: 0.08 }, // Medallo City: vidrio
  { c: 0xcfd6d8, t: 5, w: 0.014, mullion: true }, // Medellinnovation: montantes de muro cortina
  { c: 0xe4ac42, t: 5, w: 0.03, h: 0.05 }, // el núcleo: contactos de oro
];
/** Lo menudo del borde de la losa de una pieza, según su bahía: cada uno es [dx, dy, dz, ancho, fondo, alto, color,
 * material, malla], con z desde la losa. */
export const BORDE = [
  [[0, 0, 0.05, 0.02, 0.02, 0.1, 0x5c8a3a, 4, 0], [0, 0, 0.1, 0.04, 0.03, 0.05, 0xd9b23a, 4, 3]], // Aná: una mata de maíz
  [[0, 0, 0.035, 0.066, 0.066, 0.07, 0xb0603a, 17, 1]], // la Villa: una tinaja de barro (no mide lo que un punto de soldadura de su cuadrícula)
  [[0, 0, 0.045, 0.04, 0.04, 0.09, 0x34433f, 5, 1], [0, 0, 0.1, 0.05, 0.05, 0.02, 0xe4ac42, 5, 1]], // Detroit: un bolardo de hierro
  [[0, 0, 0.025, 0.06, 0.06, 0.05, 0xb0603a, 2, 1], [0, 0, 0.075, 0.07, 0.07, 0.06, 0xde4f9e, 4, 3]], // La Eterna: una matera con flores
  [[0, 0, 0.03, 0.07, 0.07, 0.06, 0x8f9590, 16, 0], [0, 0, 0.067, 0.08, 0.08, 0.014, 0x9aa3a3, 13, 0]], // Metrallo: un bloque con su tapa de zinc
  [[0, 0, 0.035, 0.06, 0.05, 0.07, 0x9dbd37, 4, 3], [0.03, 0.02, 0.055, 0.012, 0.012, 0.11, 0x7a3b22, 5, 0]], // Mierdallo: mala hierba y una varilla
  [[0, 0, 0.045, 0.03, 0.03, 0.09, 0x20262a, 8, 0], [0, 0, 0.1, 0.035, 0.035, 0.02, 0xde4f9e, 0, 0]], // Medallo City: un bolardo de color
  [[0, 0, 0.05, 0.015, 0.015, 0.1, 0x7c8a8a, 5, 0], [0, 0, 0.11, 0.04, 0.04, 0.04, 0x52c8d1, 7, 2]], // Medellinnovation: una estaca con su sensor
  [[0, 0, 0.015, 0.07, 0.04, 0.03, 0x16191a, 8, 0], [0.041, 0, 0.012, 0.012, 0.044, 0.024, 0xe4ac42, 5, 0], [-0.041, 0, 0.012, 0.012, 0.044, 0.024, 0xe4ac42, 5, 0]], // el núcleo: un componente soldado
];
const LUZ = 0xffe29a, PLANO = 0x52c8d1, MAX_LUCES = 16;
const WALL = new Set([0, 1, 2, 3, 13, 14, 16]), DRUM = new Set([0, 1, 2, 5, 8, 13, 16]);

/** Las partes de un catálogo, a su escala, con su caja en el marco de la pieza. */
function measure(entry, matrix) {
  const k = entry.scale ?? 1;
  return entry.parts.map(([mesh, x, y, z, w, d, h, c, t, rx = 0, ry = 0, rz = 0], n) => {
    const s = [w * k, d * k, h * k], p = [x * k, y * k, z * k], turned = Math.abs(rx) > 0.03 || Math.abs(ry) > 0.03 || Math.abs(rz) > 0.03, r = turned ? matrix(rx, ry, rz) : null;
    const half = r ? [0, 1, 2].map((a) => [0, 1, 2].reduce((sum, j) => sum + (Math.abs(r[j * 3 + a]) * s[j]) / 2, 0)) : s.map((v) => v / 2);
    return { n, mesh, p, s, c, t, turned, lo: p.map((v, a) => v - half[a]), hi: p.map((v, a) => v + half[a]) };
  });
}

/** Lo que una pieza recibe de cerca. `m`: su marca (dueño, bahía, marco); `node`: su registro en la semilla. Devuelve
 * las reglas (funciones que siembran, a llamar en el marco de la pieza) y lo suelto (moldes de una sola copia). */
export function planPiece(entry, { g, claims = 0, status = "", color = 0xe2d6a6 }, matrix) {
  const parts = measure(entry, matrix), rules = [], loose = [];
  // (`taken`: lo que la definición ya puso y lo siguiente no debe pisar, como el rótulo)
  const taken = [];
  const hit = (lo, hi, except) => [...parts, ...taken].some((q) => q !== except && q.lo[0] < hi[0] && q.hi[0] > lo[0] && q.lo[1] < hi[1] && q.hi[1] > lo[1] && q.lo[2] < hi[2] && q.hi[2] > lo[2]);
  const bb = { lo: [0, 1, 2].map((a) => Math.min(...parts.map((q) => q.lo[a]))), hi: [0, 1, 2].map((a) => Math.max(...parts.map((q) => q.hi[a]))) };
  /** n × m copias de un molde: una regla si rinde (seis volúmenes o más); si no, sueltas. */
  const grid = (nu, nv, u, v, mold) => {
    if (nu * nv * mold.length >= 6) rules.push((T) => T.sowGrid(nu, nv, u, v, () => mold.forEach((q) => T.shape(...q)), 2));
    else for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) loose.push(...mold.map(([p, ...rest]) => [[p[0] + u[0] * i + v[0] * j, p[1] + u[1] * i + v[1] * j, p[2] + u[2] * i + v[2] * j], ...rest]));
  };

  // 1. Los vanos: en los dos muros mayores, por delante; en el mayor, también por detrás
  const style = VANOS[g];
  if (style) {
    const walls = parts.filter((q) => (q.mesh === 0 || q.mesh === 8) && !q.turned && WALL.has(q.t) && q.s[0] >= 0.24 && q.s[2] >= 0.22 && q.s[1] >= 0.1).sort((a, b) => b.s[0] * b.s[2] - a.s[0] * a.s[2]).slice(0, 2);
    walls.forEach((q, rank) => {
      const [W, D, H] = q.s, [x, y, z] = q.p;
      for (const side of rank ? [-1] : [-1, 1]) {
        const face = y + (side * D) / 2, a = Math.min(face, face + side * 0.04), b = Math.max(face, face + side * 0.04);
        if (hit([x - W / 2 + 0.02, a + 0.002, z - H / 2 + 0.02], [x + W / 2 - 0.02, b - 0.002, z + H / 2 - 0.02], q)) continue;
        if (style.mullion) {
          const n = Math.max(2, Math.min(7, Math.round(W / 0.12) + 1));
          grid(n, 1, [(W - 0.03) / (n - 1), 0, 0], [0, 0, 0], [[[x - W / 2 + 0.015, face + side * 0.005, z], [style.w, 0.014, H - 0.03], style.c, style.t, 0]]);
          continue;
        }
        const nx = Math.max(1, Math.min(5, Math.round(W / 0.16))), nz = Math.max(1, Math.min(4, Math.round(H / 0.18))), pw = Math.min(style.w, (W / nx) * 0.6), ph = Math.min(style.h, (H / nz) * 0.62);
        const at = [x - W / 2 + W / (2 * nx), face + side * 0.004, z - H / 2 + H / (2 * nz)], mold = [[at, [pw, 0.012, ph], style.c, style.t, 0]];
        if (style.sill) mold.push([[at[0], face + side * 0.02, at[2] - ph / 2 - 0.012], [pw, 0.03, 0.025], style.sill, 4, 0]);
        if (style.bar) mold.push([[at[0], face + side * 0.011, at[2]], [pw + 0.012, 0.006, 0.012], style.bar, 5, 0]);
        grid(nx, nz, [W / nx, 0, 0], [0, 0, H / nz], mold);
      }
      // en el muro mayor, también por los costados, si tiene fondo
      if (!rank && D >= 0.26 && !style.mullion) for (const side of [-1, 1]) {
        const face = x + (side * W) / 2, a = Math.min(face, face + side * 0.04), b = Math.max(face, face + side * 0.04);
        if (hit([a + 0.002, y - D / 2 + 0.02, z - H / 2 + 0.02], [b - 0.002, y + D / 2 - 0.02, z + H / 2 - 0.02], q)) continue;
        const ny = Math.max(1, Math.min(4, Math.round(D / 0.16))), nz = Math.max(1, Math.min(4, Math.round(H / 0.18))), pw = Math.min(style.w, (D / ny) * 0.6), ph = Math.min(style.h, (H / nz) * 0.62);
        grid(ny, nz, [0, D / ny, 0], [0, 0, H / nz], [[[face + side * 0.004, y - D / 2 + D / (2 * ny), z - H / 2 + H / (2 * nz)], [0.012, pw, ph], style.c, style.t, 0]]);
      }
    });
  }

  // 2. Los pernos: un aro en el borde de arriba de los dos tambores mayores
  for (const q of parts.filter((q) => q.mesh === 1 && !q.turned && DRUM.has(q.t) && q.s[0] >= 0.18 && q.s[2] >= 0.08).sort((a, b) => b.s[0] - a.s[0]).slice(0, 2)) {
    const r = q.s[0] / 2, top = q.p[2] + q.s[2] / 2 - 0.03, n = r > 0.2 ? 12 : 8;
    rules.push((T) => T.sowRing(n, [q.p[0], q.p[1], top], [0, 0, 1], () => T.shape([q.p[0] + r + 0.004, q.p[1], top], [0.03, 0.03, 0.03], g === 8 ? 0xe4ac42 : 0x7c8a8a, 5, 0), 2));
  }

  // 3. El borde de la losa: lo menudo de la bahía en los costados y atrás, donde la losa está libre
  const base = parts.filter((q) => (q.mesh === 0 || q.mesh === 8) && !q.turned && q.s[2] <= 0.13 && q.s[0] >= 0.5 && q.s[1] >= 0.4).sort((a, b) => b.s[0] * b.s[1] - a.s[0] * a.s[1])[0];
  if (base) {
    const [bx, by] = base.p, [bw, bd] = base.s, top = base.hi[2], item = BORDE[g] ?? BORDE[8], step = 0.15;
    // el rótulo de la pieza: una placa de glifos (franjas de su mundo cuando se decodifica). Va en una esquina de
    // adelante; si están ocupadas, donde quepa del canto de adelante y, si no, del de atrás
    const spots = [];
    for (const py of [by - bd / 2 + 0.05, by + bd / 2 - 0.05]) {
      for (const sx of [-1, 1]) spots.push([bx + sx * (bw / 2 - 0.12), py]);
      for (let x = bx - bw / 2 + 0.22; x <= bx + bw / 2 - 0.22 + 1e-6; x += 0.1) spots.push([x, py]);
    }
    for (const [px, py] of spots) {
      const lo = [px - 0.09, py - 0.03, top + 0.004], hi = [px + 0.09, py + 0.03, top + 0.21];
      if (hit(lo, hi, base)) continue;
      loose.push([[px, py, top + 0.06], [0.016, 0.016, 0.12], 0x7c8a8a, 5, 0], [[px, py - 0.004, top + 0.155], [0.17, 0.02, 0.09], color, 11, 9]);
      taken.push({ lo, hi });
      break;
    }
    const edge = (from, dir, len) => {
      const n = Math.floor((len + 1e-6) / step) + 1, spots = [];
      for (let k = 0; k < n; k++) { const p = [from[0] + dir[0] * step * k, from[1] + dir[1] * step * k]; if (!hit([p[0] - 0.05, p[1] - 0.05, top + 0.004], [p[0] + 0.05, p[1] + 0.05, top + 0.13], base)) spots.push(k); }
      // (tramos seguidos, cada uno una regla si rinde)
      for (let i = 0; i < spots.length; ) {
        let j = i; while (j + 1 < spots.length && spots[j + 1] === spots[j] + 1) j++;
        const p0 = [from[0] + dir[0] * step * spots[i], from[1] + dir[1] * step * spots[i]];
        grid(j - i + 1, 1, [dir[0] * step, dir[1] * step, 0], [0, 0, 0], item.map(([dx, dy, dz, w, d, h, c, t, mesh]) => [[p0[0] + dx, p0[1] + dy, top + dz], [w, d, h], c, t, mesh]));
        i = j + 1;
      }
    };
    const inset = 0.07;
    edge([bx - bw / 2 + inset, by - bd / 2 + inset + step], [0, 1], bd - 2 * inset - step);
    edge([bx + bw / 2 - inset, by - bd / 2 + inset + step], [0, 1], bd - 2 * inset - step);
    edge([bx - bw / 2 + inset + step, by + bd / 2 - inset], [1, 0], bw - 2 * inset - 2 * step);
    // adelante, entero: lo que cae donde está el rótulo se salta solo
    edge([bx - bw / 2 + inset + step, by - bd / 2 + inset], [1, 0], bw - 2 * inset - 2 * step);
  }

  // 4. La evidencia se ve (idea 2 del plan): una luz por afirmación, en el canto de adelante de la losa
  const n = Math.min(MAX_LUCES, claims);
  if (n > 0) {
    const [fx, fw, fy, fz] = base ? [base.p[0], base.s[0], base.lo[1], base.p[2]] : [(bb.lo[0] + bb.hi[0]) / 2, bb.hi[0] - bb.lo[0], bb.lo[1], bb.lo[2] + 0.03];
    const pitch = Math.min(0.075, (fw - 0.1) / n), x0 = fx - (pitch * (n - 1)) / 2;
    grid(n, 1, [pitch, 0, 0], [0, 0, 0], [[[x0, fy - 0.006, fz], [Math.min(0.04, pitch * 0.6), 0.03, 0.035], LUZ, 10, 0]]);
  }

  // 5. El estatuto se ve (idea 1): una decisión de arquitectura lleva las marcas de replanteo de un plano en las cuatro
  // esquinas de su planta; lo que sigue abierto, un andamio. Una lectura no lleva nada: es sólida
  const [cx, cy] = [(bb.lo[0] + bb.hi[0]) / 2, (bb.lo[1] + bb.hi[1]) / 2], [hx, hy] = [(bb.hi[0] - bb.lo[0]) / 2 + 0.035, (bb.hi[1] - bb.lo[1]) / 2 + 0.035], z0 = (base ? base.hi[2] : bb.lo[2]) + 0.012;
  if (status === "project-decision") {
    const L = Math.max(0.13, Math.min(0.2, Math.min(hx, hy) * 0.5)), w = 0.016;
    const corner = (sx, sy) => [[[cx + sx * (hx - L / 2), cy + sy * hy, z0], [L, w, w], PLANO, 5, 0], [[cx + sx * hx, cy + sy * (hy - L / 2), z0], [w, L, w], PLANO, 5, 0]];
    rules.push((T) => T.sowRing(2, [cx, cy, z0], [0, 0, 1], () => [...corner(1, 1), ...corner(1, -1)].forEach((q) => T.shape(...q)), 2));
  } else if (status === "pending-verification" || status === "disputed") {
    const H = Math.max(0.3, bb.hi[2] - z0), x = cx + hx + 0.03;
    for (const s of [-1, 1]) loose.push([[x, cy + s * hy * 0.6, z0 + H / 2], [0.02, 0.02, H], 0x8a6a45, 0, 0]);
    for (const f of [0.45, 0.9]) loose.push([[x, cy, z0 + H * f], [0.1, hy * 1.3, 0.016], 0xb89a55, 0, 0]);
  }
  return { rules, loose };
}

/** La definición de todas las piezas con catálogo. `set(m)` pone el marco, el dueño y la bahía de una pieza. */
export function definicion(T, marks, { catalog, nodes, set, matrix, colors = [], supported = () => true }) {
  const loose = [], stats = { piezas: 0, reglas: 0, sueltos: 0, luces: 0, planos: 0 };
  for (const m of marks) {
    const node = nodes[m.owner - 1], g = m.group >= 0 && m.group < 8 ? m.group : 8, claims = (node?.claimIds ?? []).filter(supported).length;
    const plan = planPiece(catalog[m.id], { g, claims, status: node?.status, color: colors[g] }, matrix);
    set(m);
    for (const rule of plan.rules) rule(T);
    if (plan.loose.length) loose.push([m, plan.loose]);
    stats.piezas++; stats.reglas += plan.rules.length; stats.sueltos += plan.loose.length; stats.luces += Math.min(MAX_LUCES, claims); stats.planos += node?.status === "project-decision" ? 1 : 0;
  }
  // lo suelto de todas las piezas, en una sola regla: pesa menos que una por pieza
  if (loose.length) T.rep(1, [0, 0, 0], () => { for (const [m, list] of loose) { set(m); for (const q of list) T.shape(...q); } }, 0, [0, 0], 2);
  return stats;
}
