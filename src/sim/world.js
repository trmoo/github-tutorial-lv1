/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 깃허브의 「세상」(상태와 규칙)
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 화면(DOM)을 전혀 모르는 순수한 자료와 규칙이다. node 시험이 이 파일을 그대로 부른다.
 * 실제 깃허브에서 확인한 규칙을 흉내 낸다.
 *   - 저장소 이름: 영문·숫자·. - _ 만, 그 밖의 글자는 - 로 바뀐다. 100자까지.
 *   - 파일 하나 25MiB, 한 번에 100개까지 브라우저로 올릴 수 있다.
 *   - 무료 계정은 공개 저장소에서만 Pages 를 켤 수 있다. 비공개로 바꾸면 사이트가 내려간다.
 *   - 저장소 이름을 바꾸면 Pages 주소도 바뀌고, 예전 주소는 넘겨주지 않는다(404).
 *   - Pages 주소의 파일 이름·저장소 이름은 대소문자를 가린다(Index.html 은 안 된다).
 *   - 첫 화면 파일이 없으면 README.md 가 첫 화면이 된다. 그것도 없으면 404.
 *   - 브랜치에서 배포하면 저장할 때마다 Actions 의 「pages build and deployment」 가 돈다
 *     (build → report-build-status → deploy, 보통 40초 안팎).
 *   - Jekyll 이 .md 파일의 {% … %} 를 명령으로 읽어, 모르는 명령이면 빌드가 실패한다.
 */

export const TEACHER = 'practice-teacher';
export const FRIEND = 'classmate-a';
export const GUESTBOOK = 'class-guestbook';
export const MAX_FILE = 25 * 1024 * 1024;
export const MAX_FILES = 100;

// ───────────── 작은 도구 ─────────────
const clone = (x) => JSON.parse(JSON.stringify(x));
const lower = (s) => String(s || '').toLowerCase();
export const byteLen = (s) => new TextEncoder().encode(String(s ?? '')).length;

function newId(w) {
  w.seq = (w.seq || 0) + 1;
  let x = (Math.imul(w.seq, 2654435761) ^ 0x5bd1e995) >>> 0;
  let y = (Math.imul(w.seq + 7, 40503) ^ 0x9e3779b9) >>> 0;
  return (x.toString(16).padStart(8, '0') + y.toString(16).padStart(8, '0')).slice(0, 40);
}

export function shortId(id) { return String(id || '').slice(0, 7); }

// ───────────── 이름 규칙 ─────────────
/** 깃허브 아이디 규칙: 영문·숫자·붙임표, 붙임표로 시작·끝나거나 두 번 잇달아 쓸 수 없다, 39자까지 */
export function checkUserId(id) {
  const s = String(id || '').trim();
  if (!s) return '아이디를 적어 주세요.';
  if (s.length > 39) return '아이디는 39자까지입니다.';
  if (!/^[A-Za-z0-9-]+$/.test(s)) return '아이디에는 영문·숫자·붙임표(-)만 쓸 수 있습니다.';
  if (/^-|-$|--/.test(s)) return '붙임표(-)로 시작하거나 끝나거나, 두 번 잇달아 쓸 수 없습니다.';
  return '';
}

/**
 * 저장소 이름 다듬기 — 깃허브처럼 쓸 수 없는 글자를 - 로 바꾼다.
 * 돌려주는 값: { name, changed, error }
 */
export function normalizeRepoName(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { name: '', changed: false, error: 'empty' };
  const name = s.replace(/[^A-Za-z0-9._-]+/g, '-');
  if (/^[-.]*$/.test(name) || /^\.{1,2}$/.test(name)) return { name, changed: name !== s, error: 'ascii' };
  if (name.length > 100) return { name: name.slice(0, 100), changed: true, error: 'long' };
  return { name, changed: name !== s, error: '' };
}

/** 파일 경로 다듬기 — 앞뒤 / 를 떼고 // 를 하나로 */
export function cleanPath(p) {
  return String(p || '').replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\/+|\/+$/g, '').trim();
}

// ───────────── 세상 만들기 ─────────────
export function newWorld(me = 'my-id') {
  const w = { v: 1, me, t: 0, seq: 0, repos: {}, timers: [], mainRepo: null, flags: {} };
  seedGuestbook(w);
  return w;
}

/** 저장소 찾기 — 깃허브 주소는 아이디·저장소 이름의 대소문자를 가리지 않는다 */
export function getRepo(w, owner, name) {
  const k = lower(owner) + '/' + lower(name);
  for (const [key, r] of Object.entries(w.repos)) if (lower(key) === k) return r;
  return null;
}

export const keyOf = (r) => `${r.owner}/${r.name}`;
export const reposOf = (w, owner) => Object.values(w.repos).filter((r) => lower(r.owner) === lower(owner));

function blankRepo(w, owner, name, opts = {}) {
  return {
    owner, name, desc: opts.desc || '', website: '', visibility: opts.visibility || 'public',
    files: {}, commits: [], forkOf: null, base: null, pulls: [], nextNum: 1, stars: opts.stars || 0,
    pages: { on: false, branch: 'main', folder: '/', live: null, liveAt: null, liveCommit: null },
    runs: [], runSeq: 0, created: w.t,
    born: (w.born = (w.born || 0) + 1), // 만든 차례 — 이름을 바꿔도 그대로다
  };
}

function putRepo(w, r) { w.repos[keyOf(r)] = r; return r; }

