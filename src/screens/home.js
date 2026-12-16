/*!
 * 깃허브 첫걸음 Lv.1 — 첫 화면 · 선생님 안내
 * © 2026 티쳐무 · 모든 권리 보유.
 */
import { h, rich } from '../lib/ui.js';
import { UNITS } from '../data/units.js';
import { LABELS_CHECKED } from '../data/labels.js';
import { unitStatus } from './unit.js';
import { mascot } from '../lib/mascot.js';

export function renderHome() {
  return h('article', { class: 'home' },
    h('section', { class: 'hero' },
      h('div', { class: 'hero-txt' },
        h('p', { class: 'hero-kicker' }, '설치 없이 · 브라우저만으로'),
        h('h1', null, '🌱 깃허브 첫걸음 ', h('span', { class: 'lv' }, 'Lv.1')),
        h('p', { class: 'hero-sub', html: rich('저장소를 만들고, 웹페이지를 올리고, **내 웹사이트 주소**를 얻기까지.\n먼저 **연습용 깃허브 화면**에서 마음껏 눌러 보고, 그다음 진짜 깃허브에서 해 봐요.') }),
        h('div', { class: 'hero-btns' },
          h('a', { class: 'btn primary big', href: '#u0/concept' }, '0단원부터 시작하기 →'),
          h('a', { class: 'btn big ghost', href: '#u1/practice' }, '🎮 바로 연습 화면으로'))),
      h('div', { class: 'hero-pal' },
        h('p', { class: 'bubble' }, '안녕! 나는 ', h('b', null, '새싹이'), '야.', h('br'), '같이 깃허브 해 보자!'),
        mascot('happy', 'xl', '마스코트 새싹이')),
      h('div', { class: 'hero-flow', 'aria-label': '배우는 흐름' },
        ...[['📦', '저장소'], ['⬆️', 'index.html'], ['🌐', 'Pages'], ['🔗', '내 주소']].map(([i, t], k) => [
          k ? h('span', { class: 'flow-arrow' }, '→') : null, h('div', { class: 'flow-step' }, h('div', { class: 'flow-ico' }, i), h('div', null, t))]))),
    h('section', { class: 'how' },
      h('div', { class: 'how-card tint-1' }, h('div', { class: 'how-ico' }, '🧪'), h('h3', null, '연습 화면'), h('p', null, '진짜 깃허브처럼 생긴 연습장이에요. 무엇을 눌러도 괜찮아요. 미션이 「여기를 누르세요」 하고 반짝여 줘요.')),
      h('div', { class: 'how-card tint-0' }, h('div', { class: 'how-ico' }, '✅'), h('h3', null, '진짜로 해 보기'), h('p', null, '연습한 것을 진짜 github.com 에서 차례대로 따라 해요. 체크리스트로 확인해요.')),
      h('div', { class: 'how-card tint-5' }, h('div', { class: 'how-ico' }, '🛟'), h('h3', null, '실수 · 문제'), h('p', null, '다들 한 번씩 겪는 실수와 고치는 법, 그리고 힌트·해설이 있는 확인 문제.'))),
    h('h2', { class: 'sec-title' }, '단원'),
    h('section', { class: 'ucards' }, ...UNITS.map((u) => {
      const st = unitStatus(u);
      return h('a', { class: `ucard tint-${u.no}` + (st.all ? ' done' : st.sim ? ' half' : ''), href: `#${u.id}/concept` },
        h('div', { class: 'uc-top' }, h('span', { class: 'uc-no' }, `${u.no}`), h('span', { class: 'uc-ico' }, u.icon)),
        h('h3', null, u.title),
        h('p', null, u.sub),
        h('div', { class: 'uc-badges' },
          h('span', { class: st.sim ? 'on' : '' }, st.sim ? '🎮 ✓' : '🎮'),
          h('span', { class: st.checks === st.checksTotal ? 'on' : '' }, `✅ ${st.checks}/${st.checksTotal}`),
          h('span', { class: st.right === st.quizTotal ? 'on' : '' }, `📝 ${st.right}/${st.quizTotal}`)));
    })),
    h('section', { class: 'note' },
      h('p', { html: rich(`🔒 **개인정보를 받지 않아요.** 이름·학번 칸이 없고, 진도와 연습 화면은 **이 브라우저에만** 남아요. 공용 컴퓨터라면 다 쓴 뒤 위쪽 [[🧹 내 기록 지우기]] 를 눌러 주세요.`) }),
      h('p', { html: rich(`🧪 연습 화면은 진짜 깃허브가 아니에요. 단추 이름은 **${LABELS_CHECKED}** 기준으로 맞춰 두었고, 배치와 색은 단순하게 다시 그렸어요.`) }),
      h('p', null, h('a', { href: '#teacher' }, '📘 선생님 안내 보기'))));
}

