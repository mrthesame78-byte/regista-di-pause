import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import './styles.css';

import { Soundscape } from './audio.js';
import {
  AFTER_MOODS,
  DURATIONS,
  MOODS,
  SOUNDS,
  breathAt,
  formatClock,
  formatPhaseLength,
  generateRegia,
  moodById,
  promptAt,
  soundById,
  typeLabel,
} from './regia.js';
import {
  comboId,
  loadFavorites,
  loadHistory,
  loadPrefs,
  removeFavorite,
  saveFavorite,
  savePrefs,
  formatLived,
  saveSession,
  totalSeconds,
  updateLatestSession,
} from './storage.js';

const app = document.querySelector('#app');
const soundscape = new Soundscape();
const prefs = loadPrefs();
soundscape.setVolume(prefs.volume);
soundscape.setMuted(prefs.muted);

const state = {
  screen: 'setup',
  duration: 5,
  mood: 'sovraccarico',
  sound: moodById('sovraccarico').sound,
  soundTouched: false,
  seed: 0,
  regia: [],
  drawer: false,
  volume: prefs.volume,
  muted: prefs.muted,
  session: null,
  result: null,
  afterMood: null,
  favoriteSaved: false,
};

let raf = 0;
let lastTick = 0;

function refreshRegia() {
  state.regia = generateRegia({
    duration: state.duration,
    mood: state.mood,
    seed: state.seed,
  });
}

