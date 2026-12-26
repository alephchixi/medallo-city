import { sample, frame, transform, matrix } from "./math.js";
import { pose } from "./air.js";
import { at, onCpu, RECUA, FLOW_ORDER, matterCount, resample } from "./motion.js";
// La materia que corre lleva el texel de su elemento del código (224 + índice); el shader la oculta mientras su
// versión no esté decodificada. Los conductos fijos usan 240 + índice y quedan en tinta.
export { FLOW_ORDER } from "./motion.js";
export function createFleet(scene, tables = scene.routes.map(resample)) {
  // Cada actor lleva la zona a la que pertenece (la de su tramo de ruta, o la de su plan de vuelo)
  let tag = 0, zone = -1;
  const tagOf = (k) => { const i = FLOW_ORDER.indexOf(k); return i < 0 ? 0 : 224 + i; };
  const metrics = new Map(scene.routes.map((route, i) => [route, tables[i]]));

  const I = frame([1, 0, 0]), mesh = (p, s, c, t = 0, m = I, k = 0) => ({ p, s, c, t, m, id: tag, mesh: k, g: zone });
  let out = [];
  // En pantallas táctiles, la mitad de la flota
  const thin = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  // Los vehículos son juegos declarados en la escena (navigator-kits.mjs); una sola función los coloca
  const KITS = scene.kits ?? {};
  function kit(name, p, m, paint = 0, time = 0) {
    for (const [dx, dy, dz, sx, sy, sz, c, t, meshKind = 0, spin = 0] of KITS[name] ?? []) {
      let r = m;
      if (spin) {
        // gira sobre un eje del marco: 1 el de avance (hélice), 2 el vertical (rotor), 3 el lateral (rotor de cola)
        const a = time * (spin === 1 ? 30 : 22), co = Math.cos(a), si = Math.sin(a), [i, j] = spin === 1 ? [0, 3] : spin === 2 ? [0, 6] : [3, 6];
        r = [...m];
        for (let k = 0; k < 3; k++) { r[i + k] = m[i + k] * co + m[j + k] * si; r[j + k] = m[j + k] * co - m[i + k] * si; }
      }
      out.push(mesh([0, 1, 2].map((k) => p[k] + m[k] * dx + m[3 + k] * dy + m[6 + k] * dz), [sx, sy, sz], c < 0 ? paint : c, t, r, meshKind));
    }
  }
  // Un punto de la ruta con su marco (para los coches que siguen a la locomotora)
  function place(r, phase, reverse) {
    const ph = ((phase % 1) + 1) % 1, s = sample(r.points, ph), ahead = sample(r.points, ph + (reverse ? -0.002 : 0.002)), d = ahead.p.map((v, k) => v - s.p[k]);
    const ua = r.up?.[s.segment] ?? [0, 0, 1], ub = r.up?.[s.segment + 1] ?? ua;
    const m = frame(Math.hypot(...d) > 0.001 ? d : s.v, ua.map((v, k) => v * (1 - s.u) + ub[k] * s.u)), up = m.slice(3, 6);
    zone = r.zones?.[s.segment] ?? -1;
    return { p: s.p.map((v, k) => v + up[k] * 0.24), m, up };
  }
  const wobble = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * 0.5 + 0.5;
  // Cada materia con su identidad
  function matter(r, i, p, m, up, side, fade, time, phase) {
    const profile = scene.matter?.[r.kind];
    if (profile) {
      for (const [x,y,z,w,h,l,color,material,kind,gesture] of profile.beds[i % profile.beds.length]) {
        const flame = .5 + .5 * Math.sin(time * 9 + i * 1.7);
        const lift = gesture === 2 ? .06 + flame * .12 : gesture === 3 ? Math.abs(Math.sin(time * 6 + i)) * .04 : 0;
        const center = p.map((v,k) => v + x*side[k] + (y+lift-.24)*up[k] + z*m[6+k]);
        let axes = m;
        if (gesture === 1) {
          const spin = matrix(0, 0, time * (1 + (i * .7) % 1) + i);
          axes = [0,3,6].flatMap(axis => transform(spin.slice(axis,axis+3), m));
        }
        const scale = gesture === 4 ? 1 + .18 * Math.max(0, Math.sin(time*2-phase*48))**4 : gesture === 2 ? .7 + flame*.5 : 1;
        out.push(mesh(center, [w,h,l].map(d => d*fade*scale), color, material, axes, kind));
      }
    } else if (r.kind === "energy") {
      // luz y energía en verde neón; cada tanto, un arco eléctrico que salta
      out.push(mesh(p, [0.07, 0.07, 0.62].map((v) => v * fade), 0x6dff8a, 10, m));
      if (i % 5 === 0) {
        const flick = Math.floor(time * 14 + i);
        let q = p;
        for (let k = 0; k < 3; k++) {
          const n = q.map((v, j) => v + (Math.sin(flick * 3.1 + k * 7 + j * 1.7) * 0.32) + m[6 + j] * 0.18);
          const d = n.map((v, j) => v - q[j]), l = Math.hypot(...d) || 1;
          out.push(mesh(q.map((v, j) => v + d[j] / 2), [0.035, 0.035, l], 0xe6fff0, 10, frame(d, up)));
          q = n;
        }
      }
    } else out.push(mesh(p, [0.12, 0.12, 0.35].map((v) => v * fade), r.color, 9, m));
  }
  // El agua también en el aire: nubes que derivan sobre los cauces y lluvia que cae de ellas
  function air(r, time, out) {
    for (let c = 0; c < 3; c++) {
      const s = sample(r.points, (((c / 3 + time * 0.006) % 1) + 1) % 1);
      zone = r.zones?.[s.segment] ?? -1;
      const base = [s.p[0] + Math.sin(time * 0.2 + c) * 0.8, s.p[1] + Math.cos(time * 0.17 + c) * 0.8, s.p[2] + 3.2];
      for (let k = 0; k < 4; k++) {
        const sz = 0.7 + 0.35 * wobble(c, k);
        out.push(mesh(base.map((v, j) => v + [Math.cos(k * 1.7), Math.sin(k * 1.7), 0.15 * k][j] * 0.55), [sz, sz * 0.8, sz * 0.6], 0xe3f3ff, 7, I, 3));
      }
      // Llueve más: diez gotas por nube
      for (let k = 0; k < 10; k++) {
        const f = (((time * 0.9 + k / 10 + c * 0.37) % 1) + 1) % 1;
        out.push(mesh([base[0] + Math.cos(k * 2.3) * 0.6, base[1] + Math.sin(k * 2.3) * 0.6, base[2] - 0.4 - f * 2.6], [0.035, 0.035, 0.22], 0x9fe9ff, 6));
      }
    }
  }
  // Aviones, avionetas y helicópteros recorren sus planes de vuelo, declarados en la escena: no se cruzan en el
  // aire, en la pista ni en los helipuertos (tests/domain/a1-transito.test.ts)
  function play(time) {
    for (const plan of scene.air?.plans ?? []) {
      if (thin && plan[5]) continue;
      const s = pose(plan, time);
      if (!s) continue;
      zone = plan[4];
      // La pieza que lo abre y lo elige (0: el avance general)
      tag = plan[7];
      kit(plan[0], s.p, frame(s.d, [0, 0, 1]), plan[1], time);
    }
  }
  // La arriería (un arriero adelante y sus mulas cargadas) y las cabinas del metrocable
  function walkers(r, time) {
    const len = metrics.get(r).sum, mule = r.kind === "mule", n = Math.max(2, Math.ceil(len / (mule ? 3.4 : 2.6)));
    for (let i = 0; i < n; i++) {
      if (thin && i % 2) continue;
      const rev = mule && i % 2 === 1, base = (time * (mule ? 0.75 : 1.1) * (rev ? -1 : 1)) / len + i / n;
      if (!mule) { const q = place(r, base, false); kit("cabina", q.p.map((v, k) => v - q.up[k] * 0.9), q.m); continue; }
      for (let c = 0; c < RECUA; c++) {
        const q = place(r, base - ((rev ? -1 : 1) * c * 0.75) / len, rev), bob = Math.abs(Math.sin(time * 6 + i + c)) * 0.04;
        kit(c ? "mula" : "arriero", q.p.map((v, k) => v + q.up[k] * (bob - 0.02)), q.m, [0xb3322a, 0x2f5d8a, 0x8a6a2c][i % 3]);
      }
    }
  }
  function actors(time, active = "all") {
    out = [];
    for (const r of scene.routes.filter(
      (r) => active === "all" || r.kind === active,
    )) {
      tag = tagOf(r.kind);
      if (r.kind === "mule" || r.kind === "metro") { walkers(r, time); continue; }
      const vehicle = r.kind === "road" || r.kind === "rail",
        profile = scene.matter?.[r.kind], n = profile ? matterCount(profile, metrics.get(r).sum) : vehicle
          ? Math.max(
              2,
              // En la carretera, un número par: los dos sentidos se alternan sin dos seguidos en un carril
              r.kind === "road" ? 2 * Math.floor(metrics.get(r).sum / 5.2) : Math.floor(metrics.get(r).sum / 6),
            )
          : Math.min(70,Math.max(24,Math.ceil(metrics.get(r).sum/1.8)));
      for (let i = 0; i < n; i++) {
        if (thin && i % 2) continue;
        // En una vía, un solo sentido; en la carretera, dos carriles
        const reverse = r.kind === "road" && i % 2 === 0,
          phase =
            (((((time * (vehicle ? (r.kind==='road'?2.3:1.8) : profile?.speed ?? 3.8)) / metrics.get(r).sum) *
              (reverse ? -1 : 1) +
              i / n) %
              1) +
              1) %
            1,
          fade = r.closed ? 1 : Math.min(1, phase * 30, (1 - phase) * 30);
        if (fade < 0.02) continue;
        if (!vehicle) {
          const pose = at(metrics.get(r), phase), up = pose.m.slice(3,6);
          zone = pose.zone;
          matter(r, i, pose.p.map((v,k) => v + up[k]*.24), pose.m, up, pose.m.slice(0,3), fade, time, phase);
          continue;
        }
        const s = sample(r.points, phase),
          ahead = sample(r.points, phase + (reverse ? -0.002 : 0.002)),
          d = ahead.p.map((v, k) => v - s.p[k]);
        const ua = r.up?.[s.segment] ?? [0, 0, 1],
          ub = r.up?.[s.segment + 1] ?? ua;
        zone = r.zones?.[s.segment] ?? -1;
        let up = ua.map((v, k) => v * (1 - s.u) + ub[k] * s.u),
          m = frame(Math.hypot(...d) > 0.001 ? d : s.v, up);
        up = m.slice(3, 6);
        const side = m.slice(0, 3),
          p = s.p.map(
            (v, k) => v + up[k] * 0.24 + side[k] * 0.18,
          );
        if (r.kind === "rail") {

          const metro = r.id === "linea-metro", cars = r.kits.length, len = metrics.get(r).sum;
          tag = tagOf(metro ? "metro" : "rail");
          for (let c = 0; c < cars; c++) {
            const q = place(r, phase - (reverse ? -1 : 1) * (c * 1.3) / len, reverse);
            if (!q) continue;
            kit(r.kits[c], q.p, q.m);
            if (metro && c === 0) kit("metroHead", q.p, q.m);
          }
        } else {
          // Los vehículos militares circulan entre los demás, como parte de la carretera
          kit(r.mil?.[i] ?? r.kits[i % r.kits.length], p, m, [0xa1e1c8, 0xf3bc54, 0xd37859, 0x7dbbcb, 0xe2dcad][i % 5]);
          // Motos y bicicletas van en el hueco entre dos coches de su carril, a su paso: nunca los atraviesan
          for (const [name, gap, every] of [["moto", 1, 2], ["bici", 1.5, 3]]) {
            if (i % every) continue;
            const q = place(r, phase + ((reverse ? -1 : 1) * gap) / n, reverse), sd = q.m.slice(0, 3);
            kit(name, q.p.map((v, k) => v + sd[k] * 0.18), q.m, [0xd94929, 0x2f9a6c, 0xf3bc54, 0x7dbbcb][i % 4]);
          }
        }
      }
      if (r.kind === "water") air(r, time, out);
    }
    if (active === "all") play(time);
    for (const a of scene.mechanisms ?? []) mechanism(a, time, active);
    return out;
  }
  // Each emitter and moving part is attached to its actual local mounting point.
  function mechanism(a, time, active = "all") {
      const kind=a.kind, category={wheel:'water',fan:'smoke',wind:'smoke',clock:'energy',reel:'signal',speaker:'signal',piston:'energy',hoist:'energy',conveyor:'energy',data:'signal'}[kind]??kind;
      if(active!=='all'&&active!==category)return;
      // En el núcleo, lo que se mueve es de su pieza
      tag = a.core ? a.id : tagOf(category);
      zone = a.g;
      const phase=time+(a.p[0]+a.p[1])*.17;
      const part=(p,s,c,t=5,meshKind=0,rot=[0,0,0])=>{
        const r=matrix(...rot),m=[...transform(r.slice(0,3),a.m),...transform(r.slice(3,6),a.m),...transform(r.slice(6,9),a.m)];
        out.push(mesh(transform(p.map(v=>v*a.scale),a.m).map((v,k)=>v+a.p[k]),s.map(v=>v*a.scale),c,t,m,meshKind));
      };
      if(['wheel','fan','reel','clock'].includes(kind)) {
        const n=kind==='wheel'?12:kind==='clock'?2:4,speed=kind==='fan'?3.2:kind==='clock'?.15:.65;
        part([0,0,0],[.3,.18,.3],0xd5ac62,5,1,[Math.PI/2,0,0]);
        for(let j=0;j<n;j++) {
          const angle=phase*speed+j*Math.PI*2/n,r=kind==='clock'?.22:.7;
          part([Math.cos(angle)*r,0,Math.sin(angle)*r],[kind==='wheel'?.24:.13,.17,kind==='wheel'?.3:.8],kind==='fan'?0x9fe7c2:0xe4ac42,5,0,[0,Math.PI/2-angle,0]);
          if(kind==='wheel'&&j%3===0)part([Math.cos(angle)*.36,0,Math.sin(angle)*.36],[.1,.13,.7],0xb86b35,5,0,[0,Math.PI/2-angle,0]);
        }
      } else if(kind==='data') {
        // Los datos saltan en arco hasta la antena siguiente
        for(let j=0;j<9;j++){const u=((phase*.22+j/9)%1+1)%1;part([0,Math.sin(u*Math.PI)*.2,u],[.1/a.scale,.1/a.scale,.1/a.scale],j%3?0x7fe9f0:0xd2ffec,10);}
      } else if(kind==='smoke'||kind==='fire'||kind==='water'||kind==='wind') {
        for(let j=0;j<9;j++) {
          const u=((phase*(kind==='fire'?.8:.4)+j/9)%1+1)%1,
            a0=j*2.4+phase*.2;
          if(kind==='smoke')part([Math.cos(a0)*u*.5,Math.sin(a0)*u*.5,u*3],[.35+u*.7,.28+u*.56,.23+u*.46],j%2?0x73867e:0xaab8a6,4,3);
          if(kind==='fire')part([Math.sin(a0)*.3,Math.cos(a0)*.23,u*1.5],[.24*(1-u)+.04,.2*(1-u)+.04,.5*(1-u)+.08],[0xffe08b,0xff953b,0xd94929][j%3],10,2);
          if(kind==='water')part([Math.sin(a0)*.3,Math.cos(a0)*.35,-u*1.8],[.08,.08,.24],j%2?0x78e7db:0xd2ffec,6);
          if(kind==='wind')part([(u-.5)*3,Math.sin(a0)*.65,Math.cos(a0)*.5],[.25,.045,.06],j%3?0xb9d9c2:0x7dba5a,4,2);
        }
      } else if(kind==='piston') {
        part([0,0,Math.sin(phase*2.5)*.45],[.46,.46,.8],0xc4ccaa,5);
        part([0,0,.6+Math.sin(phase*2.5)*.45],[.7,.7,.15],0xe4ac42,5);
      } else if(kind==='conveyor') {
        for(let j=0;j<7;j++)part([((phase*.8+j)%7+7)%7,0,0],[.52,.58,.3],j%2?0xa47248:0xf0a052,8);
      } else if(kind==='hoist') {
        const z=-1.2-Math.sin(phase*.7)*.8;
        part([0,0,z/2],[.05,.05,-z],0x8c9b84,5);
        part([0,0,z],[.45,.45,.3],0xe4ac42,5);
      } else if(kind==='speaker')part([0,-Math.sin(phase*4)*.08,0],[.65,.1,.65],0x975de6,5,1,[Math.PI/2,0,0]);
  }
  /* Lo que sigue en la CPU. La materia, los vehículos, los arrieros, las cabinas, las ruedas, los ventiladores y lo
   * que brota los mueve la tarjeta gráfica (motion.js); aquí quedan los aviones y helicópteros, las nubes y la
   * lluvia, los arcos de la energía (sobre la misma tabla de la ruta que lee el shader) y el pistón, la banda, el
   * polipasto y el parlante. */
  function cpu(time, tables) {
    out = [];
    scene.routes.forEach((r, row) => {
      if (r.kind === "water") { tag = tagOf("water"); air(r, time, out); }
      if (r.kind !== "energy") return;
      tag = tagOf("energy");
      const len = tables[row].sum, n = Math.min(70, Math.max(24, Math.ceil(len / 1.8)));
      for (let i = 0; i < n; i += 5) {
        if (thin && i % 2) continue;
        const phase = (((time * 3.8) / len + i / n) % 1 + 1) % 1, fade = r.closed ? 1 : Math.min(1, phase * 30, (1 - phase) * 30);
        if (fade < 0.02) continue;
        const s = at(tables[row], phase), m = s.m, up = m.slice(3, 6), flick = Math.floor(time * 14 + i);
        zone = s.zone;
        let q = s.p.map((v, k) => v + up[k] * 0.24);
        for (let k = 0; k < 3; k++) {
          const nx = q.map((v, j) => v + (Math.sin(flick * 3.1 + k * 7 + j * 1.7) * 0.32) + m[6 + j] * 0.18);
          const d = nx.map((v, j) => v - q[j]), l = Math.hypot(...d) || 1;
          out.push(mesh(q.map((v, j) => v + d[j] / 2), [0.035, 0.035, l], 0xe6fff0, 10, frame(d, up)));
          q = nx;
        }
      }
    });
    play(time);
    for (const a of scene.mechanisms ?? []) if (onCpu(a)) mechanism(a, time);
    return out;
  }
  return { actors, cpu };
}
