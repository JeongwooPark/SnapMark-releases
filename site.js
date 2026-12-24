/* SnapMark 소개 페이지 — 앱의 애니메이션 장면(scenes.js, scenes-help.js)을 그대로 재생한다.
   화면 문구는 t(키, 한국어 원문)으로 쓴다(i18n.js). tools/site-i18n-check.py가 이 호출을 모아 i18n/ko.json을 만든다. */
(async () => {
  'use strict';
  /**
   * 다운로드: GitHub 릴리즈의 파일로 바로 연결한다.
   * 페이지를 열면 최신 릴리즈(태그)를 조회해 버전·파일 주소를 바꾸고, 조회가 안 되면(비공개 저장소·요청 한도·오프라인)
   * 아래 RELEASE_VERSION의 파일 주소를 쓴다. 새 릴리즈를 올리면 RELEASE_VERSION도 함께 올릴 것.
   */
  const REPO = 'JeongwooPark/SnapMark-releases';
  const RELEASE_VERSION = '2026.7.1';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const I18N = window.SiteI18n;
  const t = I18N.t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  await I18N.ready;
  setupDownloads();

  // ── 첫 화면: 선택 영역의 실제 크기를 적는다
  {
    const sel = $('#sel');
    new ResizeObserver(() => { $('#selSize').textContent = `${sel.offsetWidth} × ${sel.offsetHeight}`; }).observe(sel);
  }

  // ── 그림 크게 보기
  {
    const lb = $('#lightbox');
    let last = null;
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; last?.focus(); };
    $$('.zoom').forEach(b => b.onclick = () => {
      const from = $('img', b), to = $('img', lb);
      last = b;
      to.src = from.currentSrc || from.src; to.alt = from.alt;
      $('figcaption', lb).textContent = from.alt;
      lb.hidden = false; document.body.style.overflow = 'hidden';
      $('.close', lb).focus();
    });
    lb.onclick = e => { if (e.target === lb || e.target.closest('.close')) close(); };
    lb.onkeydown = e => { if (e.key === 'Escape') close(); else if (e.key === 'Tab') e.preventDefault(); };
  }

  // ══════════════ 장면 파일 불러오기 (언어별 장면 사전 연결부) ══════════════
  /**
   * 장면 속 글자는 앱 쪽(SnapMark/Web)에서 다국어화하고 sync-assets.ps1로 복사해 온다. 여기서는 연결만 한다.
   * 약속: 장면 사전은 i18n/<언어>.js (manifest.json의 scenes 목록에 있는 것만 불러온다), 한국어 사전 → 지금 언어 사전 →
   * scenes.js → scenes-help.js 순서로 실행한다. 장면 쪽이 언어를 알 수 있게 실행하는 동안 window.SNAPMARK_LANG,
   * <html lang>, 주소의 ?lang= 을 모두 그 언어로 맞춰 둔다. 그 언어 장면 사전이 없으면 한국어 장면이 나온다.
   */
  let S = null;           // window.SnapScenes
  let sceneLang = null;   // 지금 불러온 장면 언어
  const loadScript = (src, again = true) => new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.dataset.scene = '1';
    s.onload = () => res(true);
    // 연결이 잠깐 끊겼을 수 있으므로 한 번만 다시 받는다
    s.onerror = () => {
      s.remove();
      if (again) { setTimeout(() => res(loadScript(src, false)), 600); return; }
      console.warn('불러오지 못함: ' + src); res(false);
    };
    document.body.appendChild(s);
  });
  async function loadScenes(lang) {
    const has = I18N.manifest.scenes || [];
    const want = has.includes(lang) ? lang : 'ko';
    if (S && want === sceneLang) return false;
    $$('script[data-scene]').forEach(s => s.remove());
    window.SNAPMARK_LANG = want;
    const before = location.href;
    const u = new URL(before);
    u.searchParams.set('lang', want);
    history.replaceState(history.state, '', u);
    try {
      for (const l of new Set(['ko', want])) if (has.includes(l)) await loadScript(`i18n/${l}.js`);
      await loadScript('scenes.js');
      await loadScript('scenes-help.js');
    } finally {
      history.replaceState(history.state, '', before);
    }
    S = window.SnapScenes;
    sceneLang = want;
    return true;
  }
  await loadScenes(I18N.lang);
  if (!S) { console.error('장면 파일(scenes.js)을 불러오지 못했습니다'); $('#jobs').hidden = true; return; }

  $$('[data-logo]').forEach(e => e.innerHTML = S.LOGO);

  // ══════════════ 할 일 목록과 장면 재생기 ══════════════
  /** 장면 하나를 900×420 무대에 그리고 너비에 맞춰 줄인다. 화면에 보일 때만 움직이고, '동작 줄이기'면 멈춘 그림. */
  const player = (() => {
    const box = $('#jobPlayer');
    const stage = el('div', 'stage');
    box.appendChild(stage);
    let scene = null, update = () => { }, t0 = 0, visible = false;
    new ResizeObserver(() => { stage.style.transform = `scale(${box.clientWidth / 900})`; }).observe(box);
    new IntersectionObserver(es => {
      const now = es[es.length - 1].isIntersecting;
      if (now && !visible) t0 = performance.now();
      visible = now;
    }, { rootMargin: '80px 0px' }).observe(box);
    const draw = s => { try { update(s); } catch { } };
    const loop = now => {
      if (visible && scene && !reduce) {
        let s = (now - t0) / 1000;
        if (s > scene.dur + 1.3) { t0 = now; s = 0; }
        draw(Math.max(0, Math.min(s, scene.dur)));
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return {
      play(id) {
        scene = S.get(id);
        const e = el('div', 'scene');
        stage.replaceChildren(e);
        update = () => { };
        if (!scene) return;
        try { update = scene.build(e) || update; } catch (err) { console.error(err); }
        t0 = performance.now();
        if (reduce) draw(scene.still ?? scene.dur * .78);
      },
    };
  })();

  let job = 0;
  let goJob = () => { };   // 지금 언어의 목록에서 항목 고르기 (buildJobs가 넣는다)
  function buildJobs() {
    const jobs = [
      ['steps', t('job.steps.name', '설명서 만들기'), t('job.steps.title', '클릭만 하세요'), t('job.steps.desc', '단계 캡처를 켜고 평소처럼 일하면 클릭마다 화면과 설명이 쌓입니다. 발표 자료·웹 문서·Markdown으로 내보내세요.')],
      ['scroll', t('job.scroll.name', '긴 페이지를 한 장으로'), t('job.scroll.title', '스크롤 캡처'), t('job.scroll.desc', '웹 페이지와 문서 전체를 이어 붙입니다.')],
      ['record', t('job.record.name', '화면 녹화하기'), t('job.record.title', '말로 설명할 땐 녹화로'), t('job.record.desc', '마이크·시스템 소리·웹캠을 함께 담고, 녹화 중에도 화면에 그릴 수 있습니다.')],
      ['videoedit', t('job.gif.name', 'GIF로 짧게 보여 주기'), t('job.gif.title', '필요한 구간만'), t('job.gif.desc', '편집기 안에서 구간을 골라 MP4나 가벼운 GIF로 저장합니다.')],
      ['erase', t('job.erase.name', '얼굴과 물건 지우기'), t('job.erase.title', '개체 지우기, 얼굴 가리기'), t('job.erase.desc', '지울 곳을 칠하면 자연스럽게 채우고, 얼굴은 자동으로 가립니다.')],
      ['ocr', t('job.ocr.name', '그림 속 글자 뽑기'), t('job.ocr.title', '텍스트 추출'), t('job.ocr.desc', '그림의 글자를 복사하고, 전화번호나 이메일은 찾아서 가립니다.')],
      ['pin', t('job.pin.name', '화면에 띄워 두기'), t('job.pin.title', '고정, 색 추출, QR'), t('job.pin.desc', '캡처를 화면 위에 띄워 두고 색과 QR 코드를 바로 읽습니다.')],
      ['stickers', t('job.stickers.name', '스티커로 꾸미기'), t('job.stickers.title', '모으고, 말로 만들기'), t('job.stickers.desc', '내 스티커와 무료 라이브러리, AI로 만든 스티커를 바로 붙입니다.')],
      ['library', t('job.library.name', '지난 캡처 찾기'), t('job.library.title', '자동 보관'), t('job.library.desc', '창 제목, 태그, 그림 속 글자로 찾습니다.')],
    ].filter(x => S.get(x[0]));
    const list = $('#jobList');
    const go = (i, focus) => {
      job = (i + jobs.length) % jobs.length;
      const [id, , title, desc] = jobs[job];
      [...list.children].forEach((b, j) => { b.setAttribute('aria-selected', j === job ? 'true' : 'false'); b.tabIndex = j === job ? 0 : -1; });
      const now = list.children[job];
      if (focus) now.focus({ preventScroll: true });
      // 좁은 화면에서는 목록이 옆으로 밀린다: 고른 것이 보이게 목록만 움직인다
      list.scrollTo({ left: now.offsetLeft - list.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' });
      $('#jobPanel').setAttribute('aria-labelledby', now.id);
      $('#jobTitle').textContent = title;
      $('#jobDesc').textContent = desc;
      player.play(id);
    };
    list.replaceChildren(...jobs.map(([id, name], i) => {
      const b = el('button', '', name);
      b.type = 'button'; b.id = 'job-' + id;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'jobPanel');
      b.onclick = () => go(i);
      return b;
    }));
    list.onkeydown = e => {
      const to = { ArrowDown: job + 1, ArrowRight: job + 1, ArrowUp: job - 1, ArrowLeft: job - 1, Home: 0, End: jobs.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      go(to, true);
    };
    goJob = go;
    go(Math.min(job, jobs.length - 1));
  }
  buildJobs();

  // ── 손가락으로 옆으로 넘기기: 화면이 손을 따라 움직이고, 충분히 밀거나 빠르게 튕기면 다음·이전 항목
  {
    const panel = $('#jobPanel');
    let from = null;      // { id, x, y, dx, side, trail } — side: 가로로 넘기는 중인가, trail: 최근 위치(튕긴 속도 계산)
    const slide = (a, b, ms) => reduce ? Promise.resolve() : panel.animate(
      [{ transform: `translateX(${a}px)`, opacity: a ? .35 : 1 }, { transform: `translateX(${b}px)`, opacity: b ? .35 : 1 }],
      { duration: ms, easing: 'cubic-bezier(.2, .8, .2, 1)' }).finished.catch(() => { });
    const reset = () => { panel.style.transform = ''; from = null; };
    panel.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      from = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, side: false, trail: [[e.timeStamp, e.clientX]] };
    });
    panel.addEventListener('pointermove', e => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      from.trail.push([e.timeStamp, e.clientX]);
      while (from.trail.length > 2 && e.timeStamp - from.trail[0][0] > 100) from.trail.shift();
      if (!from.side) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        from.side = true;
        panel.setPointerCapture(e.pointerId);
      }
      from.dx = dx;
      if (!reduce) panel.style.transform = `translateX(${dx}px)`;
    });
    panel.addEventListener('pointerup', e => {
      if (!from || e.pointerId !== from.id) return;
      const { dx, side, trail } = from;
      reset();
      if (!side) return;
      const w = panel.clientWidth, [t0, x0] = trail[0];
      const speed = (e.clientX - x0) / Math.max(1, e.timeStamp - t0);   // px/ms, 손을 떼기 직전
      const fast = Math.abs(dx) > 24 && Math.abs(speed) > .3 && Math.sign(speed) === Math.sign(dx);
      if (Math.abs(dx) < w * .22 && !fast) { slide(dx, 0, 200); return; }
      const dir = dx < 0 ? 1 : -1;
      goJob(job + dir);
      slide(dir * w * .6, 0, 280);
    });
    // 위아래로 스크롤하기 시작하면 브라우저가 손짓을 가져간다
    panel.addEventListener('pointercancel', e => {
      if (!from || e.pointerId !== from.id) return;
      const { dx, side } = from;
      reset();
      if (side) slide(dx, 0, 200);
    });
  }

  // ── 언어를 바꾸면 장면과 목록을 그 언어로 (연달아 바꿔도 차례대로)
  let queue = Promise.resolve();
  I18N.onChange(lang => {
    queue = queue.then(async () => {
      if (lang !== I18N.lang) return;
      await loadScenes(lang);
      buildJobs();
    }).catch(e => console.error(e));
  });

  // ══════════════ 다운로드 (GitHub 릴리즈) ══════════════
  /** 다운로드 주소와 버전·용량을 넣는다. */
  function setupDownloads() {
    const base = `https://github.com/${REPO}/releases`;
    const mb = n => n > 0 ? `, ${Math.round(n / 1048576)}MB` : '';
    const apply = (ver, assets = {}) => {
      const file = name => assets[name]?.url || `${base}/download/v${ver}/${name}`;
      const links = {
        msi: file(`SnapMark-${ver}-x64.msi`),
        zip: file(`SnapMark-${ver}-x64-portable.zip`),
        sums: file('SHA256SUMS.txt'),
        notes: `${base}/tag/v${ver}`,
      };
      $$('[data-dl]').forEach(a => { if (links[a.dataset.dl]) a.href = links[a.dataset.dl]; });
      // 단추 안의 작은 글: '2026.7.1, 211MB' (번역할 말이 없다)
      $('[data-dl-info]').textContent = ver + mb(assets[`SnapMark-${ver}-x64.msi`]?.size);
    };
    apply(RELEASE_VERSION);
    // 최신 릴리즈 조회 (공개 저장소일 때만 성공). 정식 릴리즈의 태그 버전과 같은 이름의 파일이 있을 때만 바꾼다.
    fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : null)
      .then(rel => {
        const ver = rel && !rel.draft && !rel.prerelease && /(\d+\.\d+\.\d+)/.exec(rel.tag_name || '')?.[1];
        if (!ver) return;
        const assets = {};
        (rel.assets || []).forEach(a => { assets[a.name] = { url: a.browser_download_url, size: a.size }; });
        if (assets[`SnapMark-${ver}-x64.msi`]) apply(ver, assets);
      })
      .catch(() => { });
  }
})();
