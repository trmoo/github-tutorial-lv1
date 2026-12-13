/*!
 * 깃허브 첫걸음 Lv.1 — 연습용 Pages 사이트 보기
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 아이디.github.io/저장소/ 주소를 열면, 그 저장소에서 「마지막으로 배포된」 파일로 사이트를 그린다.
 * 학생이 올린 HTML 은 격리된 틀(iframe, sandbox) 안에서만 돈다 — 이 앱과 학생 컴퓨터를 건드리지 못한다.
 * 404 문구는 실제 깃허브 Pages 의 것(2026-12-13 확인)을 그대로 옮겼다.
 */
import { h } from '../lib/ui.js';
import { render as md, firstHeading } from '../lib/md.js';
import { resolveSite, cleanPath } from './world.js';

// 사이트 안의 링크를 누르면 iframe 이 알려 온다 → 연습용 브라우저가 그 주소로 간다
const navHandlers = new Map();
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('message', (e) => {
    const data = e && e.data;
    if (!data || typeof data.ghSimNav !== 'string') return;
    for (const [frame, fn] of navHandlers) {
      if (!frame.isConnected) { navHandlers.delete(frame); continue; }
      if (frame.contentWindow === e.source) fn(data.ghSimNav);
    }
  });
}

const NAV_SCRIPT = `<script>
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) return;
  var href = a.getAttribute('href');
  if (!href || href.charAt(0) === '#') return;
  e.preventDefault();
  parent.postMessage({ ghSimNav: href }, '*');
}, true);
</script>`;

