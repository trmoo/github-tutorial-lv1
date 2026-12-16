/*!
 * 깃허브 첫걸음 Lv.1 — 미션 판: 연습 화면 옆에서 「지금 할 일」을 알려 주고, 해내면 저절로 넘어간다
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 미션 단계의 done(c) 를 연습 화면에서 무슨 일이 생길 때마다(누르기 · 주소 치기 · 시간 흐름) 다시 본다.
 * 단계는 차례대로만 넘어간다 — 지금 단계가 해결되면 다음 단계도 이미 해결됐는지 이어서 본다.
 */
import { h, fill, rich, ask } from '../lib/ui.js';
import { progress, saveProgress, markDone, isDone, settings, saveWorld } from '../lib/store.js';
import { getWorld, commitWorld, onWorldChange } from '../sim/state.js';
import { prepare } from '../sim/world.js';
import { createSim } from '../sim/browser.js';
import { MISSIONS } from '../data/missions.js';
import { mascot, confetti } from '../lib/mascot.js';

if (!progress.mission || typeof progress.mission !== 'object') progress.mission = {};

/** 미션 글 속 {me} 를 지금 연습용 아이디로 */
export function fillMe(s, w = getWorld()) {
  const t = typeof s === 'function' ? s(w) : s;
  return String(t ?? '').replace(/\{me\}/g, w.me);
}

/** 미션 상태 읽기 · 고치기 — 시험에서도 쓴다 */
export function missionIndex(key) { return progress.mission[key] || 0; }
export function setMissionIndex(key, i) { progress.mission[key] = i; saveProgress(); }

/** 미션 한 단계를 판정하는 데 넘기는 꾸러미 */
export function contextFor(w, sim, ev) {
  return {
    w,
    ev: ev || null,
    route: sim ? sim.route() : { kind: 'none' },
    main: w.mainRepo ? w.repos[w.mainRepo] || null : null,
    draft: (url, key) => (sim ? sim.drafts[`${url}|${key}`] : undefined),
  };
}

/**
 * 지금 단계부터 해결된 만큼 넘긴다. 넘긴 단계 수를 돌려준다.
 * (고르는 문제(ask) · 단추(action) 단계는 여기서 넘기지 않는다 — done 이 참이면 넘긴다)
 */
export function advance(def, key, c) {
  let i = missionIndex(key);
  let moved = 0;
  while (i < def.steps.length) {
    const st = def.steps[i];
    let ok = false;
    try { ok = !!st.done(c); } catch { ok = false; }
    if (!ok) break;
    i++;
    moved++;
  }
  if (moved) setMissionIndex(key, i);
  return moved;
}

/**
 * 연습 화면 + 미션 판을 그린다.
 * key: 'u1' 같은 미션 이름, onFinish: 다 끝났을 때 부를 함수
 */
