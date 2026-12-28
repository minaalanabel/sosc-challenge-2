import { useMemo, useState } from 'react'
import ConflictReport from '../components/ConflictReport'
import { parseConflicts } from '../lib/conflict'

// Two ready-made pastes so anyone can try the explainer without hunting
// for a conflicted file.
const EXAMPLES = {
  standard: `import express from 'express'

<<<<<<< HEAD
const PORT = 3000
const HOST = 'localhost'
=======
const PORT = 8080
const HOST = '0.0.0.0'
>>>>>>> upstream/main

const app = express()

app.get('/', (req, res) => {
<<<<<<< HEAD
  res.json({ message: 'Hello from my feature' })
=======
  res.json({ message: 'Hello from upstream', version: 2 })
>>>>>>> upstream/main

app.listen(PORT, () => console.log('Ready on ' + HOST + ':' + PORT))`,

  diff3: `import express from 'express'

const app = express()

<<<<<<< HEAD
const PORT = 3000
||||||| merged common ancestors
const PORT = 5000
=======
const PORT = 8080
>>>>>>> upstream/main

<<<<<<< HEAD
app.get('/health', (req, res) => res.send('ok'))
||||||| merged common ancestors
app.get('/status', (req, res) => res.json({ ok: true }))
=======
>>>>>>> upstream/main

app.listen(PORT, () => console.log('Ready on port ' + PORT))`,
}

const PLACEHOLDER = `Paste the file exactly as it is now, including the marker lines:

<<<<<<< HEAD
your version
=======
the incoming version
>>>>>>> upstream/main`

const LINK_BUTTON =
  'rounded font-medium text-orange-700 underline decoration-orange-300 underline-offset-2 hover:text-orange-800 hover:decoration-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700'

export default function ConflictPage() {
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState(null)

  const report = useMemo(
    () => (submitted === null ? null : parseConflicts(submitted)),
    [submitted],
  )

  const editedSinceSubmit = submitted !== null && input !== submitted

  function handleSubmit(event) {
    event.preventDefault()
    if (!input.trim()) return
    setSubmitted(input)
  }

  // Filling the box never explains by itself: the user still has to press
  // "Explain this conflict".
  function loadExample(key) {
    setInput(EXAMPLES[key])
    setSubmitted(null)
  }

  function clear() {
    setInput('')
    setSubmitted(null)
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-stone-200 bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-stone-200 px-4 py-3 sm:px-5">
          <label
            htmlFor="conflict-input"
            className="text-sm font-semibold text-stone-900"
          >
            Conflicted file
          </label>
          <p className="text-xs text-stone-600">
            No file handy?{' '}
            <button
              type="button"
              onClick={() => loadExample('standard')}
              className={LINK_BUTTON}
            >
              Load example
            </button>
            <span aria-hidden="true" className="mx-1">
              ·
            </span>
            <button
              type="button"
              onClick={() => loadExample('diff3')}
              className={LINK_BUTTON}
            >
              with base
            </button>
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <textarea
            id="conflict-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={12}
            spellCheck={false}
            placeholder={PLACEHOLDER}
            className="block w-full resize-y rounded-lg border border-stone-300 bg-stone-50 p-3 font-mono text-[13px] leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-orange-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-700/20"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Explain this conflict
            </button>
            <button
              type="button"
              onClick={clear}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
            >
              Clear
            </button>
            <p className="ml-auto text-xs text-stone-500">
              Nothing leaves your browser.
            </p>
          </div>
        </div>
      </form>

      {editedSinceSubmit && (
        <p
          role="status"
          className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm text-stone-800"
        >
          You changed the text after this explanation was made. Click{' '}
          <span className="font-semibold text-stone-900">
            Explain this conflict
          </span>{' '}
          to refresh it.
        </p>
      )}

      {report && <ConflictReport report={report} />}
    </div>
  )
}
