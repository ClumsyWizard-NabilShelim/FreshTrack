const STORAGE_KEY = 'freshtrack_state_v1';

export function loadState(fallbackState) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallbackState;
    const parsed = JSON.parse(raw);
    return {
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : fallbackState.inventory,
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : fallbackState.activityLog,
      settings: { ...fallbackState.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return fallbackState;
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors during live demos
  }
}

export function clearStoredState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // No-op
  }
}