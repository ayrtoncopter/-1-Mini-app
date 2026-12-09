/**
 * Capa de persistencia desacoplada para TallerPro.
 * Actualmente usa LocalStorage; cada repositorio puede migrarse
 * a tablas de Supabase (workshop_profiles, quotes, kanban_projects)
 * sin modificar los componentes ni el contexto principal.
 *
 * Todas las escrituras devuelven true/false: quien llama solo debe
 * confirmar "guardado" al usuario si la escritura devolvió true.
 */

export const STORAGE_KEYS = {
  WORKSHOP: 'tallerpro_v1_workshop',
  QUOTES: 'tallerpro_v1_quotes',
  PROJECTS: 'tallerpro_v1_projects',
  DRAFT: 'tallerpro_v1_draft',
};

// Permite inyectar un almacenamiento simulado (pruebas de cuota agotada / escritura denegada).
let storageOverride = null;
export function __setStorageForTests(storage) {
  storageOverride = storage;
}
function getStorage() {
  return storageOverride || globalThis.localStorage;
}

function safeRead(key, fallback) {
  try {
    const raw = getStorage().getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    getStorage().setItem(key, JSON.stringify(value));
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
  draft: {
    get(defaultValue) {
      return safeRead(STORAGE_KEYS.DRAFT, defaultValue);
    },
    save(draft) {
      return safeWrite(STORAGE_KEYS.DRAFT, draft);
    },
  },
  clearAll() {
    Object.values(STORAGE_KEYS).forEach((k) => getStorage().removeItem(k));
  },
};
