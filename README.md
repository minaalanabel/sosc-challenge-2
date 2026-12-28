# ForkFix

A small docs-style website that helps beginners sync a GitHub fork and resolve merge conflicts. It runs entirely in the browser: no backend, no accounts, no Git commands are run on your behalf.

Built with **React**, **Vite** and **Tailwind CSS v4**.

## The problem

Beginners usually meet forks and conflicts at the worst possible moment: in the middle of real work, with Git refusing to continue. The things that trip people up most are:

- **"Which repo am I talking to?"** A fork has two remotes (`origin` is your fork, `upstream` is the original) and two copies of the branch. It is easy to mix up what `fetch`, `merge` and `push` each one does, or to forget that the branch might be called `master` instead of `main`.
- **"Am I even behind?"** GitHub does not plainly say how far behind a fork is, or whether syncing it will be a clean fast-forward or a fight. You often find out only after running a merge that stops halfway.
- **"What is this file full of arrows?"** When a merge conflicts, Git writes `<<<<<<<`, `=======` and `>>>>>>>` markers into the file and stops. It does not say which lines are yours, which came from upstream, what either side actually changed, or what to do after editing.
- **"I can't tell what I'm supposed to do next."** Generic tutorials explain Git in the abstract. They do not help with the specific conflicted file you are staring at or the specific fork you are trying to update.

## How ForkFix helps

ForkFix is built around those three stuck moments. Each page solves one of them and works on your real input:

| What you are stuck on | What ForkFix does | Page |
| --- | --- | --- |
| "Will my fork clash with upstream?" | Enter any public GitHub fork. ForkFix asks GitHub how the fork compares with its upstream and shows how many commits it is **behind** and **ahead**, which files upstream changed, which files you changed, and which files **both** sides changed since you split off. Those overlapping files are listed as likely clashes. | **Check my fork** |
| "Git stopped and put markers in my file." | Paste the conflicted file. ForkFix finds every conflict block, shows **your side**, the **incoming side** (and the original **base** when the file has it) next to each other, explains in plain language what each side changed and why Git stopped, then lists the exact steps and commands to finish. | **Fix a conflict** |
| "How do I sync my fork again?" | A short command list with a copy button on every command: check remotes, add `upstream`, fetch, switch, merge, push. Type your branch name once and the commands update. If the merge stops on a conflict, it links straight to the explainer. | **Sync walkthrough** |

Everything happens in your browser. Your files are parsed locally and never uploaded, and the fork check only reads public data from GitHub's API.

## What's inside

| Page | What it does | Main files |
| --- | --- | --- |
| **Fix a conflict** | Choose **merge / pull** or **rebase**, then paste a file containing `<<<<<<<` / `=======` / `>>>>>>>` markers (optionally with a `\|\|\|\|\|\|\|` base section). See each conflict block, what each side changed, and the steps and commands for that operation. | `src/lib/conflict.js`, `src/components/ConflictReport.jsx`, `src/pages/ConflictPage.jsx` |
| **Check my fork** | Enter a public GitHub fork (`owner/repo` or a GitHub URL). See how many commits it is behind and ahead of upstream, which files each side changed, and which files both sides changed ("likely clashes"). | `src/lib/github.js`, `src/components/ForkReport.jsx`, `src/pages/ForkCheckPage.jsx` |
| **Sync walkthrough** | A copyable command list for syncing a fork: check remotes, add `upstream`, fetch, switch, merge, push. Change the branch name and the commands update. | `src/pages/WalkthroughPage.jsx` |

## From downloading the code to using the tool

Follow these steps in order. You only do steps 1–4 once.

### 1. Check what you need

- **Node.js** version `20.19` or newer in the 20.x line, or `22.12` or newer (the version Vite requires). The installer includes `npm`.
- **Git** on your computer, if you want to run the commands from the walkthrough or fix a real conflict.
- A modern browser (Chrome, Edge, Firefox or Safari).
- An internet connection for **Check my fork**. The conflict explainer and walkthrough work offline once the site has loaded.

