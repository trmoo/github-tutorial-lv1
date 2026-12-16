/*!
 * 깃허브 첫걸음 Lv.1 — 단원 화면 (개념 · 연습 · 진짜로 · 실수 · 문제 + 단원마다 덤)
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h, rich, add, fill } from '../lib/ui.js';
import { progress, saveProgress, isDone } from '../lib/store.js';
import { UNITS } from '../data/units.js';
import { LABELS_CHECKED } from '../data/labels.js';
import { MISSIONS } from '../data/missions.js';
import { practiceScreen } from '../ui/mission.js';
import { EXTRAS } from './extras.js';
import { mascot } from '../lib/mascot.js';

export const TABS = [
  { id: 'concept', icon: '📖', label: '개념' },
  { id: 'practice', icon: '🎮', label: '연습 화면' },
  { id: 'real', icon: '✅', label: '진짜로 해 보기' },
  { id: 'mistakes', icon: '⚠️', label: '자주 하는 실수' },
  { id: 'quiz', icon: '📝', label: '확인 문제' },
];

/** 단원 진도 한눈에 — 옆 메뉴와 첫 화면이 쓴다 */
export function unitStatus(u) {
  const checks = (progress.checks[`${u.id}/real`] || []).length;
  const quiz = progress.quiz[u.id] || {};
  const right = u.quiz.filter((q, i) => quiz[`q${i}`] !== undefined && quiz[`q${i}`] === q.answer).length;
  const sim = isDone(`${u.mission}/sim`);
  return { sim, checks, checksTotal: u.real.length, right, quizTotal: u.quiz.length, all: sim && right === u.quiz.length };
}

export function renderUnit(u, tab, go) {
  const tabs = [...TABS];
  if (u.extra) tabs.splice(2, 0, { id: u.extra.id, icon: '', label: u.extra.label });
  if (!tabs.some((t) => t.id === tab)) tab = 'concept';
  const idx = UNITS.indexOf(u);
  const prev = UNITS[idx - 1];
  const next = UNITS[idx + 1];
  const tabIdx = tabs.findIndex((t) => t.id === tab);

  let body;
  if (tab === 'concept') body = conceptView(u);
  else if (tab === 'practice') body = practiceScreen(u.mission, { onFinish: () => {} });
  else if (tab === 'real') body = realView(u);
  else if (tab === 'mistakes') body = mistakesView(u);
  else if (tab === 'quiz') body = quizView(u);
  else body = EXTRAS[tab] ? EXTRAS[tab](u, go) : h('p', null, '준비 중');

  const nextTab = tabs[tabIdx + 1];
  return h('article', { class: `unit tint-${u.no}` },
    h('header', { class: 'unit-head' },
      h('div', { class: 'unit-ico', 'aria-hidden': 'true' }, u.icon),
      h('div', { class: 'unit-htxt' },
        h('div', { class: 'unit-no' }, `${u.no}단원`),
        h('h1', null, u.title),
        h('p', { class: 'unit-sub' }, u.sub))),
    h('nav', { class: 'unit-tabs', role: 'tablist' }, ...tabs.map((t) => h('a', {
      href: `#${u.id}/${t.id}`, class: 'utab' + (t.id === tab ? ' on' : ''), role: 'tab', 'aria-selected': t.id === tab ? 'true' : 'false',
    }, t.icon ? `${t.icon} ` : '', t.label, t.id === 'practice' && isDone(`${u.mission}/sim`) ? ' ✓' : ''))),
    h('section', { class: 'unit-body tab-' + tab }, body),
    h('footer', { class: 'unit-foot' },
      nextTab ? h('a', { class: 'btn primary', href: `#${u.id}/${nextTab.id}` }, `다음: ${nextTab.icon} ${nextTab.label} →`)
        : (next ? h('a', { class: 'btn primary', href: `#${next.id}/concept` }, `다음 단원: ${next.icon} ${next.title} →`)
          : h('a', { class: 'btn primary', href: '#u8/cert' }, '🎓 수료 화면으로')),
      prev && tabIdx === 0 ? h('a', { class: 'btn ghost', href: `#${prev.id}/concept` }, `← ${prev.title}`) : null));
}

// ───────────── 개념 ─────────────
function conceptView(u) {
  return h('div', { class: 'concept' }, ...u.concept.map(block));
}

function block(bk) {
  const head = bk.title ? h('h2', null, bk.title) : null;
  switch (bk.kind) {
    case 'analogy': return h('div', { class: 'cblock analogy' }, h('div', { class: 'cico' }, '💡'), h('div', null, head, h('p', { html: rich(bk.body) })));
    case 'tip': return h('div', { class: 'cblock tip' }, h('div', { class: 'cico' }, '👍'), h('div', null, head, h('p', { html: rich(bk.body) })));
    case 'warn': return h('div', { class: 'cblock warn' }, h('div', { class: 'cico' }, '⚠️'), h('div', null, head, h('p', { html: rich(bk.body) })));
    case 'terms': return h('div', { class: 'cblock' }, head,
      h('dl', { class: 'terms' }, ...bk.items.map(([ko, en, mean]) => h('div', { class: 'term' },
        h('dt', null, h('b', null, ko), h('span', { class: 'en' }, en)), h('dd', null, mean)))));
    case 'table': return h('div', { class: 'cblock' }, head,
      h('div', { class: 'tablewrap' }, h('table', { class: 'ctable' },
        h('thead', null, h('tr', null, ...bk.head.map((t) => h('th', null, t)))),
        h('tbody', null, ...bk.rows.map((r) => h('tr', null, ...r.map((c) => h('td', { html: rich(c) }))))))));
    case 'steps': return h('div', { class: 'cblock' }, head, h('ol', { class: 'csteps' }, ...bk.items.map((t) => h('li', { html: rich(t) }))));
    default: return h('div', { class: 'cblock' }, head, h('p', { html: rich(bk.body) }));
  }
}

