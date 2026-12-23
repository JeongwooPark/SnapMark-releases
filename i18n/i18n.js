/* SnapMark 웹 화면(기능 둘러보기·도움말·소개 페이지의 장면) 문구 번역.
   - 코드에는 한국어 원문을 쓰고 t('원문'[, 값…])로 감싼다. 원문이 곧 키다(앱의 L.T와 같은 방식).
   - 사전은 i18n/<언어>.js:  (window.SnapI18nData = window.SnapI18nData || {})['en'] = { "원문": "번역", … };
     ko.js는 원문 목록(자동 생성: tools/web-i18n-extract.py)이라 실행 중에는 읽지 않는다.
   - 언어는 window.SNAPMARK_LANG(페이지가 정했을 때) 또는 주소의 ?lang=ko|en|ja|zh-Hans. 사전 파일이나 키가 없으면 원문(한국어)이 보인다.
   - 이 파일은 scenes.js보다 먼저 읽는다:  <script src="i18n/i18n.js"></script>
     (이 파일 없이 사전과 장면만 읽어도 장면은 번역된다 — scenes.js의 _t가 SnapI18nData를 직접 본다)
   - 다시 불러오지 않고 언어를 바꿀 때(소개 페이지):  await SnapI18n.load('ja'); SnapI18n.set('ja'); 그리고 장면을 다시 그린다. */
(() => {
  'use strict';
  const SUPPORTED = ['ko', 'en', 'ja', 'zh-Hans'];
  const data = window.SnapI18nData = window.SnapI18nData || {};
  const norm = v => SUPPORTED.find(s => s.toLowerCase() === String(v || '').toLowerCase()) || 'ko';
  const base = (document.currentScript && document.currentScript.src || 'i18n/i18n.js').replace(/[^/]*$/, '');
  let lang = norm(window.SNAPMARK_LANG || new URLSearchParams(location.search).get('lang'));
  const fill = (s, a) => a.length ? s.replace(/\{(\d+)\}/g, (m, i) => +i < a.length ? a[+i] : m) : s;

  const api = {
    supported: SUPPORTED,
    /** 고른 언어 */
    get lang() { return lang; },
    /** 실제로 보이는 언어: 사전이 없으면 ko */
    get shown() { return api.has(lang) ? lang : 'ko'; },
    /** 그 언어 사전을 읽었는지 (ko는 원문이라 늘 true) */
    has: l => l === 'ko' || !!data[l],
    /** 원문 → 지금 언어. {0} {1}… 자리에 값을 넣는다. 번역이 없거나 비어 있으면 원문 */
    t(s, ...a) {
      const d = data[lang];
      const v = d && typeof d[s] === 'string' && d[s] ? d[s] : s;
      return fill(String(v ?? ''), a);
    },
    /** 사전 파일을 읽는다 → 읽었으면 true (없으면 false이고 원문으로 보인다) */
    load(l) {
      l = norm(l);
      if (api.has(l)) return Promise.resolve(true);
      return new Promise(done => {
        const s = document.createElement('script');
        s.src = base + l + '.js';
        s.onload = () => done(api.has(l));
        s.onerror = () => done(false);
        document.head.appendChild(s);
      });
    },
    /** 언어를 바꾼다 (사전은 load로 미리 읽어 둘 것). data-i18n 표시가 있는 글도 다시 채운다 */
    set(l) { lang = norm(l); api.apply(); return lang; },
    /** data-i18n(글)·data-i18n-title(title 속성) 표시가 있는 요소를 지금 언어로. 값이 비어 있으면 처음 글을 키로 삼는다 */
    apply(root = document) {
      document.documentElement.lang = api.shown;
      root.querySelectorAll('[data-i18n]').forEach(el => {
        if (!el.dataset.i18n) el.dataset.i18n = el.textContent.trim();
        el.textContent = api.t(el.dataset.i18n);
      });
      root.querySelectorAll('[data-i18n-title]').forEach(el => {
        if (!el.dataset.i18nTitle) el.dataset.i18nTitle = el.getAttribute('title') || '';
        el.setAttribute('title', api.t(el.dataset.i18nTitle));
      });
    },
  };
  window.SnapI18n = api;
  window.t = api.t;

  // 지금 언어의 사전을 이 자리에서 읽는다 (뒤따르는 scenes.js보다 먼저 준비되도록). 파일이 없으면 원문으로 보인다.
  if (lang !== 'ko' && !data[lang] && document.readyState === 'loading') document.write('<script src="' + base + lang + '.js"><\/script>');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => api.apply());
  else api.apply();
})();