/** 방명록 저장소 — 선생님(가상 인물) 것. 반 친구 둘이 이미 PR 을 보내 받아들여졌다 */
function seedGuestbook(w) {
  const r = putRepo(w, blankRepo(w, TEACHER, GUESTBOOK, { desc: '우리 반 방명록 — Pull Request 로 내 소개 파일을 보내 주세요', stars: 4 }));
  r.files['README.md'] = textFile(GUESTBOOK_README);
  r.files['students/practice-teacher.md'] = textFile('# practice-teacher\n\n- 좋아하는 것: 따뜻한 코코아 ☕\n- 한마디: 여러분의 첫 PR 을 기다리고 있어요!\n');
  r.commits.push({ id: newId(w), msg: 'Initial commit', by: TEACHER, t: -86400 * 3, changes: [{ op: 'add', path: 'README.md' }] });
  r.commits.push({ id: newId(w), msg: '방명록 안내와 예시 파일 넣기', by: TEACHER, t: -86400 * 3 + 600, changes: [{ op: 'add', path: 'students/practice-teacher.md' }] });
  for (const [n, who, like] of [[1, 'classmate-b', '떡볶이 🌶'], [2, 'classmate-c', '고양이 🐱']]) {
    const path = `students/${who}.md`;
    r.files[path] = textFile(`# ${who}\n\n- 좋아하는 것: ${like}\n- 한마디: 반가워요!\n`);
    const c = { id: newId(w), msg: `${who} 소개 파일 추가`, by: who, t: -86400 * 2 + n * 3600, changes: [{ op: 'add', path }] };
    const m = { id: newId(w), msg: `Merge pull request #${n} from ${who}/main`, by: TEACHER, t: c.t + 1800, changes: [{ op: 'add', path }], merge: true };
    r.commits.push(c, m);
    r.pulls.push({ num: n, title: `${who} 소개 파일 추가`, body: '', from: `${who}/${GUESTBOOK}`, by: who, state: 'merged', t: c.t + 60, commits: [c.id], changes: [{ op: 'add', path }], events: [{ type: 'merged', by: TEACHER, t: m.t }] });
  }
  r.nextNum = 3;
}

export const GUESTBOOK_README = `# 🎈 우리 반 방명록

깃허브에서 **포크(Fork)** 와 **Pull Request** 를 연습하는 저장소입니다.

## 참여하는 법
1. 오른쪽 위 **Fork** 를 눌러 내 계정으로 복사합니다.
2. 내 포크의 \`students\` 폴더에 \`내아이디.md\` 파일을 새로 만듭니다.
3. **Contribute → Open pull request** 로 PR 을 보냅니다.

> [!IMPORTANT]
> 이 README 와 다른 친구의 파일은 고치지 마세요. 내 파일 **하나만** 새로 만들어야
> 여러 명이 한꺼번에 보내도 서로 부딪치지(충돌하지) 않습니다.

## 예시
\`students/practice-teacher.md\` 를 열어 보세요.
`;

export function textFile(content) {
  return { kind: 'text', content: String(content), size: byteLen(content) };
}

// ───────────── 저장 기록(커밋) ─────────────
/**
 * 바뀐 것을 저장소에 적용하고 커밋 하나를 남긴다.
 * changes: [{op:'add'|'edit'|'delete'|'rename', path, from?, file?}]
 */
export function commit(w, repo, msg, changes, by = w.me, extra = {}) {
  for (const ch of changes) {
    if (ch.op === 'delete') delete repo.files[ch.path];
    else if (ch.op === 'rename') {
      const f = ch.file || repo.files[ch.from];
      delete repo.files[ch.from];
      repo.files[ch.path] = f;
    } else repo.files[ch.path] = ch.file;
  }
  const c = {
    id: newId(w), msg: String(msg || '').trim() || 'Update', by, t: w.t,
    changes: changes.map((ch) => ({ op: ch.op, path: ch.path, ...(ch.from ? { from: ch.from } : {}) })),
    ...extra,
  };
  repo.commits.push(c);
  if (repo.pages.on) startRun(w, repo, c);
  reviewOpenPullsFor(w, repo);
  return c;
}

export function lastCommit(repo) { return repo.commits[repo.commits.length - 1] || null; }

/** 어떤 파일·폴더를 마지막으로 바꾼 커밋 */
export function lastCommitFor(repo, path, isDir = false) {
  for (let i = repo.commits.length - 1; i >= 0; i--) {
    const c = repo.commits[i];
    if (c.changes.some((ch) => (isDir ? (ch.path || '').startsWith(path + '/') || (ch.from || '').startsWith(path + '/') : ch.path === path))) return c;
  }
  return lastCommit(repo);
}

// ───────────── 저장소 만들기 · 바꾸기 ─────────────
export function createRepo(w, { name, desc = '', visibility = 'public', readme = false, license = '', owner = w.me }) {
  const n = normalizeRepoName(name);
  if (n.error) return { ok: false, error: n.error };
  if (getRepo(w, owner, n.name)) return { ok: false, error: 'exists', name: n.name };
  const r = putRepo(w, blankRepo(w, owner, n.name, { desc: String(desc).trim(), visibility }));
  const first = [];
  if (readme) {
    // 깃허브가 넣어 주는 README — 제목은 저장소 이름, 그 아래 설명
    const body = `# ${n.name}\n${r.desc ? r.desc + '\n' : ''}`;
    first.push({ op: 'add', path: 'README.md', file: textFile(body) });
  }
  if (license) first.push({ op: 'add', path: 'LICENSE', file: textFile(license) });
  if (first.length) commit(w, r, 'Initial commit', first, owner);
  // 첫 연습 저장소가 「연습 화면이 대신 차려 준 것(auto)」 이면, 학생이 직접 만든 저장소로 바꿔 쓴다
  const cur = w.mainRepo && w.repos[w.mainRepo];
  if (owner === w.me && (!cur || cur.auto) && lower(n.name) !== lower(w.me) && lower(n.name) !== `${lower(w.me)}.github.io`) w.mainRepo = keyOf(r);
  return { ok: true, repo: r, name: n.name };
}

