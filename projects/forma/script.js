/* ФОРМА: вкладки потоков и выбор курса. Никаких запросов и отправок. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function scrollToForm() {
    var target = document.getElementById("apply");
    if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  /* Вкладки расписания: только переключение видимости панелей. */
  document.querySelectorAll("[data-service-tabs]").forEach(function (group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll("[data-service-tab]"));
    var scope = group.closest("[data-service-scope]") || document;
    var panels = Array.prototype.slice.call(scope.querySelectorAll("[data-service-panel]"));

    function activate(button) {
      if (!button) return;
      var name = button.getAttribute("data-service-tab");
      buttons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-service-panel") !== name;
      });
    }

    group.addEventListener("click", function (event) {
      var button = event.target.closest("[data-service-tab]");
      if (button) activate(button);
    });

    group.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      var index = buttons.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      var step = event.key === "ArrowRight" ? 1 : buttons.length - 1;
      var next = buttons[(index + step) % buttons.length];
      next.focus();
      activate(next);
    });

    activate(group.querySelector("[data-service-tab].is-active") || buttons[0]);
  });

  /* Выбор курса: карточка задаёт select, подпись в демо-форме меняется через textContent. */
  var courseSelect = document.getElementById("forma-course");
  var summary = document.querySelector("[data-course-summary]");
  var courseButtons = Array.prototype.slice.call(document.querySelectorAll("[data-course]"));
  var form = courseSelect ? courseSelect.closest("form") : null;

  function selectedLabel() {
    if (!courseSelect || courseSelect.selectedIndex <= 0) return "не выбран";
    return courseSelect.options[courseSelect.selectedIndex].textContent;
  }

  function syncCourse() {
    if (summary) summary.textContent = selectedLabel();
    courseButtons.forEach(function (button) {
      var chosen = !!courseSelect && button.getAttribute("data-course") === courseSelect.value;
      button.setAttribute("aria-pressed", String(chosen));
    });
  }

  courseButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (!courseSelect) return;
      courseSelect.value = button.getAttribute("data-course") || "";
      syncCourse();
      if (window.PortfolioDemo && window.PortfolioDemo.toast) {
        window.PortfolioDemo.toast("Курс выбран: " + selectedLabel());
      }
      scrollToForm();
    });
  });

  if (courseSelect) courseSelect.addEventListener("change", syncCourse);

  /* base.js сбрасывает форму после демо-проверки — возвращаем выбранный курс обратно. */
  if (form && courseSelect) {
    var keptCourse = "";
    form.addEventListener("submit", function () { keptCourse = courseSelect.value; }, true);
    form.addEventListener("submit", function () {
      courseSelect.value = keptCourse;
      syncCourse();
    });
  }

  syncCourse();
})();
