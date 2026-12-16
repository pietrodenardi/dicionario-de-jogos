/**
 * Configuração central da aplicação PurpleList / Backlog Log.
 * Permite alternar facilmente a URL da API (JSON Server) entre ambiente local e produção (GitHub Pages).
 */
(function (global) {
  "use strict";

  var STORAGE_API_URL_KEY = "purplelist_api_url";

  // Endereço padrão quando o projeto roda localmente com `npm run api`
  var DEFAULT_LOCAL_API_URL = "http://localhost:3000";

  // Caso você hospede o JSON Server online (ex.: Render ou Railway),
  // preencha a URL pública abaixo para o GitHub Pages consumir automaticamente:
  var DEFAULT_PROD_API_URL = "";

  function isLocalEnvironment() {
    var host = global.location.hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "";
  }

  function getApiBaseUrl() {
    var customUrl = "";
    try {
      customUrl = (global.localStorage.getItem(STORAGE_API_URL_KEY) || "").trim();
    } catch (err) {
      customUrl = "";
    }

    if (customUrl) {
      return customUrl.replace(/\/+$/, "");
    }

    if (isLocalEnvironment()) {
      return DEFAULT_LOCAL_API_URL;
    }

    return DEFAULT_PROD_API_URL.replace(/\/+$/, "");
  }

  global.PurpleListConfig = {
    STORAGE_API_URL_KEY: STORAGE_API_URL_KEY,
    DEFAULT_LOCAL_API_URL: DEFAULT_LOCAL_API_URL,
    DEFAULT_PROD_API_URL: DEFAULT_PROD_API_URL,
    CHEAPSHARK_API_URL: "https://www.cheapshark.com/api/1.0/games",
    isLocalEnvironment: isLocalEnvironment,
    getApiBaseUrl: getApiBaseUrl,
  };
})(window);
