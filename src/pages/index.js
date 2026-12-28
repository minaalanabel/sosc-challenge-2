import ConflictPage from './ConflictPage'
import ForkCheckPage from './ForkCheckPage'
import PlaygroundPage from './PlaygroundPage'
import WalkthroughPage from './WalkthroughPage'

// One entry per page in the app. The sidebar and the main area
// both read from this list.
export const PAGES = [
  {
    id: 'conflict',
    nav: 'Fix a conflict',
    group: 'Get unstuck',
    icon: 'conflict',
    title: 'Fix a merge conflict',
    summary:
      'Stuck in the middle of a conflict? Paste the conflicted file and get a plain-language explanation of what each side changed and what to do next.',
    component: ConflictPage,
  },
  {
    id: 'fork',
    nav: 'Check my fork',
    group: 'Get unstuck',
    icon: 'fork',
    title: 'Check how far your fork is behind',
    summary:
      'Enter a public GitHub fork. We look up its upstream repository and show how many commits behind it is and which files might clash when you sync.',
    component: ForkCheckPage,
  },
  {
    id: 'walkthrough',
    nav: 'Sync walkthrough',
    group: 'Learn by doing',
    icon: 'walkthrough',
    title: 'Sync your fork, step by step',
    summary:
      'Follow the four commands that bring upstream changes into your fork, and watch what each one does to your local copy, your fork and the original repo.',
    component: WalkthroughPage,
  },
  {
    id: 'playground',
    nav: 'Playground',
    group: 'Learn by doing',
    icon: 'playground',
    title: 'Conflict playground',
    summary:
      'Practice on safe, made-up conflicts. Pick what to keep for each one, finish the merge, and see why Git needed your help in the first place.',
    component: PlaygroundPage,
  },
]

export const DEFAULT_PAGE_ID = PAGES[0].id
