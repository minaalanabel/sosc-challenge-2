// Compares a public GitHub fork with its upstream using GitHub's REST API.
// No login or token: three requests at most per check (see the end of checkFork).

const API = 'https://api.github.com'

// Accepts "owner/repo", "github.com/owner/repo" or a full GitHub URL.
export function parseRepoInput(raw) {
  let value = raw.trim()
  value = value.replace(/^https?:\/\//i, '')
  value = value.replace(/^(www\.)?github\.com\//i, '')
  value = value.replace(/[?#].*$/, '')
  value = value.replace(/\/+$/, '')
  value = value.replace(/\.git$/i, '')

  const parts = value.split('/')
  if (parts.length !== 2) {
    return {
      ok: false,
      error:
        'Enter a repository as owner/repo, like octocat/Hello-World, or paste its GitHub URL.',
    }
  }

  const [owner, repo] = parts
  if (!/^[A-Za-z0-9-]+$/.test(owner) || !/^[A-Za-z0-9._-]+$/.test(repo)) {
    return {
      ok: false,
      error:
        'That does not look like a GitHub repository. Use owner/repo, like octocat/Hello-World.',
    }
  }

  return { ok: true, owner, repo }
}

async function githubGet(path, notFoundMessage) {
  let response
  try {
    response = await fetch(`${API}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
  } catch {
    throw new Error(
      'Could not reach GitHub. Check your internet connection and try again.',
    )
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        notFoundMessage ?? 'GitHub could not find that repository or branch.',
      )
    }
    if (
      response.status === 403 &&
      response.headers.get('x-ratelimit-remaining') === '0'
    ) {
      throw new Error(
        "GitHub's public API limit (60 requests per hour) is used up for this network. Wait a little, then try again, or use the sample above.",
      )
    }
    let message = ''
    try {
      const data = await response.json()
      message = data.message ?? ''
    } catch {
      // Ignore bodies that are not JSON and use the generic message below.
    }
    throw new Error(
      message
        ? `GitHub said: ${message}`
        : `GitHub request failed (HTTP ${response.status}).`,
    )
  }

  return response.json()
}

function normalizeFiles(files) {
  return (files ?? []).map((file) => ({
    filename: file.filename,
    status: file.status,
    additions: file.additions ?? 0,
    deletions: file.deletions ?? 0,
    changes: file.changes ?? 0,
  }))
}

// Returns { ok: true, ...report } or { ok: false, error }.
export async function checkFork(rawInput) {
  const parsed = parseRepoInput(rawInput)
  if (!parsed.ok) return parsed

  const { owner, repo } = parsed

  try {
    const info = await githubGet(
      `/repos/${owner}/${repo}`,
      `We could not find a public repository called ${owner}/${repo}. Check the spelling — private repositories cannot be checked here.`,
    )

    if (!info.fork || !info.parent) {
      return {
        ok: false,
        error: `${info.full_name} is not a fork, so it has no upstream to compare with. Enter the fork you want to check, like your-username/${info.name}.`,
      }
    }

    const upstream = info.parent
    const forkBranch = info.default_branch
    const upstreamBranch = upstream.default_branch
    const forkRef = `${encodeURIComponent(info.owner.login)}:${encodeURIComponent(forkBranch)}`
    const upstreamRef = encodeURIComponent(upstreamBranch)
    const compareHelp =
      'GitHub could not compare these branches. One of them may be empty, or the fork may not share history with upstream.'
    const compareBase = `/repos/${upstream.full_name}/compare`

    // Compare base = fork with head = upstream, inside the upstream repo.
    // "ahead_by" counts commits the head (upstream) has that the base (fork) lacks:
    //   ahead_by  = commits in upstream that the fork lacks  -> how far behind the fork is
    //   behind_by = commits in the fork that upstream lacks  -> how far ahead the fork is
    //   files     = files changed by the upstream-only commits
    const upstreamChanges = await githubGet(
      `${compareBase}/${forkRef}...${upstreamRef}`,
      compareHelp,
    )

    const behindBy = upstreamChanges.ahead_by ?? 0
    const aheadBy = upstreamChanges.behind_by ?? 0
    const upstreamFiles = normalizeFiles(upstreamChanges.files)

    // Only look up the fork's own changed files when it actually has commits
    // of its own. Otherwise there can be no clash, and skipping saves a request.
    let forkFiles = []
    if (aheadBy > 0) {
      // Compare upstream (base) against the fork (head) the usual way round:
      //   ahead_by  = commits in the fork that upstream lacks -> how far ahead
      //   files     = files changed by those fork-only commits
      const forkChanges = await githubGet(
        `${compareBase}/${upstreamRef}...${forkRef}`,
        compareHelp,
      )
      forkFiles = normalizeFiles(forkChanges.files)
    }

    // A likely clash is a file that both sides changed since the histories split.
    const forkByFile = new Map(forkFiles.map((file) => [file.filename, file]))
    const clashes = upstreamFiles
      .filter((file) => forkByFile.has(file.filename))
      .map((file) => ({
        filename: file.filename,
        upstream: file,
        fork: forkByFile.get(file.filename),
      }))

    return {
      ok: true,
      fork: {
        fullName: info.full_name,
        owner: info.owner.login,
        branch: forkBranch,
        url: info.html_url,
      },
      upstream: {
        fullName: upstream.full_name,
        branch: upstreamBranch,
        url: upstream.html_url,
      },
      behindBy,
      aheadBy,
      mergeBaseSha: upstreamChanges.merge_base_commit?.sha ?? null,
      upstreamFiles,
      forkFiles,
      clashes,
      truncated: upstreamFiles.length >= 300 || forkFiles.length >= 300,
    }
  } catch (error) {
    return {
      ok: false,
      error: error.message || 'Something went wrong while checking this fork.',
    }
  }
}