export function renderTeacher() {
  const rows = [
    ['1차시', '0 시작하기 · 1 저장소 만들기 · 2 이름·공개 범위', '깃과 깃허브 구분, 계정 준비(13세 이상·아이디·이메일 비공개·2FA), 연습 화면에서 저장소 만들기'],
    ['2차시', '3 코드 올리기 · 4 README', 'index.html 은 맨 위 칸, 커밋 메시지, 지워도 기록에 남는다, 마크다운 연습장'],
    ['3차시', '5 Pages · 6 Actions', '내 웹사이트 주소 얻기, 404 병원, Actions 로그 읽기, 일부러 고장 내고 고치기'],
    ['4차시', '7 포크·PR · 8 종합 미션', '방명록에 PR 보내기(한 사람 = 파일 하나), PR 받기, 혼자 모드로 처음부터 끝까지 + 진짜 깃허브에서'],
  ];
  return h('article', { class: 'teacher' },
    h('h1', null, '📘 선생님 안내'),
    h('div', { class: 'cblock' }, h('h2', null, '이 앱은'),
      h('p', { html: rich('깃허브를 처음 쓰는 **비전공자·고등학생**이 웹 브라우저만으로 저장소를 만들고 웹페이지를 올려 **GitHub Pages 주소**를 얻기까지를 익히는 앱입니다. 단원마다 **연습용 깃허브 화면**(시뮬레이터)에서 먼저 해 보고, 같은 차례를 **진짜 깃허브**에서 체크리스트로 따라 하게 했습니다.') })),
    h('div', { class: 'cblock' }, h('h2', null, '차시 구성 예시 (50분 × 4)'),
      h('div', { class: 'tablewrap' }, h('table', { class: 'ctable' },
        h('thead', null, h('tr', null, h('th', null, '차시'), h('th', null, '단원'), h('th', null, '핵심'))),
        h('tbody', null, ...rows.map((r) => h('tr', null, ...r.map((c) => h('td', null, c)))))))),
    h('div', { class: 'cblock warn' }, h('div', { class: 'cico' }, '⚠️'), h('div', null,
      h('h2', null, '수업 전에 확인할 것'),
      h('ul', null,
        h('li', { html: rich('깃허브는 **만 13세 이상**만 가입할 수 있어요(이용 약관).') }),
        h('li', { html: rich('가입할 때 **메일 인증**과, 나중에 **2단계 인증**이 필요해요. 학생이 휴대폰·메일에 접근할 수 있는지 미리 확인하세요.') }),
        h('li', { html: rich('한 교실에서 여럿이 한꺼번에 가입하면 깃허브가 사람인지 확인하는 퍼즐을 더 자주 띄울 수 있어요. 계정은 **수업 전 과제**로 만들어 오게 하면 편해요.') }),
        h('li', { html: rich('학교망에서 `github.io` 가 막혀 있지 않은지 미리 열어 보세요. 막혔다면 학생 휴대폰 데이터로 확인하게 해요.') }),
        h('li', { html: rich('아이디·README·커밋에 **실명·학번을 쓰지 않도록** 첫 시간에 강조해 주세요. 공개 저장소의 기록은 지워도 남습니다.') })))),
    h('div', { class: 'cblock' }, h('h2', null, '연습 화면과 진짜의 다른 점'),
      h('ul', null,
        h('li', { html: rich('**⏩ 1분 지나가게** 단추로 시간을 앞당길 수 있어요(Pages 배포·선생님 답장 기다리기). 진짜에는 없어요.') }),
        h('li', { html: rich('단추 이름은 **' + LABELS_CHECKED + '** 에 깃허브 문서와 실제 공개 화면으로 확인했어요. 배치·색은 단순하게 다시 그렸고 깃허브 로고·디자인은 쓰지 않았어요.') }),
        h('li', { html: rich('브랜치는 main 하나만, 충돌 풀기·명령어·GitHub Desktop·워크플로 작성은 다루지 않아요(Lv.2).') }),
        h('li', { html: rich('Actions 로그는 진짜 로그를 **간추린** 것이고, 화면에도 그렇게 밝혀 두었어요.') }),
        h('li', { html: rich('「practice-teacher」·「classmate-a~e」 는 **가상 인물**이에요. 선생님의 진짜 깃허브와는 아무 관계가 없어요.') }),
        h('li', { html: rich('학생이 연습 화면에 올린 HTML 은 격리된 틀(sandbox) 안에서만 돌아요. 이 앱 밖으로 아무것도 보내지 않아요.') }))),
    h('div', { class: 'cblock' }, h('h2', null, '진짜 깃허브로 방명록 활동을 하려면'),
      h('ol', null,
        h('li', { html: rich('선생님 계정에 공개 저장소(예: `class-guestbook`)를 만들고 README 에 규칙(「`students/아이디.md` 파일 하나만」)을 적어요.') }),
        h('li', { html: rich('`students/` 폴더에 선생님 소개 파일을 하나 넣어 두면 학생이 따라 하기 쉬워요.') }),
        h('li', { html: rich('학생은 Fork → 내 파일 만들기 → PR. 선생님은 **Files changed** 를 보고 Merge 해요.') }),
        h('li', { html: rich('같은 파일(README 등)을 여럿이 고치면 충돌이 나요. 충돌 난 PR 은 학생에게 「내 파일만 남기고 되돌려 달라」 고 댓글을 달아요.') }))),
    h('div', { class: 'cblock' }, h('h2', null, '이 앱이 남기는 것'),
      h('p', { html: rich('진도·체크 표시·확인 문제 답·마크다운 연습장 글·연습 화면 상태를 **이 브라우저(localStorage)에만** 남깁니다. 서버가 없고, 이름·학번을 받지 않습니다. 인터넷에 요청을 보내는 곳은 학생이 직접 누르는 **🔍 Pages 점검기** 하나뿐이며, 학생이 적은 `아이디.github.io` 주소 하나만 엽니다.') })),
    h('p', { class: 'muted small' }, '© 2026 티쳐무 · 모든 권리 보유 — 학교 수업 목적으로만 이용해 주세요. GitHub 는 GitHub, Inc. 의 상표이며, 이 앱은 GitHub 와 관계없는 교육용 연습 자료입니다.'));
}
