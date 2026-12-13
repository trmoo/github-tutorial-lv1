/*!
 * 깃허브 첫걸음 Lv.1 — 저장소 쪽: 파일 목록 · 파일 보기 · 고치기 · 새 파일 · 올리기 · 기록
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h, fill } from '../lib/ui.js';
import { render as md } from '../lib/md.js';
import { L } from '../data/labels.js';
import { SAMPLES, sampleFiles } from '../data/samples.js';
import { btn, label, avatar, ago, fileKindOf, fmtSize } from './kit.js';
import { forkBar } from './view-frame.js';
import {
  listDir, lastCommit, lastCommitFor, isDir, upload, editFile, createFile, deleteFile, deleteDir,
  aheadBehind, cleanPath, pagesUrl, setAbout, shortId, MAX_FILE, MAX_FILES, byteLen,
} from './world.js';

const base = (repo) => `github.com/${repo.owner}/${repo.name}`;

/** 저장소 안 파일을 그림 주소로 — README 의 그림을 보여 줄 때 */
export function assetUrl(file, path) {
  if (!file) return null;
  if (file.kind === 'image' && /^data:image\//.test(file.content)) return file.content;
  if (/\.svg$/i.test(path) && file.kind === 'text') return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(file.content);
  return null;
}

function mdImageResolver(repo, dir) {
  return (src) => {
    if (/^(https?:|data:)/i.test(src)) return src;
    const p = cleanPath((src.startsWith('/') ? '' : (dir ? dir + '/' : '')) + src.replace(/^\.\//, ''));
    return assetUrl(repo.files[p], p);
  };
}

// ───────────── 파일 목록 (Code) ─────────────
export function renderCode(ctx, repo, route) {
  const w = ctx.w;
  const mine = repo.owner === w.me;
  const dir = cleanPath(route.dir || '');
  const entries = listDir(repo, dir);

  if (!Object.keys(repo.files).length) {
    return mine
      ? h('div', { class: 'quick' },
        h('div', { class: 'quick-box' },
          h('h3', null, 'Quick setup — if you’ve done this kind of thing before'),
          h('p', null, 'Get started by ',
            h('button', { type: 'button', class: 'linkish', 'data-sim': 'quick-newfile', onclick: () => ctx.go(`${base(repo)}/new/main`) }, 'creating a new file'),
            ' or ',
            h('button', { type: 'button', class: 'linkish', 'data-sim': 'quick-upload', onclick: () => ctx.go(`${base(repo)}/upload/main`) }, 'uploading an existing file'),
            '. We recommend every repository include a README, LICENSE, and .gitignore.'),
          h('p', { class: 'ko-cap block' }, '빈 저장소예요. 「uploading an existing file」 을 누르면 내 컴퓨터의 파일을 올릴 수 있어요.')),
        h('div', { class: 'quick-box muted-card' }, h('b', null, '…or create a new repository on the command line'), h('p', { class: 'muted small' }, '명령어로 올리는 방법은 Lv.2 에서 배워요.')))
      : h('div', { class: 'gpad' }, 'This repository is empty.');
  }
  if (dir && !isDir(repo, dir)) {
    if (repo.files[dir]) { setTimeout(() => ctx.go(`${base(repo)}/blob/main/${dir}`, { replace: true }), 0); return h('div'); }
    return h('div', { class: 'gpad' }, `${dir} 폴더가 없어요. (빈 폴더는 남지 않습니다 — 안의 파일을 모두 지우면 폴더도 사라져요)`);
  }

  const last = dir ? lastCommitFor(repo, dir, true) : lastCommit(repo);
  const menu = ctx.sim.ui.menu;
  const ab = repo.forkOf ? aheadBehind(w, repo) : null;
  const recentPush = mine && repo.forkOf && ab && ab.ahead && last && w.t - last.t < 600
    && !(w.repos[repo.forkOf]?.pulls || []).some((p) => p.state === 'open' && p.from === `${repo.owner}/${repo.name}`);

  const addFileMenu = h('div', { class: 'gmenu-wrap' },
    btn(L.addFile, { key: 'add-file', onclick: () => ctx.toggleMenu('addfile'), ko: '파일 더하기 ▾' }),
    menu === 'addfile' ? h('div', { class: 'gmenu right' },
      h('button', { type: 'button', class: 'gmenu-item', 'data-sim': 'menu-newfile', onclick: () => (mine ? ctx.go(`${base(repo)}/new/main${dir ? '/' + dir : ''}`) : needFork(ctx, repo)) }, '＋ ', label(L.createNewFile)),
      h('button', { type: 'button', class: 'gmenu-item', 'data-sim': 'menu-upload', onclick: () => (mine ? ctx.go(`${base(repo)}/upload/main${dir ? '/' + dir : ''}`) : needFork(ctx, repo)) }, '⇪ ', label(L.uploadFiles))) : null);

  const codeMenu = h('div', { class: 'gmenu-wrap' },
    h('button', { type: 'button', class: 'gbtn primary', 'data-sim': 'code-btn', onclick: () => ctx.toggleMenu('code') }, '<> Code ▾'),
    menu === 'code' ? h('div', { class: 'gmenu right pop' },
      h('b', null, 'Clone'), h('p', { class: 'muted small' }, 'HTTPS'),
      h('code', { class: 'clone-url' }, `https://github.com/${repo.owner}/${repo.name}.git`),
      h('p', { class: 'ko-cap block' }, '이 주소로 내 컴퓨터에 통째로 받아 오는 「clone」 은 Lv.2 에서 배워요.'),
      h('button', { type: 'button', class: 'gmenu-item', onclick: () => ctx.toast('연습 화면에서는 내려받기를 하지 않아요. 진짜 깃허브에서는 저장소 전체가 .zip 파일로 받아져요.') }, '⬇ Download ZIP')) : null);

  const dirMenu = dir && mine ? h('div', { class: 'gmenu-wrap' },
    h('button', { type: 'button', class: 'gbtn', 'data-sim': 'dir-kebab', title: 'More options', onclick: () => ctx.toggleMenu('dirmenu') }, '⋯'),
    menu === 'dirmenu' ? h('div', { class: 'gmenu right' },
      h('button', { type: 'button', class: 'gmenu-item danger', 'data-sim': 'delete-dir', onclick: () => commitDialog(ctx, repo, {
        title: `${L.deleteDirectory}: ${dir}`, msg: `Delete ${dir} directory`,
        note: `이 폴더 안의 파일 ${Object.keys(repo.files).filter((p) => p.startsWith(dir + '/')).length}개가 지워집니다. (지워도 「기록(History)」에는 남아요)`,
        run: (m) => deleteDir(ctx.w, repo, dir, m), after: () => ctx.go(base(repo)), ev: { type: 'deleteDir', path: dir },
      }) }, '🗑 ', label(L.deleteDirectory))) : null) : null;

  const readmeEntry = entries.find((e) => e.type === 'file' && /^readme\.md$/i.test(e.name));
  const pages = repo.pages.on && repo.pages.live;

  return h('div', { class: 'code-layout' },
    h('div', { class: 'code-main' },
      repo.forkOf ? forkBar(ctx, repo) : null,
      recentPush ? h('div', { class: 'recent-push' },
        h('span', null, '🟡 main had recent pushes ', ago(w.t, last.t)),
        btn(L.comparePR, { key: 'compare-pr', kind: 'primary small', onclick: () => ctx.go(`github.com/${repo.forkOf}/compare/main...${repo.owner}:${repo.name}:main`) })) : null,
      h('div', { class: 'code-tools' },
        h('button', { type: 'button', class: 'gbtn', onclick: () => ctx.toast('브랜치(branch)는 Lv.2 에서 배워요. 지금은 main 하나만 써요.') }, '⑂ main ▾'),
        dir ? breadcrumb(ctx, repo, dir) : h('span', { class: 'muted small' }, ''),
        h('span', { class: 'grow' }),
        dirMenu, addFileMenu, codeMenu),
      last ? h('div', { class: 'commit-bar' },
        avatar(last.by), h('b', null, last.by), h('span', { class: 'commit-msg' }, last.msg),
        h('span', { class: 'grow' }),
        h('span', { class: 'muted small mono' }, shortId(last.id)), h('span', { class: 'muted small' }, ' · ' + ago(w.t, last.t)),
        h('button', { type: 'button', class: 'gbtn small', 'data-sim': 'history-btn', onclick: () => ctx.go(`${base(repo)}/commits/main`) }, '🕘 ', label(L.history), ` · ${repo.commits.length} ${L.commits}`)) : null,
      h('table', { class: 'files' },
        dir ? h('tr', null, h('td', { colspan: 3 }, h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go(dir.includes('/') ? `${base(repo)}/tree/main/${dir.split('/').slice(0, -1).join('/')}` : base(repo)) }, '📁 ..'))) : null,
        ...entries.map((e) => {
          const c = lastCommitFor(repo, e.path, e.type === 'dir');
          return h('tr', null,
            h('td', { class: 'fname' }, h('button', {
              type: 'button', class: 'linkish', 'data-sim': `file-${e.path}`,
              onclick: () => ctx.go(e.type === 'dir' ? `${base(repo)}/tree/main/${e.path}` : `${base(repo)}/blob/main/${e.path}`),
            }, h('span', { class: 'ficon' }, e.type === 'dir' ? '📁' : '📄'), e.name)),
            h('td', { class: 'fmsg muted' }, c ? c.msg : ''),
            h('td', { class: 'fage muted' }, c ? ago(w.t, c.t) : ''));
        })),
      readmeEntry ? h('div', { class: 'gcard readme-card', 'data-sim': 'readme-box' },
        h('div', { class: 'readme-head' }, '📖 README'),
        h('div', { class: 'markdown', html: md(repo.files[readmeEntry.path].content, { image: mdImageResolver(repo, dir) }) }))
        : (!dir && mine ? h('div', { class: 'gcard muted-card' }, '💡 README.md 를 더하면 이 자리에 저장소 소개 글이 보여요.') : null)),
    h('aside', { class: 'code-side' },
      h('div', { class: 'side-head' }, h('b', null, L.about),
        repo.owner === w.me ? h('button', { type: 'button', class: 'gear', 'data-sim': 'about-gear', title: 'Edit repository details', onclick: () => aboutDialog(ctx, repo) }, '⚙') : null),
      h('p', null, repo.desc || h('span', { class: 'muted' }, 'No description, website, or topics provided.')),
      repo.website ? h('p', null, '🔗 ', h('button', { type: 'button', class: 'linkish', 'data-sim': 'about-website', onclick: () => ctx.go(repo.website, { newTab: true }) }, repo.website.replace(/^https?:\/\//, ''))) : null,
      readmeEntry ? h('p', { class: 'muted small' }, '📖 Readme') : null,
      repo.files.LICENSE ? h('p', { class: 'muted small' }, '⚖ MIT license') : null,
      h('p', { class: 'muted small' }, `☆ ${repo.stars || 0} stars · ⑂ ${repo.forks || 0} forks`),
      pages ? h('div', { class: 'side-sec' }, h('b', null, 'Deployments'), h('p', { class: 'small' }, '🚀 github-pages ', h('span', { class: 'muted' }, ago(w.t, repo.pages.liveAt))),
        h('button', { type: 'button', class: 'linkish small', onclick: () => ctx.go(pagesUrl(repo), { newTab: true }) }, pagesUrl(repo).replace('https://', ''))) : null));
}

function breadcrumb(ctx, repo, path) {
  const parts = path.split('/');
  return h('span', { class: 'crumbs' },
    h('button', { type: 'button', class: 'linkish strong', onclick: () => ctx.go(base(repo)) }, repo.name),
    ...parts.map((p, i) => [h('span', { class: 'slash' }, ' / '), i === parts.length - 1 ? h('b', null, p)
      : h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go(`${base(repo)}/tree/main/${parts.slice(0, i + 1).join('/')}`) }, p)]));
}

function needFork(ctx, repo) {
  ctx.sim.ui.menu = null;
  ctx.openModal((close) => h('div', null,
    h('h3', null, 'You need to fork this repository to propose changes.'),
    h('p', null, '이 저장소는 다른 사람의 것이라 바로 고칠 수 없어요. 먼저 ', h('b', null, 'Fork'), ' 로 내 계정에 복사한 뒤, 내 포크에서 고치고 Pull Request 로 제안해요.'),
    h('div', { class: 'gmodal-btns' },
      h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'),
      btn('Fork this repository', { key: 'need-fork', kind: 'primary', onclick: () => { close(); ctx.go(`${base(repo)}/fork`); } }))));
}

/** 저장소 소개(About) 고치기 */
function aboutDialog(ctx, repo) {
  const d = { desc: repo.desc, website: repo.website, usePages: repo.website && repo.website === pagesUrl(repo) };
  const live = repo.pages.on && repo.pages.live;
  ctx.openModal((close) => {
    const site = h('input', { class: 'ginput', value: d.website, 'data-sim': 'about-website-input', oninput: (e) => { d.website = e.target.value; } });
    return h('div', null,
      h('h3', null, 'Edit repository details'),
      h('label', { class: 'nr-field' }, h('span', null, L.description), h('input', { class: 'ginput', value: d.desc, oninput: (e) => { d.desc = e.target.value; } })),
      h('label', { class: 'nr-field' }, h('span', null, L.website), site),
      live ? h('label', { class: 'checkline' }, h('input', {
        type: 'checkbox', checked: d.usePages, 'data-sim': 'use-pages-website',
        onchange: (e) => { d.usePages = e.target.checked; if (d.usePages) { d.website = pagesUrl(repo); site.value = d.website; } },
      }), ' ', label(L.useWebsite, 'Pages 주소를 웹사이트 칸에 넣기')) : h('p', { class: 'muted small' }, 'Pages 가 켜져 있으면 「Use your GitHub Pages website」 를 체크해 주소를 바로 넣을 수 있어요.'),
      h('div', { class: 'gmodal-btns' },
        h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'),
        btn(L.saveChanges, { key: 'about-save', kind: 'primary', onclick: () => { close(); ctx.act(() => setAbout(repo, { desc: d.desc, website: d.website }), { type: 'about' }); } })));
  });
}

// ───────────── 커밋 창 (고치기·지우기에 함께 씀) ─────────────
export function commitDialog(ctx, repo, { title = L.commitChanges, msg, note, run, after, ev }) {
  ctx.sim.ui.menu = null;
  const d = { msg: '', desc: '' };
  ctx.openModal((close) => h('div', null,
    h('h3', null, title),
    note ? h('p', { class: 'muted small' }, note) : null,
    h('label', { class: 'nr-field' }, h('span', null, label(L.commitMessage, '커밋 메시지 — 무엇을 바꿨는지 한 줄로')),
      h('input', { class: 'ginput', placeholder: msg, 'data-sim': 'commit-msg', oninput: (e) => { d.msg = e.target.value; } })),
    h('label', { class: 'nr-field' }, h('span', null, 'Extended description'), h('textarea', { class: 'ginput', rows: 2, placeholder: 'Add an optional extended description...', oninput: (e) => { d.desc = e.target.value; } })),
    h('label', { class: 'radioline' }, h('input', { type: 'radio', name: 'cb', checked: true }), ' ', L.commitDirect),
    h('label', { class: 'radioline muted' }, h('input', { type: 'radio', name: 'cb', disabled: true }), ' ', L.commitNewBranch, h('small', { class: 'ko-cap block' }, '새 브랜치는 Lv.2 에서 배워요.')),
    h('div', { class: 'gmodal-btns' },
      h('button', { type: 'button', class: 'gbtn', onclick: close }, 'Cancel'),
      btn(L.commitChanges, {
        key: 'commit-confirm', kind: 'primary',
        onclick: () => {
          close();
          const res = ctx.act(() => run(d.msg.trim() || msg), { ...ev, msg: d.msg.trim() || msg, typedMsg: !!d.msg.trim() });
          if (res && !res.ok) { ctx.toast(errText(res.error), 'warn'); return; }
          if (after) after(res);
        },
      }))));
}

function errText(e) {
  return ({
    exists: '같은 이름의 파일이 이미 있어요.', noname: '파일 이름을 적어 주세요.', nochange: '바뀐 내용이 없어요. 내용을 고친 뒤 저장하세요.',
    isdir: '같은 이름의 폴더가 있어요.', nofile: '그 파일이 없어요.', toobig: '25MB 가 넘는 파일은 브라우저로 올릴 수 없어요.', toomany: '한 번에 100개까지만 올릴 수 있어요.', nofiles: '올릴 파일을 먼저 놓아 주세요.',
  })[e] || '할 수 없어요.';
}

// ───────────── 파일 보기 ─────────────
export function renderBlob(ctx, repo, route) {
  const w = ctx.w;
  const path = cleanPath(route.path);
  const f = repo.files[path];
  if (!f) {
    if (isDir(repo, path)) { setTimeout(() => ctx.go(`${base(repo)}/tree/main/${path}`, { replace: true }), 0); return h('div'); }
    return h('div', { class: 'gpad' }, h('h3', null, '404 — 파일이 없어요'), h('p', null, `「${path}」 파일을 찾지 못했어요. 이름이 바뀌었거나 지워졌을 수 있어요. 파일 이름은 대소문자까지 같아야 해요.`));
  }
  const mine = repo.owner === w.me;
  const d = ctx.draft('blob', { view: /\.md$/i.test(path) ? 'preview' : 'code' });
  const lines = f.kind === 'text' ? f.content.replace(/\n$/, '').split('\n') : [];
  const menu = ctx.sim.ui.menu;
  const isMd = /\.md$/i.test(path) && f.kind === 'text';
  const dir = path.split('/').slice(0, -1).join('/');
  let body;
  if (f.dropped) body = h('div', { class: 'gpad muted' }, '이 파일은 너무 커서 브라우저에 내용을 남기지 못했어요(연습 화면의 한계).');
  else if (f.kind === 'image' || /\.svg$/i.test(path) && d.view === 'preview') body = h('div', { class: 'imgview' }, assetUrl(f, path) ? h('img', { src: assetUrl(f, path), alt: path }) : '그림을 보여 줄 수 없어요.');
  else if (f.kind !== 'text') body = h('div', { class: 'gpad muted' }, `${fmtSize(f.size)} — 글자로 볼 수 없는 파일이에요. (View raw)`);
  else if (isMd && d.view === 'preview') body = h('div', { class: 'markdown pad', html: md(f.content, { image: mdImageResolver(repo, dir) }) });
  else body = h('table', { class: 'codeview' }, ...lines.map((t, i) => h('tr', null, h('td', { class: 'ln' }, String(i + 1)), h('td', { class: 'lc' }, t))));

  return h('div', { class: 'blob' },
    h('div', { class: 'code-tools' }, breadcrumb(ctx, repo, path), h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'gbtn small', 'data-sim': 'history-btn', onclick: () => ctx.go(`${base(repo)}/commits/main`) }, '🕘 ', label(L.history))),
    (() => { const c = lastCommitFor(repo, path); return c ? h('div', { class: 'commit-bar' }, avatar(c.by), h('b', null, c.by), h('span', { class: 'commit-msg' }, c.msg), h('span', { class: 'grow' }), h('span', { class: 'muted small' }, ago(w.t, c.t))) : null; })(),
    h('div', { class: 'blob-box' },
      h('div', { class: 'blob-head' },
        isMd || /\.svg$/i.test(path) ? h('span', { class: 'seg' },
          h('button', { type: 'button', class: 'seg-btn' + (d.view === 'preview' ? ' on' : ''), onclick: () => { d.view = 'preview'; ctx.rerender(); } }, L.preview),
          h('button', { type: 'button', class: 'seg-btn' + (d.view === 'code' ? ' on' : ''), onclick: () => { d.view = 'code'; ctx.rerender(); } }, L.code)) : null,
        h('span', { class: 'muted small' }, f.kind === 'text' ? `${lines.length} lines · ${fmtSize(f.size)}` : fmtSize(f.size)),
        h('span', { class: 'grow' }),
        f.kind === 'text' ? h('button', {
          type: 'button', class: 'gbtn small', 'data-sim': 'edit-pencil', title: L.editFile,
          onclick: () => (mine ? ctx.go(`${base(repo)}/edit/main/${path}`) : needFork(ctx, repo)),
        }, '✏️', settings_caption(L.editFile)) : null,
        h('div', { class: 'gmenu-wrap' },
          h('button', { type: 'button', class: 'gbtn small', 'data-sim': 'file-kebab', title: 'More file actions', onclick: () => ctx.toggleMenu('filemenu') }, '⋯'),
          menu === 'filemenu' ? h('div', { class: 'gmenu right' },
            h('button', {
              type: 'button', class: 'gmenu-item danger', 'data-sim': 'delete-file',
              onclick: () => (mine ? commitDialog(ctx, repo, {
                title: `${L.deleteFile}: ${path}`, msg: `Delete ${path.split('/').pop()}`, note: '지워도 이 파일이 있었던 기록은 「History」 에 남아요.',
                run: (m) => deleteFile(ctx.w, repo, path, m), after: () => ctx.go(dir ? `${base(repo)}/tree/main/${dir}` : base(repo)), ev: { type: 'deleteFile', path },
              }) : needFork(ctx, repo)),
            }, '🗑 ', label(L.deleteFile))) : null)),
      body));
}

