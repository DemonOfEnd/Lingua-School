/**
 * Движок рекомендаций QuizLab Course Finder.
 *
 * Чистая детерминированная функция: recommend(answers, options) -> результат.
 * Не зависит от DOM, поэтому его легко покрыть тестами и переиспользовать
 * на сервере или в другой интеграции.
 */
window.LS = window.LS || {};

(function () {
  var R = LS.recommendations;
  var Q = LS.quiz;
  var C = LS.courses;

  function getQuestion(qid) {
    for (var i = 0; i < Q.questions.length; i++) {
      if (Q.questions[i].id === qid) return Q.questions[i];
    }
    return null;
  }

  function getOption(qid, oid) {
    var question = getQuestion(qid);
    if (!question) return null;
    for (var i = 0; i < question.options.length; i++) {
      if (question.options[i].id === oid) return question.options[i];
    }
    return null;
  }

  function optionLabel(qid, oid) {
    var option = getOption(qid, oid);
    return option ? option.text : "";
  }

  /** Все ли вопросы получили валидный ответ. */
  function isComplete(answers) {
    if (!answers) return false;
    return Q.questions.every(function (q) {
      return Boolean(getOption(q.id, answers[q.id]));
    });
  }

  /** Баллы каждого курса по ответам пользователя. */
  function calculateScores(answers, preferredId) {
    var scores = {};
    C.list.forEach(function (course) {
      scores[course.id] = 0;
    });

    Q.questions.forEach(function (question) {
      var optionId = answers[question.id];
      if (!optionId) return;
      var table = R.weights[question.id];
      var weights = table && table[optionId];
      if (!weights) return;

      // Главная цель (q1) весит больше остальных ответов.
      var factor = question.id === "q1" ? R.goalWeight : 1;

      Object.keys(weights).forEach(function (courseId) {
        if (Object.prototype.hasOwnProperty.call(scores, courseId)) {
          scores[courseId] += weights[courseId] * factor;
        }
      });
    });

    if (preferredId && Object.prototype.hasOwnProperty.call(scores, preferredId)) {
      scores[preferredId] += R.preferenceBonus;
    }

    return scores;
  }

  /** Сортировка по баллам; при равенстве — фиксированный порядок tieBreak. */
  function rankCourses(scores) {
    return C.list
      .map(function (course) {
        return course.id;
      })
      .sort(function (a, b) {
        if (scores[b] !== scores[a]) return scores[b] - scores[a];
        return R.tieBreak.indexOf(a) - R.tieBreak.indexOf(b);
      });
  }

  function pickFormat(course, answers) {
    var requested = answers.q4;
    var courseId = course.id;
    var title;
    var detail;

    if (requested === "unsure") {
      title = course.defaultFormat.title;
      detail = course.defaultFormat.detail;
    } else if (requested === "club" && courseId !== "speaking") {
      title = "Разговорный клуб + основной курс";
      detail =
        "Основная программа — " + course.name + ". " + R.formats.club.detail;
    } else {
      title = R.formats[requested].title;
      detail = R.formats[requested].detail.replace("{groupSize}", course.groupSize);
    }

    return {
      title: title,
      detail: detail,
      schedule: R.scheduleNotes[answers.q5] || "",
      requestedLabel: optionLabel("q4", requested)
    };
  }

  function buildReasons(course, answers) {
    var reasons = [];

    var goalText = course.fit.goal[answers.q1];
    if (goalText) {
      reasons.push({ title: "Цель обучения", text: goalText });
    }

    var focusText = course.fit.focus[answers.q3];
    if (focusText) {
      reasons.push({ title: "Ваша точка роста", text: focusText });
    }

    var levelLabel = R.levelLabels[answers.q2];
    var levelNote = R.levelNotes[answers.q2];
    if (levelLabel && levelNote) {
      reasons.push({ title: "Ваш уровень: " + levelLabel.toLowerCase(), text: levelNote });
    }

    var startNote = R.startNotes[answers.q6];
    if (startNote) {
      reasons.push({ title: "Сроки старта", text: startNote });
    }

    return reasons;
  }

  /**
   * @param {Object} answers  — { q1: 'everyday', q2: 'basic', ... }
   * @param {Object} [options] — { preferred: 'speaking' }
   * @returns {Object|null}
   */
  function recommend(answers, options) {
    if (!isComplete(answers)) return null;

    var opts = options || {};
    var preferredId = C.exists(opts.preferred) ? opts.preferred : null;

    var scores = calculateScores(answers, preferredId);
    var order = rankCourses(scores);
    var primaryId = order[0];
    var primaryScore = scores[primaryId];

    var alternativeId = null;
    var alternativeScore = 0;
    if (primaryScore > 0) {
      var secondId = order[1];
      alternativeScore = scores[secondId];
      if (alternativeScore > 0 && alternativeScore >= primaryScore * R.alternativeThreshold) {
        alternativeId = secondId;
      }
    }

    var primary = C.get(primaryId);
    var alternative = alternativeId ? C.get(alternativeId) : null;

    return {
      primaryId: primaryId,
      alternativeId: alternativeId,
      primary: primary,
      alternative: alternative,
      scores: scores,
      order: order,
      preferredId: preferredId,
      preferredKept: Boolean(preferredId) && preferredId === primaryId,
      preferredNotPrimary: Boolean(preferredId) && preferredId !== primaryId,
      diagnostics: answers.q2 === "unknown",
      format: pickFormat(primary, answers),
      reasons: buildReasons(primary, answers),
      answers: Object.assign({}, answers)
    };
  }

  LS.recommender = {
    recommend: recommend,
    isComplete: isComplete,
    calculateScores: calculateScores,
    rankCourses: rankCourses
  };
})();
