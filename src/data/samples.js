/*!
 * 깃허브 첫걸음 Lv.1 — 「연습용 파일 꾸러미」
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 파일이 없는 학생도 연습할 수 있게, 끌어다 놓을 수 있는 연습 파일을 준비해 둔다.
 * 일부러 넣은 함정 — 📁 my-web 폴더째 올리면 index.html 이 한 층 아래로 들어가고,
 * 「내 웹앱.html」 은 이름이 index.html 이 아니라 Pages 첫 화면이 되지 못한다.
 */
import { SAMPLE_INDEX, SAMPLE_CSS, SAMPLE_JS } from '../sim/world.js';

export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#2f6f4f"/><text x="32" y="42" font-size="30" text-anchor="middle" fill="#fff">🌱</text></svg>
`;

const AI_APP = SAMPLE_INDEX.replace('나의 첫 웹페이지</title>', '내 웹앱</title>').replace('🌱 나의 첫 웹페이지', '🤖 AI 와 만든 내 웹앱');

export const SAMPLES = [
  { id: 'index', icon: '📄', name: 'index.html', note: '웹페이지의 첫 화면', files: [{ path: 'index.html', content: SAMPLE_INDEX }] },
  { id: 'css', icon: '🎨', name: 'style.css', note: '꾸미기', files: [{ path: 'style.css', content: SAMPLE_CSS }] },
  { id: 'js', icon: '⚙️', name: 'script.js', note: '단추가 움직이게', files: [{ path: 'script.js', content: SAMPLE_JS }] },
  { id: 'logo', icon: '🖼', name: 'logo.svg', note: '그림 파일', files: [{ path: 'logo.svg', content: LOGO_SVG }] },
  {
    id: 'folder', icon: '📁', name: 'my-web', note: '폴더째 (함정!)', folder: true,
    files: [{ path: 'my-web/index.html', content: SAMPLE_INDEX }, { path: 'my-web/style.css', content: SAMPLE_CSS }, { path: 'my-web/script.js', content: SAMPLE_JS }],
  },
  { id: 'aiapp', icon: '🤖', name: '내 웹앱.html', note: '이름이 다름 (함정!)', files: [{ path: '내 웹앱.html', content: AI_APP }] },
];

export function sampleFiles(id) {
  const s = SAMPLES.find((x) => x.id === id);
  return s ? s.files.map((f) => ({ ...f, kind: 'text', size: new TextEncoder().encode(f.content).length })) : [];
}
