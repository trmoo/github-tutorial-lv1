/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 깃허브 화면의 작은 부품
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * ⚠ 깃허브의 로고와 디자인을 베끼지 않는다. 배치와 단추 이름만 따라 단순하게 다시 그린다.
 */
import { h } from '../lib/ui.js';
import { settings } from '../lib/store.js';
import { KO } from '../data/labels.js';

/** 영어 단추 이름 + (한글 도움말이 켜져 있으면) 작은 한글 뜻 */
export function label(en, ko = KO[en]) {
  if (!settings.captions || !ko) return en;
  return [h('span', { class: 'en' }, en), h('span', { class: 'ko-cap' }, ko)];
}

/** 연습 화면의 단추. key 를 주면 미션이 「여기를 누르세요」 로 반짝여 줄 수 있다 */
export function btn(en, { key, kind = '', onclick, disabled, title, ko, icon } = {}) {
  return h('button', {
    type: 'button', class: `gbtn ${kind}`.trim(), 'data-sim': key || null, onclick, disabled: !!disabled, title: title || null,
  }, icon ? h('span', { class: 'gi' }, icon) : null, label(en, ko));
}

/** 시간 — 깃허브처럼 「3 minutes ago」 */
export function ago(now, t) {
  const s = Math.max(0, Math.round(now - t));
  if (s < 10) return 'now';
  if (s < 60) return `${s} seconds ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return m === 1 ? '1 minute ago' : `${m} minutes ago`;
  const hr = Math.floor(m / 60);
  if (hr < 24) return hr === 1 ? '1 hour ago' : `${hr} hours ago`;
  const d = Math.floor(hr / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export function dur(sec) {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
}

/** Actions 상태 아이콘 */
export function statusIcon(status, conclusion, big = false) {
  let cls = 'queued';
  let ch = '';
  let title = 'Queued — 차례를 기다리는 중';
  if (status === 'in_progress') { cls = 'running'; title = 'In progress — 진행 중'; }
  else if (status === 'skipped' || conclusion === 'skipped') { cls = 'skipped'; ch = '⊘'; title = 'Skipped — 건너뜀'; }
  else if (status === 'completed' && conclusion === 'success') { cls = 'success'; ch = '✓'; title = 'Success — 성공'; }
  else if (status === 'completed' && conclusion === 'failure') { cls = 'failure'; ch = '✕'; title = 'Failure — 실패'; }
  return h('span', { class: `st ${cls}${big ? ' big' : ''}`, title, 'aria-label': title }, ch);
}

export function avatar(name, size = 'sm') {
  const n = String(name || '?');
  const hue = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return h('span', { class: `avatar ${size}`, style: { background: `hsl(${hue} 55% 55%)` }, title: n }, n[0].toUpperCase());
}

export function badge(text, kind = '') { return h('span', { class: `gbadge ${kind}` }, text); }

/** 줄 단위 비교 — 더한 줄(+)·뺀 줄(-)을 보여 주는 간단한 diff */
export function lineDiff(a, b) {
  const x = String(a ?? '').split('\n');
  const y = String(b ?? '').split('\n');
  if (x.length * y.length > 250000) return [...x.map((t) => ['-', t]), ...y.map((t) => ['+', t])];
  const n = x.length;
  const m = y.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { out.push([' ', x[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(['-', x[i++]]);
    else out.push(['+', y[j++]]);
  }
  while (i < n) out.push(['-', x[i++]]);
  while (j < m) out.push(['+', y[j++]]);
  // 파일 끝의 빈 줄 하나는 보이지 않게
  while (out.length && out[out.length - 1][1] === '' && out[out.length - 1][0] === ' ') out.pop();
  return out;
}

export function diffView(path, before, after, op) {
  const rows = op === 'delete' ? lineDiff(before, '') : lineDiff(op === 'add' ? '' : before, after);
  const plus = rows.filter((r) => r[0] === '+').length;
  const minus = rows.filter((r) => r[0] === '-').length;
  return h('div', { class: 'diff' },
    h('div', { class: 'diff-head' }, h('b', null, path), h('span', { class: 'diff-count' }, h('span', { class: 'plus' }, `+${plus}`), ' ', h('span', { class: 'minus' }, `−${minus}`))),
    h('table', { class: 'diff-body' }, ...rows.slice(0, 400).map(([s, t]) => h('tr', { class: s === '+' ? 'add' : s === '-' ? 'del' : '' },
      h('td', { class: 'sign' }, s), h('td', { class: 'code' }, t)))),
  );
}

/** 파일 종류 짐작 */
export function fileKindOf(name) {
  if (/\.(png|jpe?g|gif|webp|bmp|ico)$/i.test(name)) return 'image';
  if (/\.(html?|css|js|mjs|json|md|markdown|txt|svg|csv|py|xml|yml|yaml|c|cpp|java|gitignore)$/i.test(name) || !/\./.test(name.split('/').pop())) return 'text';
  return 'blob';
}

export const fmtSize = (n) => (n < 1024 ? `${n} Bytes` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
