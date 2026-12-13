/*!
 * 깃허브 첫걸음 Lv.1 — 덤 화면의 자료 (404 병원 · 마크다운 연습장)
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * ⚠ DOM 을 만들지 말 것 — node 로 불러다 시험한다.
 * 404 문구는 실제 Pages 주소에서 확인한 것(2026-12-13)을 그대로 옮겼다.
 */
export const P404_SITE = ['404', 'There isn’t a GitHub Pages site here.', 'If you’re trying to publish one, read the full documentation to learn how to set up GitHub Pages for your repository, organization, or user account.'];
export const P404_FILE = ['404', 'File not found', 'The site configured at this address does not contain the requested file.', 'If this is your site, make sure that the filename case matches the URL as well as any file permissions. For root URLs (like http://example.com/) you must provide an index.html file.'];

/** 404 병원 환자들 — answer 는 choices 의 번호 */
export const HOSPITAL = [
  {
    id: 'nosite', symptom: 'Settings 에서 Pages 를 켠 지 10초 만에 주소를 열었어요.',
    screen: { kind: 'p404', lines: P404_SITE },
    context: 'Actions 탭에는 노란 동그라미 🟡 가 돌고 있어요.',
    choices: ['index.html 이 폴더 안에 있다', '아직 사이트를 만드는 중이다', '저장소 이름이 너무 길다', '인터넷이 끊겼다'],
    answer: 1,
    why: 'Pages 는 Save 를 누른 뒤 Actions 가 사이트를 다 만들어야 열려요. 🟡 는 아직 진행 중이라는 뜻이에요.',
    fix: 'Actions 가 초록 ✓ 가 될 때까지 1~2분 기다린 뒤 새로 고침해요.',
  },
  {
    id: 'folder', symptom: '웹앱 폴더를 통째로 끌어다 올리고 Pages 를 켰어요. Actions 는 ✓ 예요.',
    screen: { kind: 'p404', lines: P404_FILE },
    context: '저장소 파일 목록: 📁 my-web · 📄 README.md',
    choices: ['Actions 가 실패했다', 'index.html 이 맨 위 칸이 아니라 my-web 폴더 안에 있다', '공개 저장소라서', 'README.md 를 지워야 한다'],
    answer: 1,
    why: '「File not found」 는 사이트는 있는데 첫 화면 파일을 못 찾았다는 뜻이에요. 맨 위 칸에 index.html 이 없어요.',
    fix: 'my-web 폴더를 지우고, 폴더 **안의 파일들**을 맨 위 칸에 다시 올려요.',
  },
  {
    id: 'readme', symptom: '주소를 열었더니 내 웹페이지가 아니라 README 글이 보여요.',
    screen: { kind: 'readme', lines: ['# my-first-web', '나의 첫 웹페이지', '(깔끔한 기본 테마로 README 가 보이는 화면)'] },
    context: '저장소 파일 목록: 📄 README.md · 📄 내 웹앱.html',
    choices: ['index.html 이 없어서 README 를 대신 보여 준다', '마크다운을 잘못 썼다', '저장소가 비공개다', 'Actions 가 실패했다'],
    answer: 0,
    why: '첫 화면 파일 `index.html` 이 없으면 깃허브는 README.md 를 첫 화면으로 보여 줘요.',
    fix: '`내 웹앱.html` 을 열고 ✏️ 에서 이름을 `index.html` 로 바꿔 저장해요.',
  },
  {
    id: 'case', symptom: '파일 이름이 `Index.html` 이에요. 주소를 열면 README 가 보이거나 404 가 나와요.',
    screen: { kind: 'p404', lines: P404_FILE },
    context: '주소: blue-cat-07.github.io/my-web/index.html',
    choices: ['대문자 I 때문에 다른 파일로 본다', '.html 을 빼야 한다', '아이디에 숫자가 있어서', '파일이 너무 크다'],
    answer: 0,
    why: 'Pages 는 파일 이름의 대소문자를 가려요. `Index.html` 과 `index.html` 은 다른 파일이에요.',
    fix: '파일 이름을 소문자 `index.html` 로 바꿔요.',
  },
  {
    id: 'repocase', symptom: '친구가 「사이트가 없다」 고 해요. 친구가 친 주소는 blue-cat-07.github.io/My-Web/ 이에요.',
    screen: { kind: 'p404', lines: P404_SITE },
    context: '진짜 저장소 이름은 `my-web` 이에요.',
    choices: ['아이디를 대문자로 써야 한다', '주소의 저장소 이름 대소문자가 다르다', '친구 컴퓨터가 고장 났다', 'Pages 가 꺼졌다'],
    answer: 1,
    why: '아이디 부분(blue-cat-07.github.io)은 대소문자를 가리지 않지만, 저장소 이름 부분은 가려요.',
    fix: '주소를 저장소 이름과 똑같이 `my-web` 으로 알려 줘요. README 에 주소를 링크로 걸어 두면 실수가 줄어요.',
  },
  {
    id: 'rename', symptom: '저장소 이름을 `my-first-web` 에서 `portfolio` 로 바꾼 다음부터 예전 주소가 안 열려요.',
    screen: { kind: 'p404', lines: P404_SITE },
    context: '예전 주소: blue-cat-07.github.io/my-first-web/',
    choices: ['이름을 바꾸면 Pages 주소도 바뀌고 예전 주소는 넘겨주지 않는다', '이름을 바꾸면 Pages 가 꺼진다', '이름은 한 번만 바꿀 수 있다', '저장소가 지워졌다'],
    answer: 0,
    why: '저장소 주소는 새 이름으로 넘겨주지만, Pages 웹사이트 주소는 넘겨주지 않아요.',
    fix: '새 주소 `blue-cat-07.github.io/portfolio/` 를 알려 주거나 이름을 되돌려요.',
  },
  {
    id: 'private', symptom: 'Settings → Pages 에 「Upgrade or make this repository public to enable Pages」 가 보여요.',
    screen: { kind: 'note', lines: ['⚙ Settings → Pages', 'Upgrade or make this repository public to enable Pages'] },
    context: '저장소 이름 옆 배지: Private',
    choices: ['돈을 내야만 Pages 를 쓸 수 있다', '무료 계정은 공개 저장소에서만 Pages 를 켤 수 있다', '파일이 없어서', '아이디가 틀려서'],
    answer: 1,
    why: '무료 계정의 Pages 는 공개(Public) 저장소에서만 켜져요.',
    fix: '공개해도 되는 내용인지 확인한 뒤 Settings → Danger Zone 에서 Public 으로 바꿔요.',
  },
  {
    id: 'white', symptom: 'AI 와 함께 만든 웹앱(package.json · vite.config.js · src 폴더가 있음)을 그대로 올렸더니 **흰 화면**만 나와요.',
    screen: { kind: 'white', lines: [' ', '(아무것도 없는 흰 화면)'] },
    context: 'Actions 는 ✓ 이고, index.html 도 맨 위 칸에 있어요.',
    choices: ['색깔 설정이 흰색이다', '빌드가 필요한 프로젝트의 개발용 index.html 이 올라가 있다', '인터넷이 느리다', 'README 가 없어서'],
    answer: 1,
    why: 'Vite 같은 도구로 만든 앱의 index.html 은 「빌드 전 껍데기」 예요. 그 안의 `/src/main.js` 를 못 찾아 아무것도 안 그려져요.',
    fix: '`npm run build` 로 만든 결과물(dist)을 배포해야 해요 — Lv.2 에서 배워요. 지금은 HTML 한 파일로 된 웹페이지를 올려요.',
  },
  {
    id: 'old', symptom: 'index.html 의 제목을 고쳐 저장했는데, 사이트는 예전 제목 그대로예요.',
    screen: { kind: 'site', lines: ['🌱 나의 첫 웹페이지', '(예전 제목이 그대로 보이는 사이트)'] },
    context: 'Actions 탭 맨 위 실행: ❌ (빨간 ✕)',
    choices: ['저장이 안 됐다', '새 실행이 실패해서 예전 사이트가 그대로 남아 있다', '제목은 바꿀 수 없다', '브라우저가 고장 났다'],
    answer: 1,
    why: '빌드가 실패하면 deploy 를 건너뛰어 **마지막으로 성공한 사이트**가 그대로 보여요.',
    fix: '실패한 실행의 build 로그에서 빨간 줄(파일 이름·줄 번호)을 찾아 고치고 다시 커밋해요.',
  },
  {
    id: 'image', symptom: '사이트는 열리는데 로고 그림만 깨진 아이콘으로 보여요.',
    screen: { kind: 'site', lines: ['🖼️✕ 나의 포트폴리오', '(그림 자리에 깨진 아이콘)'] },
    context: 'index.html 에는 `<img src="images/Logo.png">`, 저장소에는 `images/logo.png`',
    choices: ['그림 파일이 너무 작다', '파일 경로의 대소문자가 다르다', 'Pages 는 그림을 못 보여 준다', 'Actions 를 다시 돌려야 한다'],
    answer: 1,
    why: '`Logo.png` 와 `logo.png` 는 다른 파일이에요. 내 컴퓨터(윈도우)에서는 열려도 Pages 에서는 안 열려요.',
    fix: 'HTML 의 경로를 저장소의 파일 이름과 글자 하나까지 똑같이 맞춰요.',
  },
];