export function renameRepo(w, repo, newName) {
  const n = normalizeRepoName(newName);
  if (n.error) return { ok: false, error: n.error };
  if (n.name === repo.name) return { ok: false, error: 'same' };
  const clash = getRepo(w, repo.owner, n.name);
  if (clash && clash !== repo) return { ok: false, error: 'exists' };
  const oldKey = keyOf(repo);
  delete w.repos[oldKey];
  repo.oldNames = [...(repo.oldNames || []), repo.name];
  repo.name = n.name;
  putRepo(w, repo);
  if (w.mainRepo === oldKey) w.mainRepo = keyOf(repo);
  if (w.finalRepo === oldKey) w.finalRepo = keyOf(repo);
  // 포크 관계·PR 의 주소도 새 이름으로
  for (const r of Object.values(w.repos)) {
    if (r.forkOf === oldKey) r.forkOf = keyOf(repo);
    for (const p of r.pulls) if (p.from === oldKey) p.from = keyOf(repo);
  }
  return { ok: true, name: n.name };
}

/** 공개 범위 바꾸기 — 별이 사라지고, 무료 계정에서 비공개가 되면 Pages 사이트가 내려간다 */
export function setVisibility(w, repo, vis) {
  if (repo.visibility === vis) return { ok: false, error: 'same' };
  repo.visibility = vis;
  repo.stars = 0;
  let pagesOff = false;
  if (vis === 'private' && repo.pages.on) {
    repo.pages = { ...repo.pages, on: false, live: null, liveAt: null, liveCommit: null, branch: 'main' };
    pagesOff = true;
  }
  return { ok: true, pagesOff };
}

/** 저장소 지우기 — 되돌릴 수 없다. 포크한 저장소들은 남는다 */
export function deleteRepo(w, repo) {
  const k = keyOf(repo);
  delete w.repos[k];
  if (w.mainRepo === k) w.mainRepo = null;
  if (w.finalRepo === k) w.finalRepo = null;
  for (const r of Object.values(w.repos)) if (r.forkOf === k) r.forkOf = null;
  return { ok: true };
}

export function setAbout(repo, { desc, website }) {
  if (desc !== undefined) repo.desc = String(desc).trim();
  if (website !== undefined) repo.website = String(website).trim();
}

// ───────────── 파일 ─────────────
/** 폴더 안 목록 — 폴더 먼저, 그다음 파일, 이름 순 */
export function listDir(repo, dir = '') {
  const d = cleanPath(dir);
  const prefix = d ? d + '/' : '';
  const dirs = new Set();
  const files = [];
  for (const p of Object.keys(repo.files)) {
    if (!p.startsWith(prefix)) continue;
    const rest = p.slice(prefix.length);
    const slash = rest.indexOf('/');
    if (slash >= 0) dirs.add(rest.slice(0, slash));
    else files.push(rest);
  }
  const cmp = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });
  return [
    ...[...dirs].sort(cmp).map((name) => ({ name, type: 'dir', path: prefix + name })),
    ...files.sort(cmp).map((name) => ({ name, type: 'file', path: prefix + name })),
  ];
}

export const isDir = (repo, path) => !!path && Object.keys(repo.files).some((p) => p.startsWith(cleanPath(path) + '/'));

/**
 * 브라우저로 파일 올리기.
 * files: [{path, content, kind, size}] — path 는 폴더째 끌어 놓으면 「폴더/파일」 꼴이다.
 */
export function upload(w, repo, dir, files, msg) {
  if (!files.length) return { ok: false, error: 'nofiles' };
  if (files.length > MAX_FILES) return { ok: false, error: 'toomany' };
  const big = files.find((f) => (f.size || 0) > MAX_FILE);
  if (big) return { ok: false, error: 'toobig', file: big.path };
  const d = cleanPath(dir);
  const changes = files.map((f) => {
    const path = cleanPath((d ? d + '/' : '') + f.path);
    return { op: repo.files[path] ? 'edit' : 'add', path, file: { kind: f.kind || 'text', content: f.content ?? '', size: f.size ?? byteLen(f.content) } };
  });
  const c = commit(w, repo, msg || 'Add files via upload', changes);
  return { ok: true, commit: c, paths: changes.map((x) => x.path) };
}

export function createFile(w, repo, path, content, msg) {
  const p = cleanPath(path);
  if (!p || /\/$/.test(String(path).trim())) return { ok: false, error: 'noname' };
  if (repo.files[p]) return { ok: false, error: 'exists' };
  if (isDir(repo, p)) return { ok: false, error: 'isdir' };
  const c = commit(w, repo, msg || `Create ${p.split('/').pop()}`, [{ op: 'add', path: p, file: textFile(content) }]);
  return { ok: true, commit: c, path: p };
}

/** 파일 고치기 — 이름 칸을 바꾸면 이름 바꾸기·옮기기가 된다 */
export function editFile(w, repo, path, newPath, content, msg) {
  const from = cleanPath(path);
  const to = cleanPath(newPath || from);
  if (!repo.files[from]) return { ok: false, error: 'nofile' };
  if (!to) return { ok: false, error: 'noname' };
  const old = repo.files[from];
  const file = old.kind === 'text' ? textFile(content) : old;
  if (to !== from) {
    if (repo.files[to]) return { ok: false, error: 'exists' };
    const c = commit(w, repo, msg || `Rename ${from.split('/').pop()} to ${to.split('/').pop()}`, [{ op: 'rename', from, path: to, file }]);
    return { ok: true, commit: c, path: to };
  }
  if (old.kind === 'text' && old.content === file.content) return { ok: false, error: 'nochange' };
  const c = commit(w, repo, msg || `Update ${to.split('/').pop()}`, [{ op: 'edit', path: to, file }]);
  return { ok: true, commit: c, path: to };
}

