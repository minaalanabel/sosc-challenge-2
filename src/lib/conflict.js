// Reads Git conflict markers out of a pasted file and explains each side.
// Pure functions only: text in, plain objects out.

// A marker line is exactly seven marker characters, optionally followed
// by a space and a label. The "=======" separator never has a label.
const OPEN = /^<{7}(?: (.*))?$/
const BASE = /^\|{7}(?: (.*))?$/
const SEP = /^={7}$/
const CLOSE = /^>{7}(?: (.*))?$/

function fail(error) {
  return { ok: false, error }
}

function cleanLabel(label, fallback) {
  return (label ?? '').trim() || fallback
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// Shorten a list of lines so it can sit inside a one-line summary.
function snippet(lines, max = 64) {
  const text = lines
    .map((line) => line.trim() || '(blank line)')
    .join(' ⏎ ')
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

// Line diff using a longest-common-subsequence table. Conflict blocks are
// small, so the simple O(n*m) version is plenty fast.
function diffLines(before, after) {
  const n = before.length
  const m = after.length
  const table = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] =
        before[i] === after[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }

  const removed = []
  const added = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (before[i] === after[j]) {
      i += 1
      j += 1
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      removed.push(before[i])
      i += 1
    } else {
      added.push(after[j])
      j += 1
    }
  }
  while (i < n) removed.push(before[i++])
  while (j < m) added.push(after[j++])

  return { removed, added }
}

// One sentence about what a side did, compared with the base when we have it.
function describeChange(side, base, hasBase) {
  if (!hasBase) {
    if (side.length === 0) return 'nothing on this side inside the conflict'
    return `has ${plural(side.length, 'line')}: “${snippet(side)}”`
  }

  const { removed, added } = diffLines(base, side)

  if (removed.length === 0 && added.length === 0) {
    return 'kept the original lines unchanged'
  }
  if (side.length === 0 && base.length > 0) {
    return `deleted ${plural(base.length, 'line')}: “${snippet(base)}”`
  }
  if (base.length === 0 && side.length > 0) {
    return `added ${plural(side.length, 'line')}: “${snippet(side)}”`
  }
  if (removed.length === 0) {
    return `added ${plural(added.length, 'line')}: “${snippet(added)}”`
  }
  if (added.length === 0) {
    return `removed ${plural(removed.length, 'line')}: “${snippet(removed)}”`
  }
  return `replaced “${snippet(removed, 40)}” with “${snippet(added, 40)}”`
}

// A short name and explanation for why Git stopped at this block.
function classifyConflict({ current, incoming, base, hasBase, spansWholeFile }) {
  if (current.length === 0 && incoming.length === 0) {
    return {
      kind: 'Both sides emptied this spot',
      detail: 'Neither side has any lines inside this conflict. If you want the lines gone, just delete the markers.',
    }
  }

  if (!hasBase) {
    if (spansWholeFile) {
      return {
        kind: 'Both added the file',
        detail:
          'Both branches created this file with different content. Git cannot tell which version is right, so it put both versions in the file.',
      }
    }
    if (current.length === 0 || incoming.length === 0) {
      return {
        kind: 'Likely edit vs delete',
        detail:
          'One side has content here and the other side has nothing. Usually that means one side deleted these lines while the other side changed or kept them.',
      }
    }
    return {
      kind: 'Both changed the same lines',
      detail:
        'Both sides have different content in this spot, and Git could not tell which one to keep. Compare the two columns below.',
    }
  }

  if (base.length === 0) {
    return {
      kind: 'Both added lines here',
      detail:
        'Both sides added new lines in the same place. Git does not know which addition you want, or in what order they should go.',
    }
  }

  if (current.length === 0) {
    return {
      kind: 'You deleted, incoming changed',
      detail:
        'Your side removed the original lines, while the incoming side changed them. Decide whether the deletion wins or the incoming edit should survive.',
    }
  }

  if (incoming.length === 0) {
    return {
      kind: 'Incoming deleted, you changed',
      detail:
        'The incoming side removed the original lines, while your side changed them. Decide whether the deletion wins or your edit should survive.',
    }
  }

  const currentDiff = diffLines(base, current)
  const incomingDiff = diffLines(base, incoming)
  const currentOnlyAdded = currentDiff.removed.length === 0
  const incomingOnlyAdded = incomingDiff.removed.length === 0

  if (currentOnlyAdded && incomingOnlyAdded) {
    return {
      kind: 'Both added lines here',
      detail:
        'Both sides added new lines in the same place. Git does not know which addition you want, or in what order they should go.',
    }
  }

  return {
    kind: 'Both changed the same lines',
    detail:
      'Both sides edited the original lines differently. Look at each side against the base, then keep whichever version (or mix) is right.',
  }
}

