// Turns the result of parseConflicts() into readable cards.

// Emerald always means "your side" and rose always means "the other side".
// In a rebase the marker order is flipped (upstream is on top), so the two
// tones swap which marker side they belong to.
const TONES = {
  yourSide: {
    panel: 'border-emerald-300 bg-emerald-50',
    dot: 'bg-emerald-600',
    title: 'text-emerald-900',
  },
  otherSide: {
    panel: 'border-rose-300 bg-rose-50',
    dot: 'bg-rose-600',
    title: 'text-rose-900',
  },
  base: {
    panel: 'border-stone-200 bg-stone-100',
    dot: 'bg-stone-400',
    title: 'text-stone-800',
  },
}

const SIDE_TONES = {
  merge: { current: 'yourSide', incoming: 'otherSide' },
  rebase: { current: 'otherSide', incoming: 'yourSide' },
}

function Code({ children }) {
  return (
    <code className="rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[0.85em] text-stone-900">
      {children}
    </code>
  )
}

const NEXT_STEPS = {
  merge: {
    first:
      'Keep your lines, take the incoming lines, or edit a mix of both. You can choose differently for every block.',
    third: 'Save the file, stage it and commit.',
    commands:
      'git add path/to/the-file\ngit status   # the file should leave "Unmerged paths"\ngit commit   # finishes the merge or git pull',
    note: (
      <>
        Repeat from step 1 for any other conflicted files. Need to back out?{' '}
        <Code>git merge --abort</Code> restores your branch to how it was
        before the merge.
      </>
    ),
  },
  rebase: {
    first:
      "Keep upstream's lines, keep your commit's change, or combine both. You can choose differently for every block.",
    third: 'Save the file, stage it and continue the rebase.',
    commands:
      'git add path/to/the-file\ngit status   # the file should leave "Unmerged paths"\ngit rebase --continue',
    note: (
      <>
        Do not run <Code>git commit</Code> here — Git creates the commit from
        your original one and reuses its message. If an editor opens, save and
        close it. Repeat for every commit the rebase stops on. Need to back
        out? <Code>git rebase --abort</Code> puts your branch back where it was
        before the rebase.
      </>
    ),
  },
}

function SidePanel({ tone, title, label, caption, lines }) {
  const style = TONES[tone]

  return (
    <div className={`flex min-w-0 flex-col rounded-lg border ${style.panel}`}>
      <div className="border-b border-black/5 px-3 py-2.5">
        <div className="flex items-start gap-2">
          <span
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`}
          />
          <p className={`text-sm font-semibold leading-snug ${style.title}`}>
            {title}
          </p>
        </div>
        <p
          className="mt-0.5 truncate font-mono text-xs text-stone-600"
          title={label}
        >
          {label}
        </p>
      </div>

      <p className="px-3 py-2 text-xs leading-relaxed text-stone-700">
        {caption}
      </p>

      <div className="mx-3 mb-3 flex-1 overflow-x-auto rounded-md border border-stone-200 bg-white p-2.5 font-mono text-[13px] leading-relaxed text-stone-800">
        {lines.length === 0 ? (
          <p className="font-sans text-xs italic text-stone-500">
            (no lines on this side)
          </p>
        ) : (
          lines.map((line, index) => (
            <pre
              key={index}
              className="whitespace-pre-wrap break-words font-mono"
            >
              {line || ' '}
            </pre>
          ))
        )}
      </div>
    </div>
  )
}

function ConflictCard({ conflict, total }) {
  const {
    id,
    startLine,
    endLine,
    hasBase,
    labels,
    current,
    base,
    incoming,
    kind,
    detail,
    changes,
    mode,
    roles,
  } = conflict

  const tones = SIDE_TONES[mode] ?? SIDE_TONES.merge
  const lineRange =
    startLine === endLine ? `Line ${startLine}` : `Lines ${startLine}–${endLine}`

  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 bg-stone-50 px-4 py-3 sm:px-5">
        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
          Conflict {id} of {total}
        </span>
        <span className="text-xs text-stone-600">{lineRange}</span>
        <span className="ml-auto rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-700">
          {kind}
        </span>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <p className="text-sm leading-relaxed text-stone-700">{detail}</p>

        <div
          className={`mt-4 grid gap-3 ${
            hasBase ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {hasBase && (
            <SidePanel
              tone="base"
              title="Base (common ancestor)"
              label={labels.base}
              caption="The original text both sides started from."
              lines={base}
            />
          )}
          <SidePanel
            tone={tones.current}
            title={roles.current.title}
            label={labels.current}
            caption={
              <>
                <span className="font-semibold text-stone-900">
                  {hasBase ? 'What changed: ' : 'This side: '}
                </span>
                {changes.current}
              </>
            }
            lines={current}
          />
          <SidePanel
            tone={tones.incoming}
            title={roles.incoming.title}
            label={labels.incoming}
            caption={
              <>
                <span className="font-semibold text-stone-900">
                  {hasBase ? 'What changed: ' : 'This side: '}
                </span>
                {changes.incoming}
              </>
            }
            lines={incoming}
          />
        </div>
      </div>
    </article>
  )
}

function BaseTip() {
  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm leading-relaxed text-stone-800">
      <p className="font-semibold text-stone-900">
        Want the exact change on each side?
      </p>
      <p className="mt-1 text-stone-700">
        Your paste uses two-way markers, so the original text is missing. Run
        this in your repo to rewrite the conflict with a base section, then
        paste the file again:
      </p>
      <pre className="mt-3 overflow-x-auto rounded-lg bg-stone-900 px-3 py-2 font-mono text-xs text-stone-100">
        git checkout --conflict=diff3 -- path/to/file
      </pre>
    </div>
  )
}

