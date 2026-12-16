/*!
 * 깃허브 첫걸음 Lv.1 — 마스코트 「새싹이」 · 축하 꽃가루
 * © 2026 티쳐무 · 모든 권리 보유. 학교 수업 목적으로만 이용해 주세요.
 *
 * 새싹이는 이 앱이 직접 그린 그림(SVG)이다 — 바깥 그림 파일이 없어 인터넷 없이도 보인다.
 * 화분 얼굴 + 떡잎 두 장. 기분(mood)에 따라 눈·입·덧그림만 바뀐다.
 *   happy  웃는 얼굴(기본)            cheer  눈웃음 + 벌린 입 + 반짝이(해냈을 때)
 *   think  위를 보는 눈 + 생각 방울(힌트)   oops   물결 입 + 땀방울(틀렸을 때)
 * 꾸밈은 style.css 의 .msc-* 가 맡는다(색·흔들림).
 */
import { h } from './ui.js';

const FACE = {
  happy: '<ellipse class="msc-eye" cx="47" cy="84" rx="4.6" ry="5.6"/><ellipse class="msc-eye" cx="73" cy="84" rx="4.6" ry="5.6"/>'
    + '<circle class="msc-glint" cx="48.8" cy="81.8" r="1.7"/><circle class="msc-glint" cx="74.8" cy="81.8" r="1.7"/>'
    + '<path class="msc-line" d="M54 94 Q60 100.5 66 94"/>',
  cheer: '<path class="msc-line" d="M41.5 86 Q47 78.5 52.5 86"/><path class="msc-line" d="M67.5 86 Q73 78.5 78.5 86"/>'
    + '<path class="msc-mouth" d="M51.5 92 Q60 105 68.5 92 Z"/>'
    + '<path class="msc-spark s1" d="M14 36 l2.6 6.2 6.2 2.6 -6.2 2.6 -2.6 6.2 -2.6 -6.2 -6.2 -2.6 6.2 -2.6 Z"/>'
    + '<path class="msc-spark s2" d="M104 52 l2 4.8 4.8 2 -4.8 2 -2 4.8 -2 -4.8 -4.8 -2 4.8 -2 Z"/>'
    + '<path class="msc-spark s3" d="M98 14 l1.6 3.8 3.8 1.6 -3.8 1.6 -1.6 3.8 -1.6 -3.8 -3.8 -1.6 3.8 -1.6 Z"/>',
  think: '<ellipse class="msc-eye" cx="47" cy="84" rx="4.6" ry="5.6"/><ellipse class="msc-eye" cx="73" cy="84" rx="4.6" ry="5.6"/>'
    + '<circle class="msc-glint" cx="48.6" cy="80.6" r="2"/><circle class="msc-glint" cx="74.6" cy="80.6" r="2"/>'
    + '<ellipse class="msc-mouth" cx="62" cy="96.5" rx="3" ry="2.6"/>'
    + '<circle class="msc-dot" cx="99" cy="66" r="2.6"/><circle class="msc-dot" cx="105" cy="56" r="3.6"/><circle class="msc-dot" cx="110" cy="43" r="5"/>',
  oops: '<path class="msc-line" d="M42.5 81 L51 85.5 L42.5 89"/><path class="msc-line" d="M77.5 81 L69 85.5 L77.5 89"/>'
    + '<path class="msc-line" d="M52.5 97 Q56.3 93.6 60 97 Q63.7 100.4 67.5 97"/>'
    + '<path class="msc-sweat" d="M95 60 Q89 70 95 73.5 Q101 70 95 60 Z"/>',
};

/** 새싹이 그림 한 장 — 글자 크기를 따라 커지고 작아진다(size: sm · md · lg · xl) */
export function mascot(mood = 'happy', size = 'md', label = '') {
  const face = FACE[mood] || FACE.happy;
  const svg = '<svg viewBox="0 0 120 128" focusable="false">'
    + '<ellipse class="msc-shadow" cx="60" cy="122" rx="34" ry="5"/>'
    + '<path class="msc-stem" d="M60 58 C60 48 60 42 60 33"/>'
    + '<g class="msc-leaves">'
    + '<path class="msc-leaf" d="M60 37 C49 21 31 22 24 31 C34 43 50 43 60 37 Z"/><path class="msc-vein" d="M57.5 37 C48 33 38 31 30 31"/>'
    + '<path class="msc-leaf" d="M60 33 C70 15 90 15 97 23 C88 37 72 39 60 33 Z"/><path class="msc-vein" d="M62.5 33 C72 29 82 25 91 23"/>'
    + '</g>'
    + '<path class="msc-pot" d="M25 64 H95 L87.5 111 Q86.5 118 79.5 118 H40.5 Q33.5 118 32.5 111 Z"/>'
    + '<rect class="msc-rim" x="18" y="52" width="84" height="17" rx="8.5"/>'
    + '<rect class="msc-shine" x="26" y="55.5" width="22" height="4.2" rx="2.1"/>'
    + '<ellipse class="msc-blush" cx="37.5" cy="95" rx="6.2" ry="3.6"/><ellipse class="msc-blush" cx="82.5" cy="95" rx="6.2" ry="3.6"/>'
    + face
    + '</svg>';
  const attrs = { class: `mascot sz-${size} mood-${mood}`, html: svg };
  if (label) { attrs.role = 'img'; attrs['aria-label'] = label; } else attrs['aria-hidden'] = 'true';
  return h('span', attrs);
}

const CONFETTI_COLORS = ['#ff9eb5', '#ffd35c', '#8edba6', '#9fd3ff', '#c3b1ff', '#ffb48f'];

/** 축하 꽃가루 — 조각 18개가 위에서 떨어진다(움직임 줄이기 설정이면 보이지 않는다) */
export function confetti() {
  const pieces = [];
  for (let i = 0; i < 18; i++) {
    pieces.push(h('i', {
      style: {
        left: `${(i * 53) % 100}%`,
        background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        animationDelay: `${(i % 6) * 0.09}s`,
        animationDuration: `${1.4 + (i % 5) * 0.18}s`,
        borderRadius: i % 3 === 0 ? '50%' : '2px',
      },
    }));
  }
  return h('span', { class: 'confetti', 'aria-hidden': 'true' }, ...pieces);
}
