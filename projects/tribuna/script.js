/* ТРИБУНА: фильтр ленты и закладки материалов. */
(function () {
  "use strict";

  var demo = window.PortfolioDemo || { toast: function () {} };
  var tabs = document.querySelector("[data-filter-tabs]");
  var grid = document.querySelector("[data-material-grid]");
  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll("[data-category]")) : [];
  var counter = document.querySelector("[data-visible-count]");

  if (tabs) {
    tabs.addEventListener("click", function (event) {
      var button = event.target.closest("[data-filter]");
      if (!button) return;
      var filter = button.getAttribute("data-filter");

      tabs.querySelectorAll("[data-filter]").forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      var shown = 0;
      cards.forEach(function (card) {
        var visible = filter === "all" || card.getAttribute("data-category") === filter;
        card.hidden = !visible;
        if (visible) shown += 1;
      });

      if (counter) counter.textContent = shown + " из " + cards.length;
    });
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-save]");
    if (!button) return;

    var title = button.getAttribute("data-save") || "материал";
    var saved = button.getAttribute("aria-pressed") === "true";
    var next = !saved;

    button.setAttribute("aria-pressed", String(next));
    button.classList.toggle("is-saved", next);
    button.textContent = next ? "Сохранено" : "Сохранить";
    demo.toast(next ? "В закладках: " + title : "Удалено из закладок: " + title);
  });
})();
