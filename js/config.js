/* ==========================================================================
   KAREEM BARBERSHOP — ЕДИНЫЙ КОНФИГ ССЫЛОК
   Всё, что нужно проверить/поправить перед деплоем, находится в этом файле.

   Как это работает:
   - Любой элемент с атрибутом  data-book  в index.html (кнопки hero, манифеста,
     строки услуг, кнопка в блоке записи, подвал и т.д.) получает ссылку отсюда.
   - data-book="main"   → setmore.main
   - data-book="fade"   → setmore.services.fade; если там пусто — берётся setmore.main
   - Если не заполнено ничего (main пустой) — сайт НЕ ломается: кнопки ведут
     к блоку «Запись/Контакты» на странице, а кнопка внутри блока — на звонок.
     В консоли браузера будет предупреждение, какой именно ключ не заполнен.
   ========================================================================== */
window.KRB_LINKS = {

  setmore: {
    /* Общая страница записи Setmore — по языку сайта.
       Языки сайта без своей страницы Setmore (UA, AR) используют запасной язык из byLang. */
    main: {
      ru: 'https://barbershopkareem.setmore.com/ru',
      es: 'https://barbershopkareem.setmore.com/es',
      en: 'https://barbershopkareem.setmore.com/en'
    },
    byLang: { ru: 'ru', es: 'es', en: 'en', ua: 'ru', ar: 'en' },

    /* Ссылки на конкретные услуги (необязательно). Если оставить '' — кнопка
       услуги откроет общую страницу записи (main) на языке сайта.
       TODO: если в Setmore у услуг есть прямые ссылки («Поделиться» → ссылка на
       услугу / на мастера) — вставьте их сюда. */
    services: {
      fade:   '', // Corte fade / Стрижка фейд — 30 мин · 12 €
      beard:  '', // Arreglo de barba / Борода — 30 мин · 8 €
      combo:  '', // Corte + barba / Стрижка + борода — 45 мин · 17 €
      kids:   '', // Corte infantil (hasta 10 años) / Детская стрижка — 30 мин · 12 €
      senior: '', // Corte para jubilados / Стрижка пенсионерам — 30 мин · 12 €
      facial: ''  // Limpieza facial con vapor / Чистка лица с паром — 30 мин · 15 €
    }
  },

  /* Телефон со страницы Setmore: 672 05 26 09 (Испания, +34). */
  phone: '+34672052609',

  /* Адрес со страницы Setmore: 2 Passatge Benferri, Alacant 03013. */
  map: 'https://www.google.com/maps/search/?api=1&query=Passatge+Benferri+2+03013+Alicante',

  /* Соцсети. TODO: вставьте реальные URL — пока пусто, ссылки в подвале/меню скрыты. */
  social: {
    instagram: '', // например 'https://www.instagram.com/<аккаунт>/'
    tiktok: ''     // например 'https://www.tiktok.com/@<аккаунт>'
  }
};
