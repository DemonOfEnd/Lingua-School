/**
 * Страница «Преподаватели»: профили рендерятся из js/data/teachers.js.
 */
(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;
  var root = document.getElementById("teachers-grid");
  if (!root) return;

  var total = LS.teachers.length;

  root.innerHTML = LS.teachers
    .map(function (teacher, index) {
      return (
        '<article class="teacher-card reveal" style="transition-delay:60ms">' +
        '<div class="teacher-photo">' +
        '<img src="' + esc(teacher.photo) + '" alt="' + esc(teacher.photoAlt) + '" width="900" height="1200" loading="lazy">' +
        "</div>" +
        '<div class="teacher-body">' +
        '<span class="teacher-index">0' + (index + 1) + " / 0" + total + "</span>" +
        '<h2 class="teacher-name">' + esc(teacher.name) + "</h2>" +
        '<p class="teacher-role">' + esc(teacher.role) + "</p>" +
        '<p class="teacher-desc">' + esc(teacher.description) + "</p>" +
        '<dl class="teacher-facts">' +
        "<div><dt>Специализация</dt><dd>" +
        teacher.focus
          .map(function (item) {
            return esc(item);
          })
          .join(" · ") +
        "</dd></div>" +
        "<div><dt>Образование</dt><dd>" + esc(teacher.education) + "</dd></div>" +
        "<div><dt>Опыт</dt><dd>" + esc(teacher.experience) + "</dd></div>" +
        "</dl>" +
        "</div>" +
        "</article>"
      );
    })
    .join("");

  if (LS.ui && LS.ui.refreshReveals) {
    LS.ui.refreshReveals(root);
  }
})();