function persistPrefs() {
  savePrefs({ volume: state.volume, muted: state.muted });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatWhen(iso) {
  try {
    return new Intl.DateTimeFormat('it-IT', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function afterLabel(id) {
  return AFTER_MOODS.find((item) => item.id === id)?.label || '—';
}

function renderSetup() {
  const mood = moodById(state.mood);
  const sound = soundById(state.sound);
  app.innerHTML = `
    <div class="scene">
      <div class="grain"></div>
      <div class="shell">
        <header class="topbar">
          <div class="brand">
            <p class="brand-kicker">Una pausa, diretta</p>
            <h1>Regista di pause</h1>
            <p class="lede">Scegli come stai. La regia ti accompagna, un passo alla volta.</p>
          </div>
          <button class="ghost-btn" type="button" data-action="open-drawer">Le tue pause</button>
        </header>

        <section class="block">
          <h2>Crea la tua pausa</h2>
          <div class="duration-row" role="group" aria-label="Durata">
            ${DURATIONS.map(
              (min) => `
              <button class="chip" type="button" data-action="duration" data-value="${min}" aria-pressed="${state.duration === min}">
                ${min} min
              </button>`,
            ).join('')}
          </div>
        </section>

        <section class="block">
          <h2>Come stai adesso</h2>
          <div class="mood-grid" role="group" aria-label="Stato">
            ${MOODS.map(
              (item) => `
              <button class="mood-card" type="button" data-action="mood" data-value="${item.id}" aria-pressed="${state.mood === item.id}">
                <strong>${item.label}</strong>
                <span>${item.line}</span>
              </button>`,
            ).join('')}
          </div>
        </section>

        <section class="block">
          <h2>Paesaggio sonoro</h2>
          <div class="sound-row" role="group" aria-label="Suono">
            ${SOUNDS.map(
              (item) => `
              <button class="sound-pill" type="button" data-action="sound" data-value="${item.id}" aria-pressed="${state.sound === item.id}">
                ${item.label}
              </button>`,
            ).join('')}
          </div>
          <p class="hint">Suggerito per ${escapeHtml(mood.label)}: ${escapeHtml(soundById(mood.sound).label)}. Puoi cambiarlo.</p>
        </section>

        <section class="regia" aria-live="polite">
          <div class="regia-head">
            <h2>La tua regia</h2>
            <p>${state.duration} min · ${escapeHtml(mood.label)} · ${escapeHtml(sound.label)}</p>
          </div>
          <ol class="phase-list">
            ${state.regia
              .map(
                (phase, index) => `
              <li>
                <span class="phase-index">${index + 1}</span>
                <div>
                  <strong>${escapeHtml(phase.title)}</strong>
                  <em>${typeLabel(phase.type)}</em>
                </div>
                <time>${formatPhaseLength(phase.seconds)}</time>
              </li>`,
              )
              .join('')}
          </ol>
        </section>

        <div class="cta-row">
          <button class="secondary" type="button" data-action="shuffle">Un'altra regia</button>
          <button class="primary" type="button" data-action="start">Inizia la pausa</button>
        </div>
      </div>
    </div>
    ${drawerMarkup()}
  `;
}

function drawerMarkup() {
  const history = loadHistory();
  const favorites = loadFavorites();
  const lived = formatLived(totalSeconds(history));
  return `
    <div class="drawer-backdrop ${state.drawer ? 'is-open' : ''}" data-action="close-drawer"></div>
    <aside class="drawer ${state.drawer ? 'is-open' : ''}" aria-hidden="${state.drawer ? 'false' : 'true'}" aria-label="Le tue pause">
      <div class="topbar">
        <h2>Le tue pause</h2>
        <button class="icon-btn" type="button" data-action="close-drawer" aria-label="Chiudi">✕</button>
      </div>
      <div class="stat">
        <span>Tempo di pausa</span>
        <strong>${lived}</strong>
      </div>
      <h3>Preferiti</h3>
      ${
        favorites.length
          ? favorites
              .map(
                (fav) => `
            <div class="fav-item">
              <button class="history-item" type="button" data-action="replay" data-id="${escapeHtml(fav.id)}" style="margin:0;border:0;padding:0;background:none">
                <strong>${fav.duration} min · ${escapeHtml(moodById(fav.mood).label)}</strong>
                <span>${escapeHtml(soundById(fav.sound).label)} · tocca per ripetere</span>
              </button>
              <button class="tiny" type="button" data-action="forget" data-id="${escapeHtml(fav.id)}">Togli</button>
            </div>`,
              )
              .join('')
          : '<p class="empty">Nessun preferito ancora. Dopo una pausa puoi salvare la combinazione.</p>'
      }
      <h3>Sessioni recenti</h3>
      ${
        history.length
          ? history
              .slice(0, 8)
              .map(
                (item) => `
            <div class="history-item">
              <strong>${escapeHtml(moodById(item.mood).label)} → ${escapeHtml(afterLabel(item.moodAfter))}</strong>
              <span>${formatWhen(item.endedAt)} · ${formatLived(item.elapsedSec)} · ${escapeHtml(soundById(item.sound).label)}</span>
            </div>`,
              )
              .join('')
          : '<p class="empty">Le pause concluse compariranno qui, con lo stato prima e dopo.</p>'
      }
    </aside>
  `;
}

function renderSession() {
  const session = state.session;
  const phase = state.regia[session.phaseIndex];
  app.innerHTML = `
    <div class="scene">
      <div class="grain"></div>
      <div class="session">
        <div class="session-top">
          <div>
            <p class="brand-kicker">In scena</p>
            <div class="session-title" style="font-size:1.35rem">${escapeHtml(phase.title)}</div>
            <div class="session-meta">Fase ${session.phaseIndex + 1} di ${state.regia.length}</div>
          </div>
          <button class="ghost-btn" type="button" data-action="exit">Esci</button>
        </div>
        ${session.paused ? '<div class="paused-banner">In pausa</div>' : ''}
        <div class="stage">
          <div class="orb-wrap">
            <svg class="orb-ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle class="orb-track" cx="60" cy="60" r="54"></circle>
              <circle class="orb-progress" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"></circle>
            </svg>
            <div class="orb" id="orb"></div>
          </div>
          <p class="cue" id="cue">${phase.type === 'breath' ? 'Inspira' : escapeHtml(phase.title)}</p>
          <p class="prompt" id="prompt"></p>
          <div class="clock" id="clock">${formatClock(phase.seconds)}</div>
        </div>
        <div>
          <div class="timeline" id="timeline">
            ${state.regia
              .map(
                (_, index) => `
              <span><i data-phase="${index}"></i></span>`,
              )
              .join('')}
          </div>
          <div class="session-bottom">
            <div class="audio-bar">
              <button class="icon-btn" type="button" data-action="mute" aria-pressed="${state.muted}" aria-label="${state.muted ? 'Riattiva audio' : 'Silenzia'}">
                ${state.muted ? '🔇' : '🔈'}
              </button>
              <input id="volume" type="range" min="0" max="1" step="0.01" value="${state.volume}" aria-label="Volume" />
            </div>
            <div class="session-actions">
              <button class="ghost-btn" type="button" data-action="toggle-pause">${session.paused ? 'Riprendi' : 'Pausa'}</button>
              <button class="ghost-btn" type="button" data-action="skip">Salta fase</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  paintSession();
}

function renderComplete() {
  const result = state.result;
  const mood = moodById(result.mood);
  app.innerHTML = `
    <div class="scene">
      <div class="grain"></div>
      <div class="complete">
        <p class="brand-kicker">Sipario</p>
        <h1>Pausa conclusa</h1>
        <p class="lede">Hai tenuto uno spazio per te. Anche pochi minuti contano.</p>
        <div class="summary-card">
          <p>${result.duration} minuti previsti · ${formatLived(result.elapsedSec)} vissuti</p>
          <p>Sei partito da ${escapeHtml(mood.label)}, con ${escapeHtml(soundById(result.sound).label).toLowerCase()}.</p>
          <p>${result.phases} fasi, una dopo l’altra.</p>
        </div>
        <h2 class="block" style="letter-spacing:.16em;text-transform:uppercase;font-size:.78rem;color:var(--ink-faint);font-weight:500">Come ti senti adesso?</h2>
        <div class="after-row">
          ${AFTER_MOODS.map(
            (item) => `
            <button class="after-chip" type="button" data-action="after" data-value="${item.id}" aria-pressed="${state.afterMood === item.id}">
              ${item.label}
            </button>`,
          ).join('')}
        </div>
        <div class="cta-row" style="justify-content:center">
          <button class="secondary" type="button" data-action="save-fav">${state.favoriteSaved ? 'Salvata tra i preferiti' : 'Salva questa combinazione'}</button>
          <button class="primary" type="button" data-action="again">Nuova pausa</button>
        </div>
        <div class="cta-row" style="justify-content:center">
          <button class="ghost-btn" type="button" data-action="open-drawer">Le tue pause</button>
        </div>
      </div>
    </div>
    ${drawerMarkup()}
  `;
}

function render() {
  if (state.screen === 'session') renderSession();
  else if (state.screen === 'complete') renderComplete();
  else renderSetup();
}

function currentPhase() {
  return state.regia[state.session.phaseIndex];
}

function paintSession() {
  const session = state.session;
  if (!session || state.screen !== 'session') return;
  const phase = currentPhase();
  const remainingPhase = Math.max(0, phase.seconds - session.phaseElapsed);
  const remainingTotal = Math.max(
    0,
    state.regia.reduce((sum, item) => sum + item.seconds, 0) - session.totalElapsed,
  );
  const progress = Math.min(1, session.totalElapsed / (state.duration * 60));

  const clock = document.querySelector('#clock');
  const cue = document.querySelector('#cue');
  const prompt = document.querySelector('#prompt');
  const orb = document.querySelector('#orb');
  const ring = document.querySelector('.orb-progress');
  if (clock) clock.textContent = `${formatClock(remainingPhase)} · ${formatClock(remainingTotal)} rimasti`;
  if (ring) ring.setAttribute('stroke-dashoffset', String(100 - progress * 100));

  state.regia.forEach((item, index) => {
    const bar = document.querySelector(`.timeline i[data-phase="${index}"]`);
    if (!bar) return;
    let fill = 0;
    if (index < session.phaseIndex) fill = 100;
    else if (index === session.phaseIndex) fill = Math.min(100, (session.phaseElapsed / item.seconds) * 100);
    bar.style.setProperty('--fill', `${fill}%`);
  });

  if (phase.type === 'breath') {
    const step = breathAt(phase.pattern, session.phaseElapsed);
    let scale = 0.78;
    if (step.kind === 'in') scale = 0.78 + step.progress * 0.28;
    else if (step.kind === 'out') scale = 1.06 - step.progress * 0.28;
    else scale = step.prevKind === 'out' ? 0.78 : 1.06;
    if (orb) {
      orb.style.setProperty('--breath-scale', String(scale));
      orb.classList.toggle('is-hold', step.kind === 'hold');
    }
    if (cue) cue.textContent = step.cue;
    if (prompt) prompt.textContent = 'Segui il cerchio. Niente da forzare.';
  } else {
    if (orb) orb.style.setProperty('--breath-scale', '0.9');
    if (cue) cue.textContent = phase.title;
    if (prompt) prompt.textContent = promptAt(phase.prompts, session.phaseElapsed, phase.seconds);
  }
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  lastTick = 0;
}

function loop(now) {
  if (!state.session || state.screen !== 'session') return;
  if (!lastTick) lastTick = now;
  const delta = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (!state.session.paused) {
    state.session.phaseElapsed += delta;
    state.session.totalElapsed += delta;
    const phase = currentPhase();
    if (state.session.phaseElapsed >= phase.seconds) {
      advancePhase(false);
      return;
    }
    paintSession();
  }
  raf = requestAnimationFrame(loop);
}

function startLoop() {
  stopLoop();
  raf = requestAnimationFrame(loop);
}

async function beginSession(fromFavorite) {
  await soundscape.unlock();
  soundscape.setVolume(state.volume);
  soundscape.setMuted(state.muted);
  soundscape.startAmbient(state.sound);
  soundscape.chime();
  state.session = {
    phaseIndex: 0,
    phaseElapsed: 0,
    totalElapsed: 0,
    paused: false,
    startedAt: new Date().toISOString(),
    fromFavorite: Boolean(fromFavorite),
  };
  state.screen = 'session';
  state.result = null;
  state.afterMood = null;
  state.favoriteSaved = false;
  render();
  startLoop();
}

function finishSession() {
  stopLoop();
  soundscape.halt();
  const elapsedSec = Math.round(state.session?.totalElapsed || 0);
  const result = {
    id: `${Date.now()}`,
    endedAt: new Date().toISOString(),
    duration: state.duration,
    mood: state.mood,
    sound: state.sound,
    seed: state.seed,
    elapsedSec,
    phases: state.regia.length,
    moodAfter: null,
  };
  state.result = result;
  saveSession(result);
  state.screen = 'complete';
  state.session = null;
  render();
}

function advancePhase(skipped) {
  const session = state.session;
  if (!session) return;
  const phase = currentPhase();
  if (!skipped) {
    session.totalElapsed += Math.max(0, phase.seconds - session.phaseElapsed);
  }
  if (session.phaseIndex >= state.regia.length - 1) {
    finishSession();
    return;
  }
  session.phaseIndex += 1;
  session.phaseElapsed = 0;
  soundscape.chime();
  renderSession();
  startLoop();
}

async function togglePause() {
  if (!state.session) return;
  state.session.paused = !state.session.paused;
  if (state.session.paused) await soundscape.pause();
  else {
    await soundscape.resume();
    lastTick = 0;
  }
  renderSession();
}

function exitSession() {
  const elapsed = state.session?.totalElapsed || 0;
  stopLoop();
  soundscape.halt();
  if (elapsed >= 20) {
    saveSession({
      id: `${Date.now()}`,
      endedAt: new Date().toISOString(),
      duration: state.duration,
      mood: state.mood,
      sound: state.sound,
      seed: state.seed,
      elapsedSec: Math.round(elapsed),
      phases: state.regia.length,
      moodAfter: null,
    });
  }
  state.session = null;
  state.screen = 'setup';
  render();
}

function applyFavorite(fav) {
  state.duration = fav.duration;
  state.mood = fav.mood;
  state.sound = fav.sound;
  state.seed = fav.seed ?? 0;
  state.soundTouched = true;
  refreshRegia();
}

app.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'duration') {
    state.duration = Number(target.dataset.value);
    refreshRegia();
    render();
  } else if (action === 'mood') {
    state.mood = target.dataset.value;
    if (!state.soundTouched) state.sound = moodById(state.mood).sound;
    refreshRegia();
    render();
  } else if (action === 'sound') {
    state.sound = target.dataset.value;
    state.soundTouched = true;
    render();
  } else if (action === 'shuffle') {
    state.seed += 1;
    refreshRegia();
    render();
  } else if (action === 'start') {
    await beginSession(false);
  } else if (action === 'toggle-pause') {
    await togglePause();
  } else if (action === 'skip') {
    advancePhase(true);
  } else if (action === 'exit') {
    exitSession();
  } else if (action === 'mute') {
    state.muted = !state.muted;
    soundscape.setMuted(state.muted);
    persistPrefs();
    const button = target;
    button.setAttribute('aria-pressed', String(state.muted));
    button.setAttribute('aria-label', state.muted ? 'Riattiva audio' : 'Silenzia');
    button.textContent = state.muted ? '🔇' : '🔈';
  } else if (action === 'open-drawer') {
    state.drawer = true;
    render();
  } else if (action === 'close-drawer') {
    state.drawer = false;
    render();
  } else if (action === 'after') {
    state.afterMood = target.dataset.value;
    if (state.result) {
      state.result.moodAfter = state.afterMood;
      updateLatestSession(state.result.id, { moodAfter: state.afterMood });
    }
    render();
    state.drawer = false;
  } else if (action === 'save-fav') {
    const preset = {
      id: comboId(state),
      duration: state.duration,
      mood: state.mood,
      sound: state.sound,
      seed: state.seed,
    };
    saveFavorite(preset);
    state.favoriteSaved = true;
    render();
  } else if (action === 'again') {
    state.screen = 'setup';
    state.drawer = false;
    render();
  } else if (action === 'replay') {
    const fav = loadFavorites().find((item) => item.id === target.dataset.id);
    if (!fav) return;
    applyFavorite(fav);
    state.drawer = false;
    await beginSession(true);
  } else if (action === 'forget') {
    removeFavorite(target.dataset.id);
    render();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id !== 'volume') return;
  state.volume = Number(event.target.value);
  soundscape.setVolume(state.volume);
  persistPrefs();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.drawer) {
    state.drawer = false;
    render();
  }
  if (state.screen === 'session' && (event.key === ' ' || event.key === 'Spacebar')) {
    event.preventDefault();
    togglePause();
  }
});

refreshRegia();
render();
