/* «Sigue». Qué proponer después de lo que ya se oyó, se abrió y se leyó en este navegador. Es una regla y no un
 * modelo de lenguaje: recorre los pasos posibles en un orden fijo y se queda con los que tocan. No sale a la red,
 * no inventa y no guarda a nadie: recibe lo que el navegador ya sabe. El primero es la propuesta; los demás son
 * «Otra cosa». @param {{ fragments: { id: string, version?: string, stage?: number, source?: string }[], granted:
 * string[], latest?: string | null, read?: Set<string>, seen?: Set<string>, voices?: string[], here?: { version?:
 * string | null, piece?: string | null, shown?: string[] }, pieces?: { id: string, tied: boolean }[], }} known
 * `latest`: el último pasaje abierto; `read`: pasajes y piezas ya leídos; `seen`: versiones ya vistas en
 * Maquinaria; `voices`: señales sueltas que faltan por oír; `here`: lo que está en pantalla; `pieces`: piezas
 * abiertas y sin leer de la misma versión, las unidas a esta primero. @returns {{ do: string, id?: string,
 * version?: string, stage?: number, tied?: boolean, ends?: [string, string] }[]} */
export function nextSteps({ fragments, granted, latest = null, read = new Set(), seen = new Set(), voices = [], here = {}, pieces = [] }) {
  const staged = fragments.filter(f => f.version), open = f => granted.includes(f.id);
  const versions = [...new Set(staged.map(f => f.version))], of = version => staged.filter(f => f.version === version);
  const started = version => of(version).some(open), whole = version => of(version).every(open);
  const last = staged.find(f => f.id === latest)?.version;
  /** Primero la versión que se lee, después la última que se abrió y después las demás, en su orden. */
  const near = [...new Set([here.version, last, ...versions])].filter(v => versions.includes(v));
  const steps = [];
  const add = (step) => { if (!steps.some(s => s.do === step.do && s.id === step.id && s.version === step.version)) steps.push(step); };
  const signal = f => ({ id: f.source, version: f.version, stage: f.stage });

  if (pieces.length) add({ do: 'piece', id: pieces[0].id, tied: pieces[0].tied, version: here.version ?? undefined });
  const unread = near.flatMap(of).find(f => open(f) && !read.has(f.id) && !here.shown?.includes(f.id));
  if (unread) add({ do: 'read', id: unread.id, version: unread.version, stage: unread.stage });
  if (!versions.some(started)) { if (staged[0]) add({ do: 'first', ...signal(staged[0]) }); }
  else {
    const half = near.find(v => started(v) && !whole(v));
    if (half) add({ do: 'signal', ...signal(of(half).find(f => !open(f))) });
    const armed = near.find(v => whole(v) && !seen.has(v));
    if (armed) add({ do: 'see', version: armed });
    const fresh = versions.find(v => !started(v));
    if (fresh) add({ do: 'next', ...signal(of(fresh)[0]) });
    if (voices.length) add({ do: 'voice', id: voices[0] });
    const known = versions.filter(started);
    if (known.length > 1) add({ do: 'route', ends: [known[known.length - 2], known[known.length - 1]] });
  }
  add({ do: 'method' });
  if (versions.some(started)) add({ do: 'search' });
  return steps;
}
