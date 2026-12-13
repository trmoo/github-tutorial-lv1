/*!
 * 깃허브 첫걸음 Lv.1 — 대시보드 · 새 저장소 만들기 · 프로필
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h, fill } from '../lib/ui.js';
import { render as md } from '../lib/md.js';
import { L } from '../data/labels.js';
import { btn, label, avatar, badge, ago } from './kit.js';
import { reposOf, createRepo, normalizeRepoName, getRepo, profileReadme } from './world.js';

/** 첫 화면(대시보드) */
export function renderHome(ctx) {
  const w = ctx.w;
  const mine = reposOf(w, w.me).sort((a, b) => (b.commits.at(-1)?.t ?? b.created) - (a.commits.at(-1)?.t ?? a.created));
  return h('div', { class: 'dash' },
    h('aside', { class: 'dash-side' },
      h('div', { class: 'dash-side-head' },
        h('b', null, 'Top repositories'),
        btn(L.newBtn, { key: 'new-repo-btn', kind: 'primary small', icon: '📘', onclick: () => ctx.go('github.com/new') })),
      mine.length
        ? h('ul', { class: 'dash-repos' }, ...mine.map((r) => h('li', null,
          avatar(r.owner),
          h('button', { type: 'button', class: 'linkish', 'data-sim': `repo-link-${r.name}`, onclick: () => ctx.go(`github.com/${r.owner}/${r.name}`) }, `${r.owner}/${r.name}`),
          r.visibility === 'private' ? badge('Private', 'private') : null)))
        : h('p', { class: 'muted' }, '아직 저장소가 없어요. 초록색 New 를 눌러 첫 저장소를 만들어 보세요.')),
    h('main', { class: 'dash-main' },
      h('h2', null, 'Home'),
      h('div', { class: 'gcard' },
        h('h3', null, '👋 연습용 깃허브에 오신 걸 환영해요'),
        h('p', null, '이곳은 진짜 깃허브를 단순하게 다시 그린 연습장입니다. 무엇을 눌러도 진짜 인터넷에는 아무 일도 일어나지 않아요.'),
        h('ul', null,
          h('li', null, '왼쪽 ', h('b', null, 'New'), ' 또는 오른쪽 위 ', h('b', null, '+'), ' 로 저장소를 만들어요.'),
          h('li', null, '오른쪽 위 동그라미(내 아이디)를 누르면 내 프로필이 열려요.'),
          h('li', null, '반 방명록 저장소: ',
            h('button', { type: 'button', class: 'linkish', 'data-sim': 'guestbook-link', onclick: () => ctx.go('github.com/practice-teacher/class-guestbook') }, 'practice-teacher/class-guestbook')))),
      h('div', { class: 'gcard muted-card' },
        h('b', null, '최근 활동'),
        h('ul', { class: 'feed' }, ...recentFeed(w)))));
}

function recentFeed(w) {
  const items = [];
  for (const r of Object.values(w.repos)) for (const c of r.commits.slice(-3)) items.push({ t: c.t, text: `${c.by} — ${r.owner}/${r.name}: ${c.msg}` });
  items.sort((a, b) => b.t - a.t);
  return items.slice(0, 5).map((it) => h('li', null, it.text, h('span', { class: 'muted' }, ' · ' + ago(w.t, it.t))));
}

