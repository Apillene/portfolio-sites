/* «на углу» — небольшие сценарии поверх общих скриптов портфолио. */
(function () {
  "use strict";

  var toast = window.PortfolioDemo && window.PortfolioDemo.toast;
  function notify(message) {
    if (toast) toast(message);
  }

  /* Подсветка текущего раздела в навигации */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if (sections.length) {
    var ticking = false;
    function updateActive() {
      var line = window.scrollY + window.innerHeight * 0.28;
      var current = null;
      sections.forEach(function (section) {
        if (section.offsetTop <= line) current = section.id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActive);
    }, { passive: true });
    updateActive();
  }

  /* Копирование адреса */
  var copyButton = document.querySelector("[data-copy-address]");
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var address = "Москва, Малая Бронная, 18, стр. 1";
      function done() { notify("Адрес скопирован: " + address); }
      function fallback() {
        var area = document.createElement("textarea");
        area.value = address;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
        document.body.removeChild(area);
        notify(ok ? "Адрес скопирован" : "Адрес: " + address);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* Ссылки на документы в демо-версии */
  document.querySelectorAll("[data-demo-link]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      notify("Это демо: документы пока не прикреплены.");
    });
  });
})();
