/*!
 * 깃허브 첫걸음 Lv.1 — 작은 마크다운 변환기
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 깃허브가 README 를 그리는 방식(GFM)의 자주 쓰는 부분만 흉내 낸다.
 *   제목(#) · 굵게 · 기울임 · 취소선 · 인라인 코드 · 코드 블록 · 인용 · 알림 상자([!NOTE] 등)
 *   글머리표 · 번호 목록 · 할 일 목록 · 표 · 가로줄 · 링크 · 그림 · 이모지(:smile: 일부) · 주소 자동 링크
 * ⚠ 학생이 쓴 글을 그대로 화면에 넣으므로 HTML 은 모두 글자로 바꾼다(태그를 실행하지 않는다).
 *   진짜 깃허브는 안전한 HTML 일부를 허락하지만, 여기서는 마크다운만 다룬다.
 * ⚠ 깃허브 README 에서 「한 번 줄바꿈」은 띄어쓰기 한 칸이 된다(문단이 이어진다).
 *   줄을 바꾸려면 빈 줄을 두거나 줄 끝에 공백 두 칸 · 역슬래시를 둔다. 그대로 흉내 낸다.
 */

const EMOJI = {
  smile: '😄', grin: '😁', laughing: '😆', joy: '😂', wink: '😉', heart: '❤️', '+1': '👍', thumbsup: '👍',
  '-1': '👎', tada: '🎉', rocket: '🚀', star: '⭐', sparkles: '✨', fire: '🔥', wave: '👋', eyes: '👀',
  books: '📚', book: '📖', memo: '📝', bulb: '💡', warning: '⚠️', white_check_mark: '✅', x: '❌',
  computer: '💻', school: '🏫', seedling: '🌱', cat: '🐱', dog: '🐶', sunny: '☀️', snowman: '⛄',
  pencil2: '✏️', link: '🔗', camera: '📷', art: '🎨', musical_note: '🎵', video_game: '🎮', trophy: '🏆',
  question: '❓', exclamation: '❗', 100: '💯', clap: '👏', pray: '🙏', muscle: '💪', smiley: '😃',
};

const ALERTS = {
  NOTE: { cls: 'note', icon: 'ⓘ', label: 'Note' },
  TIP: { cls: 'tip', icon: '💡', label: 'Tip' },
  IMPORTANT: { cls: 'important', icon: '❗', label: 'Important' },
  WARNING: { cls: 'warning', icon: '⚠', label: 'Warning' },
  CAUTION: { cls: 'caution', icon: '⛔', label: 'Caution' },
};

export function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 링크 주소가 안전한가 — javascript: 같은 것은 막는다 */
function safeUrl(url) {
  const u = String(url).trim();
  if (/^(https?:|mailto:|#|\.{0,2}\/|[\w가-힣.%-]+(\/|\.|$))/i.test(u) && !/^(javascript|data|vbscript):/i.test(u)) return u;
  return '#';
}

/**
 * 한 줄 안의 꾸밈을 바꾼다.
 * opts.image(src) — 그림 주소를 바꿔 주는 함수(연습 저장소 안의 그림을 보여 줄 때)
 */
export function inline(text, opts = {}) {
  // 1) 인라인 코드는 먼저 떼어 둔다(안의 * 나 _ 를 꾸밈으로 보지 않게)
  const codes = [];
  let s = String(text).replace(/`([^`]+)`/g, (m, c) => {
    codes.push(c);
    return `\u0001${codes.length - 1}\u0001`;
  });
  // 2) 역슬래시로 막은 글자
  const escs = [];
  s = s.replace(/\\([\\`*_{}[\]()#+\-.!~|>])/g, (m, c) => {
    escs.push(c);
    return `\u0002${escs.length - 1}\u0002`;
  });
  s = escHtml(s);
  // 3) 그림 → 링크 → 자동 링크
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (m, alt, src, title) => {
    const raw = src.replace(/&amp;/g, '&');
    const real = opts.image ? opts.image(raw) : raw;
    if (!real) return `<span class="md-imgbroken" title="그림을 찾지 못했습니다">🖼 ${alt || '그림'} <small>(${src})</small></span>`;
    return `<img src="${escHtml(safeUrl(real) === '#' && !/^(blob:|data:image\/)/.test(real) ? '#' : real)}" alt="${alt}"${title ? ` title="${title}"` : ''}>`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => {
    const raw = href.replace(/&amp;/g, '&');
    return `<a href="${escHtml(safeUrl(raw))}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, pre, url) => `${pre}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  // 4) 굵게·기울임·취소선
  s = s.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/__(?=\S)([\s\S]*?\S)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?=\S)([^*]*?\S)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_(?=\S)([^_]*?\S)_(?![_\w])/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>');
  // 5) 이모지
  s = s.replace(/:([a-z0-9_+-]+):/g, (m, name) => EMOJI[name] || m);
  // 6) 떼어 둔 것 되돌리기
  s = s.replace(/\u0002(\d+)\u0002/g, (m, i) => escHtml(escs[+i]));
  s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => `<code>${escHtml(codes[+i])}</code>`);
  return s;
}

/** 표의 한 줄을 칸으로 나눈다 */
function splitRow(line) {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|') && !t.endsWith('\\|')) t = t.slice(0, -1);
  return t.split(/(?<!\\)\|/).map((c) => c.trim());
}

