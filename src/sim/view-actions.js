/*!
 * 깃허브 첫걸음 Lv.1 — Actions 쪽: 실행 목록 · 실행 자세히 · 로그
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 실제 화면에서 확인한 모양(2026-12-13): 실행 이름 「pages build and deployment」,
 * 작업 build → report-build-status → deploy, 보통 40초 안팎.
 * ⚠ 로그는 진짜 로그를 간추린 것이다(화면에 밝힌다).
 */
import { h } from '../lib/ui.js';
import { L } from '../data/labels.js';
import { btn, label, ago, dur, statusIcon } from './kit.js';
import { rerun, pagesUrl, shortId } from './world.js';

const base = (repo) => `github.com/${repo.owner}/${repo.name}`;

function stateText(run) {
  if (run.status === 'queued') return 'Queued';
  if (run.status === 'in_progress') return 'In progress';
  return run.conclusion === 'success' ? 'Success' : run.conclusion === 'failure' ? 'Failure' : 'Completed';
}

const KO_STATE = { Queued: '차례를 기다리는 중', 'In progress': '진행 중', Success: '성공', Failure: '실패' };

function runDuration(w, run) {
  const end = run.status === 'completed' ? run.finished : w.t;
  return dur(end - run.created);
}

export function renderActions(ctx, repo) {
  const w = ctx.w;
  const runs = repo.runs;
  return h('div', { class: 'actions' },
    h('aside', { class: 'act-side' },
      h('button', { type: 'button', class: 'snav on' }, L.allWorkflows),
      h('div', { class: 'snav-group' }, 'Workflows'),
      runs.length ? h('button', { type: 'button', class: 'snav' }, L.pagesWorkflow) : h('p', { class: 'muted small' }, '—')),
    h('main', { class: 'act-main' },
      h('h2', null, L.allWorkflows),
      h('p', { class: 'muted small' }, 'Showing runs from all workflows', h('small', { class: 'ko-cap block' }, '깃허브가 대신 해 주는 자동 작업의 실행 기록이에요. 맨 위가 가장 최근.')),
      runs.length
        ? h('div', { class: 'runs' },
          h('div', { class: 'runs-head' }, `${runs.length} workflow run${runs.length > 1 ? 's' : ''}`),
          ...runs.map((run, i) => h('button', {
            type: 'button', class: 'run-row', 'data-sim': i === 0 ? 'run-latest' : `run-${run.num}`,
            onclick: () => ctx.go(`${base(repo)}/actions/runs/${run.id}`),
          },
          statusIcon(run.status, run.conclusion),
          h('div', { class: 'run-txt' },
            h('b', null, run.title),
            h('div', { class: 'muted small' }, `${L.pagesWorkflow} #${run.num}: `, run.rerunOf ? `Re-run of #${run.rerunOf} · ` : '', `by ${run.by}`, h('span', { class: 'commit-chip' }, run.commit.msg))),
          h('span', { class: 'gbadge branch' }, 'main'),
          h('div', { class: 'run-time muted small' }, h('div', null, '📅 ' + ago(w.t, run.created)), h('div', null, '⏱ ' + runDuration(w, run))))))
        : h('div', { class: 'gcard muted-card' },
          h('h3', null, 'There are no workflow runs yet.'),
          h('p', null, '아직 실행이 없어요. Settings → Pages 에서 Pages 를 켜면 「pages build and deployment」 가 저절로 생겨요.'),
          h('p', { class: 'muted small' }, '워크플로를 직접 만드는 법은 Lv.2 에서 배워요.'))));
}

