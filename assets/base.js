/* Общие интерактивные сценарии. Демо-режим: данные никуда не отправляются. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Шапка при прокрутке */
  var header = document.querySelector(".header");
  function updateHeader() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* Мобильное меню */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Плавная прокрутка к блоку */
  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-scroll-to]");
    if (!trigger) return;
    var target = document.querySelector(trigger.getAttribute("data-scroll-to"));
    if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  /* Появление блоков при прокрутке */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item, index) {
      item.style.transitionDelay = Math.min(index % 4, 3) * 70 + "ms";
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* Счётчики */
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var raw = el.getAttribute("data-count") || "0";
        var target = Number(raw) || 0;
        var decimals = raw.indexOf(".") === -1 ? 0 : raw.split(".")[1].length;
        var suffix = el.getAttribute("data-suffix") || "";
        var start = performance.now();
        var duration = 1100;
        function step(now) {
          var progress = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        countObserver.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = (el.getAttribute("data-count") || "0") + (el.getAttribute("data-suffix") || ""); });
  }

  /* Лёгкий параллакс для декоративных элементов */
  var parallax = document.querySelector("[data-parallax]");
  if (parallax && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var frame = 0;
    window.addEventListener("pointermove", function (event) {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        var x = (event.clientX / window.innerWidth - 0.5) * 16;
        var y = (event.clientY / window.innerHeight - 0.5) * 16;
        parallax.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
        frame = 0;
      });
    }, { passive: true });
  }

  /* Уведомления */
  var toast = document.querySelector("[data-toast]");
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-show"); }, 3600);
  }

  /* Модальные окна */
  var activeModal = null;
  var lastFocused = null;
  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    activeModal = modal;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var first = modal.querySelector("input, button");
    if (first) first.focus();
  }
  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.remove("is-open");
    activeModal.setAttribute("aria-hidden", "true");
    activeModal = null;
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  document.addEventListener("click", function (event) {
    var opener = event.target.closest("[data-modal-open]");
    if (opener) {
      event.preventDefault();
      openModal(opener.getAttribute("data-modal-open"));
      return;
    }
    if (event.target.closest("[data-modal-close]")) {
      closeModal();
      return;
    }
    if (activeModal && event.target === activeModal) closeModal();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });

  /* Переключение вкладок входа и регистрации */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var button = event.target.closest("[data-tab]");
      if (!button) return;
      var target = button.getAttribute("data-tab");
      group.querySelectorAll("[data-tab]").forEach(function (tab) {
        tab.classList.toggle("is-active", tab === button);
      });
      var scope = group.closest("form") || document;
      scope.querySelectorAll("[data-panel]").forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-panel") !== target;
      });
    });
  });

  /* Проверка полей без отправки данных */
  function validateField(input) {
    var rule = input.getAttribute("data-rule") || "";
    var value = (input.value || "").trim();
    var error = "";
    if (rule.indexOf("required") !== -1 && !value) error = "Заполните поле";
    if (!error && rule.indexOf("email") !== -1 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) error = "Проверьте адрес почты";
    if (!error && rule.indexOf("password") !== -1 && value.length < 8) error = "Минимум 8 символов";
    if (!error && rule.indexOf("name") !== -1 && value.length < 2) error = "Слишком короткое имя";
    if (!error && rule.indexOf("phone") !== -1 && value && !/^[+\d][\d\s()\-]{6,}$/.test(value)) error = "Некорректный номер";
    var parent = input.closest(".field") || input.parentElement;
    var errorNode = parent ? parent.querySelector("[data-error-for]") : null;
    if (errorNode) errorNode.textContent = error;
    input.setAttribute("aria-invalid", error ? "true" : "false");
    return !error;
  }

  function validateForm(form) {
    var inputs = form.querySelectorAll("[data-rule]");
    var valid = true;
    inputs.forEach(function (input) {
      if (input.offsetParent === null && input.type !== "hidden") return;
      if (!validateField(input)) valid = false;
    });
    var confirm = form.querySelector("[data-confirm]");
    if (confirm && confirm.offsetParent !== null) {
      var original = form.querySelector(confirm.getAttribute("data-confirm"));
      var errorNode = confirm.closest(".field").querySelector("[data-error-for]");
      if (original && confirm.value !== original.value) {
        if (errorNode) errorNode.textContent = "Пароли не совпадают";
        valid = false;
      }
    }
    return valid;
  }

  document.querySelectorAll("[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm(form)) {
        showToast("Проверьте выделенные поля");
        return;
      }
      var message = form.getAttribute("data-success") || "Готово! Это демо — данные не отправлены.";
      form.reset();
      form.querySelectorAll("[data-error-for]").forEach(function (node) { node.textContent = ""; });
      showToast(message);
    });
    form.addEventListener("input", function (event) {
      if (event.target.matches("[data-rule]")) validateField(event.target);
    });
  });

  /* Публичные helper'ы для отдельных демо-страниц */
  window.PortfolioDemo = {
    toast: showToast,
    validate: validateForm,
    openModal: openModal,
    closeModal: closeModal
  };
})();