function settings_caption(en) { const l = label(en); return Array.isArray(l) ? [' ', l[1]] : null; }

// ───────────── 고치기 · 새 파일 ─────────────
export function renderEdit(ctx, repo, route, isNew) {
  const w = ctx.w;
  if (repo.owner !== w.me) {
    return h('div', { class: 'gpad' }, h('h3', null, 'You need to fork this repository to propose changes.'),
      h('p', null, '다른 사람의 저장소는 바로 고칠 수 없어요. Fork 로 내 계정에 복사한 뒤 고쳐요.'),
      btn('Fork this repository', { key: 'need-fork', kind: 'primary', onclick: () => ctx.go(`${base(repo)}/fork`) }));
  }
  const path = cleanPath(route.path || '');
  const dir = cleanPath(route.dir || '');
  const f = isNew ? null : repo.files[path];
  if (!isNew && !f) return h('div', { class: 'gpad' }, '고칠 파일이 없어요.');
  const d = ctx.draft(isNew ? 'newfile' : 'edit', () => ({ name: isNew ? (dir ? dir + '/' : '') : path, content: f ? f.content : '', tab: 'edit' }));
  const isMd = /\.md$/i.test(d.name);
  const ta = h('textarea', {
    class: 'editor', 'data-sim': 'editor', spellcheck: 'false', value: d.content,
    placeholder: isNew ? 'Enter file contents here' : '',
    oninput: (e) => { d.content = e.target.value; ctx.emit({ type: 'field', name: 'editor', value: d.content }); },
  });
  const nameIn = h('input', {
    class: 'ginput fname-input', 'data-sim': 'filename-input', value: d.name, placeholder: L.nameYourFile, spellcheck: 'false',
    oninput: (e) => { d.name = e.target.value; ctx.emit({ type: 'field', name: 'filename', value: d.name }); },
  });
  const save = () => {
    const name = cleanPath(d.name);
    if (!name) { ctx.toast('파일 이름을 적어 주세요. 폴더 안에 만들려면 students/my-id.md 처럼 / 로 나눠 적어요.', 'warn'); return; }
    const short = name.split('/').pop();
    if (isNew) {
      if (repo.files[name]) { ctx.toast('같은 이름의 파일이 이미 있어요.', 'warn'); return; }
      commitDialog(ctx, repo, {
        msg: `Create ${short}`, run: (m) => createFile(ctx.w, repo, name, d.content, m),
        after: (res) => { ctx.clearDraft('newfile'); ctx.go(`${base(repo)}/blob/main/${res.path}`); }, ev: { type: 'createFile', path: name },
      });
    } else {
      const renamed = name !== path;
      if (!renamed && d.content === f.content) { ctx.toast('바뀐 내용이 없어요.', 'warn'); return; }
      commitDialog(ctx, repo, {
        msg: renamed ? `Rename ${path.split('/').pop()} to ${short}` : `Update ${short}`,
        run: (m) => editFile(ctx.w, repo, path, name, d.content, m),
        after: (res) => { ctx.clearDraft('edit'); ctx.go(`${base(repo)}/blob/main/${res.path}`); }, ev: { type: 'editFile', path, to: name },
      });
    }
  };
  return h('div', { class: 'edit' },
    h('div', { class: 'edit-top' },
      h('span', { class: 'strong' }, repo.name), h('span', { class: 'slash' }, ' / '), nameIn, h('span', { class: 'muted small' }, ' in main'),
      h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'gbtn', onclick: () => { ctx.clearDraft(isNew ? 'newfile' : 'edit'); ctx.go(isNew ? base(repo) : `${base(repo)}/blob/main/${path}`); } }, L.cancelChanges),
      btn(L.commitChangesDots, { key: 'commit-open', kind: 'primary', onclick: save })),
    h('p', { class: 'ko-cap block' }, isNew ? '파일 이름에 / 를 쓰면 폴더가 생겨요. 예: students/my-id.md' : '파일 이름 칸을 고치면 이름이 바뀌어요. 앞에 폴더/ 를 붙이거나 지우면 다른 폴더로 옮겨져요.'),
    h('div', { class: 'edit-box' },
      h('div', { class: 'blob-head' },
        h('span', { class: 'seg' },
          h('button', { type: 'button', class: 'seg-btn' + (d.tab === 'edit' ? ' on' : ''), onclick: () => { d.tab = 'edit'; ctx.rerender(); } }, L.edit),
          h('button', { type: 'button', class: 'seg-btn' + (d.tab === 'preview' ? ' on' : ''), 'data-sim': 'preview-tab', onclick: () => { d.tab = 'preview'; ctx.rerender(); } }, L.preview))),
      d.tab === 'edit' ? ta : (isMd ? h('div', { class: 'markdown pad', html: md(d.content, { image: mdImageResolver(repo, dir) }) }) : h('pre', { class: 'pad mono' }, d.content))));
}

