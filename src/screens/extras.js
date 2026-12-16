/*!
 * 깃허브 첫걸음 Lv.1 — 단원마다 붙는 덤 화면
 *   🪪 연습용 아이디(0단원) · ✍️ 마크다운 연습장(4단원) · 🏥 404 병원 + 🔍 점검기(5단원)
 *   📥 PR 받아 보기(7단원) · 🎓 수료(8단원)
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h, rich, fill, ask, toast } from '../lib/ui.js';
import { progress, saveProgress, isDone } from '../lib/store.js';
import { render as md } from '../lib/md.js';
import { getWorld, changeMe, resetWorld } from '../sim/state.js';
import { checkUserId } from '../sim/world.js';
import { practiceScreen } from '../ui/mission.js';
import { HOSPITAL, MD_SNIPPETS, MD_SAMPLE, MD_GOALS } from '../data/extras-data.js';
import { checkerView } from './checker.js';
import { UNITS } from '../data/units.js';
import { LABELS_CHECKED } from '../data/labels.js';
import { mascot } from '../lib/mascot.js';

// ───────────── 🪪 연습용 아이디 ─────────────
function idView() {
  const w = getWorld();
  const msg = h('p', { class: 'field-msg' });
  const input = h('input', { class: 'tinput mono', value: w.me, maxlength: 39, spellcheck: 'false', autocomplete: 'off', 'aria-label': '연습용 아이디' });
  const check = () => {
    const v = input.value.trim();
    const err = checkUserId(v);
    fill(msg, err ? h('span', { class: 'bad' }, '✕ ' + err) : h('span', { class: 'good' }, `✓ 쓸 수 있어요 — 저장소 주소는 github.com/${v}/… , 웹사이트는 ${v.toLowerCase()}.github.io/… 가 돼요`));
    return !err;
  };
  input.addEventListener('input', check);
  check();
  return h('div', { class: 'extra' },
    h('div', { class: 'cblock tip' }, h('div', { class: 'cico' }, '🪪'), h('div', null,
      h('h2', null, '연습 화면에서 쓸 아이디'),
      h('p', { html: rich('연습 화면의 주소와 화면에 이 아이디가 들어가요. 진짜 깃허브 아이디와 **같게 써도, 다르게 써도** 돼요.\n이 아이디는 이 브라우저에만 남고 **어디로도 보내지 않아요.** 실명·학번은 넣지 마세요.') }))),
    h('div', { class: 'idrow' }, h('span', { class: 'mono big' }, 'github.com/'), input,
      h('button', {
        type: 'button', class: 'btn primary', onclick: () => {
          if (!check()) return;
          const err = changeMe(input.value.trim());
          if (err) { toast(err, 'warn'); return; }
          toast(`연습용 아이디를 **${getWorld().me}** 로 정했어요.`, 'ok');
        },
      }, '이 아이디로 정하기')),
    msg,
    h('div', { class: 'cblock' }, h('h2', null, '아이디 규칙 (진짜 깃허브와 같아요)'),
      h('ul', null,
        h('li', null, '영어 알파벳·숫자·붙임표(-)만, 39자까지'),
        h('li', null, '붙임표로 시작하거나 끝나면 안 되고, 두 개를 붙여 쓸 수 없어요 (--)'),
        h('li', null, '대문자를 써도 주소에서는 대소문자를 가리지 않아요'))),
    h('div', { class: 'cblock warn' }, h('div', { class: 'cico' }, '🧹'), h('div', null,
      h('h2', null, '연습 화면을 처음 상태로'),
      h('p', null, '연습 화면에서 만든 저장소·파일·PR 을 모두 지우고 처음으로 돌립니다. (단원 진도와 체크 표시는 남아요)'),
      h('button', {
        type: 'button', class: 'btn', onclick: async () => {
          if (!(await ask('연습 화면의 저장소와 파일을 모두 지우고 처음으로 돌릴까요?\n되돌릴 수 없어요.', '연습 화면 초기화', '지우기', '그만두기'))) return;
          resetWorld();
          progress.mission = {};
          saveProgress();
          toast('연습 화면을 처음 상태로 돌렸어요.', 'ok');
        },
      }, '🧹 연습 화면 초기화'))));
}

// ───────────── ✍️ 마크다운 연습장 ─────────────
function mdView() {
  const state = progress.md;
  if (typeof state.text !== 'string') state.text = MD_SAMPLE;
  const preview = h('div', { class: 'markdown mdpreview' });
  const goals = h('ul', { class: 'mdgoals' });
  const ta = h('textarea', { class: 'mdinput mono', spellcheck: 'false', value: state.text, 'aria-label': '마크다운 쓰는 칸' });
  let timer = null;
  const draw = () => {
    preview.innerHTML = md(ta.value);
    fill(goals, ...MD_GOALS.map((g) => {
      const ok = g.test(ta.value);
      return h('li', { class: ok ? 'ok' : '' }, ok ? '✅ ' : '⬜ ', h('span', { html: rich(g.text) }));
    }));
  };
  ta.addEventListener('input', () => {
    draw();
    clearTimeout(timer);
    timer = setTimeout(() => { state.text = ta.value; saveProgress(); }, 400);
  });
  const insert = (snip) => {
    const s = ta.selectionStart ?? ta.value.length;
    const e = ta.selectionEnd ?? s;
    const sel = ta.value.slice(s, e);
    const text = snip.make(sel);
    const before = ta.value.slice(0, s);
    const lead = snip.block && before && !before.endsWith('\n') ? '\n' : '';
    ta.value = before + lead + text + ta.value.slice(e);
    ta.focus();
    const pos = (before + lead + text).length;
    ta.setSelectionRange(pos, pos);
    ta.dispatchEvent(new Event('input'));
  };
  draw();
  return h('div', { class: 'extra' },
    h('p', { class: 'muted', html: rich('왼쪽에 쓰면 오른쪽에 **깃허브처럼** 보여요. 단추를 누르면 꾸밈 글자가 들어가요. (쓴 글은 이 브라우저에만 남아요)') }),
    h('div', { class: 'mdtools' }, ...MD_SNIPPETS.map((s) => h('button', { type: 'button', class: 'btn small', title: s.title, onclick: () => insert(s) }, s.label)),
      h('span', { class: 'grow' }),
      h('button', {
        type: 'button', class: 'btn small ghost', onclick: async () => {
          if (!(await ask('쓴 글을 지우고 보기 글로 되돌릴까요?', '보기 글로'))) return;
          ta.value = MD_SAMPLE; ta.dispatchEvent(new Event('input'));
        },
      }, '⟲ 보기 글로')),
    h('div', { class: 'mdgrid' }, h('div', { class: 'mdpane' }, h('div', { class: 'mdlabel' }, '✏️ 쓰는 칸 (README.md)'), ta),
      h('div', { class: 'mdpane' }, h('div', { class: 'mdlabel' }, '👀 깃허브에서 보이는 모습'), preview)),
    h('div', { class: 'cblock' }, h('h2', null, '🎯 도전 — 좋은 README 만들기'), goals));
}

// ───────────── 🏥 404 병원 ─────────────
function hospitalView() {
  const picked = progress.md.hospital || (progress.md.hospital = {});
  const list = h('div', { class: 'hosp' });
  const drawCase = (c, i) => {
    const card = h('div', { class: 'hcase' });
    const draw = () => {
      const p = picked[c.id];
      const right = p === c.answer;
      fill(card,
        h('div', { class: 'hhead' }, h('span', { class: 'hno' }, `환자 ${i + 1}`), h('b', { html: rich(c.symptom) })),
        h('div', { class: 'hscreen hs-' + c.screen.kind }, ...c.screen.lines.map((t, k) => (k === 0 ? h('div', { class: 'hs-big' }, t) : h('div', null, t)))),
        c.context ? h('p', { class: 'muted small', html: rich(c.context) }) : null,
        h('p', { class: 'hq' }, '🩺 무엇이 문제일까요?'),
        h('div', { class: 'qopts' }, ...c.choices.map((t, k) => h('button', {
          type: 'button', class: 'qopt' + (p === k ? (right ? ' right' : ' wrong') : ''),
          onclick: () => { if (right) return; picked[c.id] = k; saveProgress(); draw(); },
        }, h('span', { html: rich(t) })))),
        p !== undefined ? h('div', { class: 'qfeed ' + (right ? 'right' : 'wrong') },
          h('p', { html: rich(right ? `✅ **진단 성공!** ${c.why}` : '❌ 다른 원인을 골라 보세요. 화면의 영어 문장을 한 번 더 읽어 보세요.') }),
          right ? h('p', { class: 'hfix', html: rich('💊 **처방** ' + c.fix) }) : null) : null);
    };
    draw();
    return card;
  };
  HOSPITAL.forEach((c, i) => list.appendChild(drawCase(c, i)));
  return h('div', { class: 'extra' },
    h('div', { class: 'cblock analogy' }, h('div', { class: 'cico' }, '🏥'), h('div', null,
      h('h2', null, '흰 화면 · 404 병원'),
      h('p', { html: rich('웹사이트가 안 열리는 「환자」 들이 왔어요. 화면을 보고 원인을 진단해 보세요. 진짜 깃허브 Pages 의 404 문구를 그대로 옮겼어요.') }))),
    list,
    checkerView());
}

// ───────────── 📥 PR 받아 보기 ─────────────
function receiveView(u) {
  return h('div', { class: 'extra' },
    h('p', { class: 'muted', html: rich('이번엔 **받는 쪽**이에요. 반 친구(가상 인물 classmate-a)가 내 저장소에 PR 을 보내면, 읽어 보고 받아들여요.') }),
    practiceScreen(u.mission2));
}

// ───────────── 🎓 수료 ─────────────
function certView() {
  const w = getWorld();
  const rows = UNITS.map((u) => {
    const sim = isDone(`${u.mission}/sim`);
    const quiz = progress.quiz[u.id] || {};
    const right = u.quiz.filter((q, i) => quiz[`q${i}`] === q.answer).length;
    return { u, sim, right };
  });
  const allSim = rows.every((r) => r.sim);
  const final = isDone('u8/sim');
  const today = new Date();
  const date = `${today.getFullYear()}. ${today.getMonth() + 1}. ${today.getDate()}.`;
  return h('div', { class: 'extra' },
    h('table', { class: 'ctable certtable' },
      h('thead', null, h('tr', null, h('th', null, '단원'), h('th', null, '🎮 연습'), h('th', null, '📝 확인 문제'))),
      h('tbody', null, ...rows.map((r) => h('tr', null,
        h('td', null, h('a', { href: `#${r.u.id}/practice` }, `${r.u.no}. ${r.u.title}`)),
        h('td', { class: r.sim ? 'good' : 'muted' }, r.sim ? '✓ 완료' : '아직'),
        h('td', null, `${r.right} / ${r.u.quiz.length}`))))),
    final ? h('div', { class: 'cert' },
      h('div', { class: 'cert-in' },
        mascot('cheer', 'lg', '축하하는 새싹이'),
        h('div', { class: 'cert-top' }, '🌱 깃허브 첫걸음 Lv.1'),
        h('h2', null, '수 료 증'),
        h('p', { class: 'cert-name' }, '이름: ______________________'),
        h('p', { class: 'cert-id mono' }, `연습용 아이디 · ${w.me}`),
        h('p', { class: 'cert-body', html: rich('위 사람은 웹 브라우저만으로 **저장소 만들기 · 파일 올리기 · README 쓰기 · Pages 로 웹사이트 열기 · Actions 읽기 · 포크와 풀 리퀘스트**를 연습하고, 종합 미션을 혼자서 해냈기에 이 증서를 드립니다.') }),
        h('p', { class: 'cert-date' }, date),
        h('p', { class: 'cert-foot' }, allSim ? '⭐ 모든 단원 연습 완료' : '종합 미션 완료'))) : h('div', { class: 'cblock warn' }, h('div', { class: 'cico' }, '🏁'), h('div', null,
      h('h2', null, '아직이에요'), h('p', { html: rich('**8단원 종합 미션(🎮 연습 화면)** 을 마치면 수료증이 나타나요.') }))),
    final ? h('div', { class: 'noprint' },
      h('button', { type: 'button', class: 'btn primary', onclick: () => window.print() }, '🖨️ 수료증 인쇄하기'),
      h('p', { class: 'muted small' }, '이름 칸은 인쇄한 뒤 손으로 써요. 이 앱은 이름을 받지 않아요.')) : null,
    h('p', { class: 'muted small' }, `단추 이름 기준일 ${LABELS_CHECKED}`));
}

export const EXTRAS = {
  id: () => idView(),
  md: () => mdView(),
  hospital: () => hospitalView(),
  receive: (u) => receiveView(u),
  cert: () => certView(),
};