export function deleteFile(w, repo, path, msg) {
  const p = cleanPath(path);
  if (!repo.files[p]) return { ok: false, error: 'nofile' };
  const c = commit(w, repo, msg || `Delete ${p.split('/').pop()}`, [{ op: 'delete', path: p }]);
  return { ok: true, commit: c };
}

export function deleteDir(w, repo, dir, msg) {
  const d = cleanPath(dir);
  const paths = Object.keys(repo.files).filter((p) => p.startsWith(d + '/'));
  if (!paths.length) return { ok: false, error: 'nodir' };
  const c = commit(w, repo, msg || `Delete ${d} directory`, paths.map((path) => ({ op: 'delete', path })));
  return { ok: true, commit: c, count: paths.length };
}

/** 파일 하나의 기록(바뀐 차례대로, 최근 것이 앞) */
export function fileHistory(repo, path) {
  return repo.commits.filter((c) => c.changes.some((ch) => ch.path === path || ch.from === path)).reverse();
}

// ───────────── Pages ─────────────
export function pagesUrl(repo) {
  const host = `${lower(repo.owner)}.github.io`;
  if (lower(repo.name) === host) return `https://${host}/`;
  return `https://${host}/${repo.name}/`;
}

/** Pages 켜기·끄기 — branch 를 null 로 주면 끈다 */
export function setPages(w, repo, { branch = 'main', folder = '/' } = {}) {
  if (repo.visibility === 'private') return { ok: false, error: 'private' };
  if (!branch) {
    repo.pages = { ...repo.pages, on: false, live: null, liveAt: null, liveCommit: null };
    return { ok: true, off: true };
  }
  const was = repo.pages.on;
  repo.pages = { ...repo.pages, on: true, branch, folder, since: was ? repo.pages.since : w.t };
  const c = lastCommit(repo);
  if (!c) return { ok: true, empty: true };
  if (!was || repo.pages.folder !== folder || !repo.runs.length) startRun(w, repo, c);
  return { ok: true };
}

const JOB_PLAN = [['build', 19], ['report-build-status', 5], ['deploy', 12]];
const QUEUE_SEC = 3;

/** Actions 실행 하나를 만든다 (pages build and deployment) */
export function startRun(w, repo, c) {
  repo.runSeq = (repo.runSeq || 0) + 1;
  const jitter = (repo.runSeq * 7) % 9; // 실행마다 몇 초씩 다르게
  const run = {
    id: newId(w).slice(0, 10), num: repo.runSeq, title: 'pages build and deployment', commit: { id: c.id, msg: c.msg },
    by: c.by, branch: repo.pages.branch, created: w.t, status: 'queued', conclusion: null,
    jobs: JOB_PLAN.map(([name, dur], k) => ({ name, dur: dur + (k === 0 ? jitter : 0), status: 'queued', conclusion: null, started: null, finished: null })),
    snap: clone(repo.files), folder: repo.pages.folder, error: null,
  };
  repo.runs.unshift(run);
  return run;
}

/** Liquid 가 아는 명령들 — 이 밖의 {% 이름 %} 이 .md 파일에 있으면 빌드가 실패한다 */
const LIQUID_TAGS = new Set(('if elsif else endif unless endunless for endfor case when endcase assign capture endcapture comment endcomment '
  + 'raw endraw include include_relative highlight endhighlight link post_url cycle increment decrement break continue '
  + 'tablerow endtablerow liquid echo render seo feed_meta').split(' '));

/** Jekyll 이 읽다 막히는 곳을 찾는다 — 없으면 null */
export function findBuildError(files, folder = '/') {
  const prefix = folder === '/docs' ? 'docs/' : '';
  for (const [path, f] of Object.entries(files)) {
    if (!path.startsWith(prefix) || f.kind !== 'text' || !/\.(md|markdown)$/i.test(path)) continue;
    const lines = String(f.content).split('\n');
    let inRaw = false;
    for (let i = 0; i < lines.length; i++) {
      for (const m of lines[i].matchAll(/\{%-?\s*([^\s%}-]+)/g)) {
        const tag = m[1];
        if (tag === 'raw') { inRaw = true; continue; }
        if (tag === 'endraw') { inRaw = false; continue; }
        if (inRaw) continue;
        if (!LIQUID_TAGS.has(tag)) return { path, line: i + 1, tag };
      }
    }
  }
  return null;
}

/** 시간을 흘려보낸다 — 실행이 진행되고, 예약해 둔 일(선생님의 답 등)이 일어난다 */
export function tick(w, dt = 1) {
  const end = w.t + dt;
  // 1초씩 나아가며 처리한다(한 번에 많이 흘려도 차례가 어긋나지 않게)
  while (w.t < end) {
    w.t = Math.min(end, w.t + 1);
    for (const repo of Object.values(w.repos)) for (const run of repo.runs) if (run.status !== 'completed') stepRun(w, repo, run);
    runTimers(w);
  }
}