/** 마크다운 연습장 단추 */
export const MD_SNIPPETS = [
  { label: '# 제목', title: '큰 제목', block: true, make: (s) => `# ${s || '제목'}\n` },
  { label: '## 중간 제목', title: '중간 제목', block: true, make: (s) => `## ${s || '중간 제목'}\n` },
  { label: '굵게', title: '**굵게**', make: (s) => `**${s || '굵은 글자'}**` },
  { label: '- 목록', title: '점 목록', block: true, make: (s) => `- ${s || '첫째'}\n- 둘째\n` },
  { label: '링크', title: '[글자](주소)', make: (s) => `[${s || '내 웹사이트'}](https://blue-cat-07.github.io/my-web/)` },
  { label: '`코드`', title: '코드 글꼴', make: (s) => `\`${s || 'index.html'}\`` },
  { label: '- [x] 할 일', title: '체크 목록', block: true, make: (s) => `- [x] ${s || '저장소 만들기'}\n- [ ] Pages 켜기\n` },
  { label: '표', title: '표', block: true, make: () => '| 쓴 것 | 하는 일 |\n| --- | --- |\n| HTML | 뼈대 |\n| CSS | 꾸미기 |\n' },
  { label: '💡 알림 상자', title: '> [!TIP]', block: true, make: (s) => `> [!TIP]\n> ${s || '단추를 눌러 보세요!'}\n` },
];