/** 새 저장소 만들기 */
export function renderNewRepo(ctx) {
  const w = ctx.w;
  const d = ctx.draft('newrepo', { name: '', desc: '', visibility: 'public', readme: false, license: 'none' });
  const nameMsg = h('div', { class: 'field-msg', 'data-sim': 'name-msg' });
  const secret = h('div', { class: 'secret-box' });

  function updateName() {
    const n = normalizeRepoName(d.name);
    const msgs = [];
    fill(secret);
    if (!d.name.trim()) { fill(nameMsg); return; }
    if (n.error === 'ascii') msgs.push(h('span', { class: 'bad' }, '✕ 영문·숫자로 지어 주세요. 한글·기호만으로는 저장소 이름을 만들 수 없습니다.'));
    else if (n.error === 'long') msgs.push(h('span', { class: 'bad' }, '✕ 이름은 100자까지입니다.'));
    else {
      if (getRepo(w, w.me, n.name)) msgs.push(h('span', { class: 'bad' }, `✕ The repository ${n.name} already exists on this account.`));
      else msgs.push(h('span', { class: 'good' }, `✓ ${n.name} is available.`));
      if (n.changed) msgs.push(h('span', { class: 'warnline' }, `Your new repository will be created as ${n.name}.`, h('small', { class: 'ko-cap block' }, '쓸 수 없는 글자(띄어쓰기·한글 등)는 - 로 바뀝니다. 영문·숫자·. - _ 만 쓸 수 있어요.')));
      if (n.name.toLowerCase() === w.me.toLowerCase()) {
        fill(secret, h('div', { class: 'secret' },
          h('b', null, '✨ You found a secret! '),
          `${w.me}/${w.me} is a ✨special✨ repository that you can use to add a README.md to your GitHub profile. Make sure it’s public and initialize it with a README to get started.`,
          h('small', { class: 'ko-cap block' }, '아이디와 같은 이름의 저장소는 「프로필 README」 저장소입니다. 공개로, README 를 넣어 만드세요.')));
      }
    }
    fill(nameMsg, ...msgs);
  }

  const nameInput = h('input', {
    class: 'ginput', 'data-sim': 'repo-name-input', value: d.name, maxlength: 120, placeholder: '', autocomplete: 'off', spellcheck: 'false',
    oninput: (e) => { d.name = e.target.value; updateName(); ctx.emit({ type: 'field', name: 'repoName', value: d.name }); },
  });
  const descInput = h('input', { class: 'ginput', 'data-sim': 'repo-desc-input', value: d.desc, maxlength: 350, oninput: (e) => { d.desc = e.target.value; } });
  const vis = h('select', { class: 'gselect', 'data-sim': 'visibility-select', onchange: (e) => { d.visibility = e.target.value; ctx.emit({ type: 'field', name: 'visibility', value: d.visibility }); ctx.rerender(); } },
    h('option', { value: 'public' }, 'Public'), h('option', { value: 'private' }, 'Private'));
  vis.value = d.visibility;
  const visDesc = d.visibility === 'public'
    ? 'Anyone on the internet can see this repository. You choose who can commit.'
    : 'You choose who can see and commit to this repository.';

  const toggle = h('button', {
    type: 'button', class: 'toggle' + (d.readme ? ' on' : ''), 'data-sim': 'readme-toggle', role: 'switch', 'aria-checked': d.readme ? 'true' : 'false',
    onclick: () => { d.readme = !d.readme; ctx.emit({ type: 'field', name: 'readme', value: d.readme }); ctx.rerender(); },
  }, h('span', { class: 'knob' }), d.readme ? 'On' : 'Off');

  const lic = h('select', { class: 'gselect', onchange: (e) => { d.license = e.target.value; } },
    h('option', { value: 'none' }, 'No license'), h('option', { value: 'mit' }, 'MIT License'));
  lic.value = d.license;

  function create() {
    const res = ctx.act(() => createRepo(w, { name: d.name, desc: d.desc, visibility: d.visibility, readme: d.readme, license: d.license === 'mit' ? mitText(w.me) : '' }),
      { type: 'createRepo', name: normalizeRepoName(d.name).name });
    if (!res.ok) {
      ctx.toast(res.error === 'exists' ? '같은 이름의 저장소가 이미 있어요.' : res.error === 'empty' ? '저장소 이름을 적어 주세요.' : '이름을 영문·숫자로 지어 주세요.', 'warn');
      return;
    }
    ctx.clearDraft('newrepo');
    ctx.go(`github.com/${w.me}/${res.name}`);
  }

  updateName();
  return h('div', { class: 'newrepo' },
    h('h2', null, L.createRepoTitle),
    h('p', { class: 'muted' }, 'Repositories contain a project’s files and version history.', h('small', { class: 'ko-cap block' }, '저장소에는 프로젝트의 파일과 그 파일이 바뀌어 온 기록이 담깁니다.')),
    h('p', { class: 'muted small' }, 'Required fields are marked with an asterisk (*).'),
    h('section', { class: 'nr-sec' },
      h('h3', null, h('span', { class: 'stepno' }, '1'), ' General'),
      h('div', { class: 'nr-row' },
        h('label', { class: 'nr-owner' }, h('span', null, `${L.owner} *`), h('span', { class: 'ownerbox' }, avatar(w.me), w.me, ' ▾')),
        h('span', { class: 'slash big' }, '/'),
        h('label', { class: 'nr-name' }, h('span', null, `${L.repoName} *`), nameInput)),
      nameMsg, secret,
      h('p', { class: 'muted small' }, 'Great repository names are short and memorable.', h('small', { class: 'ko-cap block' }, '좋은 이름은 짧고 기억하기 쉬워요. 예: my-first-web')),
      h('label', { class: 'nr-field' }, h('span', null, `${L.description} `, h('small', { class: 'muted' }, '(optional)')), descInput)),
    h('section', { class: 'nr-sec' },
      h('h3', null, h('span', { class: 'stepno' }, '2'), ' Configuration'),
      h('div', { class: 'nr-opt' },
        h('div', null, h('b', null, `${L.visibility} *`), h('p', { class: 'muted small' }, visDesc, h('small', { class: 'ko-cap block' }, d.visibility === 'public' ? '공개: 인터넷의 누구나 볼 수 있어요. 고칠 수 있는 사람은 내가 정해요.' : '비공개: 볼 수 있는 사람과 고칠 수 있는 사람을 모두 내가 정해요.'))),
        vis),
      h('div', { class: 'nr-opt' },
        h('div', null, h('b', null, label(L.addReadme)), h('p', { class: 'muted small' }, 'READMEs can be used as longer descriptions.', h('small', { class: 'ko-cap block' }, 'README 는 저장소를 소개하는 글이에요. 켜 두면 첫 화면이 비지 않아요.'))),
        toggle),
      h('div', { class: 'nr-opt' },
        h('div', null, h('b', null, L.addGitignore), h('p', { class: 'muted small' }, '.gitignore tells git which files not to track.', h('small', { class: 'ko-cap block' }, '올리지 않을 파일 목록이에요. 이번 연습에서는 쓰지 않아요(Lv.2).'))),
        h('select', { class: 'gselect', disabled: true }, h('option', null, 'No .gitignore'))),
      h('div', { class: 'nr-opt' },
        h('div', null, h('b', null, L.addLicense), h('p', { class: 'muted small' }, 'Licenses explain how others can use your code.', h('small', { class: 'ko-cap block' }, '다른 사람이 내 코드를 어떻게 써도 되는지 알리는 글이에요. 안 고르면 「허락 없음」 이에요.'))),
        lic)),
    h('div', { class: 'nr-foot' }, btn(L.createRepo, { key: 'create-repo-btn', kind: 'primary', onclick: create })));
}

