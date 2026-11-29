/* ОТТИСК: вкладки серий, один открытый вопрос и счётчик тиража. */
(function () {
  "use strict";

  var tabsRoot = document.querySelector("[data-service-tabs]");
  var tabs = tabsRoot ? Array.prototype.slice.call(tabsRoot.querySelectorAll("[data-service-tab]")) : [];
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-service-panel]"));

  function activateTab(button, moveFocus) {
    var value = button.getAttribute("data-service-tab");
    tabs.forEach(function (tab) {
      var active = tab === button;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.setAttribute("tabindex", active ? "0" : "-1");
      var linked = document.getElementById(tab.getAttribute("aria-controls"));
      if (linked) linked.setAttribute("aria-hidden", active ? "false" : "true");
    });
    panels.forEach(function (panel) {
      var show = panel.getAttribute("data-service-panel") === value;
      panel.hidden = !show;
      panel.classList.toggle("is-active", show);
    });
    if (moveFocus) button.focus();
  }

  if (tabsRoot && tabs.length) {
    tabsRoot.addEventListener("click", function (event) {
      var button = event.target.closest("[data-service-tab]");
      if (button) activateTab(button, false);
    });
    tabsRoot.addEventListener("keydown", function (event) {
      var keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (keys.indexOf(event.key) === -1) return;
      var current = tabs.indexOf(document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      var next = current;
      if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else next = tabs.length - 1;
      activateTab(tabs[next], true);
    });
  }

  var accordion = document.querySelector("[data-accordion]");
  if (accordion) {
    accordion.addEventListener("toggle", function (event) {
      var opened = event.target;
      if (!opened.open || opened.tagName !== "DETAILS") return;
      accordion.querySelectorAll("details").forEach(function (item) {
        if (item !== opened) item.open = false;
      });
    }, true);
  }

  var counter = document.getElementById("otlisk-count");
  var countValue = document.getElementById("otlisk-count-value");
  var priceValue = document.getElementById("otlisk-price-value");

  function updateCounter() {
    if (!counter || !countValue) return;
    var amount = Number(counter.value) || 0;
    countValue.textContent = String(amount);
    if (priceValue) {
      var estimate = Math.round((1800 + amount * 62) / 100) * 100;
      priceValue.textContent = "≈ " + estimate.toLocaleString("ru-RU") + " ₽";
    }
  }

  if (counter) {
    counter.addEventListener("input", updateCounter);
    updateCounter();
  }
})();
