/* 도움말 전용 장면 (기능 둘러보기에 없는 기능). scenes.js 다음에 읽는다. 무대 900×420. */
(() => {
  'use strict';
  const { _t, N_, clamp, E, seg, lerp, track, typed, css, show, cursorAt, ripple, I, LOGO, CURSOR, win, lines, refs, arr } = SnapScenes.h;
  const add = SnapScenes.add;
  const lastClick = (t, list) => { let c = -9; for (const x of list) if (t >= x) c = x; return c; };
  const ok = `<span style="color:#3ccf8e;width:20px;display:grid">${I.check}</span>`;
  const toast = (ref, x, y, title, sub, icon = ok) => `<div class="toast" data-r="${ref}" style="left:${x}px;top:${y}px;opacity:0">${icon}<div><b>${title}</b><small>${sub}</small></div></div>`;
  const toastAt = (el, t, a, b, dy = 14) => { const p = seg(t, a, a + .4, E.out) * (1 - seg(t, b, b + .35)); css(el, { opacity: p, transform: `translateY(${(1 - p) * dy}px)` }); };
  const toggle = (on) => `<span style="display:inline-block;vertical-align:middle;width:34px;height:19px;border-radius:10px;background:${on ? '#7c66fc' : '#4a4a60'};position:relative;flex:none;transition:background .2s"><i style="position:absolute;top:2px;left:${on ? 17 : 2}px;width:15px;height:15px;border-radius:50%;background:#fff;transition:left .2s"></i></span>`;
  const setToggle = (el, on) => { if (!el) return; el.style.background = on ? '#7c66fc' : '#4a4a60'; el.firstElementChild.style.left = (on ? 17 : 2) + 'px'; };
  const desk = '<div class="wallpaper img"></div><div class="vignette"></div>';
  const dark = '<div class="abs" style="inset:0;background:linear-gradient(135deg,#191927,#11111a)"></div>';

  // ── 알림 영역(트레이)
  add({
    id: 'tray', dur: 7.5, title: N_('알림 영역에서 바로 쓰기'),
    build(root) {
      const items = [_t('영역 캡처'), _t('창 캡처'), _t('스크롤 캡처'), '-', _t('캡처 창 열기'), _t('편집기 열기'), '-', _t('업데이트 확인'), _t('종료')];
      root.innerHTML = `${desk}
        ${win('', _t('회의록 — 문서'), lines(24, 24, [420, 380, 400, 300, 410, 360, 220, 390, 340], 18), 'style="left:150px;top:40px;width:480px;height:260px"')}
        <div class="abs" style="left:0;right:0;top:372px;height:48px;background:rgba(22,22,34,.82);backdrop-filter:blur(16px);border-top:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:flex-end;gap:16px;padding-right:18px;color:#e9e8f3;font-size:11.5px">
          <span style="width:15px;height:15px;display:grid;opacity:.8">${I.mic}</span>
          <span data-r="ti" style="width:26px;height:26px;border-radius:7px;display:grid;place-items:center"><span style="width:18px;height:18px">${LOGO}</span></span>
          <span style="text-align:right;line-height:1.3">${_t('오후 3:24')}<br><small style="opacity:.7">2026-12-21</small></span></div>
        <div class="abs" data-r="tip" style="left:668px;top:330px;padding:6px 10px;border-radius:7px;background:#2a2a38;color:#eee;font-size:11.5px;box-shadow:0 6px 16px rgba(0,0,0,.4);opacity:0">${_t('SnapMark — 클릭: 캡처 · 두 번 클릭: 편집기')}</div>
        <div class="abs" data-r="menu" style="left:620px;top:112px;width:210px;padding:6px;border-radius:10px;background:#252532;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 18px 40px rgba(0,0,0,.5);color:#e9e8f3;font-size:12.5px;opacity:0;transform-origin:85% 100%">
          ${items.map(n => n === '-' ? '<div style="height:1px;background:rgba(255,255,255,.08);margin:5px 6px"></div>' : `<div data-r="mi" style="padding:7px 12px;border-radius:6px">${n}</div>`).join('')}</div>
        <div data-r="ed" style="position:absolute;left:120px;top:24px;width:600px;height:330px;opacity:0;transform-origin:90% 110%">${win('dark', _t('SnapMark 편집기'), `<div class="abs" style="left:0;top:0;right:0;height:34px;background:#1a1a23;border-bottom:1px solid #2c2c3a;display:flex;gap:6px;align-items:center;padding:0 10px;font-size:11.5px;color:#c9c7da"><span style="padding:5px 12px;border-radius:7px;background:rgba(124,102,252,.3);color:#fff">${_t('편집')}</span><span style="padding:5px 12px">${_t('라이브러리')}</span></div><div class="abs photo ph-landscape" style="left:80px;top:60px;width:440px;height:220px;border-radius:6px"></div>`, 'style="left:0;top:0;width:600px;height:330px"')}</div>
        <span class="ripple" data-r="rip"></span><span class="ripple" data-r="rip2"></span>${CURSOR}`;
      const r = refs(root);
      const mis = arr(r.mi);
      return t => {
        const [mx, my] = track(t, [[0, 420, 250], [1.1, 801, 385], [2.2, 801, 385], [2.6, 700, 128], [3.8, 700, 128 + 4 * 31 + 10], [4.3, 801, 385], [5.2, 801, 385]]);
        cursorAt(r.cur, mx, my);
        css(r.ti, { background: t > 1.1 && t < 4.6 ? 'rgba(255,255,255,.14)' : 'transparent' });
        css(r.tip, { opacity: seg(t, 1.3, 1.5) * (1 - seg(t, 2.1, 2.25)) });
        const mp = seg(t, 2.25, 2.5, E.out) * (1 - seg(t, 4.1, 4.3));
        css(r.menu, { opacity: mp, transform: `scale(${lerp(.92, 1, mp)})` });
        const hov = t < 2.6 ? -1 : Math.min(mis.length - 1, Math.floor((my - 118) / 31));
        mis.forEach((el, i) => css(el, { background: i === hov && mp > .5 ? 'rgba(124,102,252,.35)' : 'transparent' }));
        ripple(r.rip, t, lastClick(t, [2.2, 4.75]), mx, my);
        ripple(r.rip2, t, t >= 4.95 ? 4.95 : -9, mx, my);
        const ep = seg(t, 5.1, 5.7, E.out);
        css(r.ed, { opacity: ep, transform: `scale(${lerp(.2, 1, ep)})` });
      };
    },
  });

  // ── 스크롤 캡처
  add({
    id: 'scroll', dur: 8.5, title: N_('긴 페이지를 한 장으로'),
    build(root) {
      const article = `<div style="position:absolute;left:0;top:0;width:340px;padding:16px 18px;color:#1d1c2b">
          <div style="font:700 17px var(--font-display);margin-bottom:6px">${_t('가을 여행 코스 추천')}</div>
          <div style="font-size:11px;color:#8a889c;margin-bottom:12px">${_t('사진 3장 · 5분 읽기')}</div>
          <div class="photo ph-landscape" style="height:150px;border-radius:8px;margin-bottom:12px"></div>
          ${Array.from({ length: 6 }, (_, i) => `<div class="line" style="width:${[300, 280, 296, 240, 290, 180][i]}px;margin-bottom:8px"></div>`).join('')}
          <div class="photo ph-food" style="height:150px;border-radius:8px;margin:14px 0 12px"></div>
          ${Array.from({ length: 6 }, (_, i) => `<div class="line" style="width:${[290, 300, 250, 296, 270, 200][i]}px;margin-bottom:8px"></div>`).join('')}
          <div class="photo ph-city" style="height:150px;border-radius:8px;margin:14px 0 12px"></div>
          ${Array.from({ length: 5 }, (_, i) => `<div class="line" style="width:${[300, 260, 290, 280, 160][i]}px;margin-bottom:8px"></div>`).join('')}
        </div>`;
      root.innerHTML = `${desk}
        ${win('', _t('여행 블로그'), `<div class="abs" style="inset:0;overflow:hidden"><div data-r="page" style="position:absolute;left:0;top:0;width:100%">${article}</div></div><div data-r="bar" class="abs" style="right:3px;top:4px;width:5px;height:80px;border-radius:3px;background:#c9c7d8"></div>`, 'style="left:70px;top:30px;width:350px;height:330px"')}
        <svg class="abs" style="left:0;top:0" width="900" height="420"><rect data-r="frame" x="66" y="56" width="358" height="308" rx="4" fill="none" stroke="#8a76ff" stroke-width="2.5" stroke-dasharray="9 6"/></svg>
        <div class="badge" data-r="st" style="left:180px;top:372px;opacity:0">${_t('자동으로 내리며 찍는 중…')}</div>
        <div class="abs" style="left:470px;top:20px;width:190px;height:380px;overflow:hidden">
          <div data-r="out" style="position:absolute;left:0;top:0;width:340px;height:0;overflow:hidden;background:#fbfbfe;transform:scale(.55);transform-origin:0 0;border-radius:8px;box-shadow:0 14px 40px rgba(0,0,0,.45)">${article}
            ${[1, 2, 3, 4].map(i => `<div data-r="seam" style="position:absolute;left:0;right:0;top:${i * 300}px;height:2px;background:#8a76ff;opacity:0"></div>`).join('')}</div></div>
        <div class="glass" data-r="done" style="left:684px;top:150px;width:190px;padding:14px;opacity:0">
          <div style="display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;margin-bottom:6px">${ok}${_t('이어 붙임 완료')}</div>
          <div style="font-size:11.5px;color:#b9b7cc;line-height:1.6">1,280 × 4,860 px<br>${_t('화면 5개를 한 장으로')}</div></div>`;
      const r = refs(root);
      const total = 860;
      return t => {
        const sp = seg(t, 1.0, 5.4, E.io);
        css(r.page, { transform: `translateY(${-sp * (total - 300)}px)` });
        css(r.bar, { top: (4 + sp * 236) + 'px' });
        css(r.frame, { opacity: t > .6 && t < 5.8 ? 1 : 0, strokeDashoffset: -t * 30 });
        css(r.st, { opacity: t > 1 && t < 5.5 ? 1 : 0 });
        css(r.out, { height: (seg(t, 1.0, 5.4, E.lin) * total) + 'px' });
        arr(r.seam).forEach((s, i) => css(s, { opacity: Math.max(0, 1 - Math.abs(t - (1.0 + (i + 1) * 4.4 / 3)) * 2.5) }));
        show(r.done, seg(t, 5.7, 6.2, E.back), 12, .9);
      };
    },
  });

  // ── 캡처 창
  add({
    id: 'capwin', dur: 8.5, still: 5.8, title: N_('캡처 창으로 방식·옵션 고르기'),
    build(root) {
      // 창 왼쪽 위 (250,24), 제목 줄 30. 아래 좌표는 창 본문 기준
      const W = 400, bx = 250, by = 54, acc = '#40366f';
      const tile = (ic, n) => `<span data-r="tl" style="flex:1;min-width:0;height:54px;border-radius:7px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:10.5px;white-space:nowrap;overflow:hidden"><span style="width:17px;height:17px;display:grid">${ic}</span><span style="max-width:100%;box-sizing:border-box;padding:0 3px;overflow:hidden;text-overflow:ellipsis">${n}</span></span>`;
      const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
      const G = {
        area: sv('<path stroke-dasharray="3 2.6" d="M4 5h16v14H4z"/>'), win: sv('<path d="M4 5h16v14H4zM4 9h16"/>'),
        full: sv('<path d="M3.5 5h17v11h-17zM12 16v3.5M8 19.5h8"/>'), scroll: sv('<path d="M6 3.5h12v17H6zM12 8v8M9.5 13.5L12 16l2.5-2.5"/>'),
        more: sv('<path d="M6 12h.01M12 12h.01M18 12h.01"/>'), audio: sv('<path d="M9 17V6l10-2v11"/><circle cx="6.8" cy="17" r="2.2"/><circle cx="16.8" cy="15" r="2.2"/>'),
      };
      const opts = names => names.map((n, i) => `<div class="abs" data-r="op" style="left:${i % 2 ? 208 : 16}px;top:${120 + (i >> 1) * 28}px;width:176px;height:22px;display:flex;align-items:center;justify-content:space-between;gap:6px"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</span>${toggle(false)}</div>`).join('');
      const img = [_t('편집기에서 열기'), _t('클립보드에 복사'), _t('마우스 포인터'), _t('시간 지연')];
      const vid = [_t('마이크'), _t('시스템 소리'), _t('웹캠'), _t('마우스 포인터')];
      const imgTiles = [[G.area, _t('영역 · 창')], [G.win, _t('창')], [G.full, _t('전체 화면')], [G.scroll, _t('스크롤')], [G.more, _t('더 보기')]];
      const vidTiles = [[G.area, _t('영역')], [G.win, _t('창')], [G.full, _t('전체 화면')], [G.audio, _t('소리만')]];
      const pane = (k, tiles, names) => `<div data-r="${k}"><div class="abs" style="left:16px;right:16px;top:54px;display:flex;gap:7px">${tiles.map(([a, n]) => tile(a, n)).join('')}</div>${opts(names)}</div>`;
      root.innerHTML = `${desk}
        <div class="win dark" data-r="win" style="left:${bx}px;top:24px;width:${W}px;height:326px"><div class="bar"><i class="ico"></i>${_t('SnapMark 캡처')}<div class="ctl"><span>⚙</span><span>—</span><span>✕</span></div></div>
          <div class="body" style="font-size:12px">
            <div class="abs" style="left:16px;right:16px;top:12px;height:32px;display:flex;background:#15151d;border-radius:8px;box-shadow:inset 0 0 0 1px #3c3b52">
              <i data-r="segk" style="position:absolute;top:2px;bottom:2px;width:calc((100% - 4px)/3);border-radius:6px;background:${acc}"></i>
              ${[_t('올인원'), _t('이미지'), _t('동영상')].map(n => `<span style="flex:1;display:grid;place-items:center;position:relative">${n}</span>`).join('')}</div>
            ${pane('pi', imgTiles, img)}${pane('pv', vidTiles, vid)}
            <div class="abs" style="left:16px;right:16px;top:180px;display:flex;justify-content:space-between;font-size:11px;color:#a9a7bd"><span data-r="sum"></span><span data-r="lnk" style="color:#a99bff"></span></div>
            <div data-r="go" class="abs" style="left:16px;right:16px;top:206px;height:40px;border-radius:7px;background:#6c5cf0;color:#fff;display:flex;align-items:center;justify-content:center;gap:9px;font-size:13.5px;font-weight:600"></div>
            <div class="abs" style="left:36px;right:36px;top:262px;display:flex;justify-content:space-between"><span>${_t('프리셋')} ⌄</span><span>${_t('편집기 열기')}</span></div>
          </div></div>
        <div class="abs" data-r="ring" style="left:405px;top:165px;width:90px;height:90px;border-radius:50%;display:grid;place-items:center;font:700 38px var(--font);color:#fff;background:rgba(20,20,30,.75);opacity:0"></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const grab = (el, k) => [...el.querySelectorAll(`[data-r="${k}"]`)];
      const ti = grab(r.pi, 'tl'), tv = grab(r.pv, 'tl'), oi = grab(r.pi, 'op').map(e => e.lastElementChild), ov = grab(r.pv, 'op').map(e => e.lastElementChild);
      const pick = (els, k) => els.forEach((e, i) => css(e, { background: i === k ? acc : 'transparent', boxShadow: i === k ? 'inset 0 0 0 1.5px #a99bff' : 'inset 0 0 0 1px #4a4962' }));
      const segX = i => bx + 18 + (W - 36) / 3 * (i + .5), tileX = i => bx + 16 + (W - 32) / 5 * (i + .5);
      const ys = by + 28, yt = by + 81;
      return t => {
        const rec = t >= .9 && t < 2.7;
        const pos = track(t, [[.8, 1], [1.05, 2], [2.6, 2], [2.85, 1]])[0];
        css(r.segk, { left: `calc(2px + ${pos} * (100% - 4px) / 3)` });
        css(r.pi, { display: rec ? 'none' : '' }); css(r.pv, { display: rec ? '' : 'none' });
        const full = t >= 3.8;
        pick(ti, full ? 2 : 0); pick(tv, 0);
        [1, 0, 0, t >= 4.9].forEach((v, i) => setToggle(oi[i], !!v));
        [t >= 1.9, 1, 0, 1].forEach((v, i) => setToggle(ov[i], !!v));
        r.sum.textContent = rec ? _t('끝나면 편집기 열기') : _t('자동 효과: 없음 · 자동 공유: 없음');
        r.lnk.textContent = rec ? _t('녹화 설정') : _t('바꾸기');
        r.go.innerHTML = (rec ? _t('영역 녹화 시작') : full ? _t('전체 화면 캡처 시작') : _t('영역 · 창 캡처 시작')) + `<small style="font-weight:400;opacity:.85">${rec ? 'Ctrl+Shift+R' : 'PrtSc'}</small>`;
        css(r.go, { transform: `scale(${t > 6.05 && t < 6.25 ? .97 : 1})` });
        const [mx, my] = track(t, [[0, 720, 380], [.7, segX(2), ys], [1.2, segX(2), ys], [1.8, bx + 176, by + 131], [2.1, bx + 176, by + 131], [2.6, segX(1), ys], [3, segX(1), ys], [3.7, tileX(2), yt], [4.1, tileX(2), yt], [4.8, bx + 368, by + 159], [5.2, bx + 368, by + 159], [5.9, 450, by + 228], [8.5, 450, by + 228]]);
        const gone = seg(t, 6.35, 6.6);
        cursorAt(r.cur, mx, my, 1 - gone);
        ripple(r.rip, t, lastClick(t, [.9, 1.9, 2.7, 3.8, 4.9, 6.1]), mx, my);
        css(r.win, { opacity: 1 - gone });
        const cd = t >= 6.6 && t < 8.4 ? 3 - Math.floor((t - 6.6) / .6) : 0;
        r.ring.textContent = cd > 0 ? String(cd) : '';
        css(r.ring, { opacity: cd > 0 ? 1 : 0, boxShadow: `0 0 0 5px rgba(138,118,255,${.3 + .3 * Math.sin(t * 10)})` });
      };
    },
  });

  // ── 편집기 화면 구성
  add({
    id: 'editor', dur: 11, still: 10.4, title: N_('편집기 화면 구성'),
    build(root) {
      const line = '#2c2c3a', side = '#1f1f2a', acc = '#40366f';
      const tab = (n, on) => `<span style="flex:1;text-align:center;padding:4px 0;border-radius:6px;white-space:nowrap;overflow:hidden;${on ? `background:${acc};color:#fff` : ''}">${n}</span>`;
      const box = 'border-radius:7px;box-shadow:inset 0 0 0 1px #3c3b52';
      const slide = (n, k, v) => `<div style="display:flex;align-items:center;gap:7px;height:22px"><span style="width:46px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</span><span style="flex:1;height:3px;border-radius:2px;background:linear-gradient(90deg,#7c66fc ${k}%,#33334a ${k}%);position:relative"><i style="position:absolute;top:-3px;left:calc(${k}% - 5px);width:9px;height:9px;border-radius:50%;background:#fff"></i></span><span style="width:38px;text-align:center;padding:2px 0;color:#e9e8f3;${box}">${v}</span></div>`;
      const tools = [['select', _t('선택'), 'V'], ['arrow', _t('화살표'), 'A'], ['text', _t('텍스트'), 'T'], ['shape', _t('도형'), 'U'], ['num', _t('단계 번호'), 'S'], ['pen', _t('펜'), 'P'], ['blur', _t('흐림/가리기'), 'B']];
      root.innerHTML = `${dark}
        <div class="win dark" style="left:30px;top:14px;width:840px;height:392px;background:${side};font-size:11px">
          <div class="abs" style="left:0;right:0;top:0;height:32px;border-bottom:1px solid ${line};display:flex;gap:12px;align-items:center;padding:0 12px;white-space:nowrap">
            <i class="ico" style="width:14px;height:14px;border-radius:4px;background:linear-gradient(135deg,#8672fc,#4e3ace)"></i><b style="font-weight:600">SnapMark</b><span>☰ ${_t('메뉴')}</span>
            <span style="display:flex;padding:2px;${box}"><span style="padding:3px 14px;border-radius:5px;background:${acc};color:#fff">${_t('편집')}</span><span style="padding:3px 10px">${_t('라이브러리')}</span></span>
            <span style="margin-left:auto;width:176px;box-sizing:border-box;padding:4px 10px;display:flex;justify-content:space-between;color:#a9a7bd;${box}">${_t('기능 검색')}<span>Ctrl+K</span></span><span style="color:#a9a7bd;letter-spacing:12px;margin-right:-12px">—▢✕</span></div>
          <div class="abs" style="left:0;right:0;top:32px;height:34px;border-bottom:1px solid ${line};display:flex;gap:9px;align-items:center;padding:0 12px;white-space:nowrap">
            <span style="padding:5px 12px;border-radius:7px;background:#6c5cf0;color:#fff">${_t('새 캡처')} ⌄</span><span style="padding:5px 11px;border-radius:7px;background:#2a2a37">◎ ${_t('녹화')}</span><span style="width:15px;height:15px;display:grid">${I.folder}</span><span style="width:15px;height:15px;display:grid">${I.download}</span><span style="color:#77758c">↶ ↷</span>
            <span style="align-self:stretch;display:flex;align-items:center;padding:0 12px;margin-left:6px;background:#2a2a37;border-radius:7px 7px 0 0;box-shadow:inset 0 -2px 0 #7c66fc;color:#fff">${_t('캡처 1 ✕')}</span><span style="color:#a9a7bd">${_t('캡처 2 ✕')}</span>
            <span style="margin-left:auto;padding:5px 11px;border-radius:7px;background:#2a2a37">${_t('복사')}</span><span style="padding:5px 11px;border-radius:7px;background:#2a2a37">${_t('공유')} ⌄</span></div>
          <div class="abs" style="left:0;top:67px;bottom:0;width:120px;border-right:1px solid ${line};padding:7px 6px;box-sizing:border-box">
            ${tools.map(([k, n, c], i) => `<div style="height:28px;margin-bottom:3px;border-radius:6px;display:flex;align-items:center;gap:8px;padding:0 8px;white-space:nowrap;color:${i === 1 ? '#fff' : '#d0cee0'};background:${i === 1 ? acc : 'transparent'}"><span style="width:14px;height:14px;flex:none;display:grid">${I[k]}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis">${n}</span><span style="font-size:9.5px;color:#8a88a0">${c}</span></div>`).join('')}
            <div style="padding:6px 8px;color:#a9a7bd">··· ${_t('더 보기')}</div></div>
          <div class="abs" style="left:121px;right:191px;top:67px;bottom:75px;background:#111118;background-image:radial-gradient(#24242f 1px,transparent 1px);background-size:18px 18px;overflow:hidden">
            <div data-r="img" class="abs photo ph-landscape" style="left:50%;top:46%;width:300px;height:176px;margin:-88px 0 0 -150px;border-radius:3px;box-shadow:0 10px 30px rgba(0,0,0,.5)"></div>
            <div class="abs" style="right:8px;bottom:8px;width:196px;height:24px;border-radius:7px;background:#2a2a37;display:flex;align-items:center;justify-content:space-between;padding:0 10px;box-sizing:border-box;font-size:10.5px;color:#c9c7da;white-space:nowrap"><span style="color:#a9a7bd">1200 × 760 px</span><span>−</span><span data-r="zoom" style="color:#fff">100%</span><span>＋</span></div></div>
          <div class="abs" style="left:121px;right:191px;bottom:0;height:74px;border-top:1px solid ${line};padding:6px 10px;font-size:10.5px;color:#d0cee0;overflow:hidden;box-sizing:border-box">
            ⌄ ${_t('최근 캡처')} <span style="color:#a99bff;margin-left:8px">${_t('모두 보기')}</span><div style="display:flex;gap:8px;margin-top:5px">${['ph-landscape', 'ph-city', 'ph-food', 'ph-product', 'ph-team', 'ph-portrait'].map((p, i) => `<div class="photo ${p}" style="flex:none;width:68px;height:40px;border-radius:5px;box-shadow:0 0 0 ${i ? 1 : 2}px ${i ? 'rgba(255,255,255,.08)' : '#8a76ff'}"></div>`).join('')}</div></div>
          <div class="abs" style="right:0;top:67px;bottom:0;width:190px;border-left:1px solid ${line};padding:8px 10px;box-sizing:border-box;font-size:10.5px;color:#d0cee0">
            <div style="display:flex;align-items:center;gap:7px;height:18px;margin-bottom:6px;font-size:11.5px"><span style="width:14px;height:14px;display:grid">${I.arrow}</span>${_t('화살표')}</div>
            <div style="display:flex;padding:2px;margin-bottom:7px;${box}">${tab(_t('기본'), 1)}${tab(_t('스타일'))}${tab(_t('효과'))}</div>
            <div style="padding:7px 8px;border-radius:7px;background:#2a2a37;margin-bottom:6px">${_t('색')}<div style="display:flex;justify-content:space-between;margin-top:6px">${['#ff5a52', '#ffb340', '#21b8a6', '#2578e6', '#7c5cff', '#17171f', '#fff'].map((c, i) => `<i style="width:15px;height:15px;border-radius:50%;background:${c};box-shadow:0 0 0 ${i === 3 ? '2px #2a2a37,0 0 0 3.5px #fff' : '1px rgba(255,255,255,.3)'}"></i>`).join('')}</div></div>
            ${slide(_t('두께'), 18, '6 px')}${slide(_t('불투명도'), 100, '100%')}
            <div class="abs" style="left:0;right:0;top:206px;border-top:1px solid ${line};padding:7px 10px"><div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:11.5px">${_t('레이어')}<span>＋</span></div>
            ${[[_t('글자'), '#2a2a37'], [_t('배경'), '']].map(([n, b], i) => `<div style="display:flex;align-items:center;gap:7px;height:32px;padding:0 6px;border-radius:5px;margin-bottom:3px;${i === 0 ? `background:${acc};box-shadow:inset 2px 0 0 #8a76ff;color:#fff` : ''}"><span style="width:13px;height:13px;display:grid">${I.eye}</span><span class="${b ? '' : 'photo ph-landscape'}" style="width:34px;height:23px;border-radius:3px;display:grid;place-items:center;${b ? 'background:#fff;color:#1d1c2b;font-weight:700' : ''}">${b ? 'T' : ''}</span><span style="flex:1">${n}</span><span style="width:12px;height:12px;display:grid;color:#a9a7bd">${I.lock}</span></div>`).join('')}</div></div></div>
        <div class="abs" data-r="hl" style="border:2px solid #8a76ff;border-radius:8px;box-shadow:0 0 0 2000px rgba(5,5,12,.55),0 0 20px rgba(138,118,255,.5);opacity:0"><span class="badge" data-r="hlb" style="left:-2px;top:-26px;font-size:12px;padding:4px 10px;white-space:nowrap"></span></div>`;
      const r = refs(root);
      const ox = 30, oy = 14;
      const A = [[0, 0, 840, 32, _t('위쪽 막대 — 메뉴·편집과 라이브러리 전환·기능 검색')], [0, 32, 840, 34, _t('명령 막대 — 새 캡처·녹화·문서 탭·복사·공유')], [0, 67, 120, 325, _t('도구')], [650, 67, 190, 205, _t('속성 패널')], [650, 273, 190, 119, _t('레이어 패널')], [121, 318, 528, 74, _t('최근 캡처')], [445, 285, 196, 24, _t('확대·축소')]];
      const at = [.4, 1.7, 3.0, 4.2, 5.4, 6.5, 7.6];
      return t => {
        let k = 0; for (let i = 0; i < at.length; i++) if (t >= at[i]) k = i;
        const p = k === 0 ? 1 : seg(t, at[k], at[k] + .4);
        const a = A[Math.max(0, k - 1)], b = A[k];
        const v = [0, 1, 2, 3].map(j => lerp(a[j], b[j], p));
        css(r.hl, { left: (ox + v[0] - 3) + 'px', top: (oy + v[1] - 3) + 'px', width: (v[2] + 2) + 'px', height: (v[3] + 2) + 'px', opacity: seg(t, .3, .6) * (1 - seg(t, 9.8, 10.2)) });
        r.hlb.textContent = (p > .5 ? b : a)[4];
        css(r.hlb, { top: (v[1] < 40 ? v[3] + 10 : -28) + 'px', left: v[0] > 600 ? 'auto' : '-2px', right: v[0] > 600 ? '-2px' : 'auto' });
        const z = 1 + seg(t, 8.2, 9.2) * .4;
        css(r.img, { transform: `scale(${z})` });
        r.zoom.textContent = Math.round(z * 100) + '%';
      };
    },
  });

  // ── 그 밖의 편집 도구
  add({
    id: 'tools2', dur: 9, title: N_('말풍선·스포트라이트·돋보기·가운데 잘라내기'),
    build(root) {
      root.innerHTML = `${dark}
        <div class="abs" style="left:150px;top:24px;width:600px;height:372px;border-radius:10px;background:#fff;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.5);color:#1d1c2b">
          <div data-r="pg" style="position:absolute;left:0;top:0;width:600px;height:372px">
            <div class="abs photo ph-product" style="left:26px;top:24px;width:250px;height:250px;border-radius:12px"></div>
            <div class="abs" style="left:304px;top:30px;font:700 20px var(--font-display)">${_t('세라믹 머그 · 민트')}</div>
            <div class="abs" style="left:306px;top:64px;font-size:12px;color:#6c6a80">${_t('보온 6시간 · 350ml')}</div>
            <div class="abs" data-r="price" style="left:304px;top:96px;font:700 24px var(--font-display);color:#2f6bff">${_t('18,900원')}</div>
            <div class="abs" style="left:304px;top:142px;width:150px;height:36px;border-radius:8px;background:#2f6bff;color:#fff;display:grid;place-items:center;font-size:13px;font-weight:600">${_t('장바구니')}</div>
            ${lines(304, 200, [250, 230, 246, 200, 240, 180], 15)}
            ${lines(26, 296, [540, 500, 520, 300], 16)}
          </div>
          <div data-r="cut" class="abs" style="left:0;right:0;top:196px;height:90px;background:repeating-linear-gradient(135deg,rgba(255,77,94,.22) 0 8px,rgba(255,77,94,.1) 8px 16px);border-top:2px dashed #ff4d5e;border-bottom:2px dashed #ff4d5e;opacity:0"></div>
          <svg data-r="zig" class="abs" style="left:0;top:194px;opacity:0" width="600" height="8"><path d="${Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${i % 2 ? 0 : 7}`).join(' ')}" fill="none" stroke="#b9b7c9" stroke-width="1.5"/></svg>
          <div data-r="spot" class="abs" style="left:296px;top:88px;width:170px;height:48px;border-radius:12px;box-shadow:0 0 0 2000px rgba(8,8,18,.62);opacity:0"></div>
          <div data-r="bub" class="abs" style="left:186px;top:20px;padding:10px 14px;border-radius:14px;background:#ff4d5e;color:#fff;font:700 14px var(--font);box-shadow:0 8px 20px rgba(255,77,94,.4);opacity:0;transform-origin:20% 100%"><span data-r="bubt"></span><i style="position:absolute;left:22px;bottom:-9px;width:18px;height:18px;background:#ff4d5e;transform:rotate(45deg);border-radius:3px"></i></div>
          <svg class="abs" style="left:0;top:0" width="600" height="372"><path data-r="mline" d="M128 196 L 440 150" stroke="#8a76ff" stroke-width="2" stroke-dasharray="5 4" fill="none" opacity="0"/></svg>
          <div data-r="mag" class="abs photo" style="left:440px;top:86px;width:132px;height:132px;border-radius:50%;background-image:url(img/product.jpg);background-size:500px 500px;background-position:-170px -330px;border:4px solid #8a76ff;box-shadow:0 10px 26px rgba(0,0,0,.35);opacity:0"></div>
        </div>
        <div class="glass" style="left:4px;top:24px;width:146px;padding:8px">
          ${[[_t('말풍선'), 'D'], [_t('스포트라이트'), 'O'], [_t('돋보기'), 'M'], [_t('가운데 잘라내기'), 'X']].map(([n, k]) => `<div data-r="tl" style="display:flex;justify-content:space-between;gap:6px;white-space:nowrap;padding:7px 6px;border-radius:7px;font-size:12px;margin-bottom:2px">${n}<kbd style="padding:0 5px;min-width:0">${k}</kbd></div>`).join('')}</div>`;
      const r = refs(root);
      const tls = arr(r.tl);
      return t => {
        const cur = t < 2.2 ? 0 : t < 4.0 ? 1 : t < 5.9 ? 2 : 3;
        tls.forEach((el, i) => css(el, { background: i === cur ? 'rgba(124,102,252,.35)' : 'transparent', color: i === cur ? '#fff' : '#c9c7da' }));
        const bp = seg(t, .3, .7, E.back);
        css(r.bub, { opacity: clamp(bp * 2), transform: `scale(${bp})` });
        r.bubt.textContent = typed(_t('새로 나왔어요!'), seg(t, .7, 1.5, E.lin));
        const sp = seg(t, 2.3, 2.7) * (1 - seg(t, 3.8, 4.1));
        css(r.spot, { opacity: sp });
        const mp = seg(t, 4.1, 4.6, E.back) * (1 - seg(t, 5.7, 5.95));
        css(r.mag, { opacity: clamp(mp * 2), transform: `scale(${mp})` });
        css(r.mline, { opacity: mp });
        const cp = seg(t, 6.0, 6.4) * (1 - seg(t, 7.0, 7.2));
        css(r.cut, { opacity: cp });
        const collapse = seg(t, 7.0, 7.7);
        // 가운데 띠를 잘라 아래를 끌어올린다 (아래 영역만 위로)
        r.pg.style.clipPath = collapse > 0 ? `polygon(0 0,100% 0,100% ${196}px,0 ${196}px)` : 'none';
        if (!r.low) { r.low = r.pg.cloneNode(true); r.low.removeAttribute('data-r'); r.pg.parentNode.insertBefore(r.low, r.pg.nextSibling); }
        css(r.low, { clipPath: `polygon(0 ${286}px,100% ${286}px,100% 100%,0 100%)`, transform: `translateY(${-90 * collapse}px)`, opacity: collapse > 0 ? 1 : 0 });
        css(r.zig, { opacity: seg(t, 7.6, 7.8) });
      };
    },
  });

  // ── 효과
  add({
    id: 'effects', dur: 9, title: N_('테두리·그림자·가장자리·워터마크·프레임'),
    build(root) {
      const fx = [_t('테두리'), _t('그림자'), _t('찢긴 가장자리'), _t('워터마크'), _t('기기 프레임')];
      const torn = Array.from({ length: 25 }, (_, i) => `${i * 100 / 24}% ${i % 2 ? 94 : 100}%`).reverse().join(',');
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(80% 90% at 40% 30%,#2a2160,#0e0e17 70%)"></div>
        <div data-r="dev" class="abs" style="left:110px;top:44px;width:420px;height:290px;border-radius:16px;background:#1c1c24;box-shadow:0 0 0 2px #3a3a48,0 24px 50px rgba(0,0,0,.6);opacity:0"><i style="position:absolute;left:-30px;right:-30px;bottom:-18px;height:18px;border-radius:0 0 14px 14px;background:linear-gradient(#cfcfda,#9a9aa8)"></i></div>
        <div data-r="pic" class="abs" style="left:140px;top:70px;width:360px;height:236px">
          <div data-r="inner" class="photo ph-landscape" style="position:absolute;inset:0;border-radius:2px"></div>
          <div data-r="wm" style="position:absolute;inset:0;overflow:hidden;opacity:0;background-image:repeating-linear-gradient(-30deg,transparent 0 40px,transparent 40px 80px)">
            ${Array.from({ length: 12 }, (_, i) => `<span style="position:absolute;left:${(i % 4) * 100 - 10}px;top:${Math.floor(i / 4) * 80 + 10}px;transform:rotate(-24deg);color:rgba(255,255,255,.55);font:700 18px var(--font);letter-spacing:.1em">SAMPLE</span>`).join('')}</div></div>
        <div class="glass" style="left:610px;top:60px;width:240px;padding:10px">
          <div style="font-size:11px;color:#a9a7bd;font-weight:600;margin:4px 6px 8px">${_t('효과')}</div>
          ${fx.map(n => `<div data-r="fx" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;font-size:12.5px;margin-bottom:2px"><span style="width:16px;height:16px;display:grid;color:#b9aefc">${I.ai}</span>${n}<span data-r="fxc" style="margin-left:auto;color:#3ccf8e;opacity:0">✓</span></div>`).join('')}</div>`;
      const r = refs(root);
      const fxs = arr(r.fx), fxc = arr(r.fxc);
      const at = [.5, 1.9, 3.3, 4.7, 6.1];
      return t => {
        const on = at.map(a => seg(t, a, a + .5));
        const reset = seg(t, 8.3, 8.8);
        const o = on.map(p => p * (1 - reset));
        fxs.forEach((el, i) => css(el, { background: t >= at[i] && t < (at[i + 1] ?? 8.2) ? 'rgba(124,102,252,.3)' : 'transparent' }));
        fxc.forEach((el, i) => css(el, { opacity: o[i] }));
        css(r.inner, { boxShadow: `0 0 0 ${8 * o[0]}px #fff` });
        css(r.pic, { filter: `drop-shadow(0 ${18 * o[1]}px ${26 * o[1]}px rgba(0,0,0,${.6 * o[1]}))`, transform: `scale(${1 - .12 * o[4]}) translateY(${-6 * o[4]}px)` });
        r.inner.style.clipPath = o[2] > .01 ? `polygon(0 0,100% 0,${torn.split(',').map(pt => { const [x, y] = pt.trim().split(' '); return `${x} ${100 - (100 - parseFloat(y)) * o[2]}%`; }).join(',')})` : 'none';
        css(r.wm, { opacity: o[3] });
        css(r.dev, { opacity: o[4], transform: `scale(${lerp(1.1, 1, o[4])})` });
      };
    },
  });

  // ── 동영상 편집·GIF
  add({
    id: 'videoedit', dur: 9, title: N_('구간 잘라 저장하고 GIF 만들기'),
    build(root) {
      root.innerHTML = `${dark}
        ${win('dark', _t('SnapMark 편집기'), `
          <div class="abs" style="left:0;right:0;top:0;height:26px;background:#1a1a23;font-size:11px;display:flex"><span style="padding:5px 12px;background:#2c2c3c;color:#fff">${_t('설치 안내 녹화.mp4 ✕')}</span></div>
          <div class="abs" style="right:0;top:26px;bottom:0;width:270px;background:#1a1a23;border-left:1px solid #2c2c3a;padding:12px 14px;font-size:11.5px;color:#a9a7bd"><div style="font-weight:600;margin-bottom:8px">${_t('구간')} <span style="font-weight:400;color:#e9e8f3;margin-left:8px">00:08 – 00:26</span></div><div style="padding:7px 0;border-radius:7px;background:#2c2c3c;text-align:center;color:#e9e8f3">${_t('이 프레임을 이미지로')}</div></div>
          <div class="abs photo ph-city" style="left:20px;top:36px;width:520px;height:214px;border-radius:8px"><span data-r="play" style="position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.9);display:grid;place-items:center;color:#14131c;padding-left:4px"><span style="width:20px;height:20px;display:grid">${I.play}</span></span></div>
          <div class="abs" style="left:20px;top:268px;width:520px;height:48px;border-radius:7px;overflow:hidden;display:flex">${['ph-city', 'ph-landscape', 'ph-food', 'ph-team', 'ph-product', 'ph-city', 'ph-landscape', 'ph-food'].map(p => `<div class="photo ${p}" style="flex:1;opacity:.75"></div>`).join('')}</div>
          <div data-r="rng" class="abs" style="top:266px;height:52px;border:2.5px solid #ffc846;border-radius:8px;background:rgba(255,200,70,.12);opacity:0"></div>
          <div data-r="ph" class="abs" style="top:262px;width:2px;height:60px;background:#ff4d5e;box-shadow:0 0 6px #ff4d5e"></div>
          <div class="abs" style="left:20px;top:330px;font-size:11.5px;color:#a9a7bd;font-variant-numeric:tabular-nums" data-r="tc">00:00 / 00:42</div>
          <div class="abs" style="right:290px;top:319px;display:flex;gap:8px"><span data-r="savec" style="padding:7px 12px;border-radius:7px;background:#2c2c3c;font-size:11.5px">${_t('선택 구간만 저장')}</span><span data-r="gifb" style="padding:7px 12px;border-radius:7px;background:#2c2c3c;font-size:11.5px">${_t('GIF 만들기')}</span></div>`, 'style="left:40px;top:20px;width:820px;height:380px"')}
        <div class="glass" data-r="gif" style="left:600px;top:158px;width:250px;padding:10px 14px;opacity:0">
          <div style="font-size:13px;font-weight:600;margin-bottom:10px">${_t('GIF 만들기')}</div>
          ${[_t('화면 녹화용 (선명한 글자)'), _t('동영상용 (부드러운 색)'), _t('작은 파일'), _t('고품질')].map((n, i) => `<div data-r="opt" style="display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:7px;font-size:12px"><i style="width:14px;height:14px;border-radius:50%;border:2px solid #8a76ff;display:grid;place-items:center"><i data-r="dot" style="width:6px;height:6px;border-radius:50%;background:#8a76ff;opacity:${i ? 0 : 1}"></i></i>${n}</div>`).join('')}
          <div style="height:5px;border-radius:3px;background:rgba(255,255,255,.1);margin:12px 0 6px;overflow:hidden"><i data-r="pg" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8a76ff,#3ccf8e)"></i></div>
          <div data-r="gs" style="font-size:11px;color:#a9a7bd">&nbsp;</div></div>`;
      const r = refs(root);
      const X = p => 40 + 20 + p * 520;
      return t => {
        const play = t < 1.6;
        css(r.play, { opacity: play ? 0 : 1 });
        const hp = track(t, [[0, .05], [1.6, .38], [2.0, .38], [3.2, .38]])[0];
        css(r.ph, { left: (X(hp) - 40 - 1) + 'px' });
        const a = .2, b = track(t, [[2.0, .2], [3.0, .62]])[0];
        css(r.rng, { left: (X(a) - 40) + 'px', width: Math.max(0, (b - a) * 520) + 'px', opacity: seg(t, 1.9, 2.1) });
        const sec = Math.round(hp * 42);
        r.tc.textContent = `00:${String(sec).padStart(2, '0')} / 00:42` + (t > 3 ? `   ${_t('·   선택 00:08 – 00:26')}` : '');
        css(r.savec, { background: t > 3.1 && t < 3.9 ? '#7c66fc' : '#2c2c3c' });
        css(r.gifb, { background: t > 4.0 ? '#7c66fc' : '#2c2c3c' });
        show(r.gif, seg(t, 4.2, 4.6, E.out), 12);
        const sel = t < 5.2 ? 0 : 0;
        arr(r.dot).forEach((d, i) => css(d, { opacity: i === sel ? 1 : 0 }));
        arr(r.opt).forEach((o, i) => css(o, { background: i === sel ? 'rgba(124,102,252,.22)' : 'transparent' }));
        const g = seg(t, 5.4, 7.2, E.io);
        css(r.pg, { width: g * 100 + '%' });
        r.gs.textContent = t < 5.4 ? ' ' : g < 1 ? _t('만드는 중… {0}%', Math.round(g * 100)) : _t('✓ 설치 안내.gif · 2.4 MB · 18초');
        css(r.gs, { color: g >= 1 ? '#7df0b8' : '#a9a7bd' });
      };
    },
  });

  // ── 자막: 말소리(파형)를 읽어 시간이 붙은 글로 바꾸고, 재생하면 화면 아래에 나온다
  add({
    id: 'subtitle', dur: 11, title: N_('말소리를 자막으로'),
    build(root) {
      const said = [
        [.04, .29, '00:01', _t('이 컵은 손으로 빚었습니다.')],
        [.36, .62, '00:05', _t('손잡이가 넓어 잡기 편합니다.')],
        [.69, .95, '00:09', _t('식기세척기에 넣어도 됩니다.')],
      ];
      const W = 500, bars = 84;
      const voice = i => said.findIndex(([a, b]) => i / bars >= a && i / bars <= b);
      const high = i => voice(i) < 0 ? 4 : 10 + 30 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53 + 1));
      root.innerHTML = `${dark}
        <div class="abs photo ph-product" style="left:34px;top:26px;width:${W}px;height:252px;border-radius:10px;overflow:hidden">
          <div data-r="cap" style="position:absolute;left:24px;right:24px;bottom:16px;text-align:center;opacity:0"><span data-r="capt" style="display:inline-block;padding:7px 14px;border-radius:7px;background:rgba(10,10,16,.82);color:#fff;font-size:16px;font-weight:600;line-height:1.35"></span></div></div>
        <div class="abs" style="left:34px;top:296px;width:${W}px;height:56px;border-radius:8px;background:#20202c;overflow:hidden">
          ${Array.from({ length: bars }, (_, i) => `<i data-r="bar" style="position:absolute;left:${(i + .5) / bars * W - 1.5}px;top:${28 - high(i) / 2}px;width:3px;height:${high(i)}px;border-radius:2px;background:#5a5870"></i>`).join('')}
          <div data-r="ph" style="position:absolute;top:0;left:0;width:2px;height:56px;background:#ffc846"></div></div>
        <div class="abs" data-r="st" style="left:34px;top:366px;width:${W}px;font-size:12.5px;color:#b9b7cc"></div>
        <div class="glass" style="left:560px;top:26px;width:306px;height:326px;padding:16px">
          <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;margin-bottom:12px"><span style="width:18px;height:18px;display:grid;color:#b9aefc">${I.ai}</span>${_t('자막')}</div>
          ${said.map(([, , at]) => `<div data-r="row" style="display:flex;gap:10px;padding:10px;border-radius:8px;margin-bottom:6px;font-size:13px;line-height:1.45;min-height:58px;opacity:.25"><span style="flex:none;color:#a9a7bd;font-variant-numeric:tabular-nums">${at}</span><span data-r="txt" style="color:#f1f0fa"></span></div>`).join('')}
          <div data-r="srt" style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:12.5px;color:#c9ffe5;opacity:0">${ok}${_t('자막 파일(SRT)도 저장')}</div></div>`;
      const r = refs(root);
      const rows = arr(r.row), txts = arr(r.txt), wave = arr(r.bar);
      return t => {
        // 0.6~5.6초: 말소리를 훑으며 글로 바꾼다. 6.4초부터: 다시 재생하며 자막이 나온다
        const scan = seg(t, .6, 5.6), replay = seg(t, 6.6, 10.6);
        const at = t < 6.4 ? scan : replay;
        css(r.ph, { left: at * (W - 2) + 'px' });
        wave.forEach((el, i) => css(el, { background: voice(i) >= 0 && i / bars <= scan ? '#8a76ff' : '#5a5870' }));
        const now = said.findIndex(([a, b]) => at >= a && at <= b + .03);
        said.forEach(([a, b, , text], i) => {
          const p = seg(scan, a, b);
          txts[i].textContent = typed(text, p);
          css(rows[i], { opacity: p > 0 ? 1 : .25, background: now === i && (t < 5.8 || t > 6.6) ? 'rgba(124,102,252,.26)' : 'transparent' });
        });
        css(r.srt, { opacity: seg(t, 5.7, 6.1) });
        const on = t > 6.6 && now >= 0;
        css(r.cap, { opacity: on ? 1 : 0 });
        if (on) r.capt.textContent = said[now][3];
        r.st.textContent = t < 5.7 ? _t('말소리를 글로 바꾸는 중… {0}%', Math.round(scan * 100)) : t < 6.6 ? _t('자막 {0}줄을 만들었습니다', said.length) : _t('재생하면 자막이 함께 나옵니다');
      };
    },
  });

  // ── AI 지우기·얼굴 가리기
  add({
    id: 'erase', dur: 8.5, title: N_('개체 지우기와 얼굴 자동 가리기'),
    build(root) {
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(80% 90% at 50% 0%,#2a2160,#0e0e17 70%)"></div>
        <div class="glass" style="left:34px;top:26px;width:404px;height:320px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px"><span style="width:18px;height:18px;display:grid;color:#b9aefc">${I.ai}</span>${_t('개체 지우기')}<span data-r="d1" style="margin-left:auto;font-size:11px;color:#c9ffe5;background:rgba(60,207,142,.2);padding:2px 8px;border-radius:99px;opacity:0">${_t('완료')}</span></div>
          <div style="position:relative;height:258px;border-radius:10px;overflow:hidden">
            <div class="photo ph-landscape" style="position:absolute;inset:0"></div>
            <div data-r="stamp" style="position:absolute;left:224px;top:40px;padding:8px 14px;border:4px solid #ff4d5e;border-radius:10px;color:#ff4d5e;font:800 26px var(--font);transform:rotate(-12deg);background:rgba(255,255,255,.6)">${_t('초안')}</div>
            <svg style="position:absolute;inset:0" width="376" height="258"><path data-r="brush" d="M214 70 C 250 40, 300 44, 330 60 C 300 80, 250 92, 220 96 C 260 104, 300 102, 330 90" fill="none" stroke="rgba(138,118,255,.55)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div></div>
        <div class="glass" style="left:462px;top:26px;width:404px;height:320px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px"><span style="width:18px;height:18px;display:grid;color:#b9aefc">${I.ai}</span>${_t('얼굴 자동 가리기')}<span data-r="d2" style="margin-left:auto;font-size:11px;color:#c9ffe5;background:rgba(60,207,142,.2);padding:2px 8px;border-radius:99px;opacity:0">${_t('얼굴 3개')}</span></div>
          <div style="position:relative;width:376px;height:251px;border-radius:10px;overflow:hidden">
            <div class="photo ph-team" style="position:absolute;inset:0"></div>
            ${[[.235, .23], [.525, .25], [.855, .25]].map(([x, y]) => `<div data-r="face" style="position:absolute;left:${x * 376 - 34}px;top:${y * 251 - 40}px;width:68px;height:80px;border-radius:40%;border:2px solid #8a76ff;backdrop-filter:blur(0px);opacity:0"></div>`).join('')}
          </div></div>
        <div class="pill" data-r="lock" style="left:270px;top:364px;background:rgba(60,207,142,.14);color:#d8ffee">${I.lock}${_t('이 PC 안에서 처리합니다')}</div>`;
      const r = refs(root);
      const len = r.brush.getTotalLength ? r.brush.getTotalLength() : 400;
      r.brush.style.strokeDasharray = len;
      return t => {
        const bp = seg(t, .5, 1.8, E.lin);
        css(r.brush, { strokeDashoffset: len * (1 - bp), opacity: 1 - seg(t, 2.2, 2.6) });
        const er = seg(t, 2.2, 3.0);
        css(r.stamp, { opacity: 1 - er, filter: `blur(${er * 6}px)` });
        css(r.d1, { opacity: seg(t, 3.0, 3.3) });
        arr(r.face).forEach((f, i) => {
          const p = seg(t, 3.8 + i * .25, 4.2 + i * .25, E.back);
          const b = seg(t, 5.0, 5.6);
          css(f, { opacity: clamp(p * 2), transform: `scale(${p})`, backdropFilter: `blur(${b * 12}px)`, borderColor: b > .5 ? 'transparent' : '#8a76ff' });
        });
        css(r.d2, { opacity: seg(t, 5.6, 5.9) });
        show(r.lock, seg(t, 6.2, 6.6, E.out), 10);
      };
    },
  });

  // ── 화면 고정·색 추출·QR
  add({
    id: 'pin', dur: 9, title: N_('화면 고정·색 추출·QR 읽기'),
    build(root) {
      let qr = ''; let seed = 7;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
        const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        let on = rnd() > .5;
        if (finder) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5); }
        if (on) qr += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
      root.innerHTML = `${desk}
        ${win('', _t('디자인 시안 — 문서'), `
          <div class="abs" style="left:24px;top:20px;display:flex;gap:10px">${['#e9a23b', '#2f6bff', '#3ccf8e', '#ff4d5e', '#7c66fc'].map(c => `<div style="width:56px;height:56px;border-radius:10px;background:${c}"></div>`).join('')}</div>
          ${lines(24, 96, [300, 270, 290, 200], 15)}
          <svg class="abs" style="left:350px;top:96px" width="104" height="104" viewBox="-1 -1 23 23"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#14131c">${qr}</g></svg>
          <div data-r="scan" class="abs" style="left:350px;top:96px;width:104px;height:3px;background:#8a76ff;box-shadow:0 0 10px #8a76ff;opacity:0"></div>`, 'style="left:60px;top:40px;width:480px;height:240px"')}
        <div data-r="pin" class="abs" style="left:590px;top:36px;width:240px;height:160px;border-radius:8px;box-shadow:0 0 0 2px #8a76ff,0 20px 40px rgba(0,0,0,.5);transform-origin:50% 50%">
          <div class="photo ph-food" style="position:absolute;inset:0;border-radius:8px"></div>
          <span style="position:absolute;right:-8px;top:-10px;width:24px;height:24px;border-radius:50%;background:#7c66fc;display:grid;place-items:center;color:#fff;font-size:12px">📌</span>
          <span data-r="pinv" class="badge" style="left:8px;bottom:8px;top:auto">100%</span></div>
        <div data-r="loupe" class="abs" style="width:92px;height:92px;border-radius:50%;overflow:hidden;border:3px solid #fff;box-shadow:0 8px 20px rgba(0,0,0,.5);opacity:0;background:#e9a23b;background-image:linear-gradient(rgba(0,0,0,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.12) 1px,transparent 1px);background-size:11.5px 11.5px">
          <i style="position:absolute;left:40px;top:40px;width:12px;height:12px;border:2px solid #fff;box-shadow:0 0 0 1px #000"></i></div>
        <div data-r="hex" class="badge" style="opacity:0">#E9A23B</div>
        ${toast('t1', 300, 350, _t('#E9A23B 복사했습니다'), 'HEX · RGB(233, 162, 59)')}
        ${toast('t2', 300, 350, _t('QR 코드를 읽었습니다'), _t('https://example.com/guide — 눌러서 열기'))}
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      return t => {
        const z = 1 + .25 * seg(t, .6, 1.3) ;
        const op = 1 - .45 * seg(t, 1.6, 2.2) * (1 - seg(t, 2.6, 3.0));
        css(r.pin, { transform: `scale(${z})`, opacity: op });
        r.pinv.textContent = t < 1.5 ? `${Math.round(z * 100)}%` : `${_t('불투명도')} ${Math.round(op * 100)}%`;
        const [mx, my] = track(t, [[0, 500, 380], [.5, 710, 116], [2.9, 712, 118], [3.4, 112, 108], [3.6, 112, 108], [5.5, 300, 300], [6.0, 460, 190], [8, 460, 190]]);
        cursorAt(r.cur, mx, my, t > 3.3 && t < 4.6 ? 0 : 1);
        const lp = t > 3.3 && t < 4.6 ? 1 : 0;
        css(r.loupe, { left: (mx - 46) + 'px', top: (my - 46) + 'px', opacity: lp });
        css(r.hex, { left: (mx + 52) + 'px', top: (my + 30) + 'px', opacity: lp });
        ripple(r.rip, t, lastClick(t, [4.2, 6.1]), mx, my);
        toastAt(r.t1, t, 4.3, 5.4);
        const sc = seg(t, 6.1, 7.1, E.lin);
        css(r.scan, { top: (96 + sc * 100) + 'px', opacity: t > 6.1 && t < 7.15 ? 1 : 0 });
        toastAt(r.t2, t, 7.2, 8.7);
      };
    },
  });

  // ── 단축키
  add({
    id: 'keys', dur: 9.5, title: N_('자주 쓰는 단축키'),
    build(root) {
      const rows = [
        ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'PrtSc'],
        ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Back'],
        ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
        ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter'],
        ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift~'],
        ['Ctrl', 'Win', 'Alt', 'Space', 'Alt~', 'Ctrl~'],
      ];
      const wide = { Back: 1.8, Tab: 1.4, '\\': 1.4, Caps: 1.7, Enter: 2.1, Shift: 2.2, 'Shift~': 2.6, Ctrl: 1.4, Win: 1.2, Alt: 1.2, Space: 6.6, 'Alt~': 1.2, 'Ctrl~': 1.4, PrtSc: 1.3 };
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(90% 90% at 50% 20%,#25204d,#0e0e17 75%)"></div>
        <div class="abs" style="left:0;right:0;top:26px;text-align:center"><div data-r="combo" style="font:700 30px var(--font-display);color:#fff;letter-spacing:-.01em"></div><div data-r="act" style="font-size:15px;color:#b9b7cc;margin-top:6px"></div></div>
        <div class="abs" style="left:110px;top:128px;width:680px;padding:14px;border-radius:16px;background:linear-gradient(180deg,#2b2b38,#1d1d27);box-shadow:0 0 0 1px rgba(255,255,255,.06),0 30px 60px rgba(0,0,0,.5)">
          ${rows.map(row => `<div style="display:flex;gap:5px;margin-bottom:5px">${row.map(k => `<div data-r="k" data-k="${k}" style="flex:${wide[k] || 1};height:${row[0] === 'Esc' ? 26 : 38}px;border-radius:6px;background:#3a3a4a;color:#d8d6ea;font:600 ${k.length > 3 ? 10 : 11.5}px var(--font);display:grid;place-items:center;box-shadow:0 2px 0 #23232e;transition:background .12s,transform .12s">${k.replace(/~$/, '')}</div>`).join('')}</div>`).join('')}
        </div>`;
      const r = refs(root);
      const ks = arr(r.k);
      const L = [[['PrtSc'], 'PrintScreen', _t('캡처 (마지막에 쓴 방식)')], [['Ctrl', 'Shift', 'C'], 'Ctrl + Shift + C', _t('캡처 창')], [['Ctrl', 'Shift', 'R'], 'Ctrl + Shift + R', _t('녹화 시작 / 정지')],
        [['Ctrl', 'Shift', 'G'], 'Ctrl + Shift + G', _t('단계 캡처')], [['Ctrl', 'Shift', 'Q'], 'Ctrl + Shift + Q', _t('QR·바코드 읽기')], [['F1'], 'F1', _t('도움말')]];
      return t => {
        const i = Math.min(L.length - 1, Math.floor(t / 1.5));
        const local = t - i * 1.5;
        const [keys, combo, act] = L[i];
        r.combo.textContent = combo; r.act.textContent = act;
        const p = seg(local, 0, .25, E.out);
        css(r.combo, { opacity: p, transform: `translateY(${(1 - p) * 8}px)` }); css(r.act, { opacity: p });
        ks.forEach(el => {
          const k = el.dataset.k.replace(/~$/, '');
          const on = keys.includes(k) && local > .15 && local < 1.3 && !(el.dataset.k.endsWith('~'));
          css(el, { background: on ? 'linear-gradient(180deg,#8a76ff,#6c55f2)' : '#3a3a4a', color: on ? '#fff' : '#d8d6ea', transform: on ? 'translateY(2px)' : 'none', boxShadow: on ? '0 0 16px rgba(138,118,255,.6)' : '0 2px 0 #23232e' });
        });
      };
    },
  });

  // ── 설정·테마
  add({
    id: 'settings', dur: 8.5, title: N_('처음 설정 다시 하기와 테마'),
    build(root) {
      const steps = [_t('환영'), _t('캡처 단축키'), _t('캡처한 뒤'), _t('저장 위치'), _t('시작과 모양')];
      root.innerHTML = `${desk}
        <div data-r="w" class="win dark" style="left:150px;top:24px;width:600px;height:372px;transition:background .4s,color .4s"><div class="bar"><i class="ico"></i>${_t('SnapMark 처음 설정')}<div class="ctl"><span>✕</span></div></div>
          <div class="body">
            <div class="abs" style="left:28px;right:28px;top:14px;display:flex;gap:6px">${steps.map(n => `<div data-r="st" style="flex:1;min-width:0;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><i data-r="sn" style="display:block;height:4px;border-radius:2px;margin-bottom:6px"></i>${n}</div>`).join('')}</div>
            <div class="abs" data-r="ttl" style="left:28px;top:60px;font:700 18px var(--font-display)"></div>
            <div data-r="pane" class="abs" style="left:28px;right:28px;top:100px;font-size:12.5px">
              <div style="display:flex;align-items:center;justify-content:space-between;height:32px;margin-bottom:12px">${_t('밝기')}
                <div style="position:relative;display:flex;width:384px;height:32px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(127,127,160,.45)"><i data-r="tk" style="position:absolute;top:2px;bottom:2px;width:124px;border-radius:6px;transition:left .3s"></i>${[_t('Windows 설정 따르기'), _t('어둡게'), _t('밝게')].map(n => `<span style="flex:1;min-width:0;display:grid;place-items:center;position:relative;font-size:11.5px;white-space:nowrap">${n}</span>`).join('')}</div></div>
              ${[_t('Windows 시작할 때 자동 실행'), _t('새 버전 알림'), _t('주요 기능 둘러보기')].map(n => `<div style="display:flex;justify-content:space-between;align-items:center;height:40px;box-sizing:border-box;border-bottom:1px solid rgba(127,127,160,.2)">${n}<span data-r="tg">${toggle(false)}</span></div>`).join('')}
            </div>
            <div class="abs" style="right:28px;bottom:16px;display:flex;gap:8px;font-size:12.5px"><span style="padding:8px 18px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(127,127,160,.45)">${_t('이전')}</span><span data-r="next" style="min-width:44px;text-align:center;padding:8px 18px;border-radius:7px;background:#6c5cf0;color:#fff;font-weight:600"></span></div>
          </div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const sns = arr(r.sn), sts = arr(r.st), tgs = arr(r.tg).map(x => x.firstElementChild);
      return t => {
        const step = Math.min(4, Math.floor(t / .5));
        const light = t >= 3.0;
        sns.forEach((el, i) => css(el, { background: i <= step ? '#8a76ff' : 'rgba(127,127,160,.3)' }));
        sts.forEach((el, i) => css(el, { opacity: i === step ? 1 : .65, fontWeight: i === step ? 600 : 400 }));
        r.ttl.textContent = steps[step];
        css(r.pane, { opacity: seg(t, 2.0, 2.3) });
        css(r.w, { background: light ? '#fbfbfe' : '#1f1f2a', color: light ? '#1d1c2b' : '#e9e8f3' });
        css(r.tk, { left: (light ? 258 : 130) + 'px', background: light ? '#d9d2ff' : '#40366f' });
        r.w.querySelector('.bar').style.background = light ? '#f1f0f7' : '#262632';
        r.w.querySelector('.bar').style.color = light ? '#55536a' : '#a9a7bd';
        [t >= 4.0, t >= 4.7, t >= 5.4].forEach((v, i) => setToggle(tgs[i], v));
        const [mx, my] = track(t, [[0, 700, 380], [2.6, 658, 170], [3.0, 658, 170], [3.7, 705, 218], [4.1, 705, 218], [4.5, 705, 258], [4.8, 705, 258], [5.2, 705, 298], [5.5, 705, 298], [6.0, 684, 364], [8, 684, 364]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [2.95, 3.95, 4.65, 5.35, 6.2]), mx, my);
        r.next.textContent = step === 4 ? _t('끝내기 ✓') : _t('다음');
        css(r.next, { transform: `scale(${t > 6.15 && t < 6.35 ? .95 : 1})` });
      };
    },
  });

  // ── 문제 해결
  add({
    id: 'trouble', dur: 9, title: N_('자주 묻는 문제 두 가지'),
    build(root) {
      root.innerHTML = `<div class="abs" style="inset:0;background:radial-gradient(80% 90% at 50% 0%,#2a2160,#0e0e17 70%)"></div>
        <div class="glass" style="left:34px;top:26px;width:404px;height:340px;padding:14px">
          <div style="font-size:13px;font-weight:600;margin-bottom:12px">${_t('PrintScreen을 눌러도 캡처가 안 될 때')}</div>
          <div class="key" data-r="key" style="left:24px;top:56px">PrtSc</div>
          <div data-r="bad" class="abs" style="left:130px;top:56px;padding:10px 14px;border-radius:10px;background:rgba(255,77,94,.16);color:#ffd2d7;font-size:12px;opacity:0">${_t('✕ Windows가 키를 먼저 가져감')}</div>
          <div data-r="set" class="abs" style="left:24px;top:124px;right:24px;padding:12px 14px;border-radius:10px;background:#fbfbfe;color:#1d1c2b;font-size:12px;opacity:0">
            <div style="font-size:11px;color:#8a889c;margin-bottom:6px">${_t('Windows 설정 › 접근성 › 키보드')}</div>
            <div style="display:flex;justify-content:space-between;align-items:center">${_t('Print Screen 키로 화면 캡처 열기')}<span data-r="tg">${toggle(true)}</span></div></div>
          <div data-r="good" class="abs" style="left:24px;top:232px;right:24px;height:90px;border-radius:10px;overflow:hidden;opacity:0">
            <div class="photo ph-landscape" style="position:absolute;inset:0"></div>
            <div style="position:absolute;left:60px;top:14px;width:180px;height:60px;border:1.5px solid #9a88ff;box-shadow:0 0 0 2000px rgba(8,8,20,.5)"></div>
            <span class="badge" style="right:8px;bottom:8px;top:auto;background:#1f9d63">${_t('✓ SnapMark로 캡처')}</span></div>
        </div>
        <div class="glass" style="left:462px;top:26px;width:404px;height:340px;padding:14px">
          <div style="font-size:13px;font-weight:600;margin-bottom:12px">${_t('원격 접속 중 녹화가 검게 나올 때')}</div>
          <div style="position:relative;height:200px;border-radius:10px;overflow:hidden;background:#000">
            <div data-r="vid" class="photo ph-city" style="position:absolute;inset:0;opacity:0"></div>
            <span data-r="rd" class="badge" style="left:10px;top:10px;background:#3a3a4a">${_t('원격 데스크톱')}</span>
            <span data-r="blk" style="position:absolute;left:0;right:0;top:86px;text-align:center;color:#77758c;font-size:12px">${_t('검은 화면 감지')}</span>
            <span style="position:absolute;right:10px;top:10px;display:flex;align-items:center;gap:6px;font-size:11px;color:#fff;background:rgba(255,77,94,.85);padding:3px 8px;border-radius:6px">● REC</span></div>
          <div data-r="sw" class="pill" style="position:relative;margin-top:14px;background:rgba(124,102,252,.22);opacity:0">${I.ai}${_t('다른 캡처 방식으로 자동 전환')}</div>
          <div data-r="okk" class="pill" style="position:relative;margin-top:8px;background:rgba(60,207,142,.18);color:#c9ffe5;opacity:0">${I.check}${_t('화면이 제대로 녹화됩니다')}</div>
        </div>`;
      const r = refs(root);
      const tg = r.tg.firstElementChild;
      return t => {
        const down = (t > .4 && t < .65) || (t > 3.4 && t < 3.65);
        r.key.classList.toggle('down', down); css(r.key, { transform: `translateY(${down ? 3 : 0}px)` });
        show(r.bad, seg(t, .7, 1.0, E.out) * (1 - seg(t, 3.2, 3.4)), 6);
        show(r.set, seg(t, 1.4, 1.8, E.out), 10);
        setToggle(tg, t < 2.5);
        show(r.good, seg(t, 3.7, 4.1, E.out), 10);
        const fix = seg(t, 5.8, 6.4);
        css(r.blk, { opacity: (1 - fix) * (.6 + .4 * Math.sin(t * 6)) });
        css(r.vid, { opacity: fix });
        show(r.sw, seg(t, 5.0, 5.4, E.out), 8);
        show(r.okk, seg(t, 6.5, 6.9, E.out), 8);
      };
    },
  });

  // ── 정보 창
  add({
    id: 'about', dur: 7, title: N_('SnapMark 정보 창'),
    build(root) {
      const ver = window.SNAP_VERSION || '2026.8.1';
      root.innerHTML = `${desk}
        <div class="win dark" style="left:210px;top:24px;width:480px;height:372px"><div class="bar"><i class="ico"></i>${_t('SnapMark 정보')}<div class="ctl"><span>✕</span></div></div>
          <div class="body" style="padding:18px 22px">
            <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px"><span data-r="logo" style="width:64px;height:64px;flex:none">${LOGO}</span>
              <div><div style="font:700 24px var(--font-display)">SnapMark</div><div style="color:#b9aefc;font-size:12.5px;margin-top:2px">${_t('버전 {0} · 설치판', ver)}</div></div></div>
            <div style="border-radius:10px;background:#262634;padding:6px 14px;font-size:12px">
              ${[[_t('제작사'), _t('(주)스마트플래닝')], [_t('제작자'), _t('박정우')], [_t('라이선스'), 'Apache License 2.0'], [_t('설치 위치'), '%LOCALAPPDATA%\\Programs\\SnapMark']].map(([k, v]) => `<div data-r="row" style="display:flex;padding:7px 0;border-bottom:1px solid #30303e"><span style="width:84px;color:#8a88a0">${k}</span>${v}</div>`).join('')}</div>
            <div style="display:flex;gap:10px;align-items:center;margin-top:14px"><span data-r="ub" style="padding:8px 14px;border-radius:8px;background:linear-gradient(180deg,#8a76ff,#6c55f2);font-size:12px;font-weight:600">${_t('업데이트 확인')}</span><span data-r="us" style="font-size:11.5px;color:#a9a7bd">${_t('마지막 확인: 오늘')}</span></div>
            <div style="display:flex;gap:8px;margin-top:14px">${[_t('도움말'), _t('라이선스'), _t('제3자 고지'), _t('정보 복사')].map(n => `<span data-r="lk" style="padding:6px 12px;border-radius:7px;background:#2c2c3c;font-size:11.5px">${n}</span>`).join('')}</div>
          </div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const rows = arr(r.row), lks = arr(r.lk);
      return t => {
        const lp = seg(t, .1, .7, E.back);
        css(r.logo, { transform: `scale(${lerp(.6, 1, lp)}) rotate(${(1 - lp) * -10}deg)` });
        rows.forEach((el, i) => show(el, seg(t, .5 + i * .15, .9 + i * .15, E.out), 6));
        const [mx, my] = track(t, [[0, 640, 390], [2.0, 300, 314], [2.6, 300, 314], [4.4, 480, 352], [6, 480, 352]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [2.4, 4.6]), mx, my);
        r.us.textContent = t < 2.4 ? _t('마지막 확인: 오늘') : t < 3.2 ? _t('확인 중…') : _t('✓ 최신 버전을 쓰고 있습니다');
        css(r.us, { color: t >= 3.2 ? '#7df0b8' : '#a9a7bd' });
        lks.forEach((el, i) => css(el, { background: i === 3 && t > 4.4 ? '#7c66fc' : '#2c2c3c' }));
      };
    },
  });
  // ── 자습서: 짚어 주는 대로 따라 하기
  add({
    id: 'tutorial', dur: 9, title: N_('자습서: 짚어 주는 대로 따라 하기'),
    build(root) {
      const tools = [I.select, I.arrow, I.text, I.num, I.blur, I.shape];
      root.innerHTML = `${dark}
        ${win('dark', _t('SnapMark 편집기 — 자습서 샘플'), `
          <div class="abs" style="left:0;top:0;bottom:0;width:46px;background:#1a1a23;border-right:1px solid #2c2c3a;display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:10px">
            ${tools.map((ic, i) => `<span data-r="tb" style="width:32px;height:32px;border-radius:8px;display:grid;place-items:center;color:#c9c7da"><span style="width:17px;height:17px;display:grid">${ic}</span></span>`).join('')}</div>
          <div class="abs" style="left:76px;top:22px;width:470px;height:250px;border-radius:8px;background:#fbfbfe;overflow:hidden">
            <div style="height:34px;background:#eceaf6;display:flex;align-items:center;padding:0 14px;font:700 13px var(--font);color:#2a2840">${_t('하루마켓')}</div>
            <div class="photo ph-product" style="position:absolute;left:18px;top:50px;width:170px;height:180px;border-radius:8px"></div>
            <div style="position:absolute;left:206px;top:54px;font:700 15px var(--font);color:#1d1c2b">${_t('도자기 머그컵')}</div>
            ${lines(206, 84, [220, 190, 150], 14)}
            <div style="position:absolute;left:206px;top:150px;font:700 17px var(--font);color:#6c55f2">${_t('12,000원')}</div>
            <div data-r="buy" style="position:absolute;left:206px;top:186px;width:150px;height:38px;border-radius:9px;background:#6c55f2;color:#fff;display:grid;place-items:center;font:600 13px var(--font)">${_t('장바구니 담기')}</div>
            <svg style="position:absolute;inset:0" width="470" height="250"><defs><marker id="tah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ff4d5e"/></marker></defs>
              <path data-r="arw" d="M430 110 L366 190" fill="none" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round" marker-end="url(#tah)"/></svg>
          </div>`, 'style="left:40px;top:24px;width:600px;height:330px"')}
        <svg class="abs" style="left:0;top:0" width="900" height="420"><defs><mask id="tmk"><rect width="900" height="420" fill="#fff"/><rect data-r="hole" x="0" y="0" width="10" height="10" rx="10" fill="#000"/></mask></defs>
          <rect data-r="dim" width="900" height="420" fill="rgba(8,8,14,.62)" mask="url(#tmk)"/>
          <rect data-r="ring" x="0" y="0" width="10" height="10" rx="10" fill="none" stroke="#8a76ff" stroke-width="2.5"/></svg>
        <div class="glass" data-r="card" style="left:596px;top:96px;width:270px;padding:14px 16px">
          <div style="font-size:11px;color:#b9aefc;margin-bottom:6px" data-r="no"></div>
          <div style="font-size:14px;font-weight:600;margin-bottom:6px" data-r="tt"></div>
          <div style="font-size:12px;color:#c9c7da;line-height:1.55;min-height:38px" data-r="tx"></div>
          <div style="display:flex;gap:6px;margin-top:12px;font-size:11.5px"><span style="padding:5px 10px;border-radius:7px;background:#2c2c3c">${_t('이전')}</span><span style="padding:5px 10px;border-radius:7px;background:#2c2c3c">${_t('대신 해 주기')}</span><span data-r="nx" style="margin-left:auto;padding:5px 12px;border-radius:7px;background:#7c66fc;color:#fff">${_t('다음')}</span></div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const tbs = arr(r.tb);
      const len = 110; r.arw.style.strokeDasharray = len;
      const steps = [
        [_t('자습서 · 주문 방법 안내 그림 만들기   2 / 9'), _t('화살표 도구 고르기'), _t('도구 팔레트에서 화살표를 누르세요. (단축키 A)')],
        [_t('자습서 · 주문 방법 안내 그림 만들기   3 / 9'), _t("'장바구니 담기'를 가리키기"), _t('▶ 직접 해 보세요 — 하면 저절로 다음으로 넘어갑니다.')],
        [_t('자습서 · 주문 방법 안내 그림 만들기   3 / 9'), _t('✓ 잘했습니다!'), _t('연습용 샘플이라 내 캡처는 바뀌지 않습니다.')],
      ];
      // 구멍 위치: [x, y, w, h] — 도구 단추 → 캔버스 일부
      const H0 = [44, 96, 40, 40], H1 = [300, 110, 280, 200];
      return t => {
        const si = t < 3 ? 0 : t < 6.2 ? 1 : 2;
        r.no.textContent = steps[si][0]; r.tt.textContent = steps[si][1]; r.tx.textContent = steps[si][2];
        css(r.tt, { color: si === 2 ? '#7be0b0' : '#fff' });
        const hp = seg(t, 3, 3.6);
        const h = H0.map((v, i) => lerp(v, H1[i], hp));
        const grow = seg(t, .3, .8, E.out);
        for (const el of [r.hole, r.ring]) { el.setAttribute('x', h[0]); el.setAttribute('y', h[1]); el.setAttribute('width', h[2]); el.setAttribute('height', h[3]); }
        css(r.dim, { opacity: grow * (1 - seg(t, 7.4, 8)) });
        css(r.ring, { opacity: grow * (.6 + .4 * Math.sin(t * 6)) * (1 - seg(t, 7.4, 8)) });
        tbs.forEach((el, i) => css(el, { background: i === 1 && t >= 2.3 ? 'rgba(124,102,252,.4)' : 'transparent', color: i === 1 && t >= 2.3 ? '#fff' : '#c9c7da' }));
        const [mx, my] = track(t, [[0, 520, 330], [1.9, 64, 116], [3.2, 64, 116], [4.2, 546, 156], [5.6, 482, 236], [7, 700, 300]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [2.3, 4.3]), mx, my);
        css(r.arw, { strokeDashoffset: len * (1 - seg(t, 4.3, 5.6, E.lin)), opacity: t >= 4.3 ? 1 : 0 });
        css(r.buy, { boxShadow: t > 5.6 ? '0 0 0 3px rgba(255,77,94,.35)' : 'none' });
        css(r.nx, { opacity: si === 2 ? 1 : .45 });
        show(r.card, seg(t, .5, 1, E.out), 10);
      };
    },
  });

  // ── 파일로 저장: 형식 고르기
  add({
    id: 'files', dur: 8.5, title: N_('저장 형식 고르기'),
    build(root) {
      const fmts = [
        [_t('SnapMark 프로젝트'), '.snapmark', _t('주석·레이어를 다시 고칠 수 있음'), '1.9 MB'],
        [_t('PNG 이미지'), '.png', _t('글자가 선명한 화면 캡처'), '820 KB'],
        [_t('JPEG 이미지'), '.jpg', _t('사진이 많을 때 작게'), '310 KB'],
        [_t('WebP 이미지'), '.webp', _t('웹에 올릴 때 더 작게'), '240 KB'],
        [_t('PDF 문서'), '.pdf', _t('문서로 전달'), '460 KB'],
      ];
      root.innerHTML = `${dark}
        <div class="glass" style="left:40px;top:40px;width:250px;height:300px;padding:14px">
          <div style="font-size:12px;color:#b9b7cc;margin-bottom:10px">${_t('편집 중인 캡처')}</div>
          <div style="position:relative;height:170px;border-radius:9px;overflow:hidden"><div class="photo ph-landscape" style="position:absolute;inset:0"></div>
            <div style="position:absolute;left:24px;top:22px;padding:5px 10px;border-radius:7px;background:#ffd54a;color:#2a2200;font:700 12px var(--font)">${_t('여기!')}</div>
            <svg style="position:absolute;inset:0" width="222" height="170"><path d="M84 52 L150 108" stroke="#ff4d5e" stroke-width="5" stroke-linecap="round"/><path d="M150 108l-16-3 9-11z" fill="#ff4d5e"/></svg></div>
          <div style="margin-top:12px;font-size:12px;line-height:1.7;color:#c9c7da">${_t('주석 2개 · 레이어 1개')}<br><span style="color:#7be0b0">${_t('라이브러리에 자동 보관됨')}</span></div></div>
        <div class="win dark" style="left:320px;top:28px;width:540px;height:340px"><div class="bar"><i class="ico"></i>${_t('다른 이름으로 저장')}<div class="ctl"><span>✕</span></div></div>
          <div class="body" style="padding:14px 16px;font-size:12.5px">
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><span style="color:#a9a7bd;width:62px">${_t('파일 이름')}</span><span style="flex:1;padding:7px 10px;border-radius:7px;background:#262634">${_t('여행 안내')}<b data-r="ext" style="color:#b9aefc;font-weight:600">.png</b></span></div>
            <div style="color:#a9a7bd;margin-bottom:6px">${_t('파일 형식')}</div>
            ${fmts.map(f => `<div data-r="row" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;margin-bottom:3px"><b style="width:150px;font-weight:600">${f[0]}</b><span style="color:#a9a7bd;flex:1">${f[2]}</span><span data-r="sz" style="color:#7be0b0;font-variant-numeric:tabular-nums;opacity:0">${f[3]}</span></div>`).join('')}
            <div data-r="save" style="position:absolute;right:16px;bottom:14px;padding:8px 22px;border-radius:9px;background:linear-gradient(180deg,#8a76ff,#6c55f2);color:#fff;font-weight:600">${_t('저장')}</div>
          </div></div>
        ${toast('ts', 356, 372, _t('여행 안내.snapmark 로 저장했습니다'), _t('나중에 열어 주석과 레이어를 다시 고칠 수 있습니다'))}
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const rows = arr(r.row), szs = arr(r.sz);
      const rowY = i => 28 + 38 + 14 + 40 + 22 + i * 39 + 17;
      const order = [1, 2, 3, 4, 0], times = [.8, 1.8, 2.8, 3.8, 4.8];
      return t => {
        let cur = 1; times.forEach((tm, i) => { if (t >= tm) cur = order[i]; });
        rows.forEach((el, i) => css(el, { background: i === cur ? 'rgba(124,102,252,.32)' : 'transparent' }));
        szs.forEach((el, i) => css(el, { opacity: i === cur ? 1 : .0 }));
        r.ext.textContent = fmts[cur][1];
        const keys = [[0, 780, 380]].concat(order.map((o, i) => [times[i] - .1, 560, rowY(o)]), [[5.9, 812, 28 + 340 - 30], [8, 812, 338]]);
        const [mx, my] = track(t, keys);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, times.concat([6.1])), mx, my);
        css(r.save, { transform: `scale(${t > 6.05 && t < 6.25 ? .95 : 1})` });
        toastAt(r.ts, t, 6.4, 8.3);
      };
    },
  });

  // ── 합치기·비교
  add({
    id: 'combine', dur: 9, title: N_('여러 장 합치기와 전·후 비교'),
    build(root) {
      const ph = ['ph-landscape', 'ph-food', 'ph-city'];
      root.innerHTML = `${dark}
        <div class="glass" style="left:30px;top:26px;width:410px;height:330px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px">${_t('이미지 합치기')}<span data-r="mode" style="margin-left:auto;font-size:11px;color:#d9d3ff;background:rgba(124,102,252,.28);padding:2px 9px;border-radius:99px">${_t('가로')}</span></div>
          <div style="position:relative;height:268px;border-radius:10px;background:#14141c;overflow:hidden">
            ${ph.map((c, i) => `<div data-r="tile" class="photo ${c}" style="position:absolute;left:0;top:0;width:110px;height:84px;border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.4)"></div>`).join('')}
            <div data-r="frame" style="position:absolute;border:2px dashed #8a76ff;border-radius:8px;opacity:0"></div>
          </div></div>
        <div class="glass" style="left:460px;top:26px;width:410px;height:330px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px">${_t('비교 이미지 만들기')}<span style="margin-left:auto;font-size:11px;color:#d9d3ff;background:rgba(124,102,252,.28);padding:2px 9px;border-radius:99px">${_t('반반')}</span></div>
          <div style="position:relative;height:268px;border-radius:10px;overflow:hidden;background:#fbfbfe">
            <div style="position:absolute;inset:0;padding:18px 20px;color:#1d1c2b"><div style="font:700 15px var(--font);margin-bottom:10px">${_t('설정')}</div>
              ${[0, 1, 2, 3].map(i => `<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #e6e4f0;font-size:12px"><span>${[_t('알림 받기'), _t('자동 저장'), _t('어두운 테마'), _t('시작 시 실행')][i]}</span>${toggle(i === 1)}</div>`).join('')}</div>
            <div data-r="after" style="position:absolute;inset:0;background:#1b1b26;color:#eceaf6;clip-path:inset(0 0 0 50%)"><div style="padding:18px 20px"><div style="font:700 15px var(--font);margin-bottom:10px">${_t('설정')}</div>
              ${[0, 1, 2, 3].map(i => `<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #2e2e40;font-size:12px"><span>${[_t('알림 받기'), _t('자동 저장'), _t('어두운 테마'), _t('시작 시 실행')][i]}</span>${toggle(i !== 0)}</div>`).join('')}</div></div>
            <div data-r="bar" style="position:absolute;top:0;bottom:0;width:3px;background:#8a76ff;left:50%"></div>
            <span data-r="lb" style="position:absolute;left:12px;bottom:10px;padding:3px 10px;border-radius:6px;background:rgba(20,20,30,.75);color:#fff;font-size:11.5px">${_t('전')}</span>
            <span data-r="la" style="position:absolute;right:12px;bottom:10px;padding:3px 10px;border-radius:6px;background:#7c66fc;color:#fff;font-size:11.5px">${_t('후')}</span>
          </div></div>
        <div class="pill" data-r="note" style="left:250px;top:372px">${_t('결과는 새 문서로 열려 주석을 더 달 수 있습니다')}</div>`;
      const r = refs(root);
      const tiles = arr(r.tile);
      const loose = [[26, 30, -7], [150, 120, 5], [250, 40, -3]];
      const rowP = [[16, 92, 0], [136, 92, 0], [256, 92, 0]];
      const gridP = [[76, 40, 0], [196, 40, 0], [76, 134, 0]];
      return t => {
        const a = seg(t, .8, 1.8), b = seg(t, 3.4, 4.4);
        tiles.forEach((el, i) => {
          const p1 = loose[i].map((v, k) => lerp(v, rowP[i][k], a));
          const p = p1.map((v, k) => lerp(v, gridP[i][k], b));
          css(el, { transform: `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg)` });
        });
        r.mode.textContent = t < 3.4 ? _t('가로') : _t('격자 2열');
        const fr = t < 3.4 ? [10, 86, 362, 96] : [70, 34, 242, 190];
        css(r.frame, { left: fr[0] + 'px', top: fr[1] + 'px', width: fr[2] + 'px', height: fr[3] + 'px', opacity: seg(t, 1.8, 2.1) * (t < 3.4 ? 1 - seg(t, 3.2, 3.4) : seg(t, 4.4, 4.7)) });
        const x = track(t, [[0, 50], [5, 50], [6.2, 18], [7.6, 82], [8.6, 50]])[0];
        css(r.after, { clipPath: `inset(0 0 0 ${x}%)` });
        css(r.bar, { left: x + '%' });
        show(r.note, seg(t, 7.6, 8.1, E.out), 10);
      };
    },
  });

  // ── 글자 추출·민감 정보 가리기
  add({
    id: 'ocr', dur: 9, title: N_('글자 추출과 민감 정보 자동 가리기'),
    build(root) {
      const rows = [[_t('이름'), _t('김하늘')], [_t('이메일'), 'haneul@example.com'], [_t('전화'), '010-1234-5678'], [_t('배송지'), _t('서울시 가상구 예시로 12')]];
      root.innerHTML = `${dark}
        <div class="abs" style="left:36px;top:30px;width:400px;height:300px;border-radius:12px;background:#fbfbfe;color:#1d1c2b;box-shadow:0 18px 44px rgba(0,0,0,.45);overflow:hidden">
          <div style="height:40px;background:#eceaf6;display:flex;align-items:center;padding:0 18px;font:700 14px var(--font)">${_t('회원 정보')}</div>
          ${rows.map((x, i) => `<div style="display:flex;align-items:center;height:52px;margin:0 18px;border-bottom:1px solid #e6e4f0;font-size:14px"><span style="width:76px;color:#7a788c">${x[0]}</span><span data-r="val" style="position:relative;padding:3px 6px;border-radius:5px">${x[1]}<i data-r="mask" style="position:absolute;inset:0;border-radius:5px;opacity:0;background:repeating-conic-gradient(#b9b6cc 0 25%,#d9d7e6 0 50%) 0 0/12px 12px"></i></span></div>`).join('')}
          <div data-r="scan" style="position:absolute;left:0;right:0;top:40px;height:3px;background:linear-gradient(90deg,transparent,#8a76ff,transparent);box-shadow:0 0 18px 6px rgba(138,118,255,.45);opacity:0"></div></div>
        <div class="glass" style="left:466px;top:30px;width:400px;height:140px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:8px">${_t('텍스트 추출 결과')}<span data-r="copied" style="margin-left:auto;font-size:11px;color:#c9ffe5;background:rgba(60,207,142,.2);padding:2px 8px;border-radius:99px;opacity:0">${_t('클립보드에 복사됨')}</span></div>
          <div data-r="out" style="font:12.5px/1.6 var(--font);color:#dddbe9;white-space:pre-wrap"></div></div>
        <div class="glass" style="left:466px;top:186px;width:400px;height:144px;padding:14px">
          <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:8px">${_t('민감 정보 자동 가리기')}<span style="margin-left:auto;font-size:11px;color:#b9b7cc">Ctrl+Shift+D</span></div>
          ${[[_t('이메일'), 'haneul@example.com'], [_t('전화번호'), '010-1234-5678']].map(x => `<div data-r="hit" style="display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:7px;font-size:12px;opacity:0"><span style="width:16px;height:16px;border-radius:4px;background:#7c66fc;color:#fff;display:grid;place-items:center"><span style="width:12px;height:12px;display:grid">${I.check}</span></span><b style="width:66px;font-weight:600">${x[0]}</b><span style="color:#b9b7cc">${x[1]}</span></div>`).join('')}
          <div data-r="apply" style="position:absolute;right:14px;bottom:12px;padding:6px 16px;border-radius:8px;background:#7c66fc;color:#fff;font-size:12px;font-weight:600;opacity:.5">${_t('가리기 적용')}</div></div>
        <div class="pill" data-r="lock" style="left:300px;top:356px;background:rgba(60,207,142,.14);color:#d8ffee">${I.lock}${_t('글자 인식은 이 PC 안에서만 합니다')}</div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const vals = arr(r.val), masks = arr(r.mask), hits = arr(r.hit);
      const text = rows.map(x => x[0] + ': ' + x[1]).join('\n');
      return t => {
        const sp = seg(t, .5, 2.2, E.lin);
        css(r.scan, { opacity: t > .5 && t < 2.3 ? 1 : 0, top: (40 + sp * 256) + 'px' });
        vals.forEach((el, i) => css(el, { background: sp > (i + .6) / 4.4 && t < 4.6 ? 'rgba(124,102,252,.2)' : 'transparent' }));
        r.out.textContent = typed(text, seg(t, 1.2, 3.2, E.lin));
        css(r.copied, { opacity: seg(t, 3.3, 3.6) });
        hits.forEach((el, i) => css(el, { opacity: seg(t, 4.4 + i * .35, 4.8 + i * .35) }));
        const [mx, my] = track(t, [[0, 640, 380], [5.2, 640, 380], [6.1, 812, 306], [8, 812, 306]]);
        cursorAt(r.cur, mx, my, t > 4.6 ? 1 : 0);
        ripple(r.rip, t, t >= 6.3 ? 6.3 : -9, mx, my);
        css(r.apply, { opacity: t > 5.2 ? 1 : .5, transform: `scale(${t > 6.25 && t < 6.45 ? .94 : 1})` });
        masks.forEach((el, i) => css(el, { opacity: i === 1 || i === 2 ? seg(t, 6.4 + (i - 1) * .2, 6.9 + (i - 1) * .2) : 0 }));
        show(r.lock, seg(t, 7.3, 7.8, E.out), 10);
      };
    },
  });

  // ── AI 모델 관리
  add({
    id: 'aimodels', dur: 9, title: N_('모델 관리: 필요한 모델만 받기'),
    build(root) {
      const models = [[_t('AI 해상도 높이기'), _t('앱에 포함'), 1], [_t('얼굴 자동 가리기'), _t('앱에 포함'), 1], [_t('배경 제거 (정밀)'), '209 MB', 0], [_t('개체 지우기'), '198 MB', 0]];
      root.innerHTML = `${dark}
        <div class="glass" style="left:36px;top:34px;width:260px;padding:8px;font-size:12.5px">
          <div style="padding:6px 10px;color:#b9aefc;font-weight:600;display:flex;gap:8px;align-items:center"><span style="width:16px;height:16px;display:grid">${I.ai}</span>AI</div>
          ${[_t('AI 해상도 높이기...'), '', _t('개체 지우기  — 모델 필요'), _t('얼굴 자동 가리기...')].map((n, i) => `<div ${i === 1 ? 'data-r="mi"' : ''} style="padding:7px 10px;border-radius:6px;color:${i === 2 ? '#8b899c' : '#e9e8f3'}">${n}</div>`).join('')}
          <div style="height:1px;background:rgba(255,255,255,.08);margin:5px 6px"></div>
          <div data-r="mm" style="padding:7px 10px;border-radius:6px">${_t('모델 관리...')}</div></div>
        <div class="win dark" data-r="dlg" style="left:330px;top:22px;width:530px;height:340px;opacity:0"><div class="bar"><i class="ico"></i>${_t('AI 모델 관리')}<div class="ctl"><span>✕</span></div></div>
          <div class="body" style="padding:12px 14px;font-size:12.5px">
            ${models.map((m, i) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:9px;background:#22222e;margin-bottom:7px">
              <div style="flex:1"><b style="font-weight:600">${m[0]}</b><div ${i === 2 ? 'data-r="st"' : ''} style="font-size:11px;color:#a9a7bd;margin-top:3px">${m[2] ? _t('설치됨 · {0}', m[1]) : _t('받지 않음 · {0}', m[1])}</div>
                ${i === 2 ? '<div style="height:4px;border-radius:2px;background:#33334a;margin-top:6px;overflow:hidden"><i data-r="pg" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8a76ff,#3ccf8e)"></i></div>' : ''}</div>
              <span ${i === 2 ? 'data-r="btn"' : ''} style="padding:6px 14px;border-radius:8px;font-size:12px;${m[2] ? 'color:#7be0b0;background:rgba(60,207,142,.14)' : 'color:#fff;background:#7c66fc'}">${m[2] ? _t('사용 중') : _t('받기')}</span></div>`).join('')}
            <div style="position:absolute;left:14px;right:14px;bottom:10px;font-size:11px;color:#8b899c">${_t('모든 AI 기능은 이 PC 안에서만 동작합니다. 모델 파일을 받을 때만 인터넷을 씁니다.')}</div>
          </div></div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      return t => {
        const [mx, my] = track(t, [[0, 500, 380], [1, 150, 196], [1.9, 150, 196], [2.9, 806, 216], [7.4, 806, 216], [8.2, 150, 96]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [1.3, 3.2]), mx, my);
        css(r.mm, { background: t > .9 && t < 1.8 ? 'rgba(124,102,252,.35)' : 'transparent' });
        const dp = seg(t, 1.4, 1.9, E.out);
        css(r.dlg, { opacity: dp, transform: `translateY(${(1 - dp) * 14}px)` });
        const pg = seg(t, 3.3, 6.2, E.lin), done = t >= 6.3;
        css(r.pg, { width: (pg * 100) + '%' });
        r.st.textContent = t < 3.3 ? _t('받지 않음 · 209 MB') : done ? _t('설치됨') : _t('받는 중 {0} MB / 209 MB · 12.4MB/s', Math.round(pg * 209));
        r.btn.textContent = t < 3.3 ? _t('받기') : done ? _t('사용 중') : _t('멈추기');
        css(r.btn, { background: done ? 'rgba(60,207,142,.14)' : t < 3.3 ? '#7c66fc' : '#3a3a4e', color: done ? '#7be0b0' : '#fff' });
        r.mi.textContent = done ? _t('배경 제거...') : _t('배경 제거  — 모델 필요');
        css(r.mi, { color: done ? '#e9e8f3' : '#8b899c', background: done && t < 8.6 ? `rgba(60,207,142,${.28 * (1 - seg(t, 7.2, 8.6))})` : 'transparent' });
      };
    },
  });

  // ── LLM에게 묻기
  add({
    id: 'llm', dur: 9.5, title: N_('LLM에게 묻기: 요약하고 표를 CSV로'),
    build(root) {
      const tasks = [_t('요약'), _t('글자 정리'), _t('표 추출'), _t('번역'), _t('버그 보고'), _t('질문')];
      const sum = _t('- 3분기 매출은 1,200으로 12% 늘었습니다.\n- 다음 회의는 월요일 오전 10시입니다.\n- 신제품 발표 자료를 준비해야 합니다.');
      const tbl = [[_t('분기'), _t('매출'), _t('증가')], [_t('2분기'), '1,070', '4%'], [_t('3분기'), '1,200', '12%']];
      root.innerHTML = `${dark}
        <div class="win dark" style="left:36px;top:22px;width:828px;height:346px"><div class="bar"><i class="ico"></i>${_t('LLM에게 묻기')}<div class="ctl"><span>✕</span></div></div>
          <div class="body" style="font-size:12.5px">
            <div class="abs" style="left:14px;top:14px;width:230px;bottom:14px;border-radius:10px;background:#14141c;padding:12px">
              <div style="border-radius:7px;background:#fbfbfe;color:#1d1c2b;padding:12px;font-size:11px">
                <div style="font:700 13px var(--font);margin-bottom:8px">${_t('분기 보고')}</div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;border:1px solid #cfcde0;border-radius:4px;overflow:hidden">${tbl.flat().map((c, i) => `<span style="padding:4px 6px;border-bottom:1px solid #e3e1ee;${i < 3 ? 'background:#eceaf6;font-weight:700' : ''}">${c}</span>`).join('')}</div>
                ${[150, 130, 90].map(w => `<div style="height:6px;border-radius:3px;background:#d9d7e6;width:${w}px;margin-top:8px"></div>`).join('')}</div>
              <div style="position:absolute;left:12px;bottom:12px;font-size:11px;line-height:1.6;color:#a9a7bd"><span style="color:#7be0b0">${_t('로컬 서버')}</span> ${_t('· 이 PC 안에서')}<br>${_t('대화: gemma3:4b')}</div></div>
            <div class="abs" style="left:258px;top:14px;right:14px;height:34px;display:flex;gap:4px;background:#15151d;border-radius:9px;padding:3px">
              ${tasks.map(n => `<span data-r="tk" style="flex:1;text-align:center;padding:6px 0;border-radius:7px">${n}</span>`).join('')}</div>
            <div class="abs" style="left:258px;top:60px;right:14px;bottom:58px;border-radius:9px;background:#22222e;padding:12px 14px;overflow:hidden">
              <div data-r="ans" style="white-space:pre-wrap;line-height:1.7;color:#e9e8f3"></div>
              <div data-r="tb" style="display:grid;grid-template-columns:90px 90px 90px;gap:0;border:1px solid #3a3a4e;border-radius:6px;overflow:hidden;width:270px;opacity:0">${tbl.flat().map((c, i) => `<span style="padding:6px 10px;border-bottom:1px solid #33334a;${i < 3 ? 'background:#2c2c3c;font-weight:600' : ''}">${c}</span>`).join('')}</div></div>
            <div class="abs" data-r="stt" style="left:258px;bottom:22px;font-size:11.5px;color:#a9a7bd"></div>
            <div class="abs" style="right:14px;bottom:14px;display:flex;gap:8px">
              <span style="padding:7px 14px;border-radius:8px;background:#2c2c3c">${_t('다시')}</span><span style="padding:7px 14px;border-radius:8px;background:#2c2c3c">${_t('복사')}</span>
              <span data-r="csv" style="padding:7px 14px;border-radius:8px;background:#7c66fc;color:#fff;font-weight:600;opacity:0">${_t('CSV 저장...')}</span><span data-r="xl" style="padding:7px 14px;border-radius:8px;background:#2c2c3c;opacity:0">${_t('엑셀용 복사')}</span></div>
          </div></div>
        ${toast('ts', 520, 372, _t('표 1개(3줄)를 저장했습니다'), _t('분기 보고.csv — 엑셀에서 바로 열립니다'))}
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const tks = arr(r.tk);
      const tkX = i => 36 + 258 + 3 + (828 - 258 - 14 - 6) / 6 * (i + .5);
      return t => {
        const table = t >= 4.4;
        tks.forEach((el, i) => css(el, { background: i === (table ? 2 : 0) ? 'linear-gradient(180deg,#8a76ff,#6c55f2)' : 'transparent', color: i === (table ? 2 : 0) ? '#fff' : '#c9c7da' }));
        r.ans.textContent = table ? '' : typed(sum, seg(t, .9, 3.4, E.lin));
        css(r.tb, { opacity: table ? seg(t, 5.2, 5.7) : 0 });
        r.stt.textContent = table ? (t < 5.2 ? _t('gemma3:4b이(가) 답을 쓰는 중…') : _t('0.9초 · 그림 기준 · 고쳐 쓸 수 있습니다.')) : (t < 3.4 ? _t('gemma3:4b이(가) 답을 쓰는 중…') : _t('2.1초 · 그림 기준 · 고쳐 쓸 수 있습니다.'));
        css(r.csv, { opacity: table ? seg(t, 5.6, 5.9) : 0, transform: `scale(${t > 7.05 && t < 7.25 ? .94 : 1})` });
        css(r.xl, { opacity: table ? seg(t, 5.7, 6) : 0 });
        const [mx, my] = track(t, [[0, 700, 390], [3.8, 700, 300], [4.3, tkX(2), 22 + 28 + 31], [5.6, tkX(2), 81], [6.9, 664, 22 + 346 - 30], [9, 664, 338]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [4.4, 7.1]), mx, my);
        toastAt(r.ts, t, 7.4, 9.2);
      };
    },
  });

  // ── Ollama 간편 설정
  add({
    id: 'ollama', dur: 9.5, title: N_('Ollama 간편 설정: 네 단계를 한 번에'),
    build(root) {
      const steps = [[_t('1. Ollama 설치'), _t('아직 없습니다. 설치하기를 누르면 설치합니다.'), _t('설치됨')], [_t('2. Ollama 실행'), _t('꺼져 있습니다.'), _t('실행 중')], [_t('3. 모델 받기'), _t('gemma3:4b · 3.3GB · 이 PC 추천'), _t('gemma3:4b 받아 둠')], [_t('4. SnapMark에 연결하고 시험'), _t('모델을 받은 뒤 연결합니다.'), _t('연결됨 · 시험 답: 안녕하세요!')]];
      root.innerHTML = `${dark}
        <div class="win dark" style="left:150px;top:12px;width:600px;height:360px"><div class="bar"><i class="ico"></i>${_t('Ollama 간편 설정')}<div class="ctl"><span>✕</span></div></div>
          <div class="body" style="padding:14px 20px;font-size:12.5px">
            <div style="color:#a9a7bd;line-height:1.6;margin-bottom:10px">${_t('이 PC 안에서 AI 모델을 돌리는 무료 프로그램입니다. 캡처를 인터넷으로 보내지 않습니다.')}</div>
            ${steps.map((s, i) => `<div style="display:flex;gap:14px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #2c2c3a">
              <span data-r="mk" style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#2c2c3c;color:#8b899c;font-size:12px;flex:none">•</span>
              <div style="flex:1"><b style="font-weight:600">${s[0]}</b><div data-r="sub" style="font-size:11.5px;color:#a9a7bd;margin-top:3px">${s[1]}</div>
                ${i === 2 ? '<div style="height:4px;border-radius:2px;background:#33334a;margin-top:6px;overflow:hidden;width:300px"><i data-r="pg" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#8a76ff,#3ccf8e)"></i></div>' : ''}</div></div>`).join('')}
            <div style="position:absolute;right:20px;bottom:14px;display:flex;gap:8px"><span style="padding:8px 18px;border-radius:9px;background:#2c2c3c">${_t('닫기')}</span><span data-r="auto" style="padding:8px 18px;border-radius:9px;background:linear-gradient(180deg,#8a76ff,#6c55f2);color:#fff;font-weight:600">${_t('모두 자동으로')}</span></div>
          </div></div>
        <div class="pill" data-r="lock" style="left:296px;top:380px;background:rgba(60,207,142,.14);color:#d8ffee">${I.lock}${_t('질문과 캡처는 이 PC 밖으로 나가지 않습니다')}</div>
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const mks = arr(r.mk), subs = arr(r.sub);
      const start = [1.6, 3.0, 4.0, 6.6], end = [3.0, 4.0, 6.6, 7.6];
      return t => {
        const [mx, my] = track(t, [[0, 420, 300], [1.2, 664, 341], [2.2, 664, 341], [3, 800, 330]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, t >= 1.4 ? 1.4 : -9, mx, my);
        css(r.auto, { transform: `scale(${t > 1.35 && t < 1.55 ? .94 : 1})`, opacity: t > 1.5 && t < 7.6 ? .55 : 1 });
        mks.forEach((el, i) => {
          const done = t >= end[i], busy = t >= start[i] && !done;
          el.innerHTML = done ? `<span style="width:13px;height:13px;display:grid">${I.check}</span>` : '•';
          css(el, { background: done ? 'rgba(60,207,142,.2)' : busy ? 'rgba(124,102,252,.35)' : '#2c2c3c', color: done ? '#3ccf8e' : busy ? '#fff' : '#8b899c', transform: `scale(${busy ? 1 + .08 * Math.sin(t * 9) : 1})` });
          subs[i].textContent = done ? steps[i][2] : busy ? [_t('설치하는 중… (몇 분 걸릴 수 있습니다)'), _t('실행하는 중…'), _t('gemma3:4b 받는 중… {0}%', Math.round(seg(t, 4, 6.6, E.lin) * 100)), _t('gemma3:4b에게 시험 질문을 하는 중…')][i] : steps[i][1];
          css(subs[i], { color: done ? '#7be0b0' : '#a9a7bd' });
        });
        css(r.pg, { width: (seg(t, 4, 6.6, E.lin) * 100) + '%' });
        show(r.lock, seg(t, 7.9, 8.4, E.out), 10);
      };
    },
  });

  // ── 스티커: 고르고 붙이기, 말로 만들어 등록 (2026.3)
  add({
    id: 'stickers', dur: 9.5, chip: N_('새 기능'), title: N_('스티커: 붙이고, 모으고, 말로 만들기'),
    desc: N_('기호·라벨·이모지와 내가 모은 그림을 스티커로 붙입니다. 무료 라이브러리에서 찾아 가져오고,\n그림을 만드는 AI가 연결돼 있으면 말로 스티커를 만들어 바로 등록할 수 있어요.'),
    keys: [['G', N_('스티커 도구')], [N_('주석 메뉴'), N_('스티커 관리·찾기·AI로 만들기')]],
    build(root) {
      const items = [
        ['<b style="font:800 11px var(--font);color:#fff;background:#e8364f;padding:4px 7px;border-radius:6px">NEW</b>', 'new'],
        ['<span style="font-size:24px">⭐</span>', 'star'], ['<span style="font-size:24px">✅</span>', ''],
        ['<span style="font-size:24px">😀</span>', ''], ['<span style="font-size:24px">👍</span>', ''], ['<span style="font-size:24px">🔥</span>', ''],
        ['<span style="width:26px;height:26px;border-radius:50%;background:#ff7a00;color:#fff;display:grid;place-items:center;font:800 13px var(--font)">1</span>', ''],
        ['<span style="font-size:24px">❤️</span>', ''], ['<span style="font-size:24px">🎯</span>', ''],
      ];
      root.innerHTML = `${dark}
        ${win('dark', _t('SnapMark 편집기'), `
          <div class="abs" style="left:24px;top:18px;width:540px;height:270px;border-radius:8px;background:#fbfbfe;overflow:hidden">
            <div class="photo ph-product" style="position:absolute;left:18px;top:18px;width:230px;height:234px;border-radius:8px"></div>
            <div style="position:absolute;left:272px;top:26px;font:700 18px var(--font);color:#1d1c2b">${_t('도자기 머그컵')}</div>
            ${lines(272, 62, [230, 200, 170, 210], 14)}
            <div style="position:absolute;left:272px;top:150px;font:700 20px var(--font);color:#6c55f2">${_t('12,000원')}</div>
            <div data-r="p1" style="position:absolute;left:196px;top:22px;opacity:0"><b style="font:800 16px var(--font);color:#fff;background:#e8364f;padding:6px 11px;border-radius:8px;box-shadow:0 6px 14px rgba(232,54,79,.4);display:inline-block;transform:rotate(-8deg)">NEW</b></div>
            <div data-r="p2" style="position:absolute;left:470px;top:136px;font-size:44px;opacity:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))">⭐</div>
            <div data-r="p3" style="position:absolute;left:452px;top:16px;opacity:0"><span style="display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffc845);font-size:34px;box-shadow:0 6px 16px rgba(0,0,0,.25);border:3px solid #fff">☕</span></div>
          </div>`, 'style="left:24px;top:30px;width:600px;height:340px"')}
        <div class="glass" data-r="panel" style="left:646px;top:30px;width:230px;height:340px;padding:14px">
          <div style="font-size:13px;font-weight:600;margin-bottom:10px;display:flex;align-items:center;gap:7px">${_t('스티커')} <span style="margin-left:auto;font-size:11px;color:#a9a7bd">G</span></div>
          <div style="display:flex;gap:5px;font-size:11px;margin-bottom:12px">${[_t('즐겨찾기'), _t('최근'), _t('내 스티커')].map((n, i) => `<span style="padding:4px 8px;border-radius:6px;background:${i === 0 ? 'rgba(124,102,252,.35)' : 'rgba(255,255,255,.07)'}">${n}</span>`).join('')}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${items.map(([h]) => `<div data-r="it" style="height:54px;border-radius:10px;background:rgba(255,255,255,.06);display:grid;place-items:center">${h}</div>`).join('')}</div>
          <div style="margin-top:14px;font-size:11px;color:#a9a7bd;display:flex;gap:6px"><span style="padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.07)">${_t('스티커 관리')}</span><span style="padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.07)">${_t('무료 라이브러리')}</span></div>
        </div>
        <div class="glass" data-r="chat" style="left:300px;top:206px;width:420px;padding:14px;opacity:0">
          <div style="font-size:12px;color:#b9aefc;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:14px;height:14px;display:grid">${I.ai}</span>${_t('AI로 스티커 만들기')}</div>
          <div style="height:32px;border-radius:8px;background:rgba(255,255,255,.08);display:flex;align-items:center;padding:0 10px;font-size:12.5px"><span data-r="q"></span><i data-r="caret" style="width:1px;height:14px;background:#fff;margin-left:2px"></i></div>
          <div style="display:flex;gap:8px;margin-top:10px">${[0, 1, 2, 3].map(i => `<div data-r="g" style="width:62px;height:62px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.05);opacity:0"><span style="display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,${['#fff3c4,#ffc845', '#d9f7e8,#3ccf8e', '#e5e0ff,#8a76ff', '#ffe0ec,#f06ba8'][i]});font-size:24px">☕</span></div>`).join('')}
            <div data-r="reg" style="margin-left:auto;align-self:end;padding:8px 12px;border-radius:9px;background:linear-gradient(180deg,#8a76ff,#6c55f2);font-size:12px;font-weight:600;white-space:nowrap">${_t('내 스티커에 넣기')}</div></div>
        </div>
        ${toast('ok', 300, 140, _t('내 스티커에 넣었습니다'), _t('스티커 도구 › 내 스티커에서 바로 쓰기'))}
        <span class="ripple accent" data-r="rip"></span>${CURSOR}`;
      const r = refs(root);
      const its = arr(r.it), gs = arr(r.g);
      return t => {
        const popAt = (el, a) => { const p = seg(t, a, a + .45, E.back); css(el, { opacity: clamp(p * 1.4), transform: `scale(${lerp(.3, 1, p)})`, transformOrigin: '50% 50%' }); };
        // 1) NEW 라벨 고르기 → 캔버스에 붙이기  2) 별
        its.forEach((el, i) => css(el, { background: (i === 0 && t > 1.3 && t < 2.9) || (i === 1 && t > 3.5 && t < 4.7) ? 'rgba(124,102,252,.45)' : 'rgba(255,255,255,.06)' }));
        popAt(r.p1, 2.7); popAt(r.p2, 4.7);
        // 3) 말로 만들기
        const cp = seg(t, 5.2, 5.6, E.out) * (1 - seg(t, 9.0, 9.4));
        css(r.chat, { opacity: cp, transform: `translateY(${(1 - cp) * 14}px)` });
        r.q.textContent = typed(_t('웃는 머그컵 캐릭터, 둥근 스티커'), seg(t, 5.6, 6.6, E.lin));
        css(r.caret, { opacity: t < 6.7 && Math.sin(t * 12) > 0 ? 1 : 0 });
        gs.forEach((el, i) => { const p = seg(t, 6.9 + i * .15, 7.3 + i * .15, E.out); css(el, { opacity: p, transform: `scale(${lerp(.8, 1, p)})`, boxShadow: i === 0 && t > 7.7 ? '0 0 0 2px #8a76ff' : 'none' }); });
        css(r.reg, { transform: `scale(${t > 8.15 && t < 8.3 ? .95 : 1})` });
        popAt(r.p3, 8.9);
        toastAt(r.ok, t, 8.4, 9.3);
        const [mx, my] = track(t, [[0, 420, 380], [1.1, 676, 130], [1.5, 676, 130], [2.5, 256, 76], [2.9, 256, 76], [3.4, 750, 130], [3.8, 750, 130], [4.5, 520, 196], [5, 520, 196], [7.4, 360, 290], [7.8, 360, 290], [8.1, 652, 296], [9.5, 640, 330]]);
        cursorAt(r.cur, mx, my);
        ripple(r.rip, t, lastClick(t, [1.3, 2.7, 3.6, 4.7, 7.7, 8.2]), mx, my);
      };
    },
  });

  // 자습서 장면을 둘러보기에도 쓰도록 둘러보기용 글을 붙이고, 2026.3 새 장면을 둘러보기 목록 끝에 더한다
  Object.assign(SnapScenes.get('tutorial') || {}, {
    chip: N_('새 기능'),
    desc: N_('도움말 > 자습서에서 기본부터 응용까지 7가지를 실제 편집기 위에서 따라 합니다.\n누를 곳만 밝히고 화살표로 짚어 주며, 해내면 저절로 다음 단계로 넘어가요.'),
    keys: [[N_('도움말 메뉴'), N_('자습서 (따라 하기)')], ['F1', N_('도움말')]],
    tryLabel: N_('자습서 열기'),
  });
  for (const id of ['tutorial', 'stickers']) if (SnapScenes.get(id) && !SnapScenes.tourIds.includes(id)) SnapScenes.tourIds.push(id);
})();
