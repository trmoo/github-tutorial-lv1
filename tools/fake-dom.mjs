/*!
 * 깃허브 첫걸음 Lv.1 — 가짜 DOM
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 브라우저 없이 node 에서 앱을 「실제로 돌려 보기」 위한 작은 DOM.
 * (qr-maker 의 것을 넓혔다 — 선택자 [data-sim="…"] · .이름 · 태그, closest, 눌림이 위로 번지기)
 * 글자 검사만 하면 흰 화면을 못 잡는다 — 돌려 봐야 안다. 미션도 여기서 처음부터 끝까지 눌러 본다.
 */

class FakeClassList {
  constructor(el) { this.el = el; }
  get set() { return new Set(String(this.el.className || '').split(/\s+/).filter(Boolean)); }
  _write(s) { this.el.className = [...s].join(' '); }
  add(...c) { const s = this.set; c.forEach((x) => s.add(x)); this._write(s); }
  remove(...c) { const s = this.set; c.forEach((x) => s.delete(x)); this._write(s); }
  toggle(c, on) { const s = this.set; const want = on === undefined ? !s.has(c) : !!on; if (want) s.add(c); else s.delete(c); this._write(s); return want; }
  contains(c) { return this.set.has(c); }
}

/** 아주 작은 선택자 — 「tag.cls[attr="v"]」 한 덩어리, 쉼표로 여럿 */
function parseSelector(sel) {
  return String(sel).split(',').map((part) => {
    const s = part.trim();
    const m = { tag: null, cls: [], attrs: [], id: null };
    const re = /([a-zA-Z][\w-]*)|\.([\w-]+)|#([\w-]+)|\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g;
    let x;
    while ((x = re.exec(s)) !== null) {
      if (x[1]) m.tag = x[1].toUpperCase();
      else if (x[2]) m.cls.push(x[2]);
      else if (x[3]) m.id = x[3];
      else if (x[4]) m.attrs.push([x[4], x[5]]);
    }
    return m;
  });
}
function matches(el, parsed) {
  if (!(el instanceof FakeElement)) return false;
  return parsed.some((m) => {
    if (m.tag && el.tagName !== m.tag) return false;
    if (m.id && el.attributes.id !== m.id) return false;
    if (m.cls.length) { const s = el.classList.set; if (!m.cls.every((c) => s.has(c))) return false; }
    for (const [k, v] of m.attrs) {
      const have = k.startsWith('data-') && el.attributes[k] === undefined ? el.dataset[k.slice(5)] : el.attributes[k];
      if (have === undefined) return false;
      if (v !== undefined && String(have) !== v) return false;
    }
    return true;
  });
}

class FakeNode {}

class FakeElement extends FakeNode {
  constructor(tag, doc) {
    super();
    this.tagName = String(tag).toUpperCase();
    this.ownerDocument = doc;
    this.children = [];
    this.childNodes = this.children;
    this.parentNode = null;
    this.attributes = {};
    this.style = new Proxy({}, { get: (t, p) => (p === 'setProperty' ? (k, v) => { t[k] = v; } : t[p] ?? ''), set: (t, p, v) => { t[p] = v; return true; } });
    this.dataset = {};
    this.className = '';
    this.classList = new FakeClassList(this);
    this._listeners = {};
    this._text = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.scrollTop = 0;
    this.selectionStart = 0;
    this.selectionEnd = 0;
  }
  get isConnected() {
    let n = this;
    while (n) { if (n === this.ownerDocument.body) return true; n = n.parentNode; }
    return false;
  }
  appendChild(node) {
    if (node === null || node === undefined) throw new Error('appendChild 에 null 을 넣었습니다');
    if (node.parentNode && node.parentNode.removeChild) node.parentNode.removeChild(node);
    node.parentNode = this;
    this.children.push(node);
    return node;
  }
  append(...nodes) { nodes.forEach((n) => this.appendChild(typeof n === 'string' ? this.ownerDocument.createTextNode(n) : n)); }
  replaceChildren(...nodes) { this.children.length = 0; this.append(...nodes); }
  replaceWith(node) { const p = this.parentNode; if (!p) return; const i = p.children.indexOf(this); p.children[i] = node; node.parentNode = p; this.parentNode = null; }
  removeChild(node) { const i = this.children.indexOf(node); if (i >= 0) this.children.splice(i, 1); node.parentNode = null; return node; }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  insertBefore(node, ref) { const i = ref ? this.children.indexOf(ref) : -1; this.children.splice(i < 0 ? this.children.length : i, 0, node); node.parentNode = this; return node; }
  setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'class') this.className = String(v); }
  getAttribute(k) { return this.attributes[k] ?? null; }
  hasAttribute(k) { return k in this.attributes; }
  removeAttribute(k) { delete this.attributes[k]; }
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
  removeEventListener(type, fn) { const a = this._listeners[type]; if (a) this._listeners[type] = a.filter((f) => f !== fn); }
  /** 사건을 이 요소에서 시작해 위로 번지게 보낸다 */
  dispatch(type, extra = {}) {
    let stopped = false;
    const ev = { type, target: this, currentTarget: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { stopped = true; }, ...extra };
    let n = this;
    while (n && !stopped) {
      ev.currentTarget = n;
      for (const fn of [...(n._listeners?.[type] || [])]) fn(ev);
      n = n.parentNode;
    }
    return ev;
  }
  dispatchEvent(ev) { return this.dispatch(ev.type, { key: ev.key }); }
  click() { if (!this.disabled) { if (this.tagName === 'INPUT' && this.attributes.type === 'checkbox') this.checked = !this.checked; this.dispatch('click'); if (this.tagName === 'INPUT' && this.attributes.type === 'checkbox') this.dispatch('change'); } }
  focus() { this.ownerDocument.activeElement = this; }
  blur() {}
  select() {}
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
  scrollIntoView() {}
  getBoundingClientRect() { return { left: 0, top: 0, width: 300, height: 150 }; }
  showModal() { this._open = true; }
  close() { this._open = false; }
  get textContent() {
    if (this.children.length === 0) return this._text;
    return this.children.map((c) => c.textContent ?? '').join('');
  }
  set textContent(v) { for (const c of this.children) c.parentNode = null; this.children.length = 0; this._text = String(v); }
  get innerHTML() { return this._html || ''; }
  set innerHTML(v) { this.children.length = 0; this._html = String(v); }
  get firstChild() { return this.children[0] || null; }
  closest(sel) {
    const p = parseSelector(sel);
    let n = this;
    while (n) { if (matches(n, p)) return n; n = n.parentNode; }
    return null;
  }
  contains(node) { let n = node; while (n) { if (n === this) return true; n = n.parentNode; } return false; }
  querySelectorAll(sel) {
    const p = parseSelector(sel);
    const out = [];
    const walk = (n) => { for (const c of n.children || []) { if (matches(c, p)) out.push(c); walk(c); } };
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}

