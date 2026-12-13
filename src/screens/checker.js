/*!
 * 깃허브 첫걸음 Lv.1 — 🔍 Pages 점검기: 진짜 내 웹사이트 주소를 열어 보고 흔한 고장을 짚어 준다
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * ⚠ 이 앱에서 인터넷에 요청을 보내는 곳은 이 파일 하나뿐이다(소스 점검이 지킨다).
 *   학생이 [점검하기] 를 눌렀을 때만, 학생이 적은 아이디.github.io 주소 하나를 연다.
 *   적은 값은 어디에도 남기지 않는다. 깃허브 Pages 는 누구나 읽을 수 있게(CORS *) 열려 있다(2026-12-13 확인).
 */
import { h, rich, fill } from '../lib/ui.js';
import { checkUserId, normalizeRepoName } from '../sim/world.js';

/** 받은 응답을 보고 무엇인지 가린다 — 시험에서도 쓴다 */
export function diagnose(status, body) {
  const t = String(body || '');
  if (status === 404 && /There isn.t a GitHub Pages site here/i.test(t)) return 'nosite';
  if (status === 404 && /File not found/i.test(t)) return 'nofile';
  if (status === 404) return 'nofile';
  if (status >= 200 && status < 300) {
    if (/<script[^>]+src=["'][^"']*\/src\/main\.(js|jsx|ts|tsx)["']/i.test(t)) return 'devshell';
    // 깃허브가 README 를 대신 보여 줄 때는 Jekyll 이 만든 쪽이라 이 표시가 붙는다(pages-themes 로 확인)
    if (/<meta[^>]+name=["']generator["'][^>]+Jekyll/i.test(t)) return 'jekyll';
    if (!t.trim()) return 'empty';
    return 'ok';
  }
  return 'other';
}

export const RESULT_TEXT = {
  nosite: { icon: '🔴', title: '이 주소에는 사이트가 없어요 (404 There isn’t a GitHub Pages site here)', tips: ['Settings → Pages 에서 Branch 가 main 으로 저장돼 있나요?', 'Actions 가 아직 🟡 진행 중은 아닌가요? 1~2분 기다려 보세요.', '아이디·저장소 이름을 정확히 적었나요? 저장소 이름은 **대소문자까지** 같아야 해요.', '저장소가 비공개(Private)는 아닌가요?', '저장소 이름을 바꾸지 않았나요? 그러면 주소도 바뀌어요.'] },
  nofile: { icon: '🟠', title: '사이트는 있는데 첫 화면 파일이 없어요 (404 File not found)', tips: ['저장소 **맨 위 칸**에 `index.html` 이 있나요? (폴더 안 ❌)', '이름이 정확히 소문자 `index.html` 인가요? (`Index.html` ❌)'] },
  jekyll: { icon: '🟡', title: '열리긴 하는데 README 같은 글 화면이에요', tips: ['`index.html` 이 없어서 README.md 를 대신 보여 주고 있을 수 있어요.', 'HTML 파일 이름을 `index.html` 로 맞춰 보세요. (일부러 README 를 보여 주는 거라면 괜찮아요!)'] },
  devshell: { icon: '⚪', title: '흰 화면일 가능성이 커요 — 빌드 전 개발용 index.html 이 올라가 있어요', tips: ['`/src/main.js` 를 부르는 index.html 은 Vite 같은 도구의 「빌드 전 껍데기」 예요.', '빌드한 결과물(dist)을 배포해야 해요 — Lv.2 에서 배워요.'] },
  empty: { icon: '⚪', title: '파일은 있는데 내용이 비어 있어요', tips: ['index.html 에 내용이 들어 있는지 저장소에서 열어 확인해 보세요.'] },
  ok: { icon: '🟢', title: '사이트가 잘 열려요!', tips: ['내 화면이 맞는지 아래 「새 탭에서 열기」 로 **눈으로** 확인하세요.', '휴대폰으로도 열어 보세요.'] },
  other: { icon: '🟠', title: '예상하지 못한 응답이에요', tips: ['잠시 뒤 다시 해 보세요.'] },
  network: { icon: '📡', title: '주소에 닿지 못했어요', tips: ['인터넷에 연결돼 있나요?', '학교망에서 github.io 가 막혀 있을 수 있어요. 휴대폰 데이터로 열어 보세요.'] },
};

/** 아이디 · 저장소 이름으로 Pages 주소 만들기 */
export function siteUrlOf(id, repo) {
  const host = `${String(id).toLowerCase()}.github.io`;
  return repo && repo.toLowerCase() !== host ? `https://${host}/${repo}/` : `https://${host}/`;
}

export function checkerView() {
  const id = h('input', { class: 'tinput mono', placeholder: '아이디 (예: blue-cat-07)', spellcheck: 'false', autocomplete: 'off', 'aria-label': '깃허브 아이디' });
  const repo = h('input', { class: 'tinput mono', placeholder: '저장소 이름 (예: my-web)', spellcheck: 'false', autocomplete: 'off', 'aria-label': '저장소 이름' });
  const out = h('div', { class: 'chk-out', 'aria-live': 'polite' });
  const go = h('button', { type: 'button', class: 'btn primary' }, '🔍 점검하기');
  const run = async () => {
    const idv = id.value.trim();
    const rv = repo.value.trim();
    const err = checkUserId(idv);
    if (err) { fill(out, h('p', { class: 'bad' }, '✕ ' + err)); return; }
    if (rv && normalizeRepoName(rv).error) { fill(out, h('p', { class: 'bad' }, '✕ 저장소 이름을 영어로 적어 주세요.')); return; }
    const url = siteUrlOf(idv, rv);
    fill(out, h('p', null, '⏳ ', h('code', null, url), ' 을(를) 열어 보는 중…'));
    go.disabled = true;
    let kind;
    let size = 0;
    try {
      const res = await fetch(`${url}?check=${Date.now()}`, { cache: 'no-store' });
      const text = await res.text();
      size = text.length;
      kind = diagnose(res.status, text);
    } catch {
      kind = 'network';
    }
    go.disabled = false;
    const r = RESULT_TEXT[kind];
    fill(out, h('div', { class: 'chk-res ' + kind },
      h('p', { class: 'chk-title' }, r.icon, ' ', h('b', null, r.title)),
      h('p', { class: 'muted small' }, h('code', null, url), size ? ` · 받은 글자 ${size.toLocaleString()}자` : ''),
      h('ul', null, ...r.tips.map((t) => h('li', { html: rich(t) }))),
      kind !== 'network' ? h('a', { class: 'btn small', href: url, target: '_blank', rel: 'noopener noreferrer' }, '↗ 새 탭에서 열기') : null));
  };
  go.addEventListener('click', run);
  for (const el of [id, repo]) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
  return h('div', { class: 'cblock checker' },
    h('h2', null, '🔍 진짜 내 Pages 점검하기'),
    h('p', { html: rich('진짜 깃허브에서 Pages 를 켰다면 아이디와 저장소 이름을 적어 보세요. 그 주소를 열어 보고 흔한 고장인지 알려 줘요.\n적은 값은 **저장하지 않고**, 그 주소 하나를 여는 데에만 써요. (인터넷이 필요해요)') }),
    h('div', { class: 'chk-row' }, h('span', { class: 'mono' }, 'https://'), id, h('span', { class: 'mono' }, '.github.io/'), repo, h('span', { class: 'mono' }, '/'), go),
    h('p', { class: 'muted small' }, '저장소 이름을 비우면 사용자 대표 사이트(아이디.github.io)를 열어요.'),
    out);
}
