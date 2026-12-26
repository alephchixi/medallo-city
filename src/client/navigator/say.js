// Una sola región viva para la escucha. Lo que ocurre a la vez (se abre un texto, cambia el avance, se enciende
// una circulación) se junta y se dice una vez, en el orden en que llegó.
const region = () => document.getElementById('experience-dec-live');
const parts = new Set();
let timer = 0;
export function say(...lines) {
  for (const line of lines) if (line) parts.add(line);
  if (!parts.size) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    const host = region(), text = [...parts].join(' ');
    parts.clear();
    if (host) host.textContent = host.textContent === text ? text + '\u00a0' : text;
  }, 350);
}
