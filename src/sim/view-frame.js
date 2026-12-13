/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 깃허브의 머리줄과 저장소 틀
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h } from '../lib/ui.js';
import { L } from '../data/labels.js';
import { btn, label, avatar, badge } from './kit.js';
import { aheadBehind, syncFork } from './world.js';

/** 맨 위 검은 머리줄 — 로고 대신 「연습용 깃허브」 글자 */
export function ghHeader(ctx, body) {
  const { me } = ctx;
  const open = ctx.sim.ui.menu === 'plus';
  return h('div', { class: 'gh' },
    h('div', { class: 'gh-top' },
      h('button', { type: 'button', class: 'gh-home', 'data-sim': 'home', onclick: () => ctx.go('github.com'), title: '대시보드(첫 화면)' }, '🧪 연습용 깃허브'),
      h('div', { class: 'gh-search' }, 'Type / to search'),
      h('div', { class: 'gmenu-wrap' },
        h('button', { type: 'button', class: 'gh-plus', 'data-sim': 'plus', title: 'Create new…', onclick: () => ctx.toggleMenu('plus') }, '+ ▾'),
        open ? h('div', { class: 'gmenu right' },
          h('button', { type: 'button', class: 'gmenu-item', 'data-sim': 'plus-newrepo', onclick: () => ctx.go('github.com/new') }, label(L.newRepoMenu)),
          h('button', { type: 'button', class: 'gmenu-item', disabled: true }, 'Import repository'),
          h('button', { type: 'button', class: 'gmenu-item', disabled: true }, 'New gist')) : null),
      h('button', { type: 'button', class: 'gh-me', 'data-sim': 'avatar', title: '내 프로필', onclick: () => ctx.go(`github.com/${me}`) }, avatar(me))),
    body);
}

/** 저장소 쪽의 공통 머리 — 이름 · 공개 여부 · Fork · Star · 탭 */
export function repoFrame(ctx, repo, route, body) {
  const w = ctx.w;
  const mine = repo.owner === w.me;
  const base = `github.com/${repo.owner}/${repo.name}`;
  const openPulls = repo.pulls.filter((p) => p.state === 'open').length;
  const tabKind = { code: 'code', blob: 'code', edit: 'code', newfile: 'code', upload: 'code', commits: 'code', settings: 'settings', pages: 'settings', actions: 'actions', run: 'actions', pulls: 'pulls', pull: 'pulls', compare: 'pulls', fork: 'code' }[route.kind];
  const tabBtn = (kind, en, url, key, count) => h('button', {
    type: 'button', class: 'rtab' + (tabKind === kind ? ' on' : ''), 'data-sim': key, onclick: () => ctx.go(url),
  }, label(en), count ? h('span', { class: 'cnt' }, String(count)) : null);
  const up = repo.forkOf ? w.repos[repo.forkOf] : null;
  return h('div', { class: 'repo' },
    h('div', { class: 'repo-head' },
      h('div', { class: 'repo-title' },
        h('span', { class: 'repo-ico' }, '📘'),
        h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go(`github.com/${repo.owner}`) }, repo.owner),
        h('span', { class: 'slash' }, '/'),
        h('button', { type: 'button', class: 'linkish strong', 'data-sim': 'repo-name', onclick: () => ctx.go(base) }, repo.name),
        badge(repo.visibility === 'public' ? 'Public' : 'Private', repo.visibility)),
      up || repo.forkOf ? h('div', { class: 'forked-from' }, 'forked from ',
        h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go(`github.com/${repo.forkOf}`) }, repo.forkOf)) : null,
      h('div', { class: 'repo-actions' },
        btn(L.fork, {
          key: 'fork-btn', icon: '⑂',
          onclick: () => {
            if (mine) { ctx.toast('내 저장소는 내 계정으로 포크할 수 없어요. 포크는 **다른 사람의 저장소**를 복사할 때 씁니다.', 'warn'); return; }
            const already = Object.values(w.repos).find((r) => r.owner === w.me && r.forkOf === `${repo.owner}/${repo.name}`);
            if (already) { ctx.toast(`이미 포크했어요 — **${already.owner}/${already.name}** 로 갑니다.`); ctx.go(`github.com/${already.owner}/${already.name}`); return; }
            ctx.go(`${base}/fork`);
          },
        }),
        h('span', { class: 'cntbox' }, String(repo.forks || 0)),
        btn(L.star, { key: 'star-btn', icon: '☆', onclick: () => ctx.act(() => { repo.stars = (repo.stars || 0) + (repo.starred ? -1 : 1); repo.starred = !repo.starred; }, { type: 'star' }) }),
        h('span', { class: 'cntbox' }, String(repo.stars || 0)))),
    h('nav', { class: 'repo-tabs' },
      tabBtn('code', L.code, base, 'tab-code'),
      h('button', { type: 'button', class: 'rtab dim', onclick: () => ctx.toast('Issues(질문·버그 신고 게시판)는 이 연습에서 다루지 않아요.') }, L.issues),
      tabBtn('pulls', L.pulls, `${base}/pulls`, 'tab-pulls', openPulls),
      tabBtn('actions', L.actions, `${base}/actions`, 'tab-actions'),
      mine ? tabBtn('settings', L.settings, `${base}/settings`, 'tab-settings') : null),
    h('div', { class: 'repo-body' }, body));
}