export const MD_SAMPLE = `# 🌱 나의 첫 웹페이지

버튼을 누르면 숫자가 올라가는 **아주 작은** 웹페이지예요.
`;

/** 「좋은 README」 도전 목표 — 자동으로 체크된다 */
export const MD_GOALS = [
  { text: '`# ` 로 시작하는 **제목**이 있다', test: (t) => /^#{1,6}\s+\S/m.test(t) },
  { text: '제목 아래 **소개 문장**이 한 줄 이상 있다', test: (t) => t.split('\n').some((l) => l.trim() && !/^\s*(#|[-*+]\s|\d+\.\s|>|\||```)/.test(l)) },
  { text: '`- ` 로 쓴 **목록**이 2줄 이상 있다', test: (t) => (t.match(/^\s*[-*+]\s+\S/gm) || []).length >= 2 },
  { text: '`[글자](https://…)` **링크**가 있다', test: (t) => /\[[^\]]+\]\(https?:\/\/[^)\s]+\)/.test(t) },
  { text: '`**굵게**` 꾸민 글자가 있다', test: (t) => /\*\*[^*\n]+\*\*/.test(t) },
  { text: '문단을 **빈 줄**로 나눴다', test: (t) => /\S\n[ \t]*\n\S/.test(t.trim()) },
];
