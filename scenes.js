/* SnapMark 애니메이션 장면 모음 — 기능 둘러보기(index.html)와 도움말(help.html)이 함께 쓴다.
   장면마다 build(root) → update(t) 함수를 돌려준다. t(초) 하나로 그리므로 멈춤·이동·자가 점검(seek)이 같은 방식으로 동작한다.
   무대 좌표는 900×420. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);

  // ── 문구 번역. 코드에는 한국어 원문을 쓰고 _t('원문'[, 값…])로 감싼다 — 원문이 곧 키이고, 사전에 없으면 원문이 보인다.
  //    장면 안에서 t는 시간(초)이라 이름이 _t다. N_('원문')은 번역할 글이라는 표시만 하고, 읽을 때 번역한다(장면 제목·설명·키 설명).
  //    사전은 i18n/<언어>.js (window.SnapI18nData[언어]). 앱은 i18n/i18n.js(SnapI18n)로 읽고, i18n.js 없이 사전만 읽은 페이지(소개 페이지)에서는
  //    window.SNAPMARK_LANG → 주소의 ?lang= → <html lang> 순서로 언어를 정한다. 문구를 더하거나 고친 뒤:  python -I tools/web-i18n-extract.py
  const pageLang = () => window.SNAPMARK_LANG || new URLSearchParams(location.search).get('lang') || document.documentElement.lang || 'ko';
  const _t = (s, ...a) => {
    if (window.SnapI18n) return window.SnapI18n.t(s, ...a);
    const d = (window.SnapI18nData || {})[pageLang()];
    const v = d && typeof d[s] === 'string' && d[s] ? d[s] : s;
    return a.length ? v.replace(/\{(\d+)\}/g, (m, i) => +i < a.length ? a[+i] : m) : v;
  };
  const N_ = s => s;

  // ── 수학·시간 도우미
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const E = {
    lin: p => p,
    out: p => 1 - Math.pow(1 - p, 3),
    io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
    back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  };
  const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
  const lerp = (a, b, p) => a + (b - a) * p;
  /** 키프레임 [[t, v1, v2...], ...] 사이를 보간 */
  const track = (t, keys, e = E.io) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) { const p = e(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * p); }
    }
    return keys[keys.length - 1].slice(1);
  };
  const typed = (s, p) => { const a = Array.from(s); return a.slice(0, Math.round(a.length * clamp(p))).join(''); };
  const css = (el, o) => { if (el) for (const k in o) el.style[k] = o[k]; };
  const show = (el, p, dy = 10, s0 = 1) => css(el, { opacity: p, transform: `translateY(${(1 - p) * dy}px) scale(${lerp(s0, 1, p)})` });
  const cursorAt = (el, x, y, vis = 1) => css(el, { transform: `translate(${x - 4}px, ${y - 2}px)`, opacity: vis });
  const crossAt = (el, x, y, vis = 1) => css(el, { transform: `translate(${x - 13}px, ${y - 13}px)`, opacity: vis });
  const ripple = (el, t, t0, x, y) => {
    const p = (t - t0) / .55;
    if (p < 0 || p > 1) { el.style.opacity = 0; return; }
    css(el, { left: x + 'px', top: y + 'px', opacity: 1 - p, transform: `scale(${1 + p * 4.5})` });
  };

  // ── 아이콘·부품
  const ico = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
  const I = {
    capture: ico('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/>'),
    pen: ico('<path d="M4 20l4.2-1 10.3-10.3-3.2-3.2L5 15.8z"/><path d="M13.5 7.3l3.2 3.2"/>'),
    rec: ico('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/>'),
    lib: ico('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>'),
    ai: ico('<path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
    layers: ico('<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>'),
    steps: ico('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>'),
    share: ico('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>'),
    check: ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.4"'),
    lock: ico('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    search: ico('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
    eye: ico('<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff: ico('<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7M6.6 6.6C4 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.3-1"/>'),
    arrow: ico('<path d="M5 19L19 5M10 5h9v9"/>'),
    text: ico('<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>'),
    num: ico('<circle cx="12" cy="12" r="8"/><path d="M10.5 9l2-1.2v8.2"/>'),
    blur: ico('<circle cx="7" cy="7" r="1.3"/><circle cx="12" cy="7" r="1.3"/><circle cx="17" cy="7" r="1.3"/><circle cx="7" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="17" cy="12" r="1.3"/><circle cx="7" cy="17" r="1.3"/><circle cx="12" cy="17" r="1.3"/><circle cx="17" cy="17" r="1.3"/>'),
    select: ico('<path d="M5 3.5l13 7.5-5.8 1.4L9.5 18z"/>'),
    shape: ico('<rect x="4" y="5" width="16" height="14" rx="2.5"/>'),
    mic: ico('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5"/>'),
    clip: ico('<rect x="7" y="4" width="10" height="4" rx="1.2"/><path d="M7 6H5.5A1.5 1.5 0 0 0 4 7.5v11A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 18.5 6H17"/>'),
    doc: ico('<path d="M7 3.5h7l4.5 4.5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15.5a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h6"/>'),
    slides: ico('<rect x="3.5" y="5" width="17" height="11.5" rx="1.5"/><path d="M12 16.5V20M8.5 20h7M7.5 12.5l3-3 2.5 2.5 3.5-3.5"/>'),
    mail: ico('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>'),
    folder: ico('<path d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7v.5z"/>'),
    pdf: ico('<path d="M7 3.5h7l4.5 4.5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15.5a1 1 0 0 1 1-1z"/><path d="M8.5 16.5c2-1 4.5-4.5 4-7-.6-2-2.5 3.5 2.5 5.5"/>'),
    help: ico('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9V14"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>'),
    download: ico('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>'),
    play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.2v9.6c0 .5.5.8.9.5l7.2-4.8a.6.6 0 0 0 0-1L5.9 2.7c-.4-.3-.9 0-.9.5z"/></svg>',
  };
  const LOGO = `<svg viewBox="0 0 64 64"><defs><linearGradient id="lgo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a76ff"/><stop offset="1" stop-color="#4e3ace"/></linearGradient>
    <linearGradient id="lgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#lgo)"/><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#lgs)"/>
    <path d="M17 48h30" stroke="#ffc846" stroke-width="7" stroke-linecap="round"/><path d="M20.5 37L42 15.5" stroke="#fff" stroke-width="9.5" stroke-linecap="round"/></svg>`;
  const CURSOR = `<svg class="cursor" data-r="cur" viewBox="0 0 24 24"><path d="M4 2.5l15 9.2-6.6 1.4 3.9 7.3-2.6 1.3-3.8-7.3L4.9 19z" fill="#fff" stroke="#14131c" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const CROSS = `<svg class="cursor cross" data-r="cross" viewBox="0 0 26 26"><g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M13 1v8M13 17v8M1 13h8M17 13h8"/></g><g stroke="#14131c" stroke-width="3.6" stroke-linecap="round" opacity=".35"><path d="M13 1v8M13 17v8M1 13h8M17 13h8"/></g><circle cx="13" cy="13" r="1.6" fill="#8a76ff"/></svg>`;
  const win = (cls, title, body, style) => `<div class="win ${cls}" ${style}><div class="bar"><i class="ico"></i>${title}<div class="ctl"><span>—</span><span>▢</span><span>✕</span></div></div><div class="body">${body}</div></div>`;
  const lines = (x, y, ws, gap = 14, extra = '') => ws.map((w, i) => `<div class="line abs" style="left:${x}px;top:${y + i * gap}px;width:${w}px;${extra}"></div>`).join('');
  const refs = root => { const r = {}; root.querySelectorAll('[data-r]').forEach(e => { const k = e.dataset.r; if (r[k]) { if (!Array.isArray(r[k])) r[k] = [r[k]]; r[k].push(e); } else r[k] = e; }); return r; };
  const arr = x => Array.isArray(x) ? x : (x ? [x] : []);

  // ══════════════════════════ 장면 ══════════════════════════
  const SCENES = [];

  // 1. 환영
  SCENES.push({
    id: 'welcome', chip: N_('시작'), dur: 6.5,
    title: N_('SnapMark에 오신 것을 환영합니다'),
    desc: N_('화면을 찍고, 설명을 그려 넣고, 녹화하고, 정리하는 일을 한 프로그램에서 합니다.\n주요 기능을 1분 안에 소개할게요.'),
    keys: [['←', '→', N_('장면 이동')], ['Space', N_('멈춤')], ['Esc', N_('닫기')]],
    build(root) {
      const feats = [['capture', _t('캡처')], ['pen', _t('주석')], ['layers', _t('레이어')], ['rec', _t('녹화')], ['lib', _t('라이브러리')], ['ai', _t('AI 도구')]];
      root.innerHTML = `<div class="wallpaper img" data-r="wp"></div>
        <div class="abs" data-r="orb" style="left:120px;top:60px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(138,118,255,.45),transparent 65%);filter:blur(10px)"></div>
        <div class="abs" data-r="orb" style="left:520px;top:120px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(40,200,210,.3),transparent 65%);filter:blur(12px)"></div>
        <div class="vignette"></div>
        <div class="abs" data-r="logo" style="left:404px;top:70px;width:92px;height:92px;filter:drop-shadow(0 18px 30px rgba(60,40,200,.55))">${LOGO}</div>
        <div class="abs" data-r="name" style="left:0;right:0;top:178px;text-align:center;font:700 46px/1 var(--font-display);color:#fff;letter-spacing:-.025em">SnapMark</div>
        <div class="abs" data-r="tag" style="left:0;right:0;top:236px;text-align:center;color:rgba(255,255,255,.78);font-size:15.5px;letter-spacing:.01em">${_t('찍고 · 그리고 · 녹화하고 · 정리하는 화면 도구')}</div>
        <div class="abs" style="left:0;right:0;top:292px;display:flex;justify-content:center;gap:10px">
          ${feats.map(([k, n]) => `<span class="pill" data-r="pill" style="position:relative">${I[k]}${n}</span>`).join('')}</div>`;
      const r = refs(root);
      return t => {
        css(r.wp, { transform: `scale(${1.08 - .06 * seg(t, 0, 6.5, E.lin)})` });
        arr(r.orb).forEach((o, i) => css(o, { transform: `translate(${Math.sin(t * .7 + i * 2) * 26}px, ${Math.cos(t * .6 + i) * 18}px)` }));
        const p = seg(t, .15, .95, E.back);
        css(r.logo, { opacity: clamp(p * 1.5), transform: `translateY(${(1 - p) * 26 + Math.sin(t * 1.6) * 3 * seg(t, 1, 2)}px) scale(${lerp(.55, 1, p)}) rotate(${(1 - p) * -12}deg)` });
        show(r.name, seg(t, .55, 1.25, E.out), 16);
        show(r.tag, seg(t, .95, 1.6, E.out), 12);
        arr(r.pill).forEach((el, i) => show(el, seg(t, 1.6 + i * .16, 2.15 + i * .16, E.back), 14, .8));
      };
    },
  });

  // 2. 영역 캡처
  SCENES.push({
    id: 'capture', chip: N_('캡처'), dur: 7.5, tryLabel: N_('캡처 해 보기'),
    title: N_('PrintScreen 한 번으로 캡처'),
    desc: N_('PrintScreen을 누르고 원하는 곳을 끌어 고르세요. 창 위에서 누르면 창 전체가 잡힙니다.\n캡처는 클립보드에 복사되고 라이브러리에 자동으로 보관됩니다.'),
    keys: [['PrtSc', N_('캡처 시작')], ['Ctrl', 'Shift', 'A', N_('다른 키로도')], ['Esc', N_('취소')]],
    build(root) {
      root.innerHTML = `<div class="wallpaper img"></div><div class="vignette"></div>
        ${win('', _t('여행 기록 — 블로그'), `
          <div class="abs" style="left:24px;top:14px;font:700 15px var(--font-display);color:#1d1c2b">${_t('호숫가에서 맞은 아침')}</div>
          <div class="abs" style="left:24px;top:36px;font-size:11px;color:#8a889c">${_t('2026년 10월 · 사진 6장')}</div>
          <div class="abs photo ph-landscape" style="left:24px;top:58px;width:300px;height:170px;border-radius:9px"></div>
          ${lines(344, 62, [190, 170, 186, 120, 176, 150, 182, 96], 16)}
          ${lines(24, 244, [500, 470, 300], 14)}`, 'style="left:120px;top:30px;width:560px;height:330px"')}
        <div class="key" data-r="key" style="left:726px;top:52px">PrtSc</div>
        <div class="abs" data-r="sel" style="left:138px;top:82px;width:0;height:0;border:1.5px solid #9a88ff;box-shadow:0 0 0 2000px rgba(8,8,20,.52);border-radius:2px;opacity:0">
          ${['left:-4px;top:-4px', 'right:-4px;top:-4px', 'left:-4px;bottom:-4px', 'right:-4px;bottom:-4px'].map(p => `<i class="abs" style="${p};width:7px;height:7px;background:#fff;border:1.5px solid #7c66fc;border-radius:2px"></i>`).join('')}
        </div>
        <div class="badge" data-r="size" style="opacity:0">0 × 0</div>
        <div class="abs photo ph-landscape" data-r="shot" style="opacity:0;border-radius:4px;box-shadow:0 12px 30px rgba(0,0,0,.45)"></div>
        <div class="flash" data-r="flash"></div>
        <div class="toast" data-r="toast" style="left:600px;top:340px;opacity:0"><div class="thumb photo ph-landscape"></div><div><b>${_t('캡처했습니다')}</b><small>${_t('클립보드에 복사 · 라이브러리에 저장')}</small></div></div>
        ${CURSOR}${CROSS}`;
      const r = refs(root);
      const x0 = 138, y0 = 82, W = 312, H = 182;
      return t => {
        // 키 누르기
        const down = t > .55 && t < .85;
        r.key.classList.toggle('down', down);
        css(r.key, { transform: `translateY(${down ? 3 : 0}px)` });
        // 커서: 화살표 → 십자
        const [ax, ay] = track(t, [[0, 520, 330], [.5, 560, 300]]);
        cursorAt(r.cur, ax, ay, t < .9 ? 1 : 0);
        const dim = seg(t, .9, 1.15) * (1 - seg(t, 3.1, 3.35));
        css(r.sel, { opacity: dim });
        const [cx, cy] = track(t, [[.9, 560, 300], [1.3, x0, y0], [1.45, x0, y0], [2.9, x0 + W, y0 + H]]);
        crossAt(r.cross, cx, cy, t >= .9 && t < 3.1 ? 1 : 0);
        const w = Math.max(0, cx - x0), h = Math.max(0, cy - y0);
        css(r.sel, { width: w + 'px', height: h + 'px' });
        r.size.textContent = `${Math.round(w * 2)} × ${Math.round(h * 2)}`;
        css(r.size, { left: (x0 + w - 76) + 'px', top: (y0 + h + 8) + 'px', opacity: t > 1.45 && t < 3.1 ? 1 : 0 });
        css(r.flash, { opacity: t > 2.95 && t < 3.4 ? .75 * (1 - Math.abs(t - 3.05) / .35) : 0 });
        // 잡은 그림이 알림으로 날아감
        const fp = seg(t, 3.2, 4.15);
        const tx = lerp(x0, 610, fp), ty = lerp(y0, 350, fp), tw = lerp(W, 64, fp), th = lerp(H, 42, fp);
        css(r.shot, { left: tx + 'px', top: ty + 'px', width: tw + 'px', height: th + 'px', opacity: t > 3.1 && t < 4.3 ? 1 : 0, borderRadius: lerp(2, 7, fp) + 'px' });
        const tp = seg(t, 4.0, 4.45, E.out) * (1 - seg(t, 6.9, 7.3));
        css(r.toast, { opacity: tp, transform: `translateX(${(1 - tp) * 30}px)` });
      };
    },
  });

  // 3. 자동 영역
  SCENES.push({
    id: 'smartarea', chip: N_('캡처'), dur: 7.5,
    title: N_('표·그림·창을 알아서 잡아요'),
    desc: N_('영역을 고를 때 마우스를 올리기만 하면 문서 속 표, 그림, 단추, 창 전체가 강조됩니다.\n누르면 그 부분만 정확히 캡처합니다.'),
    keys: [['Tab', N_('다음 후보')], [N_('클릭'), N_('그 영역 캡처')], [N_('끌기'), N_('직접 고르기')]],
    build(root) {
      const rows = [[_t('지역'), _t('매출'), _t('성장')], [_t('서울'), '1,240', '+12%'], [_t('부산'), '860', '+8%'], [_t('대구'), '540', '+5%'], [_t('광주'), '410', '+9%'], [_t('대전'), '390', '+4%']];
      const bars = [46, 70, 58, 92, 80, 110];
      root.innerHTML = `<div class="wallpaper img"></div><div class="vignette"></div>
        ${win('', _t('분기 보고서 — 문서'), `
          <div class="abs" style="left:24px;top:12px;font:700 14px var(--font-display)">${_t('3분기 지역별 실적')}</div>
          <div class="abs" style="left:24px;top:40px;width:280px;height:140px;border:1px solid #e1dfeb;border-radius:8px;overflow:hidden;font-size:11px">
            ${rows.map((rw, i) => `<div style="display:flex;height:${140 / 6}px;align-items:center;${i === 0 ? 'background:#f1effa;font-weight:600' : 'border-top:1px solid #efedf5'}">${rw.map((c, j) => `<span style="flex:${j ? 1 : 1.2};padding:0 12px;${j ? 'text-align:right' : ''};color:${j === 2 && i ? '#16a36a' : 'inherit'}">${c}</span>`).join('')}</div>`).join('')}
          </div>
          <div class="abs" style="left:324px;top:40px;width:250px;height:140px;border:1px solid #e1dfeb;border-radius:8px;background:#fcfcff">
            <div class="abs" style="left:12px;top:9px;font-size:10.5px;font-weight:600;color:#55536a">${_t('월별 방문자')}</div>
            <svg class="abs" style="left:14px;top:28px" width="222" height="100">${bars.map((b, i) => `<rect data-r="bar" x="${8 + i * 36}" y="${100 - b * .85}" width="22" height="${b * .85}" rx="4" fill="${i === 5 ? '#7c66fc' : '#b9aefc'}"/>`).join('')}</svg>
          </div>
          <div class="abs photo ph-city" style="left:24px;top:198px;width:200px;height:104px;border-radius:8px"></div>
          ${lines(244, 204, [320, 290, 312, 250, 300, 180], 15)}`, 'style="left:90px;top:30px;width:600px;height:350px"')}
        <div class="glass" style="left:712px;top:96px;width:150px;padding:14px 14px 10px">
          <div style="font-size:11px;color:#a9a7bd;margin-bottom:8px;font-weight:600">${_t('자동으로 찾은 영역')}</div>
          ${[_t('표'), _t('그림'), _t('사진'), _t('창')].map(n => `<div data-r="opt" style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:7px;font-size:12.5px;margin-bottom:2px"><i style="width:8px;height:8px;border-radius:2px;background:#8a76ff"></i>${n}</div>`).join('')}
        </div>
        <div class="abs" data-r="hl" style="border:2px solid #8a76ff;background:rgba(124,102,252,.12);border-radius:7px;box-shadow:0 0 0 4px rgba(124,102,252,.18),0 0 24px rgba(124,102,252,.35);opacity:0"><span class="badge" data-r="hlb" style="left:-2px;top:-24px">${_t('표')}</span></div>
        <div class="flash" data-r="flash"></div>
        <div class="toast" data-r="toast" style="left:250px;top:360px;opacity:0"><span style="color:#3ccf8e;width:20px;display:grid">${I.check}</span><div><b>${_t('그림 영역만 캡처했습니다')}</b><small>${_t('테두리에 딱 맞게 잘렸어요')}</small></div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      // 대상: 표, 사진, 창, 그림 (무대 좌표)
      const T = [[114, 100, 280, 140, _t('표'), 0], [114, 258, 200, 104, _t('사진'), 2], [90, 30, 600, 350, _t('창'), 3], [414, 100, 250, 140, _t('그림'), 1]];
      const at = [[.4, 0], [2.0, 1], [3.4, 2], [4.8, 3]];
      return t => {
        arr(r.bar).forEach((b, i) => { const p = seg(t, .1 + i * .08, .7 + i * .08, E.out); b.style.transform = `scaleY(${p})`; b.style.transformOrigin = '0 100px'; b.style.transformBox = 'view-box'; });
        let k = 0; for (let i = 0; i < at.length; i++) if (t >= at[i][0]) k = i;
        const prev = T[Math.max(0, k - 1)], cur = T[k];
        const p = k === 0 ? 1 : seg(t, at[k][0], at[k][0] + .45);
        const [x, y, w, h] = [0, 1, 2, 3].map(j => lerp(prev[j], cur[j], p));
        css(r.hl, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', opacity: seg(t, .4, .7) * (1 - seg(t, 6.0, 6.4)) });
        r.hlb.textContent = `${p > .5 ? cur[4] : prev[4]}  ${Math.round(w * 2)}×${Math.round(h * 2)}`;
        arr(r.opt).forEach((o, i) => css(o, { background: i === (p > .5 ? cur[5] : prev[5]) && t > .4 ? 'rgba(124,102,252,.28)' : 'transparent' }));
        const [mx, my] = track(t, [[0, 640, 380], [.4, 260, 160], [1.8, 270, 175], [2.2, 210, 300], [3.2, 220, 305], [3.6, 380, 44], [4.6, 400, 46], [5.1, 520, 180], [6.4, 525, 185]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, 5.35, mx, my);
        css(r.flash, { opacity: t > 5.4 && t < 5.8 ? .6 * (1 - Math.abs(t - 5.5) / .3) : 0 });
        const tp = seg(t, 5.7, 6.1, E.out) * (1 - seg(t, 7.0, 7.4));
        css(r.toast, { opacity: tp, transform: `translateY(${(1 - tp) * 14}px)` });
      };
    },
  });

  // 4. 주석
  SCENES.push({
    id: 'annotate', tryLabel: N_('연습 시작'), chip: N_('편집'), dur: 8.5,
    title: N_('화살표·글자·번호로 설명하기'),
    desc: N_('왼쪽 도구에서 화살표, 텍스트, 단계 번호, 흐림을 골라 그리세요.\n그린 것은 언제든 옮기고 색·두께를 바꿀 수 있고, Ctrl+Z로 되돌립니다.'),
    keys: [['A', N_('화살표')], ['T', N_('텍스트')], ['S', N_('단계 번호')], ['B', N_('흐림')], ['Ctrl', 'Z', N_('되돌리기')]],
    build(root) {
      const tools = ['select', 'arrow', 'text', 'num', 'blur', 'shape'];
      root.innerHTML = `<div class="abs" style="inset:0;background:linear-gradient(135deg,#191927,#11111a)"></div>
        ${win('dark', _t('SnapMark 편집기'), `
          <div class="abs" style="left:0;top:0;bottom:0;width:52px;background:#1a1a23;border-right:1px solid #2c2c3a;padding-top:10px">
            ${tools.map(k => `<div data-r="tool" style="width:36px;height:36px;margin:0 auto 6px;border-radius:9px;display:grid;place-items:center;color:#b4b2c8"><span style="width:19px;height:19px;display:grid">${I[k]}</span></div>`).join('')}
          </div>
          <div class="abs" style="left:52px;right:118px;top:0;bottom:0;background:#14141c;background-image:radial-gradient(#262634 1px,transparent 1px);background-size:18px 18px"></div>
          <div class="abs" style="right:0;top:0;bottom:0;width:118px;background:#1a1a23;border-left:1px solid #2c2c3a;padding:14px 12px;font-size:11px;color:#a9a7bd">
            <div style="margin-bottom:8px;font-weight:600">${_t('색')}</div>
            <div style="display:grid;grid-template-columns:repeat(4,18px);gap:6px;margin-bottom:16px">${['#ff4d5e', '#ffc846', '#3ccf8e', '#5b8cff', '#8a76ff', '#ffffff', '#14131c', '#ff8a3d'].map((c, i) => `<i data-r="sw" style="width:18px;height:18px;border-radius:50%;background:${c};box-shadow:0 0 0 ${i === 0 ? 2 : 1}px ${i === 0 ? '#fff' : 'rgba(255,255,255,.15)'}"></i>`).join('')}</div>
            <div style="margin-bottom:8px;font-weight:600">${_t('두께')}</div>
            <div style="height:4px;border-radius:2px;background:#33334a;position:relative;margin-bottom:16px"><i style="position:absolute;left:0;width:55%;height:100%;border-radius:2px;background:#8a76ff"></i><i style="position:absolute;left:52%;top:-5px;width:14px;height:14px;border-radius:50%;background:#fff"></i></div>
            <div style="margin-bottom:8px;font-weight:600">${_t('그림자')}</div>
            <div style="width:30px;height:16px;border-radius:9px;background:#8a76ff;position:relative"><i style="position:absolute;right:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff"></i></div>
          </div>`, 'style="left:40px;top:18px;width:820px;height:384px"')}
        <div class="abs" data-r="card" style="left:128px;top:74px;width:566px;height:306px;border-radius:10px;background:#fff;color:#1d1c2b;box-shadow:0 12px 34px rgba(0,0,0,.4);overflow:hidden">
          <div style="height:44px;display:flex;align-items:center;padding:0 22px;font:700 14px var(--font-display);border-bottom:1px solid #eeedf4">${_t('계정 설정')}</div>
          <div class="abs" style="left:30px;top:62px;font-size:11px;color:#6c6a80">${_t('이름')}</div>
          <div class="abs" style="left:30px;top:80px;width:300px;height:32px;border:1px solid #dddbe8;border-radius:7px;padding:8px 10px;font-size:12px">${_t('김하늘')}</div>
          <div class="abs" style="left:30px;top:126px;font-size:11px;color:#6c6a80">${_t('이메일')}</div>
          <div class="abs" style="left:30px;top:144px;width:300px;height:32px;border:1px solid #dddbe8;border-radius:7px;padding:8px 10px;font-size:12px;overflow:hidden"><span data-r="mail" style="display:inline-block">haneul.kim@example.com</span></div>
          <div class="abs" style="left:30px;top:200px;display:flex;align-items:center;gap:10px;font-size:12px"><span style="width:34px;height:19px;border-radius:10px;background:#7c66fc;position:relative"><i style="position:absolute;right:2px;top:2px;width:15px;height:15px;border-radius:50%;background:#fff"></i></span>${_t('새 소식 알림 받기')}</div>
          <div class="abs" style="left:398px;top:250px;width:128px;height:34px;border-radius:8px;background:#2f6bff;color:#fff;display:grid;place-items:center;font-size:12.5px;font-weight:600">${_t('저장')}</div>
          <svg class="abs" style="left:0;top:0" width="566" height="306" overflow="visible">
            <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4d5e"/></marker></defs>
            <path data-r="arrow" d="M452 128 C 470 170, 474 200, 464 244" stroke="#ff4d5e" stroke-width="5" fill="none" stroke-linecap="round" marker-end="url(#ah)" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))"/>
            <rect data-r="blurSel" x="28" y="142" width="304" height="36" rx="7" fill="none" stroke="#8a76ff" stroke-width="1.5" stroke-dasharray="5 4"/>
          </svg>
          <div class="abs" data-r="call" style="left:362px;top:84px;min-width:150px;padding:9px 13px;border-radius:10px;background:#ffc846;color:#2a2200;font-size:12.5px;font-weight:600;box-shadow:0 6px 16px rgba(0,0,0,.2)"><span data-r="callT"></span><i data-r="caret" style="display:inline-block;width:1.5px;height:14px;background:#2a2200;vertical-align:-2px;margin-left:1px"></i></div>
          ${[[340, 84, 1], [340, 148, 2], [240, 199, 3]].map(([x, y, n]) => `<div class="abs" data-r="stepn" style="left:${x}px;top:${y}px;width:26px;height:26px;border-radius:50%;background:#ff4d5e;color:#fff;display:grid;place-items:center;font:700 13px var(--font);box-shadow:0 3px 8px rgba(255,77,94,.45)">${n}</div>`).join('')}
        </div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const tools2 = arr(r.tool);
      const arrowLen = r.arrow.getTotalLength ? r.arrow.getTotalLength() : 140;
      r.arrow.style.strokeDasharray = arrowLen;
      const ox = 128, oy = 74; // 카드 원점
      const toolY = i => 18 + 30 + 10 + i * 42 + 18;
      return t => {
        // 현재 도구
        const active = t < .3 ? 0 : t < 1.9 ? 1 : t < 3.5 ? 2 : t < 4.9 ? 3 : t < 6.4 ? 4 : 0;
        tools2.forEach((el, i) => css(el, { background: i === active ? 'linear-gradient(180deg,#8a76ff,#6c55f2)' : 'transparent', color: i === active ? '#fff' : '#b4b2c8' }));
        // 화살표
        const ap = seg(t, .75, 1.6);
        css(r.arrow, { strokeDashoffset: arrowLen * (1 - ap), opacity: ap > 0 ? 1 : 0 });
        r.arrow.setAttribute('marker-end', ap > .97 ? 'url(#ah)' : '');
        // 말풍선 글자
        const cp = seg(t, 2.05, 2.25, E.back);
        css(r.call, { opacity: cp, transform: `scale(${lerp(.7, 1, cp)})`, transformOrigin: '0 50%' });
        r.callT.textContent = typed(_t('여기를 눌러 저장하세요'), seg(t, 2.25, 3.2, E.lin));
        css(r.caret, { opacity: t > 2.2 && t < 3.6 && Math.floor(t * 3) % 2 === 0 ? 1 : 0 });
        // 단계 번호
        arr(r.stepn).forEach((el, i) => { const p = seg(t, 3.7 + i * .38, 4.0 + i * .38, E.back); css(el, { opacity: clamp(p * 2), transform: `scale(${p})` }); });
        // 흐림
        const bs = seg(t, 5.1, 5.45);
        css(r.blurSel, { opacity: bs * (1 - seg(t, 5.9, 6.1)) });
        css(r.mail, { filter: `blur(${seg(t, 5.5, 5.95) * 4.5}px)` });
        // 커서
        const [mx, my] = track(t, [[0, 600, 360], [.4, 66, toolY(1)], [.7, 66, toolY(1)], [.75, ox + 452, oy + 128], [1.6, ox + 464, oy + 242],
          [1.85, 66, toolY(2)], [2.0, ox + 372, oy + 100], [3.3, ox + 380, oy + 110], [3.55, 66, toolY(3)], [3.7, ox + 352, oy + 96], [4.08, ox + 352, oy + 160], [4.46, ox + 252, oy + 211],
          [4.9, 66, toolY(4)], [5.1, ox + 28, oy + 142], [5.45, ox + 332, oy + 178], [6.5, 600, 360]]);
        cursorAt(r.cur, mx, my);
        const clicks = [.6, 1.85, 3.55, 3.72, 4.1, 4.48, 4.9];
        let lastClick = -9; for (const c of clicks) if (t >= c) lastClick = c;
        ripple(r.rip, t, lastClick, mx, my);
      };
    },
  });

  // 5. 레이어
  SCENES.push({
    id: 'layers', tryLabel: N_('연습 시작'), chip: N_('편집'), dur: 7.8,
    title: N_('레이어로 나눠 편집'),
    desc: N_('배경 위에 레이어를 쌓아 따로 고치고, 숨기고, 잠그고, 불투명도와 혼합 방식을 바꿀 수 있습니다.\n레이어 패널은 오른쪽 속성 패널 아래에 있어요.'),
    keys: [['Ctrl', 'Shift', 'N', N_('새 레이어')], ['Ctrl', 'J', N_('복제')], ['Ctrl', 'E', N_('아래와 병합')]],
    build(root) {
      const L = [
        [_t('글자'), `<div class="abs" style="left:176px;top:28px;padding:8px 12px;border-radius:9px;background:#ffc846;color:#2a2200;font:700 15px var(--font);white-space:nowrap">${_t('전망대에서 본 일출')}</div>`],
        [_t('도형'), `<svg class="abs" style="left:0;top:0" width="300" height="190"><ellipse cx="96" cy="74" rx="46" ry="32" fill="none" stroke="#ff4d5e" stroke-width="5"/><path d="M150 120 L 118 96" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/><path d="M114 108 L 116 92 L 131 96" fill="none" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`],
        [_t('배경'), `<div class="abs photo ph-landscape" style="inset:0"></div>`],
      ];
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(90% 90% at 30% 40%,#25204d,#0f0f18)"></div>
        <div class="abs" style="left:60px;top:20px;width:520px;height:380px;perspective:1300px">
          <div data-r="stack" style="position:absolute;left:110px;top:95px;width:300px;height:190px;transform-style:preserve-3d">
            ${L.slice().reverse().map(([n, body]) => `<div data-r="L" style="position:absolute;inset:0;border-radius:10px;overflow:hidden;${n === _t('배경') ? '' : 'background:rgba(255,255,255,.04);'}box-shadow:0 0 0 1.5px rgba(160,145,255,.75),0 20px 40px rgba(0,0,0,.35)">${body}<span data-r="Ln" style="position:absolute;right:8px;bottom:8px;padding:2px 8px;border-radius:6px;background:rgba(20,20,30,.75);color:#fff;font-size:11px;font-weight:600">${n}</span></div>`).join('')}
          </div>
        </div>
        <div class="glass" style="left:600px;top:62px;width:250px;padding:12px">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin:0 4px 10px">${_t('레이어')}<span style="color:#a9a7bd;font-weight:500">3</span></div>
          ${L.map(([n], i) => `<div data-r="row" style="display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:8px;font-size:12.5px;margin-bottom:3px">
             <span data-r="eye" style="width:17px;height:17px;display:grid;color:#cfcde0">${I.eye}</span>
             <span style="width:40px;height:26px;border-radius:5px;${i === 2 ? '' : 'background:#fff;'}overflow:hidden;position:relative" class="${i === 2 ? 'photo ph-landscape' : 'checker'}">${i === 1 ? '<i style="position:absolute;left:9px;top:5px;width:16px;height:12px;border:2px solid #ff4d5e;border-radius:50%"></i>' : i === 0 ? '<i style="position:absolute;left:12px;top:9px;width:20px;height:7px;border-radius:2px;background:#ffc846"></i>' : ''}</span>${n}</div>`).join('')}
          <div style="border-top:1px solid rgba(255,255,255,.08);margin:10px 4px 0;padding-top:12px;font-size:11.5px;color:#b9b7cc">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">${_t('불투명도')}<b data-r="opv" style="color:#fff;font-weight:600">100%</b></div>
            <div style="height:4px;border-radius:2px;background:#3a3a52;position:relative"><i data-r="opf" style="position:absolute;left:0;height:100%;border-radius:2px;background:#8a76ff;width:100%"></i><i data-r="opk" style="position:absolute;top:-6px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#fff;left:100%;box-shadow:0 2px 6px rgba(0,0,0,.4)"></i></div>
            <div style="display:flex;justify-content:space-between;margin-top:14px">${_t('혼합 방식')}<span style="color:#fff">${_t('표준')}</span></div>
          </div>
        </div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const layers = arr(r.L); // 0=배경(아래) 1=도형 2=글자
      const eyes = arr(r.eye), rows = arr(r.row);
      return t => {
        const spread = seg(t, .3, 1.4) * (1 - seg(t, 5.6, 6.5));
        const flat = seg(t, 5.6, 6.6);
        css(r.stack, { transform: `rotateX(${lerp(56, 0, flat)}deg) rotateZ(${lerp(-36, 0, flat)}deg) scale(${lerp(1, 1.18, flat)})` });
        const hidden = t > 2.15 && t < 3.15;
        const op = Math.round(track(t, [[3.55, 100], [4.4, 40], [4.9, 40], [5.3, 100]])[0]);
        layers.forEach((el, i) => css(el, {
          transform: `translateZ(${i * 78 * spread}px)`,
          opacity: i === 1 ? (hidden ? .08 : 1) : i === 2 ? op / 100 : 1,
          transition: 'opacity .25s',
        }));
        arr(r.Ln).forEach(el => css(el, { opacity: 1 - flat }));
        eyes[1].innerHTML = hidden ? I.eyeOff : I.eye;
        css(eyes[1], { color: hidden ? '#6f6d85' : '#cfcde0' });
        const sel = t < 3.4 ? 1 : 0;
        rows.forEach((el, i) => css(el, { background: i === sel ? 'rgba(124,102,252,.3)' : 'transparent' }));
        r.opv.textContent = op + '%';
        css(r.opf, { width: op + '%' }); css(r.opk, { left: op + '%' });
        const eyeX = 600 + 12 + 8 + 8, eyeY = 62 + 12 + 26 + 1 * 39 + 16;
        const sliderY = 62 + 12 + 26 + 3 * 39 + 46, sx = v => 600 + 16 + (250 - 32) * v / 100;
        const [mx, my] = track(t, [[0, 520, 380], [1.6, eyeX + 40, eyeY + 30], [2.0, eyeX, eyeY], [3.0, eyeX, eyeY], [3.35, 600 + 80, 62 + 12 + 26 + 16], [3.5, sx(100), sliderY], [4.4, sx(40), sliderY], [4.9, sx(40), sliderY], [5.3, sx(100), sliderY], [6.2, 560, 380]]);
        cursorAt(r.cur, mx, my);
        let lc = -9; for (const c of [2.05, 3.05, 3.38]) if (t >= c) lc = c;
        ripple(r.rip, t, lc, mx, my);
      };
    },
  });

  // 6. 녹화
  SCENES.push({
    id: 'record', chip: N_('녹화'), dur: 8.5, tryLabel: N_('캡처 창 열기'),
    title: N_('화면 녹화와 GIF'),
    desc: N_('Ctrl+Shift+R로 영역을 골라 녹화합니다. 마이크·시스템 소리·웹캠을 함께 담고, 녹화 중에 화면에 그릴 수도 있어요.\n끝나면 편집기에서 자르고 MP4나 GIF로 내보냅니다.'),
    keys: [['Ctrl', 'Shift', 'R', N_('녹화')], ['F9', N_('일시 정지')], ['F10', N_('끝내기')]],
    build(root) {
      root.innerHTML = `<div class="wallpaper img"></div><div class="vignette"></div>
        ${win('', _t('제품 소개 — 슬라이드'), `
          <div class="abs" style="left:0;top:0;right:0;bottom:0;background:linear-gradient(135deg,#fbfbff,#eef0fb)"></div>
          <div class="abs" style="left:34px;top:30px;font:700 22px/1.25 var(--font-display);color:#1d1c2b">${_t('하루를 바꾸는')}<br>${_t('작은 머그컵')}</div>
          <div class="abs" style="left:36px;top:96px;font-size:12px;color:#6c6a80">${_t('보온 6시간 · 무게 280g · 4가지 색')}</div>
          <div class="abs" style="left:34px;top:140px;width:220px;height:110px;border-radius:10px;background:#fff;box-shadow:0 4px 14px rgba(40,30,90,.08);padding:12px">
            <div style="font-size:10.5px;font-weight:600;color:#55536a;margin-bottom:6px">${_t('만족도')}</div>
            ${[[_t('디자인'), 92], [_t('보온'), 86], [_t('무게'), 74]].map(([n, v]) => `<div style="display:flex;align-items:center;gap:8px;font-size:10.5px;margin:7px 0"><span style="width:34px;color:#6c6a80">${n}</span><span style="flex:1;height:7px;border-radius:4px;background:#eceaf5;overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:linear-gradient(90deg,#8a76ff,#5b8cff)"></i></span></div>`).join('')}
          </div>
          <div class="abs photo ph-product" style="right:30px;top:26px;width:230px;height:230px;border-radius:14px"></div>`, 'style="left:110px;top:34px;width:560px;height:316px"')}
        <svg class="abs" style="left:0;top:0;pointer-events:none" width="900" height="420">
          <rect data-r="frame" x="102" y="26" width="576" height="332" rx="6" fill="none" stroke="#ff4d5e" stroke-width="2.5" stroke-dasharray="10 7"/>
          <path data-r="ink" d="M150 228 C 140 175, 220 160, 300 172 C 368 182, 380 262, 300 290 C 230 312, 150 290, 156 236" fill="none" stroke="#ffc846" stroke-width="5" stroke-linecap="round"/>
        </svg>
        <div class="abs" data-r="count" style="left:0;right:0;top:140px;text-align:center;font:700 96px/1 var(--font-display);color:#fff;text-shadow:0 10px 40px rgba(0,0,0,.5)"></div>
        <div class="glass" data-r="hud" style="left:262px;top:368px;width:376px;height:42px;border-radius:21px;display:flex;align-items:center;gap:12px;padding:0 8px 0 16px;font-size:12.5px">
          <i data-r="dot" style="width:10px;height:10px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 0 4px rgba(255,77,94,.25)"></i><b style="font-weight:600">${_t('녹화 중')}</b>
          <span data-r="time" style="font-variant-numeric:tabular-nums;color:#d8d6ea;width:38px">00:00</span>
          <span style="width:16px;height:16px;display:grid;color:#cfcde0">${I.mic}</span>
          <span style="display:flex;gap:2px;align-items:center;height:18px">${Array.from({ length: 9 }, () => '<i data-r="wave" style="width:3px;border-radius:2px;background:#3ccf8e;height:4px"></i>').join('')}</span>
          <span style="margin-left:auto;display:flex;gap:6px"><i style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.1);display:grid;place-items:center;font-style:normal;font-size:10px">❚❚</i><i data-r="stop" style="width:28px;height:28px;border-radius:50%;background:#ff4d5e;display:grid;place-items:center"><i style="width:10px;height:10px;border-radius:2px;background:#fff"></i></i></span>
        </div>
        <div class="abs" data-r="cam" style="left:706px;top:222px;width:124px;height:124px;border-radius:50%;padding:4px;background:conic-gradient(from 0deg,#8a76ff,#5b8cff,#3ccf8e,#8a76ff);box-shadow:0 14px 34px rgba(0,0,0,.45)"><div class="photo ph-portrait" style="width:100%;height:100%;border-radius:50%;border:3px solid #15151f"></div></div>
        <div class="abs" data-r="halo" style="width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:radial-gradient(circle,rgba(255,200,70,.55),rgba(255,200,70,0) 70%)"></div>
        <div class="abs" data-r="outs" style="left:704px;top:56px;display:flex;flex-direction:column;gap:8px">
          <span class="pill" style="position:relative;background:rgba(60,207,142,.18);color:#c9ffe5">${I.check}${_t('MP4로 저장')}</span>
          <span class="pill" style="position:relative">${I.download}${_t('GIF로 내보내기')}</span></div>
        <span class="ripple" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const inkLen = r.ink.getTotalLength ? r.ink.getTotalLength() : 600;
      r.ink.style.strokeDasharray = inkLen;
      const waves = arr(r.wave);
      return t => {
        const n = t < .35 ? 3 : t < .7 ? 2 : t < 1.05 ? 1 : 0;
        r.count.textContent = n ? String(n) : '';
        const cp = (t % .35) / .35;
        css(r.count, { opacity: n ? 1 - cp * .6 : 0, transform: `scale(${1.3 - cp * .3})` });
        const rec = t >= 1.05 && t < 6.6;
        css(r.frame, { opacity: rec ? 1 : t >= 6.6 ? 1 - seg(t, 6.6, 6.9) : 0, strokeDashoffset: -t * 34 });
        show(r.hud, seg(t, 1.0, 1.35, E.out) * (1 - seg(t, 6.7, 7.0)), 14);
        css(r.dot, { opacity: .55 + .45 * Math.abs(Math.sin(t * 3)) });
        const secs = Math.max(0, Math.floor((t - 1.05) * 1.6));
        r.time.textContent = `00:${String(Math.min(secs, 59)).padStart(2, '0')}`;
        waves.forEach((w, i) => css(w, { height: (4 + Math.abs(Math.sin(t * 7 + i * 1.3) * Math.cos(t * 3.1 + i)) * 14 * (rec ? 1 : .2)) + 'px' }));
        const cam = seg(t, 1.2, 1.7, E.back) * (1 - seg(t, 6.8, 7.1));
        css(r.cam, { opacity: clamp(cam * 2), transform: `scale(${cam}) rotate(${t * 20}deg)` });
        r.cam.firstElementChild.style.transform = `rotate(${-t * 20}deg)`;
        css(r.ink, { strokeDashoffset: inkLen * (1 - seg(t, 3.8, 5.0)), opacity: t < 6.6 ? 1 : 1 - seg(t, 6.6, 6.9) });
        const [mx, my] = track(t, [[0, 600, 300], [1.4, 520, 200], [2.2, 360, 120], [2.6, 360, 120], [3.4, 470, 250], [3.8, 150, 228], [5.0, 158, 234], [5.8, 600, 300], [6.3, 618, 389], [8, 618, 389]]);
        cursorAt(r.cur, mx, my, t > 1.05 ? 1 : 0);
        css(r.halo, { left: mx + 'px', top: my + 'px', opacity: rec ? .95 : 0 });
        let lc = -9; for (const c of [2.4, 3.4, 6.35]) if (t >= c) lc = c;
        ripple(r.rip, t, lc, mx, my);
        show(r.outs, seg(t, 6.9, 7.35, E.out), 12);
      };
    },
  });

  // 7. 단계 캡처
  SCENES.push({
    id: 'steps', chip: N_('설명서'), dur: 8.5,
    title: N_('따라 하기 설명서를 자동으로'),
    desc: N_('Ctrl+Shift+G로 단계 캡처를 시작하고 평소처럼 클릭하세요. 클릭마다 화면과 설명이 단계로 쌓입니다.\n끝나면 프레젠테이션·웹 문서·Markdown 설명서로 내보냅니다.'),
    keys: [['Ctrl', 'Shift', 'G', N_('단계 캡처')], [N_('클릭'), N_('한 단계 기록')]],
    build(root) {
      const clicks = [[124, 122, _t('‘일반’ 메뉴 클릭')], [352, 196, _t('‘자동 저장’ 켜기')], [420, 330, _t('‘확인’ 클릭')]];
      root.innerHTML = `<div class="abs" style="inset:0;background:linear-gradient(135deg,#1b1838,#0f1424)"></div>
        ${win('', _t('환경 설정'), `
          <div class="abs" style="left:0;top:0;bottom:0;width:130px;background:#f4f3f9;border-right:1px solid #e6e4ef;padding:12px 8px">
            ${[_t('일반'), _t('단축키'), _t('저장'), _t('고급')].map((n, i) => `<div data-r="side" style="padding:8px 12px;border-radius:7px;font-size:12px;margin-bottom:2px">${n}</div>`).join('')}
          </div>
          <div class="abs" style="left:152px;top:16px;font:700 14px var(--font-display)">${_t('일반')}</div>
          ${[_t('시작할 때 열기'), _t('자동 저장'), _t('저장 위치 묻기')].map((n, i) => `<div class="abs" style="left:152px;top:${54 + i * 44}px;width:270px;display:flex;align-items:center;justify-content:space-between;font-size:12px">${n}<span data-r="tg" style="width:36px;height:20px;border-radius:11px;background:${i === 0 ? '#7c66fc' : '#d6d4e2'};position:relative;transition:background .2s"><i data-r="tgk" style="position:absolute;top:2px;left:${i === 0 ? 18 : 2}px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s;box-shadow:0 1px 3px rgba(0,0,0,.2)"></i></span></div>`).join('')}
          ${lines(152, 196, [240, 200, 226], 14)}
          <div class="abs" style="right:16px;bottom:14px;display:flex;gap:8px"><span style="padding:7px 16px;border-radius:7px;border:1px solid #dddbe8;font-size:12px">${_t('취소')}</span><span style="padding:7px 18px;border-radius:7px;background:#2f6bff;color:#fff;font-size:12px;font-weight:600">${_t('확인')}</span></div>`, 'style="left:36px;top:40px;width:460px;height:320px"')}
        ${clicks.map(([x, y], i) => `<div class="abs" data-r="pin" style="left:${x - 13}px;top:${y - 13}px;width:26px;height:26px;border-radius:50%;background:#7c66fc;color:#fff;display:grid;place-items:center;font:700 12.5px var(--font);box-shadow:0 0 0 4px rgba(124,102,252,.3),0 4px 10px rgba(0,0,0,.35);z-index:5">${i + 1}</div>`).join('')}
        <div class="win dark" style="left:528px;top:40px;width:340px;height:340px"><div class="bar"><span style="color:#ff4d5e">●</span>${_t('단계 기록')} <span data-r="cnt" style="color:#8a88a0">(0)</span><div class="ctl"><span>✕</span></div></div>
          <div class="body" style="padding:12px">
            ${clicks.map(([, , txt], i) => `<div data-r="card" style="display:flex;gap:12px;align-items:center;padding:10px;border-radius:10px;background:#262634;margin-bottom:8px;box-shadow:0 0 0 1px rgba(255,255,255,.05)">
              <span style="width:24px;height:24px;border-radius:50%;background:#7c66fc;display:grid;place-items:center;font:700 12px var(--font);flex:none">${i + 1}</span>
              <span style="width:74px;height:46px;border-radius:6px;background:#fbfbfe;flex:none;position:relative;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;width:20px;background:#f1f0f7"></i><i style="position:absolute;left:${[6, 40, 50][i]}px;top:${[10, 18, 32][i]}px;width:12px;height:12px;border-radius:50%;border:2px solid #7c66fc"></i></span>
              <span style="font-size:12.5px;line-height:1.4">${txt}<br><small style="color:#8a88a0">${_t('환경 설정 창')}</small></span></div>`).join('')}
            <div data-r="exp" style="position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:6px">
              ${[['slides', _t('프레젠테이션')], ['doc', _t('웹 문서')], ['text', 'Markdown']].map(([k, n], i) => `<span data-r="eb" style="flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:34px;border-radius:8px;background:${i === 0 ? 'linear-gradient(180deg,#8a76ff,#6c55f2)' : '#2c2c3c'};font-size:11.5px"><span style="width:15px;height:15px;display:grid">${I[k]}</span>${n}</span>`).join('')}
            </div>
          </div></div>
        <div class="toast" data-r="toast" style="left:560px;top:356px;opacity:0"><span style="color:#3ccf8e;width:20px;display:grid">${I.check}</span><div><b>${_t('설명서를 만들었습니다')}</b><small>${_t('단계 3개 · 그림과 설명 포함')}</small></div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const ct = [1.0, 2.5, 4.0];
      return t => {
        const [mx, my] = track(t, [[0, 300, 380], [.9, clicks[0][0], clicks[0][1]], [1.6, clicks[0][0], clicks[0][1]], [2.4, clicks[1][0], clicks[1][1]], [3.1, clicks[1][0], clicks[1][1]], [3.9, clicks[2][0], clicks[2][1]], [4.6, clicks[2][0], clicks[2][1]], [5.6, 600, 334], [8.5, 600, 334]]);
        cursorAt(r.cur, mx, my);
        let lc = -9; for (const c of [...ct, 5.75]) if (t >= c) lc = c;
        ripple(r.rip, t, lc, mx, my);
        arr(r.pin).forEach((el, i) => { const p = seg(t, ct[i] + .05, ct[i] + .4, E.back); css(el, { opacity: clamp(p * 2), transform: `scale(${p})` }); });
        arr(r.card).forEach((el, i) => { const p = seg(t, ct[i] + .3, ct[i] + .75, E.out); css(el, { opacity: p, transform: `translateX(${(1 - p) * 40}px)` }); });
        r.cnt.textContent = `(${ct.filter(c => t >= c + .3).length})`;
        arr(r.side).forEach((el, i) => css(el, { background: i === 0 && t >= ct[0] ? 'rgba(124,102,252,.16)' : 'transparent', color: i === 0 && t >= ct[0] ? '#5a44e0' : 'inherit', fontWeight: i === 0 && t >= ct[0] ? 600 : 400 }));
        const on = t >= ct[1];
        const tg = arr(r.tg)[1], tk = arr(r.tgk)[1];
        css(tg, { background: on ? '#7c66fc' : '#d6d4e2' }); css(tk, { left: (on ? 18 : 2) + 'px' });
        show(r.exp, seg(t, 4.8, 5.2, E.out), 10);
        css(arr(r.eb)[0], { transform: `scale(${t > 5.75 && t < 5.95 ? .96 : 1})` });
        const tp = seg(t, 6.0, 6.4, E.out) * (1 - seg(t, 8.1, 8.5));
        css(r.toast, { opacity: tp, transform: `translateY(${(1 - tp) * 14}px)` });
      };
    },
  });

  // 8. 라이브러리
  SCENES.push({
    id: 'library', chip: N_('정리'), dur: 8, tryLabel: N_('라이브러리 열기'),
    title: N_('라이브러리에 모두 보관'),
    desc: N_('모든 캡처와 녹화가 날짜별로 자동 보관됩니다. 이름·태그·그림 속 글자로 검색하고,\n여러 개를 골라 PDF로 묶거나 한 번에 내보낼 수 있습니다.'),
    keys: [['Ctrl', 'F', N_('검색')], ['Ctrl', N_('클릭'), N_('여러 개 선택')]],
    build(root) {
      const items = [['ph-landscape', _t('산과 호수'), _t('#여행'), 1], ['ui', _t('분기 보고서'), _t('#업무'), 0], ['ph-city', _t('저녁 거리'), _t('#여행'), 1], ['ph-product', _t('머그컵 사진'), _t('#제품'), 0],
        ['video', _t('설치 안내 녹화'), _t('#업무'), 0], ['ph-food', _t('브런치'), _t('#여행'), 1], ['ph-team', _t('팀 회의'), _t('#업무'), 0], ['ph-portrait', _t('프로필'), _t('#개인'), 0]];
      const thumb = k => k === 'ui' ? `<div style="position:absolute;inset:0;background:#fbfbfe">${lines(10, 12, [80, 100, 60, 90, 70], 11, 'height:5px')}</div>`
        : k === 'video' ? `<div style="position:absolute;inset:0;background:linear-gradient(135deg,#2b2b40,#14141f);display:grid;place-items:center"><span style="width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center;color:#14131c;padding-left:3px"><span style="width:12px;height:12px;display:grid">${I.play}</span></span><span style="position:absolute;right:6px;bottom:5px;font-size:10px;color:#fff;background:rgba(0,0,0,.5);padding:1px 5px;border-radius:4px">0:42</span></div>`
        : `<div class="photo ${k}" style="position:absolute;inset:0"></div>`;
      root.innerHTML = `<div class="abs" style="inset:0;background:linear-gradient(135deg,#191927,#11111a)"></div>
        ${win('dark', _t('라이브러리'), `
          <div class="abs" style="left:0;top:0;bottom:0;width:150px;background:#1a1a23;border-right:1px solid #2c2c3a;padding:12px 8px;font-size:12px;color:#c9c7da">
            ${[_t('전체'), _t('이미지'), _t('동영상'), _t('즐겨찾기')].map((n, i) => `<div style="padding:7px 10px;border-radius:7px;${i === 0 ? 'background:rgba(124,102,252,.25);color:#fff;font-weight:600' : ''}">${n}</div>`).join('')}
            <div style="margin:14px 10px 6px;font-size:10.5px;color:#7d7b92;font-weight:600">${_t('태그')}</div>
            ${[_t('#여행'), _t('#업무'), _t('#제품')].map(n => `<div style="padding:6px 10px">${n}</div>`).join('')}
          </div>
          <div class="abs" style="left:168px;top:12px;width:300px;height:32px;border-radius:8px;background:#262634;display:flex;align-items:center;gap:8px;padding:0 10px;font-size:12px;color:#e9e8f3;box-shadow:0 0 0 1px #33334a">
            <span style="width:15px;height:15px;display:grid;color:#8a88a0">${I.search}</span><span data-r="q"></span><i data-r="caret" style="width:1.5px;height:14px;background:#8a76ff"></i><span data-r="ph" style="color:#6f6d85">${_t('이름·태그·그림 속 글자 검색')}</span></div>
          <div data-r="pdf" class="abs" style="right:16px;top:12px;height:32px;padding:0 14px;border-radius:8px;background:#2c2c3c;display:flex;align-items:center;gap:7px;font-size:12px"><span style="width:15px;height:15px;display:grid">${I.pdf}</span>${_t('PDF로 묶기')} <b data-r="selc" style="color:#b9aefc"></b></div>
          <div class="abs" style="left:168px;top:58px;right:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px 12px">
            ${items.map(([k, n, tag]) => `<div data-r="it" style="position:relative">
              <div style="position:relative;height:94px;border-radius:9px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.06)">${thumb(k)}<span data-r="chk" style="position:absolute;left:7px;top:7px;width:20px;height:20px;border-radius:6px;background:#7c66fc;display:grid;place-items:center;color:#fff;opacity:0"><span style="width:13px;height:13px;display:grid">${I.check}</span></span></div>
              <div style="font-size:11.5px;margin-top:6px;color:#e9e8f3">${n}</div><div style="font-size:10.5px;color:#7d7b92">${_t('{0} · 10월 {1}일', tag, 12 + (n.length % 9))}</div></div>`).join('')}
          </div>`, 'style="left:30px;top:14px;width:840px;height:392px"')}
        <div class="toast" data-r="toast" style="left:560px;top:350px;opacity:0"><span style="color:#3ccf8e;width:20px;display:grid">${I.check}</span><div><b>${_t('PDF로 묶었습니다')}</b><small>${_t('2개 · 10월 여행.pdf')}</small></div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const its = arr(r.it), chks = arr(r.chk);
      const match = items.map(x => x[3] === 1);
      // 카드 위치 (무대 좌표): 창 30,14 + 본문 30 + 그리드 168,58
      const cell = i => [30 + 168 + (i % 4) * ((840 - 168 - 12 - 36) / 4 + 12) + 20, 14 + 30 + 58 + Math.floor(i / 4) * 140 + 20];
      return t => {
        its.forEach((el, i) => {
          const p = seg(t, .15 + i * .09, .55 + i * .09, E.out);
          const f = seg(t, 3.0, 3.4);
          const dim = match[i] ? 0 : f;
          css(el, { opacity: p * (1 - dim * .8), transform: `translateY(${(1 - p) * 16}px) scale(${1 - dim * .04})` });
          el.firstElementChild.style.boxShadow = match[i] && f > .5 ? '0 0 0 2px #8a76ff, 0 8px 20px rgba(124,102,252,.3)' : '0 0 0 1px rgba(255,255,255,.06)';
        });
        const q = typed(_t('여행'), seg(t, 1.9, 2.6, E.lin));
        r.q.textContent = q; css(r.ph, { display: q ? 'none' : 'inline' });
        css(r.caret, { opacity: t > 1.6 && t < 3.2 && Math.floor(t * 3) % 2 === 0 ? 1 : 0 });
        const selA = t >= 4.25, selB = t >= 4.85;
        css(chks[0], { opacity: selA ? 1 : 0, transform: `scale(${selA ? 1 : .5})` });
        css(chks[2], { opacity: selB ? 1 : 0, transform: `scale(${selB ? 1 : .5})` });
        r.selc.textContent = selB ? '2' : selA ? '1' : '';
        css(r.pdf, { background: selA ? 'linear-gradient(180deg,#8a76ff,#6c55f2)' : '#2c2c3c', transform: `scale(${t > 5.6 && t < 5.8 ? .95 : 1})` });
        const [c0x, c0y] = cell(0), [c2x, c2y] = cell(2);
        const [mx, my] = track(t, [[0, 600, 380], [1.5, 330, 58], [2.8, 340, 62], [4.1, c0x - 8, c0y - 8], [4.4, c0x - 8, c0y - 8], [4.75, c2x - 8, c2y - 8], [5.0, c2x - 8, c2y - 8], [5.55, 800, 58], [8, 800, 58]]);
        cursorAt(r.cur, mx, my);
        let lc = -9; for (const c of [1.55, 4.25, 4.85, 5.65]) if (t >= c) lc = c;
        ripple(r.rip, t, lc, mx, my);
        const tp = seg(t, 5.9, 6.3, E.out) * (1 - seg(t, 7.6, 8));
        css(r.toast, { opacity: tp, transform: `translateY(${(1 - tp) * 14}px)` });
      };
    },
  });

  // 9. AI
  SCENES.push({
    id: 'ai', chip: 'AI', dur: 8.5,
    title: N_('내 PC에서 도는 AI 도구'),
    desc: N_('작은 그림을 선명하게 키우고, 배경을 지우고, 글자나 물체를 지워 자연스럽게 채웁니다.\n모두 이 PC 안에서 처리하므로 캡처를 밖으로 보내지 않습니다.'),
    keys: [['AI', N_('메뉴에서 실행')]],
    build(root) {
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(80% 90% at 50% 0%,#2a2160,#0e0e17 70%)"></div>
        <div class="glass" style="left:34px;top:26px;width:404px;height:320px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px"><span style="width:18px;height:18px;display:grid;color:#b9aefc">${I.ai}</span>${_t('선명하게 키우기')} <span style="margin-left:auto;font-size:11px;color:#b9aefc;background:rgba(124,102,252,.2);padding:2px 8px;border-radius:99px">× 4</span></div>
          <div style="position:relative;height:258px;border-radius:10px;overflow:hidden">
            <div class="photo ph-landscape" style="position:absolute;inset:0"></div>
            <div data-r="lo" class="photo ph-landscape" style="position:absolute;inset:-8px;filter:blur(3.2px) saturate(.85) contrast(.9)"></div>
            <div data-r="div" style="position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 12px rgba(255,255,255,.8)"><i style="position:absolute;top:50%;left:-13px;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4);display:grid;place-items:center;color:#5a44e0;font:700 12px var(--font);font-style:normal">⇆</i></div>
            <span style="position:absolute;left:10px;bottom:10px;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;background:rgba(0,0,0,.55)">AI</span>
            <span style="position:absolute;right:10px;bottom:10px;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;background:rgba(0,0,0,.55)">${_t('원본')}</span>
          </div></div>
        <div class="glass" style="left:462px;top:26px;width:404px;height:320px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px"><span style="width:18px;height:18px;display:grid;color:#b9aefc">${I.ai}</span>${_t('배경 지우기')}<span data-r="done" style="margin-left:auto;font-size:11px;color:#c9ffe5;background:rgba(60,207,142,.2);padding:2px 8px;border-radius:99px;opacity:0">${_t('완료')}</span></div>
          <div style="position:relative;height:258px;border-radius:10px;overflow:hidden" class="checker">
            <div data-r="prod" class="photo ph-product" style="position:absolute;inset:0"></div>
            <div data-r="cut" style="position:absolute;inset:0;background:url(img/product-cutout.png) center/contain no-repeat;opacity:0"></div>
            <div data-r="scan" style="position:absolute;left:0;right:0;height:70px;background:linear-gradient(180deg,rgba(138,118,255,0),rgba(138,118,255,.45) 80%,#b9aefc);border-bottom:2px solid #d6ceff;opacity:0"></div>
          </div></div>
        ${Array.from({ length: 10 }, () => '<i data-r="sp" class="abs" style="width:6px;height:6px;border-radius:50%;background:#d6ceff;box-shadow:0 0 10px #b9aefc;opacity:0"></i>').join('')}
        <div class="pill" data-r="lock" style="left:250px;top:364px;background:rgba(60,207,142,.14);color:#d8ffee">${I.lock}${_t('모두 이 PC 안에서 처리 — 캡처를 밖으로 보내지 않습니다')}</div>`;
      const r = refs(root);
      const sps = arr(r.sp);
      return t => {
        const d = track(t, [[.4, 100], [2.6, 0], [3.0, 0], [3.6, 50]])[0];
        css(r.lo, { clipPath: `inset(0 0 0 ${d}%)` });
        css(r.div, { left: `calc(${d}% - 1px)`, opacity: t > .3 ? 1 : 0 });
        const sc = seg(t, 3.9, 5.2, E.lin);
        css(r.scan, { top: (sc * 258 - 70) + 'px', opacity: t > 3.9 && t < 5.3 ? 1 : 0 });
        const cut = seg(t, 5.0, 5.7);
        css(r.prod, { opacity: 1 - cut });
        css(r.cut, { opacity: cut, transform: `scale(${1 + cut * .03})` });
        css(r.done, { opacity: seg(t, 5.6, 5.9) });
        sps.forEach((s, i) => {
          const active = (t > .5 && t < 2.6 && i < 5) || (t > 3.9 && t < 5.4 && i >= 5);
          const x = i < 5 ? 34 + 14 + (1 - (t - .5) / 2.1) * 376 * ((i + 2) / 7) + 20 : 462 + 30 + i * 60 % 360;
          const y = i < 5 ? 80 + (i * 53) % 230 : 70 + sc * 258 + Math.sin(i + t * 5) * 10;
          css(s, { left: x + 'px', top: y + 'px', opacity: active ? .4 + .6 * Math.abs(Math.sin(t * 6 + i)) : 0 });
        });
        show(r.lock, seg(t, 6.0, 6.5, E.out), 10);
      };
    },
  });

  // 10. 공유
  SCENES.push({
    id: 'share', chip: N_('공유'), dur: 7.5,
    title: N_('복사·저장·공유는 한 번에'),
    desc: N_('Ctrl+C로 복사해 메신저·문서에 바로 붙여넣고, PDF·발표 자료·문서·이메일로 보냅니다.\n.snapmark로 저장하면 그린 것을 나중에 다시 고칠 수 있어요.'),
    keys: [['Ctrl', 'C', N_('복사')], ['Ctrl', 'S', N_('저장')], ['Ctrl', 'P', N_('PDF·인쇄')]],
    build(root) {
      const D = [['clip', _t('클립보드'), 'Ctrl+C', 118, 70, '#8a76ff'], ['pdf', 'PDF', _t('여러 쪽 묶기'), 96, 182, '#ff5a6a'], ['slides', _t('슬라이드'), _t('발표 자료에 넣기'), 118, 294, '#ff8a3d'],
        ['doc', _t('문서'), _t('문서에 넣기'), 648, 70, '#5b8cff'], ['mail', _t('이메일'), _t('첨부해 보내기'), 670, 182, '#3ccf8e'], ['folder', _t('빠른 폴더'), _t('정한 곳에 저장'), 648, 294, '#ffc846']];
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(70% 80% at 50% 50%,#272052,#0e0e17 75%)"></div>
        <svg class="abs" style="left:0;top:0" width="900" height="420">${D.map(([, , , x, y]) => `<path data-r="ln" d="M450 210 C ${x < 450 ? 360 : 540} 210, ${x < 450 ? x + 200 : x - 60} ${y + 28}, ${x < 450 ? x + 136 : x} ${y + 28}" fill="none" stroke="rgba(160,145,255,.55)" stroke-width="1.6" stroke-dasharray="4 5"/>`).join('')}</svg>
        <div class="abs" data-r="card" style="left:332px;top:122px;width:236px;height:176px;border-radius:12px;padding:6px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.1)">
          <div class="photo ph-landscape" style="position:relative;height:100%;border-radius:8px;overflow:hidden">
            <svg style="position:absolute;inset:0" width="224" height="164"><ellipse cx="150" cy="62" rx="38" ry="26" fill="none" stroke="#ff4d5e" stroke-width="4"/></svg>
            <span style="position:absolute;left:12px;top:12px;padding:4px 9px;border-radius:7px;background:#ffc846;color:#2a2200;font-size:11px;font-weight:700">${_t('일출 명소')}</span></div></div>
        ${D.map(([k, n, s, x, y, c]) => `<div class="glass" data-r="tile" style="left:${x}px;top:${y}px;width:136px;height:56px;display:flex;align-items:center;gap:10px;padding:0 12px">
          <span style="width:32px;height:32px;border-radius:9px;background:${c}22;color:${c};display:grid;place-items:center"><span style="width:18px;height:18px;display:grid">${I[k]}</span></span>
          <span style="font-size:12.5px;font-weight:600;line-height:1.3">${n}<br><small style="font-weight:400;color:#a9a7bd;font-size:10.5px">${s}</small></span></div>`).join('')}
        <div class="abs photo ph-landscape" data-r="fly" style="width:60px;height:44px;border-radius:6px;box-shadow:0 8px 20px rgba(0,0,0,.5);opacity:0"></div>
        <div class="toast" data-r="toast" style="left:318px;top:350px;opacity:0"><span style="color:#3ccf8e;width:20px;display:grid">${I.check}</span><div><b data-r="tt">${_t('복사했습니다')}</b><small data-r="ts">${_t('Ctrl+V로 어디든 붙여넣기')}</small></div></div>`;
      const r = refs(root);
      const tiles = arr(r.tile), lns = arr(r.ln);
      const trips = [[1.8, 0, _t('복사했습니다'), _t('Ctrl+V로 어디든 붙여넣기')], [3.6, 1, _t('PDF로 저장했습니다'), _t('일출 명소.pdf')], [5.2, 4, _t('이메일에 첨부했습니다'), _t('새 메일 창이 열렸어요')]];
      return t => {
        const cp = seg(t, .1, .6, E.back);
        css(r.card, { opacity: clamp(cp * 2), transform: `scale(${lerp(.85, 1, cp)}) translateY(${Math.sin(t * 1.4) * 3}px)` });
        lns.forEach((l, i) => { const p = seg(t, .5 + i * .08, 1.1 + i * .08); css(l, { opacity: p * .9, strokeDashoffset: -t * 18 }); });
        let glow = -1, cur = null;
        for (const tr of trips) if (t >= tr[0]) cur = tr;
        tiles.forEach((el, i) => {
          const p = seg(t, .6 + i * .08, 1.1 + i * .08, E.back);
          const hit = trips.find(tr => tr[1] === i && t >= tr[0] + .55 && t < tr[0] + 1.6);
          if (hit) glow = i;
          css(el, { opacity: clamp(p * 2), transform: `scale(${lerp(.8, 1, p) * (hit ? 1.06 : 1)})`, boxShadow: hit ? '0 0 0 2px #8a76ff, 0 0 30px rgba(138,118,255,.55)' : '' });
        });
        if (cur) {
          const [t0, ti] = cur, p = seg(t, t0, t0 + .6);
          const [, , , x, y] = D[ti];
          const fx = lerp(420, x + 38, p), fy = lerp(188, y + 6, p);
          css(r.fly, { left: fx + 'px', top: fy + 'px', opacity: t < t0 + .65 ? 1 : 0, transform: `scale(${lerp(1.2, .5, p)}) rotate(${p * (x < 450 ? -8 : 8)}deg)` });
          r.tt.textContent = cur[2]; r.ts.textContent = cur[3];
          const tp = seg(t, t0 + .6, t0 + .9, E.out) * (1 - seg(t, t0 + 1.4, t0 + 1.6));
          css(r.toast, { opacity: tp, transform: `translateY(${(1 - tp) * 12}px)` });
        } else css(r.fly, { opacity: 0 });
      };
    },
  });

  // 11. 도움말·업데이트
  SCENES.push({
    id: 'help', chip: N_('도움'), dur: 8, tryLabel: N_('도움말 열기'),
    title: N_('막히면 F1, 새 버전은 자동으로'),
    desc: N_('어디서든 F1을 누르면 지금 화면에 맞는 도움말이 열립니다. 이 둘러보기는 도움말 메뉴에서 다시 볼 수 있어요.\n새 버전이 나오면 알려 드리고, 누르면 받아서 설치까지 해 드립니다.'),
    keys: [['F1', N_('도움말')], [N_('도움말 → 업데이트 확인'), '']],
    build(root) {
      const topics = [_t('시작하기'), _t('영역 캡처'), _t('편집기 둘러보기'), _t('레이어 편집'), _t('레이어 병합·혼합'), _t('화면 녹화'), _t('단축키')];
      root.innerHTML = `<div class="wallpaper img"></div><div class="vignette"></div>
        <div class="key" data-r="key" style="left:56px;top:40px;min-width:52px">F1</div>
        <div data-r="hw" style="position:absolute;left:130px;top:26px;width:440px;height:368px">${win('', _t('도움말'), `
          <div class="abs" style="left:14px;top:12px;width:180px;height:30px;border-radius:7px;border:1px solid #dddbe8;display:flex;align-items:center;gap:6px;padding:0 9px;font-size:12px"><span style="width:14px;height:14px;display:grid;color:#8a889c">${I.search}</span><span data-r="q"></span></div>
          <div class="abs" style="left:10px;top:52px;width:188px">${topics.map(n => `<div data-r="tp" style="padding:7px 10px;border-radius:7px;font-size:12px">${n}</div>`).join('')}</div>
          <div class="abs" style="left:208px;top:0;bottom:0;width:1px;background:#e8e6f0"></div>
          <div data-r="content" class="abs" style="left:226px;top:16px;right:16px">
            <div style="font:700 16px var(--font-display);margin-bottom:10px">${_t('레이어 편집')}</div>
            <div style="font-size:11.5px;color:#55536a;line-height:1.6;margin-bottom:10px">${_t('배경 위에')} <b style="background:#fff3c4">${_t('레이어')}</b>${_t('를 쌓아 따로 고칩니다. 숨기기·잠그기·불투명도·혼합 방식을 바꿀 수 있어요.')}</div>
            ${[_t('Ctrl+Shift+N 새 레이어'), _t('Ctrl+J 복제'), _t('Ctrl+E 아래와 병합')].map(n => `<div style="display:flex;gap:8px;align-items:center;font-size:11px;margin:6px 0"><i style="width:5px;height:5px;border-radius:50%;background:#7c66fc"></i>${n}</div>`).join('')}
            ${lines(0, 152, [180, 150, 170], 13)}
          </div>`, 'style="left:0;top:0;width:440px;height:368px"')}</div>
        <div class="glass" data-r="up" style="left:598px;top:118px;width:276px;padding:16px">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px"><span style="width:40px;height:40px;flex:none">${LOGO}</span><div><div style="font-size:13.5px;font-weight:600">${_t('새 버전 2026.8.1')}</div><div style="font-size:11px;color:#a9a7bd">${_t('바뀐 내용을 보고 설치하세요')}</div></div></div>
          <div data-r="btn" style="height:34px;border-radius:9px;background:linear-gradient(180deg,#8a76ff,#6c55f2);display:flex;align-items:center;justify-content:center;gap:7px;font-size:12.5px;font-weight:600"><span style="width:15px;height:15px;display:grid">${I.download}</span><span data-r="bt">${_t('지금 업데이트')}</span></div>
          <div style="height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:12px;overflow:hidden"><i data-r="pg" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8a76ff,#3ccf8e)"></i></div>
          <div data-r="st" style="font-size:11px;color:#a9a7bd;margin-top:7px">&nbsp;</div>
        </div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const tps = arr(r.tp);
      return t => {
        const down = t > .35 && t < .6;
        r.key.classList.toggle('down', down); css(r.key, { transform: `translateY(${down ? 3 : 0}px)` });
        const hp = seg(t, .55, 1.0, E.back);
        css(r.hw, { opacity: clamp(hp * 2), transform: `scale(${lerp(.92, 1, hp)})`, transformOrigin: '0 0' });
        const q = typed(_t('레이어'), seg(t, 1.3, 2.0, E.lin));
        r.q.textContent = q;
        const filt = seg(t, 2.0, 2.3);
        tps.forEach((el, i) => {
          const m = topics[i].toLowerCase().includes(_t('레이어').toLowerCase());
          css(el, { opacity: m ? 1 : 1 - filt * .75, background: i === 3 && t > 2.4 ? 'rgba(124,102,252,.16)' : 'transparent', color: i === 3 && t > 2.4 ? '#5a44e0' : 'inherit', fontWeight: i === 3 && t > 2.4 ? 600 : 400 });
        });
        show(r.content, seg(t, 2.5, 2.9, E.out), 8);
        const up = seg(t, 3.3, 3.75, E.out);
        css(r.up, { opacity: up, transform: `translateX(${(1 - up) * 40}px)` });
        const pg = seg(t, 4.6, 6.2, E.io);
        css(r.pg, { width: (pg * 100) + '%' });
        r.st.textContent = t < 4.6 ? ' ' : pg < .7 ? _t('내려받는 중… {0}%', Math.round(pg / .7 * 100)) : pg < 1 ? _t('안전한 파일인지 확인 중…') : _t('✓ 준비 완료 — 다시 시작하면 적용됩니다');
        css(r.st, { color: pg >= 1 ? '#7df0b8' : '#a9a7bd' });
        r.bt.textContent = t < 4.5 ? _t('지금 업데이트') : pg < 1 ? _t('설치 준비 중') : _t('다시 시작');
        css(r.btn, { transform: `scale(${t > 4.45 && t < 4.6 ? .96 : 1})` });
        const [mx, my] = track(t, [[0, 300, 400], [1.0, 240, 92], [2.2, 250, 100], [2.5, 200, 216], [3.4, 220, 260], [4.3, 736, 260], [6.5, 740, 262]]);
        cursorAt(r.cur, mx, my, t > .9 ? 1 : 0);
        let lc = -9; for (const c of [1.05, 2.45, 4.45]) if (t >= c) lc = c;
        ripple(r.rip, t, lc, mx, my);
      };
    },
  });

  /** 장면의 글(분류·제목·설명·단추·키 설명)은 읽을 때마다 지금 언어로 번역한다 — 언어를 바꾼 뒤 다시 그리면 새 언어로 나온다 */
  const localize = s => {
    for (const k of ['chip', 'title', 'desc', 'tryLabel']) {
      let raw = s[k];
      Object.defineProperty(s, k, { get: () => typeof raw === 'string' ? _t(raw) : raw, set: v => { raw = v; }, enumerable: true, configurable: true });
    }
    let keys = s.keys;
    Object.defineProperty(s, 'keys', { get: () => keys && keys.map(k => k.map(x => _t(x))), set: v => { keys = v; }, enumerable: true, configurable: true });
    return s;
  };
  SCENES.forEach(localize);

  window.SnapScenes = {
    list: SCENES,
    get: id => SCENES.find(s => s.id === id),
    /** 기능 둘러보기에 나오는 장면과 순서 */
    tourIds: ['welcome', 'capture', 'smartarea', 'annotate', 'layers', 'record', 'steps', 'library', 'ai', 'share', 'help'],
    I, LOGO,
    /** 다른 파일(scenes-help.js)에서 장면을 더할 때 쓰는 도우미 */
    h: { _t, N_, clamp, E, seg, lerp, track, typed, css, show, cursorAt, crossAt, ripple, ico, I, LOGO, CURSOR, CROSS, win, lines, refs, arr },
    add: s => SCENES.push(localize(s)),
  };
})();
