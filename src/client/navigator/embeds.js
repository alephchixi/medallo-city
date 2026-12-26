import { compactConsole } from "./layout";
import { playbackMeter } from './playback-meter.js';
// El mismo transporte viaja con el video al Lector. Solo una fuente toma el sonido de la consola.
import { foreground } from './foreground';
import { playbackState } from './section-playback.js';
import { readingSample, passReading } from './reader-clock.js';
import * as codex from './codex.js';
import { EMBED_SHARE, EMBED_MAX_SECONDS } from '../../domain/listening-thresholds';

export function embeds() {
  const $ = id => document.getElementById(id);
  const deck = $('xp-external-controls'), host = $('xp-external-player'), info = $('experience-info');
  const deckHost = $('mc-signal-deck') ?? info;
  const creditOriginal = $('mc-credit-original');
  const fields = { title: $('experience-song'), artist: $('experience-artist'), release: $('experience-release'), year: $('experience-year') };
  const speakers = document.querySelector('.mc-speakers');
  const cover = $('experience-cover'), master = $('experience-sound'), volumeControl = $('experience-volume');
  const transport = deck.querySelector('.xp-deck-transport'), dock = $('xp-dock');
  const play = transport.querySelector('.xp-deck-play'), icon = play.querySelector('use');
  const phone = matchMedia(compactConsole);
  function dockTransport() {
    if (!open || !deckHost.contains(deck)) deck.prepend(transport);
    else dock.append(transport);
  }
  phone.addEventListener('change', dockTransport);
  const seek = $('xp-position'), time = deck.querySelector('output'), status = $('xp-play-state');
  const actions = $('experience-embed-actions'), original = $('xp-original'), edition = $('xp-edition-original'), reading = $('xp-full-reading');
  const failure = $('xp-failure'), reason = failure.querySelector('p'), skip = $('xp-pass'), said = JSON.parse(failure.dataset.copy);
  const sources = new Map([...$('experience-embeds').children].map(row => [row.dataset.id, row.dataset]));
  const playlist = new Map([...document.querySelectorAll('.xp-worlds [data-reader-video]')].map(row => [row.dataset.readerVideo, row]));
  const volume = () => (Number(volumeControl.value) / 100) ** 2;
  let open, player, launcher, current, frameOrigin, state, scrubbing, lastReport;
  let automatic, blend = 1, mixGain = 1, transition, startup, slow, staysInView;
  // El navegador que bloqueó un inicio pide un toque en el video. Con él, ese mismo reproductor puede seguir con
  // las demás señales: se conserva y se le cambia el video. Los dos elementos de audio reciben el permiso con el
  // primer gesto de la visita, así que ninguna señal del sitio pide otro.
  let gated = false, spare = null, gate, stall, stopped, wires, hiddenAt, passing;
  const speaker = document.createElement('audio'), relay = document.createElement('audio');
  const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];
  const bless = event => {
    if (!event.isTrusted) return;
    for (const type of GESTURES) removeEventListener(type, bless, true);
    for (const audio of [speaker, relay]) if (audio !== player && !audio.src) audio.load();
  };
  for (const type of GESTURES) addEventListener(type, bless, true);
  relay.loop = true;
  relay.preload = 'none';
  const voice = () => state.cut ? relay : player;
  const send = (func, args = []) => player.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), frameOrigin);
  const signal = on => document.dispatchEvent(new CustomEvent('mcs-embed', { detail: { on, key: on ? open.key : undefined } }));
  const track = (key, version, external = false, listeningKey = key) => document.dispatchEvent(new CustomEvent('mcs-track', { detail: { key, version, external, listeningKey } }));
  const format = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');

  // Lo que de verdad pasa con la señal. La fila, la Bitácora y el recorrido leen de aquí.
  function announce(phase, stuck) {
    if (state.phase === phase && state.toldStuck === stuck) return;
    state.phase = phase;
    state.toldStuck = stuck;
    playlist.get(open.id)?.setAttribute('data-playing', phase);
    document.dispatchEvent(new CustomEvent('mcs-signal-state', { detail: { phase, id: open.id, title: open.title, wait: state.blocked || undefined, stuck: stuck || undefined, reason: said[state.error || stuck && 'stuck' || state.blocked] ?? (state.cut ? said.cut : undefined) } }));
  }
  // La llave que guarda la señal: la de su etapa en una versión, o la suya si es una voz o el código
  const keyOf = source => { const row = playlist.get(source.id); return source.version ? row?.dataset.listeningKey ?? row?.dataset.key : source.key; };
  const waitingFor = () => open.provider === 'media' ? new URL(player.src).host : open.platform;

  function paintTransport() {
    const { playing, position, error, start, end } = state;
    // el toque no bastó, o nadie puede darlo: el video sigue a la vista y aparecen las otras salidas
    const stuck = !!state.blocked && !!state.stuck, trouble = error || stuck && 'stuck';
    const duration = end || state.duration;
    playbackState(open.id, playing);
    const row = playlist.get(open.id);
    if (row?.matches('[data-voice]')) row.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'Pausar la señal' : state.requested ? 'Cancelar la carga' : 'Reproducir la señal';
    const net = state.blocked ? said[state.blocked] : playing ? state.cut ? 'Suena un corte' : 'En reproducción' : error ? 'Señal no disponible' : state.requested ? state.slow ? 'Esperando a ' + waitingFor() + '…' : 'Cargando la señal…' : 'En pausa';
    master.setAttribute('aria-pressed', String(playing && !foreground.resume));
    master.setAttribute('aria-label', foreground.resume ? 'Reproducir la señal' : label);
    master.toggleAttribute('data-wait', !playing && state.requested);
    info.dataset.state = playing ? 'play' : 'wait';
    play.setAttribute('aria-label', label);
    icon.setAttribute('href', playing ? '#i-pause' : '#i-play');
    if (status.textContent !== net) { status.textContent = net; status.title = state.cut ? said.cut : ''; }
    deck.toggleAttribute("data-unavailable", !!error);
    deck.toggleAttribute('data-tap', !!state.blocked && open.provider !== 'media');
    placeVideo();
    transport.toggleAttribute('data-loading', !playing && state.requested);
    transport.toggleAttribute('data-sounding', playing && !state.cut);
    lamps();
    if (state.shown !== trouble) {
      state.shown = trouble;
      failure.hidden = !trouble;
      host.hidden = !!error || open.provider === 'media';
      reason.textContent = said[trouble] ?? '';
      skip.hidden = !trouble || codex.hasKey(keyOf(open));
    }
    announce(error ? 'fail' : state.blocked ? 'tap' : playing ? 'on' : state.requested ? 'load' : 'hold', stuck);
    if (scrubbing) return;
    seek.disabled = !duration;
    seek.min = String(start);
    seek.max = String(Math.floor(duration));
    seek.value = String(Math.floor(position));
    paintTime(position);
  }

  // El video que espera su toque necesita unos 260 px de ancho. En el teléfono los tiene en su sitio; en lo demás
  // sale sobre el Decodificador o, si arriba no cabe, a la derecha de la lista. Con el toque vuelve a su lugar
  const frame = $('mc-decoder');
  function placeVideo() {
    const float = !!open && deck.hasAttribute('data-tap') && deck.parentElement === deckHost && !phone.matches;
    host.toggleAttribute('data-float', float);
    if (!float) return;
    host.dataset.said = said[state.blocked];
    const box = frame.getBoundingClientRect(), list = playlist.values().next().value.closest('.xp-left-screen').getBoundingClientRect();
    const width = innerHeight > 700 ? 340 : 270, height = width * 9 / 16 + 32, y = box.top - height - 10, above = y > 52;
    const x = above ? box.left + 4 : Math.min((list.right || box.left) + 8, innerWidth - width - 8);
    for (const [name, value] of [['x', x], ['y', above ? y : Math.max(8, Math.min(box.top, innerHeight - height - 8))], ['w', width]]) host.style.setProperty('--' + name, Math.round(value) + 'px');
  }
  addEventListener('resize', placeVideo);
  new ResizeObserver(placeVideo).observe(frame);

  function paintTime(position) {
    const { start, end, duration } = state;
    const value = format(Math.max(0, position - start)) + ' / ' + (end || duration ? format((end || duration) - start) : '—');
    if (time.value !== value) time.value = value;
    if (seek.getAttribute('aria-valuetext') !== value) seek.setAttribute('aria-valuetext', value);
  }

  function gain(g) {
    if (open.provider === 'youtube') send('setVolume', [100 * g]);
    else speaker.volume = relay.volume = g * (Number(open.trim) || 1);
  }

  function glide(target, done) {
    clearInterval(transition);
    const from = mixGain;
    let step = 0;
    transition = setInterval(() => {
      mixGain = from + (target - from) * (++step / 8);
      level();
      if (step === 8) {
        clearInterval(transition);
        done?.();
      }
    }, 30);
  }

  function update(playing, position = state.position, duration = state.duration) {
    if (playing && state.cancelStart) { pausePlayer(); return; }
    if (playing && !state.playing && automatic) glide(blend);
    const advancing = playing && position > state.position;
    if (advancing) watch();
    state.playing = playing;
    if (Number.isFinite(position)) state.position = Math.max(0, position);
    if (Number.isFinite(duration)) state.duration = Math.max(0, duration);
    if (playing) {
      // el bloqueo que solo se dedujo de la espera se confirma cuando empieza: ese reproductor ya tiene su toque
      if (state.blocked) gated = true;
      state.error = state.slow = state.blocked = false;
      clearTimeout(slow);
      clearTimeout(gate);
      state.requested = state.played = true;
      // un toque en el propio video también la pone a cargo de la consola
      if (!automatic && foreground.resume) foreground.inPlace(() => own(open));
    }
    else if (!state.requested) { clearTimeout(startup); stopSample(); }
    else stopSample();
    paintTransport();
  }

  function park() {
    if (automatic || !foreground.active) return;
    const source = open;
    const position = open.provider === 'media' && !state.cut ? player.currentTime : state.position;
    const pausedPlayer = player;
    foreground.pause(() => {
      if (pausedPlayer === player) begin();
      else start(source, playlist.get(source.id) ?? master, undefined, position);
    });
  }

  function pausePlayer() {
    if (open.provider === 'media') { player.pause(); relay.pause(); }
    else send('pauseVideo');
  }

  // El navegador no la deja empezar sin un toque: no es una falla y nada sigue por su cuenta. YouTube no siempre lo
  // avisa; si solo se deduce de la espera, la frase lo dice con reserva (un anuncio también se ve así).
  function blocked(why = 'tap') {
    if (state.blocked === why) return;
    clearTimeout(startup);
    clearTimeout(slow);
    clearTimeout(gate);
    if (why !== 'maybe') gated = true;
    clearTimeout(stall);
    state.requested = state.stuck = false;
    state.blocked = why;
    // un video restringido tampoco empieza con el toque: a los 8 s se ofrece reintentar o seguir sin oírla
    const waiting = state;
    if (open.provider !== 'media') stall = setTimeout(() => { if (open && state === waiting && state.blocked) { state.stuck = true; paintTransport(); } }, 8000);
    park();
    update(false);
    if (!automatic && open.provider !== 'media') document.dispatchEvent(new Event('mcs-tap-video'));
  }

  function halt() {
    clearTimeout(startup);
    clearTimeout(gate);
    state.blocked = false;
    clearInterval(transition);
    if (automatic) { automatic = false; foreground.inPlace(() => own(open)); }
    state.cancelStart = true;
    state.requested = false;
    pausePlayer();
    park();
    update(false);
    level();
    document.dispatchEvent(new CustomEvent('mcs-media-toggle', { detail: false }));
  }

  function unavailable(cause = 'timeout') {
    if (state.reused) return freshFrame();
    clearTimeout(startup);
    clearTimeout(gate);
    state.blocked = false;
    state.requested = false;
    park();
    state.error = navigator.onLine === false ? 'offline' : cause;
    state.cancelStart = true;
    pausePlayer();
    update(false);
  }

  function waitForPlayback() {
    clearTimeout(startup);
    state.requested = true;
    state.cancelStart = false;
    state.error = state.slow = state.blocked = false;
    paintTransport();
    watch();
    clearTimeout(slow);
    slow = setTimeout(() => { if (open && state.requested && !state.playing) { state.slow = true; paintTransport(); } }, 4000);
  }

  // Archive.org tarda. A los 2 s suena el corte del sitio y el archivo entero sigue llegando detrás
  function watch() {
    clearTimeout(startup);
    const expected = player, brief = open.cut && !state.cut && !state.noCut && !state.playing;
    startup = setTimeout(() => { if (player === expected && state.requested && !playCut()) unavailable(); }, brief ? 2000 : 15000);
  }

  // Los segundos que ya se sirven de esa misma grabación, en bucle, mientras llega entera
  function playCut() {
    if (!open.cut || state.cut || state.noCut) return false;
    stopSample();
    state.cut = true;
    state.position = state.duration = 0;
    state.playing = false;
    relay.src = open.cut;
    player.replaceWith(relay);
    waitForPlayback();
    playAudio(relay);
    return true;
  }

  // Tampoco llegó el corte: queda la grabación entera, si todavía viene en camino
  function dropCut() {
    if (player.error) return unavailable('media');
    state.cut = false;
    state.noCut = true;
    relay.pause();
    relay.replaceWith(player);
    waitForPlayback();
    playAudio(player);
  }

  // Llegó entera: entra en el mismo lugar de la grabación donde va el corte, sin silencio entre las dos
  function joinWhole() {
    const audio = player;
    if (!state.cut || state.joining || audio.error || !audio.duration) return;
    state.joining = true;
    audio.muted = true;
    const enter = () => {
      if (!state.cut || audio.seeking || audio.readyState < 3) return;
      const paused = relay.paused;
      state.cut = state.joining = false;
      stopSample();
      relay.pause();
      relay.replaceWith(audio);
      audio.muted = false;
      if (paused) audio.pause();
      update(!paused, audio.currentTime, audio.duration);
      if (!paused) playAudio(audio);
    };
    for (const event of ['seeked', 'canplay']) audio.addEventListener(event, enter, { signal: wires.signal });
    audio.currentTime = Math.min((Number(open.cutFrom) || 0) + relay.currentTime + .3, audio.duration - 1);
  }

  function playAudio(audio) {
    const src = audio.src, turn = wires;
    void audio.play().catch(error => {
      if (wires !== turn || voice() !== audio || audio.src !== src || state.cancelStart || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') blocked('press');
      else if (state.cut) dropCut();
      else if (!playCut()) unavailable('media');
    });
  }

  function own(source) {
    const node = playlist.get(source.id)?.dataset.nodeId ?? ({ debora: 'metodo-escucha', gonzalo: 'kernel' })[source.key];
    foreground.take(staysInView ? undefined : node);
    document.dispatchEvent(new CustomEvent('mcs-media-toggle', { detail: true }));
  }

  // desde aquí no se puede poner en marcha un video que espera su propio toque: se muestra dónde darlo
  function showTap() {
    send('playVideo');
    document.dispatchEvent(new Event('mcs-tap-video'));
    player.focus({ preventScroll: true });
  }

  function begin() {
    if (state.blocked && open.provider !== 'media') return showTap();
    automatic = false;
    blend = mixGain = 1;
    clearInterval(transition);
    foreground.inPlace(() => own(open));
    level();
    waitForPlayback();
    if (open.provider === 'media') playAudio(voice());
    else send('playVideo');
  }

  function toggle() {
    if (state.error) return again();
    if (!state.requested) return begin();
    halt();
  }

  // Un reproductor que falló no vuelve con otra orden: se pide de nuevo.
  function again() {
    const position = state.position > state.start ? state.position : 0;
    foreground.inPlace(() => start(open, launcher, undefined, position));
  }
  function keepFocus(action) {
    const held = failure.contains(document.activeElement);
    action();
    const now = document.activeElement;
    if (held && (now === document.body || !now?.getClientRects().length)) (play.getClientRects().length ? play : master).focus({ preventScroll: true });
  }
  $('xp-retry').onclick = () => keepFocus(again);
  // Abre lo que guarda la señal y lo deja anotado como no oído
  skip.onclick = async () => {
    const source = open;
    // la segunda y la tercera señal de una versión esperan a las anteriores: lo dice su propio pasaje
    if (passing === source) return;
    passing = source;
    const unsaved = () => { if (open === source && state.shown) reason.textContent = said.unsaved; };
    const late = setTimeout(unsaved, 5000);
    const opened = source.version ? await passReading(source.id) : codex.unlock(source.key, true) && ['version-' + source.id];
    clearTimeout(late);
    passing = null;
    // Si no se pudo guardar, no se dice que quedó anotada
    if (!opened) return unsaved();
    const ready = opened.includes('version-' + source.id);
    document.dispatchEvent(new CustomEvent('mcs-signal-state', { detail: { phase: 'pass', id: source.id, title: source.title } }));
    if (open !== source || !state.shown) return;
    reason.textContent = said[ready ? 'passed' : 'queued'];
    keepFocus(() => { skip.hidden = true; });
  };

  play.onclick = toggle;
  deck.querySelector('.xp-embed-close').onclick = () => close(true);
  seek.onpointerdown = event => {
    scrubbing = true;
    seek.setPointerCapture(event.pointerId);
  };
  seek.onlostpointercapture = () => {
    scrubbing = false;
    if (open) paintTransport();
  };
  seek.oninput = () => paintTime(seek.valueAsNumber);
  seek.onchange = () => {
    const position = seek.valueAsNumber;
    stopSample();
    if (open.provider === 'media') voice().currentTime = position;
    else send('seekTo', [position, true]);
    state.position = position;
    paintTransport();
  };

  function paint() {
    actions.replaceChildren();
    if (open) return;
    const source = [...sources.values()].find(source => !source.version && source.key === current);
    if (!source) return;
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = '▶ Grabación completa';
    control.title = source.tipText;
    control.onclick = () => start(source, control);
    actions.append(control);
  }

  function close(restore = false, keep = restore) {
    if (!open) return;
    clearTimeout(startup);
    clearTimeout(slow);
    clearTimeout(gate);
    clearTimeout(stall);
    wires.abort();
    // «Reproducir» retoma la señal que se detuvo, donde iba
    stopped = keep ? { source: open, position: state.cut ? 0 : state.position } : null;
    if (keep) current = open.id;
    stopSample();
    clearInterval(transition);
    const was = open, previous = player;
    if (restore || !automatic && foreground.active) foreground.clear();
    if (restore) document.dispatchEvent(new CustomEvent('mcs-media-toggle', { detail: false }));
    open = player = null;
    lamps();
    playbackState();
    if (was.provider === 'media') for (const audio of [previous, relay]) {
      audio.pause();
      audio.muted = false;
      if (audio.src) { audio.removeAttribute('src'); audio.load(); }
      audio.remove();
    }
    // el reproductor que ya recibió su toque espera, en pausa y sin verse, a la siguiente señal de YouTube
    if (!restore && gated && was.provider === 'youtube' && state.played && deck.parentElement === deckHost) {
      previous.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), frameOrigin);
      previous.hidden = true;
      spare = previous;
    } else previous.remove();
    if (restore) dropSpare();
    const row = playlist.get(was.id);
    row?.removeAttribute('data-playing');
    if (row?.matches('[data-voice]')) row.setAttribute('aria-pressed', 'false');
    deck.hidden = host.hidden = failure.hidden = true;
    deck.removeAttribute('data-tap');
    placeVideo();
    if (deck.parentElement !== deckHost) deckHost.prepend(deck);
    dockTransport();
    signal(false);
    track(current);
    if (restore) (launcher?.isConnected && launcher.getClientRects().length ? launcher : master).focus({ preventScroll: true });
    paint();
  }

  function dropSpare() {
    spare?.remove();
    spare = null;
  }

  function stopSample() {
    readingSample(null, 0);
    if (state) state.sample = null;
  }

  function sample(position, rate = 1, audible = true) {
    if (document.hidden || !volume() || !audible || automatic && mixGain < .5 || !Number.isFinite(position)) return stopSample();
    readingSample(open.id, position, rate);
    if (open.version || codex.heardMark(open.key) === '1') return;
    const now = performance.now();
    if (!state.sample) { state.sample = playbackMeter(position, now); return; }
    const heard = state.sample.step(position, now, rate);
    if (!heard) return;
    const existing = codex.listened(open.key);
    const previousCredit = Math.max(existing, ...state.priorCounters.map(codex.listened));
    codex.addListening(open.key, previousCredit - existing + (heard.end - heard.start) / 1000);
    reportStandalone(now);
  }

  function reportStandalone(now, status) {
    if (open.version || codex.heardMark(open.key) === '1') return;
    const need = Number(open.threshold) || (state.duration ? Math.min(EMBED_MAX_SECONDS, state.duration * EMBED_SHARE) : EMBED_MAX_SECONDS);
    const seconds = codex.listened(open.key), done = seconds >= need;
    if (!status && !done && now - lastReport < 250) return;
    lastReport = now;
    document.dispatchEvent(new CustomEvent('mcs-listening', { detail: { source: open.id, title: open.title, seconds, need, done, opened: done ? codex.unlock(open.key) : undefined, ...status } }));
  }

  function start(source, control, weight, position = 0) {
    close();
    stopped = null;
    wires = new AbortController();
    open = source;
    automatic = weight !== undefined;
    blend = weight ?? 1;
    mixGain = automatic ? 0 : 1;
    const inline = control.isConnected && control.closest("[data-inline-video]");
    staysInView = !!(inline || actions.contains(control) || foreground.staysInView);
    if (!automatic) own(source);
    launcher = control;
    scrubbing = false;
    lastReport = -Infinity;
    const bounds = new URLSearchParams(source.provider === 'youtube' ? source.ref.split('?')[1] : undefined);
    const start = Number(bounds.get('start')), end = Number(bounds.get('end'));
    const priorCounters = source.priorRefs?.split(' ').map(ref => 'embed:' + ref) ?? [];
    state = { playing: false, requested: true, start, end, position: position || start, duration: 0, error: false, priorCounters };
    deck.toggleAttribute('data-youtube', source.provider === 'youtube');
    original.href = source.page;
    const address = new URL(location.href);
    address.searchParams.set('decodificado', 'todo');
    const node = playlist.get(source.id)?.dataset.nodeId;
    if (node) {
      for (const key of ['file', 'relation', 'event', 'aislar', 'nodo']) address.searchParams.delete(key);
      address.searchParams.set('node', node);
    }
    reading.href = address.href;
    edition.hidden = !source.edition;
    if (source.edition) {
      edition.href = source.edition;
      edition.textContent = source.editionLabel ?? 'Edición en Bandcamp';
    }
    for (const key of Object.keys(fields)) fields[key].textContent = source[key];
    const creditEdition = $('experience-edition');
    if (creditEdition) {
      creditEdition.hidden = !source.edition;
      if (source.edition) {
        creditEdition.href = source.edition;
        creditEdition.textContent = source.editionLabel ?? 'Edición en Bandcamp';
      }
    }
    if (creditOriginal) {
      creditOriginal.hidden = !source.page;
      if (source.page) creditOriginal.href = source.page;
    }
    if (source.cover) {
      cover.src = source.cover;
      cover.alt = 'Imagen de referencia de «' + source.title + '»';
    }
    cover.hidden = !source.cover;
    const dialog = info.closest('dialog');
    if (inline) { dropSpare(); inline.append(deck); }
    deck.hidden = false;
    dockTransport();
    host.hidden = source.provider === 'media';
    signal(true);
    $('experience-now-text').textContent = source.title + ' · ' + source.artist;
    track(source.id, source.version, true, source.key || source.id);
    paintTransport();
    if (!inline && dialog?.matches(':modal')) info.parentElement.scrollTop = 0;
    if (source.provider === 'media') {
      const audio = player = speaker;
      audio.preload = 'metadata';
      audio.src = source.player;
      if (position) {
        const seek = () => { if (player === audio) try { audio.currentTime = position; } catch { /* rango pendiente */ } };
        if (audio.readyState >= 1) seek();
        else audio.addEventListener('loadedmetadata', seek, { once: true, signal: wires.signal });
      }
      level();
      const sync = (event) => {
        const audio = event.target;
        if (audio !== voice()) return;
        const playing = !audio.paused && !audio.ended && !audio.seeking && audio.readyState >= 3 &&
          !['waiting', 'loadedmetadata', 'stalled'].includes(event.type);
        if (event.type === 'pause' && !audio.ended && !audio.seeking) state.requested = false;
        if (audio.ended) { state.requested = false; park(); }
        update(playing, audio.currentTime, audio.duration);
        if (state.playing && !audio.seeking && audio.readyState >= 3) sample(audio.currentTime, audio.playbackRate, !audio.muted && !!audio.volume);
        else if (playing) stopSample();
      };
      for (const part of [audio, relay]) for (const event of ['loadedmetadata', 'playing', 'pause', 'ended', 'seeking', 'seeked', 'timeupdate', 'waiting', 'stalled'])
        part.addEventListener(event, sync, { signal: wires.signal });
      // con la cabecera ya leída, la espera sigue mientras lleguen datos
      audio.addEventListener('progress', () => { if (state.requested && !state.playing && !state.cut && !open.cut) watch(); }, { signal: wires.signal });
      for (const event of ['loadeddata', 'canplay']) audio.addEventListener(event, joinWhole, { signal: wires.signal });
      audio.addEventListener('error', () => { if (audio.src && !state.cancelStart && !state.cut && !playCut()) unavailable('media'); }, { signal: wires.signal });
      relay.addEventListener('error', () => { if (state.cut && relay.src && !state.cancelStart) dropCut(); }, { signal: wires.signal });
      host.append(audio);
      waitForPlayback();
      playAudio(audio);
      return shown(inline);
    }
    if (spare) reuseFrame();
    else buildFrame(position);
    waitForPlayback();
    shown(inline);
  }

  function shown(inline) {
    if (inline) play.focus({ preventScroll: true });
    paint();
  }

  // El mismo reproductor, con otro video. Si la plataforma no lo acepta así, se pide uno nuevo.
  function reuseFrame() {
    player = spare;
    spare = null;
    player.hidden = false;
    player.title = open.title + ' · ' + open.platform;
    frameOrigin = new URL(player.src).origin;
    state.reused = state.stale = true;
    send('loadVideoById', [{ videoId: open.ref.split('?')[0], startSeconds: state.position || 0, endSeconds: state.end || undefined }]);
    level();
  }
  function freshFrame() {
    player.remove();
    state.reused = state.stale = false;
    state.reportedState = undefined;
    buildFrame(state.position > state.start ? state.position : 0);
    waitForPlayback();
  }

  function buildFrame(position = 0) {
    const source = open, frame = player = document.createElement('iframe');
    const url = new URL(source.player);
    url.searchParams.set('origin', location.origin);
    if (position) url.searchParams.set('start', Math.floor(position));
    frame.src = url.href;
    frameOrigin = url.origin;
    frame.title = source.title + ' · ' + source.platform;
    frame.allow = 'autoplay; encrypted-media; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.onload = () => {
      if (player !== frame) return;
      frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'mcs', channel: 'widget' }), frameOrigin);
      for (const event of ['onError', 'onAutoplayBlocked']) send('addEventListener', [event]);
      level();
    };
    host.append(frame);
  }

  function level() { if (open) gain(volume() * mixGain); lamps(); }
  // los parlantes se encienden con lo que suena y su volumen
  function lamps() { speakers.style.setProperty('--speaker-level', open && state.playing && !state.muted ? (volumeControl.value / 100).toFixed(2) : '0'); }

  addEventListener('message', event => {
    if (!open || open.provider === 'media' || event.source !== player?.contentWindow || event.origin !== frameOrigin) return;
    let payload;
    try { payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data; } catch { return; }
    if (payload?.event === 'onError') return unavailable({ 100: 'missing', 101: 'blocked', 150: 'blocked', 153: 'blocked' }[payload.info] ?? 'player');
    if (payload?.event === 'onAutoplayBlocked') return blocked();
    const data = payload?.info;
    if (!data) return;
    // lo que el reproductor reutilizado aún dice del video anterior no es de esta señal
    if (state.stale && (data.playerState === undefined || data.playerState === 2 || data.playerState === 0)) return;
    state.stale = false;
    if (data.playerState === -1 && state.requested && state.reportedState !== -1) {
      const waiting = player;
      clearTimeout(gate);
      gate = setTimeout(() => { if (player === waiting && state.requested && !state.playing) blocked('maybe'); }, 3000);
    } else if (data.playerState > 0) clearTimeout(gate);
    const playing = typeof data.playerState === 'number' ? data.playerState === 1 : state.playing;
    if ((data.playerState === 0 || data.playerState === 2) && state.playing) { state.requested = false; park(); }
    if (!state.playing && playing) level();
    update(playing, data.currentTime, data.duration);
    state.rate = data.playbackRate ?? state.rate;
    state.muted = data.muted ?? state.muted;
    state.volume = data.volume ?? state.volume;
    const audible = !state.muted && state.volume !== 0;
    if (data.playerState !== undefined && data.playerState !== state.reportedState) {
      state.reportedState = data.playerState;
      if (data.playerState === 0 || data.playerState === 2) reportStandalone(performance.now(), { paused: true, ended: data.playerState === 0 });
    }
    if (state.playing && typeof data.currentTime === 'number' && state.position >= state.start) sample(state.position, state.rate ?? 1, audible);
  });

  function selectTrack(control) {
    const source = sources.get(control.dataset.readerVideo);
    if (!source) return;
    if (open === source && control.closest('[data-inline-video]')?.contains(deck)) close(true);
    else if (open === source && !automatic) toggle();
    else start(source, control);
  }
  document.addEventListener('mcs-play-request', ({ detail }) => selectTrack(detail));
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-reader-video]');
    if (!control || event.defaultPrevented && !control.matches('[data-world-link],[data-code-link]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (sources.has(control.dataset.readerVideo)) event.preventDefault();
    selectTrack(control);
  });
  volumeControl.addEventListener('input', level);
  document.addEventListener('mcs-track', ({ detail }) => {
    if (detail.external) return;
    current = detail.key;
    if (!open) paint();
  });
  document.addEventListener('mcs-external-transport', event => {
    if (open) toggle();
    else {
      const source = sources.get(current) ?? [...sources.values()].find(s => s.key === current);
      if (!source) return;
      const position = stopped?.source === source ? stopped.position : 0;
      foreground.inPlace(() => start(source, master, undefined, position));
    }
    event.preventDefault();
  });
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-section-audio]');
    const source = control && sources.get(control.dataset.sectionAudio);
    if (!source) return;
    foreground.inPlace(() => {
      if (source === open) toggle();
      else start(source, control);
    });
  });
  document.addEventListener('mcs-undock', () => {
    if (deck.parentElement === deckHost) return;
    if (deckHost.moveBefore) deckHost.moveBefore(deck, deckHost.firstChild);
    else deckHost.prepend(deck);
    dockTransport();
  });
  // Con la pestaña oculta la señal sigue y la cuenta se detiene; al volver se dice
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSample();
      hiddenAt = open && state.playing && !codex.hasKey(keyOf(open)) ? performance.now() : 0;
    } else if (hiddenAt) {
      if (open && performance.now() - hiddenAt > 3000) document.dispatchEvent(new CustomEvent('mcs-listening-gap', { detail: { id: open.id, title: open.title } }));
      hiddenAt = 0;
    }
  });
  // al volver por el historial, «Reproducir» la retoma donde iba
  addEventListener('pagehide', () => { close(false, true); dropSpare(); });
  window.NavigatorEmbeds = { snapshot: () => ({ open: open?.ref ?? null, provider: open?.provider ?? null, playing: !!open && state.playing, phase: open ? state.phase : null, wait: open && state.blocked || null, current }) };
  return {
    follow(id, weight, explicit) {
      const source = sources.get(id);
      if (foreground.active) return;
      if (automatic && source && open === source) {
        if (Math.abs(blend - weight) < .08 && !explicit) return;
        blend = weight;
        if (state.playing) glide(blend);
        return;
      }
      const change = () => source ? start(source, master, weight) : close();
      if (open && automatic && state.playing) glide(0, change);
      else change();
    },
  };
}
