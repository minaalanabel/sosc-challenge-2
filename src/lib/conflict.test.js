import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseConflicts } from './conflict.js'

// Small helper so multi-line fixtures stay easy to read.
const lines = (...rows) => rows.join('\n')

test('merge: reads a conflict block, its labels, line numbers and sides', () => {
  const text = lines(
    'const a = 1',
    '<<<<<<< HEAD',
    'const b = 2',
    '=======',
    'const b = 3',
    '>>>>>>> upstream/main',
    'const c = 1',
  )

  const result = parseConflicts(text)

  assert.equal(result.ok, true)
  assert.equal(result.mode, 'merge')
  assert.equal(result.outsideLines, 2)
  assert.equal(result.conflicts.length, 1)

  const [conflict] = result.conflicts
  assert.equal(conflict.id, 1)
  assert.equal(conflict.startLine, 2)
  assert.equal(conflict.endLine, 6)
  assert.equal(conflict.spansWholeFile, false)
  assert.equal(conflict.hasBase, false)
  assert.deepEqual(conflict.labels, {
    current: 'HEAD',
    incoming: 'upstream/main',
    base: null,
  })
  assert.deepEqual(conflict.current, ['const b = 2'])
  assert.deepEqual(conflict.incoming, ['const b = 3'])
  assert.equal(conflict.base, null)
  assert.equal(conflict.kind, 'Both changed the same lines')
  assert.match(conflict.detail, /Your side and the incoming side/)
  assert.equal(conflict.changes.current, 'has 1 line: “const b = 2”')
  assert.equal(conflict.changes.incoming, 'has 1 line: “const b = 3”')
  assert.equal(conflict.roles.current.title, 'Your side (current)')
  assert.equal(conflict.roles.incoming.title, 'Incoming side')
})

test('merge: a base (diff3) section explains exactly what each side changed', () => {
  const text = lines(
    '<<<<<<< HEAD',
    'const PORT = 3000',
    '||||||| merged common ancestors',
    'const PORT = 5000',
    '=======',
    'const PORT = 8080',
    '>>>>>>> upstream/main',
  )

  const [conflict] = parseConflicts(text).conflicts

  assert.equal(conflict.hasBase, true)
  assert.deepEqual(conflict.labels, {
    current: 'HEAD',
    incoming: 'upstream/main',
    base: 'merged common ancestors',
  })
  assert.deepEqual(conflict.base, ['const PORT = 5000'])
  assert.equal(conflict.kind, 'Both changed the same lines')
  assert.equal(
    conflict.changes.current,
    'replaced “const PORT = 5000” with “const PORT = 3000”',
  )
  assert.equal(
    conflict.changes.incoming,
    'replaced “const PORT = 5000” with “const PORT = 8080”',
  )
})

test('rebase: the top side is upstream and the bottom side is your commit', () => {
  const text = lines(
    '<<<<<<< HEAD',
    'const PORT = 8080',
    '||||||| parent of 3f9c2a1 (Use local dev settings)',
    'const PORT = 5000',
    '=======',
    'const PORT = 3000',
    '>>>>>>> 3f9c2a1 (Use local dev settings)',
  )

  const [merge] = parseConflicts(text).conflicts
  const [rebase] = parseConflicts(text, { mode: 'rebase' }).conflicts

  // Merge labels
  assert.equal(merge.mode, 'merge')
  assert.equal(merge.roles.current.title, 'Your side (current)')
  assert.equal(merge.roles.incoming.title, 'Incoming side')
  assert.equal(
    merge.changes.current,
    'replaced “const PORT = 5000” with “const PORT = 8080”',
  )
  assert.equal(
    merge.changes.incoming,
    'replaced “const PORT = 5000” with “const PORT = 3000”',
  )

  // Rebase labels keep the same marker order but swap who each side is.
  assert.equal(rebase.mode, 'rebase')
  assert.deepEqual(rebase.current, ['const PORT = 8080'])
  assert.deepEqual(rebase.incoming, ['const PORT = 3000'])
  assert.equal(rebase.roles.current.title, 'Upstream (rebasing onto)')
  assert.equal(rebase.roles.incoming.title, 'Your commit being replayed')
  assert.equal(
    rebase.detail,
    'Upstream and your commit edited the same original lines differently. Compare each side against the base, then keep whichever version (or a mix of both) is right.',
  )
})