Check your versions in a terminal (Command Prompt, PowerShell, Terminal or whichever you normally use):

```bash
node --version
npm --version
```

If `node` is not recognised, install the current LTS version from <https://nodejs.org> and reopen the terminal.

### 2. Download the code

Pick one option.

**Option A — download a ZIP (no Git needed):**

1. Open the project's GitHub page in your browser.
2. Click **Code** (green button) → **Download ZIP**.
3. Extract the ZIP somewhere easy to find, for example your Desktop. You now have a folder containing `package.json` and a `src` folder.

**Option B — clone with Git:**

```bash
git clone <repository-url> forkfix
cd forkfix
```

Replace `<repository-url>` with the URL of the project's repository.

### 3. Open the project folder and install dependencies

In your terminal, move into the project folder (the one that contains `package.json`):

```bash
cd path/to/forkfix
```

Then install the packages listed in `package.json`:

```bash
npm install
```

This creates a `node_modules` folder and only needs to be done once (or after `package.json` changes).

### 4. Start the site

```bash
npm run dev
```

The terminal prints a local address, normally **http://localhost:5173**. Open it in your browser. Leave the terminal running while you use the site; press `Ctrl+C` there to stop it. If the port is already taken, Vite picks the next free one and prints it — use the address shown in your terminal.

You should now see the ForkFix header with three pages in the left sidebar: **Fix a conflict**, **Check my fork** and **Sync walkthrough**.

### 5. Use the tool

#### If Git has stopped on a conflict → **Fix a conflict**

1. In the terminal, inside your repository, find the conflicted files:

   ```bash
   git status
   ```

   They appear under **Unmerged paths**. (`git diff --name-only --diff-filter=U` prints just their names.)
2. Open one conflicted file in your editor. It contains blocks like `<<<<<<< HEAD … ======= … >>>>>>> upstream/main`.
3. Select the **whole file** and copy it.
4. In ForkFix, open **Fix a conflict** (the default page). At the top of the form, pick what Git is doing: **merge / pull** or **rebase**. During a rebase the sides are swapped: `<<<<<<< HEAD` is upstream and `>>>>>>>` is your own commit being replayed. The choice changes the labels, the explanations and the final commands.
5. Paste the text into the **Conflicted file** box. No conflict handy? Click **Load example** (or **with base**) — it fills the box with an example that matches the chosen operation, and nothing more.
6. Click **Explain this conflict**. (Nothing is analysed until you click it. Switching between merge and rebase afterwards re-explains the same text.)
7. Read each conflict card. The colours follow whose lines they are, whichever side of the marker they sit on:
   - **Green** is always your work: **Your side (current)** in a merge, or **Your commit being replayed** in a rebase (the `>>>>>>>` side).
   - **Red** is the other side: **Incoming side** in a merge, or **Upstream (rebasing onto)** in a rebase (the `<<<<<<< HEAD` side). Git calls this upstream side "ours" during a rebase, which is why the sides look swapped.
   - **Base** in grey appears when the file includes the original text, so you can see exactly what each side changed.
8. Decide the result for each block: keep your lines, take the other side's lines, or edit a mix of both by hand.
9. Go back to the file, make that edit, and delete every `<<<<<<<`, `|||||||`, `=======` and `>>>>>>>` line. Save the file.
10. Stage the resolved file and finish the operation. The report's **What to do next** card shows the commands for the mode you picked: `git commit` for a merge, `git rebase --continue` for a rebase.

    ```bash
    git add path/to/the-file
    git status          # the file should no longer be under "Unmerged paths"
    git commit          # merge / pull: finishes the merge
    # rebase instead: git rebase --continue
    ```

11. Repeat steps 1–10 for any other conflicted files.

#### If you want to know how far behind your fork is → **Check my fork**

