/**
 * Capa de persistencia desacoplada para TallerPro.
 * Actualmente usa LocalStorage; cada repositorio puede migrarse
 * a tablas de Supabase (workshop_profiles, quotes, kanban_projects)
 * sin modificar los componentes ni el contexto principal.
 */

const STORAGE_KEYS = {
  WORKSHOP: 'tallerpro_v1_workshop',
  QUOTES: 'tallerpro_v1_quotes',
  PROJECTS: 'tallerpro_v1_projects',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storageService = {
  workshop: {
    get(defaultValue) {
      return safeRead(STORAGE_KEYS.WORKSHOP, defaultValue);
    },
    save(profile) {
      return safeWrite(STORAGE_KEYS.WORKSHOP, profile);
    },
  },
  quotes: {
    getAll(defaultValue) {
      return safeRead(STORAGE_KEYS.QUOTES, defaultValue);
    },
    saveAll(quotes) {
      return safeWrite(STORAGE_KEYS.QUOTES, quotes);
    },
  },
  projects: {
    getAll(defaultValue) {
      return safeRead(STORAGE_KEYS.PROJECTS, defaultValue);
    },
    saveAll(projects) {
      return safeWrite(STORAGE_KEYS.PROJECTS, projects);
    },
  },
  clearAll() {
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
  },
};
