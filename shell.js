/* 송쌤과학 티처스테이션 — 껍데기 */
(function () {
  'use strict';
  var U = window.SongsamUI, CFG = window.SUITE, host = window.songsamHost || null;
  var d = document, root = d.documentElement, ORIGIN = location.origin;
  var $ = function (id) { return d.getElementById(id); };
  U.tool('suite').name = CFG.name; U.tool('suite').tagline = CFG.tagline;
  var GROUPS = CFG.groups.map(function (g) { return { id: g.id, name: g.name, text: g.text, alt: !!g.alt, tools: g.tools.map(U.tool) }; });
  var TOOLS = GROUPS.reduce(function (a, g) { return a.concat(g.tools); }, []);
  var IDS = TOOLS.map(function (t) { return t.id; });

  var CAPS = ['files.folder', 'files.large', 'media.ffmpeg', 'media.hw', 'image.gpu', 'audio.denoise', 'ocr.native', 'print',
    'capture.screen', 'capture.systemAudio', 'capture.hotkey', 'voice.hq', 'voice.hq.verify'];
  var MAC = host ? host.platform === 'mac' : /Mac|iPhone|iPad/.test(navigator.platform || '');
  var MOD = MAC ? '⌘' : 'Ctrl', ALT = MAC ? '⌥' : 'Alt';
  var LEGACY_MS = 3000, ACK_MS = 10000;

  var view = $('view'), home = $('home'), cover = $('cover');
  var frames = {};          // id → {el, state:'loading'|'open', ready, legacy, title, dirty, used, timer}
  var missing = {};         // id → true (아직 게시되지 않은 도구)
  var inbox = [];           // 받는 도구를 기다리는 보내기
  var badges = {};          // id → true (받은 파일이 있음)
  var current = 'home';
  var labs = null;           // 랩 보관함(labs.js)
  var solo = new URLSearchParams(location.search).get('solo') === '1';
  var seq = 0;

  /* 버전은 「달라진 점」의 맨 앞에서만 읽는다(두 곳에 적지 않는다) */
  window.SongsamNews.init({ id: 'suite', name: U.tool('suite').name, versions: CFG.news }); CFG.version = window.SongsamNews.version;

  function short(id) { var t = U.tool(id); return t ? t.name.replace('송쌤과학 ', '') : ''; }
  function uid(p) { return p + Date.now().toString(36) + (++seq).toString(36) + Math.random().toString(36).slice(2, 6); }
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  /* 랩 그림(icons/<id>.svg, 작은 자리는 <id>-s.svg). 그림이 없으면 전처럼 선 그림을 쓴다. 원본은 songsam-common/icons */
  function art(s, id, small) { var g = new Image(); g.alt = ''; g.draggable = false; g.onload = function () { if (s.firstChild === g) s.classList.add('sh-art'); }; g.onerror = function () { if (s.firstChild === g) { s.classList.remove('sh-art'); s.innerHTML = U.icon(id); } }; s.textContent = ''; s.appendChild(g); g.src = 'icons/' + id + (small ? '-s' : '') + '.svg'; return s; }
  function mark(id, cls) { var s = el('span', 'ss-mark' + (cls ? ' ' + cls : '')); s.setAttribute('data-ss-tool', id); return art(s, id, /--sm/.test(cls || '')); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ── 1. 레일 · 목차 · 도움말 ─────────────────────────────── */
  function buildStatic() {
    var tmp = el('div'); tmp.innerHTML = '<span data-ss-brand></span>'; U.mount(tmp);
    $('dockCh').innerHTML = tmp.querySelector('.ss-brand__ch').innerHTML;

    var nav = $('dockNav');
    function item(t, key, into) {
      var a = el('a', 'ss-dock__item'); a.href = '#/' + (t.id === 'suite' ? '' : t.id);
      a.setAttribute('data-ss-tool', t.id); a.setAttribute('data-id', t.id);
      a.title = t.name + ' — ' + t.tagline + ' (' + key + ')';
      a.appendChild(mark(t.id)); a.appendChild(d.createTextNode(t.short));
      into.appendChild(a);
    }
    item(U.tool('suite'), '0', nav);
    GROUPS.forEach(function (g) {
      var box = el('div', 'sh-dock__part'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', g.name);
      box.appendChild(el('p', 'sh-dock__label', g.name)); g.tools.forEach(function (t, i) { item(t, (g.alt ? ALT + '+' : '') + (i + 1), box); }); nav.appendChild(box);
      var part = home.querySelector('[data-part="' + g.id + '"]'); part.querySelector('h2').textContent = g.name; part.querySelector('.sh-part__head p').textContent = g.text;
    });

    $('suiteName').textContent = U.tool('suite').name;
    var sends = $('sends');
    CFG.sends.forEach(function (s) {
      var b = el('button', 'ss-send'); b.type = 'button'; b.title = s[4];
      var m1 = mark(s[0]), m2 = mark(s[2]);
      b.appendChild(m1); b.appendChild(d.createTextNode(s[1]));
      b.appendChild(el('span', 'ss-send__arrow', '→'));
      b.appendChild(m2); b.appendChild(d.createTextNode(s[3]));
      b.addEventListener('click', function () { navigate(s[0]); U.toast(s[4], { duration: 6000 }); });
      sends.appendChild(b);
    });

    $('kbdPaste').textContent = MOD;
    var last = function (id) { return String(GROUPS.filter(function (g) { return g.id === id; })[0].tools.length); };
    var keys = [['홈', ['0']], ['자료 만들기(홈에서)', ['1', '–', last('make')]], ['학교 도우미(홈에서)', [ALT, '1', '–', last('school')]], ['파일 고르기', [MOD, 'O']], ['붙여 넣기', [MOD, 'V']],
      ['도움말', ['F1']], ['화면 밝기 바꾸기', ['D']], ['창·서랍 닫기', ['Esc']]];

    var dl = $('helpKeys');
    keys.forEach(function (k) {
      var row = el('div'), dd = el('dd'); row.appendChild(el('dt', '', k[0]));
      k[1].forEach(function (x) { dd.appendChild(x === '–' ? d.createTextNode('–') : el('span', 'ss-kbd', x)); });
      row.appendChild(dd); dl.appendChild(row);
    });

    var ed = $('edition');
    {
      ed.textContent = '파일은 인터넷에 올리지 않고 이 컴퓨터 안에서만 다뤄요.';
    }
    U.mount();
  }

  /* ── 2. 길 찾기: 주소의 #/도구 가 기준 ─────────────────────── */
  function hashId() { var h = location.hash.replace(/^#\/?/, ''); return IDS.indexOf(h) >= 0 ? h : 'home'; }
  function hashOf(id) { return '#/' + (id === 'home' ? '' : id); }
  function navigate(id) { if (hashId() === id && current === id) return; if (hashId() === id) route(); else location.hash = hashOf(id); }
  var routing = Promise.resolve();
  function route() {
    var to = hashId();
    routing = routing.then(function () {
      if (to === 'home') { current = 'home'; render(); return; }

      return ensure(to).then(function (ok) {
        if (!ok) { history.replaceState(null, '', hashOf(current)); render(); return; }
        current = to; if (frames[to]) frames[to].used = Date.now(); delete badges[to]; render();
        if (frames[to] && frames[to].state === 'open') focusFrame(to);
      });
    });
    return routing;
  }
  function focusFrame(id) { try { frames[id].el.focus({ preventScroll: true }); } catch (e) {} }

  /* ── 3. 도구 틀 ─────────────────────────────────────────── */
  function baseUrl(id) { return new URL('../' + (CFG.dirs[id] || '~' + id) + '/', location.href.split('#')[0]).href; }
  function toolUrl(id) { var u = new URL(baseUrl(id)); u.searchParams.set('embed', '1'); u.searchParams.set('theme', U.theme.get()); return u.href; }
  function available(id) {

    return fetch(baseUrl(id), { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.ok || r.status === 405; }, function () { return true; });
  }
  function ensure(id) {
    if (frames[id]) return Promise.resolve(true);
    return makeRoom(id).then(function (ok) {
      if (!ok) return false;
      current = id; render(); showCover(id, 'loading');
      return available(id).then(function (yes) {
        if (!yes) { missing[id] = true; return true; }
        delete missing[id]; create(id); return true;
      });
    });
  }
  function makeRoom(forId) {
    var ids = Object.keys(frames);

    if (ids.length < CFG.keepAlive) return Promise.resolve(true);
    ids.sort(function (a, b) { return frames[a].used - frames[b].used; });
    var safe = ids.filter(function (i) { return frames[i].ready && !frames[i].dirty; })[0];
    if (safe) { close(safe); return Promise.resolve(true); }
    var victim = ids[0], f = frames[victim];
    return ask('도구는 세 개까지 열어 둘 수 있어요',
      short(forId) + '을 열려면 ' + short(victim) + '을 닫아야 해요. ' + short(victim) + '에서 저장하지 않은 작업' + (f.title ? '(' + f.title + ')' : '') + '은 사라져요.',
      short(victim) + ' 닫고 열기').then(function (yes) { if (yes) close(victim); return yes; });
  }
  function create(id) {
    var f = d.createElement('iframe');
    f.title = short(id); f.setAttribute('data-id', id);
    f.setAttribute('allow', 'microphone; camera; display-capture; clipboard-read; clipboard-write; fullscreen; autoplay; local-fonts; cross-origin-isolated');
    var fr = frames[id] = { el: f, state: 'loading', ready: false, legacy: false, title: '', dirty: false, used: Date.now(), timer: 0, accepts: [], version: '' };
    f.addEventListener('load', function () {
      /* 준비 신호가 load 보다 먼저 오는 도구가 많다. 이번에 새로 온 신호면 그대로 믿는다(도구가 스스로 다시 불러온 때만 지운다) */
      fr.state = 'open'; fr.ready = !!fr.fresh; fr.fresh = false; fr.legacy = false; clearTimeout(fr.timer);
      fr.timer = setTimeout(function () { if (!fr.ready && frames[id] === fr) { fr.legacy = true; flush(id); render(); } }, LEGACY_MS);

      render(); if (current === id) focusFrame(id);
    });
    f.src = toolUrl(id);
    view.insertBefore(f, cover);
  }

  function close(id) {
    var fr = frames[id]; if (!fr) return;
    clearTimeout(fr.timer); fr.el.remove(); delete frames[id];
  }
  function frameOf(win) { for (var id in frames) if (frames[id].el.contentWindow === win) return id; return null; }
  function post(id, type, payload, re) {
    var fr = frames[id]; if (!fr || !fr.el.contentWindow) return false;
    var m = { ss: 1, id: uid('shell-'), type: type, from: 'shell', to: id, payload: payload || {} };
    if (re) m.re = re;
    fr.el.contentWindow.postMessage(m, ORIGIN); return true;
  }

  function showCover(id, state) {
    cover.hidden = false; cover.setAttribute('data-state', state); cover.setAttribute('data-ss-tool', id);
    art($('coverMark'), id);
    var t = $('coverTitle'); t.textContent = '';

    if (state === 'loading') { t.appendChild(d.createTextNode(short(id) + '을 ')); t.appendChild(el('b', '', '여는 중')); $('coverText').textContent = ''; }

    else { t.appendChild(d.createTextNode(short(id) + '은 ')); t.appendChild(el('b', '', '아직 준비 중이에요')); $('coverText').textContent = '곧 열려요. 조금 뒤에 다시 열어 보거나 다른 도구를 골라 주세요.'; }
  }

  function render() {
    var tool = current === 'home' ? null : U.tool(current), fr = tool && frames[current];
    home.hidden = !!tool;

    if (!tool && d.activeElement && d.activeElement.tagName === 'IFRAME') d.activeElement.blur();      // 숨은 도구가 숫자 단축키를 받지 않게
    Object.keys(frames).forEach(function (id) {
      var off = id !== current, f = frames[id].el;
      if (off) { f.setAttribute('data-off', ''); f.setAttribute('aria-hidden', 'true'); f.inert = true; }
      else { f.removeAttribute('data-off'); f.removeAttribute('aria-hidden'); f.inert = false; }
    });
    if (!tool) cover.hidden = true;
    else if (tool && missing[current] && !fr) showCover(current, 'missing');
    else if (!fr || fr.state === 'loading') showCover(current, 'loading');
    else cover.hidden = true;

    var tid = tool ? current : 'suite';
    root.setAttribute('data-ss-tool', tid);
    d.querySelectorAll('.ss-dock__item').forEach(function (a) {
      var id = a.getAttribute('data-id');
      if (id === tid) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      if (frames[id]) a.setAttribute('data-alive', ''); else a.removeAttribute('data-alive');
      if (badges[id]) a.setAttribute('data-ss-badge', ''); else a.removeAttribute('data-ss-badge');
    });
    art($('topMark'), tid, true);
    $('topName').textContent = short(tid);
    $('topCtx').textContent = fr && fr.title ? fr.title + (fr.dirty ? ' · 저장 안 함' : '') : '';
    d.title = '송쌤과학 | ' + short(tid) + (fr && fr.title ? ' · ' + fr.title : '');
    root.removeAttribute('data-ss-open');
    renderWaiting(); if (labs) labs.paint();
  }

  /* ── 4. 도구와 주고받기 ───────────────────────────────────── */
  window.addEventListener('message', function (e) {
    if (e.origin !== ORIGIN) return;
    var m = e.data; if (!m || m.ss !== 1 || typeof m.type !== 'string') return;
    var id = frameOf(e.source); if (!id) return;
    var fr = frames[id], p = m.payload || {};
    switch (m.type) {
      case 'ss:ready':
        fr.ready = true; fr.fresh = true; fr.legacy = false; clearTimeout(fr.timer);
        inbox.forEach(function (i) { if (i.to === id) { clearTimeout(i.timer); i.sent = false; i.stuck = false; } });
        fr.version = String(p.version || ''); fr.accepts = Array.isArray(p.accepts) ? p.accepts.map(String) : [];
        post(id, 'ss:hello', { theme: U.theme.get(), env: host ? 'desktop' : 'web', caps: host ? CAPS.filter(function (c) { return host.has(c); }) : [], suite: CFG.version }, m.id);
        flush(id); render(); break;
      case 'ss:theme':
        if (p.theme === 'dark' || p.theme === 'light') U.theme.set(p.theme, { announce: false }); break;
      case 'ss:title':
        fr.title = String(p.title || '').trim().slice(0, 160); fr.dirty = !!p.dirty; fr.told = true;
        if (worth(id, fr.title, fr.dirty)) recentAdd(id, fr.title);
        render(); break;
      case 'ss:handoff': receive(id, p); break;
      case 'ss:handoff:ack': acked(id, p); break;
      case 'ss:navigate': if (p.to === 'home' || IDS.indexOf(p.to) >= 0) navigate(p.to); break;
    }
  });
  /* 테마가 바뀌면(껍데기 단추 · D · 다른 틀) 살아 있는 틀 모두에 알린다 */
  new MutationObserver(function () {
    var t = U.theme.get();
    Object.keys(frames).forEach(function (id) { if (frames[id].ready) post(id, 'ss:theme', { theme: t }); });
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ── 5. 보내기 보관함 ─────────────────────────────────────── */
  function receive(fromId, h) {
    if (!h || IDS.indexOf(h.to) < 0 || !Array.isArray(h.files) || !h.files.length) {
      if (fromId !== 'shell') post(fromId, 'ss:handoff:ack', { handoffId: h && h.handoffId, ok: false, message: '보낼 도구를 찾지 못했어요.' });
      return null;
    }
    var item = { id: String(h.handoffId || uid('h')), from: fromId, to: h.to, intent: String(h.intent || 'open'), files: h.files, meta: h.meta || {}, when: Date.now(), sent: false, timer: 0 };
    inbox.push(item);
    if (current !== item.to) badges[item.to] = true;
    var fr = frames[item.to];
    if (fr && fr.ready) deliver(item);
    else if (fr && fr.legacy) refuse(item);
    if (fromId !== 'shell' && !(fr && fr.legacy)) {
      U.toast(short(item.to) + '으로 보냈어요.', current === item.to ? undefined : { duration: 6000, action: { label: '보러 가기', run: function () { navigate(item.to); } } });
    }
    render(); return item;
  }
  function deliver(item) {
    item.sent = true;
    post(item.to, 'ss:handoff', { handoffId: item.id, from: item.from, to: item.to, intent: item.intent, files: item.files, meta: item.meta });
    clearTimeout(item.timer);
    item.timer = setTimeout(function () {
      if (inbox.indexOf(item) < 0) return;
      item.sent = false; item.stuck = true; renderWaiting();
      U.toast(short(item.to) + '이 파일을 받았는지 알 수 없어요. 홈의 「이어서 보내기」에 남겨 둘게요.', { type: 'error' });
    }, ACK_MS);
  }
  function refuse(item) {
    item.stuck = true;
    U.toast(short(item.to) + '은 아직 보낸 파일을 바로 받지 못해요. 홈의 「이어서 보내기」에서 파일로 저장한 뒤 그 도구에서 열어 주세요.', { type: 'error' });
  }
  function flush(id) {
    inbox.filter(function (i) { return i.to === id && !i.sent && !i.stuck; }).forEach(function (i) {
      if (frames[id].ready) deliver(i); else if (frames[id].legacy) refuse(i);
    });
    renderWaiting();
  }
  function acked(byId, p) {
    var item = inbox.filter(function (i) { return i.id === String(p.handoffId) && i.to === byId; })[0];
    if (!item) return;
    clearTimeout(item.timer);
    if (p.ok) inbox.splice(inbox.indexOf(item), 1);
    else { item.sent = false; item.stuck = true; U.toast(String(p.message || short(byId) + '이 파일을 받지 못했어요. 파일로 저장한 뒤 다시 해 보세요.'), { type: 'error' }); }
    if (item.from !== 'shell' && frames[item.from]) post(item.from, 'ss:handoff:ack', { handoffId: item.id, ok: !!p.ok, message: p.message });
    render();
  }
  function names(files) { return files.length === 1 ? files[0].name : files[0].name + ' 외 ' + (files.length - 1) + '개'; }
  function renderWaiting() {
    var box = $('waiting'); box.textContent = '';
    box.hidden = !inbox.length;
    inbox.forEach(function (item) {
      var row = el('div', 'sh-wait'), txt = el('span');
      txt.appendChild(el('span', 'sh-wait__name', names(item.files)));
      txt.appendChild(el('span', 'sh-wait__what', (item.from === 'shell' ? '홈' : short(item.from)) + ' → ' + short(item.to) + (item.stuck ? ' · 받지 못했어요' : ' · 기다리는 중')));
      var acts = el('span', 'sh-wait__acts');
      var go = el('button', 'ss-btn ss-btn--primary', '보러 가기'); go.type = 'button';
      go.addEventListener('click', function () { if (item.stuck && frames[item.to] && frames[item.to].ready) { item.stuck = false; deliver(item); } navigate(item.to); });
      var save = el('button', 'ss-btn', '파일로 저장'); save.type = 'button';
      save.addEventListener('click', function () { saveFiles(item.files); });
      var del = el('button', 'ss-btn ss-btn--quiet', '지우기'); del.type = 'button';
      del.addEventListener('click', function () { clearTimeout(item.timer); inbox.splice(inbox.indexOf(item), 1); render(); });
      acts.appendChild(go); acts.appendChild(save); acts.appendChild(del);
      row.appendChild(mark(item.to, 'ss-mark--sm')); row.appendChild(txt); row.appendChild(acts);
      box.appendChild(row);
    });
  }
  function saveFiles(files) {
    var n = 0;
    files.forEach(function (f, i) {
      if (host && f.token && !f.blob) { host.files.save({ name: f.name, data: { token: f.token, name: f.name, size: f.size, type: f.type, modified: 0 } }).then(function (r) { if (!r.ok) U.toast(r.message, { type: 'error' }); }); n++; return; }
      if (!f.blob) return;
      n++;
      setTimeout(function () {
        var a = el('a'); a.href = URL.createObjectURL(f.blob); a.download = f.name || 'file'; d.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
      }, i * 250);
    });
    U.toast(n ? '파일 ' + n + '개를 저장했어요.' : '저장할 파일이 없어요.', n ? undefined : { type: 'error' });
  }

  /* ── 6. 홈: 파일을 놓으면 맞는 도구를 권한다 ───────────────── */
  function kindOf(f) {
    var t = f.type || '', n = (f.name || '').toLowerCase();
    if (t === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
    if (/^image\//.test(t) || /\.(png|jpe?g|gif|webp|bmp|heic|heif|avif|svg)$/.test(n)) return 'image';
    if (/^audio\//.test(t) || /\.(mp3|wav|m4a|aac|ogg|oga|flac|opus|wma|aiff?)$/.test(n)) return 'audio';
    if (/^video\//.test(t) || /\.(mp4|mov|webm|mkv|avi|m4v|wmv)$/.test(n)) return 'video';
    if (/\.(txt|srt|vtt|md)$/.test(n) || t === 'text/plain') return 'text';
    return 'other';
  }
  var LABEL = { image: '사진', pdf: 'PDF', audio: '소리 파일', video: '영상', text: '글 파일' };
  function suggest(files) {
    var kinds = {}; files.forEach(function (f) { kinds[kindOf(f)] = (kinds[kindOf(f)] || 0) + 1; });
    var ks = Object.keys(kinds);
    if (kinds.other) return { error: '열 수 있는 도구가 없는 파일이 섞여 있어요. 사진 · PDF · 소리 · 영상 · 글 파일을 놓아 주세요.' };
    if (ks.length === 1) {
      var k = ks[0], n = kinds[k];
      return { ask: LABEL[k] + ' ' + n + (k === 'image' ? '장을' : '개를') + ' 어디에서 쓸까요?', options: CFG.suggest[k === 'image' ? (n > 1 ? 'imageN' : 'image1') : k] };
    }
    if (kinds.video && ks.every(function (k) { return k === 'video' || k === 'image' || k === 'audio'; }))
      return { ask: '영상 · 사진 · 소리 ' + files.length + '개를 어디에서 쓸까요?', options: CFG.suggest.mixed };
    return { error: '종류가 다른 파일이 섞여 있어요. 한 종류씩 놓아 주세요.' };
  }
  var pending = null;
  function takeFiles(list) {
    var files = Array.prototype.slice.call(list || []).filter(function (f) { return f && f.size >= 0 && f.name; });
    if (!files.length) return;
    if (location.hash && hashId() !== 'home') navigate('home');
    var s = suggest(files);
    if (s.error) { U.toast(s.error, { type: 'error' }); return; }
    if (s.options.length === 1) return openWith(files, s.options[0]);
    pending = files;
    $('chooseTitle').textContent = s.ask;
    $('chooseFiles').textContent = files.map(function (f) { return f.name; }).join(' · ');
    var listEl = $('chooseList'); listEl.textContent = '';
    s.options.forEach(function (o) {
      var b = el('button', 'sh-choose__row'); b.type = 'button'; b.setAttribute('data-ss-tool', o[0]);
      b.appendChild(mark(o[0])); b.appendChild(el('span', '', o[2]));
      var arrow = el('span'); arrow.innerHTML = U.icon('chevron'); b.appendChild(arrow);
      b.addEventListener('click', function () { var f = pending; resetChoose(); openWith(f, o); });
      listEl.appendChild(b);
    });
    $('drop').hidden = true; $('choose').hidden = false;
    var first = listEl.querySelector('button'); if (first) first.focus();
  }
  function resetChoose() { pending = null; $('choose').hidden = true; $('drop').hidden = false; }
  function openWith(files, opt) {
    var firstRef = null;
    var out = files.map(function (f, i) {
      var isBlob = f instanceof Blob, ref = f._ref || null;
      if (!ref && isBlob && host && host.files && host.files.fromDrop) { try { ref = host.files.fromDrop(f); } catch (e) {} }
      var o = { name: f.name, type: f.type || '', size: f.size };
      if (isBlob) o.blob = f; if (ref) o.token = ref.token; if (!i) firstRef = ref;
      return o;
    });
    recentAdd(opt[0], names(out), out.length === 1 ? firstRef : null);
    receive('shell', { handoffId: uid('h'), to: opt[0], intent: opt[1], files: out, meta: { via: 'home' } });
    navigate(opt[0]);
  }
  function bindHome() {
    var drop = $('drop'), input = $('pickInput');
    function pick() { input.value = ''; input.click(); }
    $('pickBtn').addEventListener('click', function (e) { e.stopPropagation(); pick(); });
    drop.addEventListener('click', function (e) { if (!e.target.closest('button')) pick(); });
    drop.addEventListener('keydown', function (e) { if (e.target === drop && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(); } });
    input.addEventListener('change', function () { takeFiles(input.files); });
    $('chooseCancel').addEventListener('click', resetChoose);

    var depth = 0;
    function hasFiles(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }
    window.addEventListener('dragenter', function (e) { if (!hasFiles(e)) return; depth++; if (current === 'home') root.classList.add('sh-dragging'); });
    window.addEventListener('dragleave', function (e) { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) root.classList.remove('sh-dragging'); });
    window.addEventListener('dragover', function (e) { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = current === 'home' ? 'copy' : 'none'; } });
    window.addEventListener('drop', function (e) {
      if (!hasFiles(e)) return; e.preventDefault(); depth = 0; root.classList.remove('sh-dragging');
      if (current === 'home') takeFiles(e.dataTransfer.files);
    });
    d.addEventListener('paste', function (e) {
      if (current !== 'home' || !e.clipboardData || !e.clipboardData.files.length) return;
      var a = d.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return;
      e.preventDefault(); takeFiles(e.clipboardData.files);
    });
  }

  /* ── 7. 최근 작업 ─────────────────────────────────────────── */
  var RECENT_KEY = 'suite-recent', recent = store(RECENT_KEY) || [];
  /* 도구를 열기만 해도 오는 「새 프로젝트」 같은 이름은 작업이 아니다. 아무것도 하지 않은 것과 이름이 빈 것은 적지 않는다 */
  function blank(name) { return !String(name || '').replace(/[\s\u200b-\u200d\ufeff]/g, '') || /^(새 (프로젝트|녹음|대본|작업|파일|문서)|제목 없음|이름 없음)$/.test(String(name).trim()); }
  function worth(id, name, dirty) { var fr = frames[id]; if (blank(name)) return false; if (fr.first == null) fr.first = name; if (dirty) fr.first = ''; return dirty || fr.first !== name; }
  function recentAdd(tool, name, fileRef) {
    if (blank(name)) return;
    recent = recent.filter(function (r) { return !(r.tool === tool && r.name === name); });
    recent.unshift({ tool: tool, name: name, when: Date.now() }); recent = recent.slice(0, 10);
    store(RECENT_KEY, recent);
    if (host && host.recent) { try { host.recent.add(fileRef ? { tool: tool, name: name, file: fileRef } : { tool: tool, name: name }); } catch (e) {} }
    renderRecent();
  }
  function dayText(ts) {
    var t = new Date(ts), n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    if (ts >= a) return '오늘'; if (ts >= a - 864e5) return '어제';
    return (t.getMonth() + 1) + '월 ' + t.getDate() + '일';
  }
  function renderRecent(list) {
    var box = $('recent'); box.textContent = '';
    list = list || recent;
    list = list.filter(function (r) { return r && IDS.indexOf(r.tool) >= 0 && !blank(r.name); }).slice(0, 10);
    if (!list.length) { box.appendChild(el('p', 'sh-empty', '아직 없어요. 파일을 놓거나 도구를 골라 시작해 보세요.')); return; }
    list.forEach(function (r) {
      var b = el('button', 'ss-recent__row'); b.type = 'button'; b.setAttribute('data-ss-tool', r.tool);
      b.title = short(r.tool) + (r.file ? '에서 다시 열기' : ' 열기');
      b.appendChild(mark(r.tool, 'ss-mark--sm ss-mark--soft'));
      b.appendChild(el('span', 'ss-recent__name', r.name));
      b.appendChild(el('span', 'ss-t-cap ss-num', dayText(r.when)));
      b.addEventListener('click', function () { reopen(r); });
      box.appendChild(b);
    });
  }
  function reopen(r) {
    if (!(host && r.file)) { navigate(r.tool); return; }
    host.files.url(r.file).then(function (u) {
      if (!u.ok) { U.toast(u.message, { type: 'error' }); navigate(r.tool); return; }
      var f = { name: r.file.name, type: r.file.type || '', size: r.file.size, token: r.file.token };
      var go = function () { receive('shell', { handoffId: uid('h'), to: r.tool, intent: 'open', files: [f], meta: { via: 'recent' } }); navigate(r.tool); };
      if (r.file.size > 512 * 1024 * 1024) return go();
      fetch(u.value).then(function (x) { return x.blob(); }).then(function (b) { f.blob = new File([b], f.name, { type: f.type }); go(); }, go);
    });
  }
  function loadRecent() {
    renderRecent();
    if (host && host.recent) host.recent.list().then(function (r) { if (r.ok && r.value.length) renderRecent(r.value); });
  }

  /* ── 8. 창: 묻기 · 도움말 ──────────────────────────────────── */
  function ask(title, text, yesLabel, noLabel) {
    return new Promise(function (res) {
      var dlg = $('askDlg'); $('askT').textContent = title; $('askText').textContent = text; $('askYes').textContent = yesLabel || '확인'; $('askNo').textContent = noLabel || '그대로 두기';
      var done = function (v) { $('askYes').onclick = $('askNo').onclick = dlg.oncancel = null; if (dlg.open) dlg.close(); res(v); };
      $('askYes').onclick = function () { done(true); }; $('askNo').onclick = function () { done(false); };
      dlg.oncancel = function (e) { e.preventDefault(); done(false); };
      dlg.showModal(); $('askNo').focus();
    });
  }
  function help() { var h = $('helpDlg'); if (!h.open) h.showModal(); }
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sh-help],[data-sh-close]');
    if (!t) return;
    if (t.hasAttribute('data-sh-help')) help(); else { var dlg = t.closest('dialog'); if (dlg) dlg.close('cancel'); }
  });
  d.querySelectorAll('dialog').forEach(function (dlg) {     // 바깥을 누르면 닫힌다(묻기 창 제외)
    if (dlg.id === 'askDlg') return;
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close('cancel'); });
  });
  $('coverHome').addEventListener('click', function () { navigate('home'); });
  $('coverRetry').addEventListener('click', function () {
    var a = this.dataset.act;

    delete missing[current]; route();
  });

  d.addEventListener('keydown', function (e) {
    if (e.key === 'F1') { e.preventDefault(); help(); return; }
    var a = d.activeElement, typing = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'o' || e.key === 'O') && current === 'home') { e.preventDefault(); $('pickBtn').click(); return; }
    if (typing || e.ctrlKey || e.metaKey || d.querySelector('dialog[open]')) return;
    var n = /^(?:Digit|Numpad)([0-9])$/.exec(e.code || ''), g = GROUPS.filter(function (x) { return x.alt === e.altKey; })[0];      // Alt(⌥)와 함께 누르면 글자가 바뀌므로 자리로 본다
    if (!n || e.shiftKey) return;
    if (n[1] === '0' && !e.altKey) navigate('home');

    else if (g && g.tools[+n[1] - 1]) { e.preventDefault(); navigate(g.tools[+n[1] - 1].id); }
  });
  window.addEventListener('beforeunload', function (e) {
    var dirty = Object.keys(frames).some(function (id) { return frames[id].dirty; });
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ── 시작 ─────────────────────────────────────────────────── */
  buildStatic(); bindHome(); loadRecent();
  if (solo) root.classList.add('sh-solo');
  labs = window.SuiteLabs({ U: U, host: host, tools: TOOLS, groups: GROUPS, el: el, mark: mark, short: short, navigate: navigate, frames: frames, ask: ask, baseUrl: baseUrl, toolUrl: toolUrl,
    current: function () { return current; },

});

  window.addEventListener('hashchange', route);
  route();

  window.SuiteShell = { labs: labs, navigate: navigate, frames: frames, inbox: inbox, takeFiles: takeFiles, receive: receive, version: CFG.version, get current() { return current; } };
})();