/** 포크의 「앞섬·뒤처짐」 줄과 Contribute · Sync fork 단추 */
export function forkBar(ctx, repo) {
  const w = ctx.w;
  const ab = aheadBehind(w, repo);
  if (!ab.up) return null;
  const upName = `${ab.up.owner}/${ab.up.name}:main`;
  let text;
  if (!ab.ahead && !ab.behind) text = `This branch is up to date with ${upName}.`;
  else if (ab.ahead && !ab.behind) text = `This branch is ${ab.ahead} commit${ab.ahead > 1 ? 's' : ''} ahead of ${upName}.`;
  else if (!ab.ahead && ab.behind) text = `This branch is ${ab.behind} commit${ab.behind > 1 ? 's' : ''} behind ${upName}.`;
  else text = `This branch is ${ab.ahead} ahead, ${ab.behind} behind ${upName}.`;
  const mine = repo.owner === w.me;
  const menu = ctx.sim.ui.menu;
  const contribute = h('div', { class: 'gmenu-wrap' },
    btn(L.contribute, { key: 'contribute', icon: '⇅', onclick: () => ctx.toggleMenu('contribute') }),
    menu === 'contribute' ? h('div', { class: 'gmenu right pop' },
      ab.ahead
        ? [h('p', null, `This branch is ${ab.ahead} commit${ab.ahead > 1 ? 's' : ''} ahead of ${upName}.`),
          h('p', { class: 'muted' }, 'Open a pull request to contribute your changes upstream.'),
          btn(L.openPR, { key: 'open-pr', kind: 'primary', onclick: () => ctx.go(`github.com/${ab.up.owner}/${ab.up.name}/compare/main...${repo.owner}:${repo.name}:main`) })]
        : [h('p', null, `This branch is not ahead of the upstream ${upName}.`), h('p', { class: 'muted' }, 'No new commits yet. Enjoy your day!')]) : null);
  const sync = h('div', { class: 'gmenu-wrap' },
    btn(L.syncFork, { key: 'sync-fork', icon: '⟳', onclick: () => ctx.toggleMenu('sync') }),
    menu === 'sync' ? h('div', { class: 'gmenu right pop' },
      ab.behind
        ? [h('p', null, 'This branch is out-of-date'),
          h('p', { class: 'muted' }, `Update branch to keep this branch up-to-date by syncing ${ab.behind} commit${ab.behind > 1 ? 's' : ''} from the upstream repository.`),
          btn(L.updateBranch, { key: 'update-branch', kind: 'primary', onclick: () => {
            const res = ctx.act(() => syncFork(w, repo), { type: 'sync', repo: `${repo.owner}/${repo.name}` });
            if (res && res.ok) ctx.toast(`✅ 원본의 새 커밋 ${res.count}개를 받아 왔어요.`, 'ok');
            else if (res && res.error === 'conflict') ctx.toast('같은 파일을 서로 다르게 고쳐서 자동으로 합칠 수 없어요(충돌).', 'warn');
          } })]
        : [h('p', null, `This branch is not behind the upstream ${upName}.`), h('p', { class: 'muted' }, 'No new commits to fetch. Enjoy your day!')]) : null);
  return h('div', { class: 'forkbar' }, h('span', { class: 'forkbar-text', 'data-sim': 'fork-status' }, text), mine ? h('div', { class: 'forkbar-btns' }, contribute, sync) : null);
}

export function notFound() {
  return h('div', { class: 'gh404' },
    h('div', { class: 'big404' }, '404'),
    h('h2', null, 'This is not the web page you are looking for.'),
    h('p', null, '연습 화면: 이 주소에는 쪽이 없어요. 저장소 이름·아이디를 확인해 보세요. (비공개 저장소는 주인만 볼 수 있어요)'));
}
