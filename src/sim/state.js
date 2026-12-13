/*!
 * 깃허브 첫걸음 Lv.1 — 연습 화면 상태 하나를 모든 단원이 함께 쓴다
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 1단원에서 만든 저장소에 3단원에서 파일을 올리고 5단원에서 Pages 를 켠다.
 * 그래서 연습 화면의 「세상」은 하나뿐이고, 바뀔 때마다 이 브라우저에 남긴다.
 */
import { newWorld, checkUserId } from './world.js';
import { loadWorld, saveWorld } from '../lib/store.js';

let world = null;
const listeners = new Set();

export function getWorld() {
  if (!world) {
    const saved = loadWorld();
    world = saved && saved.v === 1 && saved.repos ? saved : newWorld('my-id');
    if (!world.flags) world.flags = {};
    if (!world.timers) world.timers = [];
  }
  return world;
}

/** 바뀐 것을 남기고, 보고 있는 화면들(미션 판 등)에 알린다 */
export function commitWorld(ev = null) {
  saveWorld(getWorld());
  for (const fn of listeners) {
    try { fn(ev); } catch (e) { console.error(e); }
  }
}

export function onWorldChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 처음부터 다시 — 연습용 아이디는 그대로 둔다 */
export function resetWorld(me) {
  const id = me || (world && world.me) || 'my-id';
  world = newWorld(checkUserId(id) ? 'my-id' : id);
  commitWorld({ type: 'reset' });
  return world;
}

/** 연습용 아이디 바꾸기 — 저장소 주인 이름도 함께 바꾼다 */
export function changeMe(newId) {
  const w = getWorld();
  const err = checkUserId(newId);
  if (err) return err;
  const old = w.me;
  if (newId === old) return '';
  if (/^(practice-teacher|classmate-[a-e])$/i.test(newId)) return '연습 화면의 가상 인물과 같은 아이디는 쓸 수 없습니다.';
  const repos = {};
  for (const r of Object.values(w.repos)) {
    const oldKey = `${r.owner}/${r.name}`;
    if (r.owner === old) {
      r.owner = newId;
      if (r.name.toLowerCase() === old.toLowerCase()) r.name = newId; // 프로필 저장소
      if (r.name.toLowerCase() === `${old}.github.io`.toLowerCase()) r.name = `${newId}.github.io`;
    }
    for (const c of r.commits) if (c.by === old) c.by = newId;
    repos[`${r.owner}/${r.name}`] = r;
    r._oldKey = oldKey;
  }
  const map = {};
  for (const [k, r] of Object.entries(repos)) map[r._oldKey] = k;
  for (const r of Object.values(repos)) {
    if (r.forkOf && map[r.forkOf]) r.forkOf = map[r.forkOf];
    for (const p of r.pulls) {
      if (map[p.from]) p.from = map[p.from];
      if (p.by === old) p.by = newId;
    }
    delete r._oldKey;
  }
  w.repos = repos;
  if (w.mainRepo && map[w.mainRepo]) w.mainRepo = map[w.mainRepo];
  if (w.finalRepo && map[w.finalRepo]) w.finalRepo = map[w.finalRepo];
  w.me = newId;
  commitWorld({ type: 'me' });
  return '';
}
