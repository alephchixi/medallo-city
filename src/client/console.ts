/** Volumen compartido por el deslizador del Reproductor y el motor de audio. */
const VOLUME = 'mcs-volumen';
/** El volumen guardado, de 0 a 1; de entrada, 0,8. */
export function savedVolume() {
  try { const s = localStorage.getItem(VOLUME); const v = Number(s); return s !== null && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.8; } catch { return 0.8; }
}

/** El deslizador del Reproductor comparte el volumen guardado con el motor de audio. */
export function volumeSlider(input: HTMLInputElement, onChange: (value: number) => void) {
  const output = input.parentElement?.querySelector('output');
  function show(value: number) {
    const percent = String(Math.round(value * 100));
    input.value = percent;
    input.setAttribute('aria-valuetext', percent + ' %');
    if (output) output.textContent = percent + '%';
    onChange(value);
  }
  show(savedVolume());
  input.addEventListener('input', () => {
    const value = input.valueAsNumber / 100;
    try { localStorage.setItem(VOLUME, String(value)); } catch { /* El volumen también funciona sin almacenamiento. */ }
    show(value);
  });
}
