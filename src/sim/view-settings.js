/*!
 * 깃허브 첫걸음 Lv.1 — 설정 쪽: General(이름 · 공개 범위 · 지우기) · Pages
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h } from '../lib/ui.js';
import { L } from '../data/labels.js';
import { btn, label, ago, statusIcon } from './kit.js';
import { renameRepo, setVisibility, deleteRepo, normalizeRepoName, setPages, pagesUrl, runningRun, latestRun } from './world.js';

const base = (repo) => `github.com/${repo.owner}/${repo.name}`;

function sideNav(ctx, repo, on) {
  const item = (key, en, url, simKey, disabled) => h('button', {
    type: 'button', class: 'snav' + (on === key ? ' on' : ''), 'data-sim': simKey, disabled: !!disabled,
    onclick: () => (url ? ctx.go(url) : ctx.toast('이 메뉴는 연습에서 다루지 않아요.')),
  }, label(en));
  return h('nav', { class: 'settings-nav' },
    item('general', L.general, `${base(repo)}/settings`, 'snav-general'),
    h('div', { class: 'snav-group' }, 'Access'),
    item('collab', 'Collaborators', null, null),
    h('div', { class: 'snav-group' }, 'Code and automation'),
    item('branches', 'Branches', null, null),
    item('actions', 'Actions', null, null),
    item('pages', L.pages, `${base(repo)}/settings/pages`, 'snav-pages'));
}

// ───────────── General ─────────────
export function renderSettings(ctx, repo) {
  const w = ctx.w;
  if (repo.owner !== w.me) return h('div', { class: 'gpad' }, '설정은 저장소 주인만 볼 수 있어요.');
  const d = ctx.draft('rename', () => ({ name: repo.name }));
  const msg = h('div', { class: 'field-msg' });
  const showMsg = () => {
    const n = normalizeRepoName(d.name);
    msg.textContent = '';
    if (!d.name.trim() || d.name === repo.name) return;
    if (n.error) msg.appendChild(h('span', { class: 'bad' }, '✕ 영문·숫자·. - _ 로 지어 주세요.'));
    else if (n.changed) msg.appendChild(h('span', { class: 'warnline' }, `Your repository will be renamed to ${n.name}.`));
    else msg.appendChild(h('span', { class: 'good' }, `✓ ${n.name} is available.`));
  };
  const input = h('input', { class: 'ginput', value: d.name, 'data-sim': 'rename-input', spellcheck: 'false', oninput: (e) => { d.name = e.target.value; showMsg(); } });
  showMsg();
  const menu = ctx.sim.ui.menu;
  const toVis = repo.visibility === 'public' ? 'private' : 'public';

  return h('div', { class: 'settings' },
    sideNav(ctx, repo, 'general'),
    h('div', { class: 'settings-main' },
      h('h2', null, L.general),
      h('label', { class: 'nr-field' }, h('b', null, 'Repository name')),
      h('div', { class: 'row' }, input, btn(L.rename, {
        key: 'rename-btn',
        onclick: () => {
          const res = ctx.act(() => renameRepo(ctx.w, repo, d.name), { type: 'rename', from: repo.name });
          if (!res.ok) { ctx.toast(res.error === 'same' ? '지금 이름과 같아요.' : res.error === 'exists' ? '같은 이름의 저장소가 이미 있어요.' : '이름을 영문·숫자로 지어 주세요.', 'warn'); return; }
          ctx.clearDraft('rename');
          ctx.toast(`이름을 **${res.name}** 으로 바꿨어요. 주소도 바뀌었어요!`, 'ok');
          ctx.go(`${base(repo)}/settings`, { replace: true });
        },
      })),
      msg,
      repo.pages.on ? h('p', { class: 'hintbox small' }, '⚠ Pages 가 켜져 있어요. 이름을 바꾸면 사이트 주소도 바뀌고, 예전 주소는 404 가 돼요.') : null,
      h('h2', { class: 'danger-title' }, L.dangerZone),
      h('div', { class: 'danger' },
        h('div', { class: 'danger-row' },
          h('div', null, h('b', null, L.changeVisibilityTitle), h('p', { class: 'muted small' }, `This repository is currently ${repo.visibility}.`, h('small', { class: 'ko-cap block' }, `지금은 ${repo.visibility === 'public' ? '공개(Public)' : '비공개(Private)'} 저장소예요.`))),
          h('div', { class: 'gmenu-wrap' },
            btn(L.changeVisibility, { key: 'change-visibility', kind: 'danger-outline', onclick: () => ctx.toggleMenu('vis') }),
            menu === 'vis' ? h('div', { class: 'gmenu right' },
              h('button', { type: 'button', class: 'gmenu-item', 'data-sim': `vis-to-${toVis}`, onclick: () => visibilityFlow(ctx, repo, toVis) }, `Change to ${toVis}`)) : null)),
        h('div', { class: 'danger-row' },
          h('div', null, h('b', null, 'Delete this repository'), h('p', { class: 'muted small' }, 'Once you delete a repository, there is no going back. Please be certain.', h('small', { class: 'ko-cap block' }, '지우면 되돌릴 수 없어요. 정말 필요할 때만!'))),
          btn('Delete this repository', { key: 'delete-repo', kind: 'danger-outline', onclick: () => deleteFlow(ctx, repo) })))));
}

/** 공개 범위 바꾸기 — 영향을 읽고 → 확인하고 → 바꾼다 (진짜 깃허브와 같은 차례) */
function visibilityFlow(ctx, repo, to) {
  ctx.sim.ui.menu = null;
  ctx.emit({ type: 'visDialog', to });
  const st = { step: 1, typed: '' };
  const full = `${repo.owner}/${repo.name}`;
  const effects = to === 'private'
    ? ['Stars and watchers for this repository will be erased. — 받은 별이 모두 사라져요.',
      'On GitHub Free, your published GitHub Pages site will be unpublished. — 무료 계정에서는 Pages 사이트가 내려가요.',
      'Only people you choose can see this repository. — 내가 정한 사람만 볼 수 있어요.']
    : ['The code will be visible to everyone who can visit GitHub. — 인터넷의 누구나 코드를 볼 수 있어요.',
      'Anyone can fork your repository. — 누구나 포크(복사)할 수 있어요.',
      'Stars and watchers for this repository will be erased. — 받은 별이 사라져요.',
      'Actions history and logs will be visible to everyone. — Actions 기록도 공개돼요.'];
  ctx.openModal((close) => {
    const head = h('h3', null, `Change repository visibility`);
    if (st.step === 1) {
      return h('div', null, head,
        h('p', null, h('b', null, `Make ${full} ${to}?`)),
        h('ul', { class: 'effects' }, ...effects.map((t) => h('li', null, t))),
        h('div', { class: 'gmodal-btns' },
          h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'),
          btn(L.understandEffects, { key: 'understand-effects', kind: 'danger', onclick: () => { st.step = 2; ctx.rerender(); } })));
    }
    const go = h('button', {
      type: 'button', class: 'gbtn danger', 'data-sim': 'make-vis', disabled: st.typed !== full,
      onclick: () => {
        close();
        const res = ctx.act(() => setVisibility(ctx.w, repo, to), { type: 'visibility', to });
        if (res.pagesOff) ctx.toast('비공개로 바꿔서 Pages 사이트가 내려갔어요.', 'warn');
        else ctx.toast(`이제 ${to === 'public' ? '공개' : '비공개'} 저장소예요.`, 'ok');
      },
    }, to === 'private' ? L.makePrivate : L.makePublic);
    const input = h('input', {
      class: 'ginput', 'data-sim': 'confirm-name', placeholder: full, value: st.typed,
      oninput: (e) => { st.typed = e.target.value.trim(); go.disabled = st.typed !== full; },
    });
    return h('div', null, head,
      h('p', null, 'To confirm, type ', h('code', null, full), ' in the box below'),
      h('p', { class: 'ko-cap block' }, '실수를 막으려고 저장소 이름을 직접 적게 해요. 아이디/저장소이름 을 그대로 적으세요.'),
      input,
      h('div', { class: 'gmodal-btns' }, h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'), go));
  });
}

function deleteFlow(ctx, repo) {
  const full = `${repo.owner}/${repo.name}`;
  const st = { typed: '' };
  ctx.openModal((close) => {
    const go = h('button', {
      type: 'button', class: 'gbtn danger', 'data-sim': 'delete-repo-confirm', disabled: true,
      onclick: () => { close(); ctx.act(() => deleteRepo(ctx.w, repo), { type: 'deleteRepo', name: repo.name }); ctx.toast(`${full} 저장소를 지웠어요.`); ctx.go('github.com'); },
    }, 'Delete this repository');
    return h('div', null,
      h('h3', null, `Delete ${full}`),
      h('p', { class: 'bad' }, '⚠ This will permanently delete the repository, wiki, issues, comments, packages, secrets, workflow runs, and remove all collaborator associations.'),
      h('p', { class: 'ko-cap block' }, '파일·기록·Actions 실행·Pages 사이트까지 모두 사라지고 되돌릴 수 없어요.'),
      h('p', null, 'To confirm, type ', h('code', null, full), ' in the box below'),
      h('input', { class: 'ginput', placeholder: full, oninput: (e) => { st.typed = e.target.value.trim(); go.disabled = st.typed !== full; } }),
      h('div', { class: 'gmodal-btns' }, h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'), go));
  });
}

// ───────────── Pages ─────────────
export function renderPagesSettings(ctx, repo) {
  const w = ctx.w;
  if (repo.owner !== w.me) return h('div', { class: 'gpad' }, '설정은 저장소 주인만 볼 수 있어요.');
  const p = repo.pages;
  const d = ctx.draft('pages', () => ({ source: 'branch', branch: p.on ? p.branch : 'none', folder: p.folder || '/' }));
  const isPrivate = repo.visibility === 'private';
  const run = runningRun(repo);
  const last = latestRun(repo);
  const url = pagesUrl(repo);

  let status = null;
  if (isPrivate) {
    status = h('div', { class: 'pages-box warnbox', 'data-sim': 'pages-private' },
      h('b', null, L.pagesPrivateFree),
      h('p', { class: 'ko-cap block' }, '무료 계정은 공개(Public) 저장소에서만 Pages 를 켤 수 있어요. Settings → General → Danger Zone 에서 공개로 바꾸세요.'));
  } else if (p.on && p.live) {
    status = h('div', { class: 'pages-box live', 'data-sim': 'pages-live' },
      h('div', null, '✅ ', label(L.siteLive, '내 사이트가 열려 있어요:'), ' ', h('code', null, url)),
      h('div', { class: 'muted small' }, `Last deployed by ${w.me} ${ago(w.t, p.liveAt)}`, run ? ' · 새 버전을 만드는 중 🟡' : ''),
      btn(L.visitSite, { key: 'visit-site', kind: 'small', icon: '↗', onclick: () => { ctx.emit({ type: 'visitSite', url }); ctx.go(url, { newTab: true }); } }));
  } else if (p.on) {
    const failed = last && last.status === 'completed' && last.conclusion === 'failure';
    status = h('div', { class: 'pages-box ' + (failed ? 'failbox' : 'building'), 'data-sim': 'pages-building' },
      failed
        ? [h('b', null, '❌ 사이트를 만드는 중에 실패했어요.'), h('p', { class: 'small' }, 'Actions 탭에서 빨간 ✕ 실행을 눌러 무엇이 문제인지 확인하세요.')]
        : [h('b', null, '🟡 Your GitHub Pages site is currently being built from the main branch.'), h('p', { class: 'ko-cap block' }, '사이트를 만드는 중이에요. 보통 1분 안팎, 길면 10분쯤 걸려요. Actions 탭에서 진행 상황을 볼 수 있어요.')],
      last ? h('button', { type: 'button', class: 'linkish small', onclick: () => ctx.go(`${base(repo)}/actions/runs/${last.id}`) }, statusIcon(last.status, last.conclusion), ' Actions 실행 보기') : null);
  }

  const srcSel = h('select', { class: 'gselect', 'data-sim': 'pages-source', disabled: isPrivate, onchange: (e) => { d.source = e.target.value; ctx.rerender(); } },
    h('option', { value: 'branch' }, L.deployFromBranch), h('option', { value: 'actions' }, L.ghActions));
  srcSel.value = d.source;
  const brSel = h('select', { class: 'gselect', 'data-sim': 'pages-branch', disabled: isPrivate || d.source !== 'branch', onchange: (e) => { d.branch = e.target.value; ctx.rerender(); } },
    h('option', { value: 'none' }, `⑂ ${L.none}`), h('option', { value: 'main' }, '⑂ main'));
  brSel.value = d.branch;
  const fdSel = h('select', { class: 'gselect', 'data-sim': 'pages-folder', disabled: isPrivate || d.source !== 'branch' || d.branch === 'none', onchange: (e) => { d.folder = e.target.value; } },
    h('option', { value: '/' }, `📁 ${L.root}`), h('option', { value: '/docs' }, `📁 ${L.docs}`));
  fdSel.value = d.folder;
  const changed = d.branch === 'none' ? p.on : (!p.on || p.branch !== d.branch || p.folder !== d.folder);
  const saveBtn = btn(L.save, {
    key: 'pages-save', disabled: isPrivate || d.source !== 'branch' || !changed,
    onclick: () => {
      if (d.folder === '/docs' && d.branch !== 'none' && !Object.keys(repo.files).some((f) => f.startsWith('docs/'))) {
        ctx.toast('docs 폴더가 없어요. 이번 연습에서는 / (root) 를 고르세요.', 'warn');
        return;
      }
      const res = ctx.act(() => setPages(ctx.w, repo, { branch: d.branch === 'none' ? null : d.branch, folder: d.folder }), { type: 'pages', on: d.branch !== 'none' });
      if (!res.ok) { ctx.toast('비공개 저장소에서는 Pages 를 켤 수 없어요.', 'warn'); return; }
      ctx.clearDraft('pages');
      if (res.off) ctx.toast('Pages 를 껐어요. 사이트가 내려갔어요.');
      else if (res.empty) ctx.toast('저장소가 비어 있어요. 파일을 올리면 사이트가 만들어져요.', 'warn');
      else ctx.toast('저장했어요! 이제 깃허브가 사이트를 만들기 시작해요 🟡', 'ok');
    },
  });

  return h('div', { class: 'settings' },
    sideNav(ctx, repo, 'pages'),
    h('div', { class: 'settings-main' },
      h('h2', null, 'GitHub Pages'),
      h('p', { class: 'muted' }, 'GitHub Pages is designed to host your personal, organization, or project pages from a GitHub repository.',
        h('small', { class: 'ko-cap block' }, '깃허브 Pages 는 저장소의 파일로 웹사이트를 열어 주는 기능이에요.')),
      status,
      h('h3', null, L.buildAndDeployment),
      h('div', { class: 'nr-field' }, h('b', null, L.source), srcSel),
      d.source === 'actions' ? h('p', { class: 'hintbox small' }, '「GitHub Actions」 방식은 빌드가 필요한 앱(Vite 등)을 올릴 때 써요 — Lv.2 에서 배워요. 이번에는 「Deploy from a branch」 를 고르세요.') : null,
      d.source === 'branch' ? [
        h('div', { class: 'nr-field' }, h('b', null, L.branch), h('p', { class: 'muted small' }, p.on ? `Your GitHub Pages site is currently being built from the ${p.branch} branch.` : 'GitHub Pages is currently disabled. Select a source below to enable GitHub Pages for this repository.', h('small', { class: 'ko-cap block' }, '어느 브랜치의 어느 폴더로 사이트를 만들지 고르고 Save 를 눌러요.')),
          h('div', { class: 'row' }, brSel, fdSel, saveBtn)),
      ] : null));
}