// ───────────── 파일 올리기 ─────────────
export function renderUpload(ctx, repo, route) {
  const w = ctx.w;
  if (repo.owner !== w.me) return renderEdit(ctx, repo, route, true);
  const dir = cleanPath(route.dir || '');
  const d = ctx.draft('upload', { files: [], msg: '', reading: 0 });

  function addFiles(list, source) {
    for (const f of list) {
      const i = d.files.findIndex((x) => x.path === f.path);
      if (i >= 0) d.files.splice(i, 1);
      d.files.push(f);
    }
    ctx.emit({ type: 'stage', paths: list.map((f) => f.path), source });
    ctx.rerender();
  }

  const drop = h('div', {
    class: 'dropzone' + (d.files.length ? ' has' : ''), 'data-sim': 'dropzone',
    ondragover: (e) => { e.preventDefault(); drop.classList.add('over'); },
    ondragleave: () => drop.classList.remove('over'),
    ondrop: async (e) => {
      e.preventDefault();
      drop.classList.remove('over');
      const sample = e.dataTransfer && e.dataTransfer.getData('application/x-gh-sample');
      if (sample) { addFiles(sampleFiles(sample), 'sample'); return; }
      const got = await readDropped(e.dataTransfer);
      addFiles(got, 'computer');
    },
  },
  h('div', { class: 'drop-ico' }, '⇪'),
  h('p', { class: 'drop-main' }, L.dragHere),
  h('p', null, 'Or ', h('label', { class: 'linkish' }, L.chooseFiles, h('input', {
    type: 'file', multiple: true, class: 'hidden-file', 'data-sim': 'choose-files',
    onchange: async (e) => { const got = await readFileList([...e.target.files]); addFiles(got, 'computer'); e.target.value = ''; },
  }))),
  h('p', { class: 'ko-cap block' }, '내 컴퓨터의 파일·폴더를 여기로 끌어다 놓거나, 아래 「연습용 파일 꾸러미」 에서 끌어 오세요.'));

  const tray = h('div', { class: 'tray' },
    h('div', { class: 'tray-head' }, '🧺 연습용 파일 꾸러미 ', h('small', { class: 'muted' }, '— 끌어서 위 상자에 놓거나, 눌러서 넣으세요')),
    h('div', { class: 'tray-items' }, ...SAMPLES.map((s) => h('button', {
      type: 'button', class: 'tray-item' + (s.folder ? ' folder' : ''), draggable: 'true', 'data-sim': `tray-${s.id}`,
      ondragstart: (e) => { e.dataTransfer.setData('application/x-gh-sample', s.id); e.dataTransfer.effectAllowed = 'copy'; },
      onclick: () => addFiles(sampleFiles(s.id), 'sample'),
    }, h('span', { class: 'tray-ico' }, s.icon), h('span', { class: 'tray-name' }, s.name), h('small', { class: 'muted' }, s.note)))));

  const staged = d.files.length ? h('ul', { class: 'staged' }, ...d.files.map((f, i) => h('li', null,
    h('span', null, f.path.includes('/') ? '📁 ' : '📄 ', h('b', null, f.path)), h('span', { class: 'muted small' }, ' ' + fmtSize(f.size || 0)),
    f.size > MAX_FILE ? h('span', { class: 'bad small' }, ' ✕ 25MB 초과') : null,
    h('button', { type: 'button', class: 'x', title: '빼기', onclick: () => { d.files.splice(i, 1); ctx.rerender(); } }, '×')))) : null;

  const warnRoot = d.files.length && d.files.every((f) => f.path.includes('/')) && d.files.some((f) => /\/index\.html$/i.test(f.path)) && !dir
    ? h('div', { class: 'hintbox' }, '💡 지금 올리면 index.html 이 「', d.files[0].path.split('/')[0], '」 폴더 안에 들어가요. 웹사이트(Pages)는 맨 위 칸의 index.html 을 첫 화면으로 씁니다. 그대로 올려 보고 무슨 일이 생기는지 확인해도 좋아요.') : null;

  const msgIn = h('input', { class: 'ginput', placeholder: L.uploadDefaultMsg, value: d.msg, 'data-sim': 'upload-msg', oninput: (e) => { d.msg = e.target.value; ctx.emit({ type: 'field', name: 'uploadMsg', value: d.msg }); } });
  return h('div', { class: 'upload' },
    h('div', { class: 'code-tools' }, h('span', { class: 'strong' }, repo.name), dir ? h('span', null, ' / ' + dir) : null, h('span', { class: 'muted' }, ' / ')),
    drop, staged, warnRoot, tray,
    h('div', { class: 'commit-sec' },
      avatar(w.me),
      h('div', { class: 'commit-form' },
        h('b', null, label(L.commitChanges)),
        msgIn,
        h('p', { class: 'ko-cap block' }, '커밋 메시지: 무엇을 했는지 짧게 적어요. 비워 두면 「Add files via upload」 로 저장돼요.'),
        h('textarea', { class: 'ginput', rows: 2, placeholder: 'Add an optional extended description…' }),
        h('label', { class: 'radioline' }, h('input', { type: 'radio', name: 'ub', checked: true }), ' ', L.commitDirect),
        h('label', { class: 'radioline muted' }, h('input', { type: 'radio', name: 'ub', disabled: true }), ' ', L.commitNewBranch),
        h('div', { class: 'row-btns' },
          btn(L.commitChanges, {
            key: 'upload-commit', kind: 'primary',
            onclick: () => {
              if (!d.files.length) { ctx.toast('올릴 파일을 먼저 상자에 놓아 주세요.', 'warn'); return; }
              const msg = d.msg.trim() || L.uploadDefaultMsg;
              const res = ctx.act(() => upload(ctx.w, repo, dir, d.files, msg), { type: 'upload', paths: d.files.map((f) => cleanPath((dir ? dir + '/' : '') + f.path)), msg, typedMsg: !!d.msg.trim() });
              if (!res.ok) { ctx.toast(errText(res.error), 'warn'); return; }
              ctx.clearDraft('upload');
              ctx.go(dir ? `${base(repo)}/tree/main/${dir}` : base(repo));
            },
          }),
          h('button', { type: 'button', class: 'gbtn', onclick: () => { ctx.clearDraft('upload'); ctx.go(base(repo)); } }, 'Cancel')))));
}

