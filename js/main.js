(function(){
  "use strict";

  var root = document.getElementById('krbRoot');
  if(!root) return;

  var hasGsap = !!window.gsap;
  /* при перезагрузке всегда начинаем с первого экрана (hero), а не с места, где остановились */
  if('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if(window.ScrollTrigger && ScrollTrigger.clearScrollMemory) ScrollTrigger.clearScrollMemory('manual');
  if(location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  function krbToTop(){
    if(window.krbLenis) window.krbLenis.scrollTo(0, { immediate:true, force:true });
    window.scrollTo(0, 0);
    if(window.ScrollTrigger) ScrollTrigger.update();
  }
  window.addEventListener('pageshow', function(e){ if(e.persisted) krbToTop(); });
  if(hasGsap){ gsap.registerPlugin(ScrollTrigger); }

  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  /* Скролл-эффекты — часть дизайна, поэтому не отключаем их системной настройкой ОС «меньше анимации». */
  var reduceMotion = false;

  /* Надёжные хелперы скролла: не полагаются только на document.documentElement,
     который в quirks mode (без <!DOCTYPE>) может вести себя как контент, а не
     как вьюпорт. window.scrollY / innerHeight корректны в любом режиме. */
  function docScrollTop(){
    return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }
  function docScrollMax(){
    var dh = document.documentElement ? document.documentElement.scrollHeight : 0;
    var bh = document.body ? document.body.scrollHeight : 0;
    return Math.max(1, Math.max(dh, bh) - window.innerHeight);
  }

  /* =====================================================================
     0a. I18N — 4 ЯЗЫКА (RU / ES / AR / UA)
     Ключи применяются через data-i18n (innerHTML), data-i18n-ph (placeholder),
     data-i18n-aria (aria-label), data-i18n-alt (alt), data-i18n-label
     (data-label риски шкалы). AR — RTL, дополнительно переключает
     .krb-rtl и атрибут dir на корне виджета.
     ===================================================================== */
  var LANG_META = {
    ru: { dir: "ltr" }, en: { dir: "ltr" }, es: { dir: "ltr" }, ar: { dir: "rtl" }, ua: { dir: "ltr" }
  };
  var I18N = {
    ru: {
      navHome:"Дом", navServices:"Услуги", navAtmos:"Атмосфера", navTeam:"Команда", navContacts:"Контакты", navBooking:"Бронь", navMusic:"Музыка",
      menuHome:"Главная", menuClose:"Закрыть",
      themeToggleAria:"Переключить день/ночь", menuAria:"Меню", langSwitcherAria:"Выбрать язык", musicToggleAria:"Включить/выключить музыку",
      scaleAriaProgress:"Прогресс страницы", scaleHero:"Начало", scaleGoTo:"Перейти к разделу",
      heroTitle1:"Пространство",
      heroSub:"Тихий ритуал для мужчины, который ценит качество. Мастерство, команда, стиль — в самом сердце Аликанте.",
      btnBookVisit:"Забронировать визит", scrollCue:"Листайте",
      manifestoTitle:"Тихий <strong>ритуал</strong> для<br><em>мужчины, который ценит качество</em>",
      manifestoText:"Пространство для своих в самом сердце Аликанте, где уважают традиции, ценят безупречный стиль. Мастер, который понимает с полуслова, и атмосфера, где все внимание уделено только вам.",
      altPortrait:"Бритва мастера Kareem", captionPortrait:"Kareem — Master Barber",
      aboutNum:"01 — Философия",
      aboutTitle:"<em>Место,</em> построенное на честном подходе, уважении к гостю и верности ремеслу",
      aboutText1:"За плечами Карима — годы успешного дела и солидная школа большой барберии. В Аликанте он создал пространство совсем другого уровня — камерное, где нет суеты, а каждый гость окружён искренним вниманием. Безупречное мастерство хозяина сочетается с редким пониманием с полуслова: сюда с одинаковым удовольствием идут и взрослые мужчины, и мальчишки, а уходят всегда в отличном настроении, безупречно ухоженные и уверенные в себе. Здесь каждый визит начинается с крепкого рукопожатия и честного разговора, а порог переступают как дорогие гости.",
      aboutText2:"Тут не спешат. В традициях гостеприимства ценят каждого гостя, уделяя столько времени, сколько нужно для безупречного результата и спокойной беседы.",
      marqueeText:"Тихий ритуал <i>—</i> Забронировать визит <i>—</i> Мастерство, команда, стиль <i>—</i>",
      servicesTitle:"Услуги и <em>цены</em>",
      servicesLead:"Актуальные цены и длительность — как в онлайн-записи. Выберите услугу и запишитесь за пару кликов.",
      svc_fade:"Стрижка <em>фейд</em>", svc_beard:"<em>Борода</em>", svc_combo:"Стрижка + <em>борода</em>", svc_kids:"Детская <em>стрижка</em> (до 10 лет)", svc_senior:"Стрижка <em>пенсионерам</em>", svc_facial:"Чистка лица <em>с паром</em>",
      dur30:"30 мин", dur45:"45 мин",
      btnBookArrow:"Забронировать →",
      atmosTitle:"Мы создаём атмосферу. Каждая деталь здесь — <em>созидание</em> света, кожи, латуни и мужского порядка.",
      scrollFurther:"Скролльте дальше",
      pillar1Title:"Чистая <em>работа</em>", pillar1Text:"Безупречная стерильность инструмента и порядок в каждом движении. Ничего лишнего — только железобетонная дисциплина и уважение к процессу.",
      pillar2Title:"Мужской <em>арсенал</em>", pillar2Text:"Проверенные составы, масла и эссенции от закрытых мануфактур. Никакого масс-маркета — только то, что работает на результат и уважает кожу.",
      pillar3Title:"Точный <em>расчёт</em>", pillar3Text:"Никакой лишней суеты. Чёткая работа на результат: уверенные движения, безупречный темп и качество, за которое не нужно оправдываться.",
      galleryHint:"Проведите пальцем · Атмосфера KRB",
      altGallery1:"Интерьер Kareem", capGallery1:"Ножницы мастера", capGallery2:"Кожаное кресло", capGallery3:"Латунная бритва",
      altHero:"Kareem за работой", capGallery4:"Kareem за работой",
      teamTitle:"Опытные руки<br>и <em>идеальный стиль</em>.",
      teamLead:"Команда мастеров работает уверенно и слаженно. Запись помогает держать идеальный темп, но дверь всегда открыта для тех, кто ценит чистое исполнение и уважение к своему времени.",
      teamPhotoTitle:"Три мастера.<br><em>Одна команда.</em>", teamPhotoAlt:"Команда Kareem Barbershop: Самир, Карим и Жека",
      teamRole1:"Основатель, мастер-барбер", teamRoleBarber:"Барбер",
      infoLabelAtelier:"Ателье", infoLabelHours:"Часы", infoLabelContact:"Связь", infoDays:"Понедельник – Воскресенье", infoCallNote:"WhatsApp / звонок",
      bookingLead:"Онлайн-запись через Setmore: выберите услугу, мастера и удобное время. Или просто позвоните нам.",
      btnBookOnline:"Записаться онлайн", btnCall:"Позвонить"
    },
    es: {
      navHome:"Inicio", navServices:"Servicios", navAtmos:"Atmósfera", navTeam:"Equipo", navContacts:"Contacto", navBooking:"Reserva", navMusic:"Música",
      menuHome:"Principal", menuClose:"Cerrar",
      themeToggleAria:"Cambiar día/noche", menuAria:"Menú", langSwitcherAria:"Elegir idioma", musicToggleAria:"Activar/desactivar música",
      scaleAriaProgress:"Progreso de la página", scaleHero:"Inicio", scaleGoTo:"Ir a la sección",
      heroTitle1:"Espacio",
      heroSub:"Un ritual sereno para el hombre que valora la calidad. Maestría, equipo y estilo — en el corazón de Alicante.",
      btnBookVisit:"Reservar visita", scrollCue:"Desliza",
      manifestoTitle:"Un ritual sereno para el hombre,<br><strong>que valora la calidad.</strong>",
      manifestoText:"Un espacio para los nuestros, en pleno corazón de Alicante, donde la tradición de la barbería clásica se encuentra con una atención impecable al detalle — desde el primer apretón de manos hasta el último toque de navaja.",
      altPortrait:"Navaja de latón de Kareem", captionPortrait:"Kareem — Maestro Barbero",
      aboutNum:"01 — Filosofía",
      aboutTitle:"Una casa que se sostiene en el <em>respeto</em> al huésped y la fidelidad al oficio",
      aboutText1:"A espaldas de Kareem hay años de un negocio exitoso y una sólida escuela de gran barbería. En Alicante creó un espacio de un nivel completamente distinto — íntimo, sin prisas, donde cada huésped recibe una atención genuina. Su maestría impecable se combina con una rara capacidad de entender a la primera: aquí acuden con el mismo gusto hombres adultos y jóvenes, y todos se van de excelente humor, impecablemente arreglados y seguros de sí mismos.",
      aboutText2:"Aquí cada visita comienza con un apretón de manos firme y una conversación sincera, y se cruza el umbral como un huésped de honor. Aquí no se apresura nada. Fieles a la tradición de la hospitalidad, se dedica a cada huésped el tiempo que haga falta para un resultado impecable y una charla tranquila.",
      marqueeText:"Ritual sereno <i>—</i> Reservar visita <i>—</i> Maestría, equipo, estilo <i>—</i>",
      servicesTitle:"Servicios y <em>precios</em>",
      servicesLead:"Precios y duración actualizados, igual que en la reserva online. Elige un servicio y reserva en un par de clics.",
      svc_fade:"Corte <em>fade</em>", svc_beard:"Arreglo de <em>barba</em>", svc_combo:"Corte + <em>barba</em>", svc_kids:"Corte <em>infantil</em> (hasta 10 años)", svc_senior:"Corte para <em>jubilados</em>", svc_facial:"Limpieza facial <em>con vapor</em>",
      dur30:"30 min", dur45:"45 min",
      btnBookArrow:"Reservar →",
      atmosTitle:"Creamos una atmósfera. Cada detalle aquí es la <em>creación</em> de luz, cuero, latón y orden masculino.",
      scrollFurther:"Sigue desplazando",
      pillar1Title:"Trabajo <em>impecable</em>", pillar1Text:"Esterilidad impecable del instrumental y orden en cada movimiento.",
      pillar2Title:"Arsenal <em>masculino</em>", pillar2Text:"Herramientas y cuidado reunidos para hombres que valoran la calidad en cada detalle.",
      pillar3Title:"Cálculo <em>preciso</em>", pillar3Text:"El tiempo del ritual está calibrado al minuto para aprovechar tu tiempo al máximo.",
      galleryHint:"Desliza el dedo · Atmósfera KRB",
      altGallery1:"Interior de Kareem", capGallery1:"Tijeras del maestro", capGallery2:"Sillón de cuero", capGallery3:"Navaja de latón",
      altHero:"Kareem trabajando", capGallery4:"Kareem trabajando",
      teamTitle:"Manos expertas<br>y un <em>estilo impecable</em>.",
      teamLead:"El equipo de maestros trabaja con seguridad y en perfecta sintonía. La cita ayuda a mantener el ritmo ideal, pero la puerta siempre está abierta para quienes valoran la ejecución impecable y el respeto por su tiempo.",
      teamPhotoTitle:"Tres maestros.<br><em>Un solo equipo.</em>", teamPhotoAlt:"Equipo de Kareem Barbershop: Samir, Kareem y Zheka",
      teamRole1:"Fundador, maestro barbero", teamRoleBarber:"Barbero",
      infoLabelAtelier:"Estudio", infoLabelHours:"Horario", infoLabelContact:"Contacto", infoDays:"Lun — Dom", infoCallNote:"WhatsApp / llamada",
      bookingLead:"Reserva online con Setmore: elige servicio, barbero y hora. O simplemente llámanos.",
      btnBookOnline:"Reservar online", btnCall:"Llamar"
    },
    en: {
      navHome:"Home", navServices:"Services", navAtmos:"Atmosphere", navTeam:"Team", navContacts:"Contact", navBooking:"Book", navMusic:"Music",
      menuHome:"Home", menuClose:"Close",
      themeToggleAria:"Toggle day/night", menuAria:"Menu", langSwitcherAria:"Choose language", musicToggleAria:"Turn music on/off",
      scaleAriaProgress:"Page progress", scaleHero:"Start", scaleGoTo:"Go to section",
      heroTitle1:"A space",
      heroSub:"A quiet ritual for the man who values quality. Craft, team, style — in the very heart of Alicante.",
      btnBookVisit:"Book a visit", scrollCue:"Scroll",
      manifestoTitle:"A quiet <strong>ritual</strong> for<br><em>the man who values quality</em>",
      manifestoText:"A space for our own in the heart of Alicante, where tradition is respected and impeccable style is valued. A master who understands you at a glance, and an atmosphere where all attention is yours.",
      altPortrait:"Kareem's master razor", captionPortrait:"Kareem — Master Barber",
      aboutNum:"01 — Philosophy",
      aboutTitle:"<em>A place</em> built on an honest approach, respect for the guest and devotion to the craft",
      aboutText1:"Kareem brings years of successful work and a solid grounding in big-city barbering. In Alicante he created a space of a different level — intimate, free of bustle, where every guest is surrounded by sincere attention. The owner's flawless craft is matched by a rare understanding at a glance: grown men and boys alike come here gladly, and always leave in a great mood, perfectly groomed and confident. Every visit starts with a firm handshake and an honest conversation, and guests are welcomed as honoured visitors.",
      aboutText2:"Nobody rushes here. In the spirit of hospitality, every guest gets as much time as it takes for a flawless result and a calm conversation.",
      marqueeText:"A quiet ritual <i>—</i> Book a visit <i>—</i> Craft, team, style <i>—</i>",
      servicesTitle:"Services & <em>prices</em>",
      servicesLead:"Current prices and durations — exactly as in online booking. Pick a service and book in a couple of clicks.",
      svc_fade:"Fade <em>haircut</em>", svc_beard:"Beard <em>trim</em>", svc_combo:"Haircut + <em>beard</em>", svc_kids:"Kids <em>haircut</em> (up to 10)", svc_senior:"Senior <em>haircut</em>", svc_facial:"Steam <em>facial cleansing</em>",
      dur30:"30 min", dur45:"45 min",
      btnBookArrow:"Book →",
      atmosTitle:"We create atmosphere. Every detail here is a <em>creation</em> of light, leather, brass and masculine order.",
      scrollFurther:"Keep scrolling",
      pillar1Title:"Clean <em>work</em>", pillar1Text:"Flawless sterility of the tools and order in every movement. Nothing superfluous — only rock-solid discipline and respect for the process.",
      pillar2Title:"Men's <em>arsenal</em>", pillar2Text:"Proven formulas, oils and essences from small manufactories. No mass market — only what delivers results and respects the skin.",
      pillar3Title:"Precise <em>craft</em>", pillar3Text:"No needless fuss. Focused work on the result: confident movements, an impeccable pace and quality you never have to justify.",
      galleryHint:"Swipe · KRB atmosphere",
      altGallery1:"Kareem interior", capGallery1:"The master's scissors", capGallery2:"Leather chair", capGallery3:"Brass razor",
      altHero:"Kareem at work", capGallery4:"Kareem at work",
      teamTitle:"Experienced hands<br>and <em>perfect style</em>.",
      teamLead:"A team of masters working confidently and in sync. Booking helps keep a perfect pace, but the door is always open to those who value clean execution and respect for their time.",
      teamPhotoTitle:"Three masters.<br><em>One team.</em>", teamPhotoAlt:"Kareem Barbershop team: Samir, Kareem and Zheka",
      teamRole1:"Founder, master barber", teamRoleBarber:"Barber",
      infoLabelAtelier:"Studio", infoLabelHours:"Hours", infoLabelContact:"Contact", infoDays:"Monday – Sunday", infoCallNote:"WhatsApp / call",
      bookingLead:"Online booking via Setmore: choose a service, a barber and a time that suits you. Or just give us a call.",
      btnBookOnline:"Book online", btnCall:"Call"
    },
    ar: {
      navHome:"الرئيسية", navServices:"الخدمات", navAtmos:"الأجواء", navTeam:"الفريق", navContacts:"التواصل", navBooking:"الحجز", navMusic:"موسيقى",
      menuHome:"الصفحة الرئيسية", menuClose:"إغلاق",
      themeToggleAria:"تبديل الوضع الليلي/النهاري", menuAria:"القائمة", langSwitcherAria:"اختيار اللغة", musicToggleAria:"تشغيل/إيقاف الموسيقى",
      scaleAriaProgress:"تقدّم الصفحة", scaleHero:"البداية", scaleGoTo:"الانتقال إلى قسم",
      heroTitle1:"فضاء",
      heroSub:"طقس هادئ لرجل يقدّر الجودة. حرفية وفريق وأسلوب — في قلب أليكانتي.",
      btnBookVisit:"احجز زيارتك", scrollCue:"مرّر للأسفل",
      manifestoTitle:"طقس هادئ لرجل،<br><strong>يقدّر الجودة.</strong>",
      manifestoText:"فضاء لأهل الذوق في قلب أليكانتي، حيث تلتقي تقاليد صالون الحلاقة الكلاسيكي بعناية لا تشوبها شائبة بالتفاصيل — من أول مصافحة إلى آخر لمسة من الموس.",
      altPortrait:"موس حلاقة نحاسي من كريم", captionPortrait:"كريم — كبير الحلاقين",
      aboutNum:"01 — الفلسفة",
      aboutTitle:"بيتٌ يقوم على <em>احترام</em> الضيف والوفاء للحرفة",
      aboutText1:"خلف كريم سنوات من عمل ناجح ومدرسة عريقة في فن الحلاقة الكبرى. في أليكانتي، أنشأ فضاءً من مستوى مختلف تمامًا — حميميًا، بلا عجلة، حيث يحاط كل ضيف باهتمام صادق. تتلاقى حرفيته التي لا تشوبها شائبة مع قدرة نادرة على الفهم من أول إشارة: يقصده الرجال والصبية على حد سواء بنفس المتعة، ويغادرون دائمًا في مزاج ممتاز، بمظهر أنيق وثقة عالية بالنفس.",
      aboutText2:"هنا تبدأ كل زيارة بمصافحة حازمة وحديث صادق، ويُستقبل كل ضيف وكأنه ضيف عزيز. هنا لا أحد يستعجل. وفاءً لتقاليد الضيافة، يُمنح كل ضيف الوقت اللازم لنتيجة لا تشوبها شائبة وحديث هادئ.",
      marqueeText:"طقس هادئ <i>—</i> احجز زيارتك <i>—</i> حرفية وفريق وأسلوب <i>—</i>",
      servicesTitle:"الخدمات و<em>الأسعار</em>",
      servicesLead:"الأسعار والمدة محدّثة كما في الحجز عبر الإنترنت. اختر الخدمة واحجز بنقرات قليلة.",
      svc_fade:"قصّة <em>فيد</em>", svc_beard:"تحديد <em>اللحية</em>", svc_combo:"قصّة + <em>لحية</em>", svc_kids:"قصّة <em>أطفال</em> (حتى ١٠ سنوات)", svc_senior:"قصّة <em>للمتقاعدين</em>", svc_facial:"تنظيف الوجه <em>بالبخار</em>",
      dur30:"٣٠ دقيقة", dur45:"٤٥ دقيقة",
      btnBookArrow:"احجز الآن ←",
      atmosTitle:"نحن نصنع الأجواء. كل تفصيلة هنا هي <em>ابتكار</em> من الضوء والجلد والنحاس والنظام الرجالي.",
      scrollFurther:"تابع التمرير",
      pillar1Title:"عمل <em>نظيف</em>", pillar1Text:"تعقيم لا تشوبه شائبة للأدوات ونظام في كل حركة.",
      pillar2Title:"عتاد <em>رجالي</em>", pillar2Text:"أدوات وعناية مجموعة للرجال الذين يقدّرون الجودة في كل تفصيلة.",
      pillar3Title:"توقيت <em>دقيق</em>", pillar3Text:"توقيت الطقس محسوب بالدقيقة لاستثمار وقتك على أكمل وجه.",
      galleryHint:"مرّر بإصبعك · أجواء KRB",
      altGallery1:"أجواء صالون كريم الداخلية", capGallery1:"مقص الحلاق", capGallery2:"الكرسي الجلدي", capGallery3:"موس الحلاقة النحاسي",
      altHero:"كريم أثناء العمل", capGallery4:"كريم أثناء العمل",
      teamTitle:"أيادٍ خبيرة<br>و<em>أسلوب لا تشوبه شائبة</em>.",
      teamLead:"يعمل فريق الحرفيين بثقة وانسجام تام. يساعد الحجز المسبق على الحفاظ على الإيقاع المثالي، لكن الباب مفتوح دائمًا لمن يقدّر الإتقان الخالص واحترام وقته.",
      teamPhotoTitle:"ثلاثة حرفيين.<br><em>فريق واحد.</em>", teamPhotoAlt:"فريق كريم باربرشوب: سمير وكريم وجيكا",
      teamRole1:"المؤسس، كبير الحلاقين", teamRoleBarber:"حلاق",
      infoLabelAtelier:"الصالون", infoLabelHours:"ساعات العمل", infoLabelContact:"التواصل", infoDays:"الإثنين — الأحد", infoCallNote:"واتساب / اتصال",
      bookingLead:"احجز عبر الإنترنت من خلال Setmore: اختر الخدمة والحلاق والوقت المناسب. أو اتصل بنا مباشرة.",
      btnBookOnline:"احجز عبر الإنترنت", btnCall:"اتصل بنا"
    },
    ua: {
      navHome:"Дім", navServices:"Послуги", navAtmos:"Атмосфера", navTeam:"Команда", navContacts:"Контакти", navBooking:"Бронювання", navMusic:"Музика",
      menuHome:"Головна", menuClose:"Закрити",
      themeToggleAria:"Перемкнути день/ніч", menuAria:"Меню", langSwitcherAria:"Обрати мову", musicToggleAria:"Увімкнути/вимкнути музику",
      scaleAriaProgress:"Прогрес сторінки", scaleHero:"Початок", scaleGoTo:"Перейти до розділу",
      heroTitle1:"Простір",
      heroSub:"Тихий ритуал для чоловіка, який цінує якість. Майстерність, команда, стиль — у самому серці Аліканте.",
      btnBookVisit:"Забронювати візит", scrollCue:"Гортайте",
      manifestoTitle:"Тихий ритуал для чоловіка,<br><strong>який цінує якість.</strong>",
      manifestoText:"Простір для своїх у самому серці Аліканте, де традиції класичного барбершопу зустрічають бездоганну увагу до деталей — від першого рукостискання до останнього руху бритви.",
      altPortrait:"Латунна бритва Kareem", captionPortrait:"Kareem — головний барбер",
      aboutNum:"01 — Філософія",
      aboutTitle:"Дім, який тримається на <em>повазі</em> до гостя і вірності ремеслу",
      aboutText1:"За плечима Каріма — роки успішної справи та солідна школа великого барберства. В Аліканте він створив простір зовсім іншого рівня — камерний, без метушні, де кожен гість оточений щирою увагою. Бездоганна майстерність господаря поєднується з рідкісним умінням розуміти з півслова: сюди з однаковим задоволенням приходять і дорослі чоловіки, і хлопчаки, а йдуть завжди в чудовому настрої, бездоганно доглянуті та впевнені в собі.",
      aboutText2:"Тут кожен візит починається з міцного рукостискання та щирої розмови, а поріг переступають як дорогі гості. Тут не поспішають. У традиціях гостинності цінують кожного гостя, приділяючи стільки часу, скільки потрібно для бездоганного результату й спокійної бесіди.",
      marqueeText:"Тихий ритуал <i>—</i> Забронювати візит <i>—</i> Майстерність, команда, стиль <i>—</i>",
      servicesTitle:"Послуги та <em>ціни</em>",
      servicesLead:"Актуальні ціни та тривалість — як в онлайн-записі. Оберіть послугу й запишіться за кілька кліків.",
      svc_fade:"Стрижка <em>фейд</em>", svc_beard:"<em>Борода</em>", svc_combo:"Стрижка + <em>борода</em>", svc_kids:"Дитяча <em>стрижка</em> (до 10 років)", svc_senior:"Стрижка <em>пенсіонерам</em>", svc_facial:"Чистка обличчя <em>з парою</em>",
      dur30:"30 хв", dur45:"45 хв",
      btnBookArrow:"Забронювати →",
      atmosTitle:"Ми створюємо атмосферу. Кожна деталь тут — це <em>творення</em> світла, шкіри, латуні та чоловічого порядку.",
      scrollFurther:"Гортайте далі",
      pillar1Title:"Чиста <em>робота</em>", pillar1Text:"Бездоганна стерильність інструменту й порядок у кожному русі.",
      pillar2Title:"Чоловічий <em>арсенал</em>", pillar2Text:"Інструменти й догляд, зібрані для чоловіків, які цінують якість кожної деталі.",
      pillar3Title:"Точний <em>розрахунок</em>", pillar3Text:"Таймінг ритуалу вивірений до хвилини, щоб ваш час використовувався бездоганно.",
      galleryHint:"Проведіть пальцем · Атмосфера KRB",
      altGallery1:"Інтер'єр Kareem", capGallery1:"Ножиці майстра", capGallery2:"Шкіряне крісло", capGallery3:"Латунна бритва",
      altHero:"Kareem за роботою", capGallery4:"Kareem за роботою",
      teamTitle:"Досвідчені руки<br>та <em>ідеальний стиль</em>.",
      teamLead:"Команда майстрів працює впевнено і злагоджено. Запис допомагає тримати ідеальний темп, але двері завжди відчинені для тих, хто цінує чисте виконання і повагу до свого часу.",
      teamPhotoTitle:"Три майстри.<br><em>Одна команда.</em>", teamPhotoAlt:"Команда Kareem Barbershop: Самір, Карім і Жека",
      teamRole1:"Засновник, майстер-барбер", teamRoleBarber:"Барбер",
      infoLabelAtelier:"Ательє", infoLabelHours:"Години", infoLabelContact:"Зв'язок", infoDays:"Пн — Нд", infoCallNote:"WhatsApp / дзвінок",
      bookingLead:"Онлайн-запис через Setmore: оберіть послугу, майстра й зручний час. Або просто зателефонуйте нам.",
      btnBookOnline:"Записатися онлайн", btnCall:"Зателефонувати"
    }
  };

  /* =====================================================================
     0b. ТЕКСТЫ v3 — правки поверх словаря выше: смысл прежний, но без
     повторов («тихий ритуал», «забронировать визит», «безупречный»,
     «с полуслова», «работа на результат» встречались по 3–6 раз).
     Плюс новые ключи блока «Команда» и окна мастера.
     ===================================================================== */
  var I18N_V3 = {
    ru: {
      closedNow:"Сейчас закрыто · откроемся в 09:00",
      openNow:"Открыто сейчас · до 21:00",
      cursorView:"Смотреть",
      cursorOpen:"Открыть",
      heroSub:"Мастерство, команда и стиль — в самом сердце Аликанте.",
      manifestoText:"Пространство для своих, где уважают традиции и ценят безупречный стиль. Мастер, который понимает с полуслова, и атмосфера, в которой всё внимание — только вам.",
      btnPickTime:"Выбрать время", altPortrait:"Карим за работой",
      aboutText1:"За плечами Карима — годы успешного дела и солидная школа большой барберии. В Аликанте он создал пространство совсем другого уровня: без суеты, где каждого окружают искренним вниманием. Мастерство хозяина сочетается с умением услышать человека — сюда с одинаковым удовольствием идут и взрослые мужчины, и мальчишки, а уходят в отличном настроении, ухоженными и уверенными в себе. Каждый визит начинается с крепкого рукопожатия и честного разговора, а порог здесь переступают как дорогие гости.",
      aboutText2:"Тут не спешат. По традициям гостеприимства каждому уделяют столько времени, сколько нужно для точного результата и спокойной беседы.",
      marqueeText:"Стрижка фейд <i>—</i> Борода <i>—</i> Чистка лица с паром <i>—</i> Passatge Benferri, 2 <i>—</i>",
      atmosTitle:"Атмосферу мы собираем по деталям: <em>свет</em>, кожа, латунь и мужской порядок.",
      pillar1Text:"Стерильный инструмент и порядок в каждом движении. Ничего лишнего — дисциплина и уважение к процессу.",
      pillar2Text:"Проверенные составы, масла и эссенции от небольших мануфактур. Никакого масс-маркета — только то, что действительно ухаживает за кожей.",
      pillar3Text:"Без лишней суеты: уверенные движения, выверенный темп и качество, за которое не нужно оправдываться.",
      galleryHint:"Проведите пальцем · Внутри KRB",
      capGallery1:"Команда в сборе", capGallery2:"Золото и кожа", capGallery3:"Мойка", capGallery4:"Сквозь витрину",
      teamLead:"Три мастера — одна школа. Запись помогает держать темп, но дверь открыта для каждого, кто ценит чистую работу и своё время.",
      crewHint:"Нажмите на мастера — откроются его работы", crewWorks:"Работы мастера",
      bookingTitle:"Запись и <em>контакты</em>",
      bio_kareem:"Основатель барбершопа. Годы в большой барберии — теперь своё дело в Аликанте. Классика, фейды и борода; к нему приходят отцы с сыновьями.",
      bio_samir:"Чистые фейды и текстура на кудрявых волосах, косы и плетения. Любит работу, где важна каждая линия.",
      bio_zheka:"Кропы, скин-фейды и аккуратные переходы. Спокойная рука — к нему охотно садятся даже самые юные гости.",
      tags_kareem:"Фейд|Классика|Борода", tags_samir:"Фейд|Текстура|Косы", tags_zheka:"Кроп|Скин-фейд|Детские"
    },
    en: {
      closedNow:"Closed now · opens at 09:00",
      openNow:"Open now · until 21:00",
      cursorView:"View",
      cursorOpen:"Open",
      heroSub:"Craft, team, style — in the very heart of Alicante.",
      manifestoText:"A space for our own, where tradition is respected and impeccable style is valued. A barber who understands you at a glance, and an atmosphere where all the attention is yours.",
      btnPickTime:"Pick a time", altPortrait:"Kareem at work",
      aboutText1:"Kareem brings years of successful business and a solid grounding in big-city barbering. In Alicante he built a space of a different level — unhurried, where everyone is surrounded by genuine attention. The owner's craft goes hand in hand with listening: grown men and boys come just as gladly, and leave in a great mood, well groomed and confident. Every visit starts with a firm handshake and an honest conversation, and everyone who walks in is welcomed as an honoured guest.",
      aboutText2:"Nobody rushes here. True to the spirit of hospitality, everyone gets as much time as a precise result and a calm conversation take.",
      marqueeText:"Fade haircut <i>—</i> Beard <i>—</i> Steam facial <i>—</i> Passatge Benferri, 2 <i>—</i>",
      atmosTitle:"We build the atmosphere detail by detail: <em>light</em>, leather, brass and masculine order.",
      pillar1Text:"Sterile tools and order in every movement. Nothing superfluous — discipline and respect for the process.",
      pillar2Text:"Proven formulas, oils and essences from small manufactories. No mass market — only what truly cares for the skin.",
      pillar3Text:"No fuss: confident movements, a measured pace and quality you never have to justify.",
      galleryHint:"Swipe · Inside KRB",
      capGallery1:"The team together", capGallery2:"Gold and leather", capGallery3:"Wash station", capGallery4:"Through the window",
      teamLead:"Three barbers, one school. Booking keeps the pace, but the door is open to anyone who values clean work and their own time.",
      crewHint:"Tap a barber to see their work", crewWorks:"Their work",
      bookingTitle:"Booking & <em>contacts</em>",
      bio_kareem:"Founder of the shop. Years in a big barbershop — now his own place in Alicante. Classic cuts, fades and beards; fathers bring their sons to him.",
      bio_samir:"Clean fades and texture on curly hair, braids and plaits. Loves work where every line matters.",
      bio_zheka:"Crops, skin fades and smooth transitions. A calm hand — even the youngest guests happily take his chair.",
      tags_kareem:"Fade|Classic|Beard", tags_samir:"Fade|Texture|Braids", tags_zheka:"Crop|Skin fade|Kids"
    },
    es: {
      closedNow:"Cerrado ahora · abrimos a las 09:00",
      openNow:"Abierto ahora · hasta las 21:00",
      cursorView:"Ver",
      cursorOpen:"Abrir",
      heroSub:"Maestría, equipo y estilo — en el corazón de Alicante.",
      manifestoText:"Un espacio para los nuestros, donde se respeta la tradición y se valora un estilo impecable. Un barbero que te entiende a la primera y un ambiente donde toda la atención es para ti.",
      btnPickTime:"Elegir hora", altPortrait:"Kareem trabajando",
      aboutText1:"A espaldas de Kareem hay años de un negocio exitoso y una sólida escuela de gran barbería. En Alicante creó un espacio de otro nivel — sin prisas, donde cada persona recibe una atención sincera. Su oficio va de la mano de saber escuchar: vienen con el mismo gusto hombres y chavales, y todos se van de buen humor, bien arreglados y seguros de sí mismos. Cada visita empieza con un apretón de manos firme y una conversación honesta, y aquí se entra como un invitado de honor.",
      aboutText2:"Aquí no hay prisa. Fieles a la hospitalidad, dedicamos a cada uno el tiempo que haga falta para un resultado preciso y una charla tranquila.",
      marqueeText:"Corte fade <i>—</i> Barba <i>—</i> Limpieza facial con vapor <i>—</i> Passatge Benferri, 2 <i>—</i>",
      atmosTitle:"La atmósfera la construimos detalle a detalle: <em>luz</em>, cuero, latón y orden masculino.",
      pillar1Text:"Instrumental esterilizado y orden en cada movimiento. Nada de más — disciplina y respeto por el proceso.",
      pillar2Text:"Fórmulas probadas, aceites y esencias de pequeñas manufacturas. Nada de gran consumo — solo lo que de verdad cuida la piel.",
      pillar3Text:"Sin prisas innecesarias: movimientos seguros, un ritmo medido y una calidad que no necesita excusas.",
      galleryHint:"Desliza · Dentro de KRB",
      capGallery1:"El equipo al completo", capGallery2:"Oro y cuero", capGallery3:"Lavacabezas", capGallery4:"A través del cristal",
      teamLead:"Tres barberos, una misma escuela. La cita ayuda a mantener el ritmo, pero la puerta está abierta para quien valora el trabajo limpio y su tiempo.",
      crewHint:"Toca un barbero para ver sus trabajos", crewWorks:"Sus trabajos",
      bookingTitle:"Reserva y <em>contacto</em>",
      bio_kareem:"Fundador de la barbería. Años en una gran barbería — ahora su propio local en Alicante. Clásicos, fades y barba; los padres traen a sus hijos con él.",
      bio_samir:"Fades limpios y textura en pelo rizado, trenzas y peinados trenzados. Le gusta el trabajo donde cada línea importa.",
      bio_zheka:"Crops, skin fades y transiciones suaves. Mano tranquila — hasta los clientes más pequeños se sientan con gusto en su sillón.",
      tags_kareem:"Fade|Clásico|Barba", tags_samir:"Fade|Textura|Trenzas", tags_zheka:"Crop|Skin fade|Niños"
    },
    ua: {
      closedNow:"Зараз зачинено · відчинимо о 09:00",
      openNow:"Відчинено зараз · до 21:00",
      cursorView:"Дивитись",
      cursorOpen:"Відкрити",
      heroSub:"Майстерність, команда, стиль — у самому серці Аліканте.",
      manifestoText:"Простір для своїх, де шанують традиції й цінують бездоганний стиль. Майстер, який розуміє з півслова, і атмосфера, де вся увага — тільки вам.",
      btnPickTime:"Обрати час", altPortrait:"Карім за роботою",
      aboutText1:"За плечима Каріма — роки успішної справи та солідна школа великого барберства. В Аліканте він створив простір зовсім іншого рівня — без метушні, де кожного оточують щирою увагою. Майстерність господаря поєднується з умінням почути людину: сюди з однаковим задоволенням приходять і дорослі чоловіки, і хлопчаки, а йдуть у чудовому настрої, доглянутими й упевненими в собі. Кожен візит починається з міцного рукостискання та чесної розмови, а поріг тут переступають як дорогі гості.",
      aboutText2:"Тут не поспішають. За традиціями гостинності кожному приділяють стільки часу, скільки потрібно для точного результату й спокійної бесіди.",
      marqueeText:"Стрижка фейд <i>—</i> Борода <i>—</i> Чистка обличчя з парою <i>—</i> Passatge Benferri, 2 <i>—</i>",
      atmosTitle:"Атмосферу ми збираємо з деталей: <em>світло</em>, шкіра, латунь і чоловічий порядок.",
      pillar1Text:"Стерильний інструмент і порядок у кожному русі. Нічого зайвого — дисципліна й повага до процесу.",
      pillar2Text:"Перевірені склади, олії та есенції від невеликих мануфактур. Жодного мас-маркету — лише те, що справді доглядає за шкірою.",
      pillar3Text:"Без зайвої метушні: впевнені рухи, вивірений темп і якість, за яку не треба виправдовуватися.",
      galleryHint:"Проведіть пальцем · Всередині KRB",
      capGallery1:"Команда в зборі", capGallery2:"Золото і шкіра", capGallery3:"Мийка", capGallery4:"Крізь вітрину",
      teamLead:"Три майстри — одна школа. Запис допомагає тримати темп, але двері відчинені для кожного, хто цінує чисту роботу і свій час.",
      crewHint:"Натисніть на майстра — відкриються його роботи", crewWorks:"Роботи майстра",
      bookingTitle:"Запис і <em>контакти</em>",
      bio_kareem:"Засновник барбершопу. Роки у великій барберії — тепер власна справа в Аліканте. Класика, фейди й борода; до нього приходять батьки із синами.",
      bio_samir:"Чисті фейди й текстура на кучерявому волоссі, коси та плетіння. Любить роботу, де важлива кожна лінія.",
      bio_zheka:"Кропи, скін-фейди та акуратні переходи. Спокійна рука — до нього охоче сідають навіть наймолодші гості.",
      tags_kareem:"Фейд|Класика|Борода", tags_samir:"Фейд|Текстура|Коси", tags_zheka:"Кроп|Скін-фейд|Дитячі"
    },
    ar: {
      closedNow:"مغلق الآن · نفتح الساعة 09:00",
      openNow:"مفتوح الآن · حتى 21:00",
      cursorView:"شاهد",
      cursorOpen:"افتح",
      heroSub:"حرفية وفريق وأسلوب — في قلب أليكانتي.",
      manifestoText:"فضاء لأهل الذوق، حيث تُحترم التقاليد ويُقدَّر الأسلوب الرفيع. حلاق يفهمك من أول إشارة، وأجواء يكون فيها كل الاهتمام لك وحدك.",
      btnPickTime:"اختر الموعد", altPortrait:"كريم أثناء العمل",
      aboutText1:"خلف كريم سنوات من عمل ناجح ومدرسة متينة في صالونات الحلاقة الكبرى. في أليكانتي أنشأ فضاءً من مستوى مختلف — بلا عجلة، حيث يُحاط الجميع باهتمام صادق. تلتقي حرفيته بحسن الإصغاء: يأتي الرجال والصبية بالرغبة نفسها، ويغادرون بمزاج رائع وبمظهر أنيق وثقة بالنفس. تبدأ كل زيارة بمصافحة قوية وحديث صادق، ويُستقبل كل من يدخل كضيف عزيز.",
      aboutText2:"لا أحد يستعجل هنا. وفاءً لتقاليد الضيافة، يُمنح كل ضيف الوقت الذي تتطلبه نتيجة دقيقة وحديث هادئ.",
      marqueeText:"قصّة فيد <i>—</i> لحية <i>—</i> تنظيف الوجه بالبخار <i>—</i> Passatge Benferri, 2 <i>—</i>",
      atmosTitle:"نبني الأجواء تفصيلةً تفصيلة: <em>الضوء</em> والجلد والنحاس والنظام الرجالي.",
      pillar1Text:"أدوات معقّمة ونظام في كل حركة. لا شيء زائد — انضباط واحترام للعمل.",
      pillar2Text:"تركيبات مجرّبة وزيوت وخلاصات من ورش صغيرة. لا منتجات تجارية — فقط ما يعتني بالبشرة حقًا.",
      pillar3Text:"بلا عجلة: حركات واثقة وإيقاع محسوب وجودة لا تحتاج إلى تبرير.",
      galleryHint:"مرّر بإصبعك · داخل KRB",
      capGallery1:"الفريق مجتمعًا", capGallery2:"الذهب والجلد", capGallery3:"مغسلة الشعر", capGallery4:"عبر الواجهة",
      teamLead:"ثلاثة حلاقين ومدرسة واحدة. الحجز يحافظ على الإيقاع، لكن الباب مفتوح لكل من يقدّر العمل النظيف ووقته.",
      crewHint:"اضغط على الحلاق لرؤية أعماله", crewWorks:"أعمال الحلاق",
      bookingTitle:"الحجز و<em>التواصل</em>",
      bio_kareem:"مؤسس الصالون. سنوات في صالون حلاقة كبير — والآن مكانه الخاص في أليكانتي. قصّات كلاسيكية وفيد ولحية؛ يأتيه الآباء مع أبنائهم.",
      bio_samir:"فيد نظيف وتكسير للشعر المجعّد، وضفائر وتسريحات مضفورة. يحب العمل الذي يهمّ فيه كل خط.",
      bio_zheka:"قصّات كروب وسكين فيد وتدرّجات ناعمة. يد هادئة — حتى أصغر الضيوف يجلسون على كرسيه بسرور.",
      tags_kareem:"فيد|كلاسيك|لحية", tags_samir:"فيد|تكسير|ضفائر", tags_zheka:"كروب|سكين فيد|أطفال"
    }
  };
  /* v4: отзывы + карта */
  var I18N_V4 = {
    ru: { infoDays:"Ежедневно", infoHours:"Пн–Сб 09:00–21:00 · Вс 09:00–17:00", revMeta:"Средняя оценка · 3 отзыва на Setmore", svcd_fade:"Плавный переход от кожи, форма верха ножницами, укладка.", svcd_beard:"Форма и чёткий контур бороды, уход маслом.", svcd_combo:"Стрижка и борода за один визит — цельный образ.", svcd_kids:"Спокойная стрижка для мальчиков до 10 лет, без спешки.", svcd_senior:"Классическая аккуратная стрижка по особой цене.", svcd_facial:"Распаривание, очищение пор и успокаивающий уход.", navReviews:"Отзывы", revEyebrow:"Отзывы клиентов", revTitle:"Говорят <em>те, кто уже сидел в кресле</em>",
          revAll:"Все отзывы", revSource:"Отзыв на Setmore", revAria:"Отзывы клиентов", mapHint:"Нажмите, чтобы двигать карту", mapRoute:"Построить маршрут", cursorDrag:"Листать" },
    en: { infoDays:"Every day", infoHours:"Mon–Sat 09:00–21:00 · Sun 09:00–17:00", revMeta:"Average rating · 3 reviews on Setmore", svcd_fade:"Seamless skin fade, scissor-shaped top, styling.", svcd_beard:"Beard shaping with a sharp line-up and oil care.", svcd_combo:"Haircut and beard in one visit — one complete look.", svcd_kids:"A calm, unhurried cut for boys up to 10.", svcd_senior:"A neat classic cut at a special price.", svcd_facial:"Steam, deep pore cleansing and soothing care.", navReviews:"Reviews", revEyebrow:"Client reviews", revTitle:"Heard from <em>those who've sat in the chair</em>",
          revAll:"All reviews", revSource:"Review on Setmore", revAria:"Client reviews", mapHint:"Tap to move the map", mapRoute:"Get directions", cursorDrag:"Swipe" },
    es: { infoDays:"Todos los días", infoHours:"Lun–Sáb 09:00–21:00 · Dom 09:00–17:00", revMeta:"Valoración media · 3 reseñas en Setmore", svcd_fade:"Degradado desde piel, parte superior a tijera y peinado.", svcd_beard:"Forma y perfilado preciso de barba, cuidado con aceite.", svcd_combo:"Corte y barba en una sola visita: una imagen completa.", svcd_kids:"Un corte tranquilo y sin prisas para niños hasta 10 años.", svcd_senior:"Corte clásico y cuidado a un precio especial.", svcd_facial:"Vapor, limpieza de poros y cuidado calmante.", navReviews:"Opiniones", revEyebrow:"Opiniones", revTitle:"Lo dicen <em>quienes ya se sentaron en el sillón</em>",
          revAll:"Todas las reseñas", revSource:"Reseña en Setmore", revAria:"Opiniones de clientes", mapHint:"Toca para mover el mapa", mapRoute:"Cómo llegar", cursorDrag:"Desliza" },
    ua: { infoDays:"Щодня", infoHours:"Пн–Сб 09:00–21:00 · Нд 09:00–17:00", revMeta:"Середня оцінка · 3 відгуки на Setmore", svcd_fade:"Плавний перехід від шкіри, верх ножицями, укладання.", svcd_beard:"Форма й чіткий контур бороди, догляд олією.", svcd_combo:"Стрижка й борода за один візит — цілісний образ.", svcd_kids:"Спокійна стрижка для хлопчиків до 10 років, без поспіху.", svcd_senior:"Класична охайна стрижка за особливою ціною.", svcd_facial:"Розпарювання, очищення пор і заспокійливий догляд.", navReviews:"Відгуки", revEyebrow:"Відгуки клієнтів", revTitle:"Кажуть <em>ті, хто вже сидів у кріслі</em>",
          revAll:"Усі відгуки", revSource:"Відгук на Setmore", revAria:"Відгуки клієнтів", mapHint:"Натисніть, щоб рухати карту", mapRoute:"Прокласти маршрут", cursorDrag:"Гортати" },
    ar: { infoDays:"يوميًا", infoHours:"الإثنين–السبت 09:00–21:00 · الأحد 09:00–17:00", revMeta:"متوسط التقييم · 3 مراجعات على Setmore", svcd_fade:"تدرّج ناعم من الجلد، تشكيل الأعلى بالمقص وتصفيف.", svcd_beard:"تشكيل اللحية بحدود دقيقة مع العناية بالزيت.", svcd_combo:"قصّة ولحية في زيارة واحدة — إطلالة متكاملة.", svcd_kids:"قصّة هادئة دون استعجال للأولاد حتى 10 سنوات.", svcd_senior:"قصّة كلاسيكية أنيقة بسعر خاص.", svcd_facial:"بخار وتنظيف عميق للمسام وعناية مهدّئة.", navReviews:"الآراء", revEyebrow:"آراء العملاء", revTitle:"يقولها <em>من جلسوا على الكرسي</em>",
          revAll:"كل المراجعات", revSource:"مراجعة على Setmore", revAria:"آراء العملاء", mapHint:"اضغط لتحريك الخريطة", mapRoute:"الاتجاهات", cursorDrag:"اسحب" }
  };
  Object.keys(I18N_V4).forEach(function(l){ Object.keys(I18N_V4[l]).forEach(function(k){ I18N[l][k] = I18N_V4[l][k]; }); });
  Object.keys(I18N_V3).forEach(function(l){
    if(!I18N[l]) return;
    Object.keys(I18N_V3[l]).forEach(function(k){ I18N[l][k] = I18N_V3[l][k]; });
  });

  /* v12: согласие на cookies (Google Maps) */
  var I18N_V5 = {
    ru: { ckText:"Сайт хранит только технические настройки (язык и тема). Карта Google Maps может установить cookies Google — мы загрузим её только с вашего согласия.", ckAccept:"Принять", ckReject:"Отклонить", ckMore:"Политика cookies", ckSettings:"Настройки cookies", mapConsent:"Карта Google загружается только с вашего согласия: Google может установить свои cookies.", mapShow:"Показать карту" },
    en: { ckText:"This site only stores technical preferences (language and theme). Google Maps may set Google cookies — we load the map only with your consent.", ckAccept:"Accept", ckReject:"Reject", ckMore:"Cookie policy", ckSettings:"Cookie settings", mapConsent:"The Google map loads only with your consent: Google may set its own cookies.", mapShow:"Show map" },
    es: { ckText:"Esta web solo guarda preferencias técnicas (idioma y tema). Google Maps puede instalar cookies de Google: cargamos el mapa solo si lo aceptas.", ckAccept:"Aceptar", ckReject:"Rechazar", ckMore:"Política de cookies", ckSettings:"Configurar cookies", mapConsent:"El mapa de Google se carga solo con tu permiso: Google puede instalar sus propias cookies.", mapShow:"Mostrar mapa" },
    ua: { ckText:"Сайт зберігає лише технічні налаштування (мова й тема). Карта Google Maps може встановити cookies Google — ми завантажимо її лише з вашої згоди.", ckAccept:"Прийняти", ckReject:"Відхилити", ckMore:"Політика cookies", ckSettings:"Налаштування cookies", mapConsent:"Карта Google завантажується лише з вашої згоди: Google може встановити свої cookies.", mapShow:"Показати карту" },
    ar: { ckText:"يحفظ هذا الموقع الإعدادات التقنية فقط (اللغة والمظهر). قد تضع خرائط Google ملفات تعريف ارتباط خاصة بها — لن نحمّل الخريطة إلا بموافقتك.", ckAccept:"قبول", ckReject:"رفض", ckMore:"سياسة ملفات تعريف الارتباط", ckSettings:"إعدادات ملفات تعريف الارتباط", mapConsent:"لا تُحمَّل خريطة Google إلا بموافقتك: قد تضع Google ملفات تعريف ارتباط خاصة بها.", mapShow:"عرض الخريطة" }
  };
  Object.keys(I18N_V5).forEach(function(l){ Object.keys(I18N_V5[l]).forEach(function(k){ I18N[l][k] = I18N_V5[l][k]; }); });

  /* v21: секция «Работы» */
  var I18N_V6 = {
    ru: { worksEyebrow:"Работы", worksTitle:"Подпись мастера —<br><em>в каждой линии</em>.", worksLead:"Настоящие клиенты, снято в нашем кресле. Без ретуши и чужих фото из интернета.", cmpA:"Профиль", cmpB:"Затылок", cmpAria:"Сравнить ракурсы: профиль и затылок", cmpKicker:"Один клиент · два ракурса", cmpTitle:"Стрижка, которую<br><em>видно со всех сторон</em>", cmpText:"Чистый переход на затылке так же важен, как форма спереди. Потяните линию — и посмотрите работу целиком.", nm_kareem:"Карим", nm_samir:"Самир", nm_zheka:"Жека" },
    en: { worksEyebrow:"Work", worksTitle:"A barber's signature —<br><em>in every line</em>.", worksLead:"Real clients, shot in our chair. No retouching, no stock photos.", cmpA:"Profile", cmpB:"Back", cmpAria:"Compare angles: profile and back", cmpKicker:"One client · two angles", cmpTitle:"A cut that looks right<br><em>from every side</em>", cmpText:"A clean fade at the back matters as much as the shape in front. Drag the line to see the whole cut.", nm_kareem:"Kareem", nm_samir:"Samir", nm_zheka:"Zheka" },
    es: { worksEyebrow:"Trabajos", worksTitle:"La firma del barbero,<br><em>en cada línea</em>.", worksLead:"Clientes reales, fotografiados en nuestro sillón. Sin retoques ni fotos de stock.", cmpA:"Perfil", cmpB:"Nuca", cmpAria:"Comparar ángulos: perfil y nuca", cmpKicker:"Un cliente · dos ángulos", cmpTitle:"Un corte que se ve bien<br><em>desde todos los lados</em>", cmpText:"Un degradado limpio en la nuca importa tanto como la forma por delante. Desliza la línea y mira el corte completo.", nm_kareem:"Kareem", nm_samir:"Samir", nm_zheka:"Zheka" },
    ua: { worksEyebrow:"Роботи", worksTitle:"Підпис майстра —<br><em>у кожній лінії</em>.", worksLead:"Справжні клієнти, знято в нашому кріслі. Без ретуші й чужих фото з інтернету.", cmpA:"Профіль", cmpB:"Потилиця", cmpAria:"Порівняти ракурси: профіль і потилиця", cmpKicker:"Один клієнт · два ракурси", cmpTitle:"Стрижка, яку<br><em>видно з усіх боків</em>", cmpText:"Чистий перехід на потилиці так само важливий, як форма спереду. Потягніть лінію — і подивіться роботу цілком.", nm_kareem:"Карім", nm_samir:"Самір", nm_zheka:"Жека" },
    ar: { worksEyebrow:"أعمالنا", worksTitle:"توقيع الحلاق —<br><em>في كل خط</em>.", worksLead:"زبائن حقيقيون، صُوّروا على كرسينا. بلا تعديل ولا صور من الإنترنت.", cmpA:"الجانب", cmpB:"الخلف", cmpAria:"قارن الزاويتين: الجانب والخلف", cmpKicker:"زبون واحد · زاويتان", cmpTitle:"قصّة تبدو متقنة<br><em>من كل الجهات</em>", cmpText:"التدرّج النظيف في الخلف مهم بقدر الشكل من الأمام. اسحب الخط لترى القصّة كاملة.", nm_kareem:"كريم", nm_samir:"سمير", nm_zheka:"جيكا" }
  };
  /* v22: блок «Основатель». fdQuote — черновик, утвердить у Карима */
  var I18N_V7 = {
    ru: { fdEyebrow:"Основатель", fdLede:"Человек, чьё имя<br><em>на вывеске</em>.", fdQuote:"Хорошая стрижка — это когда мужчина выходит увереннее, чем вошёл.", fdCite:"Карим, основатель", fdAlt:"Карим, основатель Kareem Barbershop", fdAlt2:"Карим в своём барбершопе", fdKicker:"История", fdTitle:"Своё имя<br><em>не ставят на дверь случайно</em>.", fdText:"Годы в большой барберии научили Карима ремеслу. Своё место в Аликанте он открыл, чтобы работать так, как считает правильным: без спешки и с вниманием к каждому, кто садится в кресло. К нему приходят отцы с сыновьями — и возвращаются уже вместе. А у детей своя причина прийти: у Карима для каждого найдётся конфета.", fdCta:"Записаться к Кариму", fdRitual:"Ритуал Карима", fdS1:"Взгляд", fdS1t:"Сначала разговор: форма головы, рост волос, ваш ритм жизни.", fdS2:"Линия", fdS2t:"Переход, которого не видно, и контур, который видно сразу.", fdS3:"Финиш", fdS3t:"Опасная бритва, укладка и последний взгляд в зеркало — вместе." },
    en: { fdEyebrow:"Founder", fdLede:"The man whose name<br><em>is on the door</em>.", fdQuote:"A good haircut is when a man walks out more confident than he walked in.", fdCite:"Kareem, founder", fdAlt:"Kareem, founder of Kareem Barbershop", fdAlt2:"Kareem in his barbershop", fdKicker:"The story", fdTitle:"Nobody puts their name<br><em>on the door by chance</em>.", fdText:"Years in a big barbershop taught Kareem the craft. He opened his own place in Alicante to work the way he believes is right: unhurried, with full attention for everyone who takes the chair. Fathers bring their sons — and keep coming back together. Kids have their own reason to come: Kareem always has a sweet for every one of them.", fdCta:"Book with Kareem", fdRitual:"Kareem's ritual", fdS1:"The look", fdS1t:"First, a conversation: head shape, how your hair grows, the pace of your life.", fdS2:"The line", fdS2t:"A fade you can't see and a line-up you notice at once.", fdS3:"The finish", fdS3t:"Straight razor, styling and a last look in the mirror — together." },
    es: { fdEyebrow:"Fundador", fdLede:"El hombre cuyo nombre<br><em>está en la puerta</em>.", fdQuote:"Un buen corte es cuando un hombre sale con más seguridad de la que tenía al entrar.", fdCite:"Kareem, fundador", fdAlt:"Kareem, fundador de Kareem Barbershop", fdAlt2:"Kareem en su barbería", fdKicker:"La historia", fdTitle:"Nadie pone su nombre<br><em>en la puerta por casualidad</em>.", fdText:"Años en una gran barbería le enseñaron el oficio. Kareem abrió su propio local en Alicante para trabajar como cree que se debe: sin prisas y con atención a cada persona que se sienta en el sillón. Vienen padres con sus hijos, y vuelven juntos. Y los niños tienen su propio motivo: Kareem siempre guarda un caramelo para cada uno.", fdCta:"Reservar con Kareem", fdRitual:"El ritual de Kareem", fdS1:"La mirada", fdS1t:"Primero, una conversación: forma de la cabeza, cómo crece el pelo, tu ritmo de vida.", fdS2:"La línea", fdS2t:"Un degradado que no se nota y un perfilado que se ve al instante.", fdS3:"El acabado", fdS3t:"Navaja, peinado y una última mirada al espejo, juntos." },
    ua: { fdEyebrow:"Засновник", fdLede:"Людина, чиє ім'я<br><em>на вивісці</em>.", fdQuote:"Гарна стрижка — це коли чоловік виходить упевненішим, ніж зайшов.", fdCite:"Карім, засновник", fdAlt:"Карім, засновник Kareem Barbershop", fdAlt2:"Карім у своєму барбершопі", fdKicker:"Історія", fdTitle:"Своє ім'я<br><em>не ставлять на двері випадково</em>.", fdText:"Роки у великій барберії навчили Каріма ремесла. Своє місце в Аліканте він відкрив, щоб працювати так, як вважає правильним: без поспіху й з увагою до кожного, хто сідає в крісло. До нього приходять батьки з синами — і повертаються вже разом. А в дітей своя причина прийти: у Каріма для кожного знайдеться цукерка.", fdCta:"Записатися до Каріма", fdRitual:"Ритуал Каріма", fdS1:"Погляд", fdS1t:"Спершу розмова: форма голови, ріст волосся, ваш ритм життя.", fdS2:"Лінія", fdS2t:"Перехід, якого не видно, і контур, який видно одразу.", fdS3:"Фініш", fdS3t:"Небезпечна бритва, укладання й останній погляд у дзеркало — разом." },
    ar: { fdEyebrow:"المؤسس", fdLede:"الرجل الذي يحمل<br><em>الصالون اسمه</em>.", fdQuote:"القصّة الجيدة هي حين يخرج الرجل أكثر ثقة مما دخل.", fdCite:"كريم، المؤسس", fdAlt:"كريم، مؤسس Kareem Barbershop", fdAlt2:"كريم في صالونه", fdKicker:"الحكاية", fdTitle:"لا أحد يضع اسمه<br><em>على الباب صدفة</em>.", fdText:"سنوات في صالون حلاقة كبير علّمت كريم الحرفة. افتتح مكانه الخاص في أليكانتي ليعمل كما يراه صحيحًا: دون استعجال، وباهتمام بكل من يجلس على الكرسي. يأتيه الآباء مع أبنائهم — ويعودون معًا. وللأطفال سببهم الخاص: لدى كريم دائمًا حلوى لكل واحد منهم.", fdCta:"احجز مع كريم", fdRitual:"طقس كريم", fdS1:"النظرة", fdS1t:"أولًا حديث: شكل الرأس، اتجاه نمو الشعر، وإيقاع حياتك.", fdS2:"الخط", fdS2t:"تدرّج لا يُرى، وحدود تُلاحظ فورًا.", fdS3:"اللمسة الأخيرة", fdS3t:"موس الحلاقة، التصفيف، ونظرة أخيرة في المرآة — معًا." }
  };
  Object.keys(I18N_V7).forEach(function(l){ Object.keys(I18N_V7[l]).forEach(function(k){ I18N[l][k] = I18N_V7[l][k]; }); });
  Object.keys(I18N_V6).forEach(function(l){ Object.keys(I18N_V6[l]).forEach(function(k){ I18N[l][k] = I18N_V6[l][k]; }); });

  function applyLang(lang){
    var dict = I18N[lang] ? lang : 'ru';
    var d = I18N[dict];
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if(d[key] !== undefined) el.innerHTML = d[key];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function(el){
      var key = el.getAttribute('data-i18n-ph');
      if(d[key] !== undefined) el.setAttribute('placeholder', d[key]);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function(el){
      var key = el.getAttribute('data-i18n-aria');
      if(d[key] !== undefined) el.setAttribute('aria-label', d[key]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function(el){
      var key = el.getAttribute('data-i18n-alt');
      if(d[key] !== undefined) el.setAttribute('alt', d[key]);
    });
    document.querySelectorAll('[data-i18n-label]').forEach(function(el){
      var key = el.getAttribute('data-i18n-label');
      if(d[key] !== undefined){
        el.setAttribute('data-label', d[key]);
        el.setAttribute('aria-label', (d.scaleGoTo || '') + ' «' + d[key] + '»');
      }
    });
    var meta = LANG_META[dict] || LANG_META.ru;
    root.setAttribute('lang', dict);
    root.setAttribute('dir', meta.dir);
    root.classList.toggle('krb-rtl', meta.dir === 'rtl');
    if(root.__krbBindLinks) root.__krbBindLinks(dict);
    try{ localStorage.setItem('krb-lang', dict); }catch(e){}
    if(hasGsap && window.ScrollTrigger){
      setTimeout(function(){ ScrollTrigger.refresh(); }, 60);
    }
  }
  root.__krbApplyLang = applyLang;
  root.__krbI18n = I18N;

  /* =====================================================================
     0. LOCK SCROLL DURING PRELOAD
     ===================================================================== */
  document.documentElement.classList.add('krb-lock');

  /* =====================================================================
     1. PRELOADER
     ===================================================================== */
  (function preloader(){
    var loader = document.getElementById('krbLoader');
    var bar = document.getElementById('krbLoaderBar');
    var pct = document.getElementById('krbLoaderPct');
    if(!loader) return;

    var p = { v: 0 };
    var finish = function(){
      krbToTop();
      document.documentElement.classList.remove('krb-lock');
      if(hasGsap){
        gsap.to(loader, { autoAlpha:0, duration:.7, ease:'power2.out', onComplete:function(){ loader.style.display='none'; playHeroIntro(); } });
      } else {
        loader.style.display='none';
        playHeroIntro();
      }
    };

    if(hasGsap && !reduceMotion){
      gsap.to(p, {
        v: 100, duration: 2.7, ease: 'power2.inOut',
        onUpdate: function(){
          var val = Math.round(p.v);
          bar.style.width = val + '%';
          pct.textContent = val + '%';
        },
        onComplete: finish
      });
    } else {
      pct.textContent = '100%';
      if(bar) bar.style.width = '100%';
      setTimeout(finish, 300);
    }
  })();

  /* =====================================================================
     2. HERO INTRO (runs once preloader ends)
     ===================================================================== */
  function playHeroIntro(){
    if(!hasGsap || reduceMotion) return;
    var tl = gsap.timeline({ defaults:{ ease:'power4.out' } });
    tl.from('.krb-hero__eyebrow', { y:16, opacity:0, duration:.7 })
      .from('.krb-hero .krb-split', { yPercent:110, duration:1, stagger:.12 }, '-=.4')
      .from('.krb-hero__sub', { y:16, opacity:0, duration:.8 }, '-=.5')
      .from('.krb-hero__row', { y:16, opacity:0, duration:.8 }, '-=.6')
      .from('.krb-header', { y:-30, opacity:0, duration:.8 }, '-=1.2');
  }

  /* =====================================================================
     2b. HERO VIDEO — фоновый loop без звука. Если пользователь просит
     уменьшить анимацию — оставляем постер, видео не запускаем.
     ===================================================================== */
  (function heroVideo(){
    var v = document.getElementById('krbHeroVideo');
    if(!v) return;
    v.muted = true; v.defaultMuted = true; v.setAttribute('playsinline', '');
    if(reduceMotion){ v.removeAttribute('autoplay'); v.pause(); return; }
    var p = v.play();
    if(p && p.catch){ p.catch(function(){ /* автоплей заблокирован — остаётся постер */ }); }
  })();

  /* =====================================================================
     3. CUSTOM CURSOR + MAGNETIC ELEMENTS
     ===================================================================== */
  (function cursor(){
    if(isTouch) return;
    var dot = document.getElementById('krbCursorDot');
    var ring = document.getElementById('krbCursorRing');
    if(!dot || !ring) return;
    root.classList.add('krb-has-cursor');

    var mx=0,my=0, rx=0,ry=0;
    window.addEventListener('mousemove', function(e){
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate('+mx+'px,'+my+'px) translate(-50%,-50%)';
    });
    (function loop(){
      rx += (mx-rx)*0.16; ry += (my-ry)*0.16;
      ring.style.transform = 'translate('+rx+'px,'+ry+'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    var hoverSel = 'a, button, input, select, textarea, .krb-magnetic';
    document.addEventListener('mouseover', function(e){
      if(e.target.closest(hoverSel)) ring.classList.add('is-active');
    });
    document.addEventListener('mouseout', function(e){
      if(e.target.closest(hoverSel)) ring.classList.remove('is-active');
    });

    // magnetic pull
    document.querySelectorAll('.krb-magnetic').forEach(function(el){
      var strength = 22;
      el.addEventListener('mousemove', function(e){
        var r = el.getBoundingClientRect();
        var relX = e.clientX - (r.left + r.width/2);
        var relY = e.clientY - (r.top + r.height/2);
        if(hasGsap){
          gsap.to(el, { x: relX/r.width*strength, y: relY/r.height*strength, duration:.4, ease:'power2.out' });
        }
      });
      el.addEventListener('mouseleave', function(){
        if(hasGsap) gsap.to(el, { x:0, y:0, duration:.5, ease:'elastic.out(1,0.4)' });
      });
    });
  })();

  /* =====================================================================
     4. SCROLL PROGRESS (top bar + desktop vertical scale)
     ===================================================================== */
  (function progress(){
    var bar = document.getElementById('krbProgressBar');
    var scaleFill = document.getElementById('krbScaleFill');
    var scalePct = document.getElementById('krbScalePct');
    var scaleThumb = document.getElementById('krbScaleThumb');
    var maxCache = 0, queued = false;
    function measure(){ maxCache = docScrollMax(); }
    function update(){
      queued = false;
      if(!maxCache) measure();
      var pct = Math.min(100, Math.max(0, (docScrollTop()/maxCache)*100));
      if(bar) bar.style.width = pct + '%';
      if(scaleFill) scaleFill.style.height = pct + '%';
      if(scaleThumb) scaleThumb.style.top = pct + '%';
      if(scalePct) scalePct.textContent = String(Math.round(pct)).padStart(2,'0') + '%';
    }
    document.addEventListener('scroll', function(){ if(!queued){ queued = true; requestAnimationFrame(update); } }, { passive:true });
    window.addEventListener('resize', function(){ measure(); update(); });
    if(hasGsap && window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', function(){ measure(); update(); });
    update();
  })();

  /* =====================================================================
     4b. INTERACTIVE SCROLL SCALE — клик/драг по шкале переносит скролл,
     клик по риске-разделу скроллит к нужной секции, активная риска
     подсвечивается по текущему разделу.
     ===================================================================== */
  (function scaleInteractive(){
    var track = document.getElementById('krbScaleTrack');
    var ticksWrap = document.getElementById('krbScaleTicks');
    if(!track || !ticksWrap) return;

    var sectionMap = [
      { id:'#krb-hero',     key:'scaleHero' },
      { id:'#krb-about',    key:'navHome' },
      { id:'#krb-services', key:'navServices' },
      { id:'#krb-atmos',    key:'navAtmos' },
      { id:'#krb-team',     key:'navTeam' },
      { id:'#krb-booking',  key:'navBooking' }
    ];

    var ticks = sectionMap.map(function(s){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'krb-scale__tick';
      btn.setAttribute('data-target', s.id);
      btn.setAttribute('data-i18n-label', s.key);
      var initLabel = I18N.ru[s.key] || '';
      btn.setAttribute('data-label', initLabel);
      btn.setAttribute('aria-label', 'Перейти к разделу «' + initLabel + '»');
      ticksWrap.appendChild(btn);
      return { el: btn, id: s.id };
    });

    function layoutTicks(){
      var max = docScrollMax();
      ticks.forEach(function(t){
        var target = document.querySelector(t.id);
        if(!target) return;
        var top = target.getBoundingClientRect().top + window.scrollY;
        var pct = Math.min(100, Math.max(0, (top/max)*100));
        t.el.style.top = pct + '%';
      });
    }

    function seek(clientY, smooth){
      var r = track.getBoundingClientRect();
      var pct = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
      window.scrollTo({ top: pct*docScrollMax(), behavior: smooth ? 'smooth' : 'auto' });
    }

    var dragging = false;
    track.addEventListener('pointerdown', function(e){
      if(e.target.closest('.krb-scale__tick')) return;
      dragging = true;
      try{ track.setPointerCapture(e.pointerId); }catch(err){}
      seek(e.clientY, false);
    });
    track.addEventListener('pointermove', function(e){ if(dragging) seek(e.clientY, false); });
    ['pointerup','pointercancel'].forEach(function(ev){
      track.addEventListener(ev, function(){ dragging = false; });
    });

    ticks.forEach(function(t){
      t.el.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      t.el.addEventListener('click', function(e){
        e.stopPropagation();
        var target = document.querySelector(t.id);
        if(target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior:'smooth' });
      });
    });

    function updateActive(){
      var y = window.scrollY + window.innerHeight*0.4;
      var currentId = ticks[0].id;
      ticks.forEach(function(t){
        var target = document.querySelector(t.id);
        if(target && (target.getBoundingClientRect().top + window.scrollY) <= y){ currentId = t.id; }
      });
      ticks.forEach(function(t){ t.el.classList.toggle('is-active', t.id === currentId); });
    }

    var resizeTimer;
    window.addEventListener('resize', function(){
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layoutTicks, 150);
    });
    window.addEventListener('load', layoutTicks);
    var activeQueued = false;
    document.addEventListener('scroll', function(){
      if(activeQueued || !track.offsetParent) return; // шкала скрыта (телефон) — ничего не считаем
      activeQueued = true;
      requestAnimationFrame(function(){ activeQueued = false; updateActive(); });
    }, { passive:true });
    if(hasGsap){ ScrollTrigger.addEventListener('refresh', layoutTicks); }
    setTimeout(layoutTicks, 500);
    layoutTicks();
    updateActive();
  })();

  /* =====================================================================
     5. HEADER — всегда фиксирован и полупрозрачен (стекло/блюр), контент
     плавно наплывает под него при скролле. Лёгкое усиление затемнения/
     блюра после начала скролла — чисто визуальный акцент, хедер никогда
     не скрывается.
     ===================================================================== */
  (function header(){
    var header = document.getElementById('krbHeader');
    if(!header) return;
    var ticking=false;
    function onScroll(){
      header.classList.toggle('krb-header--solid', window.scrollY > 80);
      ticking=false;
    }
    document.addEventListener('scroll', function(){
      if(!ticking){ requestAnimationFrame(onScroll); ticking=true; }
    }, { passive:true });
    onScroll();
  })();

  /* =====================================================================
     5a. HEADER HEIGHT SYNC — реальная высота хедера (с учётом увеличенного
     логотипа) прокидывается в CSS-переменную --krb-header-h, от которой
     зависит отступ фото первого экрана и позиция бейджа (см. стили .krb-hero).
     ===================================================================== */
  (function headerHeightSync(){
    var header = document.getElementById('krbHeader');
    if(!header) return;
    /* пересчёт ScrollTrigger — только если высота шапки реально изменилась.
       Раньше refresh шёл на каждый resize, а на телефоне resize летит при каждом
       показе/скрытии адресной строки во время скролла → закреплённые экраны дёргались. */
    var lastH = -1;
    function sync(){
      var h = header.offsetHeight;
      if(h <= 0 || h === lastH) return;
      lastH = h;
      root.style.setProperty('--krb-header-h', h + 'px');
      if(hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    }
    sync();
    window.addEventListener('load', sync);
    if('ResizeObserver' in window){
      new ResizeObserver(sync).observe(header);
    } else {
      setTimeout(sync, 400);
      setTimeout(sync, 1200);
    }
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(sync).catch(function(){});
    }
    var logoImg = header.querySelector('.krb-logo img');
    if(logoImg && !logoImg.complete){ logoImg.addEventListener('load', sync); }
  })();

  /* =====================================================================
     5b. REVEAL FOOTER — футер зафиксирован (position:fixed) на заднем
     плане; .krb-page — непрозрачный слой поверх него. В конце .krb-page
     стоит невидимый спейсер высотой ровно с футер — именно он даёт
     странице докрутиться настолько, чтобы футер "выехал" из-под контента.
     Высота футера измеряется реально (ResizeObserver + шрифты/картинки),
     чтобы эффект не ломался при переносе строк / смене языка.
     ===================================================================== */
  (function revealFooter(){
    var footer = document.getElementById('krbFooter');
    var spacer = document.getElementById('krbFooterSpacer');
    if(!footer || !spacer) return;

    var lastH = -1;
    function sync(){
      var h = footer.offsetHeight;
      if(h === lastH) return; // то же: без лишних refresh при скрытии адресной строки
      lastH = h;
      spacer.style.height = h + 'px';
      if(hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    }

    sync();
    window.addEventListener('load', sync);
    if('ResizeObserver' in window){
      new ResizeObserver(sync).observe(footer);
    } else {
      setTimeout(sync, 400);
      setTimeout(sync, 1200);
    }
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(sync).catch(function(){});
    }
  })();

  /* =====================================================================
     6. MENU OVERLAY
     ===================================================================== */
  (function menu(){
    var menu = document.getElementById('krbMenu');
    var openBtn = document.getElementById('krbBurgerBtn');
    var closeBtn = document.getElementById('krbMenuClose');
    if(!menu || !openBtn) return;

    function open(){ menu.classList.add('is-open'); document.documentElement.classList.add('krb-lock'); }
    function close(){ menu.classList.remove('is-open'); document.documentElement.classList.remove('krb-lock'); }

    openBtn.addEventListener('click', function(){
      menu.classList.contains('is-open') ? close() : open();
    });
    if(closeBtn) closeBtn.addEventListener('click', close);
    menu.querySelectorAll('.krb-menu-link').forEach(function(a){
      a.addEventListener('click', close);
    });
  })();

  /* =====================================================================
     7. DAY / NIGHT TOGGLE
     ===================================================================== */
  (function theme(){
    var btn = document.getElementById('krbThemeToggle');
    if(!btn) return;
    var saved = null;
    try{ saved = localStorage.getItem('krb-theme'); }catch(e){}
    if(saved === 'day' || saved === 'night'){ root.setAttribute('data-theme', saved); }

    btn.addEventListener('click', function(){
      var current = root.getAttribute('data-theme') === 'day' ? 'night' : 'day';
      root.setAttribute('data-theme', current);
      try{ localStorage.setItem('krb-theme', current); }catch(e){}

      if(hasGsap && !reduceMotion){
        /* clearProps:'filter' обязателен — иначе GSAP оставляет инлайновый
           filter:brightness(1) на .krb-root навсегда, а любой filter,
           отличный от none, на предке превращает position:fixed у шапки,
           мобильного меню и прогресс-бара в псевдо-absolute относительно
           этого предка (спека CSS), из-за чего они "отклеиваются" от
           вьюпорта при скролле сразу после первого переключения темы. */
        gsap.fromTo(root, { filter:'brightness(1.35)' }, { filter:'brightness(1)', duration:.9, ease:'power2.out', clearProps:'filter' });
      }
    });
  })();

  /* =====================================================================
     8. SCROLL REVEALS (.krb-reveal / .krb-fade)
     ===================================================================== */
  (function reveals(){
    var revealEls = document.querySelectorAll('.krb-reveal, .krb-fade');
    if(!revealEls.length) return;

    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold:.18, rootMargin:'0px 0px -8% 0px' });
      revealEls.forEach(function(el){ io.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add('is-in'); });
    }
  })();

  /* =====================================================================
     9. PARALLAX IMAGES (GSAP ScrollTrigger)
     Изображение hero сюда не входит — им управляет отдельный пин-таймлайн
     (см. "9a. HERO PIN" ниже), чтобы два трина не конкурировали за один
     и тот же transform.
     ===================================================================== */
  if(hasGsap && !reduceMotion){
    // parallax остальных изображений (портрет и т.д.)
    gsap.utils.toArray('[data-parallax]').forEach(function(img){
      gsap.to(img, {
        yPercent: 12, ease:'none',
        scrollTrigger: { trigger: img.closest('section'), start:'top bottom', end:'bottom top', scrub:true }
      });
    });

    // gallery items subtle scale on scroll (только десктоп — на мобильном галерея едет в пине)
    if(!window.matchMedia('(max-width: 900px)').matches) gsap.utils.toArray('.krb-gallery__item img').forEach(function(img){
      gsap.fromTo(img, { scale:1.22 }, {
        scale:1.05, ease:'none',
        scrollTrigger: { trigger: img.closest('.krb-gallery__item'), start:'top bottom', end:'bottom top', scrub:true }
      });
    });
  }


  /* =====================================================================
     9d. «ВЫПЛЫВАНИЕ» с разных сторон — командное фото и список мастеров
     ===================================================================== */
  if(hasGsap){
    var wide = window.matchMedia('(min-width: 861px)').matches;
    var dx = wide ? 220 : 90;
    var fr = document.querySelector('[data-fly="left"]');
    if(fr){
      // проявляется «издалека»: маленькое, размытое, в глубине — и приближается к зрителю
      // кинематографичное «выплывание» при скролле: из глубины, маленькое и размытое → крупное и чёткое
      gsap.set(fr.parentNode, { perspective:1400 });
      gsap.fromTo(fr, { scale:.55, opacity:0, filter:'blur(20px) brightness(.45)', y:50, transformOrigin:'50% 55%' },
        { scale:1, opacity:1, filter:'blur(0px) brightness(1)', y:0, ease:'power2.out',
          scrollTrigger:{ trigger:fr, start:'top 100%', end:'top 40%', scrub:1 } });
      var im = fr.querySelector('img');
      if(im) gsap.fromTo(im, { scale:1.3 }, { scale:1.02, ease:'none',
          scrollTrigger:{ trigger:fr, start:'top bottom', end:'bottom top', scrub:true } });
    }
    document.querySelectorAll('.krb-teamphoto__names li').forEach(function(li, i){
      gsap.fromTo(li, { x:(i%2 ? -1 : 1)*dx*1.4, opacity:0 },
        { x:0, opacity:1, ease:'power3.out',
          scrollTrigger:{ trigger:li, start:'top 95%', end:'top 62%', scrub:.8 } });
    });
    var tb = document.querySelector('.krb-teamphoto__text .krb-btn');
    if(tb) gsap.fromTo(tb, { y:60, opacity:0 }, { y:0, opacity:1, ease:'power3.out',
          scrollTrigger:{ trigger:tb, start:'top 98%', end:'top 70%', scrub:.8 } });
    var th = document.querySelector('.krb-teamphoto__text h2');
    if(th) gsap.fromTo(th, { x:dx, opacity:0 }, { x:0, opacity:1, ease:'power3.out',
          scrollTrigger:{ trigger:th, start:'top 95%', end:'top 60%', scrub:.8 } });
    // футер: фото порта слегка «дышит» при раскрытии
    // финал: стойка «раскрывается» из скруглённого окна на весь блок, фото приближается
    var fbg = document.querySelector('.krb-finale__bg'), fb = fbg && fbg.querySelector('.krb-finale__desk');
    if(fbg && !reduceMotion){
      gsap.fromTo(fbg, { clipPath:'inset(9% 12% 9% 12% round 48px)' }, { clipPath:'inset(0% 0% 0% 0% round 0px)', ease:'none',
          scrollTrigger:{ trigger:'#krbFinale', start:'top 85%', end:'top top', scrub:true } });
      gsap.fromTo(fb, { scale:1.22 }, { scale:1, ease:'none',
          scrollTrigger:{ trigger:'#krbFinale', start:'top bottom', end:'top top', scrub:true } });
    }
  }

  /* =====================================================================
     9a. HERO PIN — первый экран жёстко фиксируется (pin:true): фон и
     контент доигрывают переход на месте (лёгкий зум фона, уход текста
     и скролл-подсказки), и только затем страница отпускается дальше.
     На мобильных/без GSAP — обычное поведение без пина.
     ===================================================================== */
  (function heroPin(){
    if(window.ScrollTrigger) ScrollTrigger.config({ ignoreMobileResize: true });
    var hero = document.getElementById('krb-hero');
    if(!hero || !hasGsap || reduceMotion) return;

    /* Сцена первого экрана (десктоп), всё на скролле, экран закреплён:
       1) заголовок «Пространство Kareem» уходит вверх, видео темнеет;
       2) «Тихий ритуал для мужчины…» — буквы падают сверху по одной;
       3) фраза держится и растворяется — страница отпускается дальше, к сцене Карима.
       (v25: промежуточный кадр «Карим стрижёт Самира» убран — разгрузили начало.) */
    var title = hero.querySelector('.krb-hero__storyTitle');
    var chars = [];
    function splitTitle(){
      if(!title) return;
      var perWord = root.getAttribute('lang') === 'ar'; // арабская вязь — только по словам
      (function walk(node){
        Array.prototype.slice.call(node.childNodes).forEach(function(n){
          if(n.nodeType === 1){ if(n.tagName !== 'BR') walk(n); return; }
          if(n.nodeType !== 3 || !n.nodeValue.trim()) return;
          var frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function(w){
            if(!w) return;
            if(/^\s+$/.test(w)){ frag.appendChild(document.createTextNode(' ')); return; }
            var ws = document.createElement('span'); ws.className = 'krb-w';
            (perWord ? [w] : Array.from(w)).forEach(function(c){
              var cs = document.createElement('span'); cs.className = 'krb-ch'; cs.textContent = c; ws.appendChild(cs);
            });
            frag.appendChild(ws);
          });
          node.replaceChild(frag, n);
        });
      })(title);
      chars = Array.prototype.slice.call(title.querySelectorAll('.krb-ch'));
    }
    function paintChars(p){
      // сначала просто идёт видео; буквы выплывают на отрезке прогресса .22 → .62
      var local = Math.max(0, Math.min(1, (p - 0.22) / 0.40)), n = chars.length, w = 0.22;
      for(var i = 0; i < n; i++){
        var k = Math.max(0, Math.min(1, (local - (i / Math.max(1, n - 1)) * (1 - w)) / w));
        k = 1 - Math.pow(1 - k, 3);
        var st = chars[i].style;
        st.opacity = k.toFixed(3);
        st.transform = 'translate3d(0,' + ((1 - k) * -0.9).toFixed(3) + 'em,0) rotate(' + ((1 - k) * -8).toFixed(2) + 'deg)';
        st.filter = k < 1 ? 'blur(' + ((1 - k) * 10).toFixed(1) + 'px)' : '';
      }
    }

    ScrollTrigger.matchMedia({
      'all': function(){
        var mobile = window.matchMedia('(max-width: 768px)').matches;
        var img = hero.querySelector('.krb-hero__video');
        var scrim = hero.querySelector('.krb-hero__scrim');
        var body = hero.querySelector('.krb-hero__body');
        var badge = hero.querySelector('.krb-badge');
        var story = hero.querySelector('.krb-hero__story');
        var useStory = !!(title && story);

        if(useStory){ root.classList.add('krb-story-on'); splitTitle(); paintChars(0); }

        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: useStory ? (mobile ? '+=260%' : '+=330%') : '+=85%',
            scrub: 0.8,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: useStory ? function(self){ paintChars(self.progress); } : null
          }
        });
        if(useStory){
          // 0–.14 текст первого экрана уходит · .14–.22 просто видео · .22–.62 буквы
          // .62–.8 фраза держится · .8–.94 растворяется · дальше короткая пауза и отпускание
          tl.to(body, { yPercent: -18, opacity: 0, duration: .14 }, 0)
            .to(scrim, { opacity: 1, duration: .24 }, .06)
            .to(img, { scale: 1.12, yPercent: -4, duration: 1 }, 0)
            .to(title, { opacity: 0, y: -50, filter: 'blur(12px)', duration: .14, ease: 'power1.in' }, .8);
          if(badge) tl.to(badge, { opacity: 0, scale: .85, duration: .16 }, 0);
        } else {
          tl.to(img, { scale: 1.16, yPercent: -8 }, 0)
            .to(scrim, { opacity: 1 }, 0)
            .to(body, { yPercent: -14, opacity: 0 }, 0);
          if(badge) tl.to(badge, { opacity: 0, scale: .85 }, 0);
        }

        // смена языка: пересобрать буквы и сразу выставить текущее состояние
        var mo = null;
        if(useStory){
          mo = new MutationObserver(function(){ setTimeout(function(){ splitTitle(); paintChars(tl.scrollTrigger ? tl.scrollTrigger.progress : 0); }, 0); });
          mo.observe(root, { attributes:true, attributeFilter:['lang'] });
        }

        return function(){
          if(mo) mo.disconnect();
          root.classList.remove('krb-story-on');
          if(tl.scrollTrigger) tl.scrollTrigger.kill();
          tl.kill();
          gsap.set([img, scrim, body, badge, title].filter(Boolean), { clearProps: 'all' });
        };
      }
    });
  })();

  /* =====================================================================
     9b. HORIZONTAL SCROLL SECTIONS — Атмосфера и Команда.
     Чередование ритма страницы: вертикаль (Hero…Ритуалы) → ГОРИЗОНТАЛЬ
     (Атмосфера) → вертикаль (Галерея) → ГОРИЗОНТАЛЬ (Команда) → вертикаль
     (Бронь/Футер). На десктопе с GSAP секция пинится и трек едет по X от
     обычного колеса мыши; на мобильном/без GSAP — нативный горизонтальный
     скролл со scroll-snap и драгом (см. initDragScroll ниже).
     ===================================================================== */
  (function hscrollSections(){
    var sections = document.querySelectorAll('.krb-hscroll');
    if(!sections.length || !hasGsap) return;

    ScrollTrigger.matchMedia({
      '(min-width: 901px)': function(){
        var entries = [];
        sections.forEach(function(section){
          var pin = section.querySelector('.krb-hscroll__pin');
          var track = section.querySelector('.krb-hscroll__track');
          if(!pin || !track) return;
          pin.classList.add('is-pinned-mode');
          pin.scrollLeft = 0;

          var tween = gsap.to(track, {
            x: function(){ return -(track.scrollWidth - pin.clientWidth); },
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: function(){ return '+=' + Math.max(0, track.scrollWidth - pin.clientWidth); },
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });
          // параллакс внутри трека: крупные номера и подписи едут быстрее карточек
          track.querySelectorAll('[data-hpar]').forEach(function(el){
            var panel = el.closest('.krb-hscroll__panel');
            gsap.fromTo(el, { x: 140 }, { x: -140, ease:'none',
              scrollTrigger: { trigger: panel, containerAnimation: tween, start:'left right', end:'right left', scrub:true } });
          });
          // фоны карточек «Атмосферы» (полки с косметикой) едут медленнее — глубина
          track.querySelectorAll('.krb-pbg img').forEach(function(im){
            gsap.fromTo(im, { xPercent: -7 }, { xPercent: 7, ease:'none',
              scrollTrigger: { trigger: im.closest('.krb-hscroll__panel'), containerAnimation: tween, start:'left right', end:'right left', scrub:true } });
          });
          entries.push({ tween: tween, track: track, pin: pin });
        });

        return function(){
          entries.forEach(function(e){
            if(e.tween.scrollTrigger) e.tween.scrollTrigger.kill();
            e.tween.kill();
            gsap.set(e.track, { clearProps:'transform' });
            e.pin.classList.remove('is-pinned-mode');
          });
        };
      }
    });

    ScrollTrigger.refresh();
  })();

  /* =====================================================================
     9b-m. MOBILE: горизонтальные блоки едут от ВЕРТИКАЛЬНОГО скролла.
     Секция пинится, а её горизонтальный скроллер прокручивается
     (scrollLeft) по мере того, как человек листает вниз. Ритм:
     вертикаль → горизонталь → вертикаль → горизонталь…
     Атмосфера · Галерея · Команда.
     ===================================================================== */
  (function mobileVDrive(){
    if(!hasGsap) return;
    var pairs = [
      ['#krb-atmos',  '#krbAtmosPin'],
      ['.krb-gallery','#krbGalleryGrid'],
      ['#krb-team',   '#krbCrewGrid']
    ];
    ScrollTrigger.matchMedia({
      '(max-width: 900px)': function(){
        var made = [];
        pairs.forEach(function(pr){
          var section = document.querySelector(pr[0]);
          var sc = document.querySelector(pr[1]);
          if(!section || !sc) return;
          sc.classList.add('is-pinned-mode', 'is-vdrive');
          sc.scrollLeft = 0;
          var max = function(){ return Math.max(0, sc.scrollWidth - sc.clientWidth); };
          // галерея: сначала кадр «Команда в сборе» панорамирует внутри карточки
          // (Самир → Карим → Жека), потом лента уходит вбок
          var panImg = (pr[1] === '#krbGalleryGrid') ? sc.querySelector('.krb-gallery__item:first-child img') : null;
          var panPx = function(){ return panImg ? Math.round(window.innerHeight * 0.9) : 0; };
          var tw = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: function(){ return section.offsetHeight < window.innerHeight ? 'center center' : 'bottom bottom'; },
              end: function(){ return '+=' + Math.round(max() * 1.15 + panPx()); },
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });
          if(panImg){
            tw.fromTo(panImg, { objectPosition: '0% 50%' }, { objectPosition: '100% 50%', duration: panPx() / Math.max(1, max() * 1.15) });
          }
          tw.to(sc, { scrollLeft: max, duration: 1 });
          made.push({ tw: tw, sc: sc, img: panImg });
        });
        return function(){
          made.forEach(function(m){
            if(m.tw.scrollTrigger) m.tw.scrollTrigger.kill();
            m.tw.kill();
            m.sc.classList.remove('is-pinned-mode', 'is-vdrive');
            if(m.img) gsap.set(m.img, { clearProps:'objectPosition' });
          });
        };
      }
    });
    ScrollTrigger.refresh();
  })();

  /* =====================================================================
     9c. АКТИВНЫЕ ПАНЕЛИ ВНУТРИ ГОРИЗОНТАЛЬНЫХ СЕКЦИЙ
     Работает одинаково и при нативном скролле, и при GSAP-пине, потому
     что IntersectionObserver считает реальную (в т.ч. transform'ленную)
     видимую область панели.
     ===================================================================== */
  function initHscrollActive(containerSel, itemSel, activeClass){
    var container = document.querySelector(containerSel);
    if(!container) return;
    var items = container.querySelectorAll(itemSel);
    if(!items.length) return;
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          entry.target.classList.toggle(activeClass, entry.intersectionRatio > 0.6);
        });
      }, { root: container, threshold: [0,.25,.5,.6,.75,1] });
      items.forEach(function(it){ io.observe(it); });
    } else {
      items.forEach(function(it){ it.classList.add(activeClass); });
    }
  }
  initHscrollActive('#krbAtmosPin', '[data-pillar]', 'is-active');
  initHscrollActive('#krbTeamPin', '[data-team-card]', 'is-active');

  /* =====================================================================
     10. DRAG-TO-SCROLL для горизонтальных блоков (галерея, атмосфера,
     команда) — мышью на десктопе, пальцем на мобильном. Отключается
     автоматически, когда секция переведена в GSAP-пин режим.
     ===================================================================== */
  function initDragScroll(el){
    if(!el) return;
    var isDown=false, startX=0, scrollStart=0;
    el.addEventListener('pointerdown', function(e){
      if(el.classList.contains('is-pinned-mode')) return;
      isDown = true; startX = e.clientX; scrollStart = el.scrollLeft;
    });
    window.addEventListener('pointerup', function(){ isDown=false; });
    window.addEventListener('pointermove', function(e){
      if(!isDown) return;
      el.scrollLeft = scrollStart - (e.clientX - startX);
    });
  }
  initDragScroll(document.getElementById('krbGalleryGrid'));
  initDragScroll(document.getElementById('krbAtmosPin'));
  initDragScroll(document.getElementById('krbTeamPin'));

  /* =====================================================================
     10b. ССЫЛКИ ЗАПИСИ (Setmore) И КОНТАКТОВ
     Все URL берутся из js/config.js (window.KRB_LINKS). Здесь только привязка:
       [data-book="main"|"<serviceId>"] → Setmore (общая или на услугу)
       [data-link="phone|map|instagram|tiktok"] → контакты/соцсети
     Должно выполняться ДО привязки плавного скролла к якорям (секция 11).
     ===================================================================== */
  function bookingLinks(lang){
    var L = window.KRB_LINKS || {};
    var sm = L.setmore || {};
    var warned = {};
    function warn(key){
      if(warned[key]) return; warned[key] = true;
      if(window.console) console.warn('[KRB] Не заполнена ссылка Setmore: ' + key + ' (см. js/config.js)');
    }
    var main = sm.main;
    if(main && typeof main === 'object'){
      var key = (sm.byLang && sm.byLang[lang]) || 'ru';
      main = main[key] || main.ru || '';
    }
    document.querySelectorAll('[data-book]').forEach(function(el){
      var id = el.getAttribute('data-book');
      var url;
      if(id === 'main') url = main;
      else if(id.indexOf('staff:') === 0){
        var sid = sm.staff && sm.staff[id.slice(6)];
        url = (sid && main) ? main.replace(/\/+$/, '') + '/team/' + sid : main;
      }
      else url = (sm.services && sm.services[id]) || main;
      if(url){
        el.setAttribute('href', url);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        warn(id === 'main' ? 'setmore.main' : 'setmore.services.' + id + ' / setmore.main');
        el.removeAttribute('target');
        if(el.closest('#krb-booking') && L.phone){ el.setAttribute('href', 'tel:' + L.phone); }
        else { el.setAttribute('href', '#krb-booking'); }
      }
    });
    document.querySelectorAll('[data-link]').forEach(function(el){
      var k = el.getAttribute('data-link');
      var url = null;
      if(k === 'phone' && L.phone) url = 'tel:' + L.phone;
      else if(k === 'map') url = L.map;
      else if(L.social) url = L.social[k];
      if(url){
        el.hidden = false;
        el.setAttribute('href', url);
        if(/^https?:/.test(url)){ el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
      } else if(el.hasAttribute('data-keep')){
        /* соцсеть ещё без ссылки: кнопка видна, но никуда не ведёт */
        el.hidden = false;
        el.setAttribute('href', '#');
        el.setAttribute('aria-disabled', 'true');
        el.classList.add('is-pending');
      } else {
        el.hidden = true;
      }
    });
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.is-pending');
    if(a && a.getAttribute('href') === '#') e.preventDefault();
  });
  root.__krbBindLinks = bookingLinks;
  bookingLinks('ru');

  /* =====================================================================
     11. SMOOTH ANCHOR SCROLL
     ===================================================================== */
  document.querySelectorAll('.krb-root a[href^="#krb"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      var target = document.querySelector(id);
      if(target){
        e.preventDefault();
        var y = target.getBoundingClientRect().top + window.scrollY - 0;
        window.scrollTo({ top:y, behavior:'smooth' });
      }
    });
  });

  /* =====================================================================
     13. ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКА (RU / ES / AR / UA)
     Компактная выпадающая панель рядом с день/ночь. Переключение —
     мгновенное, без перезагрузки, через applyLang() (см. блок 0a).
     Сохраняется в localStorage, чтобы язык не сбрасывался между визитами.
     ===================================================================== */
  (function langSwitcher(){
    var wrap = document.getElementById('krbLang');
    var btn = document.getElementById('krbLangBtn');
    var menu = document.getElementById('krbLangMenu');
    var current = document.getElementById('krbLangCurrent');
    if(!wrap || !btn || !menu || !current) return;

    var opts = Array.prototype.slice.call(menu.querySelectorAll('.krb-lang__opt'));

    function closeMenu(){
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
    function openMenu(){
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      wrap.classList.contains('is-open') ? closeMenu() : openMenu();
    });
    document.addEventListener('click', function(e){
      if(!wrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') closeMenu();
    });

    function setLang(lang){
      if(!I18N[lang]) lang = 'ru';
      applyLang(lang);
      current.textContent = lang.toUpperCase();
      opts.forEach(function(o){
        var active = o.getAttribute('data-lang') === lang;
        o.classList.toggle('is-active', active);
        o.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    /* У каждого языка своя страница (SEO): / — испанский (основной), /ru, /en, /ua, /ar.
       Переключение остаётся мгновенным, адрес в строке меняется на страницу языка. */
    var LANG_PATH = { es:'/', ru:'/ru', en:'/en', ua:'/ua', ar:'/ar' };
    opts.forEach(function(o){
      o.addEventListener('click', function(){
        var l = o.getAttribute('data-lang');
        setLang(l);
        if(LANG_PATH[l] && /^https?:/.test(location.protocol + '//') && history.replaceState){
          try{ history.replaceState(null, '', LANG_PATH[l] + location.search); }catch(e){}
        }
        document.documentElement.setAttribute('lang', l === 'ua' ? 'uk' : l);
        closeMenu();
      });
    });

    var pageLang = root.getAttribute('data-page-lang');
    var saved = null;
    try{ saved = localStorage.getItem('krb-lang'); }catch(e){}
    setLang((pageLang && I18N[pageLang]) ? pageLang : ((saved && I18N[saved]) ? saved : 'es'));
  })();

  /* =====================================================================
     14. МУЗЫКА — включается только по клику посетителя.
     Старт мгновенный: звук сразу идёт потоком через <audio> (не ждём загрузки
     всего файла). Параллельно файл целиком декодируется в Web Audio и, как
     только готов, воспроизведение незаметно переходит на AudioBufferSourceNode
     с loop — цикл без щели. Файл media/music.m4a склеен по такту (80 BPM).
     Громкость 50 %, старт с 45-й секунды, появление за 2,5 с, выключение — мягкое затухание.
     Переключение языка страницу не перезагружает — звук не прерывается.
     ===================================================================== */
  (function musicToggle(){
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.krb-music-toggle'));
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!buttons.length) return;
    if(!AC){ buttons.forEach(function(b){ b.hidden = true; }); return; }

    var SRC = 'media/music.m4a?v=3', VOL = 0.5, FADE_IN = 2.5, FADE_OUT = 0.8;
    var START = 45; // первый запуск — с 45-й секунды трека (сильная доля, где вступают барабаны)
    var ctx, master, analyser, freq, el, elGain, buffer, source = null, srcGain, loading = null;
    var on = false, pausedByHide = false, raf = 0, offTimer = 0, mode = 'none';
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bars = buttons.map(function(b){ return Array.prototype.slice.call(b.querySelectorAll('.krb-sound__eq i')); });

    function setState(state){
      buttons.forEach(function(btn){
        btn.classList.toggle('is-playing', state === 'on');
        btn.classList.toggle('is-loading', state === 'loading');
        btn.setAttribute('aria-pressed', state === 'off' ? 'false' : 'true');
        if(state !== 'off') btn.classList.remove('is-hint');
      });
    }
    function init(){
      if(ctx) return;
      try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){}
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      analyser = ctx.createAnalyser(); analyser.fftSize = 64; analyser.smoothingTimeConstant = 0.82;
      freq = new Uint8Array(analyser.frequencyBinCount);
      analyser.connect(master); master.connect(ctx.destination);
      // потоковый плеер — звучит через доли секунды после клика
      el = new Audio(); el.src = SRC; el.loop = true; el.preload = 'auto';
      // старт с 45-й секунды: позиция ставится сразу и повторно, когда известна длительность
      try{ el.currentTime = START; }catch(e){}
      el.addEventListener('loadedmetadata', function(){ if(el.currentTime < 1) el.currentTime = START; }, { once:true });
      el.setAttribute('playsinline', '');
      elGain = ctx.createGain(); elGain.gain.value = 1;
      ctx.createMediaElementSource(el).connect(elGain); elGain.connect(analyser);
      mode = 'stream';
    }
    function fadeParam(param, to, dur, at){
      var t = at || ctx.currentTime;
      try{ if(param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t); else { param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); } }catch(e){}
      var from = param.value, n = 32, curve = new Float32Array(n);
      for(var k = 0; k < n; k++){ var x = k / (n - 1); curve[k] = from + (to - from) * (to > from ? x * x : 1 - (1 - x) * (1 - x)); }
      try{ param.setValueCurveAtTime(curve, t + 0.005, dur); }
      catch(e){ param.cancelScheduledValues(0); param.setValueAtTime(from, t); param.linearRampToValueAtTime(to, t + dur); }
    }
    /* фоновая загрузка всего файла для бесшовного цикла */
    function loadBuffer(){
      if(buffer || loading) return;
      loading = fetch(SRC).then(function(r){ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(function(data){ return new Promise(function(res, rej){ ctx.decodeAudioData(data, res, rej); }); })
        .then(function(b){ buffer = b; handoff(); })
        .catch(function(){ loading = null; }); // не вышло — остаётся потоковый <audio loop>, музыка всё равно играет
    }
    /* незаметный переход с потока на буфер: стартуем буфер в той же точке и за 60 мс меняем местами */
    function handoff(){
      if(!buffer || source || !on || pausedByHide || el.paused || ctx.state !== 'running') return;
      var lead = 0.12, at = ctx.currentTime + lead;
      var ch = buffer.getChannelData(0), i = 0, lim = Math.min(ch.length, 8192);
      while(i < lim && Math.abs(ch[i]) < 1e-4) i++;
      var loopStart = i < lim ? i / buffer.sampleRate : 0;
      var dur = buffer.duration - loopStart;
      var pos = ((el.currentTime + lead) % dur) + loopStart;
      source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
      source.loopStart = loopStart; source.loopEnd = buffer.duration;
      srcGain = ctx.createGain(); srcGain.gain.value = 0;
      source.connect(srcGain); srcGain.connect(analyser);
      source.start(at, pos);
      fadeParam(srcGain.gain, 1, 0.06, at);
      fadeParam(elGain.gain, 0, 0.06, at);
      mode = 'buffer';
      setTimeout(function(){ el.pause(); el.removeAttribute('src'); el.load(); }, (lead + 0.3) * 1000);
    }
    function play(){
      on = true; clearTimeout(offTimer);
      init();
      if(ctx.state === 'suspended') ctx.resume();
      if(mode === 'stream'){
        setState('loading');
        var p = el.play();
        var started = function(){
          if(!on) return;
          setState('on'); fadeParam(master.gain, VOL, FADE_IN); meter();
          setTimeout(loadBuffer, 3000); // полную копию грузим чуть позже, чтобы не тормозить старт потока
        };
        if(p && p.then) p.then(started).catch(function(){ on = false; setState('off'); });
        else started();
      } else {
        setState('on'); fadeParam(master.gain, VOL, FADE_IN); meter();
      }
    }
    function stop(soft){
      if(!soft) on = false;
      if(!ctx){ setState('off'); return; }
      fadeParam(master.gain, 0, FADE_OUT);
      if(!soft) setState('off');
      clearTimeout(offTimer);
      offTimer = setTimeout(function(){
        if(on && !pausedByHide) return;
        if(mode === 'stream') el.pause();
        if(ctx.state === 'running') ctx.suspend();
      }, FADE_OUT * 1000 + 80);
    }

    /* полоски-волны: по спектру, пока звучит; без звука — плоская линия */
    function meter(){
      cancelAnimationFrame(raf);
      if(reduce) return;
      var bands = [[1,2],[2,4],[4,7],[7,11],[11,16]], weight = [0.78, 0.9, 1.1, 1.35, 1.7];
      (function frame(){
        if(!on || pausedByHide){ bars.forEach(function(set){ set.forEach(function(i){ i.style.transform = ''; }); }); return; }
        analyser.getByteFrequencyData(freq);
        bands.forEach(function(r, n){
          var s = 0; for(var k = r[0]; k < r[1]; k++) s += freq[k];
          var v = s / ((r[1] - r[0]) * 255);
          var h = 0.18 + Math.min(1, Math.pow(v * weight[n], 2)) * 0.82;
          bars.forEach(function(set){ if(set[n]) set[n].style.transform = 'scaleY(' + h.toFixed(3) + ')'; });
        });
        raf = requestAnimationFrame(frame);
      })();
    }

    buttons.forEach(function(btn){
      btn.addEventListener('click', function(){ if(on) stop(false); else play(); });
    });
    /* подсказка: после интро кнопка на 4,5 с раскрывается с подписью «Музыка» */
    (function hint(){
      var tries = 0;
      (function wait(){
        var h = document.documentElement;
        // ждём конца интро и закрытия окна cookies — подсказка должна быть видна
        if((h.classList.contains('krb-lock') || h.classList.contains('krb-ck-open')) && tries++ < 240) return setTimeout(wait, 250);
        setTimeout(function(){
          if(on) return;
          if(document.documentElement.classList.contains('krb-ck-open')) return wait(); // окно cookies открылось — ждём его закрытия
          buttons.forEach(function(b){ b.classList.add('is-hint'); });
          setTimeout(function(){ buttons.forEach(function(b){ b.classList.remove('is-hint'); }); }, 4500);
        }, 1400);
      })();
    })();
    /* вкладка скрыта — звук мягко уходит; вернулись — снова появляется */
    document.addEventListener('visibilitychange', function(){
      if(!on || !ctx) return;
      if(document.hidden){ pausedByHide = true; stop(true); }
      else {
        pausedByHide = false; clearTimeout(offTimer);
        var r = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
        if(mode === 'stream' && el.paused) el.play().catch(function(){});
        Promise.resolve(r).then(function(){ fadeParam(master.gain, VOL, FADE_IN); meter(); handoff(); });
      }
    });
  })();



  /* =====================================================================
     15. МИКРОАНИМАЦИИ: буквы имён подсвечиваются вслед за курсором (Apple-style),
     прожектор-блик на карточках, проявление фото галереи маской.
     ===================================================================== */
  (function microFx(){
    document.querySelectorAll('[data-letters]').forEach(function(el){
      var txt = el.textContent; el.textContent = ''; el.setAttribute('aria-label', txt);
      var letters = [];
      Array.prototype.forEach.call(txt, function(ch, i){
        var s = document.createElement('span');
        s.className = 'krb-ltr'; s.setAttribute('aria-hidden','true');
        s.style.setProperty('--i', i); s.textContent = ch === ' ' ? '\u00a0' : ch;
        el.appendChild(s); letters.push(s);
      });
      var zone = el.closest('.krb-crew__card, [data-team-card], li, .krb-footer__brand') || el;
      function move(e){
        letters.forEach(function(s){
          var r = s.getBoundingClientRect();
          var d = Math.hypot(e.clientX - (r.left + r.width/2), (e.clientY - (r.top + r.height/2)) * .6);
          var p = Math.max(0, 1 - d / (r.height * 2.2));
          s.style.setProperty('--p', (p*p*(3-2*p)).toFixed(3));
        });
      }
      function leave(){ letters.forEach(function(s){ s.style.setProperty('--p', 0); }); }
      zone.addEventListener('pointermove', move);
      zone.addEventListener('pointerleave', leave);
    });

    // прожектор на карточках
    document.querySelectorAll('.krb-service, .krb-booking__card, .krb-team__card, .krb-pillar, .krb-teamphoto__names li').forEach(function(el){
      el.classList.add('krb-spot');
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    // галерея: фото проявляются «шторкой» (только десктоп: на мобильном clip-path по кадру — тяжело)
    if(hasGsap && !window.matchMedia('(max-width: 900px)').matches){
      document.querySelectorAll('.krb-gallery__item').forEach(function(it){
        gsap.fromTo(it, { clipPath:'inset(14% 14% 14% 14% round 6px)', opacity:.0 },
          { clipPath:'inset(0% 0% 0% 0% round 0px)', opacity:1, ease:'power3.out',
            scrollTrigger:{ trigger:it, start:'top 95%', end:'top 55%', scrub:.8 } });
      });
    }
  })();


})();
