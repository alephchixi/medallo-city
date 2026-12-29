// La escucha guiada. Encadena las señales de una versión y lleva la Terminal al pasaje que abre cada una. No
// reproduce ni abre nada por su cuenta: pide la señal como lo haría su fila y espera a que la sesión la dé por
// oída. Si una señal no suena, espera. La abre sin oír solo quien elige «Seguir sin oírla». Salta señales
// abiertas en cascada si `!run.replay`, lee `stuck` del snapshot y precarga metadatos de la siguiente señal
// `media` durante los 8 s de LINGER.
import { foreground } from './foreground';
import { say as tell } from './say.js';

// Lo que sigue sonando una señal ya abierta antes de pasar a la otra, y lo que se espera por una ya abierta que no suena
const LINGER = 8, SKIP = 6;

export function guidedListening({ session, ready, reveal, trackOf }) {
  const box = document.getElementById('dc-version'), button = document.getElementById('dec-guide'), label = button.lastElementChild, icon = button.querySelector('use');
  const status = document.getElementById('dec-guide-state'), next = document.getElementById('dec-guide-next');
  const copy = JSON.parse(status.dataset.copy);
  let run = null, offered = '', timer = 0, preloader = null;
  const say = (key, ...values) => {
    const text = key ? copy[key].replace(/\{(\d)\}/g, (_, i) => values[i]) : '';
    if (status.textContent !== text) { status.textContent = text; tell(text); }
    // al terminar, el avance y el botón siguiente ya lo muestran: la frase queda para quien la oye
    status.classList.toggle('sr-only', !run);
  };
  const log = phase => document.dispatchEvent(new CustomEvent('mcs-guide', { detail: { phase, version: run.pad } }));
  const step = () => run.queue[run.at];
  const stagesOf = version => session()?.rules.fragments.filter(f => f.version === version) ?? [];
  const isOpen = f => session().state.granted.includes(f.id);

  function nextIndex() {
    for (let i = run.at + 1; i < run.queue.length; i++) {
      if (run.replay || !isOpen(run.queue[i])) return i;
    }
    return -1;
  }

  function preloadNext(fragment) {
    if (!fragment) return;
    const row = document.querySelector(`#experience-embeds > [data-id="${CSS.escape(fragment.source)}"]`);
    if (row?.dataset.provider !== 'media' || !row.dataset.player) return;
    if (!preloader) {
      preloader = document.createElement('audio');
      preloader.preload = 'metadata';
      preloader.muted = true;
    }
    if (preloader.getAttribute('src') !== row.dataset.player) {
      preloader.src = row.dataset.player;
      preloader.load();
    }
  }
  function clearPreload() {
    if (!preloader) return;
    if (preloader.getAttribute('src')) {
      preloader.removeAttribute('src');
      preloader.load();
    }
  }

  function paint(version = offered) {
    offered = version;
    const stages = stagesOf(version), missing = stages.filter(f => !isOpen(f)).length;
    const on = run?.version === version;
    if (next.dataset.after !== version) next.hidden = true;
    button.hidden = !stages.length || !next.hidden;
    box.toggleAttribute('data-guiding', !!run);
    button.setAttribute('aria-pressed', String(on));
    icon.setAttribute('href', on ? '#i-pause' : '#i-play');
    const [text, name] = copy[on ? 'stop' : !missing ? 'again' : missing < stages.length ? 'rest' : 'start'];
    if (label.textContent !== text) { label.textContent = text; button.setAttribute('aria-label', name); button.title = name; }
  }
  function count() {
    const place = run.all.indexOf(step()) + 1;
    return [place, run.all.length];
  }
  function clock(seconds, then) {
    clearTimeout(timer);
    timer = setTimeout(then, seconds * 1000);
  }
  // Una señal que ya estaba abierta no vuelve a abrir nada: pasa cuando ha sonado lo que pide su lectura
  function advance() {
    const current = step(), nextAt = nextIndex(), following = nextAt >= 0 ? run.queue[nextAt] : undefined;
    clearTimeout(timer);
    if (run.playing) {
      const wait = run.opened ? LINGER : isOpen(current) ? current.alternatives[0][0].seconds + LINGER : 0;
      if (!wait) return say('playing', ...count());
      if (run.opened && !following) return finish();
      if (run.opened) {
        say('opened', run.all.indexOf(following) + 1, run.all.length);
        preloadNext(following);
      } else say('playing', ...count());
      clock(wait, follow);
    } else say(run.failed || run.stuck ? isOpen(current) ? 'skip' : 'failed' : run.tap ? 'tap' : run.loading ? 'loading' : 'held', ...count());
  }
  function follow() {
    clearPreload();
    if (!run) return;
    const nextAt = nextIndex();
    if (nextAt < 0) return finish();
    run.at = nextAt;
    play(true);
  }
  function play(here) {
    const id = step().source, track = trackOf(id), playing = window.NavigatorEmbeds?.snapshot();
    Object.assign(run, { opened: false, failed: false, tap: false, stuck: false, loading: true, playing: false, source: id });
    paint();
    say('loading', ...count());
    if (track.hasAttribute('data-playing') && ['on', 'load'].includes(playing?.phase)) { run.loading = playing.phase === 'load'; run.playing = !run.loading; return advance(); }
    if (playing?.phase === 'tap' && track.hasAttribute('data-playing')) {
      run.tap = true;
      run.stuck = !!playing.stuck;
      run.loading = false;
      advance();
      if (!run.stuck) {
        document.dispatchEvent(new Event('mcs-tap-video'));
        document.querySelector('#xp-external-player iframe:not([hidden])')?.focus?.({ preventScroll: true });
      }
      return;
    }
    if (here) foreground.playHere(track);
    else document.dispatchEvent(new CustomEvent('mcs-play-request', { detail: track }));
  }
  function start(version) {
    if (!session()) return void ready().then(() => session() && start(version));
    const all = stagesOf(version);
    if (!all.length) return;
    if (run) stop();
    const missing = all.filter(f => !isOpen(f));
    run = { version, all, queue: missing.length ? missing : all, replay: missing.length === 0, at: 0, pad: session().rules.versions[version] };
    next.hidden = true;
    log('start');
    play(false);
  }
  function end(phase) {
    clearTimeout(timer);
    clearPreload();
    log(phase);
    run = null;
    paint();
  }
  function stop() {
    if (!run) return;
    end('stop');
    say('');
  }
  // La última señal sigue sonando; la versión que viene se ofrece y no empieza sola
  function finish() {
    const versions = Object.keys(session().rules.versions), after = versions[versions.indexOf(run.version) + 1];
    const name = session().rules.versionNames[run.version], held = document.activeElement === button;
    if (after) {
      Object.assign(next.dataset, { version: after, after: run.version });
      next.textContent = copy.next.replace('{0}', session().rules.versions[after]);
      next.hidden = false;
    }
    end('done');
    say('done', name);
    if (held && after) next.focus({ preventScroll: true });
  }

  button.onclick = () => (run?.version === offered ? stop() : start(offered));
  next.onclick = () => { const held = document.activeElement === next; start(next.dataset.version); if (held) button.focus({ preventScroll: true }); };
  document.addEventListener('click', e => {
    const ask = e.target.closest('[data-guide-version]');
    if (ask) start(ask.dataset.guideVersion);
  });
  document.addEventListener('mcs-signal-state', ({ detail: { phase, id, stuck } }) => {
    if (!run || id !== run.source) return;
    if (phase === 'pass') {
      const held = document.activeElement?.closest('#xp-failure');
      follow();
      if (held) (button.hidden ? next : button).focus({ preventScroll: true });
      return;
    }
    Object.assign(run, { playing: phase === 'on', loading: phase === 'load', failed: phase === 'fail', tap: phase === 'tap', stuck: !!stuck });
    advance();
    // lo que ya estaba abierto no pide decidir nada: la escucha sigue
    if ((run?.failed || run?.stuck) && isOpen(step())) clock(SKIP, () => { if (run?.source === id && (run.failed || run.stuck)) follow(); });
  });
  document.addEventListener('mcs-lector', ({ detail }) => {
    if (detail.kind === 'reinicio') return stop();
    const f = run && step();
    if (!f || !detail.opened.includes(f.id)) return;
    run.opened = true;
    if (run.playing) advance();
    reveal(f);
  });
  // Elegir otra señal, o cerrar el reproductor, termina la escucha guiada
  document.addEventListener('mcs-track', ({ detail }) => { if (run && detail.external && detail.key !== run.source) stop(); });
  let silent = false;
  document.addEventListener('mcs-embed', ({ detail }) => {
    silent = !detail.on;
    if (run && silent) queueMicrotask(() => { if (silent) stop(); });
  });
  return { paint, start, stop, get version() { return run?.version; } };
}
