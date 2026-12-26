// La proyección estructural vive tanto como la descarga. Los textos dependen de las llaves.
export function indexFiles(entries, moved = []) {
  const files = new Map(), groups = new Map();
  for (const e of entries) {
    files.set(e.anchor, e);
    files.set(e.href, e);
    if (!groups.has(e.group)) groups.set(e.group, []);
    groups.get(e.group).push(e);
  }
  // Lo que se unió a otro registro abre el que queda, con su número de antes
  for (const [from, to] of moved) {
    const e = files.get(to);
    files.set(from, e);
    files.set(e.href.replace(/#.*$/, '#' + from), e);
  }
  return { files, groups };
}
