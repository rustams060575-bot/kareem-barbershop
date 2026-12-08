/* =========================================================================
   v21 · Секция «Работы»
   1) Сравнение «профиль / затылок»: тянуть линию мышью или пальцем
      (вертикальная прокрутка на телефоне не блокируется), стрелки на клавиатуре
      через скрытый range. При первом показе линия сама «проезжает» — подсказка.
   2) Сетка работ: раскрытие при появлении, на десктопе — лёгкий параллакс.
      Клик → окно мастера с этой работой (window.krbOpenMaster из team.js).
   ========================================================================= */
(function(){
  'use strict';
  var cmp = document.getElementById('krbCmp');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if(cmp){
    var range = cmp.querySelector('.krb-cmp__range');
    var imgA = cmp.querySelector('.krb-cmp__img--a');
    var imgB = cmp.querySelector('.krb-cmp__img--b');
    var p = 50, dragging = false, raf = 0, touched = false;

    var set = function(v){
      p = Math.max(0, Math.min(100, v));
      if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = 0;
        cmp.style.setProperty('--p', p + '%');
        range.value = p;
        cmp.classList.toggle('is-a', p > 88);   // почти весь кадр — профиль
        cmp.classList.toggle('is-b', p < 12);   // почти весь кадр — затылок
      });
    };
    var fromX = function(x){
      var r = cmp.getBoundingClientRect();
      set((x - r.left) / r.width * 100);
    };

    cmp.addEventListener('pointerdown', function(e){
      if(e.button !== undefined && e.button !== 0) return;
      dragging = true; touched = true;
      cmp.classList.add('is-drag');
      try{ cmp.setPointerCapture(e.pointerId); }catch(_){}
      fromX(e.clientX);
    });
    cmp.addEventListener('pointermove', function(e){ if(dragging) fromX(e.clientX); });
    var end = function(){ dragging = false; cmp.classList.remove('is-drag'); };
    cmp.addEventListener('pointerup', end);
    cmp.addEventListener('pointercancel', end);
    range.addEventListener('input', function(){ touched = true; set(parseFloat(range.value)); });

    // подсказка: при первом появлении линия плавно проезжает 50 → 72 → 30 → 50
    if(!reduce && 'IntersectionObserver' in window){
      var io = new IntersectionObserver(function(en){
        if(!en[0].isIntersecting) return;
        io.disconnect();
        setTimeout(function(){
          if(touched) return;
          var keys = [[0,50],[700,72],[1700,30],[2500,50]], t0 = performance.now();
          var ease = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; };
          (function step(now){
            if(touched) return;
            var t = now - t0, i = 1;
            while(i < keys.length - 1 && t > keys[i][0]) i++;
            var k0 = keys[i-1], k1 = keys[i];
            var f = Math.min(1, Math.max(0, (t - k0[0]) / (k1[0] - k0[0])));
            set(k0[1] + (k1[1] - k0[1]) * ease(f));
            if(t < keys[keys.length-1][0]) requestAnimationFrame(step);
          })(t0);
        }, 500);
      }, { threshold: .55 });
      io.observe(cmp);
    }

    // переключение пар
    var tabs = document.querySelectorAll('.krb-cmpx__tab');
    tabs.forEach(function(tab){
      tab.addEventListener('click', function(){
        if(tab.classList.contains('is-on')) return;
        tabs.forEach(function(t){ t.classList.remove('is-on'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('is-on'); tab.setAttribute('aria-selected','true');
        var a = tab.getAttribute('data-a'), b = tab.getAttribute('data-b');
        var na = new Image(), nb = new Image(), n = 0;
        var swap = function(){
          if(++n < 2) return;
          cmp.classList.add('is-swap');
          setTimeout(function(){
            imgA.src = a; imgB.src = b; set(50);
            // профиль всегда со стороны лица: если клиент смотрит вправо — профиль справа
            var tA = cmp.querySelector('.krb-cmp__tag--a'), tB = cmp.querySelector('.krb-cmp__tag--b');
            var flip = tab.hasAttribute('data-flip'), kA = flip ? 'cmpB' : 'cmpA', kB = flip ? 'cmpA' : 'cmpB';
            if(tA.getAttribute('data-i18n') !== kA){
              var x = tA.innerHTML; tA.innerHTML = tB.innerHTML; tB.innerHTML = x;
              tA.setAttribute('data-i18n', kA); tB.setAttribute('data-i18n', kB);
            }
            cmp.classList.remove('is-swap');
          }, reduce ? 0 : 280);
        };
        na.onload = na.onerror = swap; nb.onload = nb.onerror = swap;
        na.src = a; nb.src = b;
      });
    });
  }

  // ---- сетка работ ----
  var grid = document.getElementById('krbWorksGrid');
  if(!grid) return;
  var cards = grid.querySelectorAll('.krb-work');

  if('IntersectionObserver' in window && !reduce){
    var io2 = new IntersectionObserver(function(en){
      en.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); io2.unobserve(e.target); } });
    }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    cards.forEach(function(c){ c.classList.add('is-pre'); io2.observe(c); });
  }

  cards.forEach(function(c){
    c.addEventListener('click', function(){
      if(window.krbOpenMaster) window.krbOpenMaster(c.getAttribute('data-master'), parseInt(c.getAttribute('data-work'), 10), c);
    });
  });

  // параллакс картинки внутри рамки — только десктоп с мышью
  if(!reduce && window.gsap && window.ScrollTrigger && window.matchMedia('(min-width: 901px) and (hover: hover)').matches){
    cards.forEach(function(c, i){
      var img = c.querySelector('img');
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
      // средняя колонка едет чуть быстрее — живая «рваная» сетка
      if(i % 3 === 1) gsap.fromTo(c, { y: 40 }, { y: -40, ease: 'none',
        scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
})();
