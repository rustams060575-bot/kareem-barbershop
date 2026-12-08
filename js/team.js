/* ==========================================================================
   KAREEM — КОМАНДА: окно мастера (портрет, описание, портфолио, запись)
   Данные мастеров — здесь. Тексты (описание, теги) — в словаре main.js
   (ключи bio_<id>, tags_<id>), чтобы переключались вместе с языком сайта.
   Новый мастер: карточка в index.html (data-master="id") + строка ниже
   + ключи bio_id / tags_id в I18N_V3.
   ========================================================================== */
(function(){
  'use strict';
  var root = document.getElementById('krbRoot');
  var dlg = document.getElementById('krbMaster');
  if(!root || !dlg) return;

  function works(id){ var a = []; for(var i = 1; i <= 8; i++) a.push('media/w-' + id + '-' + i + '.webp'); return a; }
  var MASTERS = {
    kareem: { name:'Карим', roleKey:'teamRole1',      photo:'media/m-kareem-2.webp', works: works('kareem') },
    samir:  { name:'Самир', roleKey:'teamRoleBarber', photo:'media/m-samir-2.webp',  works: works('samir') },
    zheka:  { name:'Жека',  roleKey:'teamRoleBarber', photo:'media/m-zheka-2.webp',  works: works('zheka') }
  };

  var $ = function(id){ return document.getElementById(id); };
  var img = $('krbMmImg'), nameEl = $('krbMmName'), roleEl = $('krbMmRole'),
      bioEl = $('krbMmBio'), tagsEl = $('krbMmTags'), worksEl = $('krbMmWorks');
  var current = null, lastCard = null;

  function dict(){
    var all = root.__krbI18n || {};
    return all[root.getAttribute('lang')] || all.ru || {};
  }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  function setPhoto(src){
    if(img.getAttribute('src') === src) return;
    img.style.opacity = 0;
    setTimeout(function(){ img.src = src; img.onload = function(){ img.style.opacity = 1; }; }, 180);
  }

  function fill(id){
    var m = MASTERS[id], d = dict();
    if(!m) return;
    current = id;
    var bookBtn = dlg.querySelector('.krb-mm__book');
    if(bookBtn){
      bookBtn.setAttribute('data-book', 'staff:' + id);
      if(root.__krbBindLinks) root.__krbBindLinks(root.getAttribute('lang') || 'ru');
    }
    var NM = { ru:{kareem:'Карим',samir:'Самир',zheka:'Жека'}, ua:{kareem:'Карім',samir:'Самір',zheka:'Жека'}, ar:{kareem:'كريم',samir:'سمير',zheka:'جيكا'} }[root.getAttribute('lang')]
             || { kareem:'Kareem', samir:'Samir', zheka:'Zheka' };
    var nm = NM[id] || m.name;
    nameEl.textContent = nm;
    img.alt = nm;
    roleEl.textContent = d[m.roleKey] || '';
    bioEl.textContent = d['bio_' + id] || '';
    tagsEl.innerHTML = String(d['tags_' + id] || '').split('|').filter(Boolean)
      .map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('');
    worksEl.innerHTML = m.works.map(function(src, i){
      return '<button type="button" data-src="' + esc(src) + '" aria-label="' + esc(nm) + ' — ' + (i + 1) + '">' +
             '<img src="' + esc(src) + '" alt="" loading="lazy"></button>';
    }).join('');
  }

  function open(id, card){
    fill(id);
    img.style.opacity = 1;
    img.src = MASTERS[id].photo;
    lastCard = card || null;
    if(typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('krb-modal-open');
    dlg.scrollTop = 0;
  }
  function close(){
    if(typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }
  dlg.addEventListener('close', function(){
    document.documentElement.classList.remove('krb-modal-open');
    current = null;
    if(lastCard) lastCard.focus({ preventScroll:true });
  });

  document.querySelectorAll('.krb-crew__card[data-master]').forEach(function(card){
    card.addEventListener('click', function(){ open(card.getAttribute('data-master'), card); });
  });

  // клик по работе — показать её крупно слева; повторный клик — вернуть портрет
  worksEl.addEventListener('click', function(e){
    var b = e.target.closest('button[data-src]');
    if(!b || !current) return;
    var on = b.classList.contains('is-on');
    worksEl.querySelectorAll('button').forEach(function(x){ x.classList.remove('is-on'); });
    if(on){ setPhoto(MASTERS[current].photo); }
    else { b.classList.add('is-on'); setPhoto(b.getAttribute('data-src')); }
  });

  // v21: открыть мастера из секции «Работы» сразу с нужной работой крупно
  window.krbOpenMaster = function(id, workNo, from){
    if(!MASTERS[id]) return;
    open(id, from);
    var b = workNo ? worksEl.querySelectorAll('button[data-src]')[workNo - 1] : null;
    if(b) b.click();
  };

  dlg.querySelector('[data-close]').addEventListener('click', close);
  // клик по фону (вне карточки окна) закрывает
  dlg.addEventListener('click', function(e){
    if(e.target !== dlg) return;
    var r = dlg.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });

  // смена языка при открытом окне — перерисовать тексты
  new MutationObserver(function(){ if(current) fill(current); })
    .observe(root, { attributes:true, attributeFilter:['lang'] });
})();
