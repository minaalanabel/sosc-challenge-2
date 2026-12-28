// Renders the result of checkFork() from src/lib/github.js.

const STATUS_TEXT = {
  added: 'text-emerald-700',
  removed: 'text-red-700',
  modified: 'text-stone-700',
  renamed: 'text-stone-700',
  copied: 'text-stone-700',
  changed: 'text-stone-700',
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function InlineCode({ children }) {
  return (
    <code className="break-all rounded bg-stone-200/80 px-1 py-0.5 font-mono text-[0.85em] text-stone-900">
      {children}
    </code>
  )
}

function RepoName({ repo }) {
  if (!repo.url) return <span>{repo.fullName}</span>
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noreferrer"
      className="underline decoration-stone-300 underline-offset-4 hover:decoration-orange-700"
    >
      {repo.fullName}
    </a>
  )
}

// Picks the badge and the plain-language summary for the numbers in a result.
function describeResult({ behindBy, aheadBy, upstreamFiles, forkFiles, clashes }) {
  if (behindBy === 0 && aheadBy === 0) {
    return {
      badge: 'Up to date',
      badgeClass: 'bg-emerald-50 text-emerald-800',
      message: 'Your fork is identical to upstream. There is nothing to sync.',
    }
  }
  if (behindBy === 0) {
    return {
      badge: 'Ahead of upstream',
      badgeClass: 'bg-stone-200 text-stone-800',
      message: `Your fork is not behind upstream. It has ${plural(aheadBy, 'extra commit')} of its own, so there is nothing to sync from upstream.`,
    }
  }
  if (aheadBy === 0) {
    return {
      badge: 'Behind upstream',
      badgeClass: 'bg-orange-50 text-orange-800',
      message: `Your fork is ${plural(behindBy, 'commit')} behind upstream and has no extra commits of its own. Syncing would be a clean fast-forward with no conflicts.`,
    }
  }
  if (clashes.length === 0) {
    return {
      badge: 'Diverged, no clashes',
      badgeClass: 'bg-orange-50 text-orange-800',
      message: `Your fork has diverged: ${behindBy} behind and ${aheadBy} ahead. Upstream changed ${plural(upstreamFiles.length, 'file')} and you changed ${plural(forkFiles.length, 'file')}, but no file was changed on both sides, so a merge is unlikely to conflict.`,
    }
  }
  return {
    badge: 'Likely conflicts',
    badgeClass: 'bg-orange-50 text-orange-800',
    message: `Your fork has diverged: ${behindBy} behind and ${aheadBy} ahead. Both sides changed ${
      clashes.length === 1 ? 'the same file' : `the same ${clashes.length} files`
    }, so merging upstream may conflict there.`,
  }
}

