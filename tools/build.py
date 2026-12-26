"""
Сборка языковых страниц Kareem Barbershop (SEO).
Источник правды — tools/template.html (+ словари в js/main.js).
Запуск из папки site:  python tools/build.py
Создаёт: index.html (ES, основной), ru.html, en.html, ua.html, ar.html,
sitemap.xml, robots.txt. Когда будет куплен домен — поменяйте SITE ниже и
перезапустите сборку.
"""
import http.server, threading, functools, os, json, socket, datetime
from playwright.sync_api import sync_playwright

SITE = 'https://kareembarber.eu'   # домен куплен 2026-12-08 (Spaceship), подключён в Vercel
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

PAGES = {  # lang(code в словаре) -> (файл, путь, hreflang, og:locale)
    'es': ('index.html', '/',   'es', 'es_ES'),
    'ru': ('ru.html',    '/ru', 'ru', 'ru_RU'),
    'en': ('en.html',    '/en', 'en', 'en_GB'),
    'ua': ('ua.html',    '/ua', 'uk', 'uk_UA'),
    'ar': ('ar.html',    '/ar', 'ar', 'ar_AR'),
}
META = {
    'es': ('Kareem Barbershop · Barbería en Alicante — corte, fade y barba',
           'Barbería en Alicante (Passatge Benferri, 2). Corte fade, arreglo de barba, corte infantil y para jubilados, limpieza facial con vapor. Reserva online en dos clics.'),
    'ru': ('Kareem Barbershop · Барбершоп в Аликанте — стрижки, фейд, борода',
           'Барбершоп в Аликанте (Passatge Benferri, 2). Стрижка фейд, борода, детская стрижка, стрижка пенсионерам, чистка лица с паром. Онлайн-запись в два клика.'),
    'en': ('Kareem Barbershop · Barber in Alicante — haircuts, fades & beard',
           'Barbershop in Alicante (Passatge Benferri, 2). Fade haircuts, beard trims, kids and senior cuts, steam facial cleansing. Book online in two clicks.'),
    'ua': ('Kareem Barbershop · Барбершоп в Аліканте — стрижки, фейд, борода',
           'Барбершоп в Аліканте (Passatge Benferri, 2). Стрижка фейд, борода, дитяча стрижка, стрижка для пенсіонерів, чистка обличчя з парою. Онлайн-запис у два кліки.'),
    'ar': ('Kareem Barbershop · صالون حلاقة في أليكانتي — قصّات وفيد ولحية',
           'صالون حلاقة رجالي في أليكانتي (Passatge Benferri, 2). قصّات فيد، تهذيب اللحية، قصّات الأطفال وكبار السن، تنظيف البشرة بالبخار. احجز عبر الإنترنت بنقرتين.'),
}
OGALT = {
    'es': 'Kareem Barbershop — barbería en Alicante',
    'ru': 'Kareem Barbershop — барбершоп в Аликанте',
    'en': 'Kareem Barbershop — barbershop in Alicante',
    'ua': 'Kareem Barbershop — барбершоп в Аліканте',
    'ar': 'Kareem Barbershop — صالون حلاقة في أليكانتي',
}
DIR = {'ar': 'rtl'}

def url(path): return SITE + ('' if path == '/' else path) if path != '/' else SITE + '/'

def seo_head(lang):
    title, desc = META[lang]
    f, path, hl, loc = PAGES[lang]
    esc = lambda t: t.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')
    out = [
        f'  <title>{esc(title)}</title>',
        f'  <meta name="description" content="{esc(desc)}">',
        '  <meta name="theme-color" content="#131010">',
        '  <meta name="robots" content="index, follow, max-image-preview:large">',
        f'  <link rel="canonical" href="{url(path)}">',
    ]
    for l, (_, p, h, _) in PAGES.items():
        out.append(f'  <link rel="alternate" hreflang="{h}" href="{url(p)}">')
    out.append(f'  <link rel="alternate" hreflang="x-default" href="{url("/")}">')
    out += [
        '  <meta property="og:type" content="website">',
        '  <meta property="og:site_name" content="Kareem Barbershop">',
        f'  <meta property="og:url" content="{url(path)}">',
        f'  <meta property="og:title" content="{esc(title)}">',
        f'  <meta property="og:description" content="{esc(desc)}">',
        f'  <meta property="og:image" content="{SITE}/media/og.jpg">',
        '  <meta property="og:image:width" content="1200">',
        '  <meta property="og:image:height" content="630">',
        '  <meta property="og:image:type" content="image/jpeg">',
        f'  <meta property="og:image:alt" content="{esc(OGALT[lang])}">',
        f'  <meta property="og:locale" content="{loc}">',
    ] + [f'  <meta property="og:locale:alternate" content="{v[3]}">' for k, v in PAGES.items() if k != lang] + [
        '  <meta name="twitter:card" content="summary_large_image">',
        f'  <meta name="twitter:title" content="{esc(title)}">',
        f'  <meta name="twitter:description" content="{esc(desc)}">',
        f'  <meta name="twitter:image:alt" content="{esc(OGALT[lang])}">',
        f'  <meta name="twitter:image" content="{SITE}/media/og.jpg">',
    ]
    return '\n'.join(out) + '\n'