const MIME = { css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', svg: 'image/svg+xml', json: 'application/json', txt: 'text/plain' };

/** 배포된 파일 하나를 data: 주소로 — 격리된 틀 안에서도 읽힌다 */
function asData(file, path) {
  if (!file) return null;
  if (file.kind === 'image' && /^data:/.test(file.content)) return file.content;
  if (file.kind !== 'text') return null;
  const ext = (path.split('.').pop() || '').toLowerCase();
  return `data:${MIME[ext] || 'text/plain'};charset=utf-8,${encodeURIComponent(file.content)}`;
}

/** 쪽 HTML 안의 상대 주소(style.css · script.js · 그림)를 배포된 파일로 바꿔 넣는다 */
export function buildPageHtml(files, pagePath, folder = '') {
  const pre = folder === '/docs' ? 'docs/' : '';
  const dir = pagePath.includes('/') ? pagePath.split('/').slice(0, -1).join('/') + '/' : '';
  let html = String(files[pre + pagePath]?.content ?? '');
  html = html.replace(/(\s(?:src|href)\s*=\s*)(["'])([^"']*)\2/gi, (m, attr, q, url) => {
    if (!url || /^([a-z]+:|\/\/|#)/i.test(url)) return m;
    const clean = url.split(/[?#]/)[0];
    if (/\.html?$/i.test(clean) || clean.endsWith('/')) return m; // 다른 쪽으로 가는 링크는 그대로(누르면 가로챈다)
    let target = clean.startsWith('/') ? null : cleanPath(dir + clean);
    if (target) {
      // ../ 와 ./ 정리
      const out = [];
      for (const seg of target.split('/')) { if (seg === '..') out.pop(); else if (seg !== '.') out.push(seg); }
      target = out.join('/');
    }
    const data = target ? asData(files[pre + target], target) : null;
    return data ? `${attr}${q}${data}${q}` : m; // 못 찾으면 그대로 둔다 → 그림이 깨지거나 꾸밈이 빠진다(진짜와 같다)
  });
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (h0) => h0 + NAV_SCRIPT);
  return NAV_SCRIPT + html;
}

export function renderSite(ctx, route) {
  const w = ctx.w;
  const res = resolveSite(w, route.host, route.path);
  const where = `${route.host}${route.path}`;
  const report = (type) => ctx.emit({ type: 'siteView', url: where, result: type, repo: res.repo ? `${res.repo.owner}/${res.repo.name}` : null, path: res.path || null });

  if (res.type === 'redirect') {
    setTimeout(() => ctx.go(route.host + res.to, { replace: true }), 0);
    return h('div', { class: 'site-blank' });
  }
  if (res.type === '404site') {
    report('404site');
    return page404('There isn’t a GitHub Pages site here.', [
      'If you’re trying to publish one, read the full documentation to learn how to set up GitHub Pages for your repository, organization, or user account.',
    ], ['이 주소에는 사이트가 없어요. 이런 까닭일 수 있어요:', '① Pages 를 아직 안 켰어요  ② 켰지만 아직 배포 중이에요(Actions 🟡)', '③ 아이디나 저장소 이름이 틀렸어요(저장소 이름은 대소문자까지 같아야 해요)', '④ 저장소가 비공개예요  ⑤ 저장소 이름을 바꿔 주소가 달라졌어요']);
  }
  if (res.type === '404file') {
    report('404file');
    return page404('File not found', [
      'The site configured at this address does not contain the requested file.',
      'If this is your site, make sure that the filename case matches the URL as well as any file permissions. For root URLs (like http://example.com/) you must provide an index.html file.',
    ], ['사이트는 있는데 그 파일이 없어요. 이런 까닭일 수 있어요:', '① 맨 위 칸에 index.html 이 없어요(폴더 안에 들어갔거나 이름이 달라요)', '② 파일 이름의 대소문자가 주소와 달라요(Index.html ≠ index.html)']);
  }
  if (res.type === 'readme') {
    report('readme');
    const content = res.file?.content || '';
    return h('div', { class: 'jk' },
      h('div', { class: 'jk-inner' },
        h('div', { class: 'markdown', html: md(content) }),
        h('p', { class: 'jk-note' }, '🧪 연습 화면 설명: index.html 이 없어서 깃허브가 README.md 를 첫 화면으로 보여 주고 있어요.')));
  }
  if (res.type === 'file') {
    report('file');
    const path = res.path;
    const f = res.file;
    if (!/\.html?$/i.test(path)) {
      if (f.kind === 'image' || /\.svg$/i.test(path)) return h('div', { class: 'site-raw' }, h('img', { src: asData(f, path), alt: path }));
      return h('pre', { class: 'site-raw mono' }, f.kind === 'text' ? f.content : '(글자로 볼 수 없는 파일)');
    }
    if (f.dropped) return h('div', { class: 'site-blank' }, h('div', { class: 'site-msg' }, '이 파일은 너무 커서 연습 화면에 내용을 남기지 못했어요. 다시 올려 주세요.'));
    const frame = h('iframe', { class: 'site-frame', sandbox: 'allow-scripts allow-forms allow-modals', title: `${where} 사이트 미리 보기` });
    frame.setAttribute('srcdoc', buildPageHtml(res.repo.pages.live, path, res.repo.pages.liveFolder));
    navHandlers.set(frame, (href) => {
      if (/^https?:/i.test(href)) { ctx.toast('연습 화면 밖의 주소예요: ' + href); return; }
      const baseDir = route.path.endsWith('/') ? route.path : route.path.split('/').slice(0, -1).join('/') + '/';
      const parts = (href.startsWith('/') ? href : baseDir + href).split('/');
      const out = [];
      for (const seg of parts) { if (seg === '..') out.pop(); else if (seg !== '.') out.push(seg); }
      ctx.go(route.host + out.join('/').replace(/^([^/])/, '/$1'));
    });
    return frame;
  }
  return h('div', { class: 'site-blank' });
}

function page404(title, enLines, koLines) {
  return h('div', { class: 'p404' },
    h('div', { class: 'p404-box' },
      h('div', { class: 'p404-num' }, '404'),
      h('p', { class: 'p404-title' }, title),
      ...enLines.map((t) => h('p', { class: 'p404-en' }, t)),
      h('div', { class: 'p404-ko' }, ...koLines.map((t, i) => (i ? h('p', null, t) : h('b', null, t))))));
}

export { firstHeading };