function buildConflict({
  index,
  startLine,
  endLine,
  currentLabel,
  incomingLabel,
  baseLabel,
  hasBase,
  current,
  base,
  incoming,
}) {
  const partial = {
    id: index + 1,
    startLine: startLine + 1,
    endLine: endLine + 1,
    spansWholeFile: false,
    hasBase,
    labels: {
      current: currentLabel,
      incoming: incomingLabel,
      base: hasBase ? baseLabel : null,
    },
    current,
    base,
    incoming,
  }

  const { kind, detail } = classifyConflict(partial)

  return {
    ...partial,
    kind,
    detail,
    changes: {
      current: describeChange(current, base, hasBase),
      incoming: describeChange(incoming, base, hasBase),
    },
  }
}

export function parseConflicts(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const conflicts = []
  let outsideLines = 0
  let i = 0

  while (i < lines.length) {
    const openMatch = lines[i].match(OPEN)
    if (!openMatch) {
      outsideLines += 1
      i += 1
      continue
    }

    const startLine = i
    const currentLabel = cleanLabel(openMatch[1], 'HEAD')
    const sides = { current: [], base: [], incoming: [] }
    let hasBase = false
    let baseLabel = null
    let incomingLabel = null
    let section = 'current'
    let closedAt = -1

    for (let j = startLine + 1; j < lines.length; j += 1) {
      const line = lines[j]

      if (OPEN.test(line)) {
        return fail(
          `Line ${j + 1} starts a new conflict before the one on line ${startLine + 1} has ended. Check for a missing >>>>>>> line.`,
        )
      }

      const baseMatch = line.match(BASE)
      if (baseMatch && section === 'current') {
        hasBase = true
        baseLabel = cleanLabel(baseMatch[1], 'base')
        section = 'base'
        continue
      }

      if (SEP.test(line)) {
        if (section === 'incoming') {
          return fail(
            `Line ${j + 1} has an extra ======= inside the conflict that started on line ${startLine + 1}.`,
          )
        }
        section = 'incoming'
        continue
      }

      const closeMatch = line.match(CLOSE)
      if (closeMatch) {
        if (section !== 'incoming') {
          return fail(
            `Line ${j + 1} closes the conflict with >>>>>>> before the ======= separator for the conflict on line ${startLine + 1}.`,
          )
        }
        incomingLabel = cleanLabel(closeMatch[1], 'incoming')
        closedAt = j
        break
      }

      sides[section].push(line)
    }

    if (closedAt === -1) {
      return fail(
        `The conflict starting on line ${startLine + 1} is missing its closing >>>>>>> line.`,
      )
    }

    conflicts.push(
      buildConflict({
        index: conflicts.length,
        startLine,
        endLine: closedAt,
        currentLabel,
        incomingLabel,
        baseLabel,
        hasBase,
        current: sides.current,
        base: hasBase ? sides.base : null,
        incoming: sides.incoming,
      }),
    )

    i = closedAt + 1
  }

  // A single block surrounded only by blank lines is a whole-file (add/add) conflict.
  if (conflicts.length === 1) {
    const [only] = conflicts
    const blankBefore = lines
      .slice(0, only.startLine - 1)
      .every((line) => line.trim() === '')
    const blankAfter = lines
      .slice(only.endLine)
      .every((line) => line.trim() === '')
    only.spansWholeFile = blankBefore && blankAfter
    if (only.spansWholeFile) {
      const { kind, detail } = classifyConflict(only)
      only.kind = kind
      only.detail = detail
    }
  }

  return { ok: true, conflicts, outsideLines }
}
