/*!
 * 깃허브 첫걸음 Lv.1 — 앱을 가짜 DOM 위에 띄우고 모든 미션을 처음부터 끝까지 눌러 본다
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 「미션이 풀리는가」 는 글자 검사로는 알 수 없다. 학생이 누를 단추(data-sim)를 차례대로 눌러
 * 미션 판의 단계가 끝까지 넘어가는지 본다. 단추 이름·열쇠를 바꾸다 미션이 막히면 여기서 잡힌다.
 */
import { register } from 'node:module';
import { describe, ok, eq } from './harness.mjs';
import { installFakeDom, textOf, countNodes } from '../tools/fake-dom.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 학생 한 명이 하는 일 — [할 일, 열쇠, 값]
//  click: data-sim 단추 누르기 · input: 칸에 쓰기 · select: 고르기 · url: 주소창에 치고 Enter
//  tab: 연습 브라우저의 n번째 탭 · choose: 미션 판의 고르는 문제 · action: 미션 판의 단추
const SCRIPTS = {
  u0: [['click', 'file-students'], ['click', 'file-students/practice-teacher.md'], ['click', 'repo-name'], ['click', 'history-btn'], ['click', 'tab-pulls'], ['click', 'avatar'], ['click', 'home']],
  u1: [['click', 'new-repo-btn'], ['input', 'repo-name-input', 'my first web'], ['click', 'readme-toggle'], ['click', 'create-repo-btn'], ['click', 'home']],
  u2: [['click', 'tab-settings'], ['input', 'rename-input', 'my-web'], ['click', 'rename-btn'], ['url', 'github.com/{me}/my-first-web'],
    ['click', 'tab-settings'], ['click', 'change-visibility'], ['click', 'vis-to-private'], ['click', 'understand-effects'], ['input', 'confirm-name', '{me}/my-web'], ['click', 'make-vis'],
    ['click', 'change-visibility'], ['click', 'vis-to-public'], ['click', 'understand-effects'], ['input', 'confirm-name', '{me}/my-web'], ['click', 'make-vis']],
  u3: [['click', 'add-file'], ['click', 'menu-upload'], ['click', 'tray-index'], ['click', 'tray-css'], ['click', 'tray-js'], ['input', 'upload-msg', '첫 화면 올리기'], ['click', 'upload-commit'],
    ['click', 'file-index.html'], ['click', 'edit-pencil'], ['edit', 'editor', ['🌱 나의 첫 웹페이지</h1>', '🚀 우리 반 웹페이지</h1>']], ['click', 'commit-open'], ['input', 'commit-msg', '제목 바꾸기'], ['click', 'commit-confirm'],
    ['click', 'history-btn'], ['click', 'repo-name'], ['click', 'add-file'], ['click', 'menu-upload'], ['click', 'tray-folder'], ['click', 'upload-commit'],
    ['click', 'file-my-web'], ['click', 'dir-kebab'], ['click', 'delete-dir'], ['click', 'commit-confirm']],
  u4: [['click', 'edit-pencil'], ['input', 'editor', '# 🌱 나의 첫 웹페이지\n버튼을 누르면 숫자가 올라가요.\n\n- 만든 날: 2026년\n- 쓴 것: HTML, CSS\n'], ['click', 'preview-tab'], ['click', 'commit-open'], ['click', 'commit-confirm'],
    ['click', 'repo-name'], ['click', 'plus'], ['click', 'plus-newrepo'], ['input', 'repo-name-input', '{me}'], ['click', 'readme-toggle'], ['click', 'create-repo-btn'], ['click', 'avatar']],
  u5: [['click', 'tab-settings'], ['click', 'snav-pages'], ['select', 'pages-branch', 'main'], ['click', 'pages-save'], ['click', 'fastforward'], ['click', 'visit-site'],
    ['url', '{me}.github.io/{main}/'], ['tab', 0], ['click', 'repo-name'], ['click', 'file-index.html'], ['click', 'edit-pencil'], ['edit', 'editor', ['깃허브 Pages 로', '고쳐 본 문장 — 깃허브 Pages 로']],
    ['click', 'commit-open'], ['click', 'commit-confirm'], ['tab', 1], ['click', 'fastforward'], ['click', 'reload'],
    ['tab', 0], ['click', 'repo-name'], ['click', 'about-gear'], ['click', 'use-pages-website'], ['click', 'about-save']],
  u6: [['click', 'run-latest'], ['click', 'job-build'], ['click', 'tab-code'], ['click', 'file-README.md'], ['click', 'edit-pencil'], ['append', 'editor', '\n{% 안녕 %}\n'], ['click', 'commit-open'], ['click', 'commit-confirm'],
    ['click', 'tab-actions'], ['click', 'fastforward'], ['click', 'run-latest'], ['click', 'job-build'], ['choose', 1],
    ['click', 'tab-code'], ['click', 'file-README.md'], ['click', 'edit-pencil'], ['edit', 'editor', ['{% 안녕 %}', '']], ['click', 'commit-open'], ['click', 'commit-confirm'],
    ['click', 'tab-actions'], ['click', 'fastforward'], ['url', '{me}.github.io/{main}/']],
  u7: [['click', 'fork-btn'], ['click', 'create-fork'], ['click', 'add-file'], ['click', 'menu-newfile'], ['input', 'filename-input', 'students/{me}.md'], ['input', 'editor', '# {me}\n\n- 좋아하는 것: 코딩\n'],
    ['click', 'commit-open'], ['click', 'commit-confirm'], ['click', 'repo-name'], ['click', 'contribute'], ['click', 'open-pr'], ['click', 'pr-open-form'], ['input', 'pr-body', '제 소개 파일이에요.'], ['click', 'pr-create'],
    ['click', 'fastforward'], ['click', 'repo-name'], ['click', 'file-students'], ['url', 'github.com/{me}/class-guestbook'], ['click', 'sync-fork'], ['click', 'update-branch']],
  u7b: [['action'], ['click', 'tab-pulls'], ['click', 'pr-1'], ['click', 'pr-files-tab'], ['tabbtn', 0], ['click', 'merge-btn'], ['click', 'confirm-merge'], ['click', 'repo-name']],
  u8: [['click', 'home'], ['click', 'new-repo-btn'], ['input', 'repo-name-input', 'my-portfolio'], ['click', 'readme-toggle'], ['click', 'create-repo-btn'], ['click', 'add-file'], ['click', 'menu-upload'],
    ['click', 'tray-index'], ['click', 'tray-css'], ['click', 'tray-js'], ['input', 'upload-msg', '포트폴리오 첫 화면'], ['click', 'upload-commit'],
    ['click', 'file-README.md'], ['click', 'edit-pencil'], ['input', 'editor', '# 내 포트폴리오\n**작품** 모음이에요.\n\n- 웹페이지 1\n- 웹페이지 2\n'], ['click', 'commit-open'], ['click', 'commit-confirm'],
    ['click', 'tab-settings'], ['click', 'snav-pages'], ['select', 'pages-branch', 'main'], ['click', 'pages-save'], ['click', 'fastforward'], ['click', 'tab-actions'],
    ['url', '{me}.github.io/my-portfolio/'], ['url', 'github.com/{me}/my-portfolio'], ['click', 'about-gear'], ['click', 'use-pages-website'], ['click', 'about-save']],
};

