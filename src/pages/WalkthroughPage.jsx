import { useState } from 'react'

// Builds the command list for whatever branch name the user is on.
function buildSteps(branch) {
  return [
    {
      id: 'remotes',
      title: 'Check which remotes you already have',
      command: 'git remote -v',
      detail:
        'Run this inside your local clone. You should see origin pointing at your fork. If you also see upstream, skip the next step.',
    },
    {
      id: 'upstream',
      title: 'Add the upstream remote',
      tag: 'first time only',
      command: 'git remote add upstream https://github.com/OWNER/REPOSITORY.git',
      detail:
        'Replace OWNER/REPOSITORY with the original repository you forked from, not your fork. Copy its URL from the green Code button. If Git says “remote upstream already exists”, it is already set up.',
    },
    {
      id: 'fetch',
      title: 'Fetch the latest upstream commits',
      command: 'git fetch upstream',
      detail:
        'Downloads new commits from upstream without changing any of your files. They are stored under upstream/ (for example upstream/main) until you merge them.',
    },
    {
      id: 'switch',
      title: 'Switch to the branch you want to update',
      command: `git switch ${branch}`,
      detail: `Moves you onto your branch. On Git older than 2.23, run git checkout ${branch} instead.`,
    },
    {
      id: 'merge',
      title: 'Merge the upstream commits into your branch',
      command: `git merge upstream/${branch}`,
      detail:
        'With no commits of your own, your branch just fast-forwards. With your own commits, Git creates a merge commit — or stops if it hits a conflict. On a conflict, fix the files, run git add on each one, and run git commit to finish the merge.',
    },
    {
      id: 'push',
      title: 'Push the updated branch to your fork',
      command: `git push origin ${branch}`,
      detail:
        'Sends the updated branch to your fork on GitHub. Your fork now has upstream’s changes while keeping the commits you added yourself.',
    },
  ]
}

function InlineCode({ children }) {
  return (
    <code className="rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[0.85em] text-stone-900">
      {children}
    </code>
  )
}

function StepRow({ step, number, copied, onCopy }) {
  return (
    <li className="flex gap-4 px-4 py-5 sm:px-5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-orange-800">
        {number}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h2 className="text-sm font-semibold text-stone-900">{step.title}</h2>
          {step.tag && (
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
              {step.tag}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-2 rounded-lg bg-stone-900 py-1.5 pl-4 pr-1.5">
          <pre className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-[13px] leading-relaxed text-stone-100">
            {step.command}
          </pre>
          <button
            type="button"
            onClick={() => onCopy(step.id, step.command)}
            aria-label={copied ? 'Copied' : `Copy command: ${step.command}`}
            className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
              copied
                ? 'border-orange-400 text-orange-300'
                : 'border-stone-600 bg-stone-800 text-stone-100 hover:border-stone-500 hover:bg-stone-700'
            }`}
          >
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-stone-700">
          {step.detail}
        </p>
      </div>
    </li>
  )
}

export default function WalkthroughPage({ onNavigate }) {
  const [branchInput, setBranchInput] = useState('main')
  const [copiedId, setCopiedId] = useState(null)
  const [copyError, setCopyError] = useState(false)

  const branch = branchInput.replace(/\s+/g, '') || 'main'
  const steps = buildSteps(branch)

  async function copyCommand(id, text) {
    try {
      await navigator.clipboard.writeText(text)
      setCopyError(false)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current))
      }, 1600)
    } catch {
      setCopyError(true)
    }
  }

  const linkButton =
    'rounded text-sm font-semibold text-orange-700 underline decoration-orange-300 underline-offset-4 hover:text-orange-800 hover:decoration-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700'

  return (
    <div className="space-y-6">
      {/* Branch name used in the commands */}
      <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label
              htmlFor="branch-input"
              className="block text-sm font-semibold text-stone-900"
            >
              Branch to update
            </label>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">
              The commands below use this name. Change it if your fork uses{' '}
              <InlineCode>master</InlineCode> or another branch.
            </p>
          </div>
          <input
            id="branch-input"
            type="text"
            value={branchInput}
            onChange={(event) => setBranchInput(event.target.value)}
            placeholder="main"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-700/20 sm:w-44"
          />
        </div>
        <p className="mt-3 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-500">
          Run every command inside your local clone of the fork, on your
          computer. Steps 1 and 2 are one-time setup for that clone.
        </p>
      </section>

      {copyError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          Copying was blocked by your browser. Select the command text and copy
          it manually.
        </p>
      )}

      {/* The command list */}
      <ol className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {steps.map((step, index) => (
          <StepRow
            key={step.id}
            step={step}
            number={index + 1}
            copied={copiedId === step.id}
            onCopy={copyCommand}
          />
        ))}
      </ol>

      {/* Conflict help + checks */}
      <section className="rounded-xl border border-stone-200 bg-stone-100 p-5">
        <h2 className="text-base font-semibold text-stone-900">
          If the merge stops with a conflict
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
          That is Git asking you to choose between two edits to the same lines.
          Paste the conflicted file into <strong className="font-semibold text-stone-900">Fix a conflict</strong> for a
          plain-language explanation. After you resolve it, run{' '}
          <InlineCode>git add</InlineCode> on the file and{' '}
          <InlineCode>git commit</InlineCode> to finish the merge, then run
          the last command above to push.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={() => onNavigate('conflict')}
            className={linkButton}
          >
            Open Fix a conflict <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('fork')}
            className={linkButton}
          >
            Check my fork <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="mt-4 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-500">
          Only need the copy on GitHub updated and do not need the commits
          locally? The <strong className="font-semibold text-stone-700">Sync fork</strong>{' '}
          button on your fork’s GitHub page does the same job in the browser.
        </p>
      </section>
    </div>
  )
}
