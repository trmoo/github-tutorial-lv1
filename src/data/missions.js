/*!
 * 깃허브 첫걸음 Lv.1 — 단원별 연습 미션
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 미션 한 단계 = { text, target(반짝일 곳), hint, done(c) }.
 * done(c) 는 연습 화면의 상태와 방금 일어난 일로 「해냈는가」를 가린다.
 *   c.w 세상 · c.route 지금 쪽 · c.ev 방금 일 · c.main 연습 저장소 · c.draft(주소, 열쇠) 쓰던 칸
 * ask 가 있는 단계는 미션 판에서 고르는 문제를 풀어야 넘어간다.
 * action 이 있는 단계는 미션 판의 단추로 일을 일으킨다(친구가 PR 보내기 등).
 */
import {
  getRepo, lastCommit, latestRun, findBuildError, profileReadme, aheadBehind, pagesUrl, friendSendsPull,
  normalizeRepoName, TEACHER, GUESTBOOK, FRIEND, keyOf,
} from '../sim/world.js';

const low = (s) => String(s || '').toLowerCase();
const inRepo = (c, r) => !!r && low(c.route.owner) === low(r.owner) && low(c.route.repo) === low(r.name);
const at = (c, kind, r) => c.route.kind === kind && (!r || inRepo(c, r));
const guestbook = (c) => getRepo(c.w, TEACHER, GUESTBOOK);
const myFork = (c) => Object.values(c.w.repos).find((r) => r.owner === c.w.me && r.forkOf === `${TEACHER}/${GUESTBOOK}`);
const myFile = (c) => `students/${c.w.me}.md`;

/** 마지막 미션(혼자 모드)에서 새로 만든 저장소 — 그 화면에서 만든 것만 센다(이름을 바꿔도 따라간다) */
export function finalRepo(w) {
  if (!w.flags.finalBorn) return null;
  return Object.values(w.repos).find((r) => r.owner === w.me && r.born === w.flags.finalBorn) || null;
}

/** 1단원: 학생이 직접 만든 연습 저장소(연습 화면이 대신 차려 준 것은 빼고) */
const own = (c) => (c.main && !c.main.auto ? c.main : null);

