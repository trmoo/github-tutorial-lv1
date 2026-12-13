/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 깃허브 규칙 시험
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 실제 깃허브에서 확인한 규칙을 연습 화면이 그대로 흉내 내는지 본다.
 */
import { describe, ok, eq } from './harness.mjs';
import * as W from '../src/sim/world.js';

const txt = (path, content) => ({ path, content, kind: 'text', size: W.byteLen(content) });

export default function () {
  describe('저장소 이름 규칙', () => {
    eq(W.normalizeRepoName('my first web').name, 'my-first-web', '띄어쓰기는 - 로 바뀐다');
    ok(W.normalizeRepoName('my first web').changed, '바뀌었다고 알린다');
    eq(W.normalizeRepoName('my-web_2.0').name, 'my-web_2.0', '. - _ 는 그대로');
    eq(W.normalizeRepoName('내 웹앱').error, 'ascii', '한글만으로는 만들 수 없다');
    eq(W.normalizeRepoName('웹app').name, '-app', '한글 부분은 - 로 바뀐다');
    eq(W.normalizeRepoName('').error, 'empty', '빈 이름');
    eq(W.normalizeRepoName('a'.repeat(101)).error, 'long', '100자를 넘으면 안 된다');
    eq(W.checkUserId('my-id'), '', '바른 아이디');
    ok(W.checkUserId('my--id'), '붙임표 두 번은 안 된다');
    ok(W.checkUserId('홍길동'), '한글 아이디는 안 된다');
  });

  describe('저장소 만들기', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'my first web', desc: '첫 웹', readme: true });
    ok(r.ok, '만들어진다');
    eq(r.repo.name, 'my-first-web', '이름이 다듬어진다');
    eq(r.repo.files['README.md'].content, '# my-first-web\n첫 웹\n', 'README 는 제목 + 설명');
    eq(r.repo.commits[0].msg, 'Initial commit', '첫 커밋 이름');
    eq(w.mainRepo, 'my-id/my-first-web', '처음 만든 저장소가 연습 저장소가 된다');
    eq(W.createRepo(w, { name: 'My-First-Web' }).error, 'exists', '대소문자만 다른 같은 이름은 안 된다');
    const e = W.createRepo(w, { name: 'empty-one' });
    eq(Object.keys(e.repo.files).length, 0, 'README 를 안 넣으면 빈 저장소');
  });

  describe('파일 올리기 · 고치기 · 지우기', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'site', readme: true }).repo;
    const up = W.upload(w, r, '', [txt('my-web/index.html', '<h1>hi</h1>'), txt('my-web/style.css', 'a{}')], '');
    ok(up.ok, '폴더째 올리기');
    eq(up.commit.msg, 'Add files via upload', '메시지를 비우면 기본 메시지');
    eq(W.listDir(r, '').map((x) => x.name), ['my-web', 'README.md'], '폴더가 먼저 보인다');
    eq(W.upload(w, r, '', [{ path: 'big.zip', kind: 'blob', size: 26 * 1024 * 1024, content: '' }]).error, 'toobig', '25MiB 넘으면 안 된다');
    eq(W.upload(w, r, '', Array.from({ length: 101 }, (_, i) => txt(`f${i}.txt`, 'x'))).error, 'toomany', '한 번에 100개까지');
    const ed = W.editFile(w, r, 'my-web/index.html', 'index.html', '<h1>hi</h1>', '첫 화면을 맨 위로');
    ok(ed.ok && r.files['index.html'] && !r.files['my-web/index.html'], '이름 칸을 고쳐 옮기기');
    const dd = W.deleteDir(w, r, 'my-web');
    ok(dd.ok && !W.isDir(r, 'my-web'), '폴더째 지우기');
    eq(W.fileHistory(r, 'index.html').length, 1, '파일 기록');
    eq(W.editFile(w, r, 'index.html', 'index.html', '<h1>hi</h1>').error, 'nochange', '안 바꾸면 저장할 것이 없다');
  });

  describe('공개 범위와 Pages', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'site', readme: true }).repo;
    W.upload(w, r, '', [txt('index.html', '<h1>v1</h1>')], 'v1');
    W.setVisibility(w, r, 'private');
    eq(W.setPages(w, r, { branch: 'main' }).error, 'private', '무료 계정은 비공개 저장소에서 Pages 를 못 켠다');
    W.setVisibility(w, r, 'public');
    ok(W.setPages(w, r, { branch: 'main', folder: '/' }).ok, '공개면 켜진다');
    eq(W.latestRun(r).status, 'queued', '켜자마자 Actions 실행이 줄을 선다');
    eq(W.resolveSite(w, 'my-id.github.io', '/site/').type, '404site', '배포가 끝나기 전에는 사이트가 없다');
    W.tick(w, 10);
    eq(W.latestRun(r).status, 'in_progress', '조금 뒤 진행 중');
    W.tick(w, 60);
    eq(W.latestRun(r).conclusion, 'success', '1분쯤 뒤 성공');
    eq(W.latestRun(r).jobs.map((j) => j.name), ['build', 'report-build-status', 'deploy'], '작업 세 개');
    const s = W.resolveSite(w, 'my-id.github.io', '/site/');
    eq(s.type, 'file', '이제 열린다');
    eq(s.file.content, '<h1>v1</h1>', 'index.html 이 보인다');
    eq(W.resolveSite(w, 'my-id.github.io', '/site').type, 'redirect', '끝에 / 가 없으면 붙여 준다');
    eq(W.resolveSite(w, 'MY-ID.github.io', '/site/').type, 'file', '아이디 부분은 대소문자를 안 가린다');
    eq(W.resolveSite(w, 'my-id.github.io', '/Site/').type, '404site', '저장소 이름은 대소문자를 가린다');
    eq(W.pagesUrl(r), 'https://my-id.github.io/site/', 'Pages 주소');

    W.editFile(w, r, 'index.html', 'index.html', '<h1>v2</h1>', 'v2');
    W.tick(w, 5);
    eq(W.resolveSite(w, 'my-id.github.io', '/site/').file.content, '<h1>v1</h1>', '배포가 끝나기 전에는 옛 화면');
    W.tick(w, 60);
    eq(W.resolveSite(w, 'my-id.github.io', '/site/').file.content, '<h1>v2</h1>', '끝나면 새 화면');

    W.renameRepo(w, r, 'site2');
    eq(W.resolveSite(w, 'my-id.github.io', '/site/').type, '404site', '이름을 바꾸면 옛 주소는 넘겨주지 않는다');
    eq(W.resolveSite(w, 'my-id.github.io', '/site2/').type, 'file', '새 주소로 열린다');

    const v = W.setVisibility(w, r, 'private');
    ok(v.pagesOff, '비공개로 바꾸면 사이트가 내려간다');
    eq(W.resolveSite(w, 'my-id.github.io', '/site2/').type, '404site', '내려간 사이트');
  });

  describe('첫 화면 파일 찾기 (404 · README)', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'web', readme: true }).repo;
    W.upload(w, r, '', [txt('Index.html', '<h1>대문자</h1>')], '');
    W.setPages(w, r, { branch: 'main' });
    W.tick(w, 80);
    eq(W.resolveSite(w, 'my-id.github.io', '/web/').type, 'readme', 'Index.html 은 첫 화면이 아니다 — README 가 보인다');
    W.deleteFile(w, r, 'README.md');
    W.tick(w, 80);
    eq(W.resolveSite(w, 'my-id.github.io', '/web/').type, '404file', 'README 도 없으면 404 File not found');
    eq(W.resolveSite(w, 'my-id.github.io', '/web/Index.html').type, 'file', '이름을 정확히 적으면 열린다');
    eq(W.resolveSite(w, 'my-id.github.io', '/web/index.html').type, '404file', '소문자로는 못 연다');
    W.upload(w, r, '', [txt('app/index.html', '<h1>폴더 안</h1>')], '');
    W.tick(w, 80);
    eq(W.resolveSite(w, 'my-id.github.io', '/web/app').type, 'redirect', '폴더 주소는 / 를 붙인다');
    eq(W.resolveSite(w, 'my-id.github.io', '/web/app/').file.content, '<h1>폴더 안</h1>', '폴더 안 index.html 은 그 폴더 주소로 열린다');
  });

  describe('사용자 사이트 (아이디.github.io)', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'my-id.github.io', readme: true }).repo;
    W.upload(w, r, '', [txt('index.html', '<h1>me</h1>')], '');
    W.setPages(w, r, { branch: 'main' });
    W.tick(w, 80);
    eq(W.pagesUrl(r), 'https://my-id.github.io/', '주소 끝에 저장소 이름이 붙지 않는다');
    eq(W.resolveSite(w, 'my-id.github.io', '/').file.content, '<h1>me</h1>', '맨 위 주소로 열린다');
  });

  describe('Actions 실패와 다시 돌리기', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'web', readme: true }).repo;
    W.upload(w, r, '', [txt('index.html', '<h1>ok</h1>')], '');
    W.setPages(w, r, { branch: 'main' });
    W.tick(w, 80);
    W.editFile(w, r, 'README.md', 'README.md', '# web\n\n예시 코드\n{% 안녕 %}\n', '템플릿 붙여 넣기');
    W.tick(w, 80);
    const run = W.latestRun(r);
    eq(run.conclusion, 'failure', '모르는 Liquid 명령이 있으면 빌드 실패');
    eq(run.error, { path: 'README.md', line: 4, tag: '안녕' }, '어느 파일 몇째 줄인지 알 수 있다');
    eq(run.jobs.map((j) => j.conclusion), ['failure', 'skipped', 'skipped'], '나머지 작업은 건너뛴다');
    eq(W.resolveSite(w, 'my-id.github.io', '/web/').file.content, '<h1>ok</h1>', '실패하면 예전 사이트가 그대로');
    W.rerun(w, r, run);
    W.tick(w, 80);
    eq(W.latestRun(r).conclusion, 'failure', '고치지 않고 다시 돌리면 또 실패');
    eq(W.findBuildError({ 'README.md': W.textFile('{% raw %}{% 안녕 %}{% endraw %}') }), null, 'raw 안은 괜찮다');
    eq(W.findBuildError({ 'a.md': W.textFile('{% if x %}y{% endif %}') }), null, '아는 명령은 괜찮다');
    W.editFile(w, r, 'README.md', 'README.md', '# web\n', '고치기');
    W.tick(w, 80);
    eq(W.latestRun(r).conclusion, 'success', '고쳐 저장하면 다시 성공');
  });

  describe('포크와 Pull Request (방명록)', () => {
    const w = W.newWorld('my-id');
    const gb = W.getRepo(w, W.TEACHER, W.GUESTBOOK);
    ok(gb && gb.pulls.length === 2 && gb.nextNum === 3, '방명록에 이미 PR 두 개가 받아들여져 있다');
    const f = W.fork(w, gb, {});
    ok(f.ok && f.repo.forkOf === 'practice-teacher/class-guestbook', '포크 만들기');
    eq(W.fork(w, gb, {}).error, 'already', '두 번 포크하지 않는다');
    eq(W.aheadBehind(w, f.repo), { ahead: 0, behind: 0, up: gb }, '처음엔 같다');
    W.createFile(w, f.repo, 'students/my-id.md', '# my-id\n- 좋아하는 것: 코딩\n', 'my-id 소개 파일 추가');
    eq(W.aheadBehind(w, f.repo).ahead, 1, '1 커밋 앞섬');
    const pr = W.openPull(w, f.repo, { title: '' });
    ok(pr.ok && pr.pr.num === 3, 'PR #3 이 열린다');
    eq(pr.pr.title, 'my-id 소개 파일 추가', '제목을 비우면 커밋 메시지');
    W.tick(w, 6);
    ok(pr.pr.events.some((e) => e.type === 'comment' && e.by === W.TEACHER), '선생님이 댓글을 단다');
    W.tick(w, 6);
    eq(pr.pr.state, 'merged', '선생님이 받아들인다');
    ok(gb.files['students/my-id.md'], '방명록에 내 파일이 들어갔다');
    W.tick(w, 10);
    const ab = W.aheadBehind(w, f.repo);
    eq([ab.ahead, ab.behind], [0, 5], '내 포크는 0 앞섬 · 5 뒤처짐(합친 커밋 + 친구 둘)');
    ok(W.syncFork(w, f.repo).ok, 'Sync fork');
    eq(W.aheadBehind(w, f.repo).behind, 0, '최신이 되었다');
    ok(f.repo.files['students/classmate-d.md'], '친구 파일도 받아 왔다');
  });

  describe('방명록 규칙을 어기면', () => {
    const w = W.newWorld('my-id');
    const gb = W.getRepo(w, W.TEACHER, W.GUESTBOOK);
    const f = W.fork(w, gb, {}).repo;
    W.editFile(w, f, 'README.md', 'README.md', '# 바꿈\n', 'README 고침');
    const pr = W.openPull(w, f, { title: 'README 고침' }).pr;
    W.tick(w, 20);
    eq(pr.state, 'open', '받아들이지 않는다');
    ok(/다른 파일도/.test(pr.events[0].text), '왜 그런지 댓글로 알려 준다');
    W.editFile(w, f, 'README.md', 'README.md', gb.files['README.md'].content, '되돌리기');
    W.createFile(w, f, 'students/my-id.md', '# my-id\n', '내 파일');
    W.tick(w, 20);
    eq(pr.state, 'merged', '포크에서 고쳐 저장하면 같은 PR 이 받아들여진다');
    eq(gb.files['README.md'].content, W.GUESTBOOK_README, 'README 는 그대로');
  });

  describe('충돌', () => {
    const w = W.newWorld('my-id');
    const gb = W.getRepo(w, W.TEACHER, W.GUESTBOOK);
    const f = W.fork(w, gb, {}).repo;
    W.editFile(w, f, 'students/practice-teacher.md', 'students/practice-teacher.md', '# 내가 바꿈\n', '바꿈');
    W.commit(w, gb, '선생님도 바꿈', [{ op: 'edit', path: 'students/practice-teacher.md', file: W.textFile('# 선생님이 바꿈\n') }], W.TEACHER);
    eq(W.conflictsOf(w, f), ['students/practice-teacher.md'], '같은 파일을 서로 다르게 바꾸면 충돌');
  });

  describe('PR 받는 쪽 (친구가 내 저장소로)', () => {
    const w = W.newWorld('my-id');
    const r = W.createRepo(w, { name: 'web', readme: true }).repo;
    const res = W.friendSendsPull(w, r);
    ok(res.ok && r.pulls[0].state === 'open', '친구 PR 이 들어온다');
    eq(W.pullDetail(w, r, res.pr).changes, [{ op: 'edit', path: 'README.md' }], 'README 한 파일이 바뀌었다');
    ok(W.mergePull(w, r, res.pr).ok, '받아들이기');
    ok(/classmate-a 다녀감/.test(r.files['README.md'].content), '내 README 에 친구 인사가 들어왔다');
    eq(W.lastCommit(r).msg, 'Merge pull request #1 from classmate-a/main', '합친 커밋 메시지');
  });

  describe('프로필 README', () => {
    const w = W.newWorld('my-id');
    W.createRepo(w, { name: 'my-id', readme: true, visibility: 'private' });
    eq(W.profileReadme(w, 'my-id'), null, '비공개면 프로필에 안 보인다');
    W.setVisibility(w, W.getRepo(w, 'my-id', 'my-id'), 'public');
    eq(W.profileReadme(w, 'my-id'), '# my-id\n', '공개 + README.md 면 보인다');
    eq(w.mainRepo, null, '프로필 저장소는 연습 저장소로 잡지 않는다');
  });

  describe('건너뛴 학생 준비', () => {
    const w = W.newWorld('my-id');
    const r = W.prepare(w, 'pages');
    ok(r.files['index.html'] && r.pages.on, '파일과 Pages 가 준비된다');
    eq(W.resolveSite(w, 'my-id.github.io', `/${r.name}/`).type, 'file', '사이트가 열린다');
  });
}
