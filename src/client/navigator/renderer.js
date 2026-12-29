import { put, STRIDE } from "./unpack.js";
/* Todas caben en el cubo de lado 1. `hi` da la versión de más caras de lo redondo, que solo se dibuja de cerca.
 * Lo redondo lleva una normal por vértice: se ve liso, sin el borde de cada cara. */
export const MESHES = 10;
export function meshData(kind, hi) {
  const out = [], N = hi ? 24 : 12, TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
  // un triángulo: sus tres puntos, la normal de la cara (se traza en sentido antihorario visto desde afuera, para poder
  // descartar las caras traseras; sin área no se sube), sus coordenadas y, si la cara es curva, la normal de cada punto
  const tri = (a, b, c, n, uv = [[0, 0], [1, 0], [1, 1]], ns = [n, n, n]) => {
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]),
      g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (Math.hypot(...g) < 1e-9) return;
    const f = g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0, o = f ? [0, 2, 1] : [0, 1, 2], P = [a, b, c];
    for (const k of o) out.push(...P[k], ...ns[k], ...uv[k]);
  };
  // un cuadrilátero a, b, c, d: sus coordenadas van de (u0, 0) a (u1, 1)
  const quad = (a, b, c, d, n, ns = [n, n, n, n], u0 = 0, u1 = 1) => {
    tri(a, b, c, n, [[u0, 0], [u1, 0], [u1, 1]], [ns[0], ns[1], ns[2]]);
    tri(a, c, d, n, [[u0, 0], [u1, 1], [u0, 1]], [ns[0], ns[2], ns[3]]);
  };
  const ring = (i, r = 0.5, n = N) => [C((i * TAU) / n) * r, S((i * TAU) / n) * r];
  if (kind === 0 || kind === 9) {
    const c = [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]];
    // la placa es la cara de adelante de la caja, por sus dos lados
    if (kind === 9) for (const s of [-1, 1]) quad([-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5], [0, s, 0]);
    else for (const [i, n] of [[[0, 1, 2, 3], [0, 0, -1]], [[4, 7, 6, 5], [0, 0, 1]], [[0, 4, 5, 1], [0, -1, 0]], [[1, 5, 6, 2], [1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[3, 7, 4, 0], [-1, 0, 0]]]) quad(c[i[0]], c[i[1]], c[i[2]], c[i[3]], n);
  } else if (kind === 1 || kind === 6) {
    // cilindro y cono: el costado liso; las tapas, sin borde
    const top = kind === 1 ? 0.5 : 0, mid = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]];
    for (let i = 0; i < N; i++) {
      const a = ring(i), b = ring(i + 1), ta = ring(i, top), tb = ring(i + 1, top), na = [a[0] * 2, a[1] * 2, kind === 1 ? 0 : 0.5], nb = [b[0] * 2, b[1] * 2, na[2]];
      quad([...a, -0.5], [...b, -0.5], [...tb, 0.5], [...ta, 0.5], [(na[0] + nb[0]) / 2, (na[1] + nb[1]) / 2, na[2]], [na, nb, nb, na], i / N, (i + 1) / N);
      if (kind === 1) tri([0, 0, 0.5], [...a, 0.5], [...b, 0.5], [0, 0, 1], mid);
      tri([0, 0, -0.5], [...b, -0.5], [...a, -0.5], [0, 0, -1], mid);
    }
  } else if (kind === 2) {
    for (let i = 0; i < 6; i++) {
      const p = [...ring(i, 0.5, 6), 0], q = [...ring(i + 1, 0.5, 6), 0], m = ring(i + 0.5, 0.7, 6);
      tri(p, q, [0, 0, 0.5], [...m, 0.7]);
      tri(q, p, [0, 0, -0.5], [...m, -0.7]);
    }
  } else if (kind === 3) {
    const A = hi ? 16 : 8, B = hi ? 10 : 5, p = (i, j) => { const b = (j * Math.PI) / B; return [...ring(i, S(b) * 0.5, A), C(b) * 0.5]; }, n = (v) => v.map((x) => x * 2);
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
      const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
      quad(a, b, c, d, n(p(i + 0.5, j + 0.5)), [n(a), n(b), n(c), n(d)], i / A, (i + 1) / A);
    }
  } else if (kind === 4) {
    const a = [-0.5, -0.5, -0.5], b = [0.5, -0.5, -0.5], c = [0.5, 0.5, -0.5], d = [-0.5, 0.5, -0.5], e = [-0.5, 0, 0.5], f = [0.5, 0, 0.5];
    quad(a, b, c, d, [0, 0, -1]);
    quad(a, b, f, e, [0, -1, 0.5]);
    quad(d, c, f, e, [0, 1, 0.5]);
    tri(a, d, e, [-1, 0, 0]);
    tri(b, c, f, [1, 0, 0]);
  } else if (kind === 5) {
    // medio aro en el plano xz, con sus pies en z = −0,5
    const M = N / 2 + 2, P = (j, r, h, y) => [C((j * Math.PI) / M) * r, y, S((j * Math.PI) / M) * h - 0.5];
    for (let j = 0; j < M; j++) {
      const o = (k, y) => P(k, 0.5, 1, y), i = (k, y) => P(k, 0.34, 0.74, y), n = [C(((j + 0.5) * Math.PI) / M), 0, S(((j + 0.5) * Math.PI) / M)], u = [j / M, (j + 1) / M];
      quad(o(j, -0.5), o(j + 1, -0.5), o(j + 1, 0.5), o(j, 0.5), n, undefined, ...u);
      quad(i(j, -0.5), i(j + 1, -0.5), i(j + 1, 0.5), i(j, 0.5), n.map((v) => -v), undefined, ...u);
      for (const y of [-0.5, 0.5]) quad(o(j, y), o(j + 1, y), i(j + 1, y), i(j, y), [0, y, 0], undefined, ...u);
    }
    for (const s of [-1, 1]) quad([0.5 * s, -0.5, -0.5], [0.34 * s, -0.5, -0.5], [0.34 * s, 0.5, -0.5], [0.5 * s, 0.5, -0.5], [0, 0, -1]);
  } else if (kind === 7) {
    // el aro: un tubo fino (el 4 % de su diámetro en el plano; su alto es el del volumen)
    const A = hi ? 32 : 16, p = (i, j) => { const b = (j * TAU) / 6; return [...ring(i, 0.48 + 0.02 * C(b), A), 0.5 * S(b)]; }, n = (i, j) => [...ring(i, C((j * TAU) / 6), A), S((j * TAU) / 6)];
    for (let i = 0; i < A; i++) for (let j = 0; j < 6; j++)
      quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), n(i + 0.5, j + 0.5), [n(i, j), n(i + 1, j), n(i + 1, j + 1), n(i, j + 1)], i / A, (i + 1) / A);
  } else {
    // la caja de cantos biselados: seis caras, doce cantos y ocho esquinas
    const R = (t, k) => t.map((v, i) => v * (i === k ? 0.5 : 0.4)), E = [[-1, -1], [1, -1], [1, 1], [-1, 1]], T = (k, s, a, b) => { const t = [0, 0, 0]; t[k] = s; t[(k + 1) % 3] = a; t[(k + 2) % 3] = b; return t; };
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      quad(...E.map(([a, b]) => R(T(k, s, a, b), k)), T(k, s, 0, 0));
      // el canto entre esta cara y la del eje siguiente, a lo largo del tercero
      for (const l of [-1, 1]) quad(R(T(k, s, l, -1), k), R(T(k, s, l, 1), k), R(T(k, s, l, 1), (k + 1) % 3), R(T(k, s, l, -1), (k + 1) % 3), T(k, s, l, 0));
    }
    for (let c = 0; c < 8; c++) { const t = [c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1]; tri(R(t, 0), R(t, 1), R(t, 2), t); }
  }
  return new Float32Array(out);
}
/* La tabla de pieles, una textura de 32 × 20. Columna, el material; fila, la zona (0 a 7 las bahías, 8 la base, 9
 * lo de entre zonas) para lo que no es de una pieza, y 10 más la zona para las piezas y lo que fluye. Cada
 * casilla: la capa del atlas, su paso (128 es quieto) y cuánto pone la capa su propio color (0, multiplica el del
 * volumen; 255, lo sustituye). Así cada bahía se viste con lo suyo sin cambiar un solo volumen: el hierro del
 * suelo y de la estructura se pinta como caña en Aná, madera en la Villa, hierro pintado en La Eterna, concreto
 * en Metrallo, zinc oxidado en Mierdallo, acero en Medallo City y aluminio en Medellinnovation. */