export const MISSIONS = {
  // ───────── 0. 둘러보기 ─────────
  u0: {
    title: '깃허브 저장소 둘러보기',
    start: () => `github.com/${TEACHER}/${GUESTBOOK}`,
    intro: '선생님(가상 인물)이 만든 「방명록」 저장소를 구경하며 화면의 이름을 익혀요.',
    steps: [
      { text: '파일 목록에서 **students** 폴더를 눌러 열어 보세요.', target: ['file-students'], hint: '가운데 표에서 📁 students 를 누르세요.', done: (c) => at(c, 'code', guestbook(c)) && c.route.dir === 'students' },
      { text: '**practice-teacher.md** 파일을 눌러 내용을 보세요.', target: ['file-students/practice-teacher.md'], hint: '폴더 안의 📄 파일 이름을 누르면 내용이 열려요.', done: (c) => at(c, 'blob', guestbook(c)) && /practice-teacher\.md$/.test(c.route.path || '') },
      { text: '저장소 이름 **class-guestbook** 을 눌러 첫 화면으로 돌아가세요.', target: ['repo-name'], hint: '화면 위쪽 practice-teacher / class-guestbook 에서 오른쪽 이름을 누르세요.', done: (c) => at(c, 'code', guestbook(c)) && !c.route.dir },
      { text: '**History** 를 눌러 저장 기록(커밋)을 보세요. 누가 언제 무엇을 바꿨는지 쌓여 있어요.', target: ['history-btn'], hint: '파일 목록 바로 위 회색 줄 오른쪽의 🕘 History 단추예요.', done: (c) => at(c, 'commits', guestbook(c)) },
      { text: '**Pull requests** 탭을 열어 보세요. 반 친구들이 보낸 제안서(PR)가 있어요.', target: ['tab-pulls'], hint: '저장소 이름 아래 탭 줄에서 Pull requests 를 누르세요. 「Closed」 를 누르면 받아들여진 PR 이 보여요.', done: (c) => (at(c, 'pulls', guestbook(c)) || at(c, 'pull', guestbook(c))) },
      { text: '오른쪽 위 동그라미(내 연습용 아이디)를 눌러 **내 프로필**을 열어 보세요.', target: ['avatar'], hint: '검은 머리줄 맨 오른쪽 동그라미예요.', done: (c) => c.route.kind === 'profile' && low(c.route.owner) === low(c.w.me) },
      { text: '왼쪽 위 **🧪 연습용 깃허브** 를 눌러 첫 화면(대시보드)으로 가세요.', target: ['home'], hint: '진짜 깃허브에서는 이 자리에 고양이 모양 로고가 있어요. 누르면 언제든 첫 화면으로 와요.', done: (c) => c.route.kind === 'home' },
    ],
    finish: '깃허브 화면의 큰 길을 모두 둘러봤어요! 이제 내 저장소를 만들 차례예요.',
  },

  // ───────── 1. 저장소 만들기 ─────────
  u1: {
    title: '나의 첫 저장소 만들기',
    start: () => 'github.com',
    intro: '대시보드에서 시작해 웹페이지를 담을 저장소 my-first-web 을 만들어요.',
    steps: [
      { text: '초록색 **New** 단추(또는 오른쪽 위 **+ → New repository**)를 누르세요.', target: ['new-repo-btn', 'plus', 'plus-newrepo'], hint: '왼쪽 「Top repositories」 옆 초록 단추예요.', done: (c) => c.route.kind === 'newrepo' || !!own(c) },
      {
        text: '**Repository name** 칸에 `my first web` 을 띄어쓰기까지 그대로 쳐 보세요. 아래에 무엇이 나타나나요?', target: ['repo-name-input'],
        hint: '띄어쓰기는 저장소 이름에 쓸 수 없어서 - 로 바뀐다고 알려 줘요. 그대로 my-first-web 으로 만들어져요.',
        done: (c) => !!own(c) || (c.route.kind === 'newrepo' && (normalizeRepoName(c.draft('github.com/new', 'newrepo')?.name || '').name || '').toLowerCase() === 'my-first-web'),
      },
      {
        text: '공개 범위가 **Public** 인지 확인하고, **Add README** 를 **On** 으로 켜세요.', target: ['visibility-select', 'readme-toggle'],
        hint: 'README 를 켜 두면 저장소 첫 화면이 비지 않아요. Public 이어야 나중에 무료로 웹사이트(Pages)를 열 수 있어요.',
        done: (c) => !!own(c) || (c.draft('github.com/new', 'newrepo')?.readme === true && c.draft('github.com/new', 'newrepo')?.visibility === 'public'),
      },
      { text: '맨 아래 **Create repository** 를 누르세요.', target: ['create-repo-btn'], hint: '초록 단추를 누르면 저장소가 만들어지고 그 첫 화면으로 가요.', done: (c) => !!own(c) },
      {
        text: '만든 저장소 첫 화면에서 **README** 상자를 찾아보세요. 제목이 저장소 이름이에요.', target: ['readme-box'],
        hint: 'README 를 안 켜고 만들었다면: Add file → Create new file 로 README.md 를 만들면 돼요.',
        done: (c) => !!own(c) && !!own(c).files['README.md'] && at(c, 'code', own(c)),
      },
      { text: '🧪 연습용 깃허브(왼쪽 위)를 눌러 대시보드의 **Top repositories** 에 새 저장소가 생긴 것을 확인하세요.', target: ['home'], hint: '왼쪽 목록에 내아이디/my-first-web 이 보이면 성공!', done: (c) => c.route.kind === 'home' && !!own(c) },
    ],
    finish: '저장소가 생겼어요! 주소는 github.com/내아이디/저장소이름 꼴이에요.',
  },

  // ───────── 2. 이름 바꾸기 · 공개 범위 ─────────
  u2: {
    title: '이름 바꾸기와 공개 범위 바꾸기',
    need: 'repo',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) : ''}`,
    intro: '설정(Settings)에서 저장소 이름을 바꾸고, 공개(Public) ↔ 비공개(Private) 를 바꿔 봐요.',
    steps: [
      { text: '내 저장소의 **Settings** 탭을 여세요.', target: ['tab-settings'], hint: '저장소 이름 아래 탭 줄 맨 오른쪽이에요. 저장소 주인에게만 보여요.', done: (c) => at(c, 'settings', c.main) },
      {
        text: '**Repository name** 을 `my-web` 으로 고치고 **Rename** 을 누르세요.', target: ['rename-input', 'rename-btn'],
        hint: '이름을 고치면 저장소 주소도 함께 바뀌어요. 주소창을 잘 보세요!', done: (c) => c.main && (c.main.oldNames || []).length > 0,
      },
      {
        text: '주소창에 **예전 이름**의 주소(…/my-first-web)를 직접 쳐서 Enter 를 눌러 보세요. 어디로 가나요?', target: ['address'],
        hint: '주소창을 누르고 끝의 저장소 이름만 예전 것으로 고쳐 Enter. 깃허브는 저장소 주소는 새 이름으로 넘겨줘요. (단, Pages 웹사이트 주소는 넘겨주지 않아요 — 5단원!)',
        done: (c) => c.ev && c.ev.type === 'typed-url' && c.main && (c.main.oldNames || []).some((n) => low(c.ev.url).includes('/' + low(n))),
      },
      { text: '다시 Settings 에서 맨 아래 **Danger Zone → Change visibility → Change to private** 를 누르세요.', target: ['tab-settings', 'change-visibility', 'vis-to-private'], hint: 'Danger Zone(위험 구역)은 빨간 테두리 상자예요. 되돌리기 어려운 것들이 모여 있어요.', done: (c) => (c.ev && c.ev.type === 'visDialog' && c.ev.to === 'private') || (c.main && c.main.visibility === 'private') },
      {
        text: '바뀌는 점(별이 사라짐, Pages 가 내려감)을 읽고 → **I have read and understand these effects** → 저장소 이름을 똑같이 적고 → **Make this repository private**.', target: ['understand-effects', 'confirm-name', 'make-vis'],
        hint: '확인 칸에는 내아이디/저장소이름 을 그대로 적어요. 실수로 누르는 것을 막는 장치예요.', done: (c) => c.main && c.main.visibility === 'private',
      },
      { text: '저장소 이름 옆 배지가 **Private** 로 바뀐 것을 확인하고, 같은 방법으로 다시 **Public** 으로 되돌리세요.', target: ['change-visibility', 'vis-to-public', 'understand-effects', 'confirm-name', 'make-vis'], hint: '5단원에서 Pages 를 켜려면 공개 저장소여야 해요.', done: (c) => c.main && c.main.visibility === 'public' },
    ],
    finish: '이름과 공개 범위는 Settings 에서 바꿔요. 위험한 일은 Danger Zone 에 모여 있고, 확인 단계를 거쳐요.',
  },

  // ───────── 3. 파일 올리기 ─────────
  u3: {
    title: '웹페이지 파일 올리기',
    need: 'repo',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) : ''}`,
    intro: '내 컴퓨터(또는 연습용 꾸러미)의 웹페이지 파일을 저장소에 올리고, 고치고, 기록을 봐요.',
    steps: [
      { text: '**Add file ▾ → Upload files** 를 누르세요.', target: ['add-file', 'menu-upload'], hint: '파일 목록 위 오른쪽 「Add file」 단추를 누르면 메뉴가 펼쳐져요.', done: (c) => at(c, 'upload', c.main) || (c.main && c.main.files['index.html']) },
      {
        text: '「연습용 파일 꾸러미」의 **index.html · style.css · script.js** 를 위 상자로 끌어다 놓으세요. (내 컴퓨터의 파일을 놓아도 돼요 — 첫 화면 파일 이름은 꼭 index.html!)', target: ['tray-index', 'tray-css', 'tray-js', 'dropzone'],
        hint: '꾸러미 카드를 눌러도 들어가요. 📁 my-web 폴더는 지금은 넣지 마세요(나중에 함정 체험!).',
        done: (c) => (c.main && c.main.files['index.html']) || (c.draft(`github.com/${c.main ? keyOf(c.main) : ''}/upload/main`, 'upload')?.files || []).some((f) => f.path === 'index.html'),
      },
      {
        text: '**커밋 메시지** 칸에 무엇을 했는지 적고(예: `첫 화면 올리기`) **Commit changes** 를 누르세요.', target: ['upload-msg', 'upload-commit'],
        hint: '비워 두면 「Add files via upload」 로 저장돼요. 나중에 기록을 볼 때 알아보기 쉽게 직접 적는 습관을 들여요.',
        done: (c) => c.main && !!c.main.files['index.html'],
      },
      { text: '파일 목록에서 **index.html** 을 눌러 내용을 보세요.', target: ['file-index.html'], hint: '올린 파일을 누르면 내용이 열려요.', done: (c) => at(c, 'blob', c.main) && c.route.path === 'index.html' },
      {
        text: '✏️ (**Edit file**)를 눌러 `<h1>` 줄의 글을 바꾸고 → **Commit changes...** → 메시지를 적고 → **Commit changes**.', target: ['edit-pencil', 'commit-open', 'commit-msg', 'commit-confirm'],
        hint: '예: 🌱 나의 첫 웹페이지 → 🚀 우리 반 웹페이지. 내 실명은 쓰지 말아요(공개 저장소!).',
        done: (c) => c.ev && c.ev.type === 'editFile' && /index\.html$/.test(c.ev.path || ''),
      },
      { text: '🕘 **History** 를 눌러 저장 기록이 쌓인 것을 확인하세요.', target: ['history-btn'], hint: '맨 위가 가장 최근 기록이에요. 내가 적은 메시지가 보이죠?', done: (c) => at(c, 'commits', c.main) && c.main.commits.length >= 2 },
      {
        text: '🪤 함정 체험: Upload files 에서 꾸러미의 **📁 my-web** 폴더를 통째로 올려 보세요. 파일들이 어디로 들어갔나요?', target: ['add-file', 'menu-upload', 'tray-folder', 'upload-commit'],
        hint: '폴더째 올리면 그 안의 index.html 은 my-web/ 폴더 안으로 들어가요. 웹사이트는 맨 위 칸의 index.html 만 첫 화면으로 써요!',
        done: (c) => c.main && Object.keys(c.main.files).some((p) => /^my-web\//.test(p)),
      },
      {
        text: '📁 **my-web** 폴더를 열고, 오른쪽 위 **⋯ → Delete directory** 로 폴더째 지우세요.', target: ['file-my-web', 'dir-kebab', 'delete-dir', 'commit-confirm'],
        hint: '지워도 History 에는 기록이 남아요. 그래서 비밀번호 같은 것은 처음부터 올리지 않아야 해요!',
        done: (c) => c.main && !Object.keys(c.main.files).some((p) => /^my-web\//.test(p)) && c.main.commits.some((x) => x.changes.some((ch) => ch.op === 'delete' && /^my-web\//.test(ch.path))),
      },
    ],
    finish: '파일 올리기·고치기·지우기를 모두 해 봤어요. 웹페이지라면 첫 화면 파일 이름은 index.html, 자리는 맨 위 칸!',
  },

  // ───────── 4. README ─────────
  u4: {
    title: 'README 꾸미고 프로필 README 만들기',
    need: 'repo',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) + '/blob/main/README.md' : ''}`,
    intro: '마크다운 연습장에서 익힌 문법으로 내 저장소 README 를 꾸미고, 프로필 README 도 만들어요.',
    steps: [
      { text: 'README.md 를 열고 ✏️ (**Edit file**)를 누르세요.', target: ['file-README.md', 'edit-pencil'], hint: '파일 목록에서 README.md → 오른쪽 연필 단추.', done: (c) => (at(c, 'edit', c.main) && c.route.path === 'README.md') || c.w.flags.u4readme },
      {
        text: '제목(`#`) 아래에 **소개 한 줄**과 **목록(`-`) 두 줄 이상**을 쓰고, **Preview** 탭으로 어떻게 보일지 확인하세요.', target: ['editor', 'preview-tab'],
        hint: '예:\n# 🌱 나의 첫 웹페이지\n버튼을 누르면 숫자가 올라가는 페이지예요.\n- 만든 날: 2026년\n- 쓴 것: HTML, CSS, JavaScript',
        done: (c) => {
          const d = c.draft(`github.com/${c.main ? keyOf(c.main) : ''}/edit/main/README.md`, 'edit');
          return c.w.flags.u4readme || (d && /^#{1,6}\s+\S/m.test(d.content) && (d.content.match(/^\s*[-*]\s+\S/gm) || []).length >= 2);
        },
      },
      { text: '**Commit changes...** → 메시지 → **Commit changes** 로 저장하세요.', target: ['commit-open', 'commit-confirm'], hint: '저장하면 저장소 첫 화면의 README 상자가 바뀌어요.', done: (c) => c.w.flags.u4readme },
      { text: '저장소 이름을 눌러 첫 화면에서 바뀐 README 를 확인하세요.', target: ['repo-name'], hint: '파일 목록 아래 README 상자를 보세요.', done: (c) => c.w.flags.u4readme && at(c, 'code', c.main) && !c.route.dir },
      {
        text: '⭐ 도전: **+ → New repository** 에서 이름을 **내 연습용 아이디와 똑같이** 적어 보세요. ✨special✨ 안내가 뜨면 Public · Add README 로 만드세요.', target: ['plus', 'plus-newrepo', 'repo-name-input', 'readme-toggle', 'create-repo-btn'],
        hint: '이름 칸에 {me} 를 그대로 적어요. 공개(Public)여야 하고 README.md 가 있어야 프로필에 보여요.', done: (c) => profileReadme(c.w, c.w.me) !== null,
      },
      { text: '오른쪽 위 동그라미를 눌러 **내 프로필**에 README 가 나타났는지 확인하세요.', target: ['avatar'], hint: '프로필 맨 위에 README 내용이 보이면 성공! 진짜 깃허브에서는 자기소개 페이지로 써요.', done: (c) => c.route.kind === 'profile' && low(c.route.owner) === low(c.w.me) && profileReadme(c.w, c.w.me) !== null },
    ],
    onChange: (c) => {
      const r = c.main;
      if (r && r.files['README.md']) {
        const t = r.files['README.md'].content;
        if (/^#{1,6}\s+\S/m.test(t) && (t.match(/^\s*[-*]\s+\S/gm) || []).length >= 2) c.w.flags.u4readme = true;
      }
    },
    finish: 'README 는 저장소의 얼굴이에요. 무엇을 만들었는지·어떻게 쓰는지·주소를 적어 두세요.',
  },

  // ───────── 5. Pages ─────────
  u5: {
    title: 'Pages 로 내 웹사이트 열기',
    need: 'files',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) : ''}`,
    intro: '맨 위 칸에 index.html 이 있는 공개 저장소에서 Pages 를 켜고, 인터넷 주소로 내 웹페이지를 열어요.',
    steps: [
      { text: '**Settings** 를 열고 왼쪽 메뉴에서 **Pages** 를 누르세요.', target: ['tab-settings', 'snav-pages'], hint: '왼쪽 메뉴 「Code and automation」 묶음 아래에 Pages 가 있어요.', done: (c) => at(c, 'pages', c.main) || (c.main && c.main.pages.on) },
      {
        text: '**Source** 는 `Deploy from a branch`, **Branch** 는 `main` 과 `/ (root)` 로 고르고 **Save** 를 누르세요.', target: ['pages-source', 'pages-branch', 'pages-folder', 'pages-save'],
        hint: 'Branch 는 처음에 None 이에요. main 을 고르면 오른쪽 폴더와 Save 가 살아나요. 저장소가 비공개라면 Settings → General 에서 공개로 바꿔야 해요.',
        done: (c) => c.main && c.main.pages.on,
      },
      {
        text: '🟡 사이트를 만드는 중이에요. **Actions** 탭에서 진행 상황을 보거나 ⏩ 단추로 시간을 앞당겨, 사이트가 열릴 때까지 기다리세요.', target: ['tab-actions', 'fastforward'],
        hint: '진짜 깃허브에서는 보통 1분 안팎, 길면 10분까지 걸려요. 기다리는 동안 주소를 열면 404 가 나와요.', done: (c) => c.main && !!c.main.pages.live,
      },
      { text: 'Settings → Pages 의 **Visit site** 를 눌러 내 웹사이트를 여세요. 단추도 눌러 보세요!', target: ['tab-settings', 'snav-pages', 'visit-site'], hint: '새 탭에 내아이디.github.io/저장소이름/ 주소가 열려요.', done: (c) => c.ev && c.ev.type === 'siteView' && c.ev.result === 'file' && c.main && low(c.ev.repo) === low(keyOf(c.main)) },
      {
        text: '이번엔 **주소창에 직접** 내 사이트 주소를 쳐서 열어 보세요. (아이디.github.io/저장소이름/)', target: ['address'],
        hint: '주소 꼴: {me}.github.io/저장소이름/ — 저장소 이름은 대소문자까지 같아야 해요.',
        done: (c) => c.ev && c.ev.type === 'siteView' && c.ev.result === 'file' && c.w.flags.u5typed,
      },
      {
        text: '첫 번째 탭(깃허브)으로 돌아가 index.html 을 ✏️ 고쳐 저장하고, 사이트 탭에서 **⟳ 새로 고침** — 바로 바뀌나요? 기다렸다 다시 새로 고침해 보세요.', target: ['edit-pencil', 'reload', 'fastforward'],
        hint: '저장하면 Actions 가 사이트를 새로 만들어요. 다 만들기 전에는 옛 화면이 보여요. 진짜 사이트도 같아요 — 고쳤는데 그대로라면 조금 기다리세요.',
        done: (c) => c.main && c.main.pages.live && c.main.commits.some((x) => x.t > (c.main.pages.since ?? 1e12)) && c.main.pages.liveCommit === lastCommit(c.main).id && c.ev && c.ev.type === 'siteView' && c.ev.result === 'file',
      },
      {
        text: '저장소 첫 화면 오른쪽 **About ⚙** 에서 **Use your GitHub Pages website** 를 체크해 Pages 주소를 넣고 저장하세요.', target: ['about-gear', 'use-pages-website', 'about-save'],
        hint: '이렇게 해 두면 저장소에 온 사람이 사이트 주소를 바로 찾을 수 있어요.', done: (c) => c.main && c.main.website === pagesUrl(c.main),
      },
    ],
    onEvent: (c) => { if (c.ev && c.ev.type === 'typed-url' && /\.github\.io/i.test(c.ev.url)) c.w.flags.u5typed = true; },
    finish: '축하해요! 인터넷 주소로 열리는 내 웹사이트가 생겼어요. 이 주소를 친구에게 보내면 누구나 볼 수 있어요.',
  },

  // ───────── 6. Actions ─────────
  u6: {
    title: 'Actions 로 배포 과정 지켜보기',
    need: 'pages',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) + '/actions' : ''}`,
    intro: 'Pages 를 켜면 저장할 때마다 깃허브의 로봇(Actions)이 사이트를 새로 만들어요. 그 기록을 읽고, 일부러 고장 내고 고쳐 봐요.',
    steps: [
      { text: '내 저장소의 **Actions** 탭을 여세요.', target: ['tab-actions'], hint: '저장소 탭 줄에서 Actions 를 누르세요.', done: (c) => at(c, 'actions', c.main) || at(c, 'run', c.main) },
      { text: '맨 위 실행 **pages build and deployment** 를 눌러 **build · report-build-status · deploy** 세 작업을 보세요.', target: ['run-latest'], hint: '초록 ✓ 는 성공, 노란 동그라미는 진행 중, 빨간 ✕ 는 실패예요.', done: (c) => at(c, 'run', c.main) },
      { text: '왼쪽의 **build** 작업을 눌러 로그(기록)를 열어 보세요.', target: ['job-build'], hint: '로그는 깃허브가 일하면서 남긴 메모예요. 다 읽지 않아도 돼요.', done: (c) => at(c, 'run', c.main) && c.route.job === 'build' },
      {
        text: '🔧 일부러 고장 내기: README.md 를 ✏️ 고쳐 맨 끝에 `{% 안녕 %}` 한 줄을 넣고 저장하세요.', target: ['tab-code', 'file-README.md', 'edit-pencil', 'editor', 'commit-open', 'commit-confirm'],
        hint: '다른 프로그램의 코드 예시를 README 에 붙여 넣다가 실제로 자주 생기는 일이에요. 깃허브의 사이트 만드는 도구(Jekyll)가 {% … %} 를 명령으로 읽거든요.',
        done: (c) => c.main && !!findBuildError(c.main.files),
      },
      { text: 'Actions 탭에서 새 실행이 **빨간 ✕** 가 될 때까지 지켜보세요.', target: ['tab-actions', 'fastforward'], hint: '⏩ 로 시간을 앞당길 수 있어요.', done: (c) => c.main && latestRun(c.main)?.conclusion === 'failure' },
      { text: '✕ 실행을 열고 **build** 작업의 로그에서 빨간 줄을 찾으세요.', target: ['run-latest', 'job-build'], hint: '빨간 줄에 「in …/README.md」 처럼 파일 이름과 「(line 숫자)」 가 적혀 있어요.', done: (c) => at(c, 'run', c.main) && c.route.job === 'build' && latestRun(c.main)?.conclusion === 'failure' },
      {
        text: '로그를 보고 답하세요.', ask: {
          q: '빌드를 실패하게 만든 파일은 무엇인가요?',
          choices: ['index.html', 'README.md', 'style.css', '깃허브 서버가 고장 났다'],
          answer: 1, explain: '로그의 빨간 줄 「Unknown tag \'안녕\' in …/README.md」 가 범인을 알려 줘요. 실패하면 먼저 로그에서 파일 이름과 줄 번호를 찾아요.',
        }, hint: '빨간 줄 맨 끝 「in /github/workspace/./ …」 뒤를 보세요.', done: () => false,
      },
      { text: 'README.md 에서 `{% 안녕 %}` 줄을 지우고 다시 저장하세요.', target: ['tab-code', 'file-README.md', 'edit-pencil', 'commit-open', 'commit-confirm'], hint: '그 줄만 지우면 돼요. 저장하면 새 실행이 또 시작돼요.', done: (c) => c.main && !findBuildError(c.main.files) },
      { text: '새 실행이 **초록 ✓** 가 되면, 사이트 주소를 열어 잘 보이는지 **직접 확인**하세요.', target: ['tab-actions', 'fastforward', 'address'], hint: '✓ 는 「작업이 끝났다」는 뜻이에요. 내 화면이 맞는지는 주소를 열어 봐야 알아요!', done: (c) => c.main && latestRun(c.main)?.conclusion === 'success' && c.ev && c.ev.type === 'siteView' && c.ev.result === 'file' && low(c.ev.repo) === low(keyOf(c.main)) },
    ],
    finish: 'Actions 는 「저장하면 사이트를 새로 만드는 로봇」이에요. 실패하면 로그의 빨간 줄에서 파일과 줄 번호를 찾고, 성공해도 주소를 열어 확인!',
  },

  // ───────── 7. 포크와 PR (보내는 쪽) ─────────
  u7: {
    title: '방명록에 Pull Request 보내기',
    start: () => `github.com/${TEACHER}/${GUESTBOOK}`,
    intro: '선생님(가상 인물)의 방명록 저장소를 포크해 내 소개 파일을 만들고, Pull Request 로 보내요.',
    steps: [
      { text: '방명록 README 를 읽고 오른쪽 위 **Fork** 를 누르세요.', target: ['fork-btn'], hint: '다른 사람의 저장소는 바로 고칠 수 없어요. 먼저 내 계정으로 복사(포크)해요.', done: (c) => at(c, 'fork', guestbook(c)) || !!myFork(c) },
      { text: '**Create fork** 를 누르세요. (Copy the main branch only 는 체크한 채로)', target: ['create-fork'], hint: '내 계정에 같은 이름의 저장소가 생겨요. 이름 아래 「forked from …」 이 붙어요.', done: (c) => !!myFork(c) },
      { text: '**내 포크**에서 **Add file → Create new file** 을 누르세요.', target: ['add-file', 'menu-newfile'], hint: '주소가 github.com/내아이디/class-guestbook 인지 확인하세요. 선생님 저장소에서는 바로 못 만들어요.', done: (c) => at(c, 'newfile', myFork(c)) || (myFork(c) && !!myFork(c).files[myFile(c)]) },
      {
        text: '파일 이름 칸에 `students/{me}.md` 를 쓰고, 내용에 소개 2~3줄을 쓴 뒤 **Commit changes...** → **Commit changes**.', target: ['filename-input', 'editor', 'commit-open', 'commit-confirm'],
        hint: '이름 칸에 students/ 를 쓰면 폴더 안에 만들어져요. 예:\n# {me}\n- 좋아하는 것: …\n- 한마디: …\n실명·학번·전화번호는 쓰지 마세요!',
        done: (c) => { const f = myFork(c)?.files[myFile(c)]; return !!f && !!String(f.content).trim(); },
      },
      { text: '포크 첫 화면의 「**1 commit ahead**」 를 확인하고 **Contribute → Open pull request** 를 누르세요.', target: ['tab-code', 'fork-status', 'contribute', 'open-pr', 'compare-pr'], hint: '노란 띠의 Compare & pull request 를 눌러도 같아요.', done: (c) => at(c, 'compare', guestbook(c)) || (guestbook(c)?.pulls || []).some((p) => p.from === keyOf(myFork(c) || { owner: '', name: '' })) },
      {
        text: '**Create pull request** 를 누르고, 제목과 설명(무엇을·왜)을 쓴 뒤 다시 **Create pull request**.', target: ['pr-open-form', 'pr-title', 'pr-body', 'pr-create'],
        hint: '설명 예: 「안녕하세요! students 폴더에 제 소개 파일을 만들었어요. 확인 부탁드려요.」', done: (c) => !!myFork(c) && (guestbook(c)?.pulls || []).some((p) => p.from === keyOf(myFork(c))),
      },
      {
        text: '선생님이 읽고 답할 때까지 기다리세요. 댓글과 **Merged**(보라색) 표시를 확인하세요.', target: ['fastforward', 'pr-comment', 'pr-merged'],
        hint: '선생님이 「다른 파일도 바뀌었다」고 하면, 내 포크에서 그 파일을 되돌려 저장하세요. 포크에 저장하면 같은 PR 에 저절로 더해져요.',
        done: (c) => !!myFork(c) && (guestbook(c)?.pulls || []).some((p) => p.from === keyOf(myFork(c)) && p.state === 'merged'),
      },
      { text: '방명록 저장소(practice-teacher/class-guestbook)의 **students** 폴더에 내 파일이 들어간 것을 확인하세요.', target: ['file-students'], hint: 'PR 화면 위의 저장소 이름을 누르면 방명록 첫 화면으로 가요.', done: (c) => at(c, 'code', guestbook(c)) && c.route.dir === 'students' && !!guestbook(c).files[myFile(c)] },
      {
        text: '그사이 다른 친구들의 PR 도 받아들여졌어요. **내 포크**로 가서 「behind」 를 확인하고 **Sync fork → Update branch** 로 최신을 받으세요.', target: ['avatar', 'fork-status', 'sync-fork', 'update-branch', 'fastforward'],
        hint: '내 포크는 저절로 최신이 되지 않아요. 원본이 바뀌면 Sync fork 로 받아 와야 해요.',
        done: (c) => !!myFork(c) && !!myFork(c).files['students/classmate-d.md'] && aheadBehind(c.w, myFork(c)).behind === 0,
      },
    ],
    finish: '포크 → 내 포크에서 고치기 → PR 보내기 → 주인이 받아들이기(Merge). 이것이 오픈소스에 기여하는 방법이에요!',
  },

  // ───────── 7-2. PR 받는 쪽 ─────────
  u7b: {
    title: '친구의 Pull Request 받아들이기',
    need: 'repo',
    start: (w) => `github.com/${w.repos[w.mainRepo] ? keyOf(w.repos[w.mainRepo]) : ''}`,
    intro: '이번엔 반대예요. 반 친구(가상 인물 classmate-a)가 내 저장소에 PR 을 보내요. 읽어 보고 받아들여요.',
    steps: [
      {
        text: '아래 단추를 눌러 친구가 PR 을 보내게 하세요.', action: { label: '📨 classmate-a 가 PR 을 보내게 하기', run: (c) => friendSendsPull(c.w, c.main) },
        hint: '진짜로는 친구가 내 저장소를 포크해서 보내는 거예요.', done: (c) => !!c.main && c.main.pulls.some((p) => p.by === FRIEND),
      },
      { text: '내 저장소의 **Pull requests** 탭을 여세요. 숫자 1 이 붙어 있어요.', target: ['tab-pulls'], hint: '저장소 탭 줄의 Pull requests.', done: (c) => at(c, 'pulls', c.main) || at(c, 'pull', c.main) },
      { text: 'PR 을 열고 **Files changed** 탭에서 무엇이 바뀌었는지 확인하세요.', target: ['pr-1', 'pr-files-tab'], hint: '초록 줄(+)은 더해진 줄, 빨간 줄(−)은 빠진 줄이에요. 받아들이기 전에 꼭 읽어 봐요!', done: (c) => at(c, 'pull', c.main) && c.route.tab === 'files' },
      { text: '**Conversation** 탭 아래 **Merge pull request → Confirm merge** 로 받아들이세요.', target: ['merge-btn', 'confirm-merge'], hint: '저장소 주인만 받아들일 수 있어요. 마음에 안 들면 Close pull request 로 닫아도 돼요.', done: (c) => !!c.main && c.main.pulls.some((p) => p.by === FRIEND && p.state === 'merged') },
      { text: '저장소 첫 화면의 README 에 친구의 인사가 들어온 것을 확인하세요.', target: ['repo-name', 'readme-box'], hint: '맨 아래에 「classmate-a 다녀감!」 이 보이면 성공.', done: (c) => at(c, 'code', c.main) && !c.route.dir && /classmate-a 다녀감/.test(c.main.files['README.md']?.content || '') },
    ],
    finish: '보내는 쪽과 받는 쪽을 모두 해 봤어요. 받아들이기 전에는 늘 Files changed 를 읽어요!',
  },

  // ───────── 8. 종합 미션 (혼자 모드) ─────────
  u8: {
    title: '종합 미션 — 처음부터 혼자서',
    solo: true,
    start: () => 'github.com',
    intro: '반짝이는 안내 없이 처음부터 끝까지 혼자 해 봐요. 막히면 힌트를 열어도 돼요.',
    // 이 화면에서 새 저장소를 만들면 그것을 「종합 미션 저장소」로 삼는다
    onEvent: (c) => {
      if (c.ev && c.ev.type === 'createRepo' && !finalRepo(c.w)) {
        const r = getRepo(c.w, c.w.me, c.ev.name);
        if (r && low(r.name) !== low(c.w.me)) c.w.flags.finalBorn = r.born;
      }
      if (c.ev && c.ev.type === 'typed-url' && /\.github\.io/i.test(c.ev.url)) c.w.flags.u8typed = true;
    },
    steps: [
      { text: '**새 공개 저장소**를 만드세요. 이름은 자유(예: `my-portfolio`), README 넣기.', hint: '1단원: New → 이름 → Public → Add README On → Create repository', done: (c) => { const r = finalRepo(c.w); return !!r && r.visibility === 'public'; } },
      { text: '웹페이지 파일을 올리세요. 첫 화면 파일은 **맨 위 칸의 index.html**, 커밋 메시지는 직접 쓰기.', hint: '3단원: Add file → Upload files. 폴더째 올리지 말고 파일들을 올려요.', done: (c) => { const r = finalRepo(c.w); return !!r && !!r.files['index.html'] && r.commits.some((x) => x.msg !== 'Add files via upload' && x.changes.some((ch) => ch.path === 'index.html')); } },
      { text: 'README 에 **제목·소개 한 줄·목록 2줄 이상**을 쓰세요.', hint: '4단원: README.md → ✏️ → Commit changes', done: (c) => { const t = finalRepo(c.w)?.files['README.md']?.content || ''; return /^#{1,6}\s+\S/m.test(t) && (t.match(/^\s*[-*]\s+\S/gm) || []).length >= 2; } },
      { text: '**Pages** 를 켜세요 (main · / (root)).', hint: '5단원: Settings → Pages → Deploy from a branch → main → / (root) → Save', done: (c) => !!finalRepo(c.w)?.pages.on },
      { text: '**Actions** 에서 마지막 실행이 초록 ✓ 인지 확인하세요.', hint: '6단원: Actions 탭. ⏩ 로 시간을 앞당길 수 있어요.', done: (c) => { const r = finalRepo(c.w); return !!r && latestRun(r)?.conclusion === 'success' && (at(c, 'actions', r) || at(c, 'run', r)); } },
      { text: '주소창에 **사이트 주소를 직접 쳐서** 내 화면이 보이는지 확인하세요.', hint: '아이디.github.io/저장소이름/', done: (c) => { const r = finalRepo(c.w); return !!r && c.ev && c.ev.type === 'siteView' && c.ev.result === 'file' && low(c.ev.repo) === low(keyOf(r)) && c.w.flags.u8typed; } },
      { text: '**About ⚙** 의 Website 칸에 Pages 주소를 넣으세요.', hint: '5단원: Use your GitHub Pages website 체크 → Save changes', done: (c) => { const r = finalRepo(c.w); return !!r && r.website === pagesUrl(r); } },
    ],
    finish: '🎉 처음부터 끝까지 혼자 해냈어요! 이제 진짜 깃허브에서 똑같이 하면 돼요.',
  },
};