1. Open your fork on GitHub. The URL looks like `https://github.com/<your-name>/<repo>`, so your input is `<your-name>/<repo>`.
2. In ForkFix, open **Check my fork**.
3. Type `<your-name>/<repo>` (or paste the full GitHub URL) into **Fork on GitHub** and click **Check my fork**.
   - To see the report without calling GitHub, click **Try the sample** instead.
4. Read the summary:
   - **Commits behind** — commits upstream has that your fork does not.
   - **Commits ahead** — commits in your fork that upstream does not have.
   - **Likely clashes** — files both sides changed since your histories split. These are the files most likely to conflict when you sync.
5. Scroll down to see each clash with both sides' line counts, then the full **In upstream** and **In your fork** file lists.
6. If you are behind, copy the commands under **Sync this fork** (or use the walkthrough below) to update your fork.

#### If you want to sync your fork step by step → **Sync walkthrough**

1. Open **Sync walkthrough**.
2. In **Branch to update**, type the branch you want to update (`main`, `master`, or whatever your fork uses). The commands update as you type.
3. Copy and run the commands in order inside your **local clone** of the fork:
   1. Check your remotes (`git remote -v`).
   2. Add `upstream` once (replace `OWNER/REPOSITORY` with the original repo, not your fork).
   3. Fetch upstream's commits.
   4. Switch to your branch.
   5. Merge upstream's branch into yours.
   6. Push the result to your fork.
4. If step 5 stops with a conflict, open **Fix a conflict** from the link on the page, resolve the file as described above, run `git add` and `git commit`, then run the push command.
5. Afterwards, use **Check my fork** to confirm the behind count is 0.

### 6. Optional: make a production build

Only needed if you want to host the site or share a static copy. Day-to-day use only needs `npm run dev`.

```bash
npm run build     # writes the production site to dist/
npm run preview   # serves dist/ locally so you can test it
```

### Other useful commands

```bash
npm run lint      # run oxlint over the project
npm test          # run the conflict parser tests (Node's built-in test runner)
```

## How the pieces work

- **`src/App.jsx`** holds the layout: sticky header, desktop sidebar, mobile menu, and which page is active. Pages come from the `PAGES` list in `src/pages/index.js`.
- **Conflict parsing (`src/lib/conflict.js`)** is pure logic: text in, plain objects out.
  - It walks the text line by line and collects each block between `<<<<<<<` and `>>>>>>>`.
  - With a base section it runs a small line diff (longest common subsequence) per side to describe exactly what changed, and classifies the block (both edited, you deleted / incoming changed, both added, and so on).
  - Without a base section it still explains both sides, and the report shows the `git checkout --conflict=diff3 -- <file>` tip.
  - Malformed input returns a friendly error with a line number.
  - `parseConflicts(text, { mode })` accepts `mode: 'merge'` (default) or `'rebase'`. Git writes its "ours" side between `<<<<<<<` and `=======`, and its "theirs" side between `=======` and `>>>>>>>`. In a merge, ours is your branch and theirs is what you are merging in. In a rebase, Git swaps them: ours is the upstream branch (`HEAD`) and theirs is your commit being replayed. The parser keeps the marker order (`current` = `<<<<<<<` side, `incoming` = `>>>>>>>` side) and attaches mode-specific `roles`, so labels, the "what changed" sentences, conflict kinds and the final commands all match the operation. Colours in the report follow ownership instead: green = your side, red = the other side, grey = base.
  - On the page, example buttons only fill the textarea (with examples for the selected mode); the analysis runs when **Explain this conflict** is pressed. Switching the merge/rebase choice re-runs the parser on text that has already been submitted.
  - `src/lib/conflict.test.js` covers both modes, delete-vs-change wording, whole-file conflicts, CRLF input, malformed markers and the mode fallback.
