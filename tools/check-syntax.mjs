/*!
 * 깃허브 첫걸음 Lv.1 — 소스 점검
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 *   npm run check:syntax
 *
 * 소스를 전부 불러 보고(문법·불러오기 오류) 이 앱이 지키기로 한 규칙을 함께 본다.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { register } from 'node:module';
import { installFakeDom, countNodes, textOf } from './fake-dom.mjs';

register('./css-hook.mjs', import.meta.url); // import './style.css' 를 건너뛰게

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(ROOT, 'src');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|css)$/.test(name)) out.push(p);
  }
  return out;
}

const files = walk(SRC);
const jsFiles = files.filter((f) => f.endsWith('.js'));
const problems = [];
const rel = (f) => relative(ROOT, f).split(sep).join('/');
const add = (file, msg) => problems.push(`${rel(file)} — ${msg}`);
const read = (f) => readFileSync(f, 'utf8');

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

// ───────── ① 저작권 표시 ─────────
for (const f of files) {
  const text = read(f);
  if (!text.includes('티쳐무')) add(f, '머리 주석에 저작권 표시(티쳐무)가 없습니다');
  if (!/^\/\*!/.test(text.trimStart())) add(f, '머리 주석을 /*! 로 시작해야 압축 뒤에도 남습니다');
}

// ───────── ② 기본 대화상자 금지 ─────────
// 크롬이 「…에 삽입된 페이지 내용:」 이라는 주소를 붙여 학생에게 보인다.
// (연습 사이트 안의 학생 코드는 iframe 안에서 돌므로 상관없다 — 여기서는 앱 소스만 본다)
for (const f of jsFiles) {
  const text = stripComments(read(f)).replace(/`[\s\S]*?`/g, '``').replace(/'(?:[^'\\\n]|\\.)*'/g, "''");
  for (const bad of ['alert', 'confirm', 'prompt']) {
    if (new RegExp(`(^|[^.\\w])${bad}\\s*\\(`).test(text)) add(f, `브라우저 기본 ${bad} 을 쓰지 말고 ui.js 의 say()·ask() 를 쓰세요`);
  }
}

// ───────── ③ 화면 수명 규칙 ─────────
// 화면 파일에서 resize·setInterval 을 직접 쓰면 화면을 오갈 때마다 쌓인다.
for (const f of jsFiles.filter((x) => !x.endsWith(`lib${sep}ui.js`))) {
  const text = stripComments(read(f));
  if (/addEventListener\(\s*['"]resize/.test(text)) add(f, 'resize 를 직접 걸지 말고 ui.js 의 onResize() 를 쓰세요');
  if (/setInterval\(/.test(text)) add(f, 'setInterval 을 직접 쓰지 말고 ui.js 의 screenInterval() 을 쓰세요');
}

// ───────── ④ 저장은 store.js 한 곳에서만 ─────────
// 무엇을 저장하는지 한 파일만 보면 알 수 있어야 한다(학생 개인정보를 받지 않는다는 약속).
for (const f of jsFiles) {
  const text = stripComments(read(f));
  const code = text.replace(/'(?:[^'\\\n]|\\.)*'/g, "''"); // 안내 글 속 「localStorage」 낱말은 빼고 본다
  if (/\b(localStorage|sessionStorage|indexedDB)\s*[.[]|document\.cookie/.test(code) && !f.endsWith(`lib${sep}store.js`)) {
    add(f, '저장은 lib/store.js 에서만 합니다');
  }
}

// ───────── ⑤ 바깥으로 보내지 않는다 — 점검기 한 곳만 예외 ─────────
// 🔍 Pages 점검기는 학생이 적은 주소를 「읽기만」 한다(보내는 것 없음). 다른 곳은 통신 금지.
for (const f of jsFiles) {
  const text = stripComments(read(f));
  if (/XMLHttpRequest|navigator\.sendBeacon|new\s+WebSocket|new\s+EventSource/.test(text)) add(f, '통신 코드를 쓰지 마세요');
  if (/\bfetch\s*\(/.test(text) && !f.endsWith(`screens${sep}checker.js`)) add(f, 'fetch 는 screens/checker.js(Pages 점검기)에서만 씁니다');
}
{
  const checker = stripComments(read(join(SRC, 'screens', 'checker.js')));
  const calls = checker.match(/\bfetch\s*\(/g) || [];
  if (calls.length !== 1) problems.push(`src/screens/checker.js — fetch 가 ${calls.length}번 있습니다 (읽기 한 번뿐이어야 합니다)`);
  if (/method\s*:\s*['"](POST|PUT|PATCH|DELETE)/i.test(checker) || /\bbody\s*:/.test(checker)) {
    problems.push('src/screens/checker.js — 점검기는 아무것도 보내지 않습니다(GET 으로 읽기만)');
  }
}

// ───────── ⑥ 바깥 주소 — 보기 글로 쓰는 깃허브 주소만 ─────────
// 진짜로 열리는 바깥 링크는 두지 않는다(학생이 연습 화면에서 진짜 사이트로 빠지지 않게).
const OK_HOST = /^(github\.com|[\w${}가-힣.-]*\.github\.io|example\.com|www\.w3\.org|pages\.github\.com|아이디|주소|…|\$\{[^}]+\})(\/|$|\.)/;
for (const f of jsFiles) {
  const text = stripComments(read(f));
  for (const m of text.matchAll(/https?:\/\/([^\s'"`)<\]]*)/g)) {
    if (!m[1]) continue;
    if (!OK_HOST.test(m[1])) add(f, `바깥 주소가 들어 있습니다: ${m[0].slice(0, 60)}`);
  }
}

// ───────── ⑦ 원문자를 이름에 쓰지 않았는가 ─────────
for (const f of jsFiles) {
  const text = stripComments(read(f));
  const re = /(?:function|const|let|var|class)\s+([^\s(=]*[①-⑳Ⓐ-Ⓩⓐ-ⓩ⑴-⒇][^\s(=]*)/g;
  for (const m of text.matchAll(re)) add(f, `이름에 원문자를 쓸 수 없습니다: ${m[1]}`);
}

// ───────── ⑧ h() 자식 자리에 태그를 글자로 넣지 않았는가 ─────────
// h('p', null, '…<b>굵게</b>…') 로 적으면 화면에 <b> 가 그대로 보인다. rich() 나 {html: …} 를 쓸 것.
for (const f of jsFiles) {
  const text = read(f);
  const re = /\bh\(\s*'[a-z0-9]+'\s*,\s*(?:null|\{[^{}]*\})\s*,\s*'([^'\n]*<\/?(?:b|i|strong|em|code|br|span|a)\b[^'\n]*)'/g;
  for (const m of text.matchAll(re)) add(f, `h() 자식 글자에 태그가 있습니다 — rich() 나 {html: …} 를 쓰세요: ${m[1].slice(0, 40)}`);
}

// ───────── ⑨ 자료 파일은 화면을 만들지 않는다 ─────────
// 시험이 node 로 그대로 불러 쓰므로 DOM 을 건드리면 안 된다.
for (const f of jsFiles.filter((x) => x.includes(`${sep}data${sep}`))) {
  const text = stripComments(read(f));
  if (/\bdocument\.|\bwindow\.|from\s+'\.\.\/lib\/ui\.js'/.test(text)) add(f, '자료 파일에서 화면(DOM)을 만들지 마세요');
}

// ───────── ⑩ CSS — 쓰는 꾸밈 이름이 있는가 · 같은 이름을 두 번 정의하지 않았는가 ─────────
const css = read(join(SRC, 'style.css'));
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
const cssClasses = new Set([...cssNoComments.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));

// 꾸밈 없이 「표지」로만 쓰는 이름(자바스크립트가 찾을 때 쓴다)
const HOOK_ONLY = new Set([
  // 화면을 감싸기만 하는 이름(안쪽 요소가 꾸밈을 맡는다)
  'home', 'teacher', 'unit', 'unit-body', 'concept', 'repo', 'pulls', 'blob', 'edit', 'upload', 'commits', 'profile-main', 'code',
  // 자바스크립트가 찾을 때 쓰는 표지
  'sim-tab-btn', 'mask-choices', 'mnow', 'pull-tabs', 'rtab', 'mnow-head', 'cert-name', 'on', 'off', 'is-done', 'is-now', 'active', 'open',
]);
const used = new Map();
for (const f of jsFiles) {
  const text = read(f);
  // 'hs-' + 종류 처럼 붙여 만드는 이름의 앞부분(끝이 -)은 건너뛴다
  const take = (s) => { for (const c of s.split(/\s+/).filter(Boolean)) if (/^[a-zA-Z][\w-]*[a-zA-Z0-9]$/.test(c)) used.set(c, used.get(c) || rel(f)); };
  for (const m of text.matchAll(/class(?:Name)?\s*:\s*'([^']+)'/g)) take(m[1]);
  for (const m of text.matchAll(/classList\.(?:add|remove|toggle|contains)\(\s*'([\w-]+)'/g)) take(m[1]);
}
for (const [c, f] of used) {
  if (!cssClasses.has(c) && !HOOK_ONLY.has(c)) problems.push(`${f} — 꾸밈 이름 「.${c}」 가 style.css 에 없습니다`);
}

// 맨 바깥(@media 밖)에서 같은 선택자 하나를 두 번 정의하면 뒤엣것이 앞엣것을 몰래 덮는다
{
  let depth = 0;
  let buf = '';
  const tops = new Map();
  for (const ch of cssNoComments) {
    if (ch === '{') {
      if (depth === 0) {
        const sel = buf.trim();
        // 묶음(.a, .b) 다음에 한 이름만 덧칠하는 것은 흔한 꼴이라 두고, 「.a { }」 홀로 두 번만 잡는다
        if (/^\.[\w-]+$/.test(sel)) tops.set(sel, (tops.get(sel) || 0) + 1);
      }
      depth++;
      buf = '';
    } else if (ch === '}') { depth--; buf = ''; } else if (depth === 0) buf += ch;
    else if (ch === ';') buf = '';
  }
  for (const [sel, n] of tops) if (n > 1) problems.push(`src/style.css — 「${sel}」 를 맨 바깥에서 ${n}번 정의했습니다 (하나로 합치세요)`);
}

// ───────── ⑪ 소스를 전부 불러 본다 (문법·불러오기 오류 잡기) ─────────
installFakeDom();
let loaded = 0;
for (const f of jsFiles) {
  try { await import('file:///' + f.replace(/\\/g, '/')); loaded++; } catch (e) { add(f, `불러오다 오류: ${e.message}`); }
}

// ───────── ⑫ 앱을 실제로 한 번 그려 본다 ─────────
try {
  const { app } = installFakeDom();
  globalThis.document._byId.app = app;
  await import('file:///' + join(SRC, 'main.js').replace(/\\/g, '/') + '?run=1');
  const nodes = countNodes(app);
  const text = textOf(app);
  if (nodes < 40) problems.push(`src/main.js — 화면을 그렸는데 요소가 ${nodes}개뿐입니다 (흰 화면 의심)`);
  if (!text.includes('깃허브 첫걸음')) problems.push('src/main.js — 그린 화면에 앱 이름이 없습니다');
  if (!text.includes('티쳐무')) problems.push('src/main.js — 그린 화면에 저작권 표시가 없습니다');
  console.log(`  화면을 그려 보았습니다 — 요소 ${nodes}개`);
} catch (e) {
  problems.push(`src/main.js — 화면을 그리다 오류: ${e.message}`);
}

console.log(`소스 ${files.length}개 가운데 자바스크립트 ${loaded}개를 불러 보았습니다 · 꾸밈 이름 ${used.size}개 대조`);
if (problems.length) {
  console.log('\n❌ 고칠 곳\n');
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}
console.log('✅ 소스 점검 통과');
process.exit(0);
