// Franja de transporte y lectura continua por destino.
import { readSession } from './reader-clock.js';
import { folio, placeFolio, focusPassage, forgetFolios } from './reader-folio.js';
import * as codex from './codex.js';
import { sectionPlayback } from './section-playback.js';
import { foreground } from './foreground';
import { say } from './say.js';
import { arrive } from './net.js';

const names = { sonico: 'Lectura sónica', data: 'Documento', operacion: 'Operación' };
// lo que abre cada señal de una versión, con su verbo
const parts = { 'Versión, framework y descripción': ['el marco', 'abre'], 'Circulaciones': ['las circulaciones', 'abren'], 'Piezas': ['las piezas', 'abren'] };
const fill = (line, ...values) => line.replace(/\{(\d)\}/g, (_, i) => values[i]);

export function decoder() {
  const $ = (id) => document.getElementById(id);
  const reader = document.querySelector('.sp-reading');
  const scroll = reader.querySelector('.sp-reading-scroll');
  const article = $('sp-article');
  const copy = JSON.parse(document.querySelector('.dc-strip').dataset.copy);
  const pages = [...article.querySelectorAll('[data-passage]')];
  const hint = article.querySelector('.vm-condition'), first = article.querySelector('.sp-first-listen');
  const replaces = reader.dataset.replaces.split(' ');
  const backToSearch = $('vm-concordance-back');
  const button = $('dec-found'), meter = $('dec-bar'), message = $('dec-left'), meterBox = meter.parentElement;
  const keep = $('dec-keep'), found = $('sp-new'), cover = $('dec-cover'), openings = $('dec-opens').parentElement;
  const embedRow = id => $('experience-embeds').querySelector(`[data-id="${CSS.escape(id)}"]`);
  const legacy = $('sp-canonical-body');
  const contextControls = [$('sp-section-play'), $('sp-visor-play'), $('sp-peek-play')], conditionControl = $('sp-condition-play');
  const versionBox = $('dc-version'), versionTracks = $('dec-version-tracks');
  const tracks = new Map([...document.querySelectorAll('.xp-worlds [data-reader-video]')].map(a => [a.dataset.readerVideo, a]));
  // La versión que muestra el Monitor: la elegida, la de la señal que suena o la de lo que se lee
  const versionOf = Object.fromEntries([...document.querySelectorAll('#experience-dec-worlds [data-node]')].map(row => [row.dataset.node, row.dataset.version]));
  let shownVersion = '', versionSignature = '', captioned = '', chosen = '', phase = '', going = null, asked = null;
  const crossBox = $('vm-cross'), crossMembers = JSON.parse(crossBox.dataset.members);
  let crossingApi = null, crossingPromise = null, lastCross = null;
  function updateCrossing(piece, fragments, opened) {
    lastCross = [piece, fragments, opened];
    if (crossingApi) { crossingApi.update(piece, fragments, opened); return; }
    if (!fragments.some(f => Object.hasOwn(crossMembers, f.id) && opened.includes(f.id))) { crossBox.hidden = true; return; }
    crossingPromise ??= arrive(() => import('./crossing.js'))
      .then(m => {
        crossingApi = m.crossings(crossBox);
        if (lastCross) crossingApi.update(...lastCross);
        return crossingApi;
      })
      .catch(() => { crossingPromise = null; });
  }
  const docDialog = $('vm-document');
  const closeDocument = () => { if (docDialog?.open) docDialog.close(); };
  let openReaderDoc = null, readerDocPromise = null;
  reader.parentElement.addEventListener('click', e => {
    const a = e.target.closest('a[data-doc]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (openReaderDoc) { openReaderDoc(a); return; }
    if (docDialog && !docDialog.open) {
      docDialog.querySelector('h2').textContent = 'Cargando el documento…';
      docDialog.querySelector('.vm-address').href = a.dataset.doc;
      docDialog.querySelector('.vm-document-body').replaceChildren();
      docDialog.showModal();
    }
    readerDocPromise ??= arrive(() => import('./reader-document.js'))
      .then(m => (openReaderDoc = m.readerDocument(reader.parentElement)))
      .catch(err => { readerDocPromise = null; throw err; });
    void readerDocPromise.then(open => open(a), () => {
      if (docDialog?.open) docDialog.querySelector('h2').textContent = 'Documento sin cargar';
    });
  });
  const seen = new Set(), offsets = new Map();
  let scrollRoom = 0, want = 0;
  // la altura se anota al moverse: cuando cambia la pieza, su texto ya no está y el navegador la ha recortado
  scroll.addEventListener('scroll', () => offsets.set(current, scroll.scrollTop), { passive: true });
  let current = '', view, active = '', activeKey = '', latest, destination, request, generation = 0, external = false;

  function text(node, value) { if (node.textContent !== value) node.textContent = value; }
  /** La cuenta: `lead` va grande y `rest` lo explica; el estado la viste. */
  function progress(state, value, lead, rest) {
    const line = lead + (rest ? ' ' + rest : '');
    if (message.textContent !== line) {
      if (rest) {
        const big = document.createElement('b'), small = document.createElement('span');
        big.textContent = lead;
        small.textContent = rest;
        message.replaceChildren(big, ' ', small);
      } else message.textContent = line;
    }
    meterBox.dataset.state = state;
    meter.value = value;
    keep.hidden = state !== 'count';
  }
  const counted = (heard, seconds, copyWait, copyCount, ...values) => {
    const [lead, rest] = heard || phase === 'on' ? copyCount : copyWait;
    return [phase === 'on' ? 'count' : 'wait', fill(lead, Math.max(1, Math.ceil(seconds))), fill(rest, Math.max(1, Math.ceil(seconds)), ...values)];
  };
  function refresh() {
    if (request) return request;
    const token = generation;
    request = readSession().then((result) => {
      if (token !== generation) return;
      if (result) {
        view = result;
        document.dispatchEvent(new CustomEvent('mcs-version-progress', { detail: view }));
        latest = [...result.state.grants].reverse().map(g => result.rules.fragments.find(f => f.id === g.id)).find(Boolean);
        const unlocked = result.rules.fragments.filter(f => f.key && result.state.granted.includes(f.id));
        if (unlocked.length && !codex.isAll()) void codex.ready.then(() => {
          if (token !== generation) return;
          for (const passed of [false, true]) codex.unlockMany(unlocked.filter(f => unheard(f, result.state) === passed).map(f => f.key), passed);
        });
      }
      paint();
    }).catch(() => {}).finally(() => { if (token === generation) request = null; });
    return request;
  }
  const unheard = (f, state) => !!state.passed?.includes(f.alternatives[0][0].recording);
  const remaining = r => Math.max(0, r.seconds - (view.state.audio[r.recording]?.seconds ?? 0));
  const title = (r) => view.rules.recordings[r.recording][0];
  // Las señales de una versión se abren en orden: las que faltan antes de esta
  function before(f) {
    const names = [];
    for (let prior = f; (prior = view.rules.fragments.find(x => x.id === prior.after));) if (!view.state.granted.includes(prior.id) && remaining(prior.alternatives[0][0]) > 0) names.unshift('«' + title(prior.alternatives[0][0]) + '»');
    return names.join(' y ');
  }
  function condition(f) {
    return f.alternatives.map((route) => route.map((r) => {
      const seconds = Math.ceil(remaining(r));
      return seconds ? seconds + ' s de «' + title(r) + '»' : r.seconds ? '' : 'reproduce «' + title(r) + '»';
    }).filter(Boolean).join(' + ')).join(' o ');
  }
  // Donde no caben las cuatro partes, el Monitor, las Señales y la Bitácora van en pestañas
  const module = $('mc-decoder'), turns = [...module.querySelectorAll('[data-dec-to]')];
  const beside = matchMedia('(min-width:1101px), (min-width:901px) and (min-height:501px), (min-width:651px) and (min-height:701px)');
  function turn(to = module.dataset.decView) {
    module.dataset.decView = to;
    for (const b of turns) b.setAttribute('aria-pressed', String(b.dataset.decTo === (to === 'signals' && beside.matches ? 'progress' : to)));
  }
  for (const b of turns) b.onclick = () => turn(b.dataset.decTo);
  beside.addEventListener('change', () => turn());
  turn();
  const guideBtn = $('dec-guide'), guideLabel = guideBtn.lastElementChild, guideIcon = guideBtn.querySelector('use');
  const guideStatus = $('dec-guide-state'), guideNext = $('dec-guide-next'), guideCopy = JSON.parse(guideStatus.dataset.copy);
  let guideApi = null, guidePromise = null, guideOffered = '';
  const loadGuide = () => guideApi
    ? Promise.resolve(guideApi)
    : (guidePromise ??= arrive(() => import('./guided-listening.js'))
        .then(m => {
          guideApi = m.guidedListening({ session: () => view, ready: refresh, trackOf: id => tracks.get(id), reveal });
          return guideApi;
        })
        .catch(err => { guidePromise = null; throw err; }));
  const startGuide = version => { void loadGuide().then(g => g.start(version), () => {}); };
  guideBtn.onclick = () => startGuide(guideOffered);
  guideNext.onclick = () => { const held = document.activeElement === guideNext; startGuide(guideNext.dataset.version); if (held) guideBtn.focus({ preventScroll: true }); };
  document.addEventListener('click', e => {
    if (guideApi) return;
    const ask = e.target.closest('[data-guide-version]');
    if (ask) startGuide(ask.dataset.guideVersion);
  });
  function paintGuideIdle(version) {
    guideOffered = version;
    const stages = view?.rules.fragments.filter(f => f.version === version) ?? [];
    const missing = stages.filter(f => !view.state.granted.includes(f.id)).length;
    if (guideNext.dataset.after !== version) guideNext.hidden = true;
    guideBtn.hidden = !stages.length || !guideNext.hidden;
    versionBox.toggleAttribute('data-guiding', false);
    guideBtn.setAttribute('aria-pressed', 'false');
    guideIcon.setAttribute('href', '#i-play');
    const [lbl, name] = guideCopy[!missing ? 'again' : missing < stages.length ? 'rest' : 'start'];
    if (guideLabel.textContent !== lbl) { guideLabel.textContent = lbl; guideBtn.setAttribute('aria-label', name); guideBtn.title = name; }
  }
  const guide = {
    get version() { return guideApi?.version; },
    paint(version) {
      if (guideApi) guideApi.paint(version);
      else paintGuideIdle(version);
    },
  };
  // El pasaje recién abierto entra en la hoja sin llevarse el foco: quien escucha sigue en su mando
  async function reveal(f) {
    await refresh();
    paint();
    if (f.target.id !== current) return;
    await folio(f.id).catch(() => {});
    const page = pages.find(p => p.dataset.fragment === f.id);
    if (!page || page.hidden) return;
    scroll.scrollTo({ top: scroll.scrollTop + page.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  /** Lo que falta oír de una señal, en su fila de la lista y en el Monitor. */
  function mark(host, state, seconds, customSaid) {
    const said = customSaid ?? (state === '1' ? copy.heard : state === 'p' ? copy.passed : '');
    text(host, state === '1' ? '✓' : state === 'p' ? '↷' : seconds > 0 ? fill(copy.seconds, Math.ceil(seconds)) : copy.heard);
    host.dataset.mark = state;
    if (host.title !== said) { host.title = said; said ? host.setAttribute('aria-label', said) : host.removeAttribute('aria-label'); said ? host.setAttribute('role', 'img') : host.removeAttribute('role'); }
  }
  // El código y las voces no son de una versión: su cuenta la llevan las llaves
  const alone = (id, key) => {
    const need = Number(embedRow(id)?.dataset.threshold) || 0, open = codex.heardMark(key);
    return { need, state: open, seconds: open === '0' ? Math.max(0, need - codex.listened(key)) : 0 };
  };
  // Fuente única de verdad para `dataset.heard` y `--heard` en las 25 filas
  function paintRows(fragments, opened) {
    for (const [id, row] of tracks) {
      const f = fragments.find(f => f.source === id), key = row.dataset.listeningKey ?? row.dataset.key, host = row.querySelector('.xp-left');
      if (f) {
        const [requirement] = f.alternatives[0], done = opened.includes(f.id) || !!f.key && codex.hasKey(f.key), isPassed = unheard(f, view.state);
        row.dataset.heard = isPassed ? 'p' : done ? '1' : '0';
        row.style.setProperty('--heard', done && !isPassed ? '100%' : Math.min(100, 100 * (view.state.audio[requirement.recording]?.seconds ?? 0) / Math.max(1, requirement.seconds)) + '%');
        mark(host, row.dataset.heard, remaining(requirement), isPassed && !done ? fill(copy.passedLater ?? copy.passed, before(f)) : undefined);
      } else {
        const { need, state, seconds } = alone(id, key);
        if (!row.dataset.trackId) {
          row.dataset.heard = state;
          const pct = state === '1' ? 100 : need ? Math.min(100, Math.max(0, need - seconds) / need * 100) : 0;
          row.style.setProperty('--heard', pct.toFixed(1) + '%');
          mark(host, state, seconds);
        } else if (state !== '0') {
          // sin las reglas de versión todavía, conserva marcas ya abiertas en V1 (o ?decodificado=todo)
          row.dataset.heard = state;
          row.style.setProperty('--heard', state === '1' ? '100%' : '0%');
          mark(host, state, seconds);
        }
      }
    }
  }
  function paintVersion(version, opened) {
    version = guide.version ?? version;
    versionBox.hidden = !version;
    versionBox.toggleAttribute('data-alone', version === 'codigo');
    shownVersion = version;
    if (!version) return;
    guide.paint(version);
    const chapters = view?.rules.fragments.filter(f => f.version === version) ?? [];
    if (version !== versionSignature) {
      versionTracks.replaceChildren($('dec-' + version).content.cloneNode(true));
      versionSignature = version;
    }
    let percent = 0;
    chapters.forEach((f, i) => {
      const done = opened.includes(f.id), isPassed = unheard(f, view.state);
      if (done) percent += f.weight;
      mark(versionTracks.children[i].lastElementChild, isPassed ? 'p' : done ? '1' : '0', remaining(f.alternatives[0][0]), isPassed && !done ? fill(copy.passedLater ?? copy.passed, before(f)) : undefined);
    });
    for (const track of versionTracks.querySelectorAll('[data-code-key]')) {
      const { state, seconds } = alone(track.dataset.source, track.dataset.codeKey);
      if (state !== '0') percent += 25;
      mark(track.parentElement.lastElementChild, state, seconds);
    }
    for (const track of versionTracks.querySelectorAll('[data-source]')) track.toggleAttribute('data-now', external && track.dataset.source === active);
    const label = $('dec-version-label'), pad = view?.rules.versions[version], name = percent && view?.rules.versionNames[version];
    text(label, version === 'codigo' ? 'Código fuente y voces' : pad ? name ? pad + ' · ' + name : pad : '');
    label.classList.toggle('sr-only', captioned === version);
    $('dec-version-bar').value = percent;
  }
  versionTracks.onclick = e => {
    const track = tracks.get(e.target.dataset.source);
    if (track) foreground.playHere(track);
  };
  function paint() {
    const fragments = view?.rules.fragments ?? [];
    const version = view?.rules.targets?.[current];
    const piece = fragments.filter(f => version ? f.version === version : f.target.id === current);
    const opened = view?.state.granted ?? [], sounding = fragments.find(f => f.source === active)?.version ?? (active && !tracks.get(active)?.dataset.trackId ? 'codigo' : '');
    paintVersion(chosen || (external ? sounding || version : version || sounding), opened);
    paintRows(fragments, opened);
    const sectionTrack = reader.dataset.sectionTrack;
    const source = sectionTrack && embedRow(sectionTrack);
    // La señal de una pieza se ofrece también en cifra; es la que la abre
    const ownTrack = source ? sectionTrack : undefined;
    for (const control of contextControls) sectionPlayback(control, ownTrack);
    updateCrossing(current, fragments, opened);
    const inPilot = !!version || piece.length > 0;
    legacy.hidden = replaces.includes(current);
    const sonic = piece.find(f => f.mode === 'sonico');
    hint.hidden = !inPilot || opened.includes(sonic?.id);
    asked = hint.hidden ? null : { sonic };
    paintHint();
    sectionPlayback(conditionControl, legacy.hidden && !hint.hidden ? ownTrack : undefined);
    $('sp-connections').hidden = legacy.hidden && !piece.some(f => f.mode === 'operacion' && opened.includes(f.id));
    const data = piece.find(fragment => fragment.mode === 'data');
    article.toggleAttribute('data-history', opened.includes(data?.id));
    for (const host of pages) {
      const f = piece.find(f => f.mode === host.dataset.passage && opened.includes(f.id));
      placeFolio(host, f?.id, host.dataset.passage === 'data' ? $('vm-context') : null);
    }
    paintProgress(fragments, opened);
    button.hidden = !latest;
  }
  // Lo que falta se dice igual en la Terminal y junto a lo que suena, segundo a segundo
  function paintHint() {
    if (asked) text(hint, asked.sonic ? 'Por escuchar: ' + condition(asked.sonic) + '.' : copy.prompt);
  }
  function paintProgress(fragments, opened) {
    const own = fragments.find(f => f.source === active);
    openings.hidden = !active || !!own || !!tracks.get(active)?.dataset.trackId;
    if (!active) return progress('idle', 0, copy.prompt);
    if (own) {
      const [requirement] = own.alternatives[0], left = remaining(requirement), [part, verb] = parts[own.label] ?? [own.label, 'abre'];
      const heard = view.state.audio[requirement.recording]?.seconds ?? 0, value = 100 * heard / requirement.seconds;
      if (opened.includes(own.id)) return unheard(own, view.state) ? progress('passed', value, copy.passed) : progress('done', 100, copy.decoded);
      if (unheard(own, view.state)) return progress('passed', value, fill(copy.passedLater ?? copy.passed, before(own)));
      if (left <= 0) return progress('later', 100, fill(copy.later, before(own)));
      return progress(...order(counted(heard, left, copy.wait, copy.count, part, view.rules.versions[own.version], verb), value));
    }
    if (tracks.get(active)?.dataset.trackId) return progress('wait', 0, copy.loading);
    const { need, state, seconds } = alone(active, activeKey);
    if (state !== '0') return progress(state === 'p' ? 'passed' : 'done', state === 'p' ? 0 : 100, state === 'p' ? copy.passed : copy.decoded);
    progress(...order(counted(need - seconds, seconds, copy.waitAlone, copy.countAlone), need ? 100 * (need - seconds) / need : 0));
  }
  const order = ([state, lead, rest], value) => [state, value, lead, rest];
  async function goToPassage(fragment) {
    if (!view) {
      destination = fragment;
      await refresh();
      if (destination !== fragment || current !== fragment.target.id) return;
      destination = null;
    }
    const page = pages.find(p => p.dataset.fragment === fragment.id);
    if (page) focusPassage(page, fragment.voice);
  }
  function selection() {
    // La entrada de la primera visita se retira al completarse su versión: el foco que tuviera pasa a la lectura
    if (first.contains(document.activeElement) && !(first.checkVisibility?.() ?? first.offsetParent !== null)) article.focus({ preventScroll: true });
    const id = reader.dataset.file || reader.dataset.reading || '';
    if (id === current) return paint();
    const pending = (destination?.file ?? destination?.target?.id) === id ? destination : null;
    if (!pending?.opener) backToSearch.hidden = true;
    closeDocument();
    current = id;
    destination = null;
    paint();
    want = offsets.get(id) ?? 0;
    scroll.scrollTop = want;
    scrollRoom = scroll.scrollTop;
    if (pending && !pending.file) goToPassage(pending);
  }
  // La ficha llega después del resumen; al volver a una pieza se retoma la altura en que iba, si nadie se ha movido
  document.addEventListener('mcs-record', () => {
    if (want > scrollRoom && Math.abs(scroll.scrollTop - scrollRoom) < 2) scroll.scrollTop = want;
  });
  // Una fila del Git sitúa el documento concedido y conserva el foco en el registro.
  document.addEventListener('click', e => {
    const row = e.target.closest('.nav-git-rows [data-record]');
    if (!row) return;
    const target = row.dataset.record;
    row.focus({preventScroll:true});
    refresh().then(async () => {
      if (current !== target) return;
      await Promise.allSettled(pages.filter(p => !p.hidden).map(p => folio(p.dataset.fragment)));
      if (current !== target || !row.matches(':focus')) return;
      const page = pages.find(p => p.dataset.passage === 'data' && !p.hidden);
      if (page) scroll.scrollTop += page.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
    });
  });
  new MutationObserver(selection).observe(reader, { attributes: true, attributeFilter: ['data-reading', 'data-file', 'data-decoded', 'data-section-track'] });
  document.addEventListener('mcs-embed', ({ detail }) => {
    external = detail.on;
    // Quien se va antes de tiempo no pierde lo oído, y ahora la consola lo dice
    const left = going;
    going = null;
    if (detail.on || !left) return;
    setTimeout(() => {
      if (!(external && [active, activeKey].includes(left.source))) document.dispatchEvent(new CustomEvent('mcs-left-early', { detail: left }));
    });
  });
  document.addEventListener('mcs-signal-state', ({ detail }) => {
    if (detail.phase === 'pass') return;
    phase = detail.phase;
    paint();
  });
  document.addEventListener('mcs-caption', ({ detail: { id, quiet } }) => {
    captioned = id === 'codigo' ? id : versionOf[id] ?? '';
    if (!quiet) chosen = captioned;
    paint();
  });
  document.addEventListener('mcs-track', (e) => {
    if (external && !e.detail.external) return;
    active = e.detail.key;
    const track = tracks.get(active) ?? document.querySelector(`.xp-worlds [data-key="${CSS.escape(active)}"]`);
    text($('dec-track'), track?.querySelector('.xp-song')?.textContent ?? track?.dataset.song ?? $('experience-song').textContent);
    activeKey = e.detail.listeningKey ?? track?.dataset.listeningKey ?? track?.dataset.key ?? active;
    phase = '';
    if (e.detail.external) { chosen = ''; text(found, ''); }
    const art = embedRow(active)?.dataset.cover;
    cover.hidden = !art;
    if (art && cover.getAttribute('src') !== art) cover.src = art;
    paint();
  });
  codex.on(reason => {
    if (reason === 'reset') {
      generation++;
      request = view = latest = undefined;
      paint();
      return;
    }
    // Una llave abierta por otro camino también abre su pasaje; se vuelve a leer la sesión reunida
    if (view && !codex.isAll() && view.rules.fragments.some(f => f.version && codex.hasKey(f.key) && !view.state.granted.includes(f.id))) refresh();
    paint();
  });
  document.addEventListener('mcs-listening', ({ detail: d }) => {
    going = !d.done && d.seconds >= 1 && d.seconds < d.need ? d : null;
    if (d.source !== active && d.source !== activeKey || view?.rules.sources[active]?.verified && tracks.get(active)?.dataset.trackId) return;
    const fragments = view?.rules.fragments ?? [], granted = view?.state.granted ?? [];
    paintProgress(fragments, granted);
    paintRows(fragments, granted);
    paintVersion(shownVersion, granted);
  });
  document.addEventListener('mcs-lector-avance', ({ detail }) => {
    const changed = view?.state.granted.length !== detail.state.granted.length || view.state.passed?.length !== detail.state.passed?.length;
    view = detail;
    const track = view.rules.fragments.find(f => f.source === detail.source);
    if (track) {
      if (codex.unheard(track.key) && !unheard(track, view.state)) codex.unlock(track.key);
      const requirement = track.alternatives[0][0];
      document.dispatchEvent(new CustomEvent('mcs-listening', { detail: { id: track.source, source: track.key, title: title(requirement), seconds: view.state.audio[requirement.recording]?.seconds ?? 0, need: requirement.seconds, done: view.state.granted.includes(track.id), later: view.state.granted.includes(track.id) || remaining(requirement) > 0 ? undefined : before(track) } }));
    }
    latest ??= view.rules.fragments.find((f) => f.id === view.state.grants.at(-1)?.id);
    if (changed) paint();
    else {
      paintProgress(view.rules.fragments, view.state.granted);
      paintHint();
      paintRows(view.rules.fragments, view.state.granted);
      paintVersion(shownVersion, view.state.granted);
    }
  });
  document.addEventListener('mcs-lector', async ({ detail }) => {
    if (detail.kind === 'reinicio') { generation++; request = view = undefined; forgetFolios(); backToSearch.hidden = true; closeDocument(); seen.clear(); offsets.clear(); latest = destination = null; found.textContent = ''; }
    const token = generation;
    await refresh();
    if (token !== generation) return;
    const fragments = view?.rules.fragments ?? [];
    const incoming = fragments.filter((f) => detail.opened.includes(f.id) && !seen.has(f.id));
    for (const f of incoming) seen.add(f.id);
    if (incoming.length) {
      latest = incoming.findLast(f => f.target.id === current) ?? incoming.at(-1);
      const said = incoming.map(f => parts[f.label] && f.version ? parts[f.label][0] + ' de ' + view.rules.versions[f.version] : (f.label ?? names[f.mode]).toLowerCase());
      text(found, fill(copy.newFolio, [...new Set(said)].join(', ')));
      say(found.textContent);
    }
    paint();
  });
  document.addEventListener('mcs-reader-select', ({detail}) => {
    if (!detail.opener) return;
    backToSearch.hidden = false;
    backToSearch.onclick = () => {
      document.dispatchEvent(new CustomEvent('mcs-output'));
      if (detail.opener.isConnected) detail.opener.focus();
      else document.querySelector('.nav-terminal-prompt input')?.focus();
    };
    destination = detail;
    if ((detail.file ?? detail.target.id) === current) {
      if (!detail.file) goToPassage(detail);
    }
  });
  function read(f) {
    if (f.target.id === current || f.version && view?.rules.targets?.[current] === f.version) {
      if (f.source) document.dispatchEvent(new CustomEvent('mcs-section-route', { detail: f.source }));
      goToPassage(f);
    }
    else {
      destination = f;
      document.dispatchEvent(new CustomEvent('mcs-reader-select', { detail: f }));
    }
  }
  button.onclick = () => read(latest);
  // la Bitácora pide leer lo que abrió una señal
  document.addEventListener('mcs-read-opened', ({ detail }) => {
    const f = view?.rules.fragments.find(f => f.id === detail);
    if (f) read(f);
  });
  selection();
  paint();
  refresh();
}
