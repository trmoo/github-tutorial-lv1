/*!
 * 깃허브 첫걸음 Lv.1 — 자료가 서로 맞는지 · 마크다운 · 점검기 · 연습 사이트 시험
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, ok, eq } from './harness.mjs';
import { UNITS } from '../src/data/units.js';
import { MISSIONS } from '../src/data/missions.js';
import { L, KO, LABELS_CHECKED } from '../src/data/labels.js';
import { HOSPITAL, MD_GOALS, MD_SAMPLE, MD_SNIPPETS, P404_FILE, P404_SITE } from '../src/data/extras-data.js';
import { SAMPLES, sampleFiles } from '../src/data/samples.js';
import { render as md, firstHeading } from '../src/lib/md.js';
import { diagnose, siteUrlOf, RESULT_TEXT } from '../src/screens/checker.js';
import { buildPageHtml } from '../src/sim/view-site.js';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (n.endsWith('.js')) out.push(p);
  }
  return out;
}

export default function () {
  // 연습 화면에 있는 「반짝일 곳」 열쇠를 소스에서 모은다
  const keys = new Set();
  const prefixes = new Set();
  for (const f of walk(join(ROOT, 'src', 'sim'))) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/'data-sim':\s*'([\w./-]+)'/g)) keys.add(m[1]);
    // 'data-sim': 조건 ? '가' : `나-${…}` 처럼 고르는 꼴
    for (const m of t.matchAll(/'data-sim':[^,\n]*\?\s*'([\w./-]+)'/g)) keys.add(m[1]);
    for (const m of t.matchAll(/key:\s*'([\w./-]+)'/g)) keys.add(m[1]);
    for (const m of t.matchAll(/'data-sim':\s*`([\w-]+)\$\{/g)) prefixes.add(m[1]);
    for (const m of t.matchAll(/(?:item|tabBtn)\([^)]*?'(snav-[\w-]+|tab-[\w-]+)'/g)) keys.add(m[1]);
  }
  for (const k of ['snav-general', 'snav-pages', 'tab-code', 'tab-pulls', 'tab-actions', 'tab-settings', 'vis-to-private', 'vis-to-public']) {
    // 템플릿·인자로 만드는 열쇠는 소스에 그 글자가 있는지로 확인
    const all = walk(join(ROOT, 'src', 'sim')).map((f) => readFileSync(f, 'utf8')).join('\n');
    if (all.includes(`'${k}'`) || /vis-to-\$\{/.test(all)) keys.add(k);
  }
  const known = (k) => keys.has(k) || [...prefixes].some((p) => k.startsWith(p));

  describe('미션 자료', () => {
    for (const [name, def] of Object.entries(MISSIONS)) {
      ok(def.steps.length >= 4, `${name} 은 단계가 4개 이상이다`);
      ok(typeof def.start === 'function', `${name} 은 시작 화면이 있다`);
      ok(!!def.finish && !!def.title && !!def.intro, `${name} 은 제목·소개·마무리 글이 있다`);
      def.steps.forEach((st, i) => {
        ok(typeof st.done === 'function', `${name} ${i + 1}단계 — 해냈는지 보는 함수가 있다`);
        ok(!!st.text, `${name} ${i + 1}단계 — 할 일 글이 있다`);
        ok(!!st.hint, `${name} ${i + 1}단계 — 힌트가 있다`);
        for (const k of st.target || []) ok(known(k), `${name} ${i + 1}단계 — 반짝일 곳 「${k}」 이 연습 화면에 있다`);
        if (st.ask) {
          ok(st.ask.answer >= 0 && st.ask.answer < st.ask.choices.length, `${name} ${i + 1}단계 — 고르는 문제의 정답 번호가 맞다`);
          ok(!!st.ask.explain, `${name} ${i + 1}단계 — 고르는 문제에 해설이 있다`);
        }
      });
      if (def.solo) ok(def.steps.every((s) => !s.target), `${name} 은 혼자 모드라 반짝일 곳이 없다`);
    }
  });

  describe('단원 자료', () => {
    eq(UNITS.map((u) => u.no), [0, 1, 2, 3, 4, 5, 6, 7, 8], '단원 번호가 0~8 차례다');
    eq(new Set(UNITS.map((u) => u.id)).size, UNITS.length, '단원 아이디가 겹치지 않는다');
    for (const u of UNITS) {
      ok(!!MISSIONS[u.mission], `${u.id} 의 연습 미션이 있다`);
      if (u.mission2) ok(!!MISSIONS[u.mission2], `${u.id} 의 두 번째 미션이 있다`);
      ok(u.concept.length >= 3, `${u.id} 개념 블록이 3개 이상`);
      ok(u.real.length >= 4, `${u.id} 진짜로 해 보기가 4줄 이상`);
      ok(u.mistakes.length >= 2, `${u.id} 자주 하는 실수가 2개 이상`);
      ok(u.quiz.length >= 3, `${u.id} 확인 문제가 3개 이상`);
      u.quiz.forEach((q, i) => {
        ok(!!q.hint && !!q.explain, `${u.id} Q${i + 1} 힌트·해설이 있다`);
        if (q.type === 'choice') ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, `${u.id} Q${i + 1} 정답 번호가 보기 안에 있다`);
        else eq(typeof q.answer, 'boolean', `${u.id} Q${i + 1} O/X 정답은 참·거짓`);
      });
      for (const m of u.mistakes) ok(!!m.bad && !!m.why && !!m.fix, `${u.id} 실수 카드는 무엇·왜·어떻게 셋을 갖는다`);
      // 「개념」 표의 칸 수가 머리글과 같다
      for (const b of u.concept.filter((x) => x.kind === 'table')) {
        ok(b.rows.every((r) => r.length === b.head.length), `${u.id} 「${b.title}」 표의 칸 수가 머리글과 같다`);
      }
    }
    // O/X 정답이 한쪽으로 쏠리지 않았는가
    const ox = UNITS.flatMap((u) => u.quiz.filter((q) => q.type === 'ox'));
    const t = ox.filter((q) => q.answer).length;
    ok(t >= ox.length * 0.3 && t <= ox.length * 0.7, `O/X 정답이 고루 섞였다 (O ${t} · X ${ox.length - t})`);
    // 고르는 문제 정답 번호가 한 자리에 몰리지 않았는가
    const pos = [0, 0, 0, 0];
    for (const u of UNITS) for (const q of u.quiz) if (q.type === 'choice') pos[q.answer]++;
    ok(Math.max(...pos) < UNITS.length * 2, `고르는 문제 정답 자리가 한쪽으로 몰리지 않았다 (${pos.join('·')})`);
  });

  describe('개인정보·안전 문구', () => {
    const all = JSON.stringify(UNITS) + JSON.stringify(Object.values(MISSIONS).map((m) => m.steps.map((s) => [s.text, s.hint])));
    ok(/실명/.test(all) && /학번/.test(all), '실명·학번을 쓰지 말라는 안내가 있다');
    ok(/13세/.test(all), '가입 나이(만 13세) 안내가 있다');
    ok(/기록에 남/.test(all), '지워도 기록에 남는다는 안내가 있다');
    ok(/대소문자/.test(all), '대소문자 함정 안내가 있다');
  });

  describe('단추 이름 한곳 모음', () => {
    ok(/^\d{4}-\d{2}-\d{2}$/.test(LABELS_CHECKED), '단추 이름 기준일이 날짜 꼴이다');
    for (const [k, v] of Object.entries(L)) ok(typeof v === 'string' && v.length > 0, `L.${k} 이 비어 있지 않다`);
    for (const k of Object.keys(KO)) ok(Object.values(L).includes(k), `한글 뜻 「${k}」 은 실제 단추 이름이다`);
    eq(L.pagesRunTitle, 'pages build and deployment', 'Actions 실행 이름 (실제 화면 확인)');
    eq(L.root, '/ (root)', 'Pages 폴더 이름 (실제 문서)');
  });

  describe('404 병원', () => {
    eq(new Set(HOSPITAL.map((c) => c.id)).size, HOSPITAL.length, '환자 아이디가 겹치지 않는다');
    for (const c of HOSPITAL) {
      ok(c.answer >= 0 && c.answer < c.choices.length, `${c.id} 정답 번호가 보기 안에 있다`);
      ok(!!c.why && !!c.fix, `${c.id} 진단 까닭과 처방이 있다`);
    }
    ok(P404_SITE.join(' ').includes('There isn’t a GitHub Pages site here.'), '사이트 없음 404 문구(실제)');
    ok(P404_FILE.join(' ').includes('you must provide an index.html file'), '파일 없음 404 문구(실제)');
  });

  describe('마크다운', () => {
    ok(md('# 제목').includes('<h1'), '# 뒤에 한 칸이면 제목');
    ok(!md('#제목').includes('<h1'), '# 뒤에 붙여 쓰면 제목이 아니다(깃허브와 같다)');
    ok(/<p>첫 줄\s*둘째 줄<\/p>/.test(md('첫 줄\n둘째 줄')), '엔터 한 번은 같은 문단');
    ok((md('첫 문단\n\n둘째 문단').match(/<p>/g) || []).length === 2, '빈 줄로 문단이 나뉜다');
    ok(md('- 하나\n- 둘').includes('<li>'), '목록');
    ok(md('**굵게**').includes('<strong>') || md('**굵게**').includes('<b>'), '굵게');
    ok(md('> [!TIP]\n> 알림').includes('md-alert'), '알림 상자');
    ok(!md('<script>alert(1)</script>').includes('<script>'), 'HTML 은 글자로만 보인다(스크립트 차단)');
    ok(!md('[누르기](javascript:alert(1))').includes('javascript:'), 'javascript: 링크를 막는다');
    ok(!/<img[^>]+onerror/i.test(md('![x](a.png" onerror="alert(1))')), '그림 주소로 속성을 끼워 넣지 못한다');
    eq(firstHeading('글\n# 큰 제목\n'), '큰 제목', '첫 제목 찾기');
    for (const s of MD_SNIPPETS) ok(typeof s.make('') === 'string' && s.make('').length > 0, `연습장 단추 「${s.label}」 이 글자를 만든다`);
    const done = MD_GOALS.filter((g) => g.test(MD_SAMPLE)).length;
    ok(done >= 1 && done < MD_GOALS.length, `보기 글은 도전 목표를 일부만 채운다 (${done}/${MD_GOALS.length})`);
    const full = '# 제목\n소개 **굵게** 문장.\n\n- 하나\n- 둘\n\n[사이트](https://a.github.io/b/)\n';
    ok(MD_GOALS.every((g) => g.test(full)), '좋은 README 는 도전 목표를 모두 채운다');
  });

  describe('Pages 점검기 진단', () => {
    eq(diagnose(404, '<h1>404</h1><p><strong>There isn\'t a GitHub Pages site here.</strong></p>'), 'nosite', '사이트 없음');
    eq(diagnose(404, '<h1>404</h1><p><strong>File not found</strong></p>'), 'nofile', '파일 없음');
    eq(diagnose(200, '<html><head><script type="module" src="/src/main.js"></script></head><body><div id="app"></div></body></html>'), 'devshell', 'Vite 개발용 껍데기 → 흰 화면');
    eq(diagnose(200, '<head><meta name="generator" content="Jekyll v3.10.0" /></head><body>README</body>'), 'jekyll', 'README 를 대신 보여 주는 화면');
    eq(diagnose(200, '<!doctype html><title>내 페이지</title><h1>안녕</h1>'), 'ok', '정상');
    eq(diagnose(200, '   '), 'empty', '빈 파일');
    eq(siteUrlOf('Blue-Cat', 'my-web'), 'https://blue-cat.github.io/my-web/', '아이디는 소문자로, 저장소 이름은 그대로');
    eq(siteUrlOf('blue-cat', ''), 'https://blue-cat.github.io/', '저장소를 비우면 대표 사이트');
    eq(siteUrlOf('blue-cat', 'blue-cat.github.io'), 'https://blue-cat.github.io/', '아이디.github.io 저장소는 대표 사이트');
    for (const k of ['nosite', 'nofile', 'jekyll', 'devshell', 'empty', 'ok', 'other', 'network']) ok(!!RESULT_TEXT[k] && RESULT_TEXT[k].tips.length > 0, `결과 「${k}」 에 안내가 있다`);
  });

  describe('연습 사이트 만들기', () => {
    const files = {};
    for (const f of [...sampleFiles('index'), ...sampleFiles('css'), ...sampleFiles('js'), ...sampleFiles('logo')]) files[f.path] = f;
    const html = buildPageHtml(files, 'index.html');
    ok(/href="data:text\/css/.test(html), 'style.css 를 배포된 파일로 바꿔 넣는다');
    ok(/src="data:text\/javascript/.test(html), 'script.js 를 배포된 파일로 바꿔 넣는다');
    ok(html.includes('ghSimNav'), '링크를 누르면 연습 브라우저가 이어받는다');
    const broken = buildPageHtml({ 'index.html': { kind: 'text', content: '<img src="Logo.svg">' }, 'logo.svg': files['logo.svg'] }, 'index.html');
    ok(broken.includes('src="Logo.svg"'), '대소문자가 다른 그림은 바꾸지 않는다 → 깨진 그림(진짜와 같다)');
    eq(SAMPLES.filter((s) => s.folder).length, 1, '폴더째 올리기 함정이 하나 있다');
    ok(sampleFiles('folder').every((f) => f.path.startsWith('my-web/')), '폴더 함정의 파일은 모두 폴더 안에 있다');
  });
}
