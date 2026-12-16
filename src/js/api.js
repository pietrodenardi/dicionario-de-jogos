/**
 * Cliente da API Fake (JSON Server) — ID 22 (persistência) e ID 23 (exibição).
 * Utiliza Fetch API com async/await sobre os endpoints definidos em docs/architecture.md.
 */
(function (global) {
  "use strict";

  async function request(endpoint, options) {
    var baseUrl = global.PurpleListConfig.getApiBaseUrl();
    if (!baseUrl) {
      var noUrlError = new Error(
        "Nenhuma URL de servidor JSON Server configurada para este domínio. Em produção no GitHub Pages, hospede o JSON Server separadamente e informe a URL."
      );
      noUrlError.code = "NO_API_URL";
      throw noUrlError;
    }

    var url = baseUrl + endpoint;
    var fetchOptions = Object.assign(
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
      options || {}
    );

    var response;
    try {
      response = await global.fetch(url, fetchOptions);
    } catch {
      var offlineError = new Error(
        "Não foi possível conectar ao JSON Server (" +
          baseUrl +
          "). Verifique se o comando `npm run api` está rodando."
      );
      offlineError.code = "NETWORK_ERROR";
      throw offlineError;
    }

    if (!response.ok) {
      var httpError = new Error("Erro HTTP " + response.status + " ao acessar " + endpoint);
      httpError.code = "HTTP_ERROR";
      httpError.status = response.status;
      throw httpError;
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  // --- Leituras (GET) — ID 23 ---
  function getJogos() {
    return request("/jogos");
  }

  function getJogoById(id) {
    return request("/jogos/" + encodeURIComponent(id));
  }

  function getPlataformas() {
    return request("/plataformas");
  }

  function getAvaliacoes(jogoId) {
    if (jogoId) {
      return request("/avaliacoes?jogoId=" + encodeURIComponent(jogoId));
    }
    return request("/avaliacoes");
  }

  // --- Escritas e Remoções (POST / PUT / PATCH / DELETE) — ID 22 ---
  function createJogo(jogoData) {
    return request("/jogos", {
      method: "POST",
      body: JSON.stringify(jogoData),
    });
  }

  // Atualização completa de um registro (PUT /jogos/:id)
  function replaceJogo(id, fullJogoData) {
    return request("/jogos/" + encodeURIComponent(id), {
      method: "PUT",
      body: JSON.stringify(fullJogoData),
    });
  }

  // Atualização parcial de um registro (PATCH /jogos/:id)
  function updateJogo(id, partialData) {
    return request("/jogos/" + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify(partialData),
    });
  }

  function deleteJogo(id) {
    return request("/jogos/" + encodeURIComponent(id), {
      method: "DELETE",
    });
  }

  function createAvaliacao(avaliacaoData) {
    return request("/avaliacoes", {
      method: "POST",
      body: JSON.stringify(avaliacaoData),
    });
  }

  global.PurpleListApi = {
    getJogos: getJogos,
    getJogoById: getJogoById,
    getPlataformas: getPlataformas,
    getAvaliacoes: getAvaliacoes,
    createJogo: createJogo,
    replaceJogo: replaceJogo,
    updateJogo: updateJogo,
    deleteJogo: deleteJogo,
    createAvaliacao: createAvaliacao,
  };
})(window);
