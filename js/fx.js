/* ==========================================================================
   KAREEM — FX (v3): премиальный слой интерактива поверх main.js
   1. Плавный инерционный скролл (Lenis) в связке с GSAP ScrollTrigger
   2. Курсор с подписью («Открыть», «Смотреть») над карточками и фото
   3. Превью работы, плывущее за курсором над строками услуг
   4. Бегущая строка реагирует на скорость скролла (ускорение + наклон)
   5. Текст манифеста «проявляется» по словам при прокрутке
   6. Живой статус «Открыто сейчас / закрыто» по времени Аликанте
   7. 3D-наклон карточек мастеров с бликом за курсором
   Всё отключается при prefers-reduced-motion и на тач-устройствах, где
   эффект не имеет смысла. Без библиотек сайт работает как раньше.
   ========================================================================== */
(function(){
  'use strict';
  var root = document.getElementById('krbRoot');
  if(!root) return;
  var html = document.documentElement;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function dict(){
    var all = root.__krbI18n || {};
    return all[root.getAttribute('lang')] || all.ru || {};
  }
  function onLang(fn){
    new MutationObserver(fn).observe(root, { attributes:true, attributeFilter:['lang'] });
  }

  /* ---------- 1. LENIS ---------- */
  var lenis = null;
  if(window.Lenis && !reduce){
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    window.krbLenis = lenis;
    if(hasGsap){
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    // прелоадер / меню / окно мастера блокируют скролл — Lenis тоже должен стоять
    var syncLock = function(){
      var locked = html.classList.contains('krb-lock') || html.classList.contains('krb-modal-open');
      if(locked) lenis.stop(); else lenis.start();
    };
    new MutationObserver(syncLock).observe(html, { attributes:true, attributeFilter:['class'] });
    syncLock();
    // якоря — через Lenis (перехватываем раньше обработчика main.js)
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href^="#krb"]');
      if(!a) return;
      var t = document.querySelector(a.getAttribute('href'));
      if(!t) return;
      e.preventDefault(); e.stopPropagation();
      lenis.scrollTo(t, { duration: 1.6, easing: function(x){ return 1 - Math.pow(1 - x, 4); } });
    }, true);
  }

  /* ---------- 2. КУРСОР С ПОДПИСЬЮ ---------- */
  (function cursorLabel(){
    var ring = document.getElementById('krbCursorRing');
    if(!ring || !fine) return;
    var label = document.createElement('span');
    label.className = 'krb-cursor-label';
    ring.appendChild(label);
    var KEYS = { open:'cursorOpen', view:'cursorView', drag:'cursorDrag' };
    document.addEventListener('mouseover', function(e){
      var el = e.target.closest && e.target.closest('[data-cursor]');
      if(el){
        label.textContent = dict()[KEYS[el.getAttribute('data-cursor')]] || '';
        ring.classList.add('has-label');
      } else {
        ring.classList.remove('has-label');
      }
    });
  })();

  /* ---------- 3. ПРЕВЬЮ НАД УСЛУГАМИ ---------- */
  (function servicePeek(){
    var list = document.querySelector('.krb-services__list');
    if(!list || !fine || reduce) return;
    var IMG = {
      fade:'media/w-zheka-8.webp', beard:'media/w-kareem-4.webp', combo:'media/w-samir-8.webp',
      kids:'media/w-zheka-2.webp', senior:'media/w-zheka-6.webp', facial:'media/g-wash.webp'
    };
    var peek = document.createElement('div');
    peek.className = 'krb-peek'; peek.setAttribute('aria-hidden', 'true');
    peek.innerHTML = '<img alt="">';
    root.appendChild(peek);
    var img = peek.firstChild;
    Object.keys(IMG).forEach(function(k){ var i = new Image(); i.src = IMG[k]; }); // прогрев кэша
    var px = 0, py = 0, cx = 0, cy = 0, on = false, raf = 0;
    function loop(){
      cx += (px - cx) * 0.13; cy += (py - cy) * 0.13;
      var rot = Math.max(-12, Math.min(12, (px - cx) * 0.06));
      peek.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) rotate(' + rot + 'deg)';
      if(on || Math.abs(px - cx) > 0.5 || Math.abs(py - cy) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
    }
    list.querySelectorAll('.krb-service[data-book]').forEach(function(row){
      row.addEventListener('mouseenter', function(e){
        var src = IMG[row.getAttribute('data-book')];
        if(!src) return;
        if(!on){ cx = px = e.clientX; cy = py = e.clientY; }
        img.src = src; on = true; peek.classList.add('is-on');
        if(!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener('mousemove', function(e){ px = e.clientX; py = e.clientY; });
    });
    list.addEventListener('mouseleave', function(){ on = false; peek.classList.remove('is-on'); });
  })();

  /* ---------- 4. БЕГУЩАЯ СТРОКА ОТ СКОРОСТИ СКРОЛЛА ---------- */
  (function marqueeVelocity(){
    var wrap = document.querySelector('.krb-marquee');
    var track = document.getElementById('krbMarquee');
    if(!wrap || !track || !lenis || !track.getAnimations) return;
    var skew = 0;
    lenis.on('scroll', function(l){
      var v = l.velocity || 0;
      var anims = track.getAnimations();
      if(anims[0]) anims[0].playbackRate = 1 + Math.min(6, Math.abs(v) * 0.12);
      skew = Math.max(-8, Math.min(8, v * -0.35));
      wrap.style.setProperty('--krb-skew', skew.toFixed(2) + 'deg');
    });
  })();

  /* ---------- 5. ТЕКСТ ПРОЯВЛЯЕТСЯ ПО СЛОВАМ ---------- */
  (function wordFill(){
    if(!hasGsap || reduce) return;
    var p = document.querySelector('[data-wordfill]');
    if(!p) return;
    var words = [], st = null;
    function split(){
      var text = p.textContent.trim();
      p.innerHTML = text.split(/\s+/).map(function(w){ return '<span class="krb-word">' + w.replace(/[&<>]/g, '') + '</span>'; }).join(' ');
      words = Array.prototype.slice.call(p.querySelectorAll('.krb-word'));
      if(st) st.update();
    }
    split();
    st = ScrollTrigger.create({
      trigger: p, start: 'top 82%', end: 'bottom 42%', scrub: true,
      onUpdate: function(self){
        var n = words.length, prog = self.progress * (n + 4);
        for(var i = 0; i < n; i++){
          var k = Math.max(0, Math.min(1, prog - i));
          words[i].style.opacity = (0.16 + k * 0.84).toFixed(3);
        }
      }
    });
    onLang(function(){ split(); ScrollTrigger.refresh(); });
  })();

  /* ---------- 6. ОТКРЫТО СЕЙЧАС ---------- */
  (function openNow(){
    var el = document.getElementById('krbOpen');
    if(!el) return;
    var txt = el.querySelector('.krb-open__txt');
    function render(){
      var h = 12, sun = false;
      try{
        var now = new Date();
        h = +new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Madrid', hour:'2-digit', hourCycle:'h23' }).format(now);
        sun = new Intl.DateTimeFormat('en-GB', { timeZone:'Europe/Madrid', weekday:'short' }).format(now) === 'Sun';
      }catch(e){}
      var close = sun ? 17 : 21; // по Setmore: в воскресенье до 17:00
      var open = h >= 9 && h < close, d = dict();
      el.classList.toggle('is-open', open);
      txt.textContent = open ? String(d.openNow || '').replace('21:00', close + ':00') : (d.closedNow || '');
      el.hidden = !txt.textContent;
    }
    render();
    setInterval(render, 60000);
    onLang(render);
  })();

  /* ---------- 7. 3D-НАКЛОН КАРТОЧЕК МАСТЕРОВ ---------- */
  (function tilt(){
    if(!fine || reduce) return;
    document.querySelectorAll('.krb-crew__card').forEach(function(card){
      var frame = card.querySelector('.krb-crew__frame');
      if(!frame) return;
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        frame.style.transform = 'perspective(900px) rotateY(' + (x * 9).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg) translateZ(0)';
        frame.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        frame.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function(){ frame.style.transform = ''; });
    });
  })();
  /* ---------- 8. ОТЗЫВЫ: колода карточек (свайп / стрелки / автолистание) ---------- */
  (function reviews(){
    var deck = document.getElementById('krbRevDeck');
    if(!deck) return;
    var cards = Array.prototype.slice.call(deck.querySelectorAll('.krb-rev'));
    var dotsEl = document.getElementById('krbRevDots');
    var n = cards.length, active = 0, timer = 0, hover = false, inView = false;
    dotsEl.innerHTML = cards.map(function(_, i){ return '<button type="button" aria-label="' + (i + 1) + '"></button>'; }).join('');
    var dots = Array.prototype.slice.call(dotsEl.children);
    function layout(dragX){
      cards.forEach(function(c, i){
        var d = (i - active + n) % n;
        c.classList.toggle('is-front', d === 0);
        c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
        var x = d === 0 ? (dragX || 0) : d * 26, y = d * -22, sc = 1 - d * 0.06, r = d === 0 ? (dragX || 0) / 22 : (d % 2 ? 3 : -3);
        c.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + sc + ') rotate(' + r + 'deg)';
        c.style.zIndex = n - d;
        c.style.opacity = d === 0 ? 1 : Math.max(0, 0.75 - (d - 1) * 0.3);
        c.style.transition = dragX ? 'none' : '';
      });
      dots.forEach(function(b, i){ b.classList.toggle('is-on', i === active); });
    }
    function go(step){ active = (active + step + n) % n; layout(); }
    function auto(){
      clearInterval(timer);
      if(!reduce) timer = setInterval(function(){ if(inView && !hover && !document.hidden) go(1); }, 6500);
    }
    deck.querySelectorAll('.krb-voices__arrow').forEach(function(b){
      b.addEventListener('click', function(){ go(+b.getAttribute('data-dir') * (root.classList.contains('krb-rtl') ? -1 : 1)); auto(); });
    });
    dots.forEach(function(b, i){ b.addEventListener('click', function(){ active = i; layout(); auto(); }); });
    deck.addEventListener('keydown', function(e){
      if(e.key === 'ArrowRight'){ go(1); auto(); } else if(e.key === 'ArrowLeft'){ go(-1); auto(); }
    });
    deck.addEventListener('mouseenter', function(){ hover = true; });
    deck.addEventListener('mouseleave', function(){ hover = false; });
    // свайп / перетаскивание верхней карточки
    var sx = 0, dx = 0, drag = false, sy = 0;
    var stack = deck.querySelector('.krb-voices__stack');
    stack.addEventListener('pointerdown', function(e){ drag = true; sx = e.clientX; sy = e.clientY; dx = 0; });
    window.addEventListener('pointermove', function(e){
      if(!drag) return;
      dx = e.clientX - sx;
      if(Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - sy)) layout(dx);
    });
    window.addEventListener('pointerup', function(){
      if(!drag) return; drag = false;
      if(Math.abs(dx) > 70) go(dx < 0 ? 1 : -1); else layout();
      auto();
    });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ inView = es[0].isIntersecting; }, { threshold:.4 }).observe(deck);
    } else inView = true;
    layout(); auto();
  })();

  /* ---------- 9. РЕЙТИНГ: цифра считается до 5.0, звёзды зажигаются по очереди ---------- */
  (function rating(){
    var num = document.getElementById('krbRating'), stars = document.getElementById('krbRatingStars');
    if(!num || !stars || reduce || !('IntersectionObserver' in window)) { if(stars) stars.classList.add('is-lit'); return; }
    num.textContent = '0.0';
    var io = new IntersectionObserver(function(es){
      if(!es[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now(), D = 1400;
      (function tick(t){
        var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        num.textContent = (5 * e).toFixed(1);
        if(k < 1) requestAnimationFrame(tick);
      })(t0);
      stars.classList.add('is-lit');
    }, { threshold:.6 });
    io.observe(num);
  })();

  /* ---------- 10. КАРТА: не перехватывает скролл, пока по ней не нажали ---------- */
  (function map(){
    var box = document.getElementById('krbMap'), btn = document.getElementById('krbMapUnlock');
    if(!box || !btn) return;
    btn.addEventListener('click', function(){ box.classList.add('is-live'); });
    box.addEventListener('mouseleave', function(){ box.classList.remove('is-live'); });
  })();
})();

