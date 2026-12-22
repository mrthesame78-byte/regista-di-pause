const HISTORY_KEY = 'regista-di-pause:history';
const FAVORITES_KEY = 'regista-di-pause:favorites';
const PREFS_KEY = 'regista-di-pause:prefs';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be blocked; the session still works */
  }
}

export function loadHistory() {
  const items = read(HISTORY_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function saveSession(entry) {
  const history = loadHistory();
  history.unshift(entry);
  write(HISTORY_KEY, history.slice(0, 40));
  return history;
}

export function updateLatestSession(id, patch) {
  const history = loadHistory();
  if (history[0]?.id === id) {
    history[0] = { ...history[0], ...patch };
    write(HISTORY_KEY, history);
  }
  return history;
}

export function loadFavorites() {
  const items = read(FAVORITES_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function saveFavorite(preset) {
  const favorites = loadFavorites().filter((item) => item.id !== preset.id);
  favorites.unshift(preset);
  write(FAVORITES_KEY, favorites.slice(0, 12));
  return favorites;
}

export function removeFavorite(id) {
  const favorites = loadFavorites().filter((item) => item.id !== id);
  write(FAVORITES_KEY, favorites);
  return favorites;
}

export function totalSeconds(history = loadHistory()) {
  return history.reduce((sum, item) => sum + (item.elapsedSec || 0), 0);
}

export function formatLived(seconds) {
  const safe = Math.max(0, Math.round(seconds || 0));
  if (safe < 60) return `${safe} s`;
  const minutes = Math.round(safe / 60);
  return minutes === 1 ? '1 min' : `${minutes} min`;
}

export function loadPrefs() {
  return {
    volume: 0.72,
    muted: false,
    ...read(PREFS_KEY, {}),
  };
}

export function savePrefs(prefs) {
  write(PREFS_KEY, prefs);
}

export function comboId({ duration, mood, sound, seed }) {
  return `${duration}-${mood}-${sound}-${seed}`;
}
