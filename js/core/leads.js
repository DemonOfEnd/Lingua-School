/**
 * Адаптер отправки заявок.
 *
 * В демонстрационной версии заявка НЕ отправляется, НЕ сохраняется в
 * localStorage/sessionStorage и НЕ передаётся третьим лицам: данные живут
 * только в памяти текущей страницы и исчезают при её закрытии.
 *
 * Точка расширения для реального проекта: замените тело submit() на вызов
 * вашего backend-эндпоинта, CRM или почтового сервиса. Формат payload:
 *   { name, phone, email, courseId, courseName, comment, source, meta, createdAt }
 */
window.LS = window.LS || {};

LS.leads = {
  lastPayload: null,

  submit: function (payload) {
    var record = {
      name: payload.name,
      phone: payload.phone,
      email: payload.email || "",
      courseId: payload.courseId,
      courseName: payload.courseName || "",
      comment: payload.comment || "",
      source: payload.source || "site",
      meta: payload.meta || {},
      createdAt: new Date().toISOString()
    };

    // Только в памяти — для отладки в консоли: LS.leads.lastPayload
    LS.leads.lastPayload = record;

    // Имитация сетевой задержки. Реальный запрос здесь не выполняется.
    return new Promise(function (resolve) {
      window.setTimeout(function () {
        resolve({ ok: true, demo: true, id: "demo-" + Date.now() });
      }, 550);
    });
  }
};
