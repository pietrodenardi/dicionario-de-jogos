/**
 * Script da página index.html (Biblioteca & Dashboard).
 * Demonstra:
 * - ID 13: leitura do <select> #filtroPlataforma e <select> de atualização no modal
 * - ID 14: persistência de filtros/ordenação no localStorage
 * - ID 20: manipulação de DOM, eventos e animações com jQuery
 * - ID 22: PATCH /jogos/:id e DELETE /jogos/:id no JSON Server
 * - ID 23: GET /jogos, GET /plataformas e GET /avaliacoes do JSON Server
 */
(function (global, $) {
  "use strict";

  var Api = global.PurpleListApi;
  var Storage = global.PurpleListStorage;
  var UI = global.PurpleListUI;

  var state = {
    jogos: [],
    plataformasMap: {},
    avaliacoesByJogo: {},
    currentModalGameId: null,
  };

  function renderStats(jogos, avaliacoes) {
    var total = jogos.length;
    var jogando = jogos.filter(function (j) {
      return j.status === "Jogando";
    }).length;
    var concluidos = jogos.filter(function (j) {
      return j.status === "Concluido";
    }).length;
    var horas = jogos.reduce(function (acc, j) {
      return acc + (Number(j.horasJogadas) || 0);
    }, 0);

    var media;
    if (avaliacoes.length > 0) {
      var somaNotas = avaliacoes.reduce(function (acc, a) {
        return acc + (Number(a.nota) || 0);
      }, 0);
      media = "Média de " + (somaNotas / avaliacoes.length).toFixed(1) + " estrelas";
    } else {
      media = "Nenhuma avaliação ainda";
    }

    $("#statTotalJogos").text(String(total).padStart(2, "0"));
    $("#statJogando").text(String(jogando).padStart(2, "0"));
    $("#statConcluidos").text(String(concluidos).padStart(2, "0"));
    $("#statMediaNotas").text(media);
    $("#statHorasTotais").text(horas + "h");
  }

  function renderHeroFocus(jogos) {
    var focus =
      jogos.find(function (j) {
        return j.status === "Jogando";
      }) || jogos[0];

    var $panel = $("#heroFocusPanel");
    if (!$panel.length || !focus) {
      return;
    }

    var statusMeta = UI.getStatusMeta(focus.status);
    var platMeta = UI.getPlatformMeta(focus.plataformaId, state.plataformasMap);
    var hours = Number(focus.horasJogadas) || 0;
    var pct = focus.status === "Concluido" ? 100 : Math.min(90, Math.max(15, hours * 2));

    $panel.html(
      '<div class="d-flex justify-content-between align-items-center mb-2">' +
        '<span class="small pl-text-muted">Foco Atual</span>' +
        '<span class="pl-status-badge ' +
        statusMeta.css +
        '">' +
        UI.escapeHtml(statusMeta.label) +
        "</span>" +
        "</div>" +
        '<div class="pl-thumb-frame mb-3">' +
        UI.renderCoverMarkup(
          focus.capaUrl,
          "Capa de " + focus.titulo,
          "(max-width: 991.98px) 90vw, 320px",
          false
        ) +
        "</div>" +
        '<h2 class="h6 mb-1">' +
        UI.escapeHtml(focus.titulo) +
        "</h2>" +
        '<p class="small pl-text-muted mb-2">' +
        UI.escapeHtml(platMeta.full) +
        " • " +
        hours +
        "h jogadas</p>" +
        '<div class="progress" role="progressbar" aria-label="Progresso estimado da campanha" aria-valuenow="' +
        pct +
        '" aria-valuemin="0" aria-valuemax="100" style="height: 0.45rem;">' +
        '<div class="progress-bar bg-primary" style="width: ' +
        pct +
        '%;"></div>' +
        "</div>"
    );
  }

  function buildGameCardHtml(jogo, isCompact) {
    var statusMeta = UI.getStatusMeta(jogo.status);
    var platMeta = UI.getPlatformMeta(jogo.plataformaId, state.plataformasMap);
    var reviews = state.avaliacoesByJogo[String(jogo.id)] || [];
    var latestReview = reviews[reviews.length - 1];

    var hoursText =
      jogo.status === "Desejos"
        ? '<i class="bi bi-bookmark-heart me-1" aria-hidden="true"></i>Wishlist'
        : jogo.status === "Backlog" && Number(jogo.horasJogadas) === 0
          ? '<i class="bi bi-hourglass-split me-1" aria-hidden="true"></i>Na fila'
          : '<i class="bi bi-clock me-1" aria-hidden="true"></i>' +
            (Number(jogo.horasJogadas) || 0) +
            "h jogadas";

    var starsHtml = "";
    if (!isCompact && latestReview) {
      starsHtml = UI.renderStars(latestReview.nota);
    }

    return (
      '<article class="pl-game-card">' +
      '<div class="pl-game-card__media">' +
      UI.renderCoverMarkup(
        jogo.capaUrl,
        "Arte de capa para " + jogo.titulo,
        "(max-width: 767.98px) 94vw, (max-width: 991.98px) 46vw, 30vw",
        true
      ) +
      '<div class="pl-game-card__overlay-top">' +
      '<span class="pl-platform-pill">' +
      '<i class="bi ' +
      platMeta.icon +
      '" aria-hidden="true"></i>' +
      UI.escapeHtml(platMeta.short) +
      "</span>" +
      '<span class="pl-status-badge ' +
      statusMeta.css +
      '">' +
      UI.escapeHtml(statusMeta.label) +
      "</span>" +
      "</div>" +
      "</div>" +
      '<div class="pl-game-card__body">' +
      '<h3 class="pl-game-card__title">' +
      UI.escapeHtml(jogo.titulo) +
      "</h3>" +
      '<p class="pl-game-card__genre">' +
      UI.escapeHtml(jogo.genero) +
      " • " +
      UI.escapeHtml(jogo.anoLancamento) +
      "</p>" +
      starsHtml +
      '<div class="pl-game-card__meta">' +
      "<span>" +
      hoursText +
      "</span>" +
      '<button type="button" class="btn btn-sm btn-primary btn-detalhes-jogo" data-jogo-id="' +
      UI.escapeHtml(jogo.id) +
      '">Ver Detalhes</button>' +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderFeaturedSection(jogos) {
    var $grid = $("#emAndamentoGrid");
    var featured = jogos.filter(function (j) {
      return j.destaque === true || j.status === "Jogando";
    });

    if (featured.length === 0) {
      featured = jogos.slice(0, 3);
    } else {
      featured = featured.slice(0, 3);
    }

    if (featured.length === 0) {
      $grid.html(
        '<div class="pl-panel"><p class="mb-0 pl-text-muted">Nenhum jogo em destaque ainda.</p></div>'
      );
      return;
    }

    var html = featured
      .map(function (jogo) {
        return buildGameCardHtml(jogo, true);
      })
      .join("");

    $grid.hide().html(html).fadeIn(220);
  }

  function getFilteredAndSortedGames() {
    var prefs = Storage.getPreferences();
    var term = String(prefs.busca || "")
      .toLowerCase()
      .trim();
    var platform = String(prefs.plataforma || "todas");
    var status = String(prefs.status || "todos");
    var sort = String(prefs.ordenacao || "recentes");

    var filtered = state.jogos.filter(function (jogo) {
      var matchesText =
        !term ||
        String(jogo.titulo).toLowerCase().indexOf(term) !== -1 ||
        String(jogo.genero).toLowerCase().indexOf(term) !== -1;

      var matchesPlatform = platform === "todas" || jogo.plataformaId === platform;
      var matchesStatus = status === "todos" || jogo.status === status;

      return matchesText && matchesPlatform && matchesStatus;
    });

    filtered.sort(function (a, b) {
      if (sort === "horas") {
        return (Number(b.horasJogadas) || 0) - (Number(a.horasJogadas) || 0);
      }
      if (sort === "alfabetica") {
        return String(a.titulo).localeCompare(String(b.titulo), "pt-BR");
      }
      return Number(b.id) - Number(a.id);
    });

    return filtered;
  }

  function renderLibraryGrid() {
    var $grid = $("#bibliotecaGrid");
    var list = getFilteredAndSortedGames();

    if (list.length === 0) {
      $grid.html(
        '<div class="col-12"><div class="pl-panel text-center py-4">' +
          '<p class="mb-2">Nenhum jogo encontrado com os filtros selecionados.</p>' +
          '<button type="button" id="btnLimparFiltros" class="btn btn-outline-light btn-sm">Limpar Filtros</button>' +
          "</div></div>"
      );
      return;
    }

    var html = list
      .map(function (jogo) {
        return '<div class="col-12 col-md-6 col-lg-4">' + buildGameCardHtml(jogo, false) + "</div>";
      })
      .join("");

    $grid.hide().html(html).fadeIn(200);
  }

  function syncControlsFromPreferences() {
    var prefs = Storage.getPreferences();
    $("#buscaBiblioteca").val(prefs.busca || "");
    $("#filtroPlataforma").val(prefs.plataforma || "todas");

    $("#filtroStatusPills .nav-link").removeClass("active");
    $('#filtroStatusPills .nav-link[data-status="' + (prefs.status || "todos") + '"]').addClass(
      "active"
    );

    $("#ordenacaoMenu .dropdown-item").removeClass("active");
    $(
      '#ordenacaoMenu .dropdown-item[data-sort="' + (prefs.ordenacao || "recentes") + '"]'
    ).addClass("active");
  }

  function openGameDetailsModal(jogoId) {
    var jogo = state.jogos.find(function (j) {
      return String(j.id) === String(jogoId);
    });
    if (!jogo) {
      return;
    }

    state.currentModalGameId = jogo.id;
    var statusMeta = UI.getStatusMeta(jogo.status);
    var platMeta = UI.getPlatformMeta(jogo.plataformaId, state.plataformasMap);
    var reviews = state.avaliacoesByJogo[String(jogo.id)] || [];
    var latestReview = reviews[reviews.length - 1];

    $("#modalDetalhesJogoLabel").text(jogo.titulo);
    $("#modalJogoCover").html(
      UI.renderCoverMarkup(
        jogo.capaUrl,
        "Capa de " + jogo.titulo,
        "(max-width: 767.98px) 90vw, 300px",
        false
      )
    );
    $("#modalJogoBadges").html(
      '<span class="pl-status-badge ' +
        statusMeta.css +
        '">' +
        UI.escapeHtml(statusMeta.label) +
        "</span>" +
        '<span class="pl-platform-pill">' +
        UI.escapeHtml(platMeta.full) +
        "</span>"
    );
    $("#modalJogoMeta").html(
      "<strong>Gênero:</strong> " +
        UI.escapeHtml(jogo.genero) +
        " • <strong>Lançamento:</strong> " +
        UI.escapeHtml(jogo.anoLancamento) +
        (jogo.cheapsharkId
          ? " • <strong>CheapShark ID:</strong> " + UI.escapeHtml(jogo.cheapsharkId)
          : "") +
        (jogo.menorPreco
          ? " • <strong>Menor preço:</strong> " + UI.escapeHtml(jogo.menorPreco)
          : "")
    );
    $("#modalJogoReview").html(
      latestReview
        ? '<p class="mb-0 fst-italic">"' +
            UI.escapeHtml(latestReview.reviewTexto) +
            '" (' +
            latestReview.nota +
            "/5 ★)</p>"
        : '<p class="mb-0 pl-text-muted">Este título ainda não possui avaliação publicada.</p>'
    );

    $("#modalQuickStatus").val(jogo.status);
    $("#modalQuickHoras").val(Number(jogo.horasJogadas) || 0);
    $("#modalBtnEditarCompleto").attr(
      "href",
      "cadastro.html?editId=" + encodeURIComponent(jogo.id)
    );
    $("#modalConfirmDeleteBox").hide();
    $("#modalFeedback").empty();

    var modalEl = document.getElementById("modalDetalhesJogo");
    var modalInstance = global.bootstrap.Modal.getOrCreateInstance(modalEl);
    modalInstance.show();
  }

  function renderApiOfflineHelper(err) {
    var $banner = $("#apiStatusBanner");
    var currentUrl = global.PurpleListConfig.getApiBaseUrl();
    var isLocal = global.PurpleListConfig.isLocalEnvironment();

    var explanation = isLocal
      ? "Para carregar e salvar dados reais localmente, inicie o JSON Server no terminal com `npm run api`."
      : "Você está acessando o front-end estático publicado online. Como o GitHub Pages não executa Node.js, informe abaixo a URL de um JSON Server hospedado externamente (ex.: Render/Railway).";

    $banner
      .html(
        '<div class="alert alert-warning mb-4" role="alert">' +
          '<div class="fw-semibold mb-1"><i class="bi bi-wifi-off me-2" aria-hidden="true"></i>' +
          UI.escapeHtml(err.message) +
          "</div>" +
          '<p class="small mb-2">' +
          explanation +
          "</p>" +
          '<div class="input-group input-group-sm" style="max-width: 34rem;">' +
          '<span class="input-group-text">URL JSON Server</span>' +
          '<input id="inputCustomApiUrl" type="url" class="form-control" placeholder="http://localhost:3000" value="' +
          UI.escapeHtml(currentUrl) +
          '">' +
          '<button id="btnSalvarCustomApiUrl" type="button" class="btn btn-primary">Conectar</button>' +
          "</div>" +
          "</div>"
      )
      .hide()
      .fadeIn(220);
  }

  async function loadDashboardData() {
    $("#apiStatusBanner").empty();
    try {
      var results = await Promise.all([Api.getJogos(), Api.getPlataformas(), Api.getAvaliacoes()]);

      state.jogos = Array.isArray(results[0]) ? results[0] : [];
      var plataformas = Array.isArray(results[1]) ? results[1] : [];
      var avaliacoes = Array.isArray(results[2]) ? results[2] : [];

      state.plataformasMap = {};
      var optionsHtml = '<option value="todas">Todas as plataformas</option>';
      plataformas.forEach(function (plat) {
        state.plataformasMap[plat.id] = plat;
        optionsHtml +=
          '<option value="' +
          UI.escapeHtml(plat.id) +
          '">' +
          UI.escapeHtml(plat.nome) +
          "</option>";
      });
      $("#filtroPlataforma").html(optionsHtml);

      state.avaliacoesByJogo = {};
      avaliacoes.forEach(function (av) {
        var key = String(av.jogoId);
        if (!state.avaliacoesByJogo[key]) {
          state.avaliacoesByJogo[key] = [];
        }
        state.avaliacoesByJogo[key].push(av);
      });

      syncControlsFromPreferences();
      renderStats(state.jogos, avaliacoes);
      renderHeroFocus(state.jogos);
      renderFeaturedSection(state.jogos);
      renderLibraryGrid();
    } catch (err) {
      renderApiOfflineHelper(err);
      $("#emAndamentoGrid").html(
        '<div class="pl-panel"><p class="mb-0 pl-text-muted">Sem conexão com a API para listar os jogos em andamento.</p></div>'
      );
      $("#bibliotecaGrid").html(
        '<div class="col-12"><div class="pl-panel"><p class="mb-0 pl-text-muted">Inicie o JSON Server (`npm run api`) ou configure uma URL válida acima para carregar sua biblioteca.</p></div></div>'
      );
    }
  }

  function bindEvents() {
    $("#buscaBiblioteca").on("input", function () {
      Storage.savePreferences({ busca: $(this).val() });
      renderLibraryGrid();
    });

    $("#filtroPlataforma").on("change", function () {
      Storage.savePreferences({ plataforma: $(this).val() });
      renderLibraryGrid();
    });

    $("#filtroStatusPills").on("click", ".nav-link", function (event) {
      event.preventDefault();
      var selectedStatus = $(this).data("status");
      $("#filtroStatusPills .nav-link").removeClass("active");
      $(this).addClass("active");
      Storage.savePreferences({ status: selectedStatus });
      renderLibraryGrid();
    });

    $("#ordenacaoMenu").on("click", ".dropdown-item", function (event) {
      event.preventDefault();
      var sortType = $(this).data("sort");
      $("#ordenacaoMenu .dropdown-item").removeClass("active");
      $(this).addClass("active");
      Storage.savePreferences({ ordenacao: sortType });
      renderLibraryGrid();
    });

    $(document).on("click", "#btnLimparFiltros", function () {
      Storage.savePreferences({
        busca: "",
        plataforma: "todas",
        status: "todos",
        ordenacao: "recentes",
      });
      syncControlsFromPreferences();
      renderLibraryGrid();
    });

    $(document).on("click", ".btn-detalhes-jogo", function () {
      openGameDetailsModal($(this).data("jogo-id"));
    });

    // Salvar atualização rápida de status e horas (PATCH /jogos/:id — ID 22)
    $("#formQuickUpdate").on("submit", async function (event) {
      event.preventDefault();
      if (!state.currentModalGameId) {
        return;
      }

      var newStatus = $("#modalQuickStatus").val();
      var newHoras = Number($("#modalQuickHoras").val());
      if (Number.isNaN(newHoras) || newHoras < 0 || newHoras > 9999) {
        UI.showFeedback(
          $("#modalFeedback"),
          "danger",
          "Informe um número válido de horas (0 a 9999)."
        );
        return;
      }

      var patchBody = {
        status: newStatus,
        horasJogadas: newHoras,
      };
      if (newStatus === "Concluido") {
        var existing = state.jogos.find(function (j) {
          return String(j.id) === String(state.currentModalGameId);
        });
        if (!existing || !existing.dataConclusao) {
          patchBody.dataConclusao = new Date().toISOString().slice(0, 10);
        }
      }

      try {
        await Api.updateJogo(state.currentModalGameId, patchBody);
        await loadDashboardData();
        UI.showFeedback($("#modalFeedback"), "success", "Progresso atualizado no JSON Server!");
      } catch (err) {
        UI.showFeedback($("#modalFeedback"), "danger", err.message);
      }
    });

    // Confirmação em 2 passos para remover jogo (DELETE /jogos/:id — ID 22)
    $("#btnPedirConfirmacaoDelete").on("click", function () {
      $("#modalConfirmDeleteBox").stop(true, true).slideDown(180);
    });

    $("#btnCancelarDelete").on("click", function () {
      $("#modalConfirmDeleteBox").stop(true, true).slideUp(160);
    });

    $("#btnConfirmarDelete").on("click", async function () {
      if (!state.currentModalGameId) {
        return;
      }
      try {
        await Api.deleteJogo(state.currentModalGameId);
        var modalEl = document.getElementById("modalDetalhesJogo");
        global.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        await loadDashboardData();
      } catch (err) {
        UI.showFeedback($("#modalFeedback"), "danger", err.message);
      }
    });

    $(document).on("click", "#btnSalvarCustomApiUrl", function () {
      var val = $("#inputCustomApiUrl").val();
      Storage.saveCustomApiUrl(val);
      loadDashboardData();
    });
  }

  $(function () {
    bindEvents();
    loadDashboardData();
  });
})(window, window.jQuery);
