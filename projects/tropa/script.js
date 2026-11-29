/* ТРОПА: поиск по названию, фильтр по типу и избранное. Только textContent. */
(function () {
  "use strict";

  var search = document.getElementById("spot-search");
  var clear = document.querySelector("[data-search-clear]");
  var filterGroup = document.querySelector("[data-filters]");
  var filterButtons = filterGroup ? Array.prototype.slice.call(filterGroup.querySelectorAll("[data-filter]")) : [];
  var spots = Array.prototype.slice.call(document.querySelectorAll("[data-spot]"));
  var visibleCount = document.querySelector("[data-visible-count]");
  var favCount = document.getElementById("fav-count");
  var empty = document.querySelector("[data-empty]");
  var reset = document.querySelector("[data-reset]");
  var favButtons = Array.prototype.slice.call(document.querySelectorAll("[data-fav]"));

  if (!search || !spots.length) return;

  var favorites = new Set();
  var activeFilter = "all";

  function notify(message) {
    if (window.PortfolioDemo && typeof window.PortfolioDemo.toast === "function") {
      window.PortfolioDemo.toast(message);
    }
  }

  function spotKey(card) {
    return card.getAttribute("data-id") || card.getAttribute("data-name") || "";
  }

  function updateFavorites() {
    favButtons.forEach(function (button) {
      var card = button.closest("[data-spot]");
      var name = card ? (card.getAttribute("data-name") || "место") : "место";
      var on = card ? favorites.has(spotKey(card)) : false;
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-label", (on ? "Убрать из избранного: " : "Добавить в избранное: ") + name);
      button.textContent = on ? "♥" : "♡";
    });
    if (favCount) favCount.textContent = String(favorites.size);
  }

  function applyFilters() {
    var query = search.value.trim().toLocaleLowerCase("ru-RU");
    var shown = 0;

    spots.forEach(function (card) {
      var name = (card.getAttribute("data-name") || "").toLocaleLowerCase("ru-RU");
      var type = card.getAttribute("data-type") || "";
      var byName = !query || name.indexOf(query) !== -1;
      var byType = activeFilter === "all" || type === activeFilter;
      var show = byName && byType;
      card.hidden = !show;
      if (show) shown += 1;
    });

    if (visibleCount) visibleCount.textContent = shown + " из " + spots.length + " мест";
    if (empty) empty.hidden = shown !== 0;
    if (clear) clear.hidden = search.value.length === 0;
  }

  function selectFilter(value) {
    activeFilter = value;
    filterButtons.forEach(function (button) {
      var on = (button.getAttribute("data-filter") || "all") === activeFilter;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", String(on));
    });
    applyFilters();
  }

  favButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest("[data-spot]");
      if (!card) return;
      var key = spotKey(card);
      var name = card.getAttribute("data-name") || "место";
      if (favorites.has(key)) {
        favorites.delete(key);
        notify("Убрано из избранного: " + name);
      } else {
        favorites.add(key);
        notify("В избранном: " + name);
      }
      updateFavorites();
    });
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectFilter(button.getAttribute("data-filter") || "all");
    });
  });

  search.addEventListener("input", applyFilters);
  search.addEventListener("search", applyFilters);

  if (clear) {
    clear.addEventListener("click", function () {
      search.value = "";
      applyFilters();
      search.focus();
    });
  }

  if (reset) {
    reset.addEventListener("click", function () {
      search.value = "";
      selectFilter("all");
      search.focus();
    });
  }

  updateFavorites();
  applyFilters();
})();
