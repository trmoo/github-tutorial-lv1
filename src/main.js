/*!
 * 깃허브 첫걸음 Lv.1 — 앱 시작점 (머리줄 · 옆 메뉴 · 화면 바꾸기)
 * © 2026 티쳐무 · 모든 권리 보유. 학교 수업 목적으로만 이용해 주세요.
 *
 * 주소 해시로 화면을 정한다: #home · #teacher · #u3/practice (단원/탭)
 */
import './style.css';
import { h, fill, beginScreen, ask, toast } from './lib/ui.js';
import { settings, saveSettings, clearAll } from './lib/store.js';
import { getWorld, resetWorld } from './sim/state.js';
import { UNITS, unitById } from './data/units.js';
import { renderUnit, unitStatus } from './screens/unit.js';
import { renderHome, renderTeacher } from './screens/home.js';

const app = document.getElementById('app');

function applyFont() {
  document.documentElement.style.setProperty('--scale', String(settings.font || 1));
}

function header() {
  const w = getWorld();
  const tog = (key, label, title) => h('button', {
    type: 'button', class: 'tog' + (settings[key] ? ' on' : ''), title, 'aria-pressed': settings[key] ? 'true' : 'false',
    onclick: () => { settings[key] = !settings[key]; saveSettings(); route(); },
  }, label);
  return h('header', { class: 'top' },
    h('a', { class: 'brand', href: '#home' }, '🌱 깃허브 첫걸음 ', h('span', { class: 'lv' }, 'Lv.1')),
    h('span', { class: 'grow' }),
    h('a', { class: 'me-chip mono', href: '#u0/id', title: '연습용 아이디 바꾸기' }, '🪪 ', w.me),
    tog('captions', '한글 도움말', '연습 화면의 영어 단추 옆에 한글 뜻 보이기'),
    tog('guided', '반짝이 안내', '미션이 누를 곳을 반짝여 알려 주기'),
    h('span', { class: 'fontbtns', role: 'group', 'aria-label': '글자 크기' },
      h('button', { type: 'button', class: 'tog', title: '글자 작게', onclick: () => { settings.font = Math.max(0.85, +(settings.font - 0.1).toFixed(2)); saveSettings(); applyFont(); } }, '가−'),
      h('button', { type: 'button', class: 'tog', title: '글자 크게', onclick: () => { settings.font = Math.min(1.5, +(settings.font + 0.1).toFixed(2)); saveSettings(); applyFont(); } }, '가+')),
    h('button', {
      type: 'button', class: 'tog danger', title: '이 브라우저에 남은 진도·연습 화면을 모두 지웁니다',
      onclick: async () => {
        if (!(await ask('이 브라우저에 남은 진도 · 체크 표시 · 확인 문제 답 · 연습 화면을 모두 지울까요?\n공용 컴퓨터라면 다 쓴 뒤 눌러 주세요.', '내 기록 지우기', '모두 지우기', '그만두기'))) return;
        clearAll();
        resetWorld('my-id');
        clearAll();
        location.hash = '#home';
        location.reload();
      },
    }, '🧹 내 기록 지우기'));
}

function sidebar(currentId) {
  return h('nav', { class: 'side', 'aria-label': '단원' },
    h('a', { class: 'side-item' + (currentId === 'home' ? ' on' : ''), href: '#home' }, h('span', { class: 'si-ico' }, '🏠'), h('span', null, '처음 화면')),
    ...UNITS.map((u) => {
      const st = unitStatus(u);
      return h('a', { class: `side-item tint-${u.no}` + (currentId === u.id ? ' on' : '') + (st.all ? ' done' : ''), href: `#${u.id}/concept` },
        h('span', { class: 'si-no' }, String(u.no)),
        h('span', { class: 'si-txt' }, u.title),
        h('span', { class: 'si-st', title: '연습 완료' }, st.all ? '🏅' : st.sim ? '✓' : ''));
    }),
    h('a', { class: 'side-item' + (currentId === 'teacher' ? ' on' : ''), href: '#teacher' }, h('span', { class: 'si-ico' }, '📘'), h('span', null, '선생님 안내')));
}

function footer() {
  return h('footer', { class: 'foot' },
    h('p', null, '© 2026 티쳐무 · 모든 권리 보유 — 학교 수업 목적으로만 이용해 주세요. 수업에서 학생에게 주소를 알려 주는 것은 자유입니다.'),
    h('p', null, 'GitHub 는 GitHub, Inc. 의 상표입니다. 이 앱은 GitHub 와 관계없는 교육용 연습 자료이며, 연습 화면은 진짜 GitHub 가 아닙니다.'));
}

let lastKey = '';
function route() {
  beginScreen();
  const raw = decodeURIComponent((location.hash || '#home').slice(1));
  const [part, tab] = raw.split('/');
  let main;
  let current = part;
  if (part === 'teacher') main = renderTeacher();
  else if (unitById(part)) main = renderUnit(unitById(part), tab || 'concept', (to) => { location.hash = to; });
  else { main = renderHome(); current = 'home'; }
  fill(app,
    header(),
    h('div', { class: 'layout' }, sidebar(current), h('main', { class: 'content', id: 'content' }, main)),
    footer());
  const key = raw;
  if (key !== lastKey) { window.scrollTo(0, 0); lastKey = key; }
  document.title = (unitById(part) ? `${unitById(part).no}. ${unitById(part).title} — ` : '') + '깃허브 첫걸음 Lv.1';
}

applyFont();
window.addEventListener('hashchange', route);
route();
if (!settings.welcomed) {
  settings.welcomed = true;
  saveSettings();
  toast('반가워요! 왼쪽에서 단원을 골라 시작하세요. 🌱', 'ok', 4000);
}
