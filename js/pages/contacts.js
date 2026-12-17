/**
 * Страница «Контакты»: встроенная форма заявки (демонстрационный режим).
 */
(function () {
  var LS = window.LS;
  var root = document.getElementById("contacts-lead-form");
  if (!root || !LS.leadForm) return;

  var preferred = LS.utils.param("course");

  LS.leadForm.mount(root, {
    prefix: "contacts-lead",
    title: "Оставить заявку на консультацию",
    subtitle:
      "Заполните форму — администратор свяжется с вами, уточнит уровень и подберёт удобное время занятия.",
    courseId: LS.courses.exists(preferred) ? preferred : undefined,
    source: "contacts",
    successButtonLabel: "Отправить ещё одну заявку"
  });
})();
