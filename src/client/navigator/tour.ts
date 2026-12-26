// Introducción ficcional + primera decodificación interactiva. El paso 0 dice qué es la consola y qué se puede
// hacer, y su botón pone a sonar la primera señal con ese mismo toque. Los pasos 1 a 3 son tarjetas no modales:
// se escucha, se lee y se mira en la consola misma.
const stops = [
  [null, "visor", "pact"],
  ["#mc-decoder", "decodificador", "guide"],
  ["#sp-reader", "lector", "guide"],
  ["#sp-scene", "visor", "guide"],
] as const;

export function installTour(root: HTMLElement, menu: HTMLElement, seen: string) {
  const dialog = root.querySelector<HTMLDialogElement>("#mc-welcome")!;
  const progress = dialog.querySelector("#mc-tour-progress")!;
  const pages = [...dialog.querySelectorAll<HTMLElement>("[data-tour-page]")];
  const next = dialog.querySelector<HTMLButtonElement>("[data-tour-next]")!;
  const back = dialog.querySelector<HTMLButtonElement>("[data-tour-back]")!;
  const activateBtn = dialog.querySelector<HTMLButtonElement>("[data-tour-activate]");
  const liveStatus = dialog.querySelector<HTMLElement>("#mc-tour-live-status");
  const action = dialog.querySelector<HTMLElement>(".mc-tour-action")!, bar = dialog.querySelector<HTMLProgressElement>("#mc-tour-bar")!;
  const said: Record<string, string> = JSON.parse(action.dataset.copy!);
  const views = [...dialog.querySelectorAll<HTMLButtonElement>("[data-tour-mode]")];
  const selectTab = (tab: string) => root.querySelector<HTMLButtonElement>(`[data-tab-to="${tab}"]`)?.click();

  let step = 0, entry = false, savedTab = "", savedScroll = 0;
  let target: HTMLElement | null = null;
  let ignoreCloses = 0;
  let signalActivated = false;
  let firstOpeningSeen = false;
  let activeSignalTitle = "";

  // «tap» espera un toque de quien escucha, en el video o en ▶
  type Phase = "load" | "on" | "hold" | "fail" | "tap";
  const signalNow = () =>
    (window as Window & { NavigatorEmbeds?: { snapshot?: () => { phase?: Phase | null, wait?: string | null } } }).NavigatorEmbeds?.snapshot?.();
  const signalPhase = () => signalNow()?.phase ?? null;
  const isSignalRunning = () => ["load", "on"].includes(signalPhase() ?? "");

  function currentTrackLabel(): string {
    if (activeSignalTitle) return activeSignalTitle;
    const song = root.querySelector<HTMLElement>("#experience-song")?.textContent?.trim();
    if (song && song !== "—") return song;
    const track = root.querySelector<HTMLElement>("#dec-track")?.textContent?.trim();
    if (track && !/elige una señal/i.test(track)) return track;
    return root.querySelector<HTMLElement>(".xp-worlds [data-world-link] .xp-song")?.textContent?.trim() ?? "Elena Canta";
  }

  // cuánto se ha oído de la señal en curso, y cuánto pide
  let heard: { seconds: number; need: number } | null = null;

  function paintInteractiveStatus() {
    if (!liveStatus || !activateBtn) return;
    const name = currentTrackLabel(), phase = signalPhase();
    const put = (state: string, line: string, button = "") => {
      const text = said[line].replace("{}", name);
      const rest = line === "on" || line === "hold" ? heard && heard.seconds < heard.need ? " · " + said.left.replace("{}", String(Math.max(1, Math.ceil(heard.need - heard.seconds)))) : "" : "";
      action.dataset.state = liveStatus.dataset.state = state;
      if (liveStatus.textContent !== text + rest) liveStatus.textContent = text + rest;
      activateBtn.hidden = !button;
      if (button) activateBtn.textContent = said[button].replace("{}", name);
    };
    bar.value = firstOpeningSeen ? 1 : heard ? Math.min(1, heard.seconds / heard.need) : 0;
    if (step === 1) next.textContent = said[firstOpeningSeen ? "read" : "next"];
    if (phase) signalActivated = true;
    if (firstOpeningSeen) return put("decoded", "decoded");
    if (phase === "load") return put("loading", "load");
    if (phase === "on") return put("active", "on");
    if (phase === "hold") return put("idle", "hold", "resume");
    if (phase === "tap") return signalNow()?.wait === "press" ? put("tap", "press", "play") : put("tap", "tap", "video");
    if (phase === "fail") return put("fault", "fail", "retry");
    put("idle", "idle", "play");
  }

  function activateFirstSignal() {
    if (isSignalRunning()) {
      signalActivated = true;
      paintInteractiveStatus();
      return;
    }
    const master = root.querySelector<HTMLButtonElement>("#experience-sound");
    const firstRow = root.querySelector<HTMLElement>(".xp-worlds [data-world-link]");
    signalActivated = true;
    activeSignalTitle = firstRow?.querySelector(".xp-song")?.textContent?.trim() ?? "";
    if (master) master.click();
    else firstRow?.click();
    paintInteractiveStatus();
  }

  const onSignal = (event: Event) => {
    const { phase, title } = (event as CustomEvent<{ phase: string; title?: string }>).detail;
    if (phase === "pass") return;
    if (title && title !== activeSignalTitle) { activeSignalTitle = title; heard = null; }
    if (dialog.open) { paintInteractiveStatus(); position(); }
  };

  const onListening = (event: Event) => {
    const detail = (event as CustomEvent<{ title?: string; seconds?: number; need?: number; done?: boolean }>).detail;
    if (!dialog.open || !detail) return;
    if (detail.title) activeSignalTitle = detail.title;
    if (detail.done) {
      firstOpeningSeen = true;
      signalActivated = true;
      paintInteractiveStatus();
      return;
    }
    if (detail.need) heard = { seconds: detail.seconds ?? 0, need: detail.need };
    paintInteractiveStatus();
  };

  const onLector = (event: Event) => {
    const detail = (event as CustomEvent<{ opened?: unknown[]; kind?: string }>).detail;
    if (!dialog.open || detail?.kind === "reinicio") return;
    if ((detail?.opened?.length ?? 0) > 0) {
      firstOpeningSeen = true;
      signalActivated = true;
      paintInteractiveStatus();
    }
  };

  const onKeydown = (event: Event) => {
    if (!dialog.open || dialog.matches(":modal")) return;
    if ((event as KeyboardEvent).key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    }
  };

  function bindLiveEvents(on: boolean) {
    const method = on ? "addEventListener" : "removeEventListener";
    document[method]("mcs-signal-state", onSignal);
    document[method]("mcs-listening", onListening);
    document[method]("mcs-lector", onLector);
    document[method]("keydown", onKeydown, true);
  }

  function ensureDialogMode(modal: boolean) {
    if (dialog.open && dialog.matches(":modal") === modal) return;
    if (dialog.open) {
      ignoreCloses++;
      dialog.close();
    }
    if (modal) dialog.showModal();
    else dialog.show();
  }

  function position() {
    if (!dialog.open) return;
    const stage = stops[step][2];
    if (stage === "pact" || !target) {
      dialog.style.left = "";
      dialog.style.top = "";
      return;
    }
    const area = DOMRect.fromRect(target.getBoundingClientRect()), box = dialog.getBoundingClientRect();
    // La tarjeta deja libre el video que espera un toque
    const video = root.querySelector("#xp-external-player[data-float]")?.getBoundingClientRect();
    if (video && video.top < area.top) { area.height += area.top - video.top; area.y = video.top; }
    const margin = 10, gap = 14;
    const width = document.documentElement.clientWidth, height = window.innerHeight;
    // en el teléfono apaisado va al costado, con todo el alto, y deja ver la otra mitad del módulo
    if (height <= 500 && width > height) {
      dialog.style.left = width - box.width - 8 + "px";
      dialog.style.top = Math.max(8, Math.round((height - box.height) / 2)) + "px";
      return;
    }
    if (width <= 650) {
      dialog.style.left = Math.max(8, Math.round((width - box.width) / 2)) + "px";
      dialog.style.top = Math.max(margin, Math.round(height - box.height - margin)) + "px";
      return;
    }
    const x = (area.left + area.right - box.width) / 2;
    const y = (area.top + area.bottom - box.height) / 2;
    const candidates = [
      [x, area.top - box.height - gap],
      [x, area.bottom + gap],
      [area.left - box.width - gap, y],
      [area.right + gap, y],
    ];
    const overlap = (left: number, top: number) =>
      Math.max(0, Math.min(area.right, left + box.width) - Math.max(area.left, left)) *
      Math.max(0, Math.min(area.bottom, top + box.height) - Math.max(area.top, top));
    const fit = (n: number, max: number) => Math.max(margin, Math.min(max - margin, n));
    let best: [number, number] = [margin, margin], score = Infinity;
    for (const [left, top] of candidates) {
      const at: [number, number] = [fit(left, width - box.width), fit(top, height - box.height)];
      const cost = overlap(...at) + Math.abs(left - at[0]) + Math.abs(top - at[1]);
      if (cost < score) { best = at; score = cost; }
    }
    dialog.style.left = best[0] + "px";
    dialog.style.top = best[1] + "px";
  }

  const layout = new ResizeObserver(position);

  function show(index: number) {
    step = index;
    const [selector, tab, stage] = stops[step];
    if (target) {
      layout.unobserve(target);
      target.removeAttribute("data-tour-focus");
      target = null;
    }
    root.dataset.tour = stage;
    dialog.dataset.stage = stage;
    ensureDialogMode(stage === "pact");
    if (selector) {
      selectTab(tab);
      target = root.querySelector<HTMLElement>(selector);
      if (target) {
        target.dataset.tourFocus = "";
        layout.observe(target);
      }
    }
    for (const [i, page] of pages.entries()) page.hidden = i !== step;
    const heading = pages[step].querySelector("h2")!;
    dialog.setAttribute("aria-labelledby", heading.id);
    dialog.setAttribute("aria-describedby", `mc-tour-copy-${step}`);
    progress.textContent = `${step + 1} / ${stops.length}`;
    back.hidden = step === 0;
    for (const key of dialog.querySelectorAll<HTMLElement>("[data-tour-at]")) key.hidden = (key.dataset.tourAt === "0") !== (step === 0);
    next.textContent = step === 0 ? isSignalRunning() ? said.next : next.dataset.first! : step === stops.length - 1 ? next.dataset.last! : said.next;
    paintInteractiveStatus();
    paintViews();
    position();
    heading.focus({ preventScroll: true });
  }

  function launch(atEntry: boolean) {
    if (dialog.open) return;
    entry = atEntry;
    savedTab = root.dataset.tab ?? "visor";
    savedScroll = window.scrollY;
    signalActivated = isSignalRunning();
    firstOpeningSeen = false;
    activeSignalTitle = "";
    heard = null;
    window.scrollTo({ top: 0, behavior: "instant" });
    bindLiveEvents(true);
    layout.observe(dialog);
    show(0);
  }

  activateBtn?.addEventListener("click", activateFirstSignal);

  // el tercer modo de mirar se prueba desde la tarjeta; la vista elegida queda puesta al entrar
  function paintViews() {
    for (const b of views) b.setAttribute("aria-pressed", String(root.dataset.navMode === b.dataset.tourMode));
  }
  for (const b of views) b.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("mcs-navigator-mode", { detail: { mode: b.dataset.tourMode } }));
    paintViews();
  });

  next.addEventListener("click", () => {
    if (step < stops.length - 1) {
      const first = step === 0;
      show(step + 1);
      // la señal arranca con este toque: es el permiso que piden los navegadores para que suene
      if (first) activateFirstSignal();
    } else {
      const shouldAutoStart = entry && !signalActivated && !isSignalRunning();
      dialog.close();
      if (shouldAutoStart) document.dispatchEvent(new Event("mcs-intro-enter"));
    }
  });

  back.addEventListener("click", () => show(step - 1));
  for (const button of dialog.querySelectorAll("[data-tour-skip]")) button.addEventListener("click", () => dialog.close());

  dialog.addEventListener("close", () => {
    if (ignoreCloses > 0) {
      ignoreCloses--;
      return;
    }
    bindLiveEvents(false);
    layout.disconnect();
    target?.removeAttribute("data-tour-focus");
    target = null;
    delete root.dataset.tour;
    dialog.dataset.stage = "pact";
    dialog.style.left = "";
    dialog.style.top = "";
    selectTab(savedTab);
    window.scrollTo({ top: savedScroll, behavior: "instant" });
    if (!entry) menu.focus({ preventScroll: true });
    try { localStorage.setItem(seen, "1"); } catch { /* visita sin almacenamiento */ }
  });

  window.addEventListener("resize", position);
  return launch;
}