function stepRun(w, repo, run) {
  const t = w.t;
  if (run.status === 'queued') {
    if (t - run.created < QUEUE_SEC) return;
    run.status = 'in_progress';
  }
  // 지금 돌아야 할 작업
  let cursor = run.created + QUEUE_SEC;
  for (const job of run.jobs) {
    if (job.status === 'completed') { cursor = job.finished; continue; }
    if (job.status === 'skipped') continue;
    if (job.status === 'queued') { job.status = 'in_progress'; job.started = cursor; }
    if (t < job.started + job.dur) return; // 아직 도는 중
    job.status = 'completed';
    job.finished = job.started + job.dur;
    cursor = job.finished;
    if (job.name === 'build') {
      const err = findBuildError(run.snap, run.folder);
      if (err) {
        job.conclusion = 'failure';
        run.error = err;
        for (const other of run.jobs) if (other !== job) { other.status = 'skipped'; other.conclusion = 'skipped'; }
        finishRun(w, repo, run, 'failure');
        return;
      }
      job.conclusion = 'success';
    } else job.conclusion = 'success';
    if (job.name === 'deploy') {
      finishRun(w, repo, run, 'success');
      return;
    }
  }
}

function finishRun(w, repo, run, conclusion) {
  run.status = 'completed';
  run.conclusion = conclusion;
  run.finished = w.t;
  if (conclusion === 'success' && repo.pages.on) {
    // 더 늦게 만든 실행이 이미 올라갔으면 덮지 않는다
    if (!repo.pages.liveRun || repo.pages.liveRun <= run.num) {
      repo.pages.live = run.snap;
      repo.pages.liveAt = w.t;
      repo.pages.liveCommit = run.commit.id;
      repo.pages.liveRun = run.num;
      repo.pages.liveFolder = run.folder;
    }
  }
  // 다 쓴 사본은 버려 저장 용량을 아낀다. 실패한 실행은 남긴다 — 다시 돌리면 같은 파일로 또 실패해야 하니까
  if (conclusion === 'success') delete run.snap;
}

/** 다시 돌리기 — 같은 커밋으로 새 실행 */
export function rerun(w, repo, run) {
  // 진짜 깃허브처럼 그 커밋 그대로 다시 돌린다 — 원인을 고치지 않고 다시 돌리면 또 실패한다.
  const c = repo.commits.find((x) => x.id === run.commit.id) || lastCommit(repo);
  const r = startRun(w, repo, c);
  if (run.snap) r.snap = clone(run.snap); // 실패한 실행은 그때 파일 그대로 다시 돌린다 → 고치지 않았으면 또 실패
  r.rerunOf = run.num;
  return r;
}

export const runningRun = (repo) => repo.runs.find((r) => r.status !== 'completed') || null;
export const latestRun = (repo) => repo.runs[0] || null;

/**
 * Pages 주소 풀이 — 실제 깃허브 Pages 처럼 답한다.
 * 돌려주는 값 type: 'file' | 'readme' | 'redirect' | '404file' | '404site'
 */
