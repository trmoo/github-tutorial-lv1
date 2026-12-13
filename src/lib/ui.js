/*!
 * 깃허브 첫걸음 Lv.1 — 화면 만들기 도구
 * © 2026 티쳐무 · 모든 권리 보유. 학교 수업 목적으로만 이용해 주세요.
 *
 * ⚠ 화면 파일에서 window.addEventListener('resize', …) 나 setInterval 을 직접 쓰지 말 것.
 *   화면을 옮기면 화면은 지워지지만 리스너와 타이머는 살아남아 오갈 때마다 쌓인다.
 *   여기 있는 onResize() · screenInterval() 을 쓰면 새 화면을 그리기 직전에 걷어 낸다.
 * ⚠ 브라우저 기본 alert·confirm·prompt 를 쓰지 말 것. say() · ask() 를 쓴다.
 *   (크롬이 「…에 삽입된 페이지 내용:」 같은 주소를 붙여 학생에게 보인다)
 */

/** 요소 만들기. 자식 자리의 글자는 「글자 그대로」 들어간다 — 태그를 쓰려면 {html: …} */
export function h(tag, attrs = null, ...children) {
  const el = document.createElement(tag);
  if (attrs && typeof attrs === 'object' && !(attrs instanceof Node) && !Array.isArray(attrs)) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'html') el.innerHTML = v;
      else if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  } else if (attrs !== null && attrs !== undefined) {
    children.unshift(attrs);
  }
  add(el, children);
  return el;
}

/** 자식 붙이기 — null·undefined·false 는 그냥 건너뛴다(「null」 글자가 보이지 않게) */
export function add(parent, children) {
  for (const c of [children].flat(6)) {
    if (c === null || c === undefined || c === false || c === '') continue;
    parent.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return parent;
}

/** 안을 통째로 바꿔 넣기 — replaceChildren(null) 은 「null」 글자를 넣으니 이것을 쓴다 */
export function fill(parent, ...children) {
  parent.textContent = '';
  return add(parent, children);
}

/** 글자 안의 HTML 특수 문자를 바꾼다 */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * 자료 글 속 꾸밈 — **굵게**, `코드`, [[단추 이름]] 을 HTML 로 바꾼다.
 * 자료(data/*.js)는 글자만 쓰고, 화면은 이 함수를 거쳐 {html: …} 로 넣는다.
 */
export function rich(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[\[(.+?)\]\]/g, '<span class="btnlabel">$1</span>')
    .replace(/\n/g, '<br>');
}

// ───────────── 화면 수명 ─────────────
let resizeHandlers = [];
let timers = [];

/** 새 화면을 그리기 직전에 부른다 — 앞 화면이 걸어 둔 것을 걷어 낸다 */
export function beginScreen() {
  for (const fn of resizeHandlers) window.removeEventListener('resize', fn);
  resizeHandlers = [];
  for (const t of timers) clearInterval(t);
  timers = [];
}

/** 이 화면에서만 사는 창 크기 리스너 */
export function onResize(fn) {
  window.addEventListener('resize', fn);
  resizeHandlers.push(fn);
  return fn;
}

/** 이 화면에서만 사는 타이머 */
export function screenInterval(fn, ms) {
  const t = setInterval(fn, ms);
  timers.push(t);
  return t;
}

// ───────────── 대화상자 ─────────────
function dialogShell(title, bodyNodes, buttons) {
  const dlg = h('dialog', { class: 'modal' });
  const box = h('div', { class: 'modal-box' },
    h('h3', null, title),
    h('div', { class: 'modal-body' }, ...bodyNodes),
    h('div', { class: 'modal-btns' }, ...buttons),
  );
  dlg.appendChild(box);
  document.body.appendChild(dlg);
  // ⚠ 창을 닫을 때 정리를 미루지 않는다 — 가려진 탭에서는 close 알림이 늦게 온다
  const close = () => { try { dlg.close(); } catch { /* 이미 닫혔다 */ } dlg.remove(); };
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); });
  return { dlg, close };
}

/** 알림 — 기본 alert 대신 */
export function say(message, title = '알림') {
  return new Promise((resolve) => {
    const lines = String(message).split('\n').map((t) => h('p', { html: rich(t) }));
    const { dlg, close } = dialogShell(title, lines, [
      h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); resolve(); } }, '확인'),
    ]);
    dlg.showModal();
  });
}

/** 예·아니오 — 기본 confirm 대신 */
export function ask(message, title = '확인', yes = '예', no = '아니요') {
  return new Promise((resolve) => {
    const lines = String(message).split('\n').map((t) => h('p', { html: rich(t) }));
    const { dlg, close } = dialogShell(title, lines, [
      h('button', { class: 'btn', type: 'button', onclick: () => { close(); resolve(false); } }, no),
      h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); resolve(true); } }, yes),
    ]);
    dlg.showModal();
  });
}

// ───────────── 알림 쪽지 ─────────────
let toastBox = null;
/** 잠깐 떴다 사라지는 쪽지 (누르기를 가로막지 않는다, 3개까지만 쌓인다) */
export function toast(message, kind = 'info', ms = 2600) {
  if (!toastBox || !toastBox.parentNode) {
    toastBox = h('div', { class: 'toasts', 'aria-live': 'polite' });
    document.body.appendChild(toastBox);
  }
  while (toastBox.children.length >= 3) toastBox.removeChild(toastBox.children[0]);
  const t = h('div', { class: 'toast ' + kind, html: rich(message) });
  toastBox.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