/** 내 컴퓨터에서 고른 파일 읽기 */
async function readFileList(files, prefix = '') {
  const out = [];
  for (const file of files.slice(0, MAX_FILES + 1)) out.push(await readOne(file, prefix + (file.webkitRelativePath || file.name)));
  return out;
}

async function readOne(file, path) {
  const kind = fileKindOf(path);
  const base = { path: path.replace(/\\/g, '/'), size: file.size, kind };
  try {
    if (file.size > MAX_FILE) return { ...base, content: '' };
    if (kind === 'text') return { ...base, content: file.size > 2_000_000 ? '' : await file.text(), dropped: file.size > 2_000_000 };
    if (kind === 'image' && file.size <= 1_500_000) {
      const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      return { ...base, content: String(url) };
    }
  } catch { /* 못 읽으면 내용 없이 */ }
  return { ...base, content: '' };
}

/** 끌어다 놓은 것 읽기 — 폴더째 놓으면 「폴더/파일」 꼴로 */
async function readDropped(dt) {
  if (!dt) return [];
  const items = dt.items ? [...dt.items] : [];
  const entries = items.map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(Boolean);
  if (!entries.length) return readFileList([...(dt.files || [])]);
  const out = [];
  async function walk(entry, prefix) {
    if (out.length > MAX_FILES) return;
    if (entry.isFile) {
      const file = await new Promise((res, rej) => entry.file(res, rej));
      out.push(await readOne(file, prefix + file.name));
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise((res, rej) => reader.readEntries(res, rej));
        for (const e of batch) await walk(e, prefix + entry.name + '/');
      } while (batch.length);
    }
  }
  for (const e of entries) await walk(e, '');
  return out;
}

// ───────────── 기록 ─────────────
export function renderCommits(ctx, repo) {
  const w = ctx.w;
  const list = [...repo.commits].reverse();
  return h('div', { class: 'commits' },
    h('h3', null, 'Commits ', h('small', { class: 'muted' }, `· main · ${list.length}개`)),
    h('p', { class: 'ko-cap block' }, '저장(커밋)할 때마다 한 줄씩 쌓여요. 지운 파일도 여기 기록에는 남아요. 위가 가장 최근이에요.'),
    h('ul', { class: 'commit-list', 'data-sim': 'commit-list' }, ...list.map((c) => h('li', null,
      h('div', null, h('b', null, c.merge ? '🔀 ' : '', c.msg),
        h('div', { class: 'muted small' }, avatar(c.by), ' ', c.by, ' committed ', ago(w.t, c.t),
          c.changes.length ? ' · ' + c.changes.slice(0, 4).map((ch) => `${{ add: '+', edit: '~', delete: '−', rename: '→' }[ch.op] || ''}${ch.path}`).join(', ') + (c.changes.length > 4 ? ` 외 ${c.changes.length - 4}개` : '') : '')),
      h('code', { class: 'mono small' }, shortId(c.id))))));
}

export { byteLen };