export function resolveSite(w, host, path) {
  const h = lower(host);
  if (!h.endsWith('.github.io')) return { type: 'nohost' };
  const owner = h.slice(0, -'.github.io'.length);
  const raw = String(path || '/').split(/[?#]/)[0];
  let p;
  try { p = decodeURIComponent(raw); } catch { p = raw; }
  if (!p.startsWith('/')) p = '/' + p;
  const segs = p.split('/');
  const first = segs[1] || '';
  // 프로젝트 사이트: 저장소 이름은 대소문자까지 같아야 한다
  const proj = Object.values(w.repos).find((r) => lower(r.owner) === owner && r.name === first && lower(r.name) !== h && r.pages.on && r.pages.live);
  if (proj) {
    if (segs.length === 2) return { type: 'redirect', to: `/${first}/` };
    return serve(proj, segs.slice(2).join('/'), `/${first}/`);
  }
  const user = Object.values(w.repos).find((r) => lower(r.owner) === owner && lower(r.name) === h && r.pages.on && r.pages.live);
  if (user) return serve(user, p.slice(1), '/');
  return { type: '404site' };
}

function serve(repo, sub, base) {
  const files = repo.pages.live || {};
  const pre = repo.pages.liveFolder === '/docs' ? 'docs/' : '';
  const has = (q) => Object.prototype.hasOwnProperty.call(files, pre + q);
  const get = (q) => ({ type: 'file', repo, path: q, file: files[pre + q], base });
  if (sub === '' || sub.endsWith('/')) {
    if (has(sub + 'index.html')) return get(sub + 'index.html');
    if (has(sub + 'index.md')) return { type: 'readme', repo, path: sub + 'index.md', file: files[pre + sub + 'index.md'], base };
    if (sub === '' && has('README.md')) return { type: 'readme', repo, path: 'README.md', file: files[pre + 'README.md'], base };
    return { type: '404file', repo, base };
  }
  if (has(sub)) {
    // .md 는 Jekyll 이 .html 로 바꿔 올린다 — 그대로는 없다
    if (/\.md$/i.test(sub)) return { type: '404file', repo, base };
    return get(sub);
  }
  if (Object.keys(files).some((q) => q.startsWith(pre + sub + '/'))) return { type: 'redirect', to: base + sub + '/' };
  if (has(sub + '.html')) return get(sub + '.html');
  return { type: '404file', repo, base };
}

/** 프로필 README 저장소인가 — 아이디와 같은 이름 · 공개 · README.md 가 있어야 한다 */
export function profileReadme(w, owner) {
  const r = getRepo(w, owner, owner);
  if (!r || r.visibility !== 'public' || !r.files['README.md']) return null;
  return r.files['README.md'].content;
}

// ───────────── 포크와 Pull Request ─────────────
const idsOf = (repo) => new Set(repo.commits.map((c) => c.id));

export function fork(w, src, { name, desc } = {}) {
  const n = normalizeRepoName(name || src.name);
  if (n.error) return { ok: false, error: n.error };
  if (lower(src.owner) === lower(w.me)) return { ok: false, error: 'own' };
  const existing = Object.values(w.repos).find((r) => r.owner === w.me && r.forkOf === keyOf(src));
  if (existing) return { ok: false, error: 'already', repo: existing };
  if (getRepo(w, w.me, n.name)) return { ok: false, error: 'exists' };
  const r = putRepo(w, blankRepo(w, w.me, n.name, { desc: desc ?? src.desc }));
  r.files = clone(src.files);
  r.commits = clone(src.commits);
  r.forkOf = keyOf(src);
  r.base = clone(src.files); // 포크한 때의 원본 — 충돌을 가릴 때 쓴다
  src.forks = (src.forks || 0) + 1;
  return { ok: true, repo: r };
}

/** 포크가 원본보다 몇 커밋 앞서고 뒤처졌나 */
export function aheadBehind(w, forkRepo) {
  const up = forkRepo.forkOf && w.repos[forkRepo.forkOf];
  if (!up) return { ahead: 0, behind: 0, up: null };
  const mine = idsOf(forkRepo);
  const theirs = idsOf(up);
  return {
    ahead: forkRepo.commits.filter((c) => !theirs.has(c.id)).length,
    behind: up.commits.filter((c) => !mine.has(c.id)).length,
    up,
  };
}

/** 포크와 원본의 차이 — 포크 쪽에서 바뀐 파일들 */
export function forkChanges(w, forkRepo) {
  const up = w.repos[forkRepo.forkOf];
  if (!up) return [];
  const base = forkRepo.base || {};
  const paths = new Set([...Object.keys(forkRepo.files), ...Object.keys(base)]);
  const out = [];
  for (const p of [...paths].sort()) {
    const mine = forkRepo.files[p];
    const was = base[p];
    if (mine && !was) out.push({ op: 'add', path: p });
    else if (!mine && was) out.push({ op: 'delete', path: p });
    else if (mine && was && mine.content !== was.content) out.push({ op: 'edit', path: p });
  }
  // 원본에 이미 똑같이 들어가 있는 것은 빼기(받아들여진 뒤)
  return out.filter((ch) => {
    const u = up.files[ch.path];
    const m = forkRepo.files[ch.path];
    if (ch.op === 'delete') return !!u;
    return !u || !m || u.content !== m.content;
  });
}

/** 충돌이 나는가 — 같은 파일을 원본과 포크가 서로 다르게 바꿨으면 충돌 */
export function conflictsOf(w, forkRepo) {
  const up = w.repos[forkRepo.forkOf];
  if (!up) return [];
  const base = forkRepo.base || {};
  return forkChanges(w, forkRepo).map((ch) => ch.path).filter((p) => {
    const b = base[p]?.content;
    const u = up.files[p]?.content;
    const m = forkRepo.files[p]?.content;
    return u !== b && m !== b && u !== m;
  });
}

/** PR 보내기 — 포크에서 원본으로 */
export function openPull(w, forkRepo, { title, body = '' }) {
  const up = w.repos[forkRepo.forkOf];
  if (!up) return { ok: false, error: 'nofork' };
  const ab = aheadBehind(w, forkRepo);
  const changes = forkChanges(w, forkRepo);
  if (!ab.ahead || !changes.length) return { ok: false, error: 'nochange' };
  if (up.pulls.some((p) => p.state === 'open' && p.from === keyOf(forkRepo))) return { ok: false, error: 'already' };
  const pr = {
    num: up.nextNum++, title: String(title || '').trim() || lastCommit(forkRepo).msg, body: String(body || ''),
    from: keyOf(forkRepo), by: forkRepo.owner, state: 'open', t: w.t, events: [],
  };
  up.pulls.push(pr);
  if (up.owner === TEACHER) scheduleTeacherReview(w, up, pr);
  return { ok: true, pr, up };
}

/** 열린 PR 에 지금 들어 있는 커밋·바뀐 파일 (포크에 새로 저장하면 PR 에도 저절로 더해진다) */
export function pullDetail(w, up, pr) {
  const src = w.repos[pr.from];
  if (pr.state !== 'open' || !src) return { commits: pr.commits || [], changes: pr.changes || [], conflicts: [] };
  const theirs = idsOf(up);
  return {
    commits: src.commits.filter((c) => !theirs.has(c.id)).map((c) => c.id),
    changes: forkChanges(w, src),
    conflicts: conflictsOf(w, src),
  };
}

/** PR 받아들이기(Merge) */
export function mergePull(w, up, pr, by = up.owner) {
  if (pr.state !== 'open') return { ok: false, error: 'notopen' };
  const src = w.repos[pr.from];
  if (!src) return { ok: false, error: 'nofork' };
  const d = pullDetail(w, up, pr);
  if (d.conflicts.length) return { ok: false, error: 'conflict', paths: d.conflicts };
  const theirs = idsOf(up);
  const newCommits = src.commits.filter((c) => !theirs.has(c.id));
  // 받아들인 뒤에도 「Files changed」 를 보여 줄 수 있게 앞뒤 내용을 남겨 둔다
  const cut = (f) => (f && f.kind === 'text' ? String(f.content).slice(0, 20000) : '');
  pr.diffs = d.changes.map((ch) => ({ ...ch, before: cut(up.files[ch.path]), after: cut(src.files[ch.path]) }));
  for (const ch of d.changes) {
    if (ch.op === 'delete') delete up.files[ch.path];
    else up.files[ch.path] = clone(src.files[ch.path]);
  }
  up.commits.push(...clone(newCommits));
  const m = { id: newId(w), msg: `Merge pull request #${pr.num} from ${src.owner}/main`, by, t: w.t, changes: d.changes.map((ch) => ({ op: ch.op, path: ch.path })), merge: true, title: pr.title };
  up.commits.push(m);
  pr.state = 'merged';
  pr.commits = d.commits;
  pr.changes = d.changes;
  pr.events.push({ type: 'merged', by, t: w.t, commit: m.id });
  if (up.pages.on) startRun(w, up, m);
  return { ok: true, commit: m };
}

export function closePull(w, up, pr, by = up.owner) {
  if (pr.state !== 'open') return { ok: false };
  const d = pullDetail(w, up, pr);
  pr.commits = d.commits;
  pr.changes = d.changes;
  pr.state = 'closed';
  pr.events.push({ type: 'closed', by, t: w.t });
  return { ok: true };
}

/** 포크를 원본의 최신으로 (Sync fork → Update branch) */
export function syncFork(w, forkRepo) {
  const ab = aheadBehind(w, forkRepo);
  if (!ab.up) return { ok: false, error: 'nofork' };
  if (!ab.behind) return { ok: false, error: 'uptodate' };
  if (ab.ahead) {
    const conflicts = conflictsOf(w, forkRepo);
    if (conflicts.length) return { ok: false, error: 'conflict', paths: conflicts };
    // 내 것도 남기고 원본 것도 받아 오는 「합치는 커밋」
    const mine = idsOf(forkRepo);
    for (const [p, f] of Object.entries(ab.up.files)) {
      const b = forkRepo.base?.[p]?.content;
      if (forkRepo.files[p]?.content === b || !forkRepo.files[p]) forkRepo.files[p] = clone(f);
    }
    forkRepo.commits.push(...clone(ab.up.commits.filter((c) => !mine.has(c.id))));
    forkRepo.commits.push({ id: newId(w), msg: `Merge branch '${ab.up.owner}:main'`, by: w.me, t: w.t, changes: [], merge: true });
  } else {
    forkRepo.files = clone(ab.up.files);
    forkRepo.commits = clone(ab.up.commits);
  }
  forkRepo.base = clone(ab.up.files);
  if (forkRepo.pages.on) startRun(w, forkRepo, lastCommit(forkRepo));
  return { ok: true, count: ab.behind };
}

// ───────────── 예약해 둔 일 (가상 인물들의 움직임) ─────────────
function schedule(w, at, job) { w.timers.push({ at, ...job }); }

function runTimers(w) {
  const due = w.timers.filter((x) => x.at <= w.t);
  if (!due.length) return;
  w.timers = w.timers.filter((x) => x.at > w.t);
  for (const job of due) doJob(w, job);
}

/** 선생님(가상 인물)의 방명록 규칙 — students/ 아래 .md 파일 하나만 새로 만들었는가 */
export function guestbookCheck(w, up, pr) {
  const d = pullDetail(w, up, pr);
  if (d.conflicts.length) return { ok: false, why: 'conflict' };
  const bad = d.changes.filter((ch) => !(ch.op === 'add' && /^students\/[^/]+\.md$/i.test(ch.path)));
  if (bad.length) return { ok: false, why: 'otherfiles', paths: bad.map((b) => b.path) };
  if (!d.changes.length) return { ok: false, why: 'empty' };
  const f = w.repos[pr.from]?.files[d.changes[0].path];
  if (!f || !String(f.content).trim()) return { ok: false, why: 'blank' };
  return { ok: true };
}

function scheduleTeacherReview(w, up, pr) {
  schedule(w, w.t + 5, { do: 'teacherReview', repo: keyOf(up), num: pr.num });
}

/** 열린 PR 의 포크에 새 커밋이 생기면 선생님이 다시 본다 */
function reviewOpenPullsFor(w, repo) {
  if (!repo.forkOf) return;
  const up = w.repos[repo.forkOf];
  if (!up || up.owner !== TEACHER) return;
  for (const pr of up.pulls) {
    if (pr.state === 'open' && pr.from === keyOf(repo) && !w.timers.some((x) => x.do === 'teacherReview' && x.num === pr.num)) {
      scheduleTeacherReview(w, up, pr);
    }
  }
}

const TEACHER_SAY = {
  ok: '환영해요! 🎉 소개 파일을 잘 만들었네요. 방명록에 받아들일게요.',
  otherfiles: '보내 줘서 고마워요! 그런데 내 소개 파일 말고 다른 파일도 바뀌어 있어요. 포크에서 그 파일을 원래대로 되돌리거나, `students/내아이디.md` 하나만 새로 만들어 다시 저장해 주세요. 포크에 새로 저장하면 이 PR 에 저절로 더해져요.',
  blank: '파일은 잘 만들었는데 내용이 비어 있어요. 좋아하는 것과 한마디를 적어서 다시 저장해 줄래요?',
  conflict: '다른 친구가 먼저 같은 파일을 고쳐서 부딪쳤어요(충돌). 내 파일을 따로 만들면 이런 일이 없어요.',
  empty: '바뀐 파일이 없어요. 포크에서 파일을 만들고 저장했는지 확인해 주세요.',
};

function doJob(w, job) {
  const up = w.repos[job.repo];
  if (!up) return;
  const pr = up.pulls.find((p) => p.num === job.num);
  if (job.do === 'teacherReview' && pr && pr.state === 'open') {
    const res = guestbookCheck(w, up, pr);
    pr.events.push({ type: 'comment', by: TEACHER, t: w.t, text: TEACHER_SAY[res.ok ? 'ok' : res.why] });
    if (res.ok) schedule(w, w.t + 4, { do: 'teacherMerge', repo: job.repo, num: job.num });
  } else if (job.do === 'teacherMerge' && pr && pr.state === 'open') {
    if (guestbookCheck(w, up, pr).ok) {
      mergePull(w, up, pr, TEACHER);
      // 그사이 다른 반 친구 둘의 PR 도 받아들여진다 → 내 포크가 「뒤처짐」이 되어 Sync fork 를 배운다
      schedule(w, w.t + 6, { do: 'classmates', repo: job.repo });
    }
  } else if (job.do === 'classmates') {
    for (const who of ['classmate-d', 'classmate-e']) {
      const path = `students/${who}.md`;
      if (up.files[path]) continue;
      up.files[path] = textFile(`# ${who}\n\n- 좋아하는 것: ${who === 'classmate-d' ? '축구 ⚽' : '그림 그리기 🎨'}\n- 한마디: 잘 부탁해!\n`);
      const c = { id: newId(w), msg: `${who} 소개 파일 추가`, by: who, t: w.t, changes: [{ op: 'add', path }] };
      const num = up.nextNum++;
      const m = { id: newId(w), msg: `Merge pull request #${num} from ${who}/main`, by: TEACHER, t: w.t, changes: [{ op: 'add', path }], merge: true };
      up.commits.push(c, m);
      up.pulls.push({ num, title: `${who} 소개 파일 추가`, body: '', from: `${who}/${GUESTBOOK}`, by: who, state: 'merged', t: w.t, commits: [c.id], changes: [{ op: 'add', path }], events: [{ type: 'merged', by: TEACHER, t: w.t }] });
    }
  }
}

/** 반 친구(가상 인물)가 내 저장소에 PR 을 보낸다 — 「PR 받는 쪽」 연습 */
export function friendSendsPull(w, repo) {
  if (repo.pulls.some((p) => p.by === FRIEND && p.state === 'open')) return { ok: false, error: 'already' };
  let fr = getRepo(w, FRIEND, repo.name);
  if (fr && fr.forkOf !== keyOf(repo)) return { ok: false, error: 'exists' };
  if (!fr) {
    fr = putRepo(w, blankRepo(w, FRIEND, repo.name, { desc: repo.desc }));
    fr.forkOf = keyOf(repo);
  }
  fr.files = clone(repo.files);
  fr.commits = clone(repo.commits);
  fr.base = clone(repo.files);
  const readme = fr.files['README.md'];
  const add = '\n\n---\n👋 classmate-a 다녀감! 웹페이지 멋져요.\n';
  const change = readme
    ? { op: 'edit', path: 'README.md', file: textFile(readme.content.replace(/\s*$/, '') + add) }
    : { op: 'add', path: 'README.md', file: textFile(`# ${repo.name}\n${add}`) };
  commit(w, fr, 'README 에 방문 인사 남기기', [change], FRIEND);
  const pr = {
    num: repo.nextNum++, title: 'README 에 방문 인사 남기기', body: '안녕! 네 저장소 구경하다가 README 에 인사를 남겼어. 받아 줄래? 😊',
    from: keyOf(fr), by: FRIEND, state: 'open', t: w.t, events: [],
  };
  repo.pulls.push(pr);
  return { ok: true, pr };
}

// ───────────── 앞 단원을 건너뛴 학생을 위한 준비 ─────────────
export const SAMPLE_INDEX = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <title>나의 첫 웹페이지</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>🌱 나의 첫 웹페이지</h1>
  <p>깃허브 Pages 로 세상에 공개한 첫 페이지입니다.</p>
  <button id="btn">눌러 보세요</button>
  <p id="count">0번 눌렀어요</p>
  <script src="script.js"></script>
</body>
</html>
`;
export const SAMPLE_CSS = `body { font-family: sans-serif; text-align: center; background: #f3f8ff; padding: 40px; }
h1 { color: #2f6f4f; }
button { font-size: 20px; padding: 10px 24px; border-radius: 12px; border: 0; background: #2f6f4f; color: #fff; cursor: pointer; }
`;
export const SAMPLE_JS = `let n = 0;
document.getElementById('btn').addEventListener('click', () => {
  n += 1;
  document.getElementById('count').textContent = n + '번 눌렀어요';
});
`;

/**
 * 단원을 건너뛰고 온 학생에게 필요한 만큼 차려 준다.
 * need: 'repo' | 'files' | 'pages'
 */
export function prepare(w, need) {
  let r = w.mainRepo && w.repos[w.mainRepo];
  if (!r) {
    // 1단원에서 학생이 만들 이름(my-first-web)과 겹치지 않게 짓는다
    let name = 'practice-web';
    for (let k = 2; getRepo(w, w.me, name); k++) name = `practice-web-${k}`;
    r = createRepo(w, { name, desc: '연습 화면이 차려 준 연습용 저장소', visibility: 'public', readme: true }).repo;
    r.auto = true;
    w.mainRepo = keyOf(r);
  }
  if (r.visibility !== 'public' && need === 'pages') setVisibility(w, r, 'public');
  if ((need === 'files' || need === 'pages') && !r.files['index.html']) {
    upload(w, r, '', [
      { path: 'index.html', content: SAMPLE_INDEX }, { path: 'style.css', content: SAMPLE_CSS }, { path: 'script.js', content: SAMPLE_JS },
    ].map((f) => ({ ...f, kind: 'text', size: byteLen(f.content) })), '연습 준비: 웹페이지 파일 올리기');
  }
  if (need === 'pages' && !r.pages.on) {
    setPages(w, r, { branch: 'main', folder: '/' });
    tick(w, 60);
  }
  return r;
}