- **Fork check (`src/lib/github.js`)** calls the public GitHub REST API directly with `fetch` (no token).
  - `GET /repos/{fork}` finds the fork's parent (upstream) and default branches.
  - One compare call (`base = fork`, `head = upstream`) gives commits behind/ahead and the files upstream changed.
  - If the fork has its own commits, a second compare gives the files the fork changed. Files present in both lists are the "likely clashes".
  - Each check uses 2–3 of GitHub's 60 unauthenticated requests per hour per network. Rate-limit, 404, not-a-fork and offline errors each get a plain message.
  - "Try the sample" uses saved data from `src/lib/sampleFork.js`, so the whole report can be seen without spending a request.
- **Sync walkthrough (`src/pages/WalkthroughPage.jsx`)** builds its command list from one branch-name state value. Each step copies its command with the Clipboard API and briefly shows "Copied".
- **Styling** is Tailwind utility classes only: stone off-white background, near-black text, dark orange `orange-700` (#C2410C) as the single accent, emerald for your side and rose for the other side in conflict reports (whichever marker side each one lands on). No gradients, glows, blur or shadows.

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
    conflict.js            conflict marker parser + explanations (merge and rebase)
    conflict.test.js       parser tests (node --test)
    github.js              GitHub API comparison logic
    sampleFork.js          saved sample result for the fork report
  pages/
    index.js               page registry (title, summary, nav entry)
    ConflictPage.jsx       paste box + example loaders
    ForkCheckPage.jsx      fork input + states (idle, loading, error, done)
    WalkthroughPage.jsx    copyable command list
```

## Limits worth knowing

- **Fix a conflict** handles text conflicts with standard markers. Markers alone do not say whether Git is merging or rebasing, so pick **merge / pull** or **rebase** yourself. Modify/delete and binary conflicts have no markers; the page says so when it finds none.
- **Check my fork** only compares each repository's default branch, only reads public repositories, and relies on GitHub's compare API (which lists at most 300 changed files). A "likely clash" means both sides touched the same file since the merge base — Git may still merge it cleanly if the edits are in different places.
- **No token support:** if GitHub's 60 requests/hour limit for your network runs out, wait for the reset or use the sample.
- Nothing is saved: refreshing the page clears inputs and results.

## Troubleshooting

- **`node` or `npm` is not recognised:** Node.js is not installed (or the terminal was opened before installing it). Install the LTS version from <https://nodejs.org> and reopen the terminal.
- **`npm install` or `npm run dev` fails with an engine or syntax error:** your Node.js version is too old. Run `node --version`; it must be `20.19+` or `22.12+`.
- **Port 5173 is already in use:** Vite will pick another port and print it, or run `npm run dev -- --port 5174`.
- **"Copy" does nothing:** clipboard access can be blocked by browser settings or on a non-local address. Select the command text and copy it manually; copy buttons work on `http://localhost`.
- **Check my fork says the public API limit is used up:** GitHub allows 60 unauthenticated requests per hour per network and each check uses 2–3. Wait for the reset (shown as `x-ratelimit-reset` in GitHub's response) or click **Try the sample**.
- **Check my fork says the repository is not a fork:** enter the fork (for example `your-name/project`), not the original upstream repository.

## Manual test checklist

1. **Fix a conflict:** click "Load example" — the box fills but no result appears until you press "Explain this conflict". Press it, then switch to **rebase** and confirm the panels and "What to do next" change to upstream / your commit / `git rebase --continue`. Try "with base" in both modes. Delete the closing `>>>>>>>` line for an error, and paste plain text for the "No conflict markers found" note. Run `npm test` for the parser tests.
2. **Check my fork:** click "Try the sample" for the clash report. Then try a live fork such as `youwannaknow/Hello-World` (behind only), a non-fork like `octocat/Hello-World`, and a full GitHub URL.
3. **Sync walkthrough:** copy a few commands, change the branch field to `master`, and check that the switch/merge/push commands update.
4. **Layout:** narrow the window below 1024px; the sidebar becomes a hamburger menu and cards stack into one column.