// ───────────── 진짜로 해 보기 ─────────────
function realView(u) {
  const key = `${u.id}/real`;
  const done = new Set(progress.checks[key] || []);
  const count = h('span', { class: 'rcount' });
  const update = () => { count.textContent = `${done.size} / ${u.real.length}`; };
  update();
  return h('div', { class: 'real' },
    h('div', { class: 'cblock tip' }, h('div', { class: 'cico' }, '🌍'), h('div', null,
      h('h2', null, '이제 진짜 깃허브(github.com)에서'),
      h('p', { html: rich(`새 탭에서 **github.com** 에 로그인하고 아래 차례대로 해 보세요. 한 줄씩 해낸 것을 체크하세요.\n단추 이름은 **${LABELS_CHECKED}** 기준이에요. 위치가 달라도 단추 이름으로 찾으세요.`) }))),
    h('div', { class: 'rhead' }, h('b', null, '체크리스트 '), count),
    h('ol', { class: 'rlist' }, ...u.real.map((t, i) => {
      const cb = h('input', {
        type: 'checkbox', checked: done.has(i),
        onchange: (e) => {
          if (e.target.checked) done.add(i); else done.delete(i);
          progress.checks[key] = [...done].sort((a, b) => a - b);
          saveProgress();
          li.classList.toggle('ok', e.target.checked);
          update();
        },
      });
      const li = h('li', { class: done.has(i) ? 'ok' : '' }, h('label', null, cb, h('span', { html: rich(t) })));
      return li;
    })),
    h('p', { class: 'muted small' }, '체크 표시는 이 컴퓨터의 이 브라우저에만 남아요. 선생님께 따로 보내지지 않아요.'));
}

// ───────────── 자주 하는 실수 ─────────────
function mistakesView(u) {
  return h('div', { class: 'mistakes' }, ...u.mistakes.map((m) => h('div', { class: 'mcard' },
    h('p', { class: 'mbad', html: rich('😵 ' + m.bad) }),
    h('p', { class: 'mwhy', html: rich('🔍 **왜?** ' + m.why) }),
    h('p', { class: 'mfix', html: rich('🛠️ **이렇게** ' + m.fix) }))));
}

// ───────────── 확인 문제 ─────────────
function quizView(u) {
  const saved = progress.quiz[u.id] || (progress.quiz[u.id] = {});
  const wrap = h('div', { class: 'quiz' });
  const score = h('div', { class: 'qscore' });
  const draw = () => {
    const right = u.quiz.filter((q, i) => saved[`q${i}`] === q.answer).length;
    const all = right === u.quiz.length;
    fill(score, mascot(all ? 'cheer' : right ? 'happy' : 'think', 'sm'),
      h('span', null, `맞힌 문제 ${right} / ${u.quiz.length}`), all ? h('span', { class: 'qall' }, ' 🎉 모두 맞혔어요!') : null);
  };
  u.quiz.forEach((q, i) => wrap.appendChild(question(u, q, i, saved, draw)));
  draw();
  return h('div', null, score, wrap,
    h('button', { type: 'button', class: 'btn ghost small', onclick: () => { progress.quiz[u.id] = {}; saveProgress(); const fresh = quizView(u); wrap.parentNode.replaceWith(fresh); } }, '⟲ 다시 풀기'));
}

function question(u, q, i, saved, onChange) {
  const box = h('div', { class: 'qcard' });
  let showHint = false;
  const draw = () => {
    const picked = saved[`q${i}`];
    const answered = picked !== undefined;
    const right = answered && picked === q.answer;
    const options = q.type === 'ox'
      ? [{ v: true, t: '⭕ 맞다' }, { v: false, t: '❌ 아니다' }]
      : q.choices.map((t, k) => ({ v: k, t: `${k + 1}. ${t}` }));
    fill(box,
      h('p', { class: 'qq', html: rich(`**Q${i + 1}.** ${q.q}`) }),
      h('div', { class: 'qopts' + (q.type === 'ox' ? ' ox' : '') }, ...options.map((o) => h('button', {
        type: 'button',
        class: 'qopt' + (answered && o.v === picked ? (right ? ' right' : ' wrong') : '') + (answered && !right && o.v === q.answer && saved[`q${i}r`] ? ' reveal' : ''),
        onclick: () => {
          if (answered && right) return;
          saved[`q${i}`] = o.v;
          saveProgress();
          draw();
          onChange();
        },
      }, h('span', { html: rich(o.t) })))),
      answered ? h('div', { class: 'qfeed ' + (right ? 'right' : 'wrong') },
        mascot(right ? 'cheer' : 'oops', 'sm'),
        right ? h('p', { html: rich('✅ **맞았어요!** ' + q.explain) })
          : h('p', null, '❌ 다시 생각해 보세요. ', h('button', { type: 'button', class: 'linkbtn', onclick: () => { saved[`q${i}r`] = true; saveProgress(); draw(); } }, '정답과 해설 보기'),
            saved[`q${i}r`] ? h('span', { class: 'qexp', html: rich(` → 정답: **${q.type === 'ox' ? (q.answer ? '⭕' : '❌') : `${q.answer + 1}번`}** · ${q.explain}`) }) : null)) : null,
      !right && q.hint ? (showHint ? h('p', { class: 'qhint', html: rich('💡 ' + q.hint) })
        : h('button', { type: 'button', class: 'btn small ghost', onclick: () => { showHint = true; draw(); } }, '💡 힌트')) : null);
  };
  draw();
  return box;
}

export { MISSIONS };
