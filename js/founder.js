/* =========================================================================
   v22 · Блок «Основатель» — сцена на прокрутке (sticky, без GSAP-pin,
   чтобы не сдвигать расчёты остальных ScrollTrigger на странице).
   Прогресс p ∈ [0..1] по высоте .krb-founder__scene:
     0.00–0.45  цвет раскрывается кругом от лица (ч/б → цвет), кадр «отъезжает»
     (v25: гигантское имя KAREEM убрано по просьбе заказчика)
     0.38–0.52  вступление (Основатель…) уходит
     0.48–0.90  цитата проявляется по словам
   Без анимаций (prefers-reduced-motion) — сразу финальный кадр.
   ========================================================================= */
(function(){
  'use strict';
  var sec = document.getElementById('krb-founder');
  if(!sec) return;
  var scene = sec.querySelector('.krb-founder__scene');
  var stage = sec.querySelector('.krb-founder__stage');
  var intro = sec.querySelector('.krb-founder__intro');
  var quoteP = sec.querySelector('.krb-founder__quote p');
  var cite = sec.querySelector('.krb-founder__quote cite');
  var letters = sec.querySelectorAll('.krb-founder__name span');
  var root = document.getElementById('krbRoot') || document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var words = [];
  function split(){
    // разбиваем цитату на слова (заново после смены языка)
    var t = quoteP.textContent.trim();
    quoteP.innerHTML = t.split(/\s+/).map(function(w){ return '<span class="w">' + w.replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }) + '</span>'; }).join(' ');
    words = quoteP.querySelectorAll('.w');
  }
  split();
  new MutationObserver(function(){ if(!quoteP.querySelector('.w')){ split(); last = -1; render(cur); } })
    .observe(quoteP, { childList:true });

  var clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
  var seg = function(p, a, b){ return clamp((p - a) / (b - a)); };
  var easeOut = function(t){ return 1 - Math.pow(1 - t, 3); };
  var easeIO = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; };

  var cur = 0, last = -1;
  function render(p){
    if(Math.abs(p - last) < 0.0005) return;
    last = p;
    var r = easeIO(seg(p, 0, .45));
    stage.style.setProperty('--r', (r * 150).toFixed(2) + '%');
    stage.style.setProperty('--ca', Math.min(1, r * 9).toFixed(3)); // цвет проявляется мягко, без «точки» на старте
    stage.style.setProperty('--z', (1.14 - r * .14).toFixed(4));
    var shade = seg(p, .3, .6);
    stage.style.setProperty('--shade', shade.toFixed(3));
    letters.forEach(function(l, i){
      var t = easeOut(seg(p, .12 + i * .05, .32 + i * .05));
      l.style.transform = 'translate3d(0,' + ((1 - t) * 110).toFixed(1) + '%,0)';
      l.style.opacity = t.toFixed(3);
    });
    var io = seg(p, .38, .52);
    intro.style.opacity = (1 - io).toFixed(3);
    intro.style.transform = 'translate3d(0,' + (-io * 40).toFixed(1) + 'px,0)';
    var q = seg(p, .48, .9), n = words.length;
    for(var i = 0; i < n; i++){
      var w = clamp(q * (n + 2) - i);
      words[i].style.opacity = (.14 + w * .86).toFixed(3);
    }
    var qs = seg(p, .44, .52);
    quoteP.parentNode.style.opacity = qs.toFixed(3);
    cite.style.opacity = seg(p, .86, .95).toFixed(3);
  }

  if(reduce){ render(1); sec.classList.add('is-static'); return; }

  var ticking = false;
  function measure(){
    var rect = scene.getBoundingClientRect();
    var total = scene.offsetHeight - window.innerHeight;
    cur = total > 0 ? clamp(-rect.top / total) : 1;
    render(cur);
    ticking = false;
  }
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(measure); } }

  // считаем только когда сцена рядом с экраном
  var active = false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){
      active = en[0].isIntersecting;
      if(active) measure();
    }, { rootMargin: '200px 0px' }).observe(scene);
  } else active = true;
  window.addEventListener('scroll', function(){ if(active) onScroll(); }, { passive:true });
  window.addEventListener('resize', onScroll);
  render(0);
})();
