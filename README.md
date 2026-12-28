# ForkFix

A small docs-style website that helps beginners sync a GitHub fork and resolve merge conflicts. It runs entirely in the browser: no backend, no accounts, no Git commands are run on your behalf.

Built with **React**, **Vite** and **Tailwind CSS v4**.

## Run it locally

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build into dist/
npm run preview  # serve the production build
npm run lint     # oxlint
```

## What's inside

| Page | What it does | Main files |
| --- | --- | --- |
| **Fix a conflict** | Paste a file containing `<<<<<<<` / `=======` / `>>>>>>>` markers (optionally with a `\|\|\|\|\|\|\|` base section). See each conflict block, what your side and the incoming side changed, and the steps to finish. | `src/lib/conflict.js`, `src/components/ConflictReport.jsx`, `src/pages/ConflictPage.jsx` |
| **Check my fork** | Enter a public GitHub fork (`owner/repo` or a GitHub URL). See how many commits it is behind and ahead of upstream, which files each side changed, and which files both sides changed ("likely clashes"). | `src/lib/github.js`, `src/components/ForkReport.jsx`, `src/pages/ForkCheckPage.jsx` |
| **Sync walkthrough** | A copyable command list for syncing a fork: check remotes, add `upstream`, fetch, switch, merge, push. Change the branch name and the commands update. | `src/pages/WalkthroughPage.jsx` |

## How the pieces work

- **`src/App.jsx`** holds the layout: sticky header, desktop sidebar, mobile menu, and which page is active. Pages come from the `PAGES` list in `src/pages/index.js`.
- **Conflict parsing (`src/lib/conflict.js`)** is pure logic: text in, plain objects out.
  - It walks the text line by line and collects each block between `<<<<<<<` and `>>>>>>>`.
  - With a base section it runs a small line diff (longest common subsequence) per side to describe exactly what changed, and classifies the block (both edited, you deleted / incoming changed, both added, and so on).
  - Without a base section it still explains both sides, and the report shows the `git checkout --conflict=diff3 -- <file>` tip.
  - Malformed input returns a friendly error with a line number.
- **Fork check (`src/lib/github.js`)** calls the public GitHub REST API directly with `fetch` (no token).
  - `GET /repos/{fork}` finds the fork's parent (upstream) and default branches.
  - One compare call (`base = fork`, `head = upstream`) gives commits behind/ahead and the files upstream changed.
  - If the fork has its own commits, a second compare gives the files the fork changed. Files present in both lists are the "likely clashes".
  - Each check uses 2–3 of GitHub's 60 unauthenticated requests per hour per network. Rate-limit, 404, not-a-fork and offline errors each get a plain message.
  - "Try the sample" uses saved data from `src/lib/sampleFork.js`, so the whole report can be seen without spending a request.
- **Styling** is Tailwind utility classes only: stone off-white background, near-black text, dark orange `orange-700` (#C2410C) as the single accent, emerald for "your side" and rose for the "incoming side" in conflict reports. No gradients, glows, blur or shadows.

## Project structure

```
index.html
public/favicon.svg
src/
  main.jsx                 React entry point
  index.css                Tailwind import + base styles
  App.jsx                  layout, navigation, header, footer
  components/
    Icon.jsx               inline SVG icons
    Sidebar.jsx            grouped page links
    ConflictReport.jsx     conflict cards, side panels, next steps
    ForkReport.jsx         fork summary, clash list, file lists, sync commands
  lib/
    conflict.js            conflict marker parser + explanations
    github.js              GitHub API comparison logic
    sampleFork.js          saved sample result for the fork report
  pages/
    index.js               page registry (title, summary, nav entry)
    ConflictPage.jsx       paste box + example loaders
    ForkCheckPage.jsx      fork input + states (idle, loading, error, done)
    WalkthroughPage.jsx    copyable command list
```

## Limits worth knowing

- **Fix a conflict** handles text conflicts with standard markers. Modify/delete and binary conflicts have no markers; the page says so when it finds none.
- **Check my fork** only compares each repository's default branch, only reads public repositories, and relies on GitHub's compare API (which lists at most 300 changed files). A "likely clash" means both sides touched the same file since the merge base — Git may still merge it cleanly if the edits are in different places.
- **No token support:** if GitHub's 60 requests/hour limit for your network runs out, wait for the reset or use the sample.
- Nothing is saved: refreshing the page clears inputs and results.

## Manual test checklist

1. **Fix a conflict:** click "Load example" (the results appear only after you press "Explain this conflict"), then "with base" and press the button again. Try deleting the closing `>>>>>>>` line for an error, and pasting plain text for the "No conflict markers found" note.
2. **Check my fork:** click "Try the sample" for the clash report. Then try a live fork such as `youwannaknow/Hello-World`, a non-fork like `octocat/Hello-World`, and a full GitHub URL.
3. **Sync walkthrough:** copy a few commands, change the branch field to `master`, and check that the switch/merge/push commands update.
4. **Layout:** narrow the window below 1024px; the sidebar becomes a hamburger menu and cards stack into one column.