function Stat({ value, label, note, highlight = false }) {
  return (
    <div className="px-5 py-4">
      <p
        className={`text-2xl font-bold tabular-nums ${
          highlight ? 'text-orange-700' : 'text-stone-900'
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-stone-800">{label}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{note}</p>
    </div>
  )
}

function FileRow({ file }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-5 py-2.5">
      <span className="min-w-0 break-all font-mono text-[13px] text-stone-800">
        {file.filename}
      </span>
      <span className="flex shrink-0 items-center gap-2 text-xs">
        <span className={STATUS_TEXT[file.status] ?? 'text-stone-600'}>
          {file.status ?? 'changed'}
        </span>
        <span className="font-mono text-emerald-700">+{file.additions}</span>
        <span className="font-mono text-red-700">−{file.deletions}</span>
      </span>
    </li>
  )
}

export default function ForkReport({ result, onOpenWalkthrough }) {
  const {
    fork,
    upstream,
    behindBy,
    aheadBy,
    mergeBaseSha,
    upstreamFiles,
    forkFiles,
    clashes,
    truncated,
  } = result

  const summary = describeResult(result)
  const shortSha = mergeBaseSha ? mergeBaseSha.slice(0, 7) : null
  const upstreamCloneUrl = `${
    upstream.url ?? `https://github.com/${upstream.fullName}`
  }.git`
  const syncCommands = `git fetch upstream\ngit switch ${fork.branch}\ngit merge upstream/${upstream.branch}\ngit push origin ${fork.branch}`

  return (
    <div className="space-y-6">
      {/* Summary */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Fork checked
            </p>
            <p className="mt-1 break-words text-lg font-semibold text-stone-900">
              <RepoName repo={fork} />
            </p>
            <p className="mt-1 text-sm text-stone-600">
              branch <InlineCode>{fork.branch}</InlineCode> of{' '}
              <RepoName repo={upstream} />, branch{' '}
              <InlineCode>{upstream.branch}</InlineCode>
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${summary.badgeClass}`}
          >
            {summary.badge}
          </span>
        </div>

        <div className="grid divide-y divide-stone-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Stat
            value={behindBy}
            label="commits behind"
            note="in upstream, missing from your fork"
            highlight={behindBy > 0}
          />
          <Stat
            value={aheadBy}
            label="commits ahead"
            note="in your fork, not in upstream"
          />
          <Stat
            value={clashes.length}
            label="likely clashes"
            note="files changed on both sides"
            highlight={clashes.length > 0}
          />
        </div>

        <p className="border-t border-stone-200 px-5 py-4 text-sm leading-relaxed text-stone-700">
          {summary.message}
        </p>
      </section>

      {/* Files both sides changed */}
      {clashes.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-orange-200 bg-white">
          <div className="border-b border-orange-200 bg-orange-50 px-5 py-4">
            <h2 className="text-base font-semibold text-stone-900">
              Likely clashes
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-700">
              Both sides changed{' '}
              {clashes.length === 1
                ? 'this file'
                : `these ${clashes.length} files`}{' '}
              since your histories split. Git may still merge them cleanly if
              the edits are in different places, but expect a possible conflict
              here when you sync.
            </p>
          </div>
          <ul className="divide-y divide-stone-200">
            {clashes.map((clash) => (
              <li key={clash.filename} className="px-5 py-3">
                <p className="break-all font-mono text-[13px] font-medium text-stone-900">
                  {clash.filename}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-600">
                  <span>
                    Upstream{' '}
                    <span
                      className={
                        STATUS_TEXT[clash.upstream.status] ??
                        'text-stone-700'
                      }
                    >
                      {clash.upstream.status ?? 'changed'}
                    </span>{' '}
                    <span className="font-mono text-emerald-700">
                      +{clash.upstream.additions}
                    </span>{' '}
                    <span className="font-mono text-red-700">
                      −{clash.upstream.deletions}
                    </span>
                  </span>
                  <span>
                    Your fork{' '}
                    <span
                      className={
                        STATUS_TEXT[clash.fork.status] ?? 'text-stone-700'
                      }
                    >
                      {clash.fork.status ?? 'changed'}
                    </span>{' '}
                    <span className="font-mono text-emerald-700">
                      +{clash.fork.additions}
                    </span>{' '}
                    <span className="font-mono text-red-700">
                      −{clash.fork.deletions}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* File lists */}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="border-b border-stone-200 px-5 py-3.5">
          <h2 className="text-base font-semibold text-stone-900">
            What changed since you forked
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">
            Files touched by commits on one side that the other side does not
            have.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3 px-5 pt-4">
            <h3 className="text-sm font-semibold text-stone-900">
              In upstream{' '}
              <span className="font-normal text-stone-500">
                (arrives when you sync)
              </span>
            </h3>
            <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
              {plural(upstreamFiles.length, 'file')}
            </span>
          </div>
          {upstreamFiles.length === 0 ? (
            <p className="px-5 pb-4 pt-1.5 text-sm text-stone-500">
              No files changed upstream since you forked.
            </p>
          ) : (
            <ul className="mt-3 max-h-72 divide-y divide-stone-100 overflow-y-auto border-t border-stone-100">
              {upstreamFiles.map((file) => (
                <FileRow key={file.filename} file={file} />
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-stone-200">
          <div className="flex items-center justify-between gap-3 px-5 pt-4">
            <h3 className="text-sm font-semibold text-stone-900">
              In your fork{' '}
              <span className="font-normal text-stone-500">
                (commits upstream does not have)
              </span>
            </h3>
            <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
              {plural(forkFiles.length, 'file')}
            </span>
          </div>
          {forkFiles.length === 0 ? (
            <p className="px-5 pb-4 pt-1.5 text-sm text-stone-500">
              Your fork has no commits of its own since the fork point.
            </p>
          ) : (
            <ul className="mt-3 max-h-72 divide-y divide-stone-100 overflow-y-auto border-t border-stone-100">
              {forkFiles.map((file) => (
                <FileRow key={file.filename} file={file} />
              ))}
            </ul>
          )}
        </div>

        {truncated && (
          <p className="border-t border-stone-200 px-5 py-3 text-xs leading-relaxed text-stone-500">
            GitHub lists at most 300 changed files per comparison, so one of
            these lists may be incomplete.
          </p>
        )}
      </section>

      {/* Next step + explanation */}
      <section className="rounded-xl border border-stone-200 bg-stone-100 p-5">
        {behindBy > 0 && (
          <>
            <h2 className="text-base font-semibold text-stone-900">
              Sync this fork
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-stone-700">
              Run these in your local clone of the fork. They update your local{' '}
              <InlineCode>{fork.branch}</InlineCode> branch and then push it to
              your fork on GitHub.
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-stone-900 px-4 py-3 font-mono text-xs leading-relaxed text-stone-100">
              {syncCommands}
            </pre>
            <p className="mt-3 text-xs leading-relaxed text-stone-600">
              No <InlineCode>upstream</InlineCode> remote yet? Add it once with{' '}
              <InlineCode>{`git remote add upstream ${upstreamCloneUrl}`}</InlineCode>
              , then run the commands above.
            </p>
          </>
        )}

        <div
          className={behindBy > 0 ? 'mt-5 border-t border-stone-200 pt-4' : ''}
        >
          <h2 className="text-sm font-semibold text-stone-900">
            How this was worked out
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
            Checked live against GitHub&apos;s public API using each
            repository&apos;s default branch. <strong>Behind</strong> counts
            commits upstream has that your fork does not; <strong>ahead</strong>{' '}
            counts commits in your fork that upstream does not. A{' '}
            <strong>likely clash</strong> is a file both sides changed since
            your histories split
            {shortSha ? (
              <>
                {' '}
                (at merge base <InlineCode>{shortSha}</InlineCode>)
              </>
            ) : null}
            . It is a heads-up, not a guaranteed conflict: edits in different
            parts of the same file can still merge cleanly.
          </p>
          <button
            type="button"
            onClick={onOpenWalkthrough}
            className="mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-orange-700 underline decoration-orange-300 underline-offset-4 hover:text-orange-800 hover:decoration-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
          >
            Open the sync walkthrough <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </div>
  )
}