const isTableSep = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line) && line.includes('-');

/**
 * 마크다운 → HTML
 * 돌려주는 값은 안전하게 바꾼 HTML 글자다.
 */
export function render(md, opts = {}) {
  const lines = String(md ?? '').replace(/\r\n?/g, '\n').split('\n');
  return blocks(lines, opts);
}

function blocks(lines, opts) {
  const out = [];
  let i = 0;
  let para = [];
  const flush = () => {
    if (!para.length) return;
    // 줄 끝 공백 두 칸 · 역슬래시는 줄바꿈, 그 밖의 한 번 줄바꿈은 띄어쓰기
    const parts = para.map((l, k) => {
      const last = k === para.length - 1;
      if (!last && /( {2,}|\\)$/.test(l)) return inline(l.replace(/( {2,}|\\)$/, ''), opts) + '<br>';
      return inline(l.trim(), opts) + (last ? '' : ' ');
    });
    out.push(`<p>${parts.join('')}</p>`);
    para = [];
  };

  while (i < lines.length) {
    const line = lines[i];

    // 코드 블록 ```
    const fence = line.match(/^\s*(```+|~~~+)\s*([\w+-]*)\s*$/);
    if (fence) {
      flush();
      const lang = fence[2];
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) body.push(lines[i++]);
      i++; // 닫는 줄
      out.push(`<pre class="md-code"${lang ? ` data-lang="${escHtml(lang)}"` : ''}><code>${escHtml(body.join('\n'))}</code></pre>`);
      continue;
    }

    // 빈 줄
    if (!line.trim()) { flush(); i++; continue; }

    // 제목
    const hd = line.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (hd) {
      flush();
      const n = hd[1].length;
      out.push(`<h${n}>${inline(hd[2], opts)}</h${n}>`);
      i++;
      continue;
    }
    // # 뒤에 띄어쓰기를 안 한 경우 — 깃허브는 제목으로 보지 않는다(그냥 글자)

    // 가로줄
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); out.push('<hr>'); i++; continue; }

    // 표
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flush();
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''));
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(splitRow(lines[i++]));
      const al = (k) => (aligns[k] ? ` style="text-align:${aligns[k]}"` : '');
      out.push('<table><thead><tr>' + head.map((c, k) => `<th${al(k)}>${inline(c, opts)}</th>`).join('') + '</tr></thead><tbody>'
        + rows.map((r) => '<tr>' + head.map((_, k) => `<td${al(k)}>${inline(r[k] ?? '', opts)}</td>`).join('') + '</tr>').join('')
        + '</tbody></table>');
      continue;
    }

    // 인용 · 알림 상자
    if (/^\s{0,3}>/.test(line)) {
      flush();
      const body = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) body.push(lines[i++].replace(/^\s{0,3}>\s?/, ''));
      const alert = body[0] && body[0].trim().match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);
      if (alert) {
        const a = ALERTS[alert[1].toUpperCase()];
        out.push(`<div class="md-alert ${a.cls}"><p class="md-alert-title">${a.icon} ${a.label}</p>${blocks(body.slice(1), opts)}</div>`);
      } else {
        out.push(`<blockquote>${blocks(body, opts)}</blockquote>`);
      }
      continue;
    }

    // 목록
    const li = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (li) {
      flush();
      const res = list(lines, i, opts);
      out.push(res.html);
      i = res.next;
      continue;
    }

    para.push(line);
    i++;
  }
  flush();
  return out.join('\n');
}

/** 목록(들여쓰기로 한 단계 아래 목록까지) */
function list(lines, start, opts) {
  const first = lines[start].match(/^(\s*)([-*+]|\d+[.)])\s+/);
  const indent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const items = [];
  let i = start;
  while (i < lines.length) {
    const m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (!m) {
      // 목록 항목 다음의 들여쓴 이어지는 줄
      if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) { items[items.length - 1].text += ' ' + lines[i].trim(); i++; continue; }
      break;
    }
    const ind = m[1].length;
    if (ind < indent) break;
    if (ind > indent) {
      const sub = list(lines, i, opts);
      if (items.length) items[items.length - 1].sub += sub.html;
      i = sub.next;
      continue;
    }
    if (/\d/.test(m[2]) !== ordered) break;
    items.push({ text: m[3], sub: '' });
    i++;
  }
  const tag = ordered ? 'ol' : 'ul';
  const body = items.map((it) => {
    const task = it.text.match(/^\[([ xX])\]\s+(.*)$/);
    if (task) {
      const on = task[1].toLowerCase() === 'x';
      return `<li class="task"><input type="checkbox" disabled${on ? ' checked' : ''}> ${inline(task[2], opts)}${it.sub}</li>`;
    }
    return `<li>${inline(it.text, opts)}${it.sub}</li>`;
  }).join('');
  const hasTask = items.some((it) => /^\[([ xX])\]\s+/.test(it.text));
  return { html: `<${tag}${hasTask ? ' class="tasks"' : ''}>${body}</${tag}>`, next: i };
}

/** README 첫 제목 — 깃허브 Pages 가 README 를 첫 화면으로 쓸 때 쪽 제목이 된다 */
export function firstHeading(md) {
  const m = String(md || '').match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/m);
  return m ? m[1] : '';
}
