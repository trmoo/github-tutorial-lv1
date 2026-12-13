/*!
 * 깃허브 첫걸음 Lv.1 — 기록 남기기
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * ⚠ 브라우저 저장소(localStorage)는 이 파일에서만 쓴다 (소스 점검이 지킨다).
 * 남기는 것은 이 브라우저 안의 진도·체크 표시·연습 화면 상태뿐이다. 이름·학번 칸은 없고,
 * 어디로도 보내지 않는다. [내 기록 지우기] 가 전부 지운다.
 */
const PREFIX = 'gh-tutorial-lv1:';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false; // 저장이 막혀도(용량·사생활 모드) 그냥 쓴다
  }
}

// ───────── 진도 ─────────
/** progress = { done: {'u1/sim': true}, checks: {'u1/real': [0,2]}, quiz: {'u1/quiz': {q0: 1}}, md: {...} } */
export const progress = read('progress', { done: {}, checks: {}, quiz: {}, md: {} });
for (const k of ['done', 'checks', 'quiz', 'md']) if (!progress[k] || typeof progress[k] !== 'object') progress[k] = {};

export function saveProgress() { write('progress', progress); }

export function markDone(stepKey, on = true) {
  if (on) progress.done[stepKey] = true;
  else delete progress.done[stepKey];
  saveProgress();
}

export function isDone(stepKey) { return !!progress.done[stepKey]; }

// ───────── 보기 설정 ─────────
export const settings = Object.assign({ font: 1, captions: true, guided: true, speed: 3 }, read('settings', {}));
export function saveSettings() { write('settings', settings); }

// ───────── 연습 화면 상태 ─────────
export function loadWorld() { return read('world', null); }

/**
 * 연습 화면 상태를 남긴다. 학생이 올린 파일이 너무 크면 저장소 용량을 넘으니
 * 큰 파일의 내용은 빼고 남긴다(그 파일은 새로 고치면 「내용 없음」이 된다).
 */
export function saveWorld(world) {
  if (write('world', world)) return true;
  const slim = JSON.parse(JSON.stringify(world));
  for (const repo of Object.values(slim.repos || {})) {
    for (const f of Object.values(repo.files || {})) {
      if (f.content && f.content.length > 20000) { f.content = ''; f.dropped = true; }
    }
    if (repo.pages && repo.pages.live) {
      for (const f of Object.values(repo.pages.live)) {
        if (f.content && f.content.length > 20000) { f.content = ''; f.dropped = true; }
      }
    }
  }
  return write('world', slim);
}

// ───────── 모두 지우기 ─────────
export function clearAll() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch { /* 지울 수 없어도 넘어간다 */ }
}
