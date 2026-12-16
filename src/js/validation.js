/**
 * Módulo de Validação de Formulários (ID 11 e ID 12).
 * Combina validação HTML nativa (Constraint Validation API) com Expressões Regulares (REGEX).
 */
(function (global) {
  "use strict";

  // Expressões Regulares (ID 12)
  var REGEX = {
    // E-mail padrão: usuario@dominio.ext
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    // Senha: mínimo 8 caracteres contendo pelo menos 1 letra e 1 número
    password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
    // Ano de lançamento válido entre 1970 e 2039
    year: /^(19[7-9]\d|20[0-3]\d)$/,
    // Horas jogadas: número inteiro de 0 até 9999
    hours: /^\d{1,4}$/,
    // Data no formato ISO YYYY-MM-DD (usado no db.json e nas máscaras)
    dateIso: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
    // URL http(s) externa ou caminho local de imagem otimizada do projeto
    coverUrl: /^(https?:\/\/.+|assets\/img\/[a-z0-9._-]+\.(webp|jpg|jpeg|png))$/i,
    // Nickname: 3 a 24 caracteres (letras, números, espaços, underline ou hífen)
    nickname: /^[A-Za-zÀ-ÿ0-9_-]{3,24}$/,
  };

  /**
   * Verifica se uma data YYYY-MM-DD passa na REGEX e representa um dia real no calendário.
   */
  function isValidIsoDate(value) {
    if (!REGEX.dateIso.test(value)) {
      return false;
    }
    var parts = value.split("-");
    var year = Number(parts[0]);
    var month = Number(parts[1]) - 1;
    var day = Number(parts[2]);
    var parsed = new Date(year, month, day);
    return (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month &&
      parsed.getDate() === day
    );
  }

  /**
   * Aplica feedback visual do Bootstrap (.is-valid / .is-invalid) e mensagem customizada.
   */
  function setFieldValidity(inputEl, isValid, errorMessage) {
    if (!inputEl) {
      return;
    }
    inputEl.setCustomValidity(isValid ? "" : errorMessage || "Campo inválido.");
    inputEl.classList.remove("is-valid", "is-invalid");
    inputEl.classList.add(isValid ? "is-valid" : "is-invalid");

    var container = inputEl.closest(".col-12, .col-md-6, .col-sm-4, .col-sm-6") || inputEl.parentElement;
    if (container) {
      var feedbackEl = container.querySelector(".invalid-feedback");
      if (feedbackEl && !isValid && errorMessage) {
        feedbackEl.textContent = errorMessage;
      }
    }
  }

  function clearFieldStates(formEl) {
    if (!formEl) {
      return;
    }
    formEl.classList.remove("was-validated");
    var fields = formEl.querySelectorAll(".form-control, .form-select");
    fields.forEach(function (field) {
      field.setCustomValidity("");
      field.classList.remove("is-valid", "is-invalid");
    });
  }

  global.PurpleListValidation = {
    REGEX: REGEX,
    isValidIsoDate: isValidIsoDate,
    setFieldValidity: setFieldValidity,
    clearFieldStates: clearFieldStates,
  };
})(window);