/** 실행 하나 자세히 — Summary 와 작업(job) 셋, 작업을 누르면 로그 */
export function renderRun(ctx, repo, route) {
  const w = ctx.w;
  const run = repo.runs.find((r) => r.id === route.run);
  if (!run) return h('div', { class: 'gpad' }, '그 실행을 찾지 못했어요.');
  const job = route.job ? run.jobs.find((j) => j.name === route.job) : null;
  const menu = ctx.sim.ui.menu;
  const failed = run.status === 'completed' && run.conclusion === 'failure';
  const runUrl = `${base(repo)}/actions/runs/${run.id}`;
  const st = stateText(run);

  const rerunMenu = run.status === 'completed' && repo.owner === w.me ? h('div', { class: 'gmenu-wrap' },
    btn(L.rerunJobs + ' ▾', { key: 'rerun-btn', ko: '다시 돌리기', onclick: () => ctx.toggleMenu('rerun') }),
    menu === 'rerun' ? h('div', { class: 'gmenu right' },
      failed ? h('button', { type: 'button', class: 'gmenu-item', 'data-sim': 'rerun-failed', onclick: () => doRerun(ctx, repo, run) }, label(L.rerunFailed, '실패한 작업만 다시')) : null,
      h('button', { type: 'button', class: 'gmenu-item', 'data-sim': 'rerun-all', onclick: () => doRerun(ctx, repo, run) }, label(L.rerunAll, '전부 다시'))) : null) : null;

  const jobBtn = (j) => h('button', {
    type: 'button', class: 'snav jobnav' + (job === j ? ' on' : ''), 'data-sim': `job-${j.name}`, onclick: () => ctx.go(`${runUrl}/job/${j.name}`),
  }, statusIcon(j.status, j.conclusion), ' ', j.name);

  return h('div', { class: 'actions' },
    h('aside', { class: 'act-side' },
      h('button', { type: 'button', class: 'snav' + (job ? '' : ' on'), 'data-sim': 'run-summary', onclick: () => ctx.go(runUrl) }, '🏠 ', L.summary),
      h('div', { class: 'snav-group' }, 'All jobs'),
      ...run.jobs.map(jobBtn)),
    h('main', { class: 'act-main' },
      h('div', { class: 'run-title' },
        h('button', { type: 'button', class: 'linkish small', onclick: () => ctx.go(`${base(repo)}/actions`) }, '← All workflows'),
        h('h2', null, statusIcon(run.status, run.conclusion, true), ' ', `${run.title} `, h('span', { class: 'muted' }, `#${run.num}`)),
        h('span', { class: 'grow' }), rerunMenu),
      job ? jobLog(ctx, repo, run, job) : h('div', null,
        h('div', { class: 'run-facts' },
          h('div', null, h('small', { class: 'muted' }, 'Triggered via dynamic'), h('div', null, `${run.by} · `, h('code', null, shortId(run.commit.id)), ' main')),
          h('div', null, h('small', { class: 'muted' }, 'Status'), h('div', { 'data-sim': 'run-status' }, h('b', null, st), settingsKo(st))),
          h('div', null, h('small', { class: 'muted' }, 'Total duration'), h('div', null, runDuration(w, run))),
          h('div', null, h('small', { class: 'muted' }, 'Commit'), h('div', null, run.commit.msg))),
        h('div', { class: 'job-graph' },
          h('p', { class: 'muted small' }, `${L.pagesWorkflow} · on: dynamic`),
          h('div', { class: 'job-boxes' }, ...run.jobs.map((j, i) => [
            i ? h('span', { class: 'job-arrow' }, '→') : null,
            h('button', { type: 'button', class: 'job-box', onclick: () => ctx.go(`${runUrl}/job/${j.name}`) },
              statusIcon(j.status, j.conclusion), ' ', j.name,
              h('small', { class: 'muted' }, j.status === 'completed' ? ` ${dur(j.dur)}` : j.status === 'in_progress' ? ' …' : ''),
              j.name === 'deploy' && j.conclusion === 'success' ? h('div', { class: 'small' }, h('span', { class: 'linkish', onclick: (e) => { e.stopPropagation(); ctx.go(pagesUrl(repo), { newTab: true }); } }, pagesUrl(repo))) : null)]))),
        failed && run.error ? h('div', { class: 'annot fail', 'data-sim': 'annotation' },
          h('b', null, 'Annotations '), h('span', { class: 'muted small' }, '1 error'),
          h('p', null, '✕ build'),
          h('code', { class: 'block' }, `Liquid syntax error (line ${run.error.line}): Unknown tag '${run.error.tag}'`),
          h('p', { class: 'ko-cap block' }, '빨간 ✕ 작업(build)을 눌러 로그를 보세요. 어느 파일 몇째 줄이 문제인지 적혀 있어요.')) : null,
        run.status !== 'completed' ? h('p', { class: 'hintbox small' }, '🟡 진행 중이에요. 기다리면 저절로 바뀌어요. (위 ⏩ 단추로 시간을 앞당길 수 있어요)') : null)));
}

