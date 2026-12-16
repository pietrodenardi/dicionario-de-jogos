/**
 * Integração com a API Pública Real: CheapShark API (ID 24).
 * Documentação oficial: https://apidocs.cheapshark.com/
 * Endpoint utilizado: https://www.cheapshark.com/api/1.0/games?title=NOME_DO_JOGO
 *
 * A CheapShark não exige chave de API e retorna cabeçalhos CORS (Access-Control-Allow-Origin: *),
 * permitindo consultas reais diretamente do navegador, inclusive no GitHub Pages.
 */
(function (global) {
  "use strict";

  /**
   * Pesquisa jogos pelo nome na CheapShark API e normaliza os dados para a interface.
   * Trata entrada vazia, falha de conexão, status HTTP inválido e lista de resultados vazia.
   */
  async function searchGames(searchTerm) {
    var cleanQuery = String(searchTerm || "").trim();

    if (!cleanQuery) {
      var emptyQueryErr = new Error("Digite o nome de um jogo para pesquisar na CheapShark.");
      emptyQueryErr.code = "EMPTY_QUERY";
      throw emptyQueryErr;
    }

    var endpoint =
      global.PurpleListConfig.CHEAPSHARK_API_URL +
      "?title=" +
      encodeURIComponent(cleanQuery) +
      "&limit=6";

    var response;
    try {
      response = await global.fetch(endpoint);
    } catch {
      var netErr = new Error(
        "Falha de conexão com a CheapShark API. Verifique sua internet ou utilize o cadastro manual."
      );
      netErr.code = "NETWORK_ERROR";
      throw netErr;
    }

    if (!response.ok) {
      var apiErr = new Error(
        "Resposta inválida da CheapShark API (HTTP " +
          response.status +
          "). Você pode continuar com o cadastro manual."
      );
      apiErr.code = "HTTP_ERROR";
      apiErr.status = response.status;
      throw apiErr;
    }

    var payload;
    try {
      payload = await response.json();
    } catch {
      var invalidJsonErr = new Error(
        "Não foi possível interpretar os dados retornados pela CheapShark."
      );
      invalidJsonErr.code = "INVALID_JSON";
      throw invalidJsonErr;
    }

    var results = Array.isArray(payload) ? payload : [];

    if (results.length === 0) {
      var notFoundErr = new Error(
        'Nenhum jogo encontrado para "' +
          cleanQuery +
          '" na CheapShark. Você pode cadastrar manualmente.'
      );
      notFoundErr.code = "EMPTY_RESULTS";
      throw notFoundErr;
    }

    return results.map(function (game) {
      var priceNumber = Number(game.cheapest);
      var formattedPrice = !Number.isNaN(priceNumber)
        ? "US$ " + priceNumber.toFixed(2)
        : "Indisponível";

      return {
        cheapsharkId: String(game.gameID || ""),
        steamAppID: game.steamAppID ? String(game.steamAppID) : "",
        titulo: game.external || "Sem título",
        capaUrl: game.thumb || "assets/img/gow-ragnarok-800w.webp",
        menorPreco: formattedPrice,
      };
    });
  }

  global.PurpleListPublicApi = {
    searchGames: searchGames,
  };
})(window);
