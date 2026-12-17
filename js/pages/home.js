/**
 * Главная страница: программы и демонстрационные отзывы рендерятся
 * из данных (js/data/courses.js и js/data/testimonials.js).
 */
(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;

  /* Программы: редакционный индекс-список */
  var coursesRoot = document.getElementById("home-courses");
  if (coursesRoot) {
    coursesRoot.innerHTML = LS.courses.list
      .map(function (course, index) {
        return (
          '<article class="course-card program-row reveal" style="transition-delay:' + (index % 2) * 70 + 'ms">' +
          '<div class="program-media">' +
          '<img src="' + esc(course.image) + '" alt="' + esc(course.imageAlt) + '" width="1200" height="800" loading="lazy">' +
          "</div>" +
          '<div class="program-main">' +
          '<span class="program-index-num">0' + (index + 1) + "</span>" +
          '<h3 class="course-title">' + esc(course.name) + "</h3>" +
          '<p class="course-desc">' + esc(course.description) + "</p>" +
          "</div>" +
          '<div class="program-for">' +
          '<span class="meta-label">Для кого</span>' +
          '<p class="course-for">' + esc(course.forWhom) + "</p>" +
          "</div>" +
          '<div class="program-actions">' +
          '<p class="price">' +
          '<span class="price-prefix">от</span>' +
          "<strong>" + esc(LS.courses.formatPrice(course.price)) + "</strong>" +
          '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
          "</p>" +
          '<a class="btn btn--primary btn--sm" href="quiz.html?course=' + encodeURIComponent(course.id) + '">Подобрать курс</a>' +
          '<a class="text-link text-link--small" href="courses.html#course-' + encodeURIComponent(course.id) + '">Подробнее о курсе</a>' +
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
        return (
          '<article class="review-card reveal" style="transition-delay:' + index * 80 + 'ms">' +
          '<div class="review-top">' +
          '<span class="review-rating">' + Number(review.rating) + " / 5</span>" +
          '<span class="review-tag">Демо-отзыв</span>' +
          "</div>" +
          '<blockquote class="review-text">«' + esc(review.text) + "»</blockquote>" +
          '<div class="review-author">' +
          "<strong>" + esc(review.name) + "</strong>" +
          "<span>" + esc(review.meta) + "</span>" +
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