function settingsKo(st) { return KO_STATE[st] ? h('small', { class: 'ko-cap block' }, KO_STATE[st]) : null; }

function doRerun(ctx, repo, run) {
  ctx.act(() => rerun(ctx.w, repo, run), { type: 'rerun' });
  ctx.toast('같은 커밋으로 다시 돌려요. 원인을 고치지 않았다면 또 실패할 거예요.');
  ctx.go(`${base(repo)}/actions/runs/${repo.runs[0].id}`);
}

/** 작업 로그 — 진짜 로그를 간추린 것 */
function jobLog(ctx, repo, run, job) {
  const steps = logSteps(repo, run, job);
  return h('div', { class: 'joblog' },
    h('div', { class: 'joblog-head' }, statusIcon(job.status, job.conclusion), ' ', h('b', null, job.name),
      h('span', { class: 'muted small' }, job.status === 'completed' ? ` · ${job.conclusion} · ${dur(job.dur)}` : job.status === 'skipped' ? ' · skipped' : ' · …')),
    h('p', { class: 'ko-cap block' }, '로그는 실제 로그를 줄여서 보여 줘요. 영어가 많아도 괜찮아요 — 빨간 줄과 파일 이름만 찾으면 돼요.'),
    job.status === 'skipped' ? h('p', { class: 'muted' }, 'This job was skipped — 앞 작업(build)이 실패해서 건너뛰었어요.') : null,
    ...steps.map((s) => h('details', { class: 'logstep' + (s.fail ? ' fail' : ''), open: s.fail || undefined },
      h('summary', null, s.fail ? '✕ ' : s.done ? '✓ ' : '• ', s.name),
      h('pre', { class: 'log' }, ...s.lines.map((l) => h('span', { class: l.startsWith('!') ? 'logerr' : '' }, (l.startsWith('!') ? l.slice(1) : l) + '\n'))))));
}

function logSteps(repo, run, job) {
  const done = job.status === 'completed';
  if (job.status === 'queued') return [{ name: 'Waiting for a runner to pick up this job...', lines: ['차례를 기다리는 중'] }];
  if (job.name === 'build') {
    const err = run.error;
    const steps = [
      { name: 'Set up job', done: true, lines: ['Current runner version: …', 'Operating System: Ubuntu', 'Prepare workflow directory'] },
      { name: 'Checkout', done: true, lines: [`Syncing repository: ${repo.owner}/${repo.name}`, `Checking out the ref`, `HEAD is now at ${shortId(run.commit.id)} ${run.commit.msg}`] },
    ];
    if (err) {
      steps.push({
        name: 'Build with Jekyll', fail: true,
        lines: ['Configuration file: none', '      Generating...',
          `!  Liquid Exception: Liquid syntax error (line ${err.line}): Unknown tag '${err.tag}' in /github/workspace/./${err.path}`,
          `!github-pages 232 | Error:  Liquid syntax error (line ${err.line}): Unknown tag '${err.tag}'`,
          '!Error: Process completed with exit code 1.'],
      });
    } else {
      steps.push({ name: 'Build with Jekyll', done, lines: ['Configuration file: none', '            Source: /github/workspace/.', '       Destination: /github/workspace/./_site', '      Generating...', done ? '                    done in 0.4 seconds.' : '…'] });
      if (done) steps.push({ name: 'Upload artifact', done: true, lines: ['Uploading artifact for GitHub Pages', 'Artifact github-pages uploaded'] });
    }
    if (done) steps.push({ name: 'Complete job', done: true, lines: ['Cleaning up orphan processes'] });
    return steps;
  }
  if (job.name === 'report-build-status') return [{ name: 'Report build status', done, lines: [done ? 'Build status reported: built' : '…'] }];
  if (job.name === 'deploy') {
    if (job.status === 'skipped') return [];
    return [{ name: 'Deploy to GitHub Pages', done, lines: done ? ['Fetching artifact metadata', 'Creating Pages deployment', 'Reported success!', pagesUrl(repo)] : ['Creating Pages deployment', '…'] }];
  }
  return [];
}
