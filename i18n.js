/* SnapMark 소개 페이지 다국어 — <head>에서 바로 실행한다(화면이 그려지기 전에 언어·글꼴을 정하려고).
   원문(한국어)은 index.html과 site.js에 그대로 있고, 번역은 i18n/<언어>.json 사전에서 읽는다.
   사전이 없거나 키가 빠지면 한국어 원문을 보여 준다. 구조와 번역 추가 방법은 README.md 참고. */
(() => {
  'use strict';
  const LANGS = ['ko', 'en', 'ja', 'zh-Hans'];
  const NAMES = { ko: '한국어', en: 'English', ja: '日本語', 'zh-Hans': '简体中文' };
  const STORE = 'snapmark.site.lang';
  /** 그 언어일 때만 불러오는 글꼴(SIL OFL 1.1). 연결이 없으면 site.css의 시스템 글꼴로 보인다. */
  const FONT_CSS = {
    ja: 'https://cdn.jsdelivr.net/npm/@fontsource-variable/noto-sans-jp@5/index.css',
    'zh-Hans': 'https://cdn.jsdelivr.net/npm/@fontsource-variable/noto-sans-sc@5/index.css',
  };
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const debug = params.get('i18n-debug') === '1';

  /**
   * 언어 이름 → 지원 언어. 앱(LanguageDetector.Map)과 같은 규칙.
   * ko*→ko, ja*→ja, en*→en, 간체(zh·zh-Hans·zh-CN·zh-SG)→zh-Hans, 번체(zh-TW·zh-HK·zh-MO·zh-Hant)→en.
   * 그 밖의 언어는 null(다음 후보를 본다).
   */
  function map(tag) {
    const n = String(tag ?? '').trim().replace(/_/g, '-').toLowerCase();
    if (!n) return null;
    switch (n.split('-')[0]) {
      case 'ko': return 'ko';
      case 'ja': return 'ja';
      case 'en': return 'en';
      case 'zh': return (n === 'zh' || n.startsWith('zh-hans') || /^zh-(cn|sg)(-|$)/.test(n)) ? 'zh-Hans' : 'en';
      default: return null;
    }
  }
  /** 브라우저 언어 목록에서 처음 맞는 지원 언어. 없으면 English. */
  function detect(list) {
    const langs = list || (navigator.languages?.length ? navigator.languages : [navigator.language]);
    for (const l of langs) { const m = map(l); if (m) return m; }
    return 'en';
  }
  function stored() { try { const v = localStorage.getItem(STORE); return LANGS.includes(v) ? v : null; } catch { return null; } }

  // 언어 선택 순서: ?lang= → 저장한 선택 → 브라우저 언어 → English
  let lang = map(params.get('lang')) || stored() || detect();
  let dict = {};                    // 지금 언어 사전 (ko는 비어 있음: 원문을 그대로 쓴다)
  const KO = {};                    // 키 → 한국어 원문 (index.html에서 읽거나 t()의 둘째 인수로 받는다)
  const dicts = { ko: {} };
  let manifest = { site: ['ko'], scenes: [], helpImg: [], shots: [], policies: {} };
  const listeners = [];
  const missing = new Set();

  function loadFont(l) {
    if (!FONT_CSS[l] || document.querySelector(`link[data-font="${l}"]`)) return;
    const k = document.createElement('link');
    k.rel = 'stylesheet'; k.href = FONT_CSS[l]; k.dataset.font = l;
    document.head.appendChild(k);
  }
  function miss(key) {
    if (!debug || lang === 'ko' || missing.has(lang + '|' + key)) return;
    missing.add(lang + '|' + key);
    console.warn(`[i18n] ${lang}: 빠진 키 "${key}" → 한국어로 표시`);
  }

  /**
   * 번역문. ko는 한국어 원문(site.js에서 부를 때 꼭 적는다. 추출 도구가 이것을 ko.json에 옮긴다).
   * vars: {이름} 자리에 넣을 값.
   */
  function t(key, ko, vars) {
    if (ko != null && !(key in KO)) KO[key] = ko;
    let s = dict[key];
    if (s == null || s === '') { miss(key); s = KO[key] ?? ko ?? key; }
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
  }

  /** 그림 경로: 그 언어 그림 폴더가 있으면 help-img/<언어>/…, 없으면 기본(한국어) 그림 */
  function img(path) {
    const i = path.indexOf('/');
    const dir = path.slice(0, i);
    const has = dir === 'help-img' ? manifest.helpImg : dir === 'shots' ? manifest.shots : [];
    return lang !== 'ko' && has.includes(lang) ? `${dir}/${lang}/${path.slice(i + 1)}` : path;
  }
  /** 정책 문서 주소: 그 언어 파일(privacy.<언어>.html)이 있으면 그것, 없으면 한국어 문서 */
  function policy(id) {
    return lang !== 'ko' && (manifest.policies[lang] || []).includes(id) ? `${id}.${lang}.html` : `${id}.html`;
  }
  /** <img>에 언어별 그림을 넣는다. 그 언어 그림이 없으면 기본 그림으로 되돌린다. */
  function setImg(el, path) {
    const src = img(path);
    el.onerror = src === path ? null : () => { el.onerror = null; el.src = path; };
    if (el.getAttribute('src') !== src) el.src = src;
  }

  /** data-i18n(안쪽 HTML) · data-i18n-attr("속성:키;속성:키") · data-i18n-img · data-policy 를 지금 언어로 바꾼다. */
  function apply(scope = document) {
    scope.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      const isTitle = el.tagName === 'TITLE';
      if (!(k in KO)) KO[k] = isTitle ? el.textContent : el.innerHTML;
      const s = t(k);
      if (isTitle) { if (document.title !== s) document.title = s; } else if (el.innerHTML !== s) el.innerHTML = s;
    });
    scope.querySelectorAll('[data-i18n-attr]').forEach(el => {
      for (const pair of el.dataset.i18nAttr.split(';')) {
        const [attr, k] = pair.split(':').map(x => x.trim());
        if (!attr || !k) continue;
        if (!(k in KO)) KO[k] = el.getAttribute(attr) ?? '';
        const s = t(k);
        if (el.getAttribute(attr) !== s) el.setAttribute(attr, s);
      }
    });
    scope.querySelectorAll('[data-i18n-img]').forEach(el => {
      if (el.tagName === 'IMG') setImg(el, el.dataset.i18nImg); else el.setAttribute('content', img(el.dataset.i18nImg));
    });
    scope.querySelectorAll('a[data-policy]').forEach(a => a.setAttribute('href', policy(a.dataset.policy)));
  }

  async function loadDict(l) {
    if (dicts[l]) return dicts[l];
    if (!manifest.site.includes(l)) {
      if (debug) console.warn(`[i18n] ${l}: 사전(i18n/${l}.json)이 없습니다 → 한국어로 표시`);
      return dicts[l] = {};
    }
    try {
      const r = await fetch(`i18n/${l}.json`);
      return dicts[l] = r.ok ? await r.json() : {};
    } catch (e) {
      if (debug) console.warn(`[i18n] ${l}: 사전을 읽지 못했습니다`, e);
      return {};
    }
  }

  /** 그 언어로 화면을 바꾼다(다시 불러오지 않음). */
  async function use(next) {
    lang = next;
    root.lang = lang;
    loadFont(lang);
    const d = await loadDict(lang);
    if (lang !== next) return;      // 그사이 다른 언어를 골랐다
    dict = d;
    apply();
    const sel = document.getElementById('langSel');
    if (sel) sel.value = lang;
    if (debug && lang !== 'ko') {
      const n = [...missing].filter(x => x.startsWith(lang + '|')).length;
      console.info(`[i18n] ${lang}: 사전 ${Object.keys(dict).length}개 키, 빠진 키 ${n}개`);
    }
    for (const f of listeners) { try { f(lang); } catch (e) { console.error(e); } }
  }
  /** 사용자가 언어를 골랐을 때: 기억하고, 주소의 ?lang=을 갱신하고, 그 자리에서 바꾼다. */
  function setLang(next) {
    if (!LANGS.includes(next)) return Promise.resolve();
    try { localStorage.setItem(STORE, next); } catch { }
    const u = new URL(location.href);
    u.searchParams.set('lang', next);
    history.replaceState(history.state, '', u);
    return next === lang ? Promise.resolve() : use(next);
  }

  // ── 시작: 그려지기 전에 <html lang>·글꼴을 정하고, 번역이 준비될 때까지(한국어가 아닐 때) 본문을 잠깐 숨긴다
  root.lang = lang;
  loadFont(lang);
  if (lang !== 'ko') root.classList.add('i18n-pending');
  const reveal = () => root.classList.remove('i18n-pending');
  setTimeout(reveal, 1500);
  const dom = new Promise(r => (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r, { once: true }) : r()));
  const man = fetch('i18n/manifest.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).then(m => { if (m) manifest = { ...manifest, ...m }; }).catch(() => { });
  const ready = Promise.all([dom, man]).then(() => {
    // 검색엔진용 대체 링크를 전체 주소로 바꾼다
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(l => l.setAttribute('href', l.href));
    const sel = document.getElementById('langSel');
    if (sel) {
      sel.replaceChildren(...LANGS.map(l => { const o = new Option(NAMES[l], l); o.lang = l; return o; }));
      sel.value = lang;
      sel.addEventListener('change', () => setLang(sel.value));
    }
    return use(lang);
  }).catch(e => console.error(e)).then(reveal);

  window.SiteI18n = {
    LANGS, NAMES, ready, t, apply, img, setImg, policy, setLang, map, detect,
    onChange: f => listeners.push(f),
    get lang() { return lang; },
    get manifest() { return manifest; },
    /** 점검용: 지금 언어 사전에 없어 한국어로 보인 키 */
    get missing() { return [...missing].filter(x => x.startsWith(lang + '|')).map(x => x.slice(lang.length + 1)); },
  };
})();
