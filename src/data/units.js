/*!
 * 깃허브 첫걸음 Lv.1 — 단원 내용 (개념 · 진짜로 해 보기 · 자주 하는 실수 · 확인 문제)
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * ⚠ 이 파일에서 DOM 을 만들지 말 것 — node 로 불러다 시험한다. 글자만 쓴다.
 *   글 속 꾸밈: **굵게** · `코드` · [[단추 이름]] · 줄바꿈 \n
 * ⚠ 단추 이름은 labels.js 의 L 에서 가져온다(깃허브가 이름을 바꾸면 거기만 고친다).
 *
 * 개념 블록 kind: text · analogy · terms · tip · warn · table · steps
 * 확인 문제 type: choice(answer = 고른 번호) · ox(answer = true/false)
 */
import { L, LABELS_CHECKED } from './labels.js';

const b = (s) => `[[${s}]]`;

export const UNITS = [
  // ───────────────────────── 0 ─────────────────────────
  {
    id: 'u0', no: 0, icon: '🧭', title: '시작하기', sub: '깃허브는 무엇이고, 계정은 어떻게 준비할까',
    extra: { id: 'id', label: '🪪 연습용 아이디' },
    concept: [
      {
        kind: 'analogy', title: '깃(Git)과 깃허브(GitHub)는 다른 것',
        body: '**깃(Git)** 은 파일이 바뀐 기록을 한 줄씩 남겨 주는 프로그램이에요. 게임의 「저장 지점」 처럼, 언제든 예전으로 돌아갈 수 있어요.\n**깃허브(GitHub)** 는 그 기록을 인터넷에 올려 두고 다른 사람과 함께 쓰는 웹사이트예요. 깃이 「일기장」이라면 깃허브는 「일기장을 모아 둔 도서관」이에요.\n이번 Lv.1 에서는 프로그램을 설치하지 않고 **웹 브라우저만으로** 깃허브를 써요. 깃 명령어는 Lv.2 에서 배워요.',
      },
      {
        kind: 'terms', title: '꼭 알아 둘 낱말',
        items: [
          ['저장소', 'repository · repo', '프로젝트 하나를 담는 폴더. 파일과 「바뀐 기록」이 함께 들어 있어요.'],
          ['커밋', 'commit', '「이렇게 바꿨다」 를 저장한 기록 한 줄. 누가·언제·무엇을·왜 가 남아요.'],
          ['커밋 메시지', 'commit message', '커밋에 붙이는 한 줄 설명. 「첫 화면 올리기」 처럼 써요.'],
          ['README', 'README.md', '저장소 첫 화면에 보이는 소개 글. 「저를 먼저 읽어 주세요」 라는 뜻.'],
          ['공개 · 비공개', 'Public · Private', '누구나 볼 수 있는 저장소 / 내가 고른 사람만 볼 수 있는 저장소.'],
          ['Pages', 'GitHub Pages', '저장소의 HTML 파일을 인터넷 주소로 열어 주는 무료 웹사이트 기능.'],
          ['Actions', 'GitHub Actions', '깃허브가 대신 해 주는 자동 작업. Pages 사이트를 만드는 일도 Actions 가 해요.'],
          ['포크', 'fork', '다른 사람의 저장소를 내 계정으로 통째로 복사하는 것.'],
          ['풀 리퀘스트', 'Pull Request · PR', '「내가 고친 것을 끌어가(pull) 주세요」 라고 원래 주인에게 보내는 제안서.'],
          ['브랜치', 'branch', '같은 저장소 안의 「갈림길」. Lv.1 에서는 기본 브랜치 **main** 하나만 써요.'],
        ],
      },
      {
        kind: 'text', title: '깃허브 화면은 영어예요',
        body: `깃허브는 화면을 한국어로 바꾸는 설정이 없어요. 그래서 이 앱은 **영어 단추 이름을 그대로** 가르쳐요. 연습 화면에서는 단추 옆에 작은 한글 뜻이 붙어요(위쪽 「한글 도움말」 로 끄고 켤 수 있어요).\n단추 이름은 **${LABELS_CHECKED}** 기준이에요. 깃허브는 화면을 자주 바꾸니, 위치가 달라도 **단추 이름**으로 찾으세요.`,
      },
      {
        kind: 'warn', title: '브라우저 자동 번역은 꺼 두세요',
        body: '크롬·엣지의 자동 번역을 켜면 [[Commit changes]] 가 「변경 사항 커밋」 처럼 바뀌어 안내와 달라지고, 코드 파일의 내용까지 번역되어 망가져 보일 수 있어요. 깃허브에서는 「이 사이트는 번역 안 함」 으로 두세요.',
      },
      {
        kind: 'steps', title: '계정 만들기 전에 정할 것',
        items: [
          '**아이디(username)** — 영어 소문자·숫자·붙임표(-)로 짓고, 39자까지예요. **실명·학번·생일은 넣지 마세요.** 아이디는 내 모든 저장소와 웹사이트 주소에 들어가요. (예: `blue-cat-07`)',
          '**나이** — 깃허브 이용 약관상 **만 13세 이상**이어야 계정을 만들 수 있어요.',
          '**이메일** — 스스로 확인할 수 있는 메일을 써요. 가입한 뒤 [[Settings]] → **Emails** 에서 **Keep my email addresses private** 를 켜 두면 기록에 진짜 메일 주소가 남지 않아요.',
          '**비밀번호** — 다른 사이트와 다른 비밀번호. 친구와 계정을 같이 쓰지 않아요.',
          '**2단계 인증(2FA)** — 깃허브가 요청하면 꼭 켜야 해요(45일 안에). 휴대폰의 **인증 앱**을 쓰는 방법을 권해요. 이때 나오는 **복구 코드**는 꼭 따로 적어 두세요.',
        ],
      },
    ],
    real: [
      'github.com 에 접속해 [[Sign up]] 을 누르고 이메일 · 비밀번호 · 아이디(Username)를 적는다',
      '아이디에 **실명·학번·생일**이 들어가지 않았는지 확인한다',
      '받은 메일의 **확인 코드**를 넣어 이메일을 확인한다',
      '오른쪽 위 동그라미(내 사진) → [[Settings]] → **Emails** → **Keep my email addresses private** 를 켠다',
      '브라우저 자동 번역을 끄고(이 사이트는 번역 안 함), 깃허브를 즐겨찾기에 넣는다',
      '2단계 인증을 켜라는 안내가 오면 인증 앱으로 켜고, **복구 코드**를 따로 보관한다',
    ],
    mistakes: [
      { bad: '아이디를 `kim-minsu-20315` 처럼 이름·학번으로 지었다', why: '아이디는 저장소 주소·웹사이트 주소에 그대로 들어가 인터넷에 공개돼요.', fix: '가입 직후라면 [[Settings]] → **Account** 에서 바꿀 수 있어요. 다만 바꾸면 예전 주소들이 끊겨요.' },
      { bad: '친구와 한 계정을 같이 썼다', why: '누가 무엇을 바꿨는지 기록이 섞이고, 2단계 인증 때문에 한 사람만 들어갈 수 있게 돼요.', fix: '한 사람 = 한 계정. 함께 작업할 때는 협업자 초대나 PR 을 써요.' },
      { bad: '2단계 인증 복구 코드를 안 적어 뒀다', why: '휴대폰을 잃어버리면 계정에 영영 못 들어갈 수 있어요.', fix: '복구 코드를 종이에 적거나 안전한 곳에 저장해 두세요.' },
    ],
    mission: 'u0',
    quiz: [
      { type: 'choice', q: '깃(Git)과 깃허브(GitHub)에 대한 설명으로 알맞은 것은?', choices: ['둘은 같은 것을 부르는 두 이름이다', '깃은 기록을 남기는 프로그램, 깃허브는 그 기록을 올려 함께 쓰는 웹사이트다', '깃허브가 없으면 깃을 쓸 수 없다', '깃은 웹사이트, 깃허브는 프로그램이다'], answer: 1, hint: '일기장과 도서관 비유를 떠올려 보세요.', explain: '깃은 내 컴퓨터에서도 혼자 쓸 수 있는 기록 프로그램이고, 깃허브는 그 기록을 인터넷에 올려 두는 곳이에요.' },
      { type: 'choice', q: '깃허브 아이디로 가장 알맞은 것은?', choices: ['kim-minsu-20315', 'Minsu Kim', 'blue-cat-07', '김민수'], answer: 2, hint: '아이디는 영어 소문자·숫자·붙임표로 짓고, 나를 드러내는 정보는 넣지 않아요.', explain: '실명·학번은 개인정보예요. 띄어쓰기와 한글은 아이디에 쓸 수 없어요.' },
      { type: 'ox', q: '커밋(commit)은 「이렇게 바꿨다」 를 저장한 기록 한 줄이다.', answer: true, hint: '게임의 저장 지점.', explain: '커밋에는 누가·언제·무엇을 바꿨는지와 커밋 메시지가 함께 남아요.' },
      { type: 'ox', q: '깃허브는 설정에서 화면을 한국어로 바꿀 수 있으니 영어 단추 이름은 몰라도 된다.', answer: false, hint: '이 앱이 영어 단추 이름을 그대로 가르치는 까닭.', explain: '깃허브에는 한국어 화면 설정이 없어요. 자동 번역은 단추 이름과 코드를 바꿔 버려 오히려 헷갈려요.' },
    ],
  },

  // ───────────────────────── 1 ─────────────────────────
  {
    id: 'u1', no: 1, icon: '📦', title: '저장소 만들기', sub: '프로젝트 하나 = 저장소 하나',
    concept: [
      { kind: 'analogy', title: '저장소는 「프로젝트 폴더 + 기록장」', body: '저장소(repository)는 프로젝트 하나를 담는 폴더예요. 다른 점은 폴더 안 파일이 **바뀔 때마다 기록이 쌓인다**는 것. 웹페이지 하나, 과제 하나, 동아리 프로젝트 하나마다 저장소를 하나씩 만들어요.' },
      {
        kind: 'table', title: '저장소 이름 짓기',
        head: ['쓸 수 있는 것', '쓸 수 없는 것 → 깃허브가 바꾸는 것'],
        rows: [
          ['영어 알파벳, 숫자, `-` `_` `.` (100자까지)', '띄어쓰기 → `-` 로 바뀜 (`my first web` → `my-first-web`)'],
          ['소문자 + 붙임표를 권해요: `my-first-web`', '한글·특수 문자 → `-` 로 바뀜. 한글 이름은 쓰지 않는 게 좋아요'],
        ],
      },
      { kind: 'text', title: '주소는 이렇게 생겨요', body: '저장소를 만들면 주소가 생겨요.\n`github.com/아이디/저장소이름`\n예) `github.com/blue-cat-07/my-first-web`' },
      { kind: 'text', title: '만들 때 고르는 것', body: `**${L.visibility}** — **Public**(누구나 봄) / **Private**(내가 고른 사람만). 무료 계정으로 웹사이트(Pages)를 열려면 Public 이어야 해요.\n**${L.addReadme}** — 켜 두면 README.md 가 함께 생겨 저장소 첫 화면이 비지 않아요. 처음엔 켜는 걸 권해요.\n**${L.addGitignore}** · **${L.addLicense}** — 지금은 그대로 둬요. (라이선스는 2단원에서 한 줄 이야기해요)` },
      { kind: 'tip', title: '저장소 = 프로젝트 하나', body: '과제마다 저장소를 새로 만들어요. 한 저장소에 이것저것 다 넣으면 웹사이트 주소도 하나뿐이라 곤란해요.' },
    ],
    real: [
      `오른쪽 위 ${b(L.plus)} → ${b(L.newRepoMenu)} 를 누른다 (또는 왼쪽 Top repositories 옆 ${b(L.newBtn)})`,
      `**${L.owner}** 가 내 아이디인지 확인한다`,
      `**${L.repoName}** 에 영어로 이름을 쓴다 (예: \`my-first-web\`) — 초록 ✓ 가 뜨면 쓸 수 있는 이름`,
      `**${L.description}** 에 한 줄 설명을 쓴다 (선택)`,
      `**${L.visibility}** 에서 **${L.public}** 를 고른다`,
      `**${L.addReadme}** 를 **On** 으로 켠다`,
      `${b(L.createRepo)} 를 누르고, 주소가 \`github.com/내아이디/저장소이름\` 인지 확인한다`,
    ],
    mistakes: [
      { bad: '이름을 `내 첫 웹` 처럼 한글로 지었다', why: '한글은 `-` 로 바뀌어 `---` 같은 이름이 되거나 만들어지지 않아요.', fix: '영어 소문자와 붙임표로 지어요. 이미 만들었다면 2단원처럼 이름을 바꾸면 돼요.' },
      { bad: '웹사이트를 열 건데 Private 로 만들었다', why: '무료 계정은 비공개 저장소로 Pages 를 열 수 없어요.', fix: '공개해도 되는 내용인지 확인한 뒤 2단원처럼 Public 으로 바꿔요.' },
      { bad: 'README 없이 만들어서 첫 화면이 영어 설명(Quick setup)으로 가득 찼다', why: '빈 저장소에는 「어떻게 시작할지」 안내가 보여요. 고장 난 게 아니에요.', fix: '[[Add file]] → [[Create new file]] 로 README.md 를 만들거나 파일을 올리면 사라져요.' },
    ],
    mission: 'u1',
    quiz: [
      { type: 'choice', q: '저장소 이름 칸에 `my first web` 을 쓰면 어떤 이름으로 만들어질까?', choices: ['my first web', 'myfirstweb', 'my-first-web', '만들 수 없다'], answer: 2, hint: '띄어쓰기는 이름에 쓸 수 없는 글자예요.', explain: '깃허브는 쓸 수 없는 글자를 붙임표(-)로 바꿔 줘요.' },
      { type: 'choice', q: '아이디가 `blue-cat-07` 이고 저장소 이름이 `my-first-web` 이면 저장소 주소는?', choices: ['github.com/my-first-web', 'github.com/blue-cat-07/my-first-web', 'blue-cat-07.github.com', 'my-first-web.github.io'], answer: 1, hint: 'github.com/아이디/저장소이름', explain: '저장소 주소는 언제나 github.com 뒤에 아이디, 그 뒤에 저장소 이름이 와요.' },
      { type: 'ox', q: '무료 계정으로 웹사이트(Pages)를 열 저장소는 Public 으로 만들어야 한다.', answer: true, hint: '5단원 미리 보기.', explain: '무료 계정에서 Pages 는 공개 저장소에서만 켤 수 있어요.' },
      { type: 'ox', q: '과제가 여러 개라도 저장소 하나에 모두 넣는 것이 좋다.', answer: false, hint: '프로젝트 하나 = 저장소 하나.', explain: '저장소마다 웹사이트 주소·기록·설정이 따로라서, 프로젝트마다 나누는 게 좋아요.' },
    ],
  },

  // ───────────────────────── 2 ─────────────────────────
  {
    id: 'u2', no: 2, icon: '🏷️', title: '이름 · 공개 범위 바꾸기', sub: 'Settings 와 Danger Zone',
    concept: [
      { kind: 'text', title: '설정은 Settings 탭에', body: `저장소 이름 아래 탭 줄 맨 오른쪽 **${L.settings}** 는 **저장소 주인에게만** 보여요. 이름 바꾸기는 맨 위 **${L.general}** 에, 공개 범위 바꾸기·지우기 같은 위험한 일은 맨 아래 빨간 상자 **${L.dangerZone}** 에 모여 있어요.` },
      {
        kind: 'table', title: '이름을 바꾸면 무슨 일이?',
        head: ['주소', '예전 이름으로 들어오면'],
        rows: [
          ['저장소 주소 `github.com/아이디/예전이름`', '✅ 새 이름으로 **넘겨줘요**(redirect)'],
          ['웹사이트 주소 `아이디.github.io/예전이름/`', '❌ **넘겨주지 않아요** → 404. 친구에게 알려 준 주소가 끊겨요'],
        ],
      },
      { kind: 'warn', title: '공개(Public) ↔ 비공개(Private) 를 바꾸면', body: '**비공개로** 바꾸면: 받은 별(Star)이 모두 사라지고, 무료 계정에서는 **Pages 웹사이트가 내려가요.**\n**공개로** 바꾸면: 인터넷의 누구나 **지금 파일과 지난 기록 전부**를 볼 수 있어요. 공개하기 전에 비밀번호·전화번호·주소 같은 것이 기록 어디에도 없는지 꼭 확인해요.' },
      { kind: 'text', title: '공개 ≠ 마음대로 가져다 써도 됨 (라이선스 한 줄)', body: '공개 저장소의 코드도 **만든 사람에게 저작권**이 있어요. 라이선스(LICENSE 파일)는 「이 조건이면 써도 돼요」 라는 허락서예요. 라이선스가 없으면 기본적으로 만든 사람이 모든 권리를 가져요. 남의 코드를 쓸 때는 LICENSE 를 먼저 읽어요.' },
    ],
    real: [
      `내 저장소 → ${b(L.settings)} 탭을 연다 (주인에게만 보여요)`,
      `**${L.repoName}** 칸을 고치고 ${b(L.rename)} 를 누른다`,
      '주소창의 주소가 새 이름으로 바뀐 것을 확인한다',
      `맨 아래 **${L.dangerZone}** → ${b(L.changeVisibility)} → **Change to private/public** 을 누른다`,
      `바뀌는 점을 읽고 ${b(L.understandEffects)} 를 누른다`,
      `확인 칸에 \`아이디/저장소이름\` 을 그대로 적고 ${b(L.makePrivate)} (또는 ${b(L.makePublic)}) 를 누른다`,
      '저장소 이름 옆 배지가 Public / Private 로 바뀌었는지 확인한다',
    ],
    mistakes: [
      { bad: '웹사이트를 열어 둔 저장소 이름을 바꿨더니 친구들이 404 라고 한다', why: 'Pages 주소는 저장소 이름을 따라가고, 예전 주소는 넘겨주지 않아요.', fix: '새 주소(`아이디.github.io/새이름/`)를 다시 알려 주거나, 이름을 되돌려요.' },
      { bad: '비공개로 바꿨다가 다시 공개로 돌렸더니 별이 0개가 됐다', why: '공개 범위를 바꾸면 별과 지켜보기(watch)가 지워져요. 되돌려도 돌아오지 않아요.', fix: '공개 범위는 처음에 신중히 정해요.' },
      { bad: '비밀번호가 적힌 파일이 있는 저장소를 공개로 바꿨다', why: '지운 파일도 커밋 기록에 남아 있어서 누구나 볼 수 있게 돼요.', fix: '공개 전에 기록까지 확인해요. 이미 공개됐다면 그 **비밀번호를 바로 바꿔요**.' },
    ],
    mission: 'u2',
    quiz: [
      { type: 'choice', q: '저장소 이름을 `my-first-web` → `my-web` 으로 바꿨다. 예전 웹사이트 주소 `아이디.github.io/my-first-web/` 은?', choices: ['새 주소로 넘겨준다', '404 가 나온다', '예전 화면이 계속 보인다', '저장소 화면이 열린다'], answer: 1, hint: '저장소 주소와 웹사이트 주소는 다르게 움직여요.', explain: '저장소 주소는 넘겨주지만, Pages 웹사이트 주소는 넘겨주지 않아요.' },
      { type: 'choice', q: '공개 범위 바꾸기는 어디에 있을까?', choices: ['Code 탭', 'Actions 탭', 'Settings → Danger Zone', '내 프로필'], answer: 2, hint: '되돌리기 어려운 일이 모인 빨간 상자.', explain: 'Settings 맨 아래 Danger Zone 에 공개 범위 바꾸기·저장소 지우기가 있어요.' },
      { type: 'ox', q: '무료 계정에서 저장소를 비공개로 바꾸면 Pages 웹사이트가 내려간다.', answer: true, hint: 'Pages 를 켤 수 있는 조건.', explain: '무료 계정의 Pages 는 공개 저장소에서만 동작해요.' },
      { type: 'ox', q: '공개 저장소의 코드는 누구나 허락 없이 마음대로 가져다 써도 된다.', answer: false, hint: '라이선스 이야기.', explain: '공개는 「볼 수 있다」 는 뜻이지 「써도 된다」 는 뜻이 아니에요. LICENSE 의 조건을 따라야 해요.' },
    ],
  },

  // ───────────────────────── 3 ─────────────────────────
  {
    id: 'u3', no: 3, icon: '⬆️', title: '코드 올리기', sub: '웹페이지라면 index.html 을 맨 위 칸에',
    concept: [
      { kind: 'analogy', title: '올리기 = 파일을 넣고 「저장 기록」 한 줄 남기기', body: `${b(L.addFile)} → ${b(L.uploadFiles)} 에서 파일을 끌어다 놓고 ${b(L.commitChanges)} 를 누르면 파일이 들어가고 **커밋 하나**가 생겨요. 커밋 메시지에는 무엇을 했는지 짧게 적어요. 비워 두면 \`${L.uploadDefaultMsg}\` 로 저장돼요.` },
      {
        kind: 'table', title: '웹페이지를 올릴 때 가장 중요한 한 가지',
        head: ['저장소 안 모습', '웹사이트 첫 화면'],
        rows: [
          ['`index.html` · `style.css` · `script.js` 가 **맨 위 칸**에', '✅ index.html 이 첫 화면으로 보여요'],
          ['`my-web/index.html` 처럼 **폴더 안**에', '❌ 404 — 첫 화면 파일을 못 찾아요'],
          ['`Index.html` · `내 웹앱.html` 처럼 **이름이 다름**', '❌ README 가 보이거나 404 (대소문자까지 같아야 해요)'],
        ],
      },
      { kind: 'tip', title: 'AI 로 만든 웹앱을 올릴 때', body: 'AI 가 만들어 준 HTML 파일 이름이 `app.html` · `내 웹앱.html` 이라면 **`index.html` 로 이름을 바꿔서** 올려요. HTML 한 파일 안에 CSS·자바스크립트가 다 들어 있으면 그 한 파일만 올려도 돼요.\n`npm` · `vite` 처럼 **빌드가 필요한 프로젝트**는 그대로 올리면 흰 화면이 나와요 — Lv.2 에서 배워요.' },
      { kind: 'text', title: '올린 뒤에 할 수 있는 일', body: `**고치기** — 파일을 열고 ✏️ (${L.editFile}) → 고치고 → ${b(L.commitChangesDots)} → ${b(L.commitChanges)}\n**새 파일** — ${b(L.addFile)} → ${b(L.createNewFile)}. 이름 칸에 \`폴더/파일.md\` 처럼 / 를 쓰면 폴더가 생겨요\n**지우기** — 파일을 열고 ⋯ → ${b(L.deleteFile)} / 폴더를 열고 ⋯ → ${b(L.deleteDirectory)}\n**기록 보기** — 🕘 ${b(L.history)}: 커밋이 위에서부터 최근 순으로 쌓여 있어요\n**한계** — 브라우저로는 파일 하나에 **25MB**, 한 번에 **100개**까지 올릴 수 있어요` },
      { kind: 'warn', title: '지워도 기록에는 남아요', body: '파일을 지워도 **예전 커밋에는 그 파일이 그대로 남아** 누구나 볼 수 있어요(공개 저장소라면). 비밀번호·API 키·전화번호·학번 같은 것은 **처음부터 올리지 않는** 것이 유일한 방법이에요. 실수로 올렸다면 지우는 것보다 먼저 **그 비밀번호(키)를 바꾸세요.**' },
    ],
    real: [
      `내 저장소 → ${b(L.addFile)} → ${b(L.uploadFiles)} 를 누른다`,
      '파일 탐색기에서 `index.html` 등 **파일들을 골라서** 끌어다 놓는다 (폴더째 끌어다 놓지 않기)',
      `**${L.commitMessage}** 칸에 무엇을 했는지 쓴다 (예: \`첫 화면 올리기\`)`,
      `**${L.commitDirect}** 가 골라져 있는지 보고 ${b(L.commitChanges)} 를 누른다`,
      '파일 목록 **맨 위 칸**에 `index.html` 이 있는지 확인한다 (폴더 안 ❌)',
      `파일을 열어 ✏️ 로 한 줄 고쳐 보고 ${b(L.commitChangesDots)} → ${b(L.commitChanges)}`,
      `🕘 ${b(L.history)} 에서 커밋이 쌓인 것을 확인한다`,
    ],
    mistakes: [
      { bad: '웹앱 폴더를 통째로 끌어다 놓았다', why: '폴더째 올리면 `폴더/index.html` 이 되어 웹사이트 첫 화면을 못 찾아요(404).', fix: '폴더를 열고 **안의 파일들을** 골라 끌어다 놓아요. 이미 올렸다면 ⋯ → Delete directory 로 지우고 다시 올려요.' },
      { bad: 'AI 가 준 파일 이름 `내 웹앱.html` 그대로 올렸다', why: '웹사이트 첫 화면은 `index.html` 이라는 이름만 찾아요.', fix: '파일을 열고 ✏️ 에서 이름 칸을 `index.html` 로 고쳐 저장해요.' },
      { bad: '커밋 메시지를 매번 비워 뒀다', why: '기록이 모두 「Add files via upload」 라 무엇을 바꿨는지 알 수 없어요.', fix: '「제목 글자 키우기」 처럼 무엇을 했는지 한 줄 적어요.' },
      { bad: '비밀번호가 들어 있는 파일을 올렸다가 바로 지웠다', why: '커밋 기록에 남아서 누구나 예전 커밋을 열어 볼 수 있어요.', fix: '그 비밀번호를 즉시 바꿔요. 다음부터는 올리기 전에 내용을 확인해요.' },
    ],
    mission: 'u3',
    quiz: [
      { type: 'choice', q: '웹사이트 첫 화면으로 쓰일 파일의 이름과 위치로 알맞은 것은?', choices: ['맨 위 칸의 Index.html', 'web 폴더 안의 index.html', '맨 위 칸의 index.html', '맨 위 칸의 main.html'], answer: 2, hint: '이름(대소문자까지)과 자리 두 가지.', explain: 'Pages 는 맨 위 칸(또는 고른 폴더)의 `index.html` 을 첫 화면으로 써요. 대소문자도 같아야 해요.' },
      { type: 'choice', q: '파일을 지웠을 때 일어나는 일은?', choices: ['파일과 예전 기록이 모두 사라진다', '지금 목록에서는 사라지지만 예전 커밋에는 남아 있다', '휴지통으로 가서 30일 뒤 사라진다', '저장소 주인만 지울 수 없다'], answer: 1, hint: '「지워도 기록에는 남아요」.', explain: '지운 것도 「지웠다」 는 커밋이 하나 더 생길 뿐, 예전 커밋에는 파일이 그대로 있어요.' },
      { type: 'ox', q: '브라우저로 올릴 때는 파일 하나에 25MB 까지 올릴 수 있다.', answer: true, hint: '브라우저로 올리기의 한계.', explain: '그보다 큰 파일은 브라우저로 못 올려요. 한 번에 100개까지라는 한계도 있어요.' },
      { type: 'ox', q: '커밋 메시지는 아무도 보지 않으니 비워 둬도 된다.', answer: false, hint: 'History 를 볼 때를 떠올려 보세요.', explain: '나중에 기록을 볼 때 무엇을 바꿨는지 알려 주는 것이 커밋 메시지예요.' },
    ],
  },

  // ───────────────────────── 4 ─────────────────────────
  {
    id: 'u4', no: 4, icon: '📝', title: 'README 쓰기', sub: '마크다운으로 저장소의 얼굴 꾸미기',
    extra: { id: 'md', label: '✍️ 마크다운 연습장' },
    concept: [
      { kind: 'analogy', title: 'README = 저장소의 얼굴', body: '저장소에 들어오면 파일 목록 아래에 **README.md** 가 크게 보여요. 「무엇을 만들었는지 · 어떻게 쓰는지 · 웹사이트 주소」 를 적어 두는 안내문이에요. `.md` 는 **마크다운(Markdown)** 이라는 간단한 꾸밈 글자로 쓴 파일이라는 뜻이에요.' },
      {
        kind: 'table', title: '마크다운 한눈에',
        head: ['이렇게 쓰면', '이렇게 보여요'],
        rows: [
          ['`# 제목` (# 뒤에 한 칸 띄기)', '큰 제목 — `##` 은 중간 제목'],
          ['`**굵게**` · `*기울임*`', '**굵게** · 기울임'],
          ['`- 목록` (줄 앞에 - 와 한 칸)', '• 목록'],
          ['`1. 첫째`', '번호 목록'],
          ['`[글자](https://주소)`', '누를 수 있는 링크'],
          ['`![설명](logo.svg)`', '그림 (저장소 안 파일 이름)'],
          ['`` `코드` `` · 줄 앞뒤 ```` ``` ````', '코드 글꼴 · 코드 상자'],
          ['`- [x] 할 일`', '☑ 체크 목록'],
          ['`> [!TIP]` 다음 줄 `> 내용`', '색깔 알림 상자 (NOTE · TIP · IMPORTANT · WARNING · CAUTION)'],
        ],
      },
      { kind: 'tip', title: '줄바꿈이 안 돼요!', body: '마크다운에서는 **엔터 한 번은 줄바꿈이 아니에요** — 한 문단으로 이어 붙어요. 문단을 나누려면 **빈 줄을 하나** 넣어요. 같은 문단 안에서 줄만 바꾸려면 줄 끝에 빈칸 두 개나 `\\` 를 써요.' },
      { kind: 'text', title: '좋은 README 의 네 가지', body: '① **무엇** — 한 줄 소개\n② **어떻게** — 쓰는 법이나 화면 설명\n③ **주소** — 웹사이트(Pages) 주소\n④ **만든 사람·도구** — 아이디, 쓴 언어. (실명·학번은 쓰지 않아요)' },
      { kind: 'text', title: '✨ 프로필 README', body: '저장소 이름을 **내 아이디와 똑같이** 만들고(공개 + README) README.md 를 쓰면, 그 내용이 **내 프로필 맨 위**에 보여요. 깃허브의 자기소개 페이지가 되는 거예요. 만들 때 「✨special✨ repository」 라는 안내가 떠요.' },
    ],
    real: [
      '내 저장소에서 `README.md` 를 열고 ✏️ 를 누른다',
      '`#` 제목, 한 줄 소개, `-` 목록, 웹사이트 링크를 쓴다',
      `**${L.preview}** 탭으로 어떻게 보이는지 확인한다`,
      `${b(L.commitChangesDots)} → 메시지 → ${b(L.commitChanges)}`,
      `(도전) ${b(L.plus)} → ${b(L.newRepoMenu)} 에서 이름을 **내 아이디와 똑같이** → Public · Add README → 만들기`,
      '그 README 를 고쳐 자기소개를 쓰고, 내 프로필에 나타나는지 확인한다',
    ],
    mistakes: [
      { bad: '`#제목` 처럼 # 뒤에 띄어쓰기를 안 했다', why: '깃허브 마크다운은 `#` 다음에 한 칸이 있어야 제목으로 알아봐요.', fix: '`# 제목` 처럼 한 칸 띄어요.' },
      { bad: '엔터를 쳤는데 줄이 안 바뀌고 이어 붙는다', why: '엔터 한 번은 같은 문단으로 취급돼요.', fix: '빈 줄을 하나 넣어 문단을 나눠요.' },
      { bad: '그림이 안 보이고 깨진 아이콘만 나온다', why: '`![설명](Logo.svg)` 의 파일 이름이 실제 `logo.svg` 와 대소문자가 다르거나, 그 파일을 안 올렸어요.', fix: '파일 목록의 이름을 그대로 베껴 써요.' },
      { bad: '프로필 README 를 Private 로 만들었다', why: '비공개 저장소는 남이 볼 수 없어서 프로필에 나오지 않아요.', fix: '아이디와 같은 이름의 저장소는 Public 으로 만들어요.' },
    ],
    mission: 'u4',
    quiz: [
      { type: 'choice', q: '마크다운에서 큰 제목을 쓰는 방법은?', choices: ['#제목', '# 제목', '**제목**', '<제목>'], answer: 1, hint: '# 뒤를 잘 보세요.', explain: '`#` 다음에 한 칸을 띄어야 제목이 돼요.' },
      { type: 'choice', q: '문단을 나누려면?', choices: ['엔터를 한 번 친다', '빈 줄을 하나 넣는다', '마침표를 두 번 찍는다', '문단을 나눌 수 없다'], answer: 1, hint: '엔터 한 번은 이어 붙어요.', explain: '마크다운은 빈 줄로 문단을 나눠요.' },
      { type: 'choice', q: '아이디가 `blue-cat-07` 일 때 프로필 README 를 쓰려면 어떤 저장소를 만들까?', choices: ['profile', 'README', 'blue-cat-07', 'blue-cat-07.github.io'], answer: 2, hint: '✨special✨ repository.', explain: '아이디와 같은 이름의 공개 저장소에 README.md 를 두면 프로필에 보여요. `아이디.github.io` 는 사용자 웹사이트용 이름이에요.' },
      { type: 'ox', q: 'README 에 내 실명과 학번을 써 두면 선생님이 찾기 쉬우니 좋다.', answer: false, hint: '공개 저장소는 누구나 봐요.', explain: 'README 는 인터넷에 공개돼요. 아이디만 쓰고 개인정보는 쓰지 않아요.' },
    ],
  },

  // ───────────────────────── 5 ─────────────────────────
  {
    id: 'u5', no: 5, icon: '🌐', title: 'Pages 켜기', sub: '내 웹페이지를 인터넷 주소로',
    extra: { id: 'hospital', label: '🏥 404 병원 · 🔍 점검기' },
    concept: [
      { kind: 'analogy', title: 'Pages = 저장소를 전시장으로', body: '지금까지 저장소는 「작업실」 이었어요. **GitHub Pages** 를 켜면 저장소의 HTML 파일을 **인터넷 주소**로 열어 주는 「전시장」 이 생겨요. 무료이고, 서버를 빌릴 필요가 없어요.' },
      {
        kind: 'table', title: '내 웹사이트 주소',
        head: ['저장소 이름', '웹사이트 주소'],
        rows: [
          ['`my-first-web` (보통 저장소)', '`https://아이디.github.io/my-first-web/`'],
          ['`아이디.github.io` (특별한 이름)', '`https://아이디.github.io/` — 사용자 대표 사이트'],
        ],
      },
      { kind: 'text', title: '켜는 순서', body: `${b(L.settings)} → 왼쪽 **${L.pages}** → **${L.buildAndDeployment}** 의 **${L.source}** 를 **${L.deployFromBranch}** 로 → **${L.branch}** 를 \`main\` · \`${L.root}\` 로 → ${b(L.save)}.\n처음에는 Branch 가 **${L.none}** 이라 꺼져 있어요. 저장하면 Actions 가 사이트를 만들기 시작하고, 보통 1분 안팎(길게는 10분)이 지나면 위쪽에 주소와 ${b(L.visitSite)} 단추가 나타나요.` },
      { kind: 'warn', title: 'Pages 가 켜지는 조건', body: '① 무료 계정은 **공개(Public) 저장소**에서만 켤 수 있어요.\n② 첫 화면은 고른 폴더 **맨 위 칸의 `index.html`** — 없으면 README.md 가 대신 보여요.\n③ 주소의 저장소 이름은 **대소문자까지** 같아야 해요.\n④ 고친 내용은 **다시 배포가 끝나야** 보여요. 안 바뀌었으면 Actions 를 보고, 끝났으면 새로 고침해요.' },
      { kind: 'tip', title: '저장소 소개(About)에 주소 걸기', body: `저장소 첫 화면 오른쪽 **${L.about}** 의 ⚙ → **${L.useWebsite}** 를 체크하면 Pages 주소가 웹사이트 칸에 들어가요. 저장소에 온 사람이 사이트를 바로 찾을 수 있어요.` },
      { kind: 'tip', title: '빌드가 필요한 앱은?', body: `Vite·React 처럼 \`npm run build\` 를 해야 하는 앱은 Source 를 **${L.ghActions}** 로 두고 직접 만든 자동 작업으로 배포해요. 「Deploy from a branch」 로 두면 개발용 껍데기가 보여 **흰 화면**이 나와요. — Lv.2 에서 배워요.` },
    ],
    real: [
      '저장소가 **Public** 이고, 맨 위 칸에 `index.html` 이 있는지 확인한다',
      `${b(L.settings)} → 왼쪽 메뉴 **${L.pages}** 를 연다`,
      `**${L.source}** 가 **${L.deployFromBranch}** 인지 확인한다`,
      `**${L.branch}** 를 \`main\` 으로, 폴더를 \`${L.root}\` 로 고르고 ${b(L.save)}`,
      '1~2분 기다리며 **Actions** 탭에서 노란 동그라미가 초록 ✓ 가 되는지 본다',
      `Settings → Pages 위쪽의 ${b(L.visitSite)} 로 사이트를 연다`,
      '주소(`https://아이디.github.io/저장소이름/`)를 **휴대폰으로도** 열어 본다',
      `저장소 첫 화면 **${L.about}** ⚙ → **${L.useWebsite}** 체크 → ${b(L.saveChanges)}`,
    ],
    mistakes: [
      { bad: '「404 There isn’t a GitHub Pages site here.」 가 나온다', why: 'Pages 를 안 켰거나, 아직 배포 중이거나, 주소의 아이디·저장소 이름이 틀렸거나(대소문자), 저장소가 비공개예요.', fix: 'Settings → Pages 와 Actions 를 확인하고, 주소를 저장소 이름과 한 글자씩 견줘요.' },
      { bad: '「404 File not found」 가 나온다', why: '사이트는 있는데 맨 위 칸에 index.html 이 없어요(폴더 안에 있거나 이름이 달라요).', fix: '파일 목록 맨 위 칸에 정확히 `index.html` 이 있게 해요.' },
      { bad: '내 웹페이지 대신 README 내용이 보인다', why: 'index.html 이 없어서 깃허브가 README.md 를 첫 화면으로 보여 주는 거예요.', fix: 'HTML 파일 이름을 `index.html` 로 바꿔요.' },
      { bad: '고쳤는데 사이트가 그대로다', why: '다시 만드는 중(Actions 🟡)이거나 브라우저가 예전 화면을 기억하고 있어요.', fix: 'Actions 가 ✓ 가 된 뒤 새로 고침(Ctrl+F5)해요.' },
    ],
    mission: 'u5',
    quiz: [
      { type: 'choice', q: '아이디 `blue-cat-07`, 저장소 `my-web` 의 Pages 주소는?', choices: ['https://github.com/blue-cat-07/my-web', 'https://blue-cat-07.github.io/my-web/', 'https://my-web.github.io/blue-cat-07/', 'https://pages.github.com/my-web'], answer: 1, hint: '아이디.github.io/저장소이름/', explain: '프로젝트 사이트 주소는 `https://아이디.github.io/저장소이름/` 꼴이에요.' },
      { type: 'choice', q: '「404 File not found」 가 나올 때 가장 먼저 확인할 것은?', choices: ['인터넷 속도', '맨 위 칸에 index.html 이 있는지', '저장소의 별 개수', '내 프로필 사진'], answer: 1, hint: '사이트는 있는데 「파일」 을 못 찾았대요.', explain: '사이트가 있는데 첫 화면 파일(index.html)을 못 찾을 때 나오는 화면이에요.' },
      { type: 'ox', q: 'Pages 를 켜면 Save 를 누르는 순간 바로 사이트가 열린다.', answer: false, hint: 'Actions 가 하는 일.', explain: '저장하면 Actions 가 사이트를 만드는 데 1분 안팎(길게는 10분) 걸려요.' },
      { type: 'ox', q: '주소의 저장소 이름은 대소문자까지 똑같이 적어야 한다.', answer: true, hint: '`my-web` 과 `My-Web`.', explain: '아이디 부분은 대소문자를 가리지 않지만, 저장소 이름과 파일 이름은 가려요.' },
    ],
  },

  // ───────────────────────── 6 ─────────────────────────
  {
    id: 'u6', no: 6, icon: '⚙️', title: 'Actions 보기', sub: '배포 로봇의 일지 읽기',
    concept: [
      { kind: 'analogy', title: 'Actions = 깃허브의 일하는 로봇', body: 'Pages 를 켜 두면 내가 커밋할 때마다 깃허브의 로봇이 **사이트를 새로 만들어 올려요**. 그 작업 일지가 **Actions** 탭이에요. 내가 만들지 않아도 `pages-build-deployment` 라는 자동 작업이 저절로 생겨요.' },
      {
        kind: 'table', title: 'Actions 에서 볼 수 있는 것',
        head: ['보이는 것', '뜻'],
        rows: [
          ['실행 목록 **pages build and deployment**', '커밋 한 번 = 실행 한 번. 맨 위가 가장 최근'],
          ['🟡 노란 동그라미', '차례를 기다리거나 진행 중 — 사이트는 아직 예전 것'],
          ['✅ 초록 체크', '성공 — 새 사이트가 올라갔어요'],
          ['❌ 빨간 ✕', '실패 — **사이트는 예전 그대로**. 로그에서 까닭을 찾아요'],
          ['작업(job) 셋: **build → report-build-status → deploy**', '만들기 → 결과 알리기 → 올리기. 보통 다 합쳐 40초 안팎'],
          ['작업을 누르면 나오는 **로그**', '로봇이 일하며 남긴 메모. 빨간 줄에 파일 이름·줄 번호가 있어요'],
          [`${b(L.rerunJobs)}`, '같은 커밋으로 다시 돌리기. **고치지 않으면 또 실패**해요'],
        ],
      },
      { kind: 'warn', title: '초록 ✓ ≠ 내 화면이 맞다', body: '✓ 는 「로봇이 일을 끝냈다」 는 뜻이지 「내가 원하는 화면이 나온다」 는 뜻이 아니에요. index.html 을 폴더 안에 넣어도 Actions 는 ✓ 예요. **배포 뒤에는 꼭 주소를 직접 열어** 확인해요.' },
      { kind: 'text', title: '왜 README 때문에 실패할까?', body: '깃허브의 사이트 만드는 도구(Jekyll)는 `.md` 파일 속 `{% … %}` 를 **명령**으로 읽어요. 다른 프로그램의 코드 예시를 README 에 붙여 넣다가 `{% 모르는명령 %}` 이 들어가면 「Unknown tag」 오류로 실패해요. 로그의 빨간 줄이 파일 이름과 줄 번호를 알려 줘요.\n(저장소 맨 위 칸에 빈 파일 `.nojekyll` 을 두면 이 도구를 건너뛰어요.)' },
    ],
    real: [
      `Pages 를 켠 저장소에서 ${b(L.actions)} 탭을 연다`,
      `**${L.allWorkflows}** 목록에서 맨 위 **${L.pagesRunTitle}** 를 누른다`,
      '**build · report-build-status · deploy** 세 작업이 모두 ✓ 인지 본다',
      '**build** 를 눌러 로그를 펼쳐 본다',
      'deploy 아래에 적힌 사이트 주소를 눌러 **직접 열어 본다**',
      '(실패했다면) 빨간 줄의 **파일 이름·줄 번호**를 찾아 그 파일을 고치고 다시 커밋한다',
    ],
    mistakes: [
      { bad: 'Actions 가 ✓ 라서 사이트도 괜찮겠지 하고 확인을 안 했다', why: '✓ 는 작업이 끝났다는 뜻일 뿐이에요. 404·흰 화면이어도 ✓ 일 수 있어요.', fix: '배포 뒤에는 주소를 직접 열어 봐요.' },
      { bad: '빨간 ✕ 가 떴는데 [[Re-run jobs]] 만 계속 눌렀다', why: '같은 커밋을 다시 돌리면 같은 까닭으로 또 실패해요.', fix: '로그의 빨간 줄에서 까닭을 찾아 파일을 고친 뒤 커밋해요.' },
      { bad: '빨간 ✕ 인데 사이트가 열려서 괜찮은 줄 알았다', why: '실패하면 사이트는 **마지막으로 성공한 예전 것**이 그대로 보여요. 고친 내용이 안 올라간 거예요.', fix: '실패한 실행의 로그를 보고 고쳐요.' },
    ],
    mission: 'u6',
    quiz: [
      { type: 'choice', q: 'Actions 의 실행이 빨간 ✕ 일 때 웹사이트는?', choices: ['404 가 된다', '흰 화면이 된다', '마지막으로 성공한 예전 사이트가 그대로 보인다', '저장소가 비공개로 바뀐다'], answer: 2, hint: '실패하면 「올리기(deploy)」 를 안 해요.', explain: 'build 가 실패하면 deploy 를 건너뛰어서 예전 사이트가 그대로 남아요.' },
      { type: 'choice', q: '빌드 실패의 까닭을 찾으려면 어디를 볼까?', choices: ['저장소의 별 개수', '실패한 작업(build)의 로그 빨간 줄', '내 프로필', 'Settings → General'], answer: 1, hint: '로봇의 일지.', explain: '로그의 빨간 줄에 무엇이·어느 파일 몇째 줄에서 잘못됐는지가 적혀 있어요.' },
      { type: 'ox', q: 'Actions 가 초록 ✓ 이면 내 사이트가 원하는 대로 보이는 것이 확실하다.', answer: false, hint: '폴더 안 index.html 도 ✓ 예요.', explain: '✓ 는 작업이 끝났다는 뜻일 뿐, 화면이 맞는지는 주소를 열어 봐야 알아요.' },
      { type: 'ox', q: '원인을 고치지 않고 Re-run jobs 를 누르면 같은 까닭으로 또 실패한다.', answer: true, hint: '같은 커밋을 다시 돌려요.', explain: 'Re-run 은 같은 파일로 다시 돌릴 뿐이에요. 파일을 고쳐 새로 커밋해야 해요.' },
    ],
  },

  // ───────────────────────── 7 ─────────────────────────
  {
    id: 'u7', no: 7, icon: '🤝', title: '포크와 풀 리퀘스트', sub: '남의 저장소에 기여하기',
    extra: { id: 'receive', label: '📥 PR 받아 보기' },
    concept: [
      { kind: 'analogy', title: '포크와 PR = 복사해서 고치고, 편지로 제안하기', body: '다른 사람의 저장소는 내가 바로 고칠 수 없어요. 그래서\n① **포크(Fork)** — 그 저장소를 내 계정으로 통째로 복사해요.\n② **내 포크에서** 파일을 고치고 커밋해요. 원본은 그대로예요.\n③ **풀 리퀘스트(PR)** — 원래 주인에게 「제가 고친 것을 끌어가(pull) 주세요」 라는 제안서를 보내요.\n④ 주인이 읽어 보고 **Merge(받아들이기)** 하면 원본에 들어가요. 마음에 안 들면 댓글을 달거나 닫아요.' },
      {
        kind: 'table', title: '포크 화면에 보이는 말',
        head: ['문구', '뜻'],
        rows: [
          ['`forked from 원래주인/저장소`', '이 저장소는 포크(복사본)예요'],
          ['`This branch is up to date with …`', '원본과 똑같아요'],
          ['`1 commit ahead of …`', '내가 원본보다 1개 더 커밋했어요 → PR 로 보낼 수 있어요'],
          ['`2 commits behind …`', '원본이 그사이 바뀌었어요 → [[Sync fork]] 로 받아 와요'],
        ],
      },
      { kind: 'tip', title: '여럿이 한 저장소에 PR 을 보낼 때', body: '모두가 같은 파일(README.md)을 고치면 서로 **충돌(conflict)** 이 나요. 그래서 반 방명록처럼 **한 사람 = 파일 하나**(`students/내아이디.md`)로 정하면 충돌 없이 모두 받아들여질 수 있어요. 충돌을 푸는 법은 Lv.2 에서 배워요.' },
      { kind: 'text', title: 'PR 을 받는 쪽이라면', body: `내 저장소에 PR 이 오면 ${b(L.pulls)} 탭에 숫자가 붙어요. **${L.filesChanged}** 에서 초록(+)·빨강(−) 줄을 꼭 읽어 본 뒤 ${b(L.mergePR)} → ${b(L.confirmMerge)} 로 받아들여요. 이상한 코드가 섞여 있지 않은지 확인하는 것이 주인의 몫이에요.` },
      { kind: 'warn', title: '좋은 PR 예절', body: '제목에는 **무엇을**, 설명에는 **왜 · 확인해 줄 것**을 써요. 부탁받지 않은 파일은 건드리지 않아요. 주인이 댓글로 고쳐 달라고 하면 **내 포크에서 고쳐 커밋**하면 같은 PR 에 저절로 더해져요.' },
    ],
    real: [
      `원본 저장소 오른쪽 위 ${b(L.fork)} → ${b(L.createFork)}`,
      '주소가 `github.com/내아이디/저장소` 로 바뀌고 「forked from …」 이 보이는지 확인한다',
      `**내 포크에서** ${b(L.addFile)} → ${b(L.createNewFile)} (예: \`students/내아이디.md\`) → ${b(L.commitChanges)}`,
      `「1 commit ahead」 를 확인하고 ${b(L.contribute)} → ${b(L.openPR)} (또는 노란 띠의 ${b(L.comparePR)})`,
      `제목·설명을 쓰고 ${b(L.createPR)}`,
      '원본 주인의 댓글을 기다리고, 고쳐 달라는 것이 있으면 내 포크에서 고친다',
      `원본이 바뀌어 「behind」 가 보이면 내 포크에서 ${b(L.syncFork)} → ${b(L.updateBranch)}`,
      `(받는 쪽) ${b(L.pulls)} → PR → **${L.filesChanged}** 확인 → ${b(L.mergePR)} → ${b(L.confirmMerge)}`,
    ],
    mistakes: [
      { bad: '원본 저장소에서 바로 고치려고 했더니 「You need to fork…」 가 뜬다', why: '남의 저장소는 쓰기 권한이 없어요.', fix: '먼저 Fork 하고, 주소가 내 아이디로 바뀐 포크에서 고쳐요.' },
      { bad: '방명록에 내 파일 말고 README 까지 고쳐서 보냈다', why: '모두가 README 를 고치면 충돌이 나고, 주인은 부탁하지 않은 변경을 받기 어려워요.', fix: '내 포크에서 그 파일을 원래대로 되돌려 커밋하면 PR 이 저절로 고쳐져요.' },
      { bad: '몇 주 전에 만든 포크에서 바로 고쳐 PR 을 보냈다', why: '그사이 원본이 바뀌어 내 포크가 뒤처져(behind) 있으면 충돌이 나기 쉬워요.', fix: '고치기 전에 Sync fork 로 최신을 받아 와요.' },
      { bad: 'Files changed 를 안 보고 친구 PR 을 받아들였다', why: '실수로 다른 파일을 지웠거나 이상한 코드가 들어 있을 수 있어요.', fix: '받아들이기 전에 언제나 Files changed 를 읽어요.' },
    ],
    mission: 'u7',
    mission2: 'u7b',
    quiz: [
      { type: 'choice', q: '다른 사람 저장소의 오타를 고쳐 주고 싶다. 첫 번째로 할 일은?', choices: ['원본에서 바로 Edit file', 'Fork 로 내 계정에 복사', '저장소 이름 바꾸기', 'Settings → Danger Zone'], answer: 1, hint: '남의 저장소에는 쓰기 권한이 없어요.', explain: '포크 → 내 포크에서 고치기 → PR 순서예요.' },
      { type: 'choice', q: '내 포크에 `3 commits behind` 가 보인다. 뜻은?', choices: ['내가 3개 더 커밋했다', '원본에 내가 못 받은 커밋이 3개 있다', 'PR 이 3개 열려 있다', '3명이 별을 눌렀다'], answer: 1, hint: 'behind = 뒤처짐.', explain: '원본이 그사이 3번 바뀌었어요. Sync fork 로 받아 와요.' },
      { type: 'choice', q: '반 친구 30명이 한 방명록에 PR 을 보낼 때 충돌을 막는 좋은 방법은?', choices: ['모두 README.md 맨 아래에 한 줄씩 쓴다', '한 사람이 파일 하나씩 만든다 (students/아이디.md)', '모두 같은 시간에 보낸다', 'PR 대신 원본을 직접 고친다'], answer: 1, hint: '같은 파일을 여럿이 고치면 충돌.', explain: '서로 다른 파일을 만들면 겹치는 곳이 없어 모두 받아들여질 수 있어요.' },
      { type: 'ox', q: 'PR 을 보낸 뒤 내 포크에서 커밋을 더 하면 같은 PR 에 저절로 더해진다.', answer: true, hint: 'PR 은 「내 포크의 main」 을 보내는 것.', explain: '그래서 주인이 고쳐 달라고 하면 내 포크에서 고치기만 하면 돼요.' },
    ],
  },

  // ───────────────────────── 8 ─────────────────────────
  {
    id: 'u8', no: 8, icon: '🏁', title: '종합 미션', sub: '처음부터 끝까지 혼자서',
    extra: { id: 'cert', label: '🎓 수료' },
    concept: [
      { kind: 'text', title: '지금까지 배운 길', body: '저장소 만들기 → 파일 올리기(index.html 맨 위 칸) → README 쓰기 → Pages 켜기 → Actions 확인 → 주소 열어 보기 → About 에 주소 걸기.\n이번 미션은 **반짝이는 안내 없이** 이 길을 혼자 걸어요. 막히면 힌트를 열거나 앞 단원을 다시 봐도 돼요.' },
      { kind: 'tip', title: '진짜 깃허브로 가기 전에', body: '연습 화면과 진짜 깃허브는 배치·색이 조금 달라요. **단추 이름**으로 찾으세요. 진짜에서는 시간을 앞당기는 ⏩ 단추가 없으니 Actions 를 1~2분 기다려요.' },
      { kind: 'text', title: '다음 단계 (Lv.2 미리 보기)', body: '깃을 내 컴퓨터에 설치하고 명령어로 올리기 · GitHub Desktop · VS Code 로 올리기 · 브랜치와 충돌 풀기 · 내 자동 작업(Actions 워크플로) 만들기 · Vite 앱을 빌드해서 배포하기.' },
    ],
    real: [
      '진짜 깃허브에서 새 **공개** 저장소를 만든다 (README 넣기)',
      '내 웹페이지 파일을 올린다 — `index.html` 은 **맨 위 칸**, 커밋 메시지는 직접',
      'README 에 제목·소개·목록·사이트 주소를 쓴다 (실명·학번 ❌)',
      `${b(L.settings)} → **${L.pages}** → \`main\` · \`${L.root}\` → ${b(L.save)}`,
      `${b(L.actions)} 에서 ✓ 를 확인한다`,
      '주소를 **휴대폰으로** 열어 내 화면이 맞는지 본다',
      `**${L.about}** ⚙ 에 Pages 주소를 건다`,
      '주소를 선생님(또는 친구)에게 보내고, 친구 사이트도 열어 본다',
    ],
    mistakes: [
      { bad: '연습 화면에서는 됐는데 진짜에서 단추가 안 보인다', why: '깃허브는 화면을 자주 바꾸고, 창 폭이 좁으면 메뉴가 ⋯ 안으로 숨어요.', fix: '창을 넓히고, 단추 이름(영어)으로 찾아요. 자동 번역은 꺼요.' },
      { bad: '진짜에서 Save 를 누르고 바로 주소를 열었더니 404', why: '진짜는 ⏩ 가 없어서 배포가 끝날 때까지 기다려야 해요.', fix: 'Actions 가 ✓ 가 될 때까지 1~2분 기다린 뒤 새로 고침해요.' },
    ],
    mission: 'u8',
    quiz: [
      { type: 'choice', q: '웹페이지를 Pages 로 공개하는 순서로 알맞은 것은?', choices: ['Pages 켜기 → 저장소 만들기 → 파일 올리기', '저장소 만들기 → 파일 올리기 → Pages 켜기 → Actions 확인 → 주소 열기', '파일 올리기 → 저장소 만들기 → 주소 열기', 'Actions 켜기 → Pages 켜기 → 저장소 만들기'], answer: 1, hint: '그릇 → 내용 → 전시.', explain: '저장소(그릇)를 만들고, 파일(내용)을 넣고, Pages(전시)를 켠 뒤 Actions 와 주소로 확인해요.' },
      { type: 'choice', q: '사이트 주소를 열었더니 README 내용이 보인다. 가장 알맞은 해결책은?', choices: ['README 를 지운다', 'HTML 파일 이름을 index.html 로 맞추고 맨 위 칸에 둔다', '저장소를 비공개로 바꾼다', 'Re-run jobs 를 누른다'], answer: 1, hint: 'index.html 이 없을 때의 대신 화면.', explain: 'index.html 이 없으면 README 를 첫 화면으로 보여 줘요.' },
      { type: 'ox', q: '연습 화면에서 해 본 것과 똑같은 단추 이름을 진짜 깃허브에서도 찾으면 된다.', answer: true, hint: '이 앱이 영어 단추 이름을 가르친 까닭.', explain: '배치는 달라도 단추 이름은 같아요. 단추 이름은 앱 안에 기준일과 함께 적어 두었어요.' },
    ],
  },
];

export const unitById = (id) => UNITS.find((u) => u.id === id) || null;