const OWN = { 12: 255, 13: 255, 14: 255, 15: 255, 16: 128, 17: 255, 18: 255, 19: 255, 20: 255, 21: 190, 22: 190, 23: 200, 24: 90, 25: 150, 26: 200, 27: 70, 28: 160, 31: 150, 32: 115 },
  FLOW = { 6: 150, 9: 136, 15: 144, 18: 255, 19: 230 };
// [zona, material, capa, también en las piezas]
export const SKINS = [
  [0, 18, 6, 1], [0, 5, 22], [0, 1, 23, 1], [0, 0, 17], [1, 5, 21], [3, 5, 24], [4, 5, 25], [4, 0, 16], [5, 5, 26], [6, 5, 27], [7, 5, 28], [7, 0, 28],
  [2, 2, 29, 1], [4, 2, 30, 1], [4, 13, 20, 1], [3, 4, 31, 1], [5, 4, 32, 1], [2, 3, 33, 1], [8, 8, 0, 1],
];
export const LAYERS = 35;
export function skinTable() {
  const t = new Uint8Array(32 * 20 * 4), set = (row, m, layer) => t.set([layer, FLOW[layer] ?? 128, OWN[layer] ?? 0, 255], (row * 32 + m) * 4);
  for (let row = 0; row < 20; row++) for (let m = 0; m < 32; m++) set(row, m, m);
  for (let row = 0; row < 20; row++) {
    t.set([6, 134, 0, 255], (row * 32 + 21) * 4);    // sangre: pulso lento sobre la película húmeda
    t.set([34, 130, 105, 255], (row * 32 + 22) * 4); // petróleo: interferencia lenta, con fondo negro
  }
  for (const [z, m, layer, pieces] of SKINS) { set(z, m, layer); if (pieces) set(10 + z, m, layer); }
  return t;
}
/** Base ortonormal de la luz fija, calculada al compilar junto con la tabla de pieles. */
export function lightAxes() {
  const LF = [-0.5, -0.75, 1.2].map((v) => v / Math.hypot(0.5, 0.75, 1.2)), flat = Math.hypot(LF[0], LF[1]), LR = [-LF[1] / flat, LF[0] / flat, 0],
    LU = [LF[1] * LR[2] - LF[2] * LR[1], LF[2] * LR[0] - LF[0] * LR[2], LF[0] * LR[1] - LF[1] * LR[0]];
  return [LF, LR, LU];
}
export function createRenderer(canvas) {
  // La máquina se dibuja en un lienzo propio, con suavizado, y una pasada posterior la lleva al Visor: el del
  // navegador va sin suavizado ni profundidad
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, preserveDrawingBuffer: false });
  if (!gl) throw Error("WebGL 2 no disponible");
  // Cada objeto de este contexto tiene un único dueño, incluso si falla la inicialización.
  const live = new Map();
  function make(type, ...args) {
    const object = gl["create" + type](...args);
    if (!object) throw Error("No se pudo reservar " + type);
    live.set(object, type);
    return object;
  }
  function drop(object) {
    const type = live.get(object);
    if (type) { gl["delete" + type](object); live.delete(object); }
  }
  const dispose = () => { gl.useProgram(null); live.forEach((_, object) => drop(object)); };
  try { return initRenderer(canvas, gl, make, drop, dispose); }
  catch (error) { dispose(); throw error; }
}
function initRenderer(canvas, gl, make, drop, dispose) {
  // El código de los shaders llega en el HTML (SpineView.astro), fuera del presupuesto de JavaScript
  const glsl = (id) => document.getElementById("navigator-glsl-" + id)?.textContent ?? "";
  // Nombres abreviados de uniformes y atributos de `program`, sincronizados con `machine-shaders.ts`
  const UNI = {
    Right: "u0", Up: "u1", Forward: "u2", Target: "u3", Scale: "u4", Solar: "Z", Time: "T",
    Picking: "A", Selected: "B", Hovered: "C", Focus: "M", Follow: "ua", Mount: "ub",
    Lite: "P", Pass: "ud", Grow: "ue", Fx: "R", Kind: "X", Tint: "Y",
    LR: "ui", LU: "uj", LF: "uk", LT: "ul", LS: "um", Iso: "un", Rot: "uo", Piv: "up", Zones: "uq",
    State: "V", Shift: "W", Move: "ur", Skin: "us", Atlas: "a", SM: "b",
  };
  const ATTRS = ["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];
  function build(vertex, fragment, attrs) {
    const p = make("Program");
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = make("Shader", type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
      drop(s);
    }
    if (attrs) attrs.forEach((name, loc) => gl.bindAttribLocation(p, loc, name));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  // un triángulo que cubre el lienzo, para hornear el atlas y para la pasada posterior
  const FULL = "#version 300 es\nlayout(location=0) in vec2 position;void main(){gl_Position=vec4(position,0.,1.);}";
  const program = build(glsl("vertex"), glsl("fragment"), ATTRS), post = build(FULL, glsl("post")), blank = make("VertexArray");
  gl.bindVertexArray(blank);
  gl.bindBuffer(gl.ARRAY_BUFFER, make("Buffer"));
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (p, names, map) => Object.fromEntries(names.map((s) => [s, gl.getUniformLocation(p, map ? map[s] : "u" + s)]));
  const uni = U(program, ["Right", "Up", "Forward", "Target", "Scale", "Solar", "Time", "Picking", "Selected", "Hovered", "Focus", "Follow", "Mount", "Lite", "Pass", "Grow", "Fx", "Kind", "Tint", "LR", "LU", "LF", "LT", "LS", "Iso", "Rot", "Piv", "Zones"], UNI),
    pu = U(post, ["C", "D", "Px", "On"]);
  // las mallas se guardan una vez y cada capa las comparte
  const geo = Array.from({ length: MESHES }, (_, k) => [0, 1].map((hi) => {
    if (hi && ![1, 3, 5, 6, 7].includes(k)) return null;
    const data = meshData(k, hi), buf = make("Buffer");
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { buf, count: data.length / 8 };
  }));
  /** Una capa: por malla, sus instancias y con qué se dibujan (de cerca, lo redondo con más caras). */
  function layer() {
    return geo.map(([low, high]) => {
      const instance = make("Buffer");
      const vao = (g) => {
        const v = make("VertexArray");
        gl.bindVertexArray(v);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
        for (const [loc, n, offset] of [[0, 3, 0], [1, 3, 3], [2, 2, 6]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, offset * 4); }
        gl.bindBuffer(gl.ARRAY_BUFFER, instance);
        for (let loc = 3; loc <= 8; loc++) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 72, (loc - 3) * 12); gl.vertexAttribDivisor(loc, 1); }
        return v;
      };
      const v = vao(low);
      return { vao: v, count: low.count, near: high ? vao(high) : v, nearCount: (high ?? low).count, instance, n: 0 };
    });
  }
  gl.useProgram(program);
  const texture = (unit, name, target = gl.TEXTURE_2D, filter = gl.NEAREST) => {
    const t = make("Texture");
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, filter);
    if (name) gl.uniform1i(gl.getUniformLocation(program, name), unit);
    return t;
  };
  const stateTex = texture(0, UNI.State);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4096));
  /* Fila 0, por pieza (su id de selección): decodificación (R), pulso (G), foco y pertenencia al aislamiento. Fila
   * 1: por tramo (circulación × 9 + zona), decodificación y pulso. Fila 2: pertenencia de cada zona. */
  function setState(bytes) {
    if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, stateTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 4, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  }
  // El traslado de cada pieza (acople al mini-ensamblaje y despiece), en una textura de flotantes
  const shiftTex = texture(1, UNI.Shift);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(1024));
  // la luz: de dónde viene (la misma del shader) y qué abarca su mapa. `dirty` pide rehacerlo: cuando algo cambia de
  // sitio (un aislamiento, un despiece), no cuando gira la vista
  const [LF, LR, LU] = JSON.parse(canvas.dataset.lightAxes);
  const light = { target: [0, 0, 0], extent: 40, dirty: true };
  function setShift(values) {
    if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shiftTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RGBA, gl.FLOAT, values);
    gl.activeTexture(gl.TEXTURE0);
    light.dirty = true;
  }
  // El giro de cada zona aislada sobre su centro (diez matrices por columnas y diez centros; la décima no gira)
  function setSpin(rot, piv) {
    if (gl.isContextLost()) return;
    gl.useProgram(program);
    gl.uniformMatrix3fv(uni.Rot, false, rot);
    gl.uniform3fv(uni.Piv, piv);
    light.dirty = true;
  }
  /* Las ocho zonas como esferas (centro y radio), para saber en qué tramo corre cada volumen que fluye. */
  function setZones(zones) {
    if (gl.isContextLost()) return;
    gl.useProgram(program);
    gl.uniform4fv(uni.Zones, new Float32Array(zones.flat()));
  }
  // La textura del movimiento (rutas vueltas a muestrear y mecanismos), en la unidad 2
  const moveTex = texture(2, UNI.Move);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(4));
  function setMotion(t) {
    if (gl.isContextLost()) return;
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, moveTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, t.width, t.height, 0, gl.RGBA, gl.FLOAT, t.data);
    gl.uniform1i(uni.Mount, t.mountRow);
    gl.activeTexture(gl.TEXTURE0);
  }
  // El atlas de materiales, horneado aquí una vez: una capa por material, con sus niveles de reducción
  const atlas = texture(3, UNI.Atlas, gl.TEXTURE_2D_ARRAY, gl.LINEAR);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, 256, 256, LAYERS);
  {
    const bake = build(FULL, glsl("atlas")), fb = make("Framebuffer"), uL = gl.getUniformLocation(bake, "uL");
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, 256, 256);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(bake);
    gl.bindVertexArray(blank);
    for (let l = 0; l < LAYERS; l++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, atlas, 0, l); gl.uniform1f(uL, l); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    drop(fb);
    drop(bake);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.useProgram(program);
  }
  // (D4) el mapa de sombras: la profundidad de la escena fija vista desde la luz; LINEAR activa PCF bilineal 2×2
  // por hardware
  const SHADOW = 2048;
  function depthMap(size) {
    const tex = texture(4, UNI.SM, gl.TEXTURE_2D, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT,
      size === 1 ? new Uint32Array([0xffffffff]) : null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const neutral = depthMap(1);
  let shadowTex, shadowFbo;
  // (D3) la tabla de pieles
  texture(5, UNI.Skin);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 32, 20, 0, gl.RGBA, gl.UNSIGNED_BYTE,
    Uint8Array.from(atob(canvas.dataset.skins), byte => byte.charCodeAt(0)));
  gl.activeTexture(gl.TEXTURE0);
  const meshes = layer(), overlay = layer(), dynamic = layer(), detail = layer(), follow = layer(), mounts = layer(), glow = layer(), marks = [layer(), layer()],
    layers = meshes.concat(overlay);
  /* Hasta qué nivel se dibuja cada capa (el detalle y lo menudo de la escena: 0, 1 o 2; lo que se mueve: 0 o 1) y
   * si el shader va en su nivel ligero. `fx`, los efectos (1, la sombra; 2, también la oclusión y el contorno; 3,
   * también el resplandor), y `near`, que pide las mallas de más caras. Lo decide el gobernador de la calidad. */
  let lod = { detail: 2, motion: 1, lite: 0, fx: 0, near: false };
  // Se codifica en búferes que se reutilizan, sin crear arreglos por instancia ni por cuadro
  const scratch = new Map();
  const buffer = (key, n) => {
    let b = scratch.get(key);
    if (!b || b.length < n * STRIDE) scratch.set(key, (b = new Float32Array(Math.max(n * STRIDE, (b?.length ?? 0) * 2, STRIDE * 64))));
    return b;
  };
  function encodeInto(out, items, mesh) {
    let i = 0;
    for (const o of items) {
      if (o.mesh !== mesh) continue;
      // Lo que mueve la tarjeta gráfica llega con sus 18 números ya dispuestos
      if (o.raw) out.set(o.raw, i * STRIDE);
      else put(out, i * STRIDE, o);
      i++;
    }
    return i;
  }
  // Lo dinámico se sube sobre el mismo búfer mientras quepa; solo se reserva de nuevo cuando crece
  function upload(m, items, mesh, usage, key) {
    const out = buffer(key, items.length), n = encodeInto(out, items, mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.instance);
    // Con cero instancias no se sube nada: en WebGL2 un largo de 0 copia el arreglo entero y desborda el búfer
    if (usage === gl.DYNAMIC_DRAW && m.cap >= n * STRIDE) { if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, out, 0, n * STRIDE); }
    else { gl.bufferData(gl.ARRAY_BUFFER, usage === gl.DYNAMIC_DRAW ? out : out.subarray(0, n * STRIDE), usage); m.cap = usage === gl.DYNAMIC_DRAW ? out.length : 0; }
    m.n = n;
  }
  /* Una capa fija de objetos en dos niveles (lista ordenada: primero el nivel 0). `cut[L]`: cuántas se dibujan
   * hasta el nivel L. */
  function setLevels(layer, items, key) {
    layer.forEach((m, i) => { upload(m, items, i, gl.STATIC_DRAW, key); m.cut = [items.filter((o) => o.mesh === i && !o.level).length, m.n, m.n]; });
    scratch.delete(key);
  }
  // Una lista enlazada de filas por identidad. El cero termina la lista, y cada
  // enlace guarda fila + 1. No se duplica la geometría al llegar el detalle.
  const tables = [], marked = [0, 0];
  function setTable(slot, V) {
    if (gl.isContextLost()) return;
    const heads = new Uint32Array(256), next = new Uint32Array(V.n);
    for (let k = V.n - 1; k >= 0; k--) {
      const id = V.a[k * STRIDE + 16];
      next[k] = heads[id]; heads[id] = k + 1;
    }
    tables[slot] = { V, heads, next };
    fill(slot ? detail : meshes, [slot]);
    fill(glow, [0, 1], "glow");
    marked.forEach((id, k) => { if (id) fill(marks[k], [0, 1], id); });
    light.dirty = true;
  }
  // Orden estable por malla y nivel; la fila negativa identifica el detalle.
  // Al marcar, solo se recorren las filas de esa pieza.
  function fill(layer, slots, owner) {
    const rows = Array.from({ length: MESHES * 3 }, () => []);
    for (const slot of slots) {
      if (!tables[slot] || owner === 0) continue;
      const { V, heads, next } = tables[slot], byOwner = typeof owner === "number";
      for (let k = byOwner ? heads[owner] - 1 : 0; k >= 0 && k < V.n; k = byOwner ? next[k] - 1 : k + 1) {
        if (owner === "glow" && ![9, 10, 15, 19].includes(V.a[k * STRIDE + 15])) continue;
        rows[V.mesh[k] * 3 + (V.level?.[k] ?? 0)].push(slot ? ~k : k);
      }
    }
    layer.forEach((m, mesh) => {
      let count = 0;
      m.cut = [0, 1, 2].map(level => count += rows[mesh * 3 + level].length);
      const out = new Float32Array(count * STRIDE);
      let dst = 0;
      for (let level = 0; level < 3; level++) for (const row of rows[mesh * 3 + level]) {
        const src = tables[+(row < 0)].V.a, at = (row < 0 ? ~row : row) * STRIDE;
        for (let j = 0; j < STRIDE; j++) out[dst++] = src[at + j];
      }
      if (count) {
        gl.bindBuffer(gl.ARRAY_BUFFER, m.instance);
        gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
      }
      m.n = count;
    });
  }
  const setDetail = V => setTable(1, V);
  const setFollowers = (items) => setLevels(follow, items, "follow");
  const setMounts = (items) => setLevels(mounts, items, "mounts");
  const setItems = V => setTable(0, V);
  function setMarked(k, id) {
    if (marked[k] === id || !tables[0]) return;
    marked[k] = id;
    fill(marks[k], [0, 1], id);
  }
  /* Las líneas de conexión van en su propia capa; elegir una pieza ya no vuelve a subir la máquina entera. */
  function setOverlay(items) {
    if (gl.isContextLost()) return;
    overlay.forEach((m, i) => upload(m, items, i, gl.DYNAMIC_DRAW, "overlay"));
  }
  // Selección en un framebuffer propio, sin pasar por la imagen visible. Del tamaño de lo que se lee (un píxel bajo
  // el puntero; la ventana de la sonda de visibilidad), con la vista corrida hasta ahí: fuera de ese recorte no se
  // pinta nada
  const targets = new Map();
  function target(key, w, h) {
    if (w <= 0 || h <= 0 || gl.isContextLost()) return null;
    let t = targets.get(key);
    if (t && t.w === w && t.h === h) return t.fbo;
    if (t) { drop(t.fbo); drop(t.color); drop(t.depth); }
    t = { fbo: make("Framebuffer"), color: make("Renderbuffer"), depth: make("Renderbuffer"), w, h };
    gl.bindRenderbuffer(gl.RENDERBUFFER, t.color); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, t.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, t.color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.depth);
    targets.set(key, t);
    return t.fbo;
  }
  // El lienzo propio escala MSAA según el tier y omite `flat`/`far` y el pase `post` cuando `fx < 2`
  const maxSamples = gl.getParameter(gl.MAX_SAMPLES);
  let frame = null, cssWidth = 0;
  let solar = ({ solarpunk: 1, rockola: 0.6 }[document.documentElement.dataset.acabado] ?? 0);
  const pickBuf = new Uint8Array(4);
  let probeBuf = new Uint8Array(0);
  function scene(w, h, samples, needPost) {
    if (w <= 0 || h <= 0 || gl.isContextLost()) return null;
    if (frame?.w === w && frame.h === h && frame.samples === samples && frame.post === needPost) return frame;
    if (frame) {
      drop(frame.fbo); drop(frame.color); drop(frame.depth);
      if (frame.flat) { drop(frame.flat); drop(frame.image); drop(frame.far); }
    }
    const f = (frame = { w, h, samples, post: needPost, fbo: make("Framebuffer"), color: make("Renderbuffer"), depth: make("Renderbuffer") });
    gl.bindRenderbuffer(gl.RENDERBUFFER, f.color);
    if (samples > 0) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
    else gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, f.depth);
    if (samples > 0) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH24_STENCIL8, w, h);
    else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, f.color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, f.depth);
    if (needPost) {
      f.flat = make("Framebuffer");
      f.image = texture(6); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      f.far = texture(7); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH24_STENCIL8, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f.flat);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.image, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, f.far, 0);
      gl.activeTexture(gl.TEXTURE0);
    }
    return f;
  }
  // Al elegir con el puntero, la estructura no se elige (p = 1); en la sonda de visibilidad tapa (p = 2), como en
  // pantalla: la placa base y el chasis ocultan lo que está detrás
  function pickDraw(key, camera, time, p, x, y, w, h, tw, th) {
    const fbo = target(key, tw, th);
    if (!fbo) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    draw(camera, time, [], p, [-x, -y, w, h]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    return true;
  }
  // el tiempo que la tarjeta gráfica tarda en un cuadro, donde el navegador lo deja medir
  const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  let query = null, gpuMs = null;
  // lo que se dibuja de una capa: hasta su nivel; de cerca, con las mallas de más caras; `kind` dice a cada malla si es
  // redonda (para el resplandor)
  const run = (list, level, kind) => {
    list.forEach((m, i) => {
      const n = m.cut ? m.cut[level] : m.n;
      if (!n) return;
      if (kind) gl.uniform1f(uni.Kind, [1, 2, 3, 5, 6, 7].includes(i) ? 1 : 0);
      gl.bindVertexArray(lod.near ? m.near : m.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, lod.near ? m.nearCount : m.count, n);
    });
  };
  // la vista: tres ejes, un centro y una escala (la de quien mira o la de la luz)
  const view = (r, u, f, target, sx, sy) => {
    gl.uniform3fv(uni.Right, r); gl.uniform3fv(uni.Up, u); gl.uniform3fv(uni.Forward, f); gl.uniform3fv(uni.Target, target); gl.uniform2f(uni.Scale, sx, sy);
  };
  function draw(camera, time, actors = [], picking = false, port) {
    const w = canvas.width, h = canvas.height;
    if (w <= 0 || h <= 0 || gl.isContextLost()) return;
    const disjoint = query && gl.getParameter(timer.GPU_DISJOINT_EXT);
    if (query && (disjoint || gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE))) {
      const ns = disjoint ? null : gl.getQueryParameter(query, gl.QUERY_RESULT);
      gpuMs = Number.isFinite(ns) && ns >= 0 ? ns / 1e6 : null;
      drop(query); query = null;
    }
    const timed = timer && !picking && !query ? make("Query") : null;
    if (timed) gl.beginQuery(timer.TIME_ELAPSED_EXT, timed);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.DITHER);
    gl.enable(gl.CULL_FACE);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shiftTex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, moveTex);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, stateTex);
    gl.uniform1f(uni.Iso, camera.iso || 0);
    gl.uniform1f(uni.Solar, solar);
    gl.uniform1f(uni.Time, time);
    gl.uniform1f(uni.Selected, camera.selected);
    gl.uniform1f(uni.Hovered, camera.hovered || 0);
    gl.uniform1f(uni.Lite, lod.lite);
    gl.uniform1f(uni.Follow, 0);
    gl.uniform1f(uni.Grow, 0);
    const fx = picking ? 0 : lod.fx;
    gl.uniform1f(uni.Fx, fx);
    // (mientras un aislamiento avanza, lo que no es suyo se recoge: la sombra lo sigue)
    if (camera.iso !== light.iso) { light.iso = camera.iso; light.dirty = true; }
    // (D4) el mapa de sombras se rehace solo cuando algo cambió de sitio: la escena fija, vista desde la luz
    if (fx && light.dirty) {
      light.dirty = false;
      // (mientras se escribe el mapa, no puede estar puesto como textura)
      gl.activeTexture(gl.TEXTURE4);
      if (!shadowFbo) {
        shadowTex = depthMap(SHADOW);
        shadowFbo = make("Framebuffer");
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
        gl.drawBuffers([gl.NONE]);
      }
      gl.bindTexture(gl.TEXTURE_2D, neutral);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.cullFace(gl.FRONT);
      gl.uniform1f(uni.Pass, 3); gl.uniform1f(uni.Picking, 0); gl.uniform1f(uni.Focus, 0);
      view(LR, LU, LF, light.target, 1 / light.extent, 1 / light.extent);
      run(meshes, lod.detail);
      run(detail, lod.detail);
      gl.cullFace(gl.BACK);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.activeTexture(gl.TEXTURE0);
    }
    const s = camera.zoom / 21, a = camera.yaw, e = camera.elevation;
    view([Math.cos(a), Math.sin(a), 0], [-Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)], [Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)], camera.depth ? camera.target.map((v, k) => v - [Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)][k] * camera.depth) : camera.target, (s * h) / w, s);
    gl.uniform3fv(uni.LR, LR); gl.uniform3fv(uni.LU, LU); gl.uniform3fv(uni.LF, LF); gl.uniform3fv(uni.LT, light.target); gl.uniform2f(uni.LS, 1 / light.extent, 1 / light.extent);
    gl.uniform1f(uni.Focus, camera.focus ? 1 : 0);
    gl.uniform1f(uni.Picking, +picking);
    gl.uniform1f(uni.Pass, 0);
    const samples = lod.lite ? 0 : fx < 2 ? Math.min(2, maxSamples) : Math.min(4, maxSamples), needPost = fx > 1;
    const f = picking ? null : scene(w, h, samples, needPost);
    if (!picking && !f) return;
    if (f) gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
    gl.viewport(...(port ?? [0, 0, w, h]));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    run(layers, lod.detail);
    // el detalle se elige (es de su pieza); lo que se mueve no
    run(detail, lod.detail);
    if (!picking) {
      gl.uniform1f(uni.Follow, 1);
      run(follow, lod.motion);
      gl.uniform1f(uni.Follow, 2);
      run(mounts, lod.motion);
      gl.uniform1f(uni.Follow, 0);
      if (actors.length) dynamic.forEach((m, i) => {
        upload(m, actors, i, gl.DYNAMIC_DRAW, "actors" + i);
        if (!m.n) return;
        gl.bindVertexArray(m.vao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, m.count, m.n);
      });
      // (D6) el contorno de la pieza elegida y de la que está bajo el puntero: se marca en la plantilla lo que se ve de
      // la pieza y se pinta, por fuera de esa marca, la misma pieza un poco más grande (unos dos píxeles)
      gl.depthMask(false);
      gl.depthFunc(gl.LEQUAL);
      marks.forEach((m, k) => {
        if (!marked[k] || marked[k] !== (k ? camera.hovered : camera.selected) || (k && camera.hovered === camera.selected)) return;
        gl.enable(gl.STENCIL_TEST);
        gl.clear(gl.STENCIL_BUFFER_BIT);
        gl.colorMask(false, false, false, false);
        gl.stencilFunc(gl.ALWAYS, 1, 255);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.uniform1f(uni.Pass, 1);
        run(m, lod.detail);
        gl.colorMask(true, true, true, true);
        gl.stencilFunc(gl.NOTEQUAL, 1, 255);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        gl.uniform3fv(uni.Tint, k ? [0.6, 1, 0.9] : [1, 0.85, 0.42]);
        gl.uniform1f(uni.Grow, (2.4 * (w / (cssWidth || canvas.clientWidth || 1) || 1) * 2) / (s * h));
        run(m, lod.detail);
        gl.uniform1f(uni.Grow, 0);
        gl.disable(gl.STENCIL_TEST);
      });
      // el resplandor: lo que da luz se dibuja otra vez, más grande, y se suma
      if (fx > 2) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1f(uni.Pass, 2);
        gl.uniform1f(uni.Grow, 0.2);
        run(glow, lod.detail, 1);
        gl.uniform1f(uni.Follow, 1);
        run(follow, lod.motion, 1);
        gl.uniform1f(uni.Follow, 2);
        run(mounts, lod.motion, 1);
        gl.uniform1f(uni.Follow, 0);
        gl.uniform1f(uni.Grow, 0);
        gl.disable(gl.BLEND);
      }
      gl.uniform1f(uni.Pass, 0);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      // Cuando fx < 2 se omite `f.far` y la pasada fullscreen `post`, resolviendo directo al lienzo del navegador
      if (needPost) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f.fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f.flat);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(post);
        gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, f.image);
        gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, f.far);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(pu.C, 6); gl.uniform1i(pu.D, 7);
        // el alcance de la oclusión: un tercio de unidad del mundo, entre 2 y 9 píxeles
        gl.uniform3f(pu.Px, 1 / w, 1 / h, Math.max(2, Math.min(9, 0.33 * s * h * 0.5)));
        gl.uniform1f(pu.On, 1);
        gl.bindVertexArray(blank);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f.fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
    }
    gl.bindVertexArray(null);
    if (timed) { gl.endQuery(timer.TIME_ELAPSED_EXT); query = timed; }
  }
  function pick(x, y, camera, time) {
    if (!canvas.width || !canvas.height || gl.isContextLost()) return 0;
    if (!pickDraw("pick", camera, time, 1, x, canvas.height - y - 1, canvas.width, canvas.height, 1, 1)) return 0;
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pickBuf);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return pickBuf[0] + pickBuf[1] * 256;
  }
  // Mirar en toda la vista (un mundo entero) se dibuja a un cuarto de resolución: lee 1/16 de los píxeles
  function visibility(camera, time, id, full = false) {
    if (!canvas.width || !canvas.height || gl.isContextLost()) return null;
    const q = full ? 4 : 1,
      w = Math.ceil(canvas.width / q),
      h = Math.ceil(canvas.height / q),
      cw = full ? w : Math.min(w, 256),
      ch = full ? h : Math.min(h, 256),
      x = Math.floor((w - cw) / 2),
      y = Math.floor((h - ch) / 2),
      need = cw * ch * 4;
    if (probeBuf.length < need) probeBuf = new Uint8Array(need);
    const pixels = probeBuf.subarray(0, need);
    if (!pickDraw("probe", camera, time, 2, x, y, w, h, cw, ch)) return null;
    gl.readPixels(0, 0, cw, ch, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // `id` es una pieza o, para mirar una bahía entera, el conjunto de las suyas
    let hit = null, n = 0;
    const has = id.has ? (v) => id.has(v) : (v) => v === id;
    for (let i = 0; i < pixels.length; i += 4)
      if (has(pixels[i] + pixels[i + 1] * 256)) {
        n++;
        hit ??= { x: (x + ((i / 4) % cw)) * q, y: (h - 1 - (y + Math.floor(i / 4 / cw))) * q };
      }
    return hit && { ...hit, n };
  }
  return {
    visibility,
    get probeLevel() { return lod.detail * 2 + Number(lod.near); },
    setState,
    setZones,
    setShift,
    setSpin,
    setItems,
    setOverlay,
    setDetail,
    setFollowers,
    setMounts,
    setMotion,
    setMarked,
    setSize: (w) => { cssWidth = w; },
    setSolar: (v) => { solar = v; },
    /* Qué abarca el mapa de sombras (su centro y su medio lado, en unidades del mundo). */
    setLight: (target, extent) => { if (extent !== light.extent || target.some((v, k) => v !== light.target[k])) Object.assign(light, { target: [...target], extent, dirty: true }); },
    setLod: (l) => { if (l.detail !== lod.detail || l.near !== lod.near) light.dirty = true; lod = l; },
    /** lo que tardó la tarjeta gráfica en el último cuadro medido, en milisegundos (null si el navegador no lo deja medir) */
    gpu: () => gpuMs,
    draw,
    pick,
    dispose,
    gl,
    stats: () => {
      const sum = (layer, level) => layer.reduce((t, m) => t + (m.cut ? m.cut[level] : m.n), 0);
      return {
        instances: tables[0]?.V.n ?? 0,
        drawCalls: meshes.filter((m) => m.n).length,
        // Lo que dibuja cada capa en este momento, con los niveles aplicados; `lod.detail` y `lod.motion` dicen si la
        // capa está recortada a su primer nivel
        scene: sum(meshes, lod.detail),
        detail: sum(detail, lod.detail),
        followers: sum(follow, lod.motion),
        mounted: sum(mounts, lod.motion),
        // Lo que da luz (y se dibuja otra vez con el resplandor) y lo marcado para el contorno
        glow: sum(glow, lod.detail),
        marked: marks.map((m) => sum(m, 2)),
        lod: { detail: lod.detail < 1, motion: lod.motion < 1, level: lod.detail, lite: lod.lite, fx: lod.fx, near: lod.near },
        gpu: gpuMs,
      };
    },
  };
}
