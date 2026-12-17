/**
 * Главная страница: популярные курсы и демонстрационные отзывы рендерятся
 * из данных (js/data/courses.js и js/data/testimonials.js).
 */
(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;
  var icons = LS.utils.icons;

  /* Популярные курсы */
  var coursesRoot = document.getElementById("home-courses");
  if (coursesRoot) {
    coursesRoot.innerHTML = LS.courses.list
      .map(function (course, index) {
        return (
          '<article class="course-card reveal" style="transition-delay:' + index * 70 + 'ms">' +
          '<div class="course-media">' +
          '<img src="' + esc(course.image) + '" alt="' + esc(course.imageAlt) + '" width="1200" height="800" loading="lazy">' +
          '<span class="chip chip--on-image">' + esc(course.badge) + "</span>" +
          "</div>" +
          '<div class="course-body">' +
          '<h3 class="course-title">' + esc(course.name) + "</h3>" +
          '<p class="course-desc">' + esc(course.description) + "</p>" +
          '<p class="course-for"><span>Для кого:</span> ' + esc(course.forWhom) + "</p>" +
          '<div class="course-price">' +
          '<span class="price-prefix">от</span>' +
          "<strong>" + esc(LS.courses.formatPrice(course.price)) + "</strong>" +
          '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
          "</div>" +
          '<div class="course-actions">' +
          '<a class="btn btn--primary btn--sm" href="quiz.html?course=' + encodeURIComponent(course.id) + '">Подобрать курс</a>' +
          '<a class="btn btn--ghost btn--sm" href="courses.html#course-' + encodeURIComponent(course.id) + '">Подробнее</a>' +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* Отзывы (вымышленные, помечены в интерфейсе) */
  var reviewsRoot = document.getElementById("home-reviews");
  if (reviewsRoot && LS.testimonials) {
    reviewsRoot.innerHTML = LS.testimonials.items
      .map(function (review, index) {
        var stars = "";
        for (var i = 0; i < (review.rating || 5); i++) stars += icons.star;
        return (
          '<article class="review-card reveal" style="transition-delay:' + index * 80 + 'ms">' +
          '<div class="review-top">' +
          '<div class="review-stars" role="img" aria-label="Оценка ' + Number(review.rating) + ' из 5">' + stars + "</div>" +
          '<span class="review-tag">Демо-отзыв</span>' +
          "</div>" +
          '<blockquote class="review-text">«' + esc(review.text) + "»</blockquote>" +
          '<div class="review-author">' +
          '<span class="review-avatar" aria-hidden="true">' + esc(review.initials) + "</span>" +
          "<div><strong>" + esc(review.name) + "</strong><span>" + esc(review.meta) + "</span></div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  if (LS.ui && LS.ui.refreshReveals) {
    LS.ui.refreshReveals(document);
  }
})();
