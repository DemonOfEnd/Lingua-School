/**
 * Форма заявки (демонстрационный режим).
 *
 * Использование:
 *   LS.leadForm.open({ courseId: 'speaking', source: 'quiz-result' }) — модальное окно;
 *   LS.leadForm.mount(container, { courseId: 'general', source: 'contacts' }) — встроенная форма.
 *
 * Данные существуют только в DOM текущей страницы. После успешной «отправки»
 * форма заменяется экраном благодарности, а при следующем открытии очищается.
 */
window.LS = window.LS || {};

(function () {
  var LS = window.LS;
  var esc = LS.utils.esc;
  var icons = LS.utils.icons;
  var seq = 0;

  var SHIELD_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.4-3 8.3-7 10-4-1.7-7-5.6-7-10V6l7-3z"/><path d="M9 12l2.2 2.2L15.2 10"/></svg>';

  var DEFAULT_SUBTITLE =
    "Оставьте контакты — администратор свяжется с вами, уточнит детали и поможет выбрать удобное время занятия.";

  function courseOptions(selectedId) {
    return LS.courses.list
      .map(function (course) {
        return (
          '<option value="' +
          esc(course.id) +
          '"' +
          (course.id === selectedId ? " selected" : "") +
          ">" +
          esc(course.name) +
          "</option>"
        );
      })
      .join("");
  }

  function formMarkup(uid, opts) {
    var selectedCourse = LS.courses.exists(opts.courseId) ? opts.courseId : LS.courses.list[0].id;
    var title = opts.title || "Оставить заявку";
    var subtitle = opts.subtitle || DEFAULT_SUBTITLE;

    return (
      '<div class="lead-form-head">' +
      '<h2 id="' + uid + '-title">' + esc(title) + "</h2>" +
      "<p>" + esc(subtitle) + "</p>" +
      "</div>" +
      '<form class="lead-form" novalidate data-lead-form>' +
      '<div class="form-row">' +
      '<div class="field" data-field="name">' +
      '<label for="' + uid + '-name">Имя</label>' +
      '<input class="input" id="' + uid + '-name" name="name" type="text" autocomplete="given-name" placeholder="Как к вам обращаться" maxlength="80" aria-describedby="' + uid + '-name-err">' +
      '<p class="field-error" id="' + uid + '-name-err" role="alert"></p>' +
      "</div>" +
      '<div class="field" data-field="phone">' +
      '<label for="' + uid + '-phone">Телефон</label>' +
      '<input class="input" id="' + uid + '-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="30" aria-describedby="' + uid + '-phone-err">' +
      '<p class="field-error" id="' + uid + '-phone-err" role="alert"></p>' +
      "</div>" +
      "</div>" +
      '<div class="form-row">' +
      '<div class="field" data-field="email">' +
      '<label for="' + uid + '-email">Электронная почта<span class="optional">необязательно</span></label>' +
      '<input class="input" id="' + uid + '-email" name="email" type="email" autocomplete="email" placeholder="name@example.com" maxlength="120" aria-describedby="' + uid + '-email-err">' +
      '<p class="field-error" id="' + uid + '-email-err" role="alert"></p>' +
      "</div>" +
      '<div class="field" data-field="course">' +
      '<label for="' + uid + '-course">Выбранный курс</label>' +
      '<select class="input" id="' + uid + '-course" name="course" aria-describedby="' + uid + '-course-err">' +
      courseOptions(selectedCourse) +
      "</select>" +
      '<p class="field-error" id="' + uid + '-course-err" role="alert"></p>' +
      "</div>" +
      "</div>" +
      '<div class="field" data-field="comment">' +
      '<label for="' + uid + '-comment">Комментарий<span class="optional">необязательно</span></label>' +
      '<textarea class="input" id="' + uid + '-comment" name="comment" rows="3" maxlength="600" placeholder="Например: удобно заниматься по вечерам после 19:00"></textarea>' +
      "</div>" +
      '<p class="form-footnote">' +
      SHIELD_ICON +
      "<span>Это демонстрационная форма: данные никуда не отправляются и не сохраняются — всё остаётся только в вашем браузере до закрытия страницы.</span>" +
      "</p>" +
      '<button class="btn btn--primary btn--lg btn--block" type="submit" data-lead-submit>Отправить</button>' +
      "</form>"
    );
  }

  function successMarkup(values, opts) {
    var course = LS.courses.get(values.courseId);
    var courseName = course ? course.name : "";
    var buttonLabel = opts.successButtonLabel || "Отправить ещё одну заявку";

    return (
      '<div class="form-success" role="status" aria-live="polite">' +
      '<div class="form-success-icon">' + icons.check + "</div>" +
      "<h2>Спасибо! Ваша заявка подготовлена.</h2>" +
      "<p>Наш администратор свяжется с вами для уточнения деталей.</p>" +
      '<p class="chip chip--beige">' + esc(values.name) + " · " + esc(courseName) + "</p>" +
      '<p class="form-demo">Демонстрационный режим: заявка не отправлена и не сохранена. В рабочем проекте её можно передать в CRM, на почту или в мессенджер администратора.</p>' +
      '<div class="form-success-actions">' +
      '<button class="btn btn--primary" type="button" data-lead-success-action>' + esc(buttonLabel) + "</button>" +
      "</div>" +
      "</div>"
    );
  }

  function readValues(form) {
    function val(name) {
      var el = form.elements.namedItem(name);
      return el ? String(el.value || "").trim() : "";
    }
    return {
      name: val("name"),
      phone: val("phone"),
      email: val("email"),
      courseId: val("course"),
      comment: val("comment")
    };
  }

  function validate(values) {
    var errors = {};

    if (values.name.length < 2) {
      errors.name = "Пожалуйста, укажите имя (минимум 2 символа).";
    }

    var digits = values.phone.replace(/\D/g, "");
    if (!values.phone) {
      errors.phone = "Укажите телефон, чтобы администратор мог связаться с вами.";
    } else if (digits.length < 10) {
      errors.phone = "В номере телефона должно быть не менее 10 цифр.";
    } else if (!/^[+\d][\d\s\-()]+$/.test(values.phone)) {
      errors.phone = "Телефон может содержать только цифры, пробелы, скобки, дефис и знак +.";
    }

    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) {
      errors.email = "Проверьте адрес электронной почты — похоже, в нём опечатка.";
    }

    if (!values.courseId || !LS.courses.exists(values.courseId)) {
      errors.course = "Выберите курс из списка.";
    }

    return errors;
  }

  function setFieldError(form, name, message) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    var input = field.querySelector(".input");
    var error = field.querySelector(".field-error");
    if (message) {
      field.classList.add("has-error");
      if (input) input.setAttribute("aria-invalid", "true");
      if (error) error.textContent = message;
    } else {
      field.classList.remove("has-error");
      if (input) input.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    }
  }

  function bindForm(form, opts, onSuccess) {
    var submitBtn = form.querySelector("[data-lead-submit]");
    var fields = ["name", "phone", "email", "course", "comment"];

    function clearIfError(event) {
      var field = event.target.closest ? event.target.closest("[data-field]") : null;
      if (field && field.classList.contains("has-error")) {
        setFieldError(form, field.getAttribute("data-field"), "");
      }
    }

    form.addEventListener("input", clearIfError);
    form.addEventListener("change", clearIfError);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.getAttribute("data-busy") === "1") return;

      var values = readValues(form);
      var errors = validate(values);

      fields.forEach(function (name) {
        setFieldError(form, name, errors[name] || "");
      });

      var firstInvalid = ["name", "phone", "email", "course"].filter(function (name) {
        return errors[name];
      })[0];

      if (firstInvalid) {
        var input = form.querySelector('[data-field="' + firstInvalid + '"] .input');
        if (input) input.focus();
        return;
      }

      form.setAttribute("data-busy", "1");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем…";
      }

      var course = LS.courses.get(values.courseId);

      LS.leads
        .submit({
          name: values.name,
          phone: values.phone,
          email: values.email,
          courseId: values.courseId,
          courseName: course ? course.name : "",
          comment: values.comment,
          source: opts.source || "site",
          meta: opts.meta || {}
        })
        .then(function () {
          form.removeAttribute("data-busy");
          onSuccess(values);
        })
        .catch(function () {
          form.removeAttribute("data-busy");
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Отправить";
          }
          var note = form.querySelector(".form-footnote span");
          if (note) note.textContent = "Не удалось подготовить заявку. Попробуйте ещё раз.";
        });
    });
  }

  /**
   * Встроить форму в контейнер.
   * opts: { prefix, title, subtitle, courseId, source, meta, successButtonLabel, onSuccessAction }
   */
  function mount(container, opts) {
    opts = opts || {};
    var uid = (opts.prefix || "lead") + "-" + ++seq;

    function renderForm() {
      container.innerHTML = formMarkup(uid, opts);
      var form = container.querySelector("[data-lead-form]");
      bindForm(form, opts, function (values) {
        container.innerHTML = successMarkup(values, opts);
        var action = container.querySelector("[data-lead-success-action]");
        if (action) {
          action.addEventListener("click", function () {
            if (typeof opts.onSuccessAction === "function") {
              opts.onSuccessAction();
            } else {
              renderForm();
            }
          });
        }
        if (action) action.focus();
      });
    }

    renderForm();
  }

  /* ---------- Модальное окно ---------- */

  var dialog = null;

  function ensureDialog() {
    if (dialog) return dialog;

    dialog = document.createElement("dialog");
    dialog.className = "lead-dialog";
    dialog.setAttribute("aria-label", "Заявка на консультацию");
    dialog.innerHTML =
      '<div class="lead-dialog-inner">' +
      '<button type="button" class="lead-dialog-close" data-lead-dialog-close aria-label="Закрыть окно">' +
      icons.close +
      "</button>" +
      '<div data-lead-dialog-content></div>' +
      "</div>";

    document.body.appendChild(dialog);

    // Клик по подложке закрывает окно.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.querySelector("[data-lead-dialog-close]").addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("close", function () {
      document.body.classList.remove("no-scroll");
      // Очищаем содержимое: введённые данные не остаются в DOM.
      var content = dialog.querySelector("[data-lead-dialog-content]");
      if (content) content.innerHTML = "";
    });

    return dialog;
  }

  function open(opts) {
    opts = opts || {};
    var d = ensureDialog();
    var content = d.querySelector("[data-lead-dialog-content]");

    var mountOpts = {
      prefix: "dialog-lead",
      title: opts.title || "Оставить заявку",
      subtitle: opts.subtitle,
      courseId: opts.courseId,
      source: opts.source || "site",
      meta: opts.meta || {},
      successButtonLabel: opts.successButtonLabel || "Хорошо",
      onSuccessAction: function () {
        d.close();
      }
    };

    content.innerHTML = "";
    mount(content, mountOpts);

    if (typeof d.showModal === "function") {
      if (!d.open) d.showModal();
    } else {
      d.setAttribute("open", "");
    }
    document.body.classList.add("no-scroll");

    var firstInput = d.querySelector("input");
    if (firstInput) {
      window.setTimeout(function () {
        firstInput.focus();
      }, 60);
    }

    return d;
  }

  LS.leadForm = {
    open: open,
    mount: mount
  };
})();