class FakeText extends FakeNode {
  constructor(t) { super(); this._text = String(t); this.children = []; this.parentNode = null; }
  get textContent() { return this._text; }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
}

/** 가짜 DOM 을 전역에 깔고, 생긴 오류를 모아 돌려준다 */
export function installFakeDom(url = 'http://localhost/') {
  const errors = [];
  const doc = {
    createElement: (tag) => new FakeElement(tag, doc),
    createTextNode: (t) => new FakeText(t),
    createElementNS: (ns, tag) => new FakeElement(tag, doc),
    getElementById: (id) => doc._byId[id] || null,
    querySelector: (s) => doc.body.querySelector(s),
    querySelectorAll: (s) => doc.body.querySelectorAll(s),
    addEventListener() {},
    removeEventListener() {},
    activeElement: null,
    title: '',
    _byId: {},
  };
  doc.body = new FakeElement('body', doc);
  doc.head = new FakeElement('head', doc);
  doc.documentElement = new FakeElement('html', doc);

  const app = new FakeElement('div', doc);
  app.setAttribute('id', 'app');
  doc.body.appendChild(app);
  doc._byId.app = app;

  const store = new Map();
  const winListeners = {};
  const win = {
    document: doc,
    location: { href: url, hash: '', search: '', pathname: '/', reload() {} },
    addEventListener(t, fn) { (winListeners[t] = winListeners[t] || []).push(fn); },
    removeEventListener(t, fn) { winListeners[t] = (winListeners[t] || []).filter((f) => f !== fn); },
    _fire(t, ev = {}) { for (const fn of winListeners[t] || []) fn({ type: t, ...ev }); },
    scrollTo() {},
    print() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    open: () => null,
    devicePixelRatio: 1,
  };

  const put = (name, value) => {
    try { Object.defineProperty(globalThis, name, { value, writable: true, configurable: true }); } catch { /* 그대로 쓴다 */ }
  };
  globalThis.window = win;
  globalThis.document = doc;
  put('navigator', { clipboard: { writeText: async () => {} }, userAgent: 'fake' });
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
  put('location', win.location);
  globalThis.HTMLElement = FakeElement;
  globalThis.Node = FakeNode;
  globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 0);
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
  globalThis.KeyboardEvent = class { constructor(type, o = {}) { this.type = type; this.key = o.key; } };
  doc.createElement = ((orig) => (tag) => {
    const el = orig(tag);
    if (String(tag).toLowerCase() === 'link') el.relList = { supports: () => true };
    return el;
  })(doc.createElement);

  process.on('uncaughtException', (e) => errors.push(String(e && e.message)));
  return { document: doc, window: win, app, errors, store };
}

/** 요소 나무에서 글자를 모두 긁어모은다 */
export function textOf(el) {
  if (!el) return '';
  if (el._text !== undefined && (!el.children || el.children.length === 0)) return el._text + (el._html ? ' ' + el._html : '');
  return (el.children || []).map(textOf).join(' ') + (el._html ? ' ' + el._html : '');
}

/** 나무에 있는 요소 수 */
export function countNodes(el) {
  let n = 1;
  for (const c of el.children || []) n += countNodes(c);
  return n;
}
