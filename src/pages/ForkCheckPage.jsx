import { useState } from 'react'
import ForkReport from '../components/ForkReport'
import { checkFork } from '../lib/github'
import { SAMPLE_FORK_RESULT } from '../lib/sampleFork'

const CHECKS = [
  'Whether the repository is a public fork with an upstream parent.',
  'How many commits upstream has that your fork lacks (behind), and how many your fork has that upstream lacks (ahead).',
  'Which files both sides changed since your histories split — those are the ones likely to clash when you sync.',
]

export default function ForkCheckPage({ onNavigate }) {
  const [input, setInput] = useState('')
  const [state, setState] = useState({
    status: 'idle', // 'idle' | 'loading' | 'done' | 'error'
    result: null,
    error: null,
  })

  const loading = state.status === 'loading'

  async function runCheck(value) {
    const trimmed = value.trim()
    if (!trimmed || loading) return

    setState({ status: 'loading', result: null, error: null })
    const outcome = await checkFork(trimmed)

    if (outcome.ok) {
      setState({ status: 'done', result: outcome, error: null })
    } else {
      setState({ status: 'error', result: null, error: outcome.error })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    runCheck(input)
  }

  function loadSample() {
    if (loading) return
    setInput('')
    setState({ status: 'done', result: SAMPLE_FORK_RESULT, error: null })
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-stone-200 bg-white"
      >
        <div className="p-4 sm:p-5">
          <label
            htmlFor="fork-input"
            className="block text-sm font-semibold text-stone-900"
          >
            Fork on GitHub
          </label>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">
            Use <span className="font-mono text-[13px]">owner/repo</span> or
            paste the GitHub URL. The fork must be public.
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="fork-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="your-name/project-name"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="block w-full flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-700/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="shrink-0 rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Checking…' : 'Check my fork'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
            <span>No fork handy?</span>
            <button
              type="button"
              onClick={loadSample}
              disabled={loading}
              className="rounded font-medium text-orange-700 underline decoration-orange-300 underline-offset-2 hover:text-orange-800 hover:decoration-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:opacity-50"
            >
              Try the sample
            </button>
            <span className="text-stone-400" aria-hidden="true">
              ·
            </span>
            <span>Sample data, no request needed.</span>
            <span className="ml-auto">At most 3 GitHub API requests per check.</span>
          </div>
        </div>
      </form>

      {state.status === 'idle' && (
        <section className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">
            What this checks
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-stone-700">
            {CHECKS.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-600" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-500">
            The check runs in your browser against GitHub&apos;s public API. It
            reads public data only and never asks you to sign in. GitHub allows
            60 such requests per hour for a network, so a few checks in a row
            are fine.
          </p>
        </section>
      )}

      {loading && (
        <p role="status" className="text-sm text-stone-600">
          Asking GitHub how your fork compares with upstream…
        </p>
      )}

      {state.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5"
        >
          <p className="text-sm font-semibold text-red-800">
            Could not check this fork
          </p>
          <p className="mt-1 text-sm leading-relaxed text-red-700">
            {state.error}
          </p>
        </div>
      )}

      {state.status === 'done' && state.result && (
        <ForkReport
          result={state.result}
          onOpenWalkthrough={() => onNavigate('walkthrough')}
        />
      )}
    </div>
  )
}