test('rebase: delete vs change explanations name the right actor in both modes', () => {
  // Top side deleted the base lines; bottom side changed them.
  const currentDeleted = lines(
    '<<<<<<< HEAD',
    '||||||| base',
    'old line',
    '=======',
    'new line',
    '>>>>>>> 3f9c2a1 (my change)',
  )

  const mergeTopDeleted = parseConflicts(currentDeleted).conflicts[0]
  assert.equal(mergeTopDeleted.kind, 'You deleted, incoming changed')
  assert.equal(
    mergeTopDeleted.detail,
    'Your side removed the original lines, while the incoming side changed them. Decide whether the deletion should win or the change should survive.',
  )

  const rebaseTopDeleted = parseConflicts(currentDeleted, {
    mode: 'rebase',
  }).conflicts[0]
  assert.equal(rebaseTopDeleted.kind, 'Upstream deleted, your commit changed')
  assert.equal(
    rebaseTopDeleted.detail,
    'Upstream removed the original lines, while your commit changed them. Decide whether the deletion should win or the change should survive.',
  )

  // Bottom side deleted the base lines; top side changed them.
  const incomingDeleted = lines(
    '<<<<<<< HEAD',
    "app.get('/health', (req, res) => res.send('ok'))",
    '||||||| merged common ancestors',
    "app.get('/status', (req, res) => res.json({ ok: true }))",
    '=======',
    '>>>>>>> upstream/main',
  )

  const mergeIncomingDeleted = parseConflicts(incomingDeleted).conflicts[0]
  assert.equal(mergeIncomingDeleted.kind, 'Incoming deleted, you changed')
  assert.equal(
    mergeIncomingDeleted.detail,
    'The incoming side removed the original lines, while your side changed them. Decide whether the deletion should win or the change should survive.',
  )

  const rebaseIncomingDeleted = parseConflicts(incomingDeleted, {
    mode: 'rebase',
  }).conflicts[0]
  assert.equal(
    rebaseIncomingDeleted.kind,
    'Your commit deleted, upstream changed',
  )
  assert.equal(
    rebaseIncomingDeleted.detail,
    'Your commit removed the original lines, while upstream changed them. Decide whether the deletion should win or the change should survive.',
  )
})

test('rebase: both-added blocks use the mode-specific side names', () => {
  const text = lines(
    '<<<<<<< HEAD',
    'upstream line',
    '||||||| base',
    '=======',
    'my line',
    '>>>>>>> 3f9c2a1 (my change)',
  )

  const [rebase] = parseConflicts(text, { mode: 'rebase' }).conflicts

  assert.equal(rebase.hasBase, true)
  assert.deepEqual(rebase.base, [])
  assert.equal(rebase.kind, 'Both added lines here')
  assert.equal(
    rebase.detail,
    'Upstream and your commit both added new lines in the same place. Git does not know which addition you want, or in what order they should go.',
  )
  assert.equal(rebase.changes.current, 'added 1 line: “upstream line”')
  assert.equal(rebase.changes.incoming, 'added 1 line: “my line”')
})

test('whole-file conflicts are detected even with a trailing newline', () => {
  const text =
    lines(
      '<<<<<<< HEAD',
      'export const a = 1',
      '=======',
      'export const a = 2',
      '>>>>>>> feature/config',
    ) + '\n'

  const [merge] = parseConflicts(text).conflicts
  assert.equal(merge.spansWholeFile, true)
  assert.equal(merge.kind, 'Both added the file')
  assert.match(merge.detail, /Your side and the incoming side both created/)

  const [rebase] = parseConflicts(text, { mode: 'rebase' }).conflicts
  assert.equal(rebase.spansWholeFile, true)
  assert.equal(rebase.kind, 'Both added the file')
  assert.match(rebase.detail, /Upstream and your commit both created/)

  // Any real content outside the block means it is not a whole-file conflict.
  const withContent = parseConflicts(`// header\n${text}`).conflicts[0]
  assert.equal(withContent.spansWholeFile, false)
  assert.equal(withContent.kind, 'Both changed the same lines')
})

test('CRLF line endings are normalised before parsing', () => {
  const text = lines(
    '<<<<<<< HEAD',
    'const b = 2',
    '=======',
    'const b = 3',
    '>>>>>>> upstream/main',
  ).replace(/\n/g, '\r\n')

  const result = parseConflicts(text)

  assert.equal(result.ok, true)
  assert.deepEqual(result.conflicts[0].current, ['const b = 2'])
  assert.deepEqual(result.conflicts[0].incoming, ['const b = 3'])
})

test('malformed markers return a helpful error instead of a report', () => {
  const noMarkers = parseConflicts('just some text\nwithout conflicts')
  assert.equal(noMarkers.ok, true)
  assert.deepEqual(noMarkers.conflicts, [])

  const missingClose = parseConflicts(
    lines('<<<<<<< HEAD', 'a', '=======', 'b'),
  )
  assert.equal(missingClose.ok, false)
  assert.match(
    missingClose.error,
    /conflict starting on line 1 is missing its closing >>>>>>> line/,
  )

  const missingSeparator = parseConflicts(
    lines('<<<<<<< HEAD', 'a', '>>>>>>> main'),
  )
  assert.equal(missingSeparator.ok, false)
  assert.match(
    missingSeparator.error,
    /Line 3 closes the conflict with >>>>>>> before the ======= separator/,
  )

  const nestedOpen = parseConflicts(
    lines('<<<<<<< HEAD', '<<<<<<< HEAD', '=======', '>>>>>>> main'),
  )
  assert.equal(nestedOpen.ok, false)
  assert.match(
    nestedOpen.error,
    /Line 2 starts a new conflict before the one on line 1 has ended/,
  )

  const extraSeparator = parseConflicts(
    lines('<<<<<<< HEAD', 'a', '=======', 'b', '=======', 'c', '>>>>>>> main'),
  )
  assert.equal(extraSeparator.ok, false)
  assert.match(
    extraSeparator.error,
    /Line 5 has an extra ======= inside the conflict that started on line 1/,
  )
})

test('an unknown mode falls back to merge labels', () => {
  const text = lines('<<<<<<< HEAD', 'a', '=======', 'b', '>>>>>>> main')

  const result = parseConflicts(text, { mode: 'cherry-pick' })

  assert.equal(result.mode, 'merge')
  assert.equal(result.conflicts[0].roles.current.title, 'Your side (current)')
})
