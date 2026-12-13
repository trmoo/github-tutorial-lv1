/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 브라우저 (주소창 · 탭 · 쪽 그리기)
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 화면 안에 작은 브라우저를 하나 그린다. 주소창에 github.com/… 이나 아이디.github.io/… 를
 * 치면 연습용 깃허브 쪽이나 Pages 사이트가 열린다. 진짜 인터넷에는 아무것도 보내지 않는다.
 */
import { h, fill, screenInterval, toast as appToast } from '../lib/ui.js';
import { settings } from '../lib/store.js';
import { getWorld, commitWorld } from './state.js';
import { tick } from './world.js';
import { renderHome, renderNewRepo, renderProfile } from './view-home.js';
import { renderCode, renderBlob, renderEdit, renderUpload, renderCommits } from './view-repo.js';
import { renderSettings, renderPagesSettings } from './view-settings.js';
import { renderActions, renderRun } from './view-actions.js';
import { renderFork, renderCompare, renderPulls, renderPull } from './view-pulls.js';
import { renderSite } from './view-site.js';
import { getRepo } from './world.js';
import { ghHeader, repoFrame, notFound } from './view-frame.js';

/** 주소 풀기 */
export function parseUrl(raw) {
  let u = String(raw || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
  if (!u) u = 'github.com';
  const slash = u.indexOf('/');
  const host = (slash < 0 ? u : u.slice(0, slash)).toLowerCase();
  const path = slash < 0 ? '/' : u.slice(slash);
  if (host.endsWith('.github.io')) return { kind: 'site', host, path };
  if (host !== 'github.com') return { kind: 'outside', host, path };
  const segs = path.split(/[?#]/)[0].split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  if (!segs.length) return { kind: 'home' };
  if (segs.length === 1 && segs[0] === 'new') return { kind: 'newrepo' };
  if (segs.length === 1) return { kind: 'profile', owner: segs[0] };
  const [owner, repo, page, ...rest] = segs;
  const r = { owner, repo };
  if (!page) return { kind: 'code', ...r, dir: '' };
  if (page === 'tree') return { kind: 'code', ...r, dir: rest.slice(1).join('/') };
  if (page === 'blob') return { kind: 'blob', ...r, path: rest.slice(1).join('/') };
  if (page === 'edit') return { kind: 'edit', ...r, path: rest.slice(1).join('/') };
  if (page === 'new') return { kind: 'newfile', ...r, dir: rest.slice(1).join('/') };
  if (page === 'upload') return { kind: 'upload', ...r, dir: rest.slice(1).join('/') };
  if (page === 'commits') return { kind: 'commits', ...r };
  if (page === 'settings') return rest[0] === 'pages' ? { kind: 'pages', ...r } : { kind: 'settings', ...r };
  if (page === 'actions') {
    if (rest[0] === 'runs' && rest[1]) return { kind: 'run', ...r, run: rest[1], job: rest[2] === 'job' ? rest[3] : null };
    return { kind: 'actions', ...r };
  }
  if (page === 'fork') return { kind: 'fork', ...r };
  if (page === 'compare') return { kind: 'compare', ...r, spec: rest.join('/') };
  if (page === 'pulls') return { kind: 'pulls', ...r, closed: /closed/.test(path) };
  if (page === 'pull') return { kind: 'pull', ...r, num: +rest[0], tab: rest[1] || '' };
  return { kind: 'unknown', ...r, page };
}

/** 쪽마다 탭에 붙일 이름 */
function titleOf(route) {
  switch (route.kind) {
    case 'home': return 'GitHub';
    case 'newrepo': return 'New repository';
    case 'profile': return route.owner;
    case 'site': return route.host;
    case 'outside': return route.host;
    default: return `${route.owner}/${route.repo}`;
  }
}

/** 시간이 흐르면 다시 그려야 하는 쪽 */
// ⚠ Pages 사이트(site)는 넣지 않는다 — 진짜 브라우저도 저절로 새로 고치지 않는다(⟳ 를 눌러야 바뀐다)
const LIVE = new Set(['code', 'pages', 'actions', 'run', 'pull', 'pulls', 'home', 'compare']);

let simCount = 0;

/**
 * 연습용 브라우저 하나 만들기
 * opts.startUrl, opts.highlight() → 반짝일 data-sim 열쇠들, opts.onEvent(ev), opts.locked(route) → 막을 쪽이면 알림 글
 */
export function createSim(opts = {}) {
  const id = ++simCount;
  const sim = {
    id,
    tabs: [{ url: opts.startUrl || 'github.com', back: [], fwd: [] }],
    active: 0,
    ui: { menu: null },
    drafts: {},
    modal: null,
    opts,
  };
  const el = h('div', { class: 'sim', 'data-sim-id': String(id) });
  const frame = h('div', { class: 'sim-frame' });
  const page = h('div', { class: 'sim-page' });
  const addr = h('input', { class: 'sim-addr', 'data-sim': 'address', spellcheck: 'false', autocomplete: 'off', 'aria-label': '연습용 주소창' });
  let lastUrl = null;

  const tab = () => sim.tabs[sim.active];

  function emit(ev) { if (opts.onEvent) opts.onEvent(ev, sim); }

  function go(url, { newTab = false, replace = false } = {}) {
    sim.ui.menu = null;
    sim.modal = null;
    let u = String(url).trim().replace(/^https?:\/\//i, '');
    if (!u) return;
    if (newTab) {
      const found = sim.tabs.findIndex((t) => parseUrl(t.url).kind === 'site' && parseUrl(u).kind === 'site');
      if (found >= 0) { sim.active = found; const t = tab(); if (t.url !== u) { t.back.push(t.url); t.url = u; t.fwd = []; } }
      else { sim.tabs.push({ url: u, back: [], fwd: [] }); sim.active = sim.tabs.length - 1; }
      if (sim.tabs.length > 3) { sim.tabs.splice(1, 1); sim.active = Math.min(sim.active, sim.tabs.length - 1); }
    } else {
      const t = tab();
      if (t.url !== u) {
        if (!replace) t.back.push(t.url);
        t.url = u;
        t.fwd = [];
      }
    }
    render();
  }

  function act(fn, ev) {
    sim.ui.menu = null;
    const res = fn();
    commitWorld(ev || { type: 'act' });
    if (ev) emit(ev);
    render();
    return res;
  }

  function draft(key, init = {}) {
    const k = tab().url + '|' + key;
    if (!sim.drafts[k]) sim.drafts[k] = typeof init === 'function' ? init() : { ...init };
    return sim.drafts[k];
  }
  function clearDraft(key) { delete sim.drafts[tab().url + '|' + key]; }

  function openModal(builder) { sim.modal = builder; render(); }
  function closeModal() { sim.modal = null; render(); }

  function toggleMenu(key) { sim.ui.menu = sim.ui.menu === key ? null : key; render(); }

  const ctx = {
    sim, go, act, emit, draft, clearDraft, openModal, closeModal, toggleMenu,
    toast: (m, k) => appToast(m, k),
    get w() { return getWorld(); },
    get me() { return getWorld().me; },
    get url() { return tab().url; },
    rerender: () => render(),
  };

  function pageFor(route) {
    const w = getWorld();
    switch (route.kind) {
      case 'home': return ghHeader(ctx, renderHome(ctx));
      case 'newrepo': return ghHeader(ctx, renderNewRepo(ctx));
      case 'profile': return ghHeader(ctx, renderProfile(ctx, route));
      case 'site': return renderSite(ctx, route);
      case 'outside': return outsidePage(route);
      default: {
        const repo = getRepo(w, route.owner, route.repo);
        if (!repo || (repo.visibility === 'private' && repo.owner !== w.me)) {
          // 이름을 바꾼 저장소는 새 주소로 넘겨준다(진짜 깃허브와 같다 — 단, Pages 주소는 넘겨주지 않는다)
          const moved = Object.values(w.repos).find((r) => r.owner.toLowerCase() === String(route.owner).toLowerCase() && (r.oldNames || []).some((n) => n.toLowerCase() === String(route.repo).toLowerCase()));
          if (moved) {
            const rest = tab().url.split('/').slice(3).join('/');
            setTimeout(() => go(`github.com/${moved.owner}/${moved.name}${rest ? '/' + rest : ''}`, { replace: true }), 0);
            return ghHeader(ctx, h('div', { class: 'gpad' }, '이름이 바뀐 저장소로 넘어가는 중…'));
          }
          return ghHeader(ctx, notFound());
        }
        const body = repoPage(route, repo);
        return ghHeader(ctx, repoFrame(ctx, repo, route, body));
      }
    }
  }

  function repoPage(route, repo) {
    switch (route.kind) {
      case 'code': return renderCode(ctx, repo, route);
      case 'blob': return renderBlob(ctx, repo, route);
      case 'edit': return renderEdit(ctx, repo, route, false);
      case 'newfile': return renderEdit(ctx, repo, route, true);
      case 'upload': return renderUpload(ctx, repo, route);
      case 'commits': return renderCommits(ctx, repo, route);
      case 'settings': return renderSettings(ctx, repo, route);
      case 'pages': return renderPagesSettings(ctx, repo, route);
      case 'actions': return renderActions(ctx, repo, route);
      case 'run': return renderRun(ctx, repo, route);
      case 'fork': return renderFork(ctx, repo, route);
      case 'compare': return renderCompare(ctx, repo, route);
      case 'pulls': return renderPulls(ctx, repo, route);
      case 'pull': return renderPull(ctx, repo, route);
      default: return notFound();
    }
  }

  function outsidePage(route) {
    return h('div', { class: 'site-blank' },
      h('div', { class: 'site-msg' },
        h('h2', null, '🧪 연습 화면 밖의 주소예요'),
        h('p', null, `「${route.host}」 은(는) 이 연습용 브라우저에서 열 수 없어요.`),
        h('p', null, '여기서는 github.com/… 과 아이디.github.io/… 주소만 열립니다.'),
        h('button', { class: 'gbtn', type: 'button', onclick: () => go('github.com') }, 'github.com 으로 가기')));
  }

  function chrome() {
    const t = tab();
    const tabsEl = h('div', { class: 'sim-tabs' },
      ...sim.tabs.map((tb, i) => h('div', { class: 'sim-tab' + (i === sim.active ? ' on' : '') },
        h('button', { type: 'button', class: 'sim-tab-btn', onclick: () => { sim.active = i; render(); } },
          h('span', { class: 'sim-tab-ico' }, parseUrl(tb.url).kind === 'site' ? '🌐' : '◆'), titleOf(parseUrl(tb.url))),
        sim.tabs.length > 1 ? h('button', {
          type: 'button', class: 'sim-tab-x', title: '탭 닫기',
          onclick: () => { sim.tabs.splice(i, 1); sim.active = Math.max(0, Math.min(sim.active, sim.tabs.length - 1)); render(); },
        }, '×') : null)),
      h('span', { class: 'sim-ribbon' }, '🧪 연습용 화면 — 진짜 깃허브가 아닙니다'));
    addr.value = 'https://' + t.url;
    const bar = h('div', { class: 'sim-bar' },
      h('button', { type: 'button', class: 'sim-nav', title: '뒤로', disabled: !t.back.length, onclick: () => { t.fwd.push(t.url); t.url = t.back.pop(); render(); } }, '←'),
      h('button', { type: 'button', class: 'sim-nav', title: '앞으로', disabled: !t.fwd.length, onclick: () => { t.back.push(t.url); t.url = t.fwd.pop(); render(); } }, '→'),
      h('button', { type: 'button', class: 'sim-nav', title: '새로 고침', 'data-sim': 'reload', onclick: () => { emit({ type: 'reload', url: t.url }); render(); } }, '⟳'),
      addr,
      h('button', {
        type: 'button', class: 'sim-ff', 'data-sim': 'fastforward', title: '연습 화면의 시계를 1분 앞당깁니다',
        onclick: () => { tick(getWorld(), 60); commitWorld({ type: 'tick' }); emit({ type: 'ff' }); render(); },
      }, '⏩ 1분 지나가게'));
    return [tabsEl, bar];
  }

  function render() {
    const t = tab();
    const route = parseUrl(t.url);
    const scrollKeep = lastUrl === t.url ? page.scrollTop : 0;
    let body;
    try {
      body = pageFor(route);
    } catch (e) {
      console.error(e);
      body = h('div', { class: 'gpad' }, '이 쪽을 그리다 문제가 생겼어요. 주소를 확인하거나 github.com 으로 돌아가 주세요.');
    }
    fill(page, body);
    if (sim.modal) page.appendChild(h('div', { class: 'gmodal-back' }, h('div', { class: 'gmodal' }, sim.modal(closeModal))));
    fill(frame, chrome(), page);
    page.scrollTop = scrollKeep;
    applyHighlight();
    if (lastUrl !== t.url) {
      lastUrl = t.url;
      emit({ type: 'nav', url: t.url, route });
    }
  }

  function applyHighlight() {
    if (el.querySelectorAll) for (const node of el.querySelectorAll('.sim-hl')) node.classList.remove('sim-hl');
    if (!settings.guided || !opts.highlight) return;
    const keys = opts.highlight() || [];
    for (const k of keys) {
      const found = el.querySelectorAll ? el.querySelectorAll(`[data-sim="${k}"]`) : [];
      for (const node of found) node.classList.add('sim-hl');
    }
  }

  addr.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const typed = addr.value.trim().replace(/^https?:\/\//i, '');
      emit({ type: 'typed-url', url: typed }); // 쪽을 그리기 전에 알린다(미션이 「직접 쳤다」를 먼저 알아야 한다)
      go(typed);
    }
  });
  addr.addEventListener('focus', () => addr.select());

  // 바깥을 누르면 펼친 메뉴를 닫는다
  el.addEventListener('click', (e) => {
    if (!sim.ui.menu) return;
    const inMenu = e.target && e.target.closest && e.target.closest('.gmenu-wrap');
    if (!inMenu) { sim.ui.menu = null; render(); }
  });

  // 시계: 진행 중인 실행이나 예약된 일이 있을 때만 흐르게 한다
  screenInterval(() => {
    const w = getWorld();
    const busy = w.timers.length || Object.values(w.repos).some((r) => r.runs.some((x) => x.status !== 'completed'));
    if (!busy) return;
    tick(w, Math.max(1, settings.speed || 3));
    commitWorld({ type: 'tick' });
    const route = parseUrl(tab().url);
    const typing = document.activeElement && el.contains && el.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (LIVE.has(route.kind) && !typing && !sim.modal && !sim.ui.menu) render();
  }, 1000);

  el.appendChild(frame);
  sim.el = el;
  sim.render = render;
  sim.go = go;
  sim.ctx = ctx;
  sim.route = () => parseUrl(tab().url);
  sim.refreshHighlight = applyHighlight;
  render();
  return sim;
}
