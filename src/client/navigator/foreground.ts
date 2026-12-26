// El transporte conserva la señal elegida mientras el Visor recorre otras zonas; elegir una pieza no la cambia.
let stay = false;

export const foreground = {
  active: false,
  resume: null as (() => void) | null,
  get staysInView() { return stay; },
  take(node?: string) {
    this.active = true;
    this.resume = null;
    document.dispatchEvent(new CustomEvent('mcs-play-zone', { detail: stay ? undefined : node }));
  },
  playHere(track: HTMLElement) {
    this.inPlace(() => document.dispatchEvent(new CustomEvent('mcs-play-request', { detail: track })));
  },
  inPlace(action: () => void) {
    const previous = stay;
    stay = true;
    try { action(); }
    finally { stay = previous; }
  },
  pause(resume: () => void) {
    this.active = false;
    this.resume = resume;
  },
  clear() {
    this.active = false;
    this.resume = null;
  },
};
