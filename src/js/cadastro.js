/**
 * Script da página cadastro.html (Cadastro de Jogo + Busca CheapShark API).
 * Demonstra:
 * - ID 11: validação HTML5 nativa + mensagens cliente
 * - ID 12: validação com REGEX (ano, horas, URL da capa, data YYYY-MM-DD)
 * - ID 13: coleta de <select>, radio e checkbox
 * - ID 20: eventos, manipulação do DOM e animações com jQuery
 * - ID 21: jQuery Mask Plugin nos campos ano, horas e data de conclusão
 * - ID 22: POST /jogos e PATCH /jogos/:id no JSON Server
 * - ID 23: GET /plataformas e GET /jogos/:id no JSON Server
 * - ID 24: consulta real à CheapShark API com tratamento de erros e preenchimento do formulário
 */
(function (global, $) {
  "use strict";

  var Api = global.PurpleListApi;
  var PublicApi = global.PurpleListPublicApi;
  var Validation = global.PurpleListValidation;
  var UI = global.PurpleListUI;

  var editModeId = null;
  var lastApiResults = [];

  function applyMasks() {
    // ID 21: configuração do jQuery Mask Plugin
    $("#anoJogo").mask("0000");
    $("#horasJogo").mask("0000");
    $("#dataConclusao").mask("0000-00-00");
  }

  function updateLivePreview() {
    var titulo = $("#tituloJogo").val().trim() || "Título do Jogo";
    var genero = $("#generoJogo").val().trim() || "Gênero";
    var ano = $("#anoJogo").val().trim() || "2026";
    var horas = $("#horasJogo").val().trim() || "0";
    var capaUrl = $("#capaUrlJogo").val().trim() || "assets/img/gow-ragnarok-800w.webp";
    var plataformaId = $("#plataformaJogo").val() || "ps5";
    var status = $('input[name="status"]:checked').val() || "Jogando";
    var cheapsharkId = $("#cheapsharkIdJogo").val().trim();
    var menorPreco = $("#precoReferenciaJogo").val().trim();

    var platMeta = UI.getPlatformMeta(plataformaId);
    var statusMeta = UI.getStatusMeta(status);

    $("#previewTitulo").text(titulo);
    $("#previewGeneroAno").text(genero + " • " + ano);
    $("#previewHoras").html(
      '<i class="bi bi-clock me-1" aria-hidden="true"></i>' + UI.escapeHtml(horas) + "h jogadas"
    );

    if (cheapsharkId && menorPreco) {
      $("#previewExternalInfo").text("CheapShark #" + cheapsharkId + " • " + menorPreco);
    } else if (cheapsharkId) {
      $("#previewExternalInfo").text("CheapShark #" + cheapsharkId);
    } else {
      $("#previewExternalInfo").text("Cadastro manual");
    }

    $("#previewPlatformBadge").html(
      '<i class="bi ' + platMeta.icon + '" aria-hidden="true"></i>' + UI.escapeHtml(platMeta.short)
    );
    $("#previewStatusBadge")
      .attr("class", "pl-status-badge " + statusMeta.css)
      .text(statusMeta.label);
    $("#previewMediaContainer").html(
      UI.renderCoverMarkup(
        capaUrl,
        "Pré-visualização de " + titulo,
        "(max-width: 991.98px) 90vw, 420px",
        false
      )
    );
  }

  async function loadPlatformsAndEditGame() {
    try {
      var plataformas = await Api.getPlataformas();
      var options = '<option value="">Selecione a plataforma</option>';
      plataformas.forEach(function (plat) {
        options +=
          '<option value="' +
          UI.escapeHtml(plat.id) +
          '">' +
          UI.escapeHtml(plat.nome) +
          " (" +
          UI.escapeHtml(plat.fabricante) +
          ")</option>";
      });
      $("#plataformaJogo").html(options);
    } catch {
      // Mantém as opções HTML padrão se o JSON Server estiver desligado
    }

    var params = new URLSearchParams(global.location.search);
    editModeId = params.get("editId");

    if (editModeId) {
      try {
        var jogo = await Api.getJogoById(editModeId);
        $("#tituloPaginaCadastro").text("Editar Jogo");
        $("#btnSalvarJogo").html(
          '<i class="bi bi-check2-circle me-1" aria-hidden="true"></i>Atualizar Jogo'
        );
        $("#cheapsharkIdJogo").val(jogo.cheapsharkId || "");
        $("#precoReferenciaJogo").val(jogo.menorPreco || "");
        $("#tituloJogo").val(jogo.titulo || "");
        $("#plataformaJogo").val(jogo.plataformaId || "");
        $("#generoJogo").val(jogo.genero || "");
        $("#anoJogo").val(jogo.anoLancamento || "");
        $("#horasJogo").val(jogo.horasJogadas != null ? jogo.horasJogadas : 0);
        $("#dataConclusao").val(jogo.dataConclusao || "");
        $("#capaUrlJogo").val(jogo.capaUrl || "");
        $('input[name="status"][value="' + jogo.status + '"]').prop("checked", true);
        $("#destaquePerfil").prop("checked", Boolean(jogo.destaque));
      } catch {
        UI.showFeedback(
          $("#cadastroFeedback"),
          "warning",
          "Não foi possível carregar o jogo #" + editModeId + " no JSON Server."
        );
      }
    }

    updateLivePreview();
  }

  async function handlePublicApiSearch() {
    var query = $("#buscaPublicaInput").val();
    var $feedback = $("#apiPublicaFeedback");
    var $list = $("#apiPublicaResultados");

    $feedback.empty();
    $list.html(
      '<div class="pl-panel py-3 text-center small pl-text-muted">' +
        '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>' +
        "Consultando CheapShark API..." +
        "</div>"
    );

    try {
      var games = await PublicApi.searchGames(query);
      lastApiResults = games;

      var html = games
        .map(function (game, index) {
          return (
            '<div class="pl-rawg-suggestion">' +
            '<div class="pl-rawg-suggestion__thumb">' +
            '<img src="' +
            UI.escapeHtml(game.capaUrl) +
            '" alt="Miniatura de ' +
            UI.escapeHtml(game.titulo) +
            '" width="400" height="250" loading="lazy">' +
            "</div>" +
            '<div class="flex-grow-1 min-w-0">' +
            '<div class="fw-semibold text-truncate">' +
            UI.escapeHtml(game.titulo) +
            "</div>" +
            '<div class="small pl-text-muted">Menor preço: <strong class="text-light">' +
            UI.escapeHtml(game.menorPreco) +
            "</strong> • ID #" +
            UI.escapeHtml(game.cheapsharkId) +
            (game.steamAppID ? " • Steam #" + UI.escapeHtml(game.steamAppID) : "") +
            "</div>" +
            "</div>" +
            '<button type="button" class="btn btn-outline-light btn-sm btn-usar-api" data-api-index="' +
            index +
            '">Usar dados</button>' +
            "</div>"
          );
        })
        .join("");

      $list.hide().html(html).fadeIn(220);
    } catch (err) {
      lastApiResults = [];
      $list.empty();
      var variant = err.code === "EMPTY_RESULTS" ? "warning" : "danger";
      UI.showFeedback($feedback, variant, err.message);
    }
  }

  function validateGameForm() {
    var formEl = document.getElementById("formCadastroJogo");
    var tituloEl = document.getElementById("tituloJogo");
    var platEl = document.getElementById("plataformaJogo");
    var generoEl = document.getElementById("generoJogo");
    var anoEl = document.getElementById("anoJogo");
    var horasEl = document.getElementById("horasJogo");
    var dataEl = document.getElementById("dataConclusao");
    var capaEl = document.getElementById("capaUrlJogo");

    var statusValue = $('input[name="status"]:checked').val();
    var allValid = true;

    // Título (mínimo 2 caracteres)
    var tituloOk = tituloEl.value.trim().length >= 2 && tituloEl.value.trim().length <= 120;
    Validation.setFieldValidity(
      tituloEl,
      tituloOk,
      "Informe o título do jogo (entre 2 e 120 caracteres)."
    );
    allValid = allValid && tituloOk;

    // Plataforma (<select> obrigatório)
    var platOk = platEl.value.trim() !== "";
    Validation.setFieldValidity(platEl, platOk, "Selecione a plataforma do jogo.");
    allValid = allValid && platOk;

    // Gênero
    var generoOk = generoEl.value.trim().length >= 2;
    Validation.setFieldValidity(generoEl, generoOk, "Informe o gênero principal do jogo.");
    allValid = allValid && generoOk;

    // Ano com REGEX (1970–2039)
    var anoOk = Validation.REGEX.year.test(anoEl.value.trim());
    Validation.setFieldValidity(anoEl, anoOk, "Informe um ano válido com 4 dígitos (ex.: 2022).");
    allValid = allValid && anoOk;

    // Horas com REGEX
    var horasOk = Validation.REGEX.hours.test(horasEl.value.trim());
    Validation.setFieldValidity(horasEl, horasOk, "Informe um número inteiro de horas (0 a 9999).");
    allValid = allValid && horasOk;

    // Data de conclusão: obrigatória quando status === Concluido
    var dataVal = dataEl.value.trim();
    var dataOk = true;
    var dataMsg = "";
    if (statusValue === "Concluido" && !dataVal) {
      dataOk = false;
      dataMsg = "Para jogos concluídos, informe a data no formato YYYY-MM-DD.";
    } else if (dataVal && !Validation.isValidIsoDate(dataVal)) {
      dataOk = false;
      dataMsg = "Data inválida. Use o formato YYYY-MM-DD (ex.: 2026-08-20).";
    }
    Validation.setFieldValidity(dataEl, dataOk, dataMsg);
    allValid = allValid && dataOk;

    // URL da capa com REGEX
    var capaOk = Validation.REGEX.coverUrl.test(capaEl.value.trim());
    Validation.setFieldValidity(
      capaEl,
      capaOk,
      "Informe uma URL http(s) válida ou um caminho local (assets/img/...)."
    );
    allValid = allValid && capaOk;

    formEl.classList.add("was-validated");
    return allValid && formEl.checkValidity();
  }

  function bindEvents() {
    $("#btnBuscarApi").on("click", handlePublicApiSearch);

    $("#buscaPublicaInput").on("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        handlePublicApiSearch();
      }
    });

    // Preenchimento automático dos campos compatíveis retornados pela CheapShark API
    $("#apiPublicaResultados").on("click", ".btn-usar-api", function () {
      var idx = Number($(this).data("api-index"));
      var selected = lastApiResults[idx];
      if (!selected) {
        return;
      }

      $("#cheapsharkIdJogo").val(selected.cheapsharkId);
      $("#precoReferenciaJogo").val(selected.menorPreco);
      $("#tituloJogo").val(selected.titulo);
      $("#capaUrlJogo").val(selected.capaUrl);

      $(".btn-usar-api")
        .removeClass("btn-primary")
        .addClass("btn-outline-light")
        .text("Usar dados");
      $(this).removeClass("btn-outline-light").addClass("btn-primary").text("Selecionado");

      Validation.clearFieldStates(document.getElementById("formCadastroJogo"));
      updateLivePreview();

      UI.showFeedback(
        $("#apiPublicaFeedback"),
        "success",
        'Título e capa de "' +
          selected.titulo +
          '" (' +
          selected.menorPreco +
          ") preenchidos no formulário! Complete plataforma, gênero e ano."
      );
    });

    $("#formCadastroJogo").on("input change", "input, select", updateLivePreview);

    $("#formCadastroJogo").on("reset", function () {
      var formEl = this;
      setTimeout(function () {
        $("#cheapsharkIdJogo").val("");
        $("#precoReferenciaJogo").val("");
        Validation.clearFieldStates(formEl);
        updateLivePreview();
      }, 0);
    });

    $("#formCadastroJogo").on("submit", async function (event) {
      event.preventDefault();
      $("#cadastroFeedback").empty();

      if (!validateGameForm()) {
        UI.showFeedback(
          $("#cadastroFeedback"),
          "danger",
          "Revise os campos destacados antes de salvar."
        );
        return;
      }

      var payload = {
        cheapsharkId: $("#cheapsharkIdJogo").val().trim(),
        menorPreco: $("#precoReferenciaJogo").val().trim(),
        titulo: $("#tituloJogo").val().trim(),
        capaUrl: $("#capaUrlJogo").val().trim(),
        plataformaId: $("#plataformaJogo").val(),
        genero: $("#generoJogo").val().trim(),
        anoLancamento: Number($("#anoJogo").val().trim()),
        horasJogadas: Number($("#horasJogo").val().trim()),
        status: $('input[name="status"]:checked').val(),
        dataConclusao: $("#dataConclusao").val().trim(),
        destaque: $("#destaquePerfil").is(":checked"),
      };

      try {
        if (editModeId) {
          // PUT /jogos/:id realiza a atualização completa do registro editado
          await Api.replaceJogo(editModeId, payload);
          UI.showFeedback(
            $("#cadastroFeedback"),
            "success",
            'Jogo "' + payload.titulo + '" atualizado com sucesso no JSON Server!'
          );
        } else {
          await Api.createJogo(payload);
          UI.showFeedback(
            $("#cadastroFeedback"),
            "success",
            'Jogo "' + payload.titulo + '" cadastrado com sucesso no JSON Server!'
          );
        }
      } catch (err) {
        UI.showFeedback($("#cadastroFeedback"), "danger", err.message);
      }
    });
  }

  $(function () {
    applyMasks();
    bindEvents();
    loadPlatformsAndEditGame();
  });
})(window, window.jQuery);