function NextSteps({ mode }) {
  const steps = NEXT_STEPS[mode] ?? NEXT_STEPS.merge

  return (
    <section className="rounded-xl border border-stone-200 bg-stone-100 p-5">
      <h2 className="text-base font-semibold text-stone-900">
        What to do next
      </h2>
      <ol className="mt-3 space-y-3 text-sm leading-relaxed text-stone-700">
        <li>
          <span className="font-semibold text-stone-900">
            1. Pick the result for each block.
          </span>{' '}
          {steps.first}
        </li>
        <li>
          <span className="font-semibold text-stone-900">
            2. Delete the marker lines.
          </span>{' '}
          Remove every <Code>{'<<<<<<<'}</Code>, <Code>{'|||||||'}</Code>,{' '}
          <Code>=======</Code> and <Code>{'>>>>>>>'}</Code> line, plus any
          version you do not want. Leave only the lines you want to keep.
        </li>
        <li>
          <span className="font-semibold text-stone-900">
            3. {steps.third}
          </span>
        </li>
      </ol>

      <pre className="mt-4 overflow-x-auto rounded-lg bg-stone-900 px-4 py-3 font-mono text-xs leading-relaxed text-stone-100">
        {steps.commands}
      </pre>

      <p className="mt-3 text-xs leading-relaxed text-stone-600">
        {steps.note}
      </p>
    </section>
  )
}

export default function ConflictReport({ report }) {
  if (!report.ok) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-4"
      >
        <p className="text-sm font-semibold text-red-800">
          This conflict could not be read
        </p>
        <p className="mt-1 text-sm leading-relaxed text-red-700">
          {report.error}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-red-800">
          Each block needs an opening <Code>{'<<<<<<<'}</Code>, a separator{' '}
          <Code>=======</Code> and a closing <Code>{'>>>>>>>'}</Code> on its
          own line.
        </p>
      </div>
    )
  }

  if (report.conflicts.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <p className="text-sm font-semibold text-stone-900">
          No conflict markers found
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">
          Conflict markers are lines that start with seven <Code>{'<'}</Code>{' '}
          characters, <Code>=======</Code> or seven <Code>{'>'}</Code>{' '}
          characters. If <Code>git status</Code> still says the file is
          unmerged, it may be a modify/delete or binary conflict that has no
          text markers. Run <Code>git status</Code> and{' '}
          <Code>git diff path/to/file</Code> to see what Git is reporting.
        </p>
      </div>
    )
  }

  const total = report.conflicts.length
  const anyTwoWay = report.conflicts.some((conflict) => !conflict.hasBase)
  const mode = report.mode ?? 'merge'

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-700">
        Found{' '}
        <strong className="font-semibold text-stone-900">
          {total} conflict {total === 1 ? 'block' : 'blocks'}
        </strong>
        . Lines outside the blocks are fine, so leave them alone.
      </p>

      <div className="space-y-5">
        {report.conflicts.map((conflict) => (
          <ConflictCard key={conflict.id} conflict={conflict} total={total} />
        ))}
      </div>

      {anyTwoWay && <BaseTip />}
      <NextSteps mode={mode} />
    </div>
  )
}
