import { useMemo, useState } from 'react'
import ConflictReport from '../components/ConflictReport'
import { parseConflicts } from '../lib/conflict'

// Ready-made pastes so anyone can try the explainer without hunting for a
// conflicted file. Rebase examples have upstream on top (HEAD) and the
// commit being replayed on the bottom, which is how Git writes them.
const EXAMPLES = {
  merge: {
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
  },

  rebase: {
    standard: `import express from 'express'

<<<<<<< HEAD
const PORT = 8080
const HOST = '0.0.0.0'
=======
const PORT = 3000
const HOST = 'localhost'
>>>>>>> 3f9c2a1 (Use local dev settings)

const app = express()

app.get('/', (req, res) => {
<<<<<<< HEAD
  res.json({ message: 'Hello from upstream', version: 2 })
=======
  res.json({ message: 'Hello from my feature' })
>>>>>>> 3f9c2a1 (Use local dev settings)

app.listen(PORT, () => console.log('Ready on ' + HOST + ':' + PORT))`,

    diff3: `import express from 'express'

const app = express()

<<<<<<< HEAD
const PORT = 8080
||||||| parent of 3f9c2a1 (Use local dev settings)
const PORT = 5000
=======
const PORT = 3000
>>>>>>> 3f9c2a1 (Use local dev settings)

<<<<<<< HEAD
app.get('/health', (req, res) => res.send('ok'))
||||||| parent of 3f9c2a1 (Use local dev settings)
app.get('/status', (req, res) => res.json({ ok: true }))
=======
>>>>>>> 3f9c2a1 (Use local dev settings)

app.listen(PORT, () => console.log('Ready on port ' + PORT))`,
  },
}

const PLACEHOLDERS = {
  merge: `Paste the file exactly as it is now, including the marker lines:

<<<<<<< HEAD
your version
=======
the incoming version
>>>>>>> upstream/main`,
  rebase: `Paste the file exactly as it is now, including the marker lines:

<<<<<<< HEAD
upstream's version
=======
your commit's version
>>>>>>> 3f9c2a1 (your commit message)`,
}

const LINK_BUTTON =
  'rounded font-medium text-orange-700 underline decoration-orange-300 underline-offset-2 hover:text-orange-800 hover:decoration-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700'

function Marker({ children }) {
  return (
    <code className="rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[0.85em] text-stone-900">
      {children}
    </code>
  )
}

export default function ConflictPage() {
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState(null)
  const [mode, setMode] = useState('merge')

  // Parsing depends on the mode, so switching Merge/Rebase re-explains any
  // result that is already on screen.
  const report = useMemo(
    () => (submitted === null ? null : parseConflicts(submitted, { mode })),
    [submitted, mode],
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
    setInput(EXAMPLES[mode][key])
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
          {/* Merge or rebase decides who "your side" and "incoming" are */}
          <div className="mb-4 rounded-lg border border-stone-200 bg-stone-50 px-3 py-3 sm:px-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span
                id="operation-label"
                className="text-sm font-semibold text-stone-900"
              >
                Git is in the middle of a
              </span>
              <div
                role="group"
                aria-labelledby="operation-label"
                className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5"
              >
                {[
                  ['merge', 'merge / pull'],
                  ['rebase', 'rebase'],
                ].map(([value, label]) => {
                  const active = mode === value
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMode(value)}
                      aria-pressed={active}
                      className={`rounded-md border px-3 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 ${
                        active
                          ? 'border-stone-900 bg-stone-900 text-white'
                          : 'border-transparent text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              {mode === 'rebase' ? (
                <>
                  During a rebase the sides are swapped:{' '}
                  <Marker>{'<<<<<<< HEAD'}</Marker> is the upstream branch you
                  are rebasing onto, and <Marker>{'>>>>>>>'}</Marker> is your
                  own commit being replayed. Git calls the upstream side “ours”
                  here, even though it is not your work.
                </>
              ) : (
                <>
                  During a merge or pull, <Marker>{'<<<<<<< HEAD'}</Marker> is
                  your branch and <Marker>{'>>>>>>>'}</Marker> is what you are
                  merging in.
                </>
              )}
            </p>
          </div>

          <textarea
            id="conflict-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={12}
            spellCheck={false}
            placeholder={PLACEHOLDERS[mode]}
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
