/**
 * Módulo de Web Storage (ID 14): leitura e escrita em sessionStorage e localStorage.
 * - sessionStorage: guarda a sessão temporária do jogador logado.
 * - localStorage: guarda preferências de filtro/ordenação, e-mail lembrado e URL da API.
 */
(function (global) {
  "use strict";

  var SESSION_KEY = "purplelist_session";
  var PREFS_KEY = "purplelist_prefs";
  var REMEMBER_EMAIL_KEY = "purplelist_remembered_email";

  function readJson(storage, key, fallback) {
    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  // --- Sessão do jogador (sessionStorage) ---
  function saveSession(userObj) {
    return writeJson(global.sessionStorage, SESSION_KEY, userObj);
  }

  function getSession() {
    return readJson(global.sessionStorage, SESSION_KEY, null);
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
    } catch (err) {
      // Ignora erro caso storage esteja bloqueado
    }
  }

  // --- Preferências da biblioteca (localStorage) ---
  function getPreferences() {
    return readJson(global.localStorage, PREFS_KEY, {
      busca: "",
      plataforma: "todas",
      status: "todos",
      ordenacao: "recentes",
    });
  }

  function savePreferences(partialPrefs) {
    var current = getPreferences();
    var merged = Object.assign({}, current, partialPrefs);
    writeJson(global.localStorage, PREFS_KEY, merged);
    return merged;
  }

  // --- E-mail lembrado e URL customizada da API (localStorage) ---
  function saveRememberedEmail(email) {
    try {
      if (email) {
        global.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
      } else {
        global.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch (err) {
      // Ignora erro
    }
  }

  function getRememberedEmail() {
    try {
      return global.localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
    } catch (err) {
      return "";
    }
  }

  function saveCustomApiUrl(url) {
    try {
      var clean = String(url || "").trim().replace(/\/+$/, "");
      if (clean) {
        global.localStorage.setItem(global.PurpleListConfig.STORAGE_API_URL_KEY, clean);
      } else {
        global.localStorage.removeItem(global.PurpleListConfig.STORAGE_API_URL_KEY);
      }
    } catch (err) {
      // Ignora erro
    }
  }

  global.PurpleListStorage = {
    saveSession: saveSession,
    getSession: getSession,
    clearSession: clearSession,
    getPreferences: getPreferences,
    savePreferences: savePreferences,
    saveRememberedEmail: saveRememberedEmail,
    getRememberedEmail: getRememberedEmail,
    saveCustomApiUrl: saveCustomApiUrl,
  };
})(window);
