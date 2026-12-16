/**
 * Script da página login.html (Entrar e Criar Conta).
 * Demonstra:
 * - ID 11 e ID 12: validação HTML nativa + REGEX de e-mail, senha forte e nickname
 * - ID 13: leitura de checkbox (#lembrarSessao) e select (#plataformaFavorita)
 * - ID 14: escrita/leitura de sessionStorage (sessão ativa) e localStorage (preferências)
 * - ID 20: manipulação de DOM, eventos e feedback animado com jQuery
 */
(function (global, $) {
  "use strict";

  var Storage = global.PurpleListStorage;
  var Validation = global.PurpleListValidation;
  var UI = global.PurpleListUI;

  function showActiveSessionState() {
    var session = Storage.getSession();
    var $banner = $("#sessaoAtivaBanner");
    if (!session) {
      $banner.empty();
      return;
    }

    $banner
      .html(
        '<div class="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4" role="status">' +
          "<span>Sessão ativa como <strong>" +
          UI.escapeHtml(session.nome) +
          "</strong> (" +
          UI.escapeHtml(session.email) +
          ").</span>" +
          '<a href="index.html" class="btn btn-sm btn-primary">Ir para Biblioteca</a>' +
          "</div>"
      )
      .hide()
      .fadeIn(200);
  }

  function validateLoginForm() {
    var formEl = document.getElementById("formLogin");
    var emailEl = document.getElementById("loginEmail");
    var senhaEl = document.getElementById("loginSenha");

    var emailOk = Validation.REGEX.email.test(emailEl.value.trim());
    Validation.setFieldValidity(
      emailEl,
      emailOk,
      "Informe um e-mail válido (ex.: nome@dominio.com)."
    );

    var senhaOk = Validation.REGEX.password.test(senhaEl.value);
    Validation.setFieldValidity(
      senhaEl,
      senhaOk,
      "A senha deve ter no mínimo 8 caracteres com letras e números."
    );

    formEl.classList.add("was-validated");
    return emailOk && senhaOk && formEl.checkValidity();
  }

  function validateRegisterForm() {
    var formEl = document.getElementById("formCadastroUsuario");
    var nomeEl = document.getElementById("cadastroNome");
    var emailEl = document.getElementById("cadastroEmail");
    var senhaEl = document.getElementById("cadastroSenha");
    var platEl = document.getElementById("plataformaFavorita");

    var nomeOk = Validation.REGEX.nickname.test(nomeEl.value.trim());
    Validation.setFieldValidity(
      nomeEl,
      nomeOk,
      "Use entre 3 e 24 caracteres (letras, números, _ ou -)."
    );

    var emailOk = Validation.REGEX.email.test(emailEl.value.trim());
    Validation.setFieldValidity(emailEl, emailOk, "Informe um e-mail válido.");

    var senhaOk = Validation.REGEX.password.test(senhaEl.value);
    Validation.setFieldValidity(
      senhaEl,
      senhaOk,
      "A senha deve ter no mínimo 8 caracteres, incluindo letra e número."
    );

    var platOk = platEl.value.trim() !== "";
    Validation.setFieldValidity(platEl, platOk, "Selecione sua plataforma principal.");

    formEl.classList.add("was-validated");
    return nomeOk && emailOk && senhaOk && platOk && formEl.checkValidity();
  }

  $(function () {
    var remembered = Storage.getRememberedEmail();
    if (remembered) {
      $("#loginEmail").val(remembered);
    }

    showActiveSessionState();

    $("#formLogin").on("submit", function (event) {
      event.preventDefault();
      if (!validateLoginForm()) {
        UI.showFeedback($("#authFeedback"), "danger", "Verifique seu e-mail e senha para entrar.");
        return;
      }

      var email = $("#loginEmail").val().trim();
      var remember = $("#lembrarSessao").is(":checked");
      var nome = email.split("@")[0];

      Storage.saveRememberedEmail(remember ? email : "");
      Storage.saveSession({
        nome: nome,
        email: email,
        loggedInAt: new Date().toISOString(),
      });

      UI.showFeedback(
        $("#authFeedback"),
        "success",
        "Login realizado! Redirecionando para sua biblioteca..."
      );
      setTimeout(function () {
        global.location.href = "index.html";
      }, 650);
    });

    $("#formCadastroUsuario").on("submit", function (event) {
      event.preventDefault();
      if (!validateRegisterForm()) {
        UI.showFeedback(
          $("#authFeedback"),
          "danger",
          "Corrija os campos destacados antes de criar a conta."
        );
        return;
      }

      var nome = $("#cadastroNome").val().trim();
      var email = $("#cadastroEmail").val().trim();
      var plataforma = $("#plataformaFavorita").val();

      Storage.savePreferences({ plataforma: plataforma });
      Storage.saveSession({
        nome: nome,
        email: email,
        plataformaFavorita: plataforma,
        loggedInAt: new Date().toISOString(),
      });

      UI.showFeedback(
        $("#authFeedback"),
        "success",
        "Perfil criado e sessão iniciada! Redirecionando..."
      );
      setTimeout(function () {
        global.location.href = "index.html";
      }, 650);
    });
  });
})(window, window.jQuery);