APPLY_JS = r"""
([d, lang, hl, dir, L]) => {
  const set = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  set('[data-i18n]',      el => { const k = el.getAttribute('data-i18n');      if (d[k] !== undefined) el.innerHTML = d[k]; });
  set('[data-i18n-ph]',   el => { const k = el.getAttribute('data-i18n-ph');   if (d[k] !== undefined) el.setAttribute('placeholder', d[k]); });
  set('[data-i18n-aria]', el => { const k = el.getAttribute('data-i18n-aria'); if (d[k] !== undefined) el.setAttribute('aria-label', d[k]); });
  set('[data-i18n-alt]',  el => { const k = el.getAttribute('data-i18n-alt');  if (d[k] !== undefined) el.setAttribute('alt', d[k]); });
  set('[data-i18n-label]',el => { const k = el.getAttribute('data-i18n-label'); if (d[k] !== undefined){ el.setAttribute('data-label', d[k]); el.setAttribute('aria-label', (d.scaleGoTo||'') + ' «' + d[k] + '»'); } });
  // имена мастеров: кириллица для RU/UA, латиница для остальных
  const NM = { ru:['Карим','Самир','Жека'], ua:['Карім','Самір','Жека'], ar:['كريم','سمير','جيكا'] }[lang] || ['Kareem','Samir','Zheka'];
  const ids = ['kareem','samir','zheka'];
  ids.forEach((id, i) => {
    const card = document.querySelector('.krb-crew__card[data-master="' + id + '"]');
    if (!card) return;
    const b = card.querySelector('.krb-crew__name'); if (b) b.textContent = NM[i];
    const im = card.querySelector('.krb-crew__frame img'); if (im) im.setAttribute('alt', NM[i]);
  });
  document.documentElement.setAttribute('lang', hl);
  const r = document.getElementById('krbRoot');
  r.setAttribute('lang', lang); r.setAttribute('data-page-lang', lang); r.setAttribute('dir', dir);
  if (dir === 'rtl') r.classList.add('krb-rtl');
  set('.krb-lang__opt', o => { const a = o.getAttribute('data-lang') === lang; o.classList.toggle('is-active', a); a ? o.setAttribute('aria-current', 'page') : o.removeAttribute('aria-current'); });
  const cur = document.getElementById('krbLangCurrent'); if (cur) cur.textContent = lang.toUpperCase();
  // телефон, запись, карта и соцсети — настоящие ссылки сразу в HTML (та же логика, что bookingLinks в main.js)
  const sm = L.setmore, main = sm.main[sm.byLang[lang]];
  const ext = (el, u) => { el.setAttribute('href', u); el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); };
  set('[data-book]', el => { const id = el.getAttribute('data-book');
    ext(el, id.startsWith('staff:') ? main + '/team/' + sm.staff[id.slice(6)] : (sm.services[id] || main)); });
  set('[data-link]', el => { const k = el.getAttribute('data-link'); el.hidden = false;
    if (k === 'phone') el.setAttribute('href', 'tel:' + L.phone); else ext(el, k === 'map' ? L.map : L.social[k]); });
  // ключи, которых нет в словаре (останутся на русском) — для проверки
  const miss = []; set('[data-i18n]', el => { if (d[el.getAttribute('data-i18n')] === undefined) miss.push(el.getAttribute('data-i18n')); });
  return miss;
}
"""

def main():
    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read().replace('{{SITE}}', SITE)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=ROOT)
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch()
        # 1) словари из живого main.js
        pg = b.new_page()
        pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
        pg.wait_for_function('document.getElementById("krbRoot").__krbI18n')
        I18N = pg.evaluate('document.getElementById("krbRoot").__krbI18n')
        LINKS = pg.evaluate('window.KRB_LINKS')
        pg.close()
        # 2) статическая подстановка без выполнения скриптов
        ctx = b.new_context(java_script_enabled=False)
        ctx.route('**/*', lambda r: r.abort())
        for lang, (fname, path, hl, loc) in PAGES.items():
            page = ctx.new_page()
            page.set_content(tpl.replace('  <!--SEO-->\n', seo_head(lang)), wait_until='domcontentloaded')
            miss = page.evaluate(APPLY_JS, [I18N[lang], lang, hl, DIR.get(lang, 'ltr'), LINKS])
            html = '<!DOCTYPE html>\n' + page.evaluate('document.documentElement.outerHTML') + '\n'
            open(os.path.join(ROOT, fname), 'w', encoding='utf-8').write(html)
            print(f'{fname:11} {lang}  missing keys: {sorted(set(miss)) or "-"}')
            page.close()
        b.close()
    srv.shutdown()
    # 3) sitemap + robots
    today = datetime.date.today().isoformat()
    alts = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{v[2]}" href="{url(v[1])}"/>' for v in PAGES.values())
    alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url("/")}"/>'
    items = ''.join(f'\n  <url>\n    <loc>{url(v[1])}</loc>\n    <lastmod>{today}</lastmod>\n    <priority>{"1.0" if v[1]=="/" else "0.8"}</priority>{alts}\n  </url>' for v in PAGES.values())
    for leg in ('/aviso-legal', '/privacidad', '/cookies'):
        items += f'\n  <url>\n    <loc>{SITE}{leg}</loc>\n    <lastmod>{today}</lastmod>\n    <priority>0.2</priority>\n  </url>'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
        + items + '\n</urlset>\n')
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
    # 4) правовые страницы: canonical на текущий SITE
    import re
    for leg in ('aviso-legal', 'privacidad', 'cookies'):
        fp = os.path.join(ROOT, leg + '.html')
        if os.path.exists(fp):
            t = open(fp, encoding='utf-8').read()
            t = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{SITE}/{leg}">', t)
            open(fp, 'w', encoding='utf-8').write(t)
    print('sitemap.xml, robots.txt, legal canonical — ok')

if __name__ == '__main__':
    main()
