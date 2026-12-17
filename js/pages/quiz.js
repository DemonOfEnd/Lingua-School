/**
 * Страница «Подбор курса» — QuizLab Course Finder.
 *
 * Сценарий: интро → 6 вопросов (по одному на экран) → экран результата → форма заявки.
 * Прогресс и ответы хранятся в sessionStorage (без персональных данных),
 * чтобы результат не терялся при обновлении страницы.
 *
 * Точки расширения:
 *   - аналитика: см. функцию track() ниже;
 *   - рекомендации: js/core/recommender.js + js/data/recommendations.js;
 *   - заявки: js/core/leads.js.
 */
(function () {
  var LS = window.LS;
  var U = LS.utils;
  var esc = U.esc;
  var icons = U.icons;
  var Q = LS.quiz;
  var C = LS.courses;
  var Engine = LS.recommender;

  var STORAGE_KEY = "ls.quiz.v1";
  var LETTERS = ["А", "Б", "В", "Г", "Д", "Е"];
  var TOTAL = Q.questions.length;
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var INFO_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/></svg>';

  var intro = document.getElementById("quiz-intro");
  var prefSlot = document.getElementById("quiz-pref-slot");
  var startBtn = document.getElementById("quiz-start");
  var startHint = document.getElementById("quiz-start-hint");
  var stage = document.getElementById("quiz-stage");
  var resultRoot = document.getElementById("quiz-result");

  if (!intro || !stage || !resultRoot || !startBtn) return;

  /* ---------- Вспомогательные функции ---------- */

  function findQuestion(qid) {
    for (var i = 0; i < Q.questions.length; i++) {
      if (Q.questions[i].id === qid) return Q.questions[i];
    }
    return null;
  }

  function optionExists(qid, oid) {
    var question = findQuestion(qid);
    if (!question || !oid) return false;
    return question.options.some(function (option) {
      return option.id === oid;
    });
  }

  function optionText(qid, oid) {
    var question = findQuestion(qid);
    if (!question) return "";
    for (var i = 0; i < question.options.length; i++) {
      if (question.options[i].id === oid) return question.options[i].text;
    }
    return "";
  }

  function scrollToEl(el, smooth) {
    if (!el || !el.scrollIntoView) return;
    el.scrollIntoView({ behavior: smooth && !reduceMotion ? "smooth" : "auto", block: "start" });
  }

  /** Заглушка для будущей аналитики (Яндекс.Метрика, GA4 и т. п.). */
  function track(eventName, payload) {
    // Пример: window.dataLayer && window.dataLayer.push({ event: eventName, ...payload });
    void eventName;
    void payload;
  }

  /* ---------- Состояние ---------- */

  var state = { answers: {}, index: 0, preferred: null, finished: false };

  var urlPreferred = U.param("course");
  if (!C.exists(urlPreferred)) urlPreferred = null;

  var saved = U.readJson(STORAGE_KEY, null);
  if (saved && typeof saved === "object") {
    Q.questions.forEach(function (question) {
      if (saved.answers && optionExists(question.id, saved.answers[question.id])) {
        state.answers[question.id] = saved.answers[question.id];
      }
    });
    state.preferred = C.exists(saved.preferred) ? saved.preferred : null;
    var savedIndex = parseInt(saved.index, 10);
    state.index = isNaN(savedIndex) ? 0 : Math.min(Math.max(savedIndex, 0), TOTAL - 1);
    state.finished = Boolean(saved.finished) && Engine.isComplete(state.answers);
  }

  // Переход по кнопке «Подобрать этот курс»: начинаем новый подбор с предпочтением.
  // Исключение — обновление страницы (F5) с уже готовым результатом: его сохраняем.
  var isReload = false;
  try {
    var navEntry = performance.getEntriesByType("navigation")[0];
    isReload = Boolean(navEntry && navEntry.type === "reload");
  } catch (e) {
    isReload = false;
  }

  if (urlPreferred) {
    var samePreference = state.preferred === urlPreferred;
    if (!samePreference || (state.finished && !isReload)) {
      state.answers = {};
      state.index = 0;
      state.finished = false;
      state.preferred = urlPreferred;
    }
  }

  function save() {
    U.storage.set(STORAGE_KEY, JSON.stringify(state));
  }

  function answeredCount() {
    return Q.questions.filter(function (question) {
      return optionExists(question.id, state.answers[question.id]);
    }).length;
  }

  function firstUnansweredIndex() {
    for (var i = 0; i < TOTAL; i++) {
      if (!optionExists(Q.questions[i].id, state.answers[Q.questions[i].id])) return i;
    }
    return 0;
  }

  function showScreen(name) {
    intro.hidden = name !== "intro";
    stage.hidden = name !== "quiz";
    resultRoot.hidden = name !== "result";
  }

  /* ---------- Интро ---------- */

  function prefMarkup() {
    if (!state.preferred) return "";
    var course = C.get(state.preferred);
    if (!course) return "";
    return (
      '<p class="quiz-pref">' +
      '<span class="float-icon">' + icons.target + "</span>" +
      "<span>Вы выбрали курс <strong>«" + esc(course.name) + "»</strong> — учтём его как предпочтение при подборе.</span>" +
      "</p>"
    );
  }

  function showIntro() {
    showScreen("intro");
    prefSlot.innerHTML = prefMarkup();

    var count = answeredCount();
    var resume = count > 0 && count < TOTAL && !state.finished;

    startBtn.textContent = resume ? "Продолжить подбор" : Q.startLabel;
    if (startHint) {
      startHint.textContent = resume
        ? "Вы уже ответили на " + count + " из " + TOTAL + " вопросов — можно продолжить с того же места."
        : "6 коротких вопросов, около минуты. Тест ни к чему не обязывает.";
    }
  }

  startBtn.addEventListener("click", function () {
    var count = answeredCount();
    var resume = count > 0 && count < TOTAL && !state.finished;

    if (resume) {
      state.index = firstUnansweredIndex();
    } else {
      state.answers = {};
      state.index = 0;
    }
    state.finished = false;
    save();
    track("quiz_started", { preferred: state.preferred });

    showScreen("quiz");
    renderQuestion("forward");
    scrollToEl(stage, true);
  });

  /* ---------- Вопросы ---------- */

  function renderQuestion(direction) {
    var question = Q.questions[state.index];
    var selected = state.answers[question.id] || null;
    var isLast = state.index === TOTAL - 1;
    var percent = Math.round(((state.index + 1) / TOTAL) * 100);

    var optionsHtml = question.options
      .map(function (option, i) {
        var isSelected = option.id === selected;
        return (
          '<label class="option' + (isSelected ? " is-selected" : "") + '">' +
          '<input type="radio" name="quiz-option" value="' + esc(option.id) + '"' + (isSelected ? " checked" : "") + ">" +
          '<span class="option-radio" aria-hidden="true"></span>' +
          '<span class="option-key" aria-hidden="true">' + (LETTERS[i] || i + 1) + "</span>" +
          '<span class="option-text">' + esc(option.text) + "</span>" +
          "</label>"
        );
      })
      .join("");

    stage.innerHTML =
      '<div class="quiz-progress">' +
      '<div class="quiz-progress-top">' +
      '<span class="quiz-step-label">Вопрос ' + (state.index + 1) + " из " + TOTAL + "</span>" +
      '<span class="quiz-progress-pct">' + percent + "%</span>" +
      "</div>" +
      '<div class="progress-track" role="progressbar" aria-label="Прогресс прохождения теста" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '">' +
      '<div class="progress-fill" style="width:' + percent + '%"></div>' +
      "</div>" +
      "</div>" +
      '<div class="quiz-view' + (direction === "forward" ? " is-entering" : "") + '" data-quiz-view>' +
      '<h2 class="quiz-question" id="quiz-question-title" tabindex="-1">' + esc(question.title) + "</h2>" +
      (question.hint ? '<p class="quiz-hint">' + esc(question.hint) + "</p>" : "") +
      '<div class="options" role="radiogroup" aria-labelledby="quiz-question-title">' + optionsHtml + "</div>" +
      '<div class="quiz-nav">' +
      '<button class="btn btn--ghost" type="button" data-quiz-back>' + icons.arrowLeft + "<span>" + (state.index === 0 ? "К началу" : "Назад") + "</span></button>" +
      '<span class="quiz-nav-hint" data-quiz-hint>' + (selected ? "" : "Выберите один вариант ответа") + "</span>" +
      '<button class="btn btn--primary" type="button" data-quiz-next' + (selected ? "" : " disabled") + ">" +
      (isLast ? "Показать результат" : "Далее") + icons.arrowRight +
      "</button>" +
      "</div>" +
      "</div>";

    var heading = stage.querySelector(".quiz-question");
    if (heading && direction !== "forward") {
      try {
        heading.focus({ preventScroll: true });
      } catch (e) {
        heading.focus();
      }
    }
  }

  stage.addEventListener("change", function (event) {
    var input = event.target;
    if (!input || input.name !== "quiz-option") return;

    var question = Q.questions[state.index];
    if (!optionExists(question.id, input.value)) return;

    state.answers[question.id] = input.value;
    save();
    track("quiz_answered", { question: question.id, option: input.value });

    Array.prototype.forEach.call(stage.querySelectorAll(".option"), function (label) {
      var radio = label.querySelector("input");
      label.classList.toggle("is-selected", Boolean(radio && radio.checked));
    });

    var nextBtn = stage.querySelector("[data-quiz-next]");
    var hint = stage.querySelector("[data-quiz-hint]");
    if (nextBtn) nextBtn.disabled = false;
    if (hint) hint.textContent = "";
  });

  stage.addEventListener("click", function (event) {
    if (event.target.closest("[data-quiz-next]")) {
      goNext();
    } else if (event.target.closest("[data-quiz-back]")) {
      goBack();
    }
  });

  function goNext() {
    var question = Q.questions[state.index];
    if (!optionExists(question.id, state.answers[question.id])) return;

    if (state.index === TOTAL - 1) {
      finish();
      return;
    }

    state.index += 1;
    save();
    renderQuestion("forward");
  }

  function goBack() {
    if (state.index === 0) {
      showIntro();
      scrollToEl(intro, true);
      return;
    }
    state.index -= 1;
    save();
    renderQuestion("back");
  }

  /* ---------- Результат ---------- */

  function finish() {
    state.finished = true;
    save();
    track("quiz_finished", { answers: state.answers, preferred: state.preferred });
    renderResult(true);
  }

  function renderResult(scroll) {
    var rec = Engine.recommend(state.answers, { preferred: state.preferred });
    if (!rec) {
      showIntro();
      return;
    }

    track("quiz_result_shown", {
      primary: rec.primaryId,
      alternative: rec.alternativeId,
      diagnostics: rec.diagnostics
    });

    var course = rec.primary;
    var alt = rec.alternative;
    var preferredCourse = rec.preferredId ? C.get(rec.preferredId) : null;

    var reasonsHtml = rec.reasons
      .map(function (reason) {
        return (
          "<li>" +
          '<span class="reason-check" aria-hidden="true">' + icons.check + "</span>" +
          "<div><strong>" + esc(reason.title) + "</strong><span>" + esc(reason.text) + "</span></div>" +
          "</li>"
        );
      })
      .join("");

    var prefNote = "";
    if (rec.preferredKept && preferredCourse) {
      prefNote =
        '<p class="note note--boxed result-pref-note">' + INFO_ICON +
        "<span>Вы выбрали курс «" + esc(preferredCourse.name) + "» — он подошёл под ваши ответы.</span></p>";
    } else if (rec.preferredNotPrimary && preferredCourse) {
      prefNote =
        '<p class="note note--boxed result-pref-note">' + INFO_ICON +
        "<span>Вы интересовались курсом «" + esc(preferredCourse.name) + "». Мы учли это как предпочтение, но ваша главная цель и остальные ответы указывают на «" +
        esc(course.name) + "». Оба варианта можно обсудить на консультации.</span></p>";
    }

    var diagnosticsHtml = rec.diagnostics
      ? '<div class="note note--boxed result-diagnostics">' + INFO_ICON +
        "<span><strong>Рекомендуем пройти диагностику уровня.</strong> Вы отметили, что не знаете свой уровень, поэтому перед стартом программы «" +
        esc(course.name) + "» мы бесплатно проведём короткую диагностику и подберём подходящую группу. " +
        '<a class="text-link" href="contacts.html#lead">Записаться на диагностику</a></span></div>'
      : "";

    var altHtml = alt
      ? '<section class="alt-card" aria-label="Также рекомендуем">' +
        '<img src="' + esc(alt.image) + '" alt="' + esc(alt.imageAlt) + '" width="1200" height="800" loading="lazy">' +
        "<div>" +
        '<span class="alt-label">Также рекомендуем</span>' +
        "<h3>" + esc(alt.name) + "</h3>" +
        "<p>" + esc(alt.description) + "</p>" +
        '<p class="alt-price">от ' + esc(C.formatPrice(alt.price)) + " " + esc(alt.priceUnit) + "</p>" +
        "</div>" +
        '<div class="alt-actions">' +
        '<a class="btn btn--ghost btn--sm" href="courses.html#course-' + encodeURIComponent(alt.id) + '">Подробнее о курсе</a>' +
        '<a class="btn btn--primary btn--sm" href="quiz.html?course=' + encodeURIComponent(alt.id) + '">Подобрать этот курс</a>' +
        "</div>" +
        "</section>"
      : "";

    var answersHtml = Q.questions
      .map(function (question) {
        return (
          "<li><span>" + esc(question.title) + "</span><strong>" +
          esc(optionText(question.id, state.answers[question.id])) +
          "</strong></li>"
        );
      })
      .join("");

    resultRoot.innerHTML =
      '<div class="result">' +
      '<section class="result-card" aria-labelledby="result-heading">' +
      '<div class="result-head">' +
      '<span class="chip chip--solid">Персональная рекомендация</span>' +
      '<span class="note">Результат основан на ваших ответах</span>' +
      "</div>" +
      '<div class="result-main">' +
      '<div class="result-media"><img src="' + esc(course.image) + '" alt="' + esc(course.imageAlt) + '" width="1200" height="800"></div>' +
      "<div>" +
      '<h2 class="result-kicker" id="result-heading" tabindex="-1">Мы подобрали программу для вас</h2>' +
      '<p class="result-course">' + esc(course.name) + "</p>" +
      '<p class="result-desc">' + esc(course.description) + "</p>" +
      '<ul class="result-meta" aria-label="Параметры курса">' +
      '<li class="chip chip--beige">Уровень: ' + esc(course.level) + "</li>" +
      '<li class="chip chip--beige">' + esc(course.duration) + "</li>" +
      '<li class="chip chip--beige">Группа ' + esc(course.groupSize) + "</li>" +
      "</ul>" +
      '<div class="result-price">' +
      '<span class="price-prefix">от</span>' +
      "<strong>" + esc(C.formatPrice(course.price)) + "</strong>" +
      '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
      "</div>" +
      prefNote +
      '<div class="result-actions">' +
      '<button class="btn btn--primary btn--lg" type="button" data-lead-open>Оставить заявку</button>' +
      '<button class="btn btn--ghost btn--lg" type="button" data-quiz-restart>Пройти тест заново</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      diagnosticsHtml +
      "</section>" +

      '<div class="result-grid">' +
      '<section class="result-block result-block--delayed" aria-labelledby="result-why-title">' +
      '<h3 id="result-why-title">Почему программа подходит именно под ваши ответы</h3>' +
      '<ul class="reasons">' + reasonsHtml + "</ul>" +
      "</section>" +

      '<div class="result-side">' +
      '<section class="result-block result-block--delayed" aria-labelledby="result-format-title">' +
      '<h3 id="result-format-title">Рекомендуемый формат занятий</h3>' +
      '<div class="format-card">' +
      '<span class="float-icon" aria-hidden="true">' + icons.users + "</span>" +
      "<div><strong>" + esc(rec.format.title) + "</strong><span>" + esc(rec.format.detail) + "</span></div>" +
      "</div>" +
      '<div class="format-card">' +
      '<span class="float-icon" aria-hidden="true">' + icons.clock + "</span>" +
      "<div><strong>Нагрузка: " + esc(optionText("q5", state.answers.q5)) + "</strong><span>" + esc(rec.format.schedule) + "</span></div>" +
      "</div>" +
      "</section>" +

      '<section class="result-block result-block--delayed" aria-labelledby="result-cost-title">' +
      '<h3 id="result-cost-title">Стоимость</h3>' +
      '<div class="result-price result-price--block">' +
      '<span class="price-prefix">от</span>' +
      "<strong>" + esc(C.formatPrice(course.price)) + "</strong>" +
      '<span class="price-unit">' + esc(course.priceUnit) + "</span>" +
      "</div>" +
      '<p class="note">' + esc(course.duration) + " · " + esc(course.groupSize) + " · учебные материалы включены</p>" +
      '<p class="note">Цены условные и используются исключительно для демонстрации.</p>' +
      "</section>" +
      "</div>" +
      "</div>" +

      altHtml +

      '<details class="answers-box">' +
      "<summary>Ваши ответы</summary>" +
      '<ul class="answers-list">' + answersHtml + "</ul>" +
      '<div class="answers-edit"><button class="btn btn--ghost btn--sm" type="button" data-quiz-edit>Изменить ответы</button></div>' +
      "</details>" +
      "</div>";

    showScreen("result");
    track("quiz_result_view", { primary: rec.primaryId });

    if (scroll) {
      scrollToEl(resultRoot, true);
    }
    var heading = resultRoot.querySelector("#result-heading");
    if (heading) {
      try {
        heading.focus({ preventScroll: true });
      } catch (e) {
        heading.focus();
      }
    }
  }

  function openLeadFor(courseId, meta) {
    LS.leadForm.open({
      courseId: courseId,
      source: "quiz-result",
      title: "Заявка на консультацию",
      meta: meta
    });
    track("lead_form_opened", { courseId: courseId });
  }

  resultRoot.addEventListener("click", function (event) {
    if (event.target.closest("[data-lead-open]")) {
      openLeadFor(state.answers ? Engine.recommend(state.answers, { preferred: state.preferred }).primaryId : null, {
        quizAnswers: Object.assign({}, state.answers),
        preferred: state.preferred
      });
      return;
    }

    if (event.target.closest("[data-quiz-restart]")) {
      restart();
      return;
    }

    if (event.target.closest("[data-quiz-edit]")) {
      state.finished = false;
      state.index = 0;
      save();
      showScreen("quiz");
      renderQuestion("back");
      scrollToEl(stage, true);
      track("quiz_edit_answers", {});
    }
  });

  function restart() {
    state = { answers: {}, index: 0, preferred: null, finished: false };
    U.storage.remove(STORAGE_KEY);
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    track("quiz_restarted", {});

    showScreen("quiz");
    renderQuestion("forward");
    scrollToEl(stage, true);
  }

  /* ---------- Старт ---------- */

  if (state.finished && Engine.isComplete(state.answers)) {
    renderResult(false);
  } else {
    showIntro();
  }
})();
