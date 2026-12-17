/**
 * Страница «Наши курсы»: каталог из js/data/courses.js + модальное окно «Подробнее».
 * Ссылка вида courses.html#course-speaking открывает карточку нужного курса.
 */
(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;
  var icons = LS.utils.icons;

  var grid = document.getElementById("catalog-grid");
  var dialog = document.getElementById("course-dialog");
  var dialogContent = dialog ? dialog.querySelector("[data-course-dialog-content]") : null;

  if (!grid || !dialog || !dialogContent) return;

  /* Каталог */
  grid.innerHTML = LS.courses.list
    .map(function (course, index) {
      return (
        '<article class="course-card reveal" id="course-' + esc(course.id) + '" style="transition-delay:' + (index % 2) * 80 + 'ms">' +
        '<div class="course-media">' +
        '<img src="' + esc(course.image) + '" alt="' + esc(course.imageAlt) + '" width="1200" height="800" loading="' + (index < 2 ? "eager" : "lazy") + '">' +
        '<span class="chip chip--on-image">' + esc(course.badge) + "</span>" +
        "</div>" +
        '<div class="course-body">' +
        '<h2 class="course-title">' + esc(course.name) + "</h2>" +
        '<p class="course-desc">' + esc(course.description) + "</p>" +
        '<p class="course-for"><span>Для кого:</span> ' + esc(course.forWhom) + "</p>" +
        '<ul class="course-facts" aria-label="Параметры курса">' +
        "<li>Уровень: " + esc(course.level) + "</li>" +
        "<li>" + esc(course.duration) + "</li>" +
        "<li>Группа " + esc(course.groupSize) + "</li>" +
        "</ul>" +
        '<div class="course-price">' +
        '<span class="price-prefix">от</span>' +
        "<strong>" + esc(LS.courses.formatPrice(course.price)) + "</strong>" +
        '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
        "</div>" +
        '<div class="course-actions">' +
        '<button class="btn btn--ghost btn--sm" type="button" data-course-details="' + esc(course.id) + '" aria-haspopup="dialog">Подробнее</button>' +
        '<a class="btn btn--primary btn--sm" href="quiz.html?course=' + encodeURIComponent(course.id) + '">Подобрать этот курс</a>' +
        "</div>" +
        "</div>" +
        "</article>"
      );
    })
    .join("");

  /* Модальное окно с подробностями */
  function detailMarkup(course) {
    return (
      '<div class="dialog-media">' +
      '<img src="' + esc(course.image) + '" alt="' + esc(course.imageAlt) + '" width="1200" height="800">' +
      "</div>" +
      '<div class="dialog-body">' +
      '<span class="chip">' + esc(course.badge) + "</span>" +
      '<h2 id="course-dialog-title">' + esc(course.name) + "</h2>" +
      '<p class="course-desc">' + esc(course.description) + "</p>" +
      '<p class="course-for"><span>Для кого:</span> ' + esc(course.forWhom) + "</p>" +
      '<div class="dialog-meta">' +
      "<div><span>Уровень</span><strong>" + esc(course.level) + "</strong></div>" +
      "<div><span>Длительность</span><strong>" + esc(course.duration) + "</strong></div>" +
      "<div><span>Размер группы</span><strong>" + esc(course.groupSize) + "</strong></div>" +
      "</div>" +
      '<h3 class="dialog-subtitle">Что входит в программу</h3>' +
      '<ul class="check-list">' +
      course.includes
        .map(function (item) {
          return "<li>" + esc(item) + "</li>";
        })
        .join("") +
      "</ul>" +
      '<div class="dialog-footer">' +
      '<div class="course-price">' +
      '<span class="price-prefix">от</span>' +
      "<strong>" + esc(LS.courses.formatPrice(course.price)) + "</strong>" +
      '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
      "</div>" +
      '<div class="course-actions">' +
      '<a class="btn btn--primary" href="quiz.html?course=' + encodeURIComponent(course.id) + '">Подобрать этот курс</a>' +
      '<button class="btn btn--ghost" type="button" data-dialog-close>Закрыть</button>' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function openCourse(id, updateHash) {
    var course = LS.courses.get(id);
    if (!course) return false;
    dialogContent.innerHTML = detailMarkup(course);
    var scrollBox = dialog.querySelector(".dialog-scroll");
    if (scrollBox) scrollBox.scrollTop = 0;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("no-scroll");
    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#course-" + course.id);
    }
    return true;
  }

  function closeDialog() {
    if (dialog.open && typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      document.body.classList.remove("no-scroll");
    }
  }

  grid.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-course-details]");
    if (!trigger) return;
    openCourse(trigger.getAttribute("data-course-details"), true);
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog || event.target.closest("[data-dialog-close]")) {
      closeDialog();
    }
  });

  dialog.addEventListener("close", function () {
    document.body.classList.remove("no-scroll");
    if (window.history && window.history.replaceState && /^#course-/.test(window.location.hash)) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  });

  /* Открытие по ссылке courses.html#course-... */
  function openFromHash() {
    var match = /^#course-([a-z-]+)$/.exec(window.location.hash);
    if (match) openCourse(match[1], false);
  }

  window.addEventListener("hashchange", openFromHash);

  if (LS.ui && LS.ui.refreshReveals) {
    LS.ui.refreshReveals(grid);
  }

  if (/^#course-/.test(window.location.hash)) {
    window.setTimeout(openFromHash, 60);
  }
})();
