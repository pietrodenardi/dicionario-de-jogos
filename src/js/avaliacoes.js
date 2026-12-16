/**
 * Script da página avaliacoes.html (Avaliações & Diário de Zeramentos).
 * Demonstra:
 * - ID 11 e ID 12: validação HTML nativa + REGEX de data (YYYY-MM-DD)
 * - ID 13: coleta de <select>, radio (nota 1 a 5) e checkbox
 * - ID 20: manipulação de DOM, eventos e animações jQuery
 * - ID 21: jQuery Mask Plugin no campo de data da avaliação
 * - ID 22: POST /avaliacoes no JSON Server
 * - ID 23: GET /avaliacoes e GET /jogos para montar lista, select e carousel
 */
(function (global, $) {
  "use strict";

  var Api = global.PurpleListApi;
  var Validation = global.PurpleListValidation;
  var UI = global.PurpleListUI;

  var state = {
    jogosMap: {},
    jogos: [],
    avaliacoes: [],
  };

  function renderCarousel(avaliacoes) {
    var $inner = $("#carouselZeradosInner");
    if (avaliacoes.length === 0) {
      $inner.html(
        '<div class="carousel-item active"><p class="mb-0 pl-text-muted">Nenhuma avaliação registrada ainda.</p></div>'
      );
      return;
    }

    var html = avaliacoes
      .map(function (av, idx) {
        var jogo = state.jogosMap[String(av.jogoId)] || {
          titulo: "Jogo #" + av.jogoId,
          capaUrl: "assets/img/gta-v-800w.webp",
          plataformaId: "ps5",
          horasJogadas: 0,
          genero: "Jogo",
        };
        var plat = UI.getPlatformMeta(jogo.plataformaId);

        return (
          '<div class="carousel-item ' +
          (idx === 0 ? "active" : "") +
          '">' +
          '<div class="pl-review-layout">' +
          '<div class="pl-review-layout__cover">' +
          '<div class="pl-thumb-frame">' +
          UI.renderCoverMarkup(
            jogo.capaUrl,
            "Capa de " + jogo.titulo,
            "(max-width: 767.98px) 90vw, 240px",
            idx > 0
          ) +
          "</div>" +
          "</div>" +
          '<div class="pl-review-layout__body">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">' +
          '<span class="pl-status-badge pl-status-badge--completed">Avaliado em ' +
          UI.escapeHtml(av.dataCriacao) +
          "</span>" +
          UI.renderStars(av.nota) +
          "</div>" +
          '<h2 class="h4 mb-1">' +
          UI.escapeHtml(jogo.titulo) +
          "</h2>" +
          '<p class="small pl-text-muted mb-2">' +
          UI.escapeHtml(plat.full) +
          " • " +
          (Number(jogo.horasJogadas) || 0) +
          "h jogadas • " +
          UI.escapeHtml(jogo.genero) +
          "</p>" +
          '<p class="mb-0">"' +
          UI.escapeHtml(av.reviewTexto) +
          '"</p>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    $inner.html(html);
  }

  function renderReviewsList(avaliacoes) {
    var $list = $("#listaAvaliacoes");
    if (avaliacoes.length === 0) {
      $list.html(
        '<div class="pl-panel"><p class="mb-0 pl-text-muted">Publique sua primeira análise no formulário ao lado.</p></div>'
      );
      return;
    }

    var ordered = avaliacoes.slice().reverse();
    var html = ordered
      .map(function (av) {
        var jogo = state.jogosMap[String(av.jogoId)] || {
          titulo: "Jogo #" + av.jogoId,
          capaUrl: "assets/img/gta-v-800w.webp",
          plataformaId: "ps5",
          horasJogadas: 0,
        };
        var plat = UI.getPlatformMeta(jogo.plataformaId);

        return (
          '<article class="pl-panel">' +
          '<div class="pl-review-layout">' +
          '<div class="pl-review-layout__cover">' +
          '<div class="pl-thumb-frame">' +
          UI.renderCoverMarkup(
            jogo.capaUrl,
            "Capa de " + jogo.titulo,
            "(max-width: 767.98px) 90vw, 220px",
            true
          ) +
          "</div>" +
          "</div>" +
          '<div class="pl-review-layout__body">' +
          '<div class="d-flex justify-content-between align-items-center gap-2 mb-1 flex-wrap">' +
          '<h3 class="h5 mb-0">' +
          UI.escapeHtml(jogo.titulo) +
          "</h3>" +
          UI.renderStars(av.nota) +
          "</div>" +
          '<p class="small pl-text-muted mb-2">Registrada em ' +
          UI.escapeHtml(av.dataCriacao) +
          " • " +
          UI.escapeHtml(plat.short) +
          " • " +
          (Number(jogo.horasJogadas) || 0) +
          "h</p>" +
          '<p class="mb-2">"' +
          UI.escapeHtml(av.reviewTexto) +
          '"</p>' +
          (av.recomenda !== false
            ? '<span class="badge text-bg-secondary"><i class="bi bi-hand-thumbs-up me-1" aria-hidden="true"></i>Recomendado</span>'
            : "") +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    $list.hide().html(html).fadeIn(220);
  }

  function populateGameSelect(jogos) {
    var $select = $("#jogoAvaliado");
    if (jogos.length === 0) {
      $select.html('<option value="">Nenhum jogo disponível</option>');
      return;
    }

    var options = '<option value="">Selecione um jogo</option>';
    jogos.forEach(function (jogo) {
      var plat = UI.getPlatformMeta(jogo.plataformaId);
      options +=
        '<option value="' +
        UI.escapeHtml(jogo.id) +
        '">' +
        UI.escapeHtml(jogo.titulo) +
        " (" +
        UI.escapeHtml(plat.short) +
        ")</option>";
    });
    $select.html(options);
  }

  async function loadReviewsPageData() {
    try {
      var res = await Promise.all([Api.getJogos(), Api.getAvaliacoes()]);
      state.jogos = Array.isArray(res[0]) ? res[0] : [];
      state.avaliacoes = Array.isArray(res[1]) ? res[1] : [];

      state.jogosMap = {};
      state.jogos.forEach(function (j) {
        state.jogosMap[String(j.id)] = j;
      });

      populateGameSelect(state.jogos);
      renderCarousel(state.avaliacoes);
      renderReviewsList(state.avaliacoes);
    } catch (err) {
      UI.showFeedback($("#avaliacoesFeedback"), "warning", err.message);
    }
  }

  function validateReviewForm() {
    var formEl = document.getElementById("formAvaliacao");
    var jogoEl = document.getElementById("jogoAvaliado");
    var textoEl = document.getElementById("reviewTexto");
    var dataEl = document.getElementById("dataAvaliacao");

    var allValid = true;

    var jogoOk = jogoEl.value.trim() !== "";
    Validation.setFieldValidity(jogoEl, jogoOk, "Selecione o jogo que você está avaliando.");
    allValid = allValid && jogoOk;

    var texto = textoEl.value.trim();
    var textoOk = texto.length >= 10 && texto.length <= 500;
    Validation.setFieldValidity(textoEl, textoOk, "Escreva uma análise entre 10 e 500 caracteres.");
    allValid = allValid && textoOk;

    var dataOk = Validation.isValidIsoDate(dataEl.value.trim());
    Validation.setFieldValidity(dataEl, dataOk, "Informe uma data válida no formato YYYY-MM-DD.");
    allValid = allValid && dataOk;

    formEl.classList.add("was-validated");
    return allValid && formEl.checkValidity();
  }

  $(function () {
    // ID 21: máscara YYYY-MM-DD via jQuery Mask Plugin
    $("#dataAvaliacao").mask("0000-00-00");
    if (!$("#dataAvaliacao").val()) {
      $("#dataAvaliacao").val(new Date().toISOString().slice(0, 10));
    }

    loadReviewsPageData();

    $("#formAvaliacao").on("submit", async function (event) {
      event.preventDefault();
      $("#avaliacoesFeedback").empty();

      if (!validateReviewForm()) {
        UI.showFeedback(
          $("#avaliacoesFeedback"),
          "danger",
          "Preencha todos os campos obrigatórios corretamente antes de publicar."
        );
        return;
      }

      var novaAvaliacao = {
        jogoId: $("#jogoAvaliado").val(),
        nota: Number($('input[name="nota"]:checked').val() || 5),
        reviewTexto: $("#reviewTexto").val().trim(),
        dataCriacao: $("#dataAvaliacao").val().trim(),
        recomenda: $("#recomendaJogo").is(":checked"),
      };

      try {
        await Api.createAvaliacao(novaAvaliacao);
        $("#reviewTexto").val("");
        Validation.clearFieldStates(this);
        await loadReviewsPageData();
        UI.showFeedback($("#avaliacoesFeedback"), "success", "Avaliação publicada com sucesso!");
      } catch (err) {
        UI.showFeedback($("#avaliacoesFeedback"), "danger", err.message);
      }
    });
  });
})(window, window.jQuery);
