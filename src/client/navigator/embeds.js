import { compactConsole } from "./layout";
import { playbackMeter } from './playback-meter.js';
// El mismo transporte viaja con el video al Lector. Solo una fuente toma el sonido de la consola.
import { foreground } from './foreground';
import { playbackState } from './section-playback.js';
import { readingSample, passReading, isSatisfied, isPassed } from './reader-clock.js';
import * as codex from './codex.js';
import { EMBED_SHARE, EMBED_MAX_SECONDS } from '../../domain/listening-thresholds';

const PHASE_SR = {
  on: ' (reproduciendo)',
  load: ' (cargando)',
  hold: ' (en pausa)',
  tap: ' (espera toque)',
  fail: ' (no disponible)',
};

function silentWavUrl() {
  const buf = new ArrayBuffer(45), v = new DataView(buf);
  const put = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  put(0, 'RIFF'); v.setUint32(4, 37, true); put(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  put(36, 'data'); v.setUint32(40, 1, true); v.setUint8(44, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

export function embeds() {
  const $ = id => document.getElementById(id);
  const deck = $('xp-external-controls'), host = $('xp-external-player'), info = $('experience-info');
  const deckHost = $('mc-signal-deck') ?? info;
  const creditOriginal = $('mc-credit-original');
  const fields = { title: $('experience-song'), artist: $('experience-artist'), release: $('experience-release'), year: $('experience-year') };
  const speakers = document.querySelector('.mc-speakers');
  const cover = $('experience-cover'), master = $('experience-sound'), volumeControl = $('experience-volume');
  const muteButton = $('xp-mute');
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
  const trimOf = (source, isCut) => {
    const value = Number(isCut ? source?.cutTrim : source?.trim);
    return Number.isFinite(value) && value > 0 ? Math.min(1, value) : 1;
  };
  const originOf = source => new URL(source.player).origin;
  const videoIdOf = source => source.ref.split('?')[0];

  // Añadir derechos y aviso de corte local dinámicamente dentro de #mc-audio-dialog
  const audioDialog = $('mc-audio-dialog');
  const creditHost = audioDialog?.querySelector('.xp-meta') ?? info?.querySelector('.xp-meta');
  const rightsNote = creditHost?.querySelector('[data-audio-rights]') ?? (() => {
    if (!creditHost) return null;
    const p = document.createElement('p');
    p.setAttribute('data-audio-rights', '');
    p.hidden = true;
    creditHost.insertBefore(p, creditHost.querySelector('.xp-credit-links'));
    return p;
  })();
  const cutNote = creditHost?.querySelector('[data-audio-cut]') ?? (() => {
    if (!creditHost) return null;
    const p = document.createElement('p');
    p.setAttribute('data-audio-cut', '');
    p.hidden = true;
    creditHost.insertBefore(p, creditHost.querySelector('.xp-credit-links'));
    return p;
  })();
  function paintCreditMeta(source, inCut = false) {
    if (rightsNote) {
      const text = source?.rights ?? '';
      rightsNote.textContent = text;
      rightsNote.hidden = !text;
    }
    if (cutNote) {
      cutNote.textContent = inCut ? said.cut : '';
      cutNote.hidden = !inCut;
    }
  }

  let open, player, launcher, current, frameOrigin, state, scrubbing, lastReport;
  let startup, slow, staysInView;
  // Cada origen de YouTube (`youtube-nocookie.com` vs `youtube.com`) conserva su propio reproductor en reserva tras
  // el primer toque, evitando forzar un segundo toque en Safari al cambiar de origen.
  let gated = false, gate, stall, stopped, wires, hiddenAt, passing;
  const spares = new Map();
  let joinTimer = 0, joinController = null, fadeRaf = 0;
  let lastVolume = Number(volumeControl.value) || 80;
  const speaker = document.createElement('audio'), relay = document.createElement('audio');
  const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];
  // Desbloqueo de speaker/relay en WebKit/iOS mediante Blob WAV silencioso en el primer gesto real
  const bless = event => {
    if (!event.isTrusted) return;
    for (const type of GESTURES) removeEventListener(type, bless, true);
    const targets = [speaker, relay].filter(audio => audio !== player && !audio.getAttribute('src'));
    if (!targets.length) return;
    if (typeof URL.createObjectURL !== 'function') {
      for (const audio of targets) audio.load();
      return;
    }
    const url = silentWavUrl();
    let pending = targets.length;
    const release = () => { if (--pending === 0) URL.revokeObjectURL(url); };
    for (const audio of targets) {
      audio.muted = true;
      audio.src = url;
      const done = () => {
        if (audio !== player && audio.src === url) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
          audio.muted = !volume();
        }
        release();
      };
      const attempt = audio.play();
      if (attempt && typeof attempt.then === 'function') attempt.then(done, done);
      else done();
    }
  };
  for (const type of GESTURES) addEventListener(type, bless, true);
  relay.loop = true;
  relay.preload = 'none';
  const voice = () => state.cut ? relay : player;
  const send = (func, args = []) => player?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), frameOrigin);
  const signal = on => document.dispatchEvent(new CustomEvent('mcs-embed', { detail: { on, key: on ? open.key : undefined } }));
  const track = (key, version, external = false, listeningKey = key) => document.dispatchEvent(new CustomEvent('mcs-track', { detail: { key, version, external, listeningKey } }));
  const format = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');

  function cancelFade() {
    if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = 0; }
  }
  // Micro-fade suave (40–60 ms sobre .volume en escritorio, sin AudioContext)
  function fadeVolume(audio, from, to, ms = 48, done) {
    cancelFade();
    const clampedTo = Math.min(1, Math.max(0, to));
    if (document.hidden || Math.abs(clampedTo - from) < 0.005) {
      audio.volume = clampedTo;
      done?.();
      return;
    }
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / ms);
      audio.volume = Math.min(1, Math.max(0, from + (clampedTo - from) * k));
      if (k < 1) fadeRaf = requestAnimationFrame(tick);
      else { fadeRaf = 0; done?.(); }
    };
    fadeRaf = requestAnimationFrame(tick);
  }

  // Botón de silencio rápido (#xp-mute) + atajo de teclado M
  function syncMuteUi() {
    const pct = Number(volumeControl.value);
    const muted = pct === 0;
    if (!muted) lastVolume = pct;
    if (!muteButton) return;
    muteButton.setAttribute('aria-pressed', String(muted));
    muteButton.setAttribute('aria-label', muted ? 'Activar sonido de la señal' : 'Silenciar señal');
    muteButton.title = muted ? 'Activar sonido (M)' : 'Silenciar señal (M)';
  }
  function toggleMute() {
    const muted = Number(volumeControl.value) === 0;
    const next = muted ? (lastVolume > 0 ? lastVolume : 80) : 0;
    if (!muted) lastVolume = Number(volumeControl.value) || 80;
    volumeControl.value = String(next);
    volumeControl.dispatchEvent(new Event('input', { bubbles: true }));
    syncMuteUi();
  }
  muteButton?.addEventListener('click', toggleMute);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key !== 'm' && event.key !== 'M') return;
    const target = event.target;
    if (target && (target.matches?.('input, textarea, select, [contenteditable]') || target.isContentEditable)) return;
    if (document.querySelector('dialog:modal')) return;
    event.preventDefault();
    toggleMute();
  });

  function setRowState(row, phase) {
    if (!row) return;
    if (phase) row.setAttribute('data-playing', phase);
    else row.removeAttribute('data-playing');
    const sr = row.querySelector('.xp-row-state');
    if (sr) sr.textContent = phase ? (PHASE_SR[phase] ?? '') : '';
  }

  // Lo que de verdad pasa con la señal. La fila, la Bitácora y el recorrido leen de aquí.
  function announce(phase, stuck) {
    if (state.phase === phase && state.toldStuck === stuck) return;
    state.phase = phase;
    state.toldStuck = stuck;
    setRowState(playlist.get(open.id), phase);
    document.dispatchEvent(new CustomEvent('mcs-signal-state', { detail: { phase, id: open.id, title: open.title, wait: state.blocked || undefined, stuck: stuck || undefined, reason: said[state.error || stuck && 'stuck' || state.blocked] ?? (state.cut ? said.cut : undefined) } }));
  }
  // La llave que guarda la señal: la de su etapa en una versión, o la suya si es una voz o el código
  const keyOf = source => { const row = playlist.get(source.id); return source.version ? row?.dataset.listeningKey ?? row?.dataset.key : source.key; };
  const alreadyPassed = source => {
    if (!source) return false;
    return codex.hasKey(keyOf(source)) || isPassed(source.id) || playlist.get(source.id)?.dataset.heard === 'p';
  };
  // Usar voice().src para reflejar el corte local si es lo que está tardando
  const waitingFor = () => {
    if (open.provider !== 'media') return open.platform;
    try { return new URL(voice().src || player.src, location.href).host; } catch { return open.platform; }
  };

  // Integración Media Session API
  function syncMediaSession() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (!open) {
      navigator.mediaSession.playbackState = 'none';
      return;
    }
    if (typeof MediaMetadata === 'function') {
      const artwork = open.cover ? [{ src: new URL(open.cover, location.href).href, type: 'image/webp' }] : [];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: open.title || '',
        artist: open.artist || '',
        album: open.release || 'Medallo City Navigator',
        artwork,
      });
    }
    navigator.mediaSession.playbackState = state.playing ? 'playing' : 'paused';
    if (state.duration > 0 && typeof navigator.mediaSession.setPositionState === 'function') {
      try {
        navigator.mediaSession.setPositionState({
          duration: state.duration,
          playbackRate: state.rate || 1,
          position: Math.min(state.duration, Math.max(0, state.position || 0)),
        });
      } catch { /* posición fuera de rango durante carga */ }
    }
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    const bindAction = (action, handler) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* acción no soportada */ }
    };
    bindAction('play', () => {
      if (open && !state.playing) begin();
      else if (!open) document.dispatchEvent(new Event('mcs-external-transport', { cancelable: true }));
    });
    bindAction('pause', () => { if (open && (state.playing || state.requested)) halt(); });
    bindAction('previoustrack', () => $('mc-prev')?.click());
    bindAction('nexttrack', () => $('mc-next')?.click());
    bindAction('seekto', details => {
      if (!open || !Number.isFinite(details?.seekTime)) return;
      const limit = state.end || state.duration || details.seekTime;
      const pos = Math.max(state.start || 0, Math.min(limit, details.seekTime));
      stopSample();
      if (open.provider === 'media') voice().currentTime = pos;
      else send('seekTo', [pos, true]);
      state.position = pos;
      paintTransport();
    });
  }

  function paintTransport() {
    const { playing, position, error, start, end } = state;
    // el toque no bastó, o nadie puede darlo: el video sigue a la vista y aparecen las otras salidas
    const stuck = !!state.blocked && !!state.stuck, trouble = error || stuck && 'stuck';
    const duration = end || state.duration;
    playbackState(open.id, playing, !playing && !!state.requested);
    const row = playlist.get(open.id);
    if (row?.matches('[data-voice]')) row.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'Pausar la señal' : state.requested ? 'Cancelar la carga' : 'Reproducir la señal';
    const net = state.blocked
      ? said[state.blocked]
      : playing
        ? state.cut ? 'Suena un corte' : state.ytMuted ? 'Video en silencio' : 'En reproducción'
        : error
          ? 'Señal no disponible'
          : state.requested
            ? state.slow ? 'Esperando a ' + waitingFor() + '…' : 'Cargando la señal…'
            : 'En pausa';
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
    transport.toggleAttribute('data-sounding', playing && !state.cut && !state.ytMuted);
    paintCreditMeta(open, !!state.cut);
    lamps();
    if (state.shown !== trouble) {
      state.shown = trouble;
      failure.hidden = !trouble;
      host.hidden = !!error || open.provider === 'media';
      reason.textContent = said[trouble] ?? '';
      skip.hidden = !trouble || alreadyPassed(open);
    } else if (trouble && !skip.hidden && alreadyPassed(open)) {
      skip.hidden = true;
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
    // Reflejar el estado `stuck` en el encabezado flotante
    host.dataset.said = said[state.stuck ? 'stuck' : state.blocked];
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

  // Trim separado para pista principal y corte local; mute explícito a 0% (iOS) y unMute en YouTube
  function gain(g) {
    const pct = Math.round(Number(volumeControl.value));
    if (open.provider === 'youtube') {
      if (pct === 0) {
        send('mute');
      } else {
        if (state.muted) send('unMute');
        send('setVolume', [pct]);
      }
    } else {
      const muted = pct === 0;
      speaker.muted = state.cut || state.joining ? true : muted;
      relay.muted = muted;
      speaker.volume = Math.min(1, Math.max(0, g * trimOf(open, false)));
      relay.volume = Math.min(1, Math.max(0, g * trimOf(open, true)));
    }
  }

  function update(playing, position = state.position, duration = state.duration) {
    if (playing && state.cancelStart) { pausePlayer(); return; }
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
      if (foreground.resume) foreground.inPlace(() => own(open));
    }
    else if (!state.requested) { clearTimeout(startup); stopSample(); }
    else stopSample();
    paintTransport();
    syncMediaSession();
  }

  function park() {
    if (!foreground.active) return;
    const source = open;
    const rawPos = open.provider === 'media' && !state.cut ? player.currentTime : state.position;
    const atEnd = state.duration > 0 && rawPos >= state.duration - 1.5;
    const position = atEnd ? 0 : rawPos;
    const pausedPlayer = player;
    foreground.pause(() => {
      if (pausedPlayer === player) toggle();
      else start(source, playlist.get(source.id) ?? master, position);
    });
  }

  function pausePlayer(soft = false) {
    cancelFade();
    if (open.provider === 'media') {
      const activeAudio = voice();
      if (soft && !activeAudio.paused && !activeAudio.muted && activeAudio.volume > 0.01) {
        const target = activeAudio, from = target.volume;
        fadeVolume(target, from, 0, 45, () => {
          target.pause();
          target.volume = from;
        });
        if (target !== player) player.pause();
        if (target !== relay) relay.pause();
        return;
      }
      player.pause();
      relay.pause();
    } else send('pauseVideo');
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
    if (open.provider !== 'media') document.dispatchEvent(new Event('mcs-tap-video'));
  }

  function halt() {
    clearTimeout(startup);
    clearTimeout(gate);
    state.blocked = false;
    state.cancelStart = true;
    state.requested = false;
    pausePlayer(true);
    park();
    update(false);
    lamps();
    document.dispatchEvent(new CustomEvent('mcs-media-toggle', { detail: false }));
  }

  // Tras falla no usar park() con begin() sobre el reproductor muerto; limpiar foreground para que Play reintente
  // vía toggle() -> again()
  function unavailable(cause = 'timeout') {
    if (state.reused) return freshFrame();
    clearTimeout(startup);
    clearTimeout(gate);
    state.blocked = false;
    state.requested = false;
    foreground.clear();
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
    if (!open?.cut || state.cut || state.noCut) return false;
    cancelFade();
    stopSample();
    state.cut = true;
    state.position = state.duration = 0;
    state.playing = false;
    player.muted = true;
    relay.muted = Number(volumeControl.value) === 0;
    relay.src = open.cut;
    level();
    player.replaceWith(relay);
    waitForPlayback();
    playAudio(relay);
    if (player.readyState >= 2 && !player.error) joinWhole();
    return true;
  }

  // Tampoco llegó el corte: queda la grabación entera, si todavía viene en camino
  function dropCut() {
    cancelFade();
    clearTimeout(joinTimer);
    joinController?.abort();
    joinController = null;
    state.joining = false;
    player.muted = Number(volumeControl.value) === 0;
    if (player.error) return unavailable('media');
    state.cut = false;
    state.noCut = true;
    relay.pause();
    relay.replaceWith(player);
    level();
    waitForPlayback();
    playAudio(player);
  }

  // Llegó entera: entra en el mismo lugar de la grabación donde va el corte, sin silencio entre las dos
  function joinWhole() {
    const audio = player;
    if (!open || !state.cut || state.joining || audio.error || !Number.isFinite(audio.duration) || !audio.duration) return;
    state.joining = true;
    audio.muted = true;
    joinController?.abort();
    joinController = new AbortController();
    const signalJoin = joinController.signal;
    const want = () => Math.min((Number(open.cutFrom) || 0) + (Number.isFinite(relay.currentTime) ? relay.currentTime : 0), Math.max(0, audio.duration - 1));
    let adjusted = false;
    clearTimeout(joinTimer);
    joinTimer = setTimeout(() => {
      if (state.joining && player === audio) {
        state.joining = false;
        joinController?.abort();
        joinController = null;
      }
    }, 10000);
    const enter = () => {
      if (!open || player !== audio || !state.cut || audio.seeking || audio.readyState < 3) return;
      const expected = want();
      // Si el seek de archive.org tardó y `relay` avanzó más de 1,5 s, reajustar una vez antes de entrar
      if (!adjusted && Math.abs(audio.currentTime - expected) > 1.5 && expected < audio.duration - 1.5) {
        adjusted = true;
        try { audio.currentTime = Math.min(expected + .2, Math.max(0, audio.duration - 1)); return; } catch { /* continuar */ }
      }
      clearTimeout(joinTimer);
      joinController?.abort();
      joinController = null;
      const paused = relay.paused;
      const targetVol = volume() * trimOf(open, false);
      const finishSwap = () => {
        if (!open || player !== audio) return;
        state.cut = state.joining = false;
        stopSample();
        relay.pause();
        relay.replaceWith(audio);
        audio.muted = Number(volumeControl.value) === 0;
        if (paused) {
          audio.pause();
          level();
        } else {
          if (targetVol > 0.02 && !audio.muted) audio.volume = 0.02;
          else level();
        }
        update(!paused, audio.currentTime, audio.duration);
        if (!paused) {
          playAudio(audio);
          if (targetVol > 0.02 && !audio.muted) fadeVolume(audio, 0.02, targetVol, 50);
        }
      };
      if (!paused && !relay.muted && relay.volume > 0.01) fadeVolume(relay, relay.volume, 0, 40, finishSwap);
      else finishSwap();
    };
    for (const event of ['seeked', 'canplay']) audio.addEventListener(event, enter, { signal: signalJoin });
    try {
      audio.currentTime = Math.min(want() + .3, Math.max(0, audio.duration - 1));
    } catch {
      clearTimeout(joinTimer);
      joinController?.abort();
      joinController = null;
      state.joining = false;
    }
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
    cancelFade();
    foreground.inPlace(() => own(open));
    level();
    waitForPlayback();
    if (open.provider === 'media') {
      const target = voice();
      const targetVol = volume() * trimOf(open, !!state.cut);
      if (targetVol > 0.02 && !target.muted) {
        target.volume = 0.02;
        playAudio(target);
        fadeVolume(target, 0.02, targetVol, 48);
      } else playAudio(target);
    }
    else send('playVideo');
  }

  function toggle() {
    if (state.error) return again();
    if (!state.requested) return begin();
    halt();
  }

  // Un reproductor que falló no vuelve con otra orden: se pide de nuevo.
  function again() {
    const atEnd = state.duration > 0 && state.position >= state.duration - 1.5;
    const position = !atEnd && state.position > state.start ? state.position : 0;
    foreground.inPlace(() => start(open, launcher, position));
  }
  function keepFocus(action) {
    const held = failure.contains(document.activeElement);
    action();
    const now = document.activeElement;
    if (held && (now === document.body || !now?.getClientRects().length)) (play.getClientRects().length ? play : master).focus({ preventScroll: true });
  }
  $('xp-retry').onclick = () => keepFocus(again);
  // Abre lo que guarda la señal y la deja anotada como no oída; cancela si excede 5 s offline
  skip.onclick = async () => {
    const source = open;
    if (passing === source) return;
    passing = source;
    const controller = new AbortController();
    let timedOut = false;
    const unsaved = () => { if (open === source && state.shown) reason.textContent = said.unsaved; };
    const late = setTimeout(() => {
      timedOut = true;
      controller.abort();
      if (passing === source) passing = null;
      unsaved();
    }, 5000);
    const opened = source.version
      ? await passReading(source.id, controller.signal)
      : (codex.unlock(source.key, true) ? ['version-' + source.id] : null);
    clearTimeout(late);
    if (passing === source) passing = null;
    // Si no se pudo guardar o excedió el plazo, no se dice que quedó anotada
    if (timedOut || !opened) return unsaved();
    const ready = opened.includes('version-' + source.id);
    document.dispatchEvent(new CustomEvent('mcs-signal-state', { detail: { phase: 'pass', id: source.id, title: source.title } }));
    if (open !== source || !state.shown) return;
    reason.textContent = said[ready ? 'passed' : 'queued'];
    keepFocus(() => { skip.hidden = true; });
  };

  play.onclick = toggle;
  deck.querySelector('.xp-embed-close').onclick = () => close(true);
  // Limpiar scrubbing sin setPointerCapture problemático en WebKit/iOS
  seek.onpointerdown = () => { scrubbing = true; };
  seek.onpointerup = () => { scrubbing = false; if (open) paintTransport(); };
  seek.onpointercancel = () => { scrubbing = false; if (open) paintTransport(); };
  seek.oninput = () => paintTime(seek.valueAsNumber);
  seek.onchange = () => {
    scrubbing = false;
    if (!open) return;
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
    cancelFade();
    clearTimeout(startup);
    clearTimeout(slow);
    clearTimeout(gate);
    clearTimeout(stall);
    clearTimeout(joinTimer);
    joinController?.abort();
    joinController = null;
    wires.abort();
    // «Reproducir» retoma donde iba, o vuelve a 0 si la señal ya llegó al final
    const atEnd = state.duration > 0 && state.position >= state.duration - 1.5;
    stopped = keep ? { source: open, position: state.cut || atEnd ? 0 : state.position } : null;
    if (keep) current = open.id;
    stopSample();
    const was = open, previous = player;
    // Limpiar foreground siempre en close() para no dejar foreground.resume huérfano tras pausa/pagehide
    foreground.clear();
    if (restore) document.dispatchEvent(new CustomEvent('mcs-media-toggle', { detail: false }));
    open = player = null;
    lamps();
    playbackState();
    syncMediaSession();
    if (was.provider === 'media') for (const audio of [previous, relay]) {
      audio.pause();
      audio.muted = false;
      if (audio.src) { audio.removeAttribute('src'); audio.load(); }
      audio.remove();
    }
    // El reproductor que ya recibió su toque espera por su origen, en pausa y sin verse, a la siguiente señal de ese
    // origen
    if (!restore && gated && was.provider === 'youtube' && state.played && deck.parentElement === deckHost) {
      previous.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), frameOrigin);
      previous.hidden = true;
      const old = spares.get(frameOrigin);
      if (old && old !== previous) old.remove();
      spares.set(frameOrigin, previous);
    } else previous.remove();
    if (restore) dropSpare();
    const row = playlist.get(was.id);
    setRowState(row, '');
    if (row?.matches('[data-voice]')) row.setAttribute('aria-pressed', 'false');
    deck.hidden = host.hidden = failure.hidden = true;
    deck.removeAttribute('data-tap');
    placeVideo();
    paintCreditMeta(sources.get(current), false);
    if (deck.parentElement !== deckHost) deckHost.prepend(deck);
    dockTransport();
    signal(false);
    track(current);
    if (restore) (launcher?.isConnected && launcher.getClientRects().length ? launcher : master).focus({ preventScroll: true });
    paint();
  }

  function dropSpare() {
    for (const frame of spares.values()) frame.remove();
    spares.clear();
  }

  function stopSample() {
    readingSample(null, 0);
    if (state) state.sample = null;
  }

  function sample(position, rate = 1, audible = true) {
    if (document.hidden || !volume() || !audible || !Number.isFinite(position)) return stopSample();
    if (!isSatisfied(open.id)) readingSample(open.id, position, rate);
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
    document.dispatchEvent(new CustomEvent('mcs-listening', { detail: { id: open.id, source: open.id, title: open.title, seconds, need, done, opened: done ? codex.unlock(open.key) : undefined, ...status } }));
  }

  function start(source, control, position = 0) {
    close();
    stopped = null;
    wires = new AbortController();
    open = source;
    const inline = control.isConnected && control.closest("[data-inline-video]");
    staysInView = !!(inline || actions.contains(control) || foreground.staysInView);
    own(source);
    launcher = control;
    scrubbing = false;
    lastReport = -Infinity;
    const bounds = new URLSearchParams(source.provider === 'youtube' ? source.ref.split('?')[1] : undefined);
    const startAt = Number(bounds.get('start')), end = Number(bounds.get('end'));
    const priorCounters = source.priorRefs?.split(' ').map(ref => 'embed:' + ref) ?? [];
    state = { playing: false, requested: true, start: startAt, end, position: position || startAt, duration: 0, error: false, priorCounters, expectedVideoId: source.provider === 'youtube' ? videoIdOf(source) : undefined };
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
    paintCreditMeta(source, false);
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
    // Emitir la llave real de decodificación (`keyOf(source)`) en lugar de `pista:<id>`
    track(source.id, source.version, true, keyOf(source) || source.key || source.id);
    paintTransport();
    syncMediaSession();
    if (!inline && dialog?.matches(':modal')) info.parentElement.scrollTop = 0;
    if (source.provider === 'media') {
      const audio = player = speaker;
      audio.preload = 'metadata';
      audio.src = source.player;
      if (position) {
        const seekTo = () => { if (player === audio) try { audio.currentTime = position; } catch { /* rango pendiente */ } };
        if (audio.readyState >= 1) seekTo();
        else audio.addEventListener('loadedmetadata', seekTo, { once: true, signal: wires.signal });
      }
      level();
      const sync = (event) => {
        const audio = event.target;
        if (audio !== voice()) return;
        const playing = !audio.paused && !audio.ended && !audio.seeking && audio.readyState >= 3 &&
          !['waiting', 'loadedmetadata', 'stalled'].includes(event.type);
        if (event.type === 'pause' && !audio.ended && !audio.seeking) state.requested = false;
        if (audio.ended) {
          // Acreditar el último tramo hasta duration antes de cerrar el reloj
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            sample(audio.duration, audio.playbackRate || 1, !audio.muted && !!volume());
          }
          state.requested = false;
          park();
        }
        update(playing, audio.currentTime, audio.duration);
        if (state.playing && !audio.seeking && audio.readyState >= 3) sample(audio.currentTime, audio.playbackRate, !audio.muted && !!volume());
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
    const wantedOrigin = originOf(source);
    if (spares.has(wantedOrigin)) reuseFrame(wantedOrigin);
    else buildFrame(position);
    waitForPlayback();
    shown(inline);
  }

  function shown(inline) {
    if (inline) play.focus({ preventScroll: true });
    paint();
  }

  // El mismo reproductor del mismo origen, con otro video. Si la plataforma no lo acepta así, se pide uno nuevo.
  function reuseFrame(origin) {
    player = spares.get(origin);
    spares.delete(origin);
    player.hidden = false;
    player.title = open.title + ' · ' + open.platform;
    frameOrigin = origin;
    state.reused = state.stale = true;
    state.expectedVideoId = videoIdOf(open);
    send('loadVideoById', [{ videoId: state.expectedVideoId, startSeconds: state.position || 0, endSeconds: state.end || undefined }]);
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

  function level() {
    syncMuteUi();
    if (open) gain(volume());
    lamps();
  }
  // los parlantes se encienden con lo que suena y su volumen
  function lamps() { speakers.style.setProperty('--speaker-level', open && state.playing && !state.muted && Number(volumeControl.value) > 0 ? (volumeControl.value / 100).toFixed(2) : '0'); }

  addEventListener('message', event => {
    if (!open || open.provider === 'media' || event.source !== player?.contentWindow || event.origin !== frameOrigin) return;
    let payload;
    try { payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data; } catch { return; }
    if (payload?.event === 'onError') return unavailable({ 100: 'missing', 101: 'blocked', 150: 'blocked', 153: 'blocked' }[payload.info] ?? 'player');
    if (payload?.event === 'onAutoplayBlocked') return blocked();
    const data = payload?.info;
    if (!data) return;
    // Descartar mensajes de otro video_id o rezagados (incluido playerState === 1) del video previo
    const incomingId = data.videoData?.video_id;
    if (incomingId && state.expectedVideoId && incomingId !== state.expectedVideoId) return;
    if (state.stale) {
      const confirmed = incomingId && incomingId === state.expectedVideoId;
      if (!confirmed && data.playerState !== -1 && data.playerState !== 3) return;
      state.stale = false;
    }
    if (data.playerState === -1 && state.requested && state.reportedState !== -1) {
      const waiting = player;
      clearTimeout(gate);
      gate = setTimeout(() => { if (player === waiting && state.requested && !state.playing) blocked('maybe'); }, 3000);
    } else if (data.playerState > 0) clearTimeout(gate);
    const playing = typeof data.playerState === 'number' ? data.playerState === 1 : state.playing;
    if ((data.playerState === 0 || data.playerState === 2) && state.playing) { state.requested = false; park(); }
    // Actualizar rate, muted y volume ANTES de update() y enviar unMute si el usuario pide volumen > 0
    state.rate = data.playbackRate ?? state.rate;
    state.muted = data.muted ?? state.muted;
    state.volume = data.volume ?? state.volume;
    const wantSound = Number(volumeControl.value) > 0;
    if (playing && state.muted && wantSound) {
      if (!state.unmuteTried) {
        state.unmuteTried = true;
        state.muteSince = performance.now();
        send('unMute');
        send('setVolume', [Math.round(Number(volumeControl.value))]);
      } else if (state.muteSince && performance.now() - state.muteSince >= 800) {
        state.ytMuted = true;
      }
    } else {
      state.unmuteTried = false;
      state.muteSince = 0;
      state.ytMuted = false;
    }
    if (!state.playing && playing) level();
    update(playing, data.currentTime, data.duration);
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
    const inline = control.isConnected && control.closest('[data-inline-video]');
    // Al pulsar «Ver video» en un pliego mientras ya suena esa pista, acoplar `deck` sin pausar
    if (open === source && inline) {
      if (inline.contains(deck)) return close(true);
      dropSpare();
      if (inline.moveBefore) {
        launcher = control;
        inline.moveBefore(deck, null);
        dockTransport();
        play.focus({ preventScroll: true });
      } else {
        const pos = open.provider === 'media' && !state.cut ? player.currentTime : state.position;
        start(source, control, pos);
      }
      return;
    }
    if (open === source) toggle();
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
    if (!open) {
      paintCreditMeta(sources.get(current), false);
      paint();
    }
  });
  document.addEventListener('mcs-external-transport', event => {
    if (open) toggle();
    else {
      const source = sources.get(current) ?? [...sources.values()].find(s => s.key === current);
      if (!source) return;
      const position = stopped?.source === source ? stopped.position : 0;
      foreground.inPlace(() => start(source, master, position));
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
  // Al desacoplar del pliego, usar moveBefore si existe o preservar posición de inicio en navegadores sin
  // moveBefore
  document.addEventListener('mcs-undock', () => {
    if (deck.parentElement === deckHost) return;
    if (deckHost.moveBefore) {
      deckHost.moveBefore(deck, deckHost.firstChild);
      dockTransport();
      return;
    }
    if (open?.provider === 'youtube' && player) {
      const pos = Math.floor(state?.position ?? 0);
      try {
        const url = new URL(player.src);
        if (pos >= 1) url.searchParams.set('start', String(pos));
        url.searchParams.set('autoplay', state?.playing ? '1' : '0');
        player.setAttribute('src', url.href);
      } catch { /* conservar src actual */ }
    }
    deckHost.prepend(deck);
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
  queueMicrotask(syncMuteUi);
  window.NavigatorEmbeds = {
    snapshot: () => ({
      id: open?.id ?? null,
      open: open?.ref ?? null,
      provider: open?.provider ?? null,
      playing: !!open && state.playing,
      phase: open ? state.phase : null,
      wait: open && state.blocked || null,
      stuck: !!open && !!state.stuck,
      current,
    }),
  };
  return {};
}