/* ?tone=cream — preview the alternative cream day palette */
(function(){ var t = new URLSearchParams(location.search).get('tone'); var r = document.getElementById('krbRoot'); if(t && r) r.setAttribute('data-tone', t); })();

/* v12 — COOKIE CONSENT (LSSI-CE art. 22.2, guía AEPD 2023).
   Единственный не-технический сторонний ресурс — iframe Google Maps:
   его src подставляется только после «Принять». Выбор хранится 12 месяцев,
   «Настройки cookies» в подвале открывает баннер снова (отзыв согласия). */
(function consent(){
  var KEY = 'krb-consent', TTL = 365*24*3600*1000;
  var bar = document.getElementById('krbCk');
  var map = document.getElementById('krbMap');
  var frame = map && map.querySelector('iframe[data-src]');
  function read(){
    try{ var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if(v && (Date.now() - v.t) < TTL) return v.v; }catch(e){}
    return null;
  }
  function apply(state){
    if(!map || !frame) return;
    if(state === 'granted'){
      if(!frame.getAttribute('src')) frame.setAttribute('src', frame.getAttribute('data-src'));
      map.classList.add('is-consented');
    } else {
      if(frame.getAttribute('src')) frame.removeAttribute('src');
      map.classList.remove('is-consented', 'is-live');
    }
  }
  function ckH(){ if(bar && !bar.hidden) document.documentElement.style.setProperty('--krb-ck-h', bar.offsetHeight + 'px'); }
  window.addEventListener('resize', ckH);
  function show(){ if(!bar) return; document.documentElement.classList.add('krb-ck-open'); bar.hidden = false; ckH(); requestAnimationFrame(function(){ bar.classList.add('is-in'); }); }
  function hide(){ if(!bar) return; document.documentElement.classList.remove('krb-ck-open'); bar.classList.remove('is-in'); setTimeout(function(){ bar.hidden = true; }, 450); }
  function set(state){
    try{ localStorage.setItem(KEY, JSON.stringify({ v: state, t: Date.now() })); }catch(e){}
    apply(state); hide();
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-consent]');
    if(!b) return;
    var a = b.getAttribute('data-consent');
    if(a === 'accept') set('granted');
    else if(a === 'reject') set('denied');
    else if(a === 'open') show();
  });
  var st = read();
  apply(st);
  if(st) return;
  /* показываем после интро, чтобы не перекрывать прелоадер */
  var html = document.documentElement, tries = 0;
  (function wait(){
    if(html.classList.contains('krb-lock') && tries++ < 40) return setTimeout(wait, 300);
    setTimeout(show, 900);
  })();
})();
