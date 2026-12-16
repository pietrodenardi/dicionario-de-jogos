/**
 * Utilitários compartilhados de interface com jQuery (ID 20) e renderização segura.
 */
(function (global, $) {
  "use strict";

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getStatusMeta(status) {
    var normalized = String(status || "Backlog");
    var map = {
      Jogando: { label: "Jogando", css: "pl-status-badge--playing" },
      Concluido: { label: "Concluído", css: "pl-status-badge--completed" },
      Backlog: { label: "Backlog", css: "pl-status-badge--backlog" },
      Desejos: { label: "Desejos", css: "pl-status-badge--wishlist" },
    };
    return map[normalized] || map.Backlog;
  }

  function getPlatformMeta(plataformaId, plataformasMap) {
    var key = String(plataformaId || "pc");
    var fallbackNames = {
      pc: { short: "PC", full: "PC", icon: "bi-pc-display" },
      ps5: { short: "PS5", full: "PlayStation 5", icon: "bi-playstation" },
      "xbox-series": { short: "Xbox", full: "Xbox Series X/S", icon: "bi-xbox" },
      switch: { short: "Switch", full: "Nintendo Switch", icon: "bi-nintendo-switch" },
    };
    var base = fallbackNames[key] || { short: key, full: key, icon: "bi-controller" };
    if (plataformasMap && plataformasMap[key]) {
      return Object.assign({}, base, { full: plataformasMap[key].nome });
    }
    return base;
  }

  /**
   * Renderiza <picture> com srcset WebP para capas locais (ID 10) ou <img> para URLs externas da RAWG.
   */
  function renderCoverMarkup(capaUrl, altText, sizesAttr, lazy) {
    var safeUrl = escapeHtml(capaUrl || "assets/img/gow-ragnarok-800w.webp");
    var safeAlt = escapeHtml(altText || "Capa do jogo");
    var loadingAttr = lazy ? ' loading="lazy"' : "";
    var matchLocal = safeUrl.match(/^(assets\/img\/[a-z0-9-]+)-800w\.(webp|jpg)$/i);

    if (matchLocal) {
      var prefix = matchLocal[1];
      return (
        "<picture>" +
        '<source type="image/webp" srcset="' +
        prefix +
        "-400w.webp 400w, " +
        prefix +
        '-800w.webp 800w" sizes="' +
        escapeHtml(sizesAttr || "(max-width: 767.98px) 94vw, 30vw") +
        '">' +
        '<img src="' +
        prefix +
        '-800w.jpg" alt="' +
        safeAlt +
        '" width="800" height="500"' +
        loadingAttr +
        ">" +
        "</picture>"
      );
    }

    return (
      '<img src="' +
      safeUrl +
      '" alt="' +
      safeAlt +
      '" width="800" height="500"' +
      loadingAttr +
      ">"
    );
  }

  function renderStars(nota) {
    var score = Math.max(0, Math.min(5, Number(nota) || 0));
    var html = '<div class="pl-rating-stars" aria-label="Nota ' + score + ' de 5 estrelas">';
    for (var i = 1; i <= 5; i++) {
      html +=
        '<i class="bi ' +
        (i <= score ? "bi-star-fill" : "bi-star") +
        '" aria-hidden="true"></i>';
    }
    html += '<span class="small pl-text-muted ms-1">' + score.toFixed(1) + "</span></div>";
    return html;
  }

  /**
   * Exibe mensagens de feedback animado com jQuery (ID 20).
   */
  function showFeedback($target, variant, message) {
    if (!$target || !$target.length) {
      return;
    }
    var iconMap = {
      success: "bi-check-circle-fill",
      danger: "bi-exclamation-triangle-fill",
      warning: "bi-exclamation-circle-fill",
      info: "bi-info-circle-fill",
      secondary: "bi-info-circle",
    };
    var icon = iconMap[variant] || "bi-info-circle";
    var html =
      '<div class="alert alert-' +
      escapeHtml(variant) +
      ' alert-dismissible fade show mb-0" role="alert">' +
      '<i class="bi ' +
      icon +
      ' me-2" aria-hidden="true"></i>' +
      escapeHtml(message) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>' +
      "</div>";

    $target.stop(true, true).hide().html(html).fadeIn(220);
  }

  /**
   * Lê a sessão ativa no sessionStorage (ID 14) e atualiza a navbar em todas as páginas via jQuery (ID 20).
   */
  function initNavbarSession() {
    var session = global.PurpleListStorage.getSession();
    var $navActions = $("#navbarSessionSlot");
    if (!$navActions.length || !session) {
      return;
    }

    var safeName = escapeHtml(session.nome || session.email || "Jogador");
    $navActions.html(
      '<span class="small text-light d-inline-flex align-items-center gap-1 px-2">' +
        '<i class="bi bi-person-check-fill pl-text-accent" aria-hidden="true"></i>' +
        "<span>" +
        safeName +
        "</span>" +
        "</span>" +
        '<button type="button" id="btnLogoutNavbar" class="btn btn-outline-light btn-sm">' +
        '<i class="bi bi-box-arrow-right me-1" aria-hidden="true"></i>Sair' +
        "</button>"
    );

    $("#btnLogoutNavbar").on("click", function () {
      global.PurpleListStorage.clearSession();
      global.location.href = "login.html";
    });
  }

  $(function () {
    initNavbarSession();
  });

  global.PurpleListUI = {
    escapeHtml: escapeHtml,
    getStatusMeta: getStatusMeta,
    getPlatformMeta: getPlatformMeta,
    renderCoverMarkup: renderCoverMarkup,
    renderStars: renderStars,
    showFeedback: showFeedback,
  };
})(window, window.jQuery);