function mitText(who) {
  return `MIT License

Copyright (c) 2026 ${who}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

/** 프로필 쪽 — 아이디와 같은 이름의 저장소에 README 가 있으면 맨 위에 보인다 */
export function renderProfile(ctx, route) {
  const w = ctx.w;
  const owner = route.owner;
  const repos = reposOf(w, owner).filter((r) => r.visibility === 'public' || owner === w.me);
  const known = repos.length || owner === w.me || owner.toLowerCase() === 'practice-teacher';
  if (!known) {
    return h('div', { class: 'gh404' }, h('div', { class: 'big404' }, '404'), h('p', null, `연습 화면에 「${owner}」 라는 사용자는 없어요.`));
  }
  const readme = profileReadme(w, owner);
  const ownerName = repos[0]?.owner || owner;
  return h('div', { class: 'profile' },
    h('aside', { class: 'profile-side' }, avatar(ownerName, 'xl'), h('h2', null, ownerName),
      ownerName === w.me ? h('p', { class: 'muted small' }, '연습용 아이디예요. 진짜 깃허브 아이디가 아니에요.') : null),
    h('main', { class: 'profile-main' },
      readme !== null
        ? h('div', { class: 'gcard readme-card', 'data-sim': 'profile-readme' },
          h('div', { class: 'readme-head' }, `${ownerName} / README.md`),
          h('div', { class: 'markdown', html: md(readme) }))
        : (ownerName === w.me ? h('div', { class: 'gcard muted-card' }, '💡 아이디와 같은 이름(', h('code', null, w.me), ')의 공개 저장소에 README.md 를 넣으면, 이 자리에 나를 소개하는 글이 나타나요.') : null),
      h('h3', null, `Repositories `, h('span', { class: 'cnt' }, String(repos.length))),
      h('ul', { class: 'profile-repos' }, ...repos.map((r) => h('li', null,
        h('button', { type: 'button', class: 'linkish strong', onclick: () => ctx.go(`github.com/${r.owner}/${r.name}`) }, r.name),
        ' ', badge(r.visibility === 'public' ? 'Public' : 'Private', r.visibility),
        r.forkOf ? h('div', { class: 'muted small' }, `Forked from ${r.forkOf}`) : null,
        r.desc ? h('p', { class: 'muted small' }, r.desc) : null)))));
}
