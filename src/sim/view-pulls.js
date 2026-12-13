/*!
 * 깃허브 첫걸음 Lv.1 — 포크 만들기 · 비교(PR 만들기) · PR 목록 · PR 자세히
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h } from '../lib/ui.js';
import { L } from '../data/labels.js';
import { btn, label, avatar, ago, badge, diffView } from './kit.js';
import { fork, openPull, pullDetail, mergePull, closePull, getRepo, normalizeRepoName, shortId } from './world.js';

const base = (repo) => `github.com/${repo.owner}/${repo.name}`;

// ───────────── 포크 만들기 ─────────────
export function renderFork(ctx, repo) {
  const w = ctx.w;
  if (repo.owner === w.me) return h('div', { class: 'gpad' }, '내 저장소는 포크할 수 없어요. 포크는 다른 사람의 저장소를 내 계정으로 복사하는 일이에요.');
  const already = Object.values(w.repos).find((r) => r.owner === w.me && r.forkOf === `${repo.owner}/${repo.name}`);
  if (already) {
    return h('div', { class: 'gpad' }, h('p', null, `이미 포크했어요: ${already.owner}/${already.name}`),
      btn('내 포크로 가기', { kind: 'primary', onclick: () => ctx.go(`github.com/${already.owner}/${already.name}`) }));
  }
  const d = ctx.draft('fork', () => ({ name: repo.name, desc: repo.desc, mainOnly: true }));
  const msg = h('div', { class: 'field-msg' });
  const check = () => {
    msg.textContent = '';
    const n = normalizeRepoName(d.name);
    if (n.error) msg.appendChild(h('span', { class: 'bad' }, '✕ 영문·숫자로 지어 주세요.'));
    else if (getRepo(w, w.me, n.name)) msg.appendChild(h('span', { class: 'bad' }, `✕ ${n.name} already exists on this account.`));
    else msg.appendChild(h('span', { class: 'good' }, `✓ ${n.name} is available.`));
  };
  const nameIn = h('input', { class: 'ginput', value: d.name, 'data-sim': 'fork-name', oninput: (e) => { d.name = e.target.value; check(); } });
  check();
  return h('div', { class: 'newrepo' },
    h('h2', null, L.createForkTitle),
    h('p', { class: 'muted' }, 'A fork is a copy of a repository. Forking a repository allows you to freely experiment with changes without affecting the original project.',
      h('small', { class: 'ko-cap block' }, '포크는 다른 사람의 저장소를 내 계정으로 복사하는 것이에요. 내 포크에서 마음껏 고쳐도 원본은 그대로예요.')),
    h('div', { class: 'nr-row' },
      h('label', { class: 'nr-owner' }, h('span', null, `${L.owner} *`), h('span', { class: 'ownerbox' }, avatar(w.me), w.me, ' ▾')),
      h('span', { class: 'slash big' }, '/'),
      h('label', { class: 'nr-name' }, h('span', null, `${L.repoName} *`), nameIn)),
    msg,
    h('p', { class: 'muted small' }, 'By default, forks are named the same as their upstream repository.'),
    h('label', { class: 'nr-field' }, h('span', null, L.description, h('small', { class: 'muted' }, ' (optional)')),
      h('input', { class: 'ginput', value: d.desc, oninput: (e) => { d.desc = e.target.value; } })),
    h('label', { class: 'checkline' }, h('input', { type: 'checkbox', checked: d.mainOnly, onchange: (e) => { d.mainOnly = e.target.checked; } }), ' ', h('b', null, L.copyMainOnly),
      h('small', { class: 'muted block' }, 'Contribute back to practice-teacher/class-guestbook by adding your own branch.'.replace('practice-teacher/class-guestbook', `${repo.owner}/${repo.name}`))),
    h('p', { class: 'muted small' }, `ⓘ You are creating a fork in your personal account.`),
    h('div', { class: 'nr-foot' }, btn(L.createFork, {
      key: 'create-fork', kind: 'primary',
      onclick: () => {
        const res = ctx.act(() => fork(ctx.w, repo, { name: d.name, desc: d.desc }), { type: 'fork' });
        if (!res.ok) { ctx.toast(res.error === 'exists' ? '같은 이름의 저장소가 이미 있어요.' : '포크할 수 없어요.', 'warn'); return; }
        ctx.clearDraft('fork');
        ctx.go(`github.com/${res.repo.owner}/${res.repo.name}`);
      },
    })));
}

// ───────────── 비교 → PR 만들기 ─────────────
export function renderCompare(ctx, up, route) {
  const w = ctx.w;
  // spec 꼴: main...my-id:class-guestbook:main
  const m = String(route.spec || '').match(/^main\.\.\.([^:]+):([^:]+):main$/);
  const src = m ? getRepo(w, m[1], m[2]) : null;
  if (!src || src.forkOf !== `${up.owner}/${up.name}`) {
    return h('div', { class: 'gpad' }, h('h3', null, 'Comparing changes'),
      h('p', null, 'Choose two branches to see what’s changed or to start a new pull request.'),
      h('p', { class: 'ko-cap block' }, '내 포크에서 Contribute → Open pull request 를 누르면 이 화면이 알맞게 채워져 열려요.'));
  }
  const d = pullDetail(w, up, { state: 'open', from: `${src.owner}/${src.name}` });
  const existing = up.pulls.find((p) => p.state === 'open' && p.from === `${src.owner}/${src.name}`);
  const dr = ctx.draft('compare', () => ({ open: false, title: (src.commits.at(-1) || {}).msg || '', body: '', allow: true }));
  const can = !d.conflicts.length;

  const form = dr.open ? h('div', { class: 'pr-form gcard' },
    avatar(w.me),
    h('div', { class: 'pr-form-main' },
      h('label', { class: 'nr-field' }, h('b', null, 'Add a title'), h('input', { class: 'ginput', value: dr.title, 'data-sim': 'pr-title', oninput: (e) => { dr.title = e.target.value; } })),
      h('label', { class: 'nr-field' }, h('b', null, 'Add a description'), h('textarea', { class: 'ginput', rows: 4, 'data-sim': 'pr-body', placeholder: 'Add your description here...', value: dr.body, oninput: (e) => { dr.body = e.target.value; } })),
      h('p', { class: 'ko-cap block' }, '제목에는 무엇을 했는지, 설명에는 왜 했는지·확인해 줄 것을 적어요. 받는 사람이 읽는 편지예요.'),
      h('label', { class: 'checkline small' }, h('input', { type: 'checkbox', checked: dr.allow, onchange: (e) => { dr.allow = e.target.checked; } }), ' ', L.allowEdits),
      h('div', { class: 'row-btns' }, btn(L.createPR, {
        key: 'pr-create', kind: 'primary',
        onclick: () => {
          const res = ctx.act(() => openPull(ctx.w, src, { title: dr.title, body: dr.body }), { type: 'openPR', to: `${up.owner}/${up.name}`, title: dr.title, body: dr.body });
          if (!res.ok) { ctx.toast(res.error === 'already' ? '이미 열린 PR 이 있어요.' : '보낼 변경이 없어요.', 'warn'); return; }
          ctx.clearDraft('compare');
          ctx.go(`${base(up)}/pull/${res.pr.num}`);
        },
      })))) : null;

  return h('div', { class: 'compare' },
    h('h2', null, 'Comparing changes'),
    h('p', { class: 'muted' }, 'Choose two branches to see what’s changed or to start a new pull request.', h('small', { class: 'ko-cap block' }, '왼쪽(base)은 받는 쪽, 오른쪽(head)은 보내는 쪽이에요. ← 방향으로 들어가요.')),
    h('div', { class: 'cmp-bar' },
      h('span', { class: 'cmp-pill' }, 'base repository: ', h('b', null, `${up.owner}/${up.name}`)),
      h('span', { class: 'cmp-pill' }, 'base: ', h('b', null, 'main')),
      h('span', { class: 'cmp-arrow' }, '←'),
      h('span', { class: 'cmp-pill' }, 'head repository: ', h('b', null, `${src.owner}/${src.name}`)),
      h('span', { class: 'cmp-pill' }, 'compare: ', h('b', null, 'main'))),
    can ? h('p', { class: 'good' }, `✓ ${L.ableToMerge} `, h('span', { class: 'muted' }, 'These branches can be automatically merged.'))
      : h('p', { class: 'bad' }, '✕ Can’t automatically merge. ', h('span', { class: 'muted' }, '같은 파일을 서로 다르게 고쳐 충돌이 났어요: ' + d.conflicts.join(', '))),
    existing ? h('div', { class: 'hintbox' }, `이미 열린 PR 이 있어요: #${existing.num} `, h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go(`${base(up)}/pull/${existing.num}`) }, '보러 가기'))
      : (!d.changes.length ? h('div', { class: 'hintbox' }, 'There isn’t anything to compare. — 원본과 달라진 것이 없어요. 포크에서 먼저 파일을 고치거나 만들어 저장하세요.')
        : (!dr.open ? h('div', { class: 'cmp-cta gcard' }, h('p', null, 'Discuss and review the changes in this comparison with others.'),
          btn(L.createPR, { key: 'pr-open-form', kind: 'primary', onclick: () => { dr.open = true; ctx.rerender(); } })) : form)),
    d.changes.length ? h('div', { class: 'cmp-stats muted' }, `⦿ ${d.commits.length} commit${d.commits.length > 1 ? 's' : ''} · 📄 ${d.changes.length} file${d.changes.length > 1 ? 's' : ''} changed`) : null,
    ...d.changes.map((ch) => diffView(ch.path, up.files[ch.path]?.content ?? '', src.files[ch.path]?.content ?? '', ch.op)));
}

// ───────────── PR 목록 ─────────────
export function renderPulls(ctx, repo, route) {
  const w = ctx.w;
  const open = repo.pulls.filter((p) => p.state === 'open');
  const closed = repo.pulls.filter((p) => p.state !== 'open');
  const showClosed = ctx.draft('pulls', { closed: !!route.closed });
  const list = (showClosed.closed ? closed : open).slice().reverse();
  return h('div', { class: 'pulls' },
    h('p', { class: 'ko-cap block' }, 'Pull Request(PR) — 「내가 고친 것을 끌어가(pull) 주세요」 하고 보내는 제안서예요.'),
    h('div', { class: 'pulls-head' },
      h('button', { type: 'button', class: 'linkish' + (showClosed.closed ? '' : ' strong'), onclick: () => { showClosed.closed = false; ctx.rerender(); } }, `⦿ ${open.length} Open`),
      h('button', { type: 'button', class: 'linkish' + (showClosed.closed ? ' strong' : ''), onclick: () => { showClosed.closed = true; ctx.rerender(); } }, `✓ ${closed.length} Closed`)),
    list.length ? h('ul', { class: 'pull-list' }, ...list.map((p) => h('li', null,
      h('span', { class: `pr-ico ${p.state}` }, p.state === 'merged' ? '⇵' : p.state === 'closed' ? '✕' : '⦿'),
      h('div', null,
        h('button', { type: 'button', class: 'linkish strong', 'data-sim': `pr-${p.num}`, onclick: () => ctx.go(`${base(repo)}/pull/${p.num}`) }, p.title),
        h('div', { class: 'muted small' }, `#${p.num} ${p.state === 'merged' ? 'by ' + p.by + ' was merged' : 'opened ' + ago(w.t, p.t) + ' by ' + p.by}`)))))
      : h('div', { class: 'gcard muted-card' }, showClosed.closed ? '닫힌 PR 이 없어요.' : 'There aren’t any open pull requests. — 열린 PR 이 없어요.'));
}

// ───────────── PR 자세히 ─────────────
export function renderPull(ctx, repo, route) {
  const w = ctx.w;
  const pr = repo.pulls.find((p) => p.num === route.num);
  if (!pr) return h('div', { class: 'gpad' }, '그 PR 을 찾지 못했어요.');
  const d = pullDetail(w, repo, pr);
  const tab = route.tab === 'files' ? 'files' : route.tab === 'commits' ? 'commits' : 'conv';
  const purl = `${base(repo)}/pull/${pr.num}`;
  const n = d.commits.length;
  const headLine = pr.state === 'merged'
    ? `${(pr.events.find((e) => e.type === 'merged') || {}).by || repo.owner} merged ${n} commit${n > 1 ? 's' : ''} into ${repo.owner}:main from ${pr.by}:main`
    : `${pr.by} wants to merge ${n} commit${n > 1 ? 's' : ''} into ${repo.owner}:main from ${pr.by}:main`;
  const stateBadge = pr.state === 'merged' ? badge('⇵ Merged', 'merged') : pr.state === 'closed' ? badge('✕ Closed', 'closedpr') : badge('⦿ Open', 'openpr');
  const src = w.repos[pr.from];

  let body;
  if (tab === 'files') {
    const list = pr.state === 'open'
      ? d.changes.map((ch) => ({ ...ch, before: repo.files[ch.path]?.content ?? '', after: src?.files[ch.path]?.content ?? '' }))
      : (pr.diffs || d.changes.map((ch) => ({ ...ch, before: '', after: repo.files[ch.path]?.content ?? '' })));
    body = list.length ? list.map((ch) => diffView(ch.path, ch.before, ch.after, ch.op)) : h('p', { class: 'muted' }, '바뀐 파일이 없어요.');
  } else if (tab === 'commits') {
    body = h('ul', { class: 'commit-list' }, ...d.commits.map((id) => {
      const c = (src || repo).commits.find((x) => x.id === id) || repo.commits.find((x) => x.id === id);
      return h('li', null, h('b', null, c ? c.msg : id), h('code', { class: 'mono small' }, shortId(id)));
    }));
  } else {
    body = h('div', { class: 'timeline' },
      h('div', { class: 'tl-item card' }, avatar(pr.by), h('div', null, h('div', { class: 'muted small' }, `${pr.by} commented ${ago(w.t, pr.t)}`), h('div', null, pr.body || h('span', { class: 'muted' }, 'No description provided.')))),
      ...pr.events.map((e) => (e.type === 'comment'
        ? h('div', { class: 'tl-item card', 'data-sim': 'pr-comment' }, avatar(e.by), h('div', null, h('div', { class: 'muted small' }, `${e.by} commented ${ago(w.t, e.t)}`), h('div', null, e.text)))
        : e.type === 'merged'
          ? h('div', { class: 'tl-item merged', 'data-sim': 'pr-merged' }, h('span', { class: 'pr-ico merged' }, '⇵'), h('span', null, h('b', null, e.by), ` merged commit ${shortId(e.commit || '')} into main ${ago(w.t, e.t)}`))
          : h('div', { class: 'tl-item' }, h('span', { class: 'pr-ico closed' }, '✕'), ` ${e.by} closed this ${ago(w.t, e.t)}`))),
      mergeBox(ctx, repo, pr, d));
  }

  return h('div', { class: 'pull' },
    h('h2', null, pr.title, h('span', { class: 'muted' }, ` #${pr.num}`)),
    h('div', { class: 'pull-sub' }, stateBadge, h('span', { class: 'muted small' }, headLine)),
    h('nav', { class: 'pull-tabs' },
      h('button', { type: 'button', class: 'rtab' + (tab === 'conv' ? ' on' : ''), onclick: () => ctx.go(purl) }, L.conversation),
      h('button', { type: 'button', class: 'rtab' + (tab === 'commits' ? ' on' : ''), onclick: () => ctx.go(`${purl}/commits`) }, `Commits ${n}`),
      h('button', { type: 'button', class: 'rtab' + (tab === 'files' ? ' on' : ''), 'data-sim': 'pr-files-tab', onclick: () => ctx.go(`${purl}/files`) }, `${L.filesChanged} ${d.changes.length}`)),
    body);
}

function mergeBox(ctx, repo, pr, d) {
  const w = ctx.w;
  if (pr.state === 'merged') {
    return h('div', { class: 'merge-box done' }, h('b', null, 'Pull request successfully merged and closed'),
      h('p', { class: 'muted small' }, 'You’re all set — the branch has been merged.', h('small', { class: 'ko-cap block' }, '받아들여졌어요! 원본 저장소에 변경이 들어갔어요.')));
  }
  if (pr.state === 'closed') return h('div', { class: 'merge-box' }, '이 PR 은 닫혔어요.');
  const owner = repo.owner === w.me;
  const st = ctx.draft('merge', { confirm: false });
  const conflict = d.conflicts.length > 0;
  return h('div', { class: 'merge-box' + (conflict ? ' conflict' : '') },
    conflict
      ? [h('b', null, '✕ This branch has conflicts that must be resolved'), h('p', { class: 'muted small' }, '충돌 난 파일: ' + d.conflicts.join(', '))]
      : [h('b', null, '✓ This branch has no conflicts with the base branch'), h('p', { class: 'muted small' }, 'Merging can be performed automatically.')],
    owner
      ? (conflict ? h('p', { class: 'ko-cap block' }, '충돌 풀기는 Lv.2 에서 배워요.')
        : (!st.confirm
          ? h('div', { class: 'row-btns' },
            btn(L.mergePR, { key: 'merge-btn', kind: 'primary', onclick: () => { st.confirm = true; ctx.rerender(); } }),
            h('button', { type: 'button', class: 'gbtn', onclick: () => { ctx.act(() => closePull(ctx.w, repo, pr), { type: 'closePR' }); } }, 'Close pull request'))
          : h('div', { class: 'merge-confirm' },
            h('label', { class: 'nr-field' }, h('span', null, 'Commit message'), h('input', { class: 'ginput', value: `Merge pull request #${pr.num} from ${pr.by}/main`, disabled: true })),
            h('div', { class: 'row-btns' },
              btn(L.confirmMerge, { key: 'confirm-merge', kind: 'primary', onclick: () => { ctx.clearDraft('merge'); const r = ctx.act(() => mergePull(ctx.w, repo, pr, w.me), { type: 'merge', num: pr.num }); if (r && r.ok) ctx.toast('🎉 받아들였어요! 친구가 고친 내용이 내 저장소에 들어왔어요.', 'ok'); } }),
              h('button', { type: 'button', class: 'gbtn', onclick: () => { st.confirm = false; ctx.rerender(); } }, 'Cancel')))))
      : h('p', { class: 'muted small' }, 'Only those with write access to this repository can merge pull requests.',
        h('small', { class: 'ko-cap block' }, '받아들이는(Merge) 것은 저장소 주인이 해요. 선생님이 읽고 받아들일 때까지 기다려요. (⏩ 단추로 시간을 앞당길 수 있어요)')));
}