// 미션을 차례대로 — 앞 미션이 만든 저장소를 다음 미션이 이어 쓴다(학생과 같다)
const ORDER = [['u0', 'u0/practice'], ['u1', 'u1/practice'], ['u2', 'u2/practice'], ['u3', 'u3/practice'], ['u4', 'u4/practice'], ['u5', 'u5/practice'], ['u6', 'u6/practice'], ['u7', 'u7/practice'], ['u7b', 'u7/receive'], ['u8', 'u8/practice']];

export default async function () {
  const { app, window: win, errors } = installFakeDom();
  register('../tools/css-hook.mjs', import.meta.url);
  await import('../src/main.js');
  const { getWorld } = await import('../src/sim/state.js');
  const { MISSIONS } = await import('../src/data/missions.js');
  const { missionIndex } = await import('../src/ui/mission.js');
  const { UNITS } = await import('../src/data/units.js');
  const { beginScreen } = await import('../src/lib/ui.js');

  const go = async (hash) => { win.location.hash = '#' + hash; win._fire('hashchange'); await sleep(2); };
  const q = (k) => document.querySelector(`[data-sim="${k}"]`);
  const fillMe = (s) => {
    const w = getWorld();
    const main = w.mainRepo && w.repos[w.mainRepo] ? w.repos[w.mainRepo].name : '';
    return String(s).replace(/\{me\}/g, w.me).replace(/\{main\}/g, main);
  };

  // ① 처음 화면이 그려지는가
  describe('앱 그리기', () => {
    ok(countNodes(app) > 60, `처음 화면 요소가 충분하다 (${countNodes(app)}개)`);
    const t = textOf(app);
    ok(t.includes('깃허브 첫걸음'), '제목이 보인다');
    ok(t.includes('티쳐무'), '화면 아래 저작권 표시가 보인다');
    ok(t.includes('GitHub, Inc.'), '상표 안내가 보인다');
    const pal = document.querySelector('.mascot');
    ok(!!pal && pal.innerHTML.includes('msc-pot') && pal.innerHTML.includes('msc-leaf'), '첫 화면에 마스코트 새싹이(화분 · 떡잎)가 그려진다');
    ok(!!pal && !/https?:/.test(pal.innerHTML), '새싹이 그림은 바깥 파일을 부르지 않는다');
  });

  // ② 모든 단원 · 모든 탭을 그려 본다
  const drawn = [];
  for (const u of UNITS) {
    for (const tab of ['concept', 'practice', 'real', 'mistakes', 'quiz', ...(u.extra ? [u.extra.id] : [])]) {
      await go(`${u.id}/${tab}`);
      const n = countNodes(app);
      const t = textOf(app);
      drawn.push([`${u.id}/${tab}`, n, t.includes('그리다 문제가 생겼어요')]);
    }
  }
  await go('teacher');
  drawn.push(['teacher', countNodes(app), false]);
  describe('모든 화면 그리기', () => {
    for (const [k, n, broken] of drawn) {
      ok(n > 40, `${k} 화면에 요소가 충분하다 (${n}개)`);
      ok(!broken, `${k} 연습 화면이 오류 없이 그려진다`);
    }
  });

  // ③ 미션을 처음부터 끝까지
  const results = [];
  for (const [key, hash] of ORDER) {
    await go(hash);
    const log = [];
    for (const [what, k, v] of SCRIPTS[key]) {
      if (what === 'click') {
        const el = q(k);
        if (!el) { log.push(`없는 단추 ${k}`); continue; }
        el.click();
      } else if (what === 'input' || what === 'select') {
        const el = q(k);
        if (!el) { log.push(`없는 칸 ${k}`); continue; }
        el.value = fillMe(v);
        el.dispatch(what === 'input' ? 'input' : 'change');
      } else if (what === 'edit' || what === 'append') {
        const el = q(k);
        if (!el) { log.push(`없는 칸 ${k}`); continue; }
        el.value = what === 'append' ? el.value + v : el.value.replace(v[0], v[1]);
        el.dispatch('input');
      } else if (what === 'url') {
        const el = q('address');
        el.value = fillMe(k);
        el.dispatch('keydown', { key: 'Enter' });
      } else if (what === 'tab') {
        const tabs = document.querySelectorAll('.sim-tab-btn');
        if (tabs[k]) tabs[k].click(); else log.push(`없는 탭 ${k}`);
      } else if (what === 'tabbtn') {
        const box = document.querySelector('.pull-tabs');
        const b = box ? box.querySelectorAll('.rtab')[k] : null;
        if (b) b.click(); else log.push('PR 탭 없음');
      } else if (what === 'choose') {
        const box = document.querySelector('.mask-choices');
        const b = box ? box.querySelectorAll('.btn')[k] : null;
        if (b) b.click(); else log.push('고르는 문제 없음');
      } else if (what === 'action') {
        const box = document.querySelector('.mnow');
        const b = box ? box.querySelector('.btn.primary') : null;
        if (b) b.click(); else log.push('미션 단추 없음');
      }
      await sleep(1);
      if (process.env.PLAYDEBUG === key) console.log(key, what, k, '→', missionIndex(key), document.querySelector('.sim-addr')?.value);
    }
    results.push([key, missionIndex(key), MISSIONS[key].steps.length, log]);
  }
  describe('미션을 끝까지 풀 수 있다', () => {
    for (const [key, idx, total, log] of results) {
      eq(idx, total, `${key} 미션 — ${idx}/${total} 단계까지 갔다${log.length ? ' · ' + log.join(', ') : ''}`);
      ok(!log.length, `${key} 미션에서 누를 단추가 모두 있었다${log.length ? ' — ' + log.join(', ') : ''}`);
    }
  });

  // ④ 수료증
  await go('u8/cert');
  describe('수료', () => {
    ok(textOf(app).includes('수 료 증'), '종합 미션을 마치면 수료증이 나타난다');
    const name = document.querySelector('.cert-name');
    ok(!!name && /^이름:\s*_+$/.test(name.textContent.trim()), '수료증 이름 칸은 비워 둔다(인쇄한 뒤 손으로 쓴다)');
    const cheer = document.querySelector('.mascot');
    ok(!!cheer && cheer.className.includes('mood-cheer'), '수료증에서 새싹이가 축하한다');
  });

  describe('가짜 DOM 위에서 오류가 나지 않았다', () => {
    eq(errors, [], '잡히지 않은 오류 없음');
  });
  beginScreen();
}
