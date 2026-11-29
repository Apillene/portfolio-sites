/* АРХИВ ФОРМЫ: фильтр экспонатов и добавление в маршрут */
(function () {
  "use strict";

  function notify(message) {
    if (window.PortfolioDemo && typeof window.PortfolioDemo.toast === "function") {
      window.PortfolioDemo.toast(message);
    }
  }

  var filters = document.querySelector("[data-filters]");
  var exhibits = Array.prototype.slice.call(document.querySelectorAll("[data-exhibit]"));
  var filterStatus = document.querySelector("[data-filter-status]");

  if (filters && exhibits.length) {
    filters.addEventListener("click", function (event) {
      var button = event.target.closest("[data-filter]");
      if (!button || !filters.contains(button)) return;

      var value = button.getAttribute("data-filter") || "all";
      filters.querySelectorAll("[data-filter]").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });

      var shown = 0;
      exhibits.forEach(function (exhibit) {
        var matches = value === "all" || exhibit.getAttribute("data-category") === value;
        exhibit.classList.toggle("is-hidden", !matches);
        if (matches) shown += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = value === "all"
          ? "Показаны все экспонаты: " + shown
          : "Показано " + shown + " из " + exhibits.length + ": " + button.textContent.trim();
      }
    });
  }

  var routeCounter = document.querySelector("[data-route-counter]");
  var total = exhibits.length;
  var routeCount = 0;

  document.querySelectorAll("[data-route-add]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!button.hasAttribute("data-route-label")) {
        button.setAttribute("data-route-label", button.textContent.trim());
      }
      var label = button.getAttribute("data-route-label");

      var exhibit = button.closest("[data-exhibit]");
      var titleNode = exhibit ? exhibit.querySelector("[data-exhibit-title]") : null;
      var title = titleNode ? titleNode.textContent.trim() : "Экспонат";

      routeCount += 1;
      if (routeCounter) {
        routeCounter.textContent = "В маршруте: " + routeCount + " / " + (total < 10 ? "0" + total : total);
      }

      button.textContent = "В маршруте ✓";
      notify("Добавлено в маршрут: " + title + ". Всего: " + routeCount + ".");

      window.setTimeout(function () {
        button.textContent = label;
      }, 1600);
    });
  });
})();
