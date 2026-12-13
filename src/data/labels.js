/*!
 * 깃허브 첫걸음 Lv.1 — 깃허브 화면의 단추 이름 한곳 모음
 * © 2026 티쳐무 · 모든 권리 보유.
 *
 * 깃허브 화면은 자주 바뀐다. 단추·메뉴 이름은 연습 화면과 「진짜로 해 보기」가 모두
 * 여기서 가져다 쓴다. 깃허브가 이름을 바꾸면 이 파일만 고치고 기준일을 새로 적는다.
 *
 * 확인한 곳 (2026-12-13)
 *  - docs.github.com 의 저장소 만들기·이름 바꾸기·공개 범위·파일 올리기·포크·PR·Pages 문서
 *  - 공개 저장소의 실제 화면(저장소 첫 화면·Actions 실행 목록·실행 상세)
 *  - 실제 Pages 주소의 404 화면 두 가지
 * 문서에 정확히 적혀 있지 않은 이름(✱ 표시)은 그동안 쓰던 화면을 따랐다. 화면이 다르면 고칠 것.
 */
export const LABELS_CHECKED = '2026-12-13';

export const L = {
  // 저장소 만들기
  plus: '+',
  newRepoMenu: 'New repository',
  newBtn: 'New',
  createRepoTitle: 'Create a new repository',
  owner: 'Owner',
  repoName: 'Repository name',
  description: 'Description',
  visibility: 'Choose visibility', // ✱
  public: 'Public',
  private: 'Private',
  addReadme: 'Add README',
  addGitignore: 'Add .gitignore',
  addLicense: 'Add license',
  createRepo: 'Create repository',

  // 저장소 화면
  code: 'Code',
  issues: 'Issues',
  pulls: 'Pull requests',
  actions: 'Actions',
  settings: 'Settings',
  fork: 'Fork',
  star: 'Star',
  addFile: 'Add file',
  createNewFile: 'Create new file',
  uploadFiles: 'Upload files',
  history: 'History', // ✱
  commits: 'Commits',
  about: 'About',
  goToFile: 'Go to file',

  // 파일 올리기 · 고치기
  dragHere: 'Drag files here to add them to your repository', // ✱
  chooseFiles: 'choose your files',
  commitChanges: 'Commit changes',
  commitChangesDots: 'Commit changes...',
  commitMessage: 'Commit message',
  uploadDefaultMsg: 'Add files via upload', // ✱
  commitDirect: 'Commit directly to the main branch.', // ✱
  commitNewBranch: 'Create a new branch for this commit and start a pull request.', // ✱
  editFile: 'Edit file',
  deleteFile: 'Delete file',
  deleteDirectory: 'Delete directory',
  cancelChanges: 'Cancel changes',
  preview: 'Preview',
  edit: 'Edit',
  nameYourFile: 'Name your file...',

  // 설정
  general: 'General',
  rename: 'Rename',
  dangerZone: 'Danger Zone',
  changeVisibilityTitle: 'Change repository visibility',
  changeVisibility: 'Change visibility',
  understandEffects: 'I have read and understand these effects',
  makePrivate: 'Make this repository private',
  makePublic: 'Make this repository public',
  pages: 'Pages',
  buildAndDeployment: 'Build and deployment',
  source: 'Source',
  deployFromBranch: 'Deploy from a branch',
  ghActions: 'GitHub Actions',
  branch: 'Branch',
  none: 'None',
  root: '/ (root)',
  docs: '/docs',
  save: 'Save',
  visitSite: 'Visit site',
  siteLive: 'Your site is live at', // ✱
  pagesPrivateFree: 'Upgrade or make this repository public to enable Pages', // ✱
  useWebsite: 'Use your GitHub Pages website', // ✱
  website: 'Website',
  saveChanges: 'Save changes',

  // Actions
  allWorkflows: 'All workflows',
  pagesWorkflow: 'pages-build-deployment',
  pagesRunTitle: 'pages build and deployment',
  summary: 'Summary',
  rerunJobs: 'Re-run jobs',
  rerunAll: 'Re-run all jobs',
  rerunFailed: 'Re-run failed jobs',

  // 포크 · PR
  createForkTitle: 'Create a new fork',
  copyMainOnly: 'Copy the main branch only', // ✱ 문서에는 「Copy the DEFAULT branch only」 — 화면에는 브랜치 이름이 들어간다
  createFork: 'Create fork',
  contribute: 'Contribute', // ✱
  openPR: 'Open pull request', // ✱
  syncFork: 'Sync fork',
  updateBranch: 'Update branch',
  comparePR: 'Compare & pull request',
  createPR: 'Create pull request',
  allowEdits: 'Allow edits from maintainers',
  mergePR: 'Merge pull request',
  confirmMerge: 'Confirm merge',
  conversation: 'Conversation',
  filesChanged: 'Files changed',
  ableToMerge: 'Able to merge.',
};

/** 버튼 이름 옆에 붙이는 한글 뜻(연습 화면의 「한글 도움말」) */
export const KO = {
  New: '새로 만들기',
  'New repository': '새 저장소',
  'Create repository': '저장소 만들기',
  'Add README': 'README 넣기',
  'Add file': '파일 더하기',
  'Upload files': '파일 올리기',
  'Create new file': '새 파일 만들기',
  'Commit changes': '바뀐 것 저장하기',
  'Commit changes...': '바뀐 것 저장하기…',
  Settings: '설정',
  Code: '코드',
  Actions: '자동 작업',
  'Pull requests': '끌어가 달라는 요청',
  Fork: '내 계정으로 복사',
  Star: '별(즐겨찾기)',
  Rename: '이름 바꾸기',
  'Change visibility': '공개 범위 바꾸기',
  Save: '저장',
  'Visit site': '사이트 열기',
  'Create fork': '포크 만들기',
  Contribute: '기여하기',
  'Open pull request': 'PR 열기',
  'Create pull request': 'PR 만들기',
  'Merge pull request': 'PR 받아들이기',
  'Confirm merge': '받아들이기 확인',
  'Sync fork': '포크 최신으로',
  'Update branch': '브랜치 새로 받기',
  History: '기록',
  Pages: '웹사이트',
  'Edit file': '파일 고치기',
  'Delete file': '파일 지우기',
  'Re-run jobs': '다시 돌리기',
  'Compare & pull request': '비교하고 PR',
  'Save changes': '바뀐 것 저장',
};