export function practiceScreen(key, { onFinish } = {}) {
  const def = MISSIONS[key];
  const w = getWorld();
  if (def.need) { prepare(w, def.need); commitWorld({ type: 'prepare' }); }
  if (def.onStart) { def.onStart(contextFor(w, null, null)); saveWorld(w); }

  const panel = h('div', { class: 'mission' });
  let sim = null;
  let showHint = false;
  let pickedWrong = null;

  const current = () => def.steps[missionIndex(key)] || null;

  function check(ev) {
    if (!sim) return;
    const ww = getWorld();
    const c = contextFor(ww, sim, ev);
    let touched = false;
    if (def.onEvent) { def.onEvent(c); touched = true; }
    if (def.onChange) { def.onChange(c); touched = true; }
    if (touched) saveWorld(ww);
    const before = missionIndex(key);
    const moved = advance(def, key, c);
    if (moved) {
      showHint = false;
      pickedWrong = null;
      drawPanel(before);
      sim.refreshHighlight();
    }
  }

  function targets() {
    if (def.solo || !settings.guided) return [];
    const st = current();
    return st && st.target ? st.target : [];
  }

  function drawPanel(prevIdx = -1) {
    const idx = missionIndex(key);
    const ww = getWorld();
    const total = def.steps.length;
    const finished = idx >= total;
    if (finished && !isDone(`${key}/sim`)) {
      markDone(`${key}/sim`);
      if (onFinish) onFinish();
    }
    const st = current();
    const list = h('ol', { class: 'msteps' }, ...def.steps.map((s, i) => h('li', {
      class: i < idx ? 'done' : i === idx ? 'now' : 'later',
    }, h('span', { class: 'mnum' }, i < idx ? '✓' : String(i + 1)), h('span', { class: 'mtext', html: rich(fillMe(s.text, ww)) }))));

    let now = null;
    if (finished) {
      now = h('div', { class: 'mnow fin' },
        prevIdx >= 0 && prevIdx < idx ? confetti() : null,
        mascot('cheer', 'lg', '해냈다! 기뻐하는 새싹이'),
        h('p', { class: 'mfin', html: rich(fillMe(def.finish, ww)) }),
        h('p', { class: 'muted small' }, '아래의 「진짜 깃허브에서 해 보기」 로 넘어가세요. 연습 화면은 그대로 남아 있어요.'));
    } else {
      const hintText = st.hint ? fillMe(st.hint, ww) : '';
      now = h('div', { class: 'mnow' + (prevIdx >= 0 && prevIdx < idx ? ' pop' : '') },
        h('div', { class: 'mnow-head' }, `${idx + 1} / ${total}`, def.solo ? h('span', { class: 'solo-tag' }, '혼자 모드') : null),
        h('p', { class: 'mnow-text', html: rich(fillMe(st.text, ww)) }),
        st.ask ? askBox(st.ask) : null,
        st.action ? h('button', {
          type: 'button', class: 'btn primary', onclick: () => {
            sim.ctx.act(() => st.action.run(contextFor(getWorld(), sim, null)), { type: 'missionAction' });
          },
        }, st.action.label) : null,
        hintText ? h('div', { class: 'mhint-wrap' },
          showHint ? h('div', { class: 'mhint' }, mascot('think', 'sm'), h('span', { html: rich('💡 ' + hintText) }))
            : h('button', { type: 'button', class: 'btn small ghost', onclick: () => { showHint = true; drawPanel(); } }, '💡 힌트 보기')) : null);
    }

    const bar = h('div', { class: 'mbar' }, h('div', { class: 'mbar-in', style: { width: `${Math.round((Math.min(idx, total) / total) * 100)}%` } }));
    fill(panel,
      h('div', { class: 'mhead' }, h('b', null, '🎮 ', def.title), h('p', { class: 'muted small', html: rich(fillMe(def.intro, ww)) })),
      bar,
      now,
      h('details', { class: 'mall', open: def.solo || undefined }, h('summary', null, '전체 단계 보기'), list),
      h('div', { class: 'mtools' },
        h('button', {
          type: 'button', class: 'btn small ghost', title: '이 미션의 단계만 처음으로 돌린다(연습 화면은 그대로)',
          onclick: async () => {
            if (!(await ask('이 미션을 1단계부터 다시 할까요?\n연습 화면(만든 저장소 등)은 지워지지 않아요.', '처음부터'))) return;
            setMissionIndex(key, 0);
            markDone(`${key}/sim`, false);
            showHint = false;
            drawPanel();
            check({ type: 'restart' });
            sim.refreshHighlight();
          },
        }, '⟲ 처음부터'),
        sim ? h('button', { type: 'button', class: 'btn small ghost', onclick: () => sim.go(fillMe(def.start(getWorld()), getWorld())) }, '🏁 시작 화면으로') : null));
  }

  function askBox(q) {
    return h('div', { class: 'mask' },
      h('p', { class: 'mask-q' }, q.q),
      h('div', { class: 'mask-choices' }, ...q.choices.map((t, i) => h('button', {
        type: 'button', class: 'btn choice' + (pickedWrong === i ? ' wrong' : ''),
        onclick: () => {
          if (i === q.answer) {
            setMissionIndex(key, missionIndex(key) + 1);
            showHint = false;
            pickedWrong = null;
            drawPanel();
            check({ type: 'answered' });
            sim.refreshHighlight();
            // 해설은 다음 판 위에 잠깐 남긴다
            panel.insertBefore(h('div', { class: 'mexplain', html: rich('✅ ' + q.explain) }), panel.children[2] || null);
          } else {
            pickedWrong = i;
            drawPanel();
          }
        },
      }, t))),
      pickedWrong !== null ? h('p', { class: 'bad small' }, '아니에요. 로그를 다시 살펴보세요.') : null);
  }

  const startUrl = fillMe(def.start(w), w);
  // 미션이 끝났으면 마지막에 보던 곳 대신 시작 화면에서 연다
  sim = createSim({
    startUrl,
    highlight: targets,
    onEvent: (ev) => check(ev),
  });
  // 시간이 흘러 생긴 일(배포 끝 · 선생님 답장)도 미션이 알아야 한다
  const off = onWorldChange((ev) => {
    if (!sim.el.isConnected) { off(); return; }
    if (ev && ev.type === 'tick') check(ev);
  });
  drawPanel();
  check({ type: 'mount' });
  sim.refreshHighlight();

  return h('div', { class: 'practice' + (def.solo ? ' solo' : '') }, panel, sim.el);
}
