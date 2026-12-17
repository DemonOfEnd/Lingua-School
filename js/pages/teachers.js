/**
 * Страница «Преподаватели»: карточки рендерятся из js/data/teachers.js.
 */
(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;
  var root = document.getElementById("teachers-grid");
  if (!root) return;

  root.innerHTML = LS.teachers
    .map(function (teacher, index) {
      return (
        '<article class="teacher-card reveal" style="transition-delay:' + index * 80 + 'ms">' +
        '<div class="teacher-photo">' +
        '<img src="' + esc(teacher.photo) + '" alt="' + esc(teacher.photoAlt) + '" width="900" height="1200" loading="lazy">' +
        "</div>" +
        '<div class="teacher-body">' +
        '<h2 class="teacher-name">' + esc(teacher.name) + "</h2>" +
        '<p class="teacher-role">' + esc(teacher.role) + "</p>" +
        '<p class="teacher-desc">' + esc(teacher.description) + "</p>" +
        '<ul class="course-facts" aria-label="Специализация">' +
        teacher.focus
          .map(function (item) {
            return "<li>" + esc(item) + "</li>";
          })
          .join("") +
        "</ul>" +
        '<p class="teacher-exp"><span>' + esc(teacher.experience) + "</span></p>" +
        "</div>" +
        "</article>"
      );
    })
    .join("");

  if (LS.ui && LS.ui.refreshReveals) {
    LS.ui.refreshReveals(root);
  }
})();
