// Sample data in the same shape that checkFork() returns, so the fork report
// can be tried without spending GitHub API requests. The repos are fictional.
export const SAMPLE_FORK_RESULT = {
  ok: true,
  fork: {
    fullName: 'demo/recipe-box',
    owner: 'demo',
    branch: 'main',
    url: null,
  },
  upstream: {
    fullName: 'open-recipes/recipe-box',
    branch: 'main',
    url: null,
  },
  behindBy: 4,
  aheadBy: 2,
  mergeBaseSha: '9f1c2ab7d4e5f6a7b8c9d0e1f2a3b4c5d6e7f809',
  upstreamFiles: [
    { filename: 'README.md', status: 'modified', additions: 9, deletions: 2, changes: 11 },
    { filename: 'package.json', status: 'modified', additions: 3, deletions: 3, changes: 6 },
    { filename: 'src/pages/Home.jsx', status: 'modified', additions: 6, deletions: 2, changes: 8 },
    { filename: 'src/styles.css', status: 'added', additions: 18, deletions: 0, changes: 18 },
  ],
  forkFiles: [
    { filename: 'README.md', status: 'modified', additions: 2, deletions: 1, changes: 3 },
    { filename: 'src/components/Nav.jsx', status: 'added', additions: 32, deletions: 0, changes: 32 },
    { filename: 'src/pages/Home.jsx', status: 'modified', additions: 14, deletions: 4, changes: 18 },
  ],
  clashes: [
    {
      filename: 'README.md',
      upstream: { filename: 'README.md', status: 'modified', additions: 9, deletions: 2, changes: 11 },
      fork: { filename: 'README.md', status: 'modified', additions: 2, deletions: 1, changes: 3 },
    },
    {
      filename: 'src/pages/Home.jsx',
      upstream: { filename: 'src/pages/Home.jsx', status: 'modified', additions: 6, deletions: 2, changes: 8 },
      fork: { filename: 'src/pages/Home.jsx', status: 'modified', additions: 14, deletions: 4, changes: 18 },
    },
  ],
  truncated: false,
}
