# Claude Code Rules

## Workflow: board, then OpenSpec

📋 **Every piece of work starts as a GitHub issue on the "farm" board** (a user project found by its title), then becomes an OpenSpec change. Status lives on the board; the plan lives in the OpenSpec change.

### Pipeline

| Stage | Board column / label | What happens | Moved by |
|---|---|---|---|
| 1. Issue | **Backlog** `stage:backlog` | Issue opened from a template. The agent posts an analysis and feasibility comment. | Board + Agent workflows, on open |
| 2. Spec | **Spec** `stage:spec` | OpenSpec change (proposal, specs, design, tasks) on its branch, draft PR. The agent reviews the plan once, answers routine open questions and asks the user only the important ones (re-run **Agent - plan review** by hand after changes). Waits for the user's approval. | Draft PR opened with `Refs #N` |
| 3. Build | **Build** `stage:build` | `/opsx:apply` on the same branch after approval. CI runs on each push. | Add `stage:build` when apply starts |
| 4. Review | **Review** `stage:review` | PR marked ready: CI green, the agent reviews once (re-run it by hand after more pushes), Claude reviews, the user merges. | PR marked ready for review |
| 5. Deploy | **Deploy** `stage:deploy` | Merge to main: frontend to GitHub Pages, backend to Render (deploy hook, only if backend changed). | PR merged into main |
| 6. Testing | **Testing** `stage:testing` | Post-deploy check (backend health, new frontend build live), then test on the live app. | Post-deploy check passes |
| 7. Done | **Done** | Issue closed once the live app works. | Issue closed |
| Hold | **Hold** `stage:hold` | Paused at any stage. Automatic moves leave it alone (also when the card is dragged to Hold). | Add `stage:hold`; add another `stage:*` label to resume |

Rules for the pipeline:

- Automated tests (lint, unit, backend, e2e) run in CI **before** merge; the Testing stage is the check on the live app after deploy.
- PRs link their issue with **`Refs #N`**, never `Fixes #N`, so the issue stays open through Deploy and Testing. Close it after the live check.
- To move an issue by hand, add its `stage:*` label (or run the Board workflow by hand). Never edit board columns directly from a cloud session; the Board workflow does it with the `PROJECT_TOKEN` secret.
- The agent (Gemini, `GEMINI_API_KEY` secret) only comments: it never pushes, labels, approves or merges.
- Small bugs and chores still get an issue; the plan can live in the issue and the PR instead of an OpenSpec change.

Flow, **one change = one branch = one PR**:

1. `/opsx:explore` (optional, chat only, no files).
1a. **Prototype first.** If the change affects any screen, form, flow or visible behaviour, update `design/prototype/myfarm-prototype.html` (and the design system file if tokens or components change) on the change's branch. Show the user what changed and get **explicit approval of the prototype** before `/opsx:propose`. Skip only for changes with no UI impact (backend-only, chores); say so when skipping.
2. `/opsx:propose` on a new branch from `origin/main` (reuse the 1a branch); commit the prototype update and the plan, and open a **draft PR** whose description starts with `Refs #N`. Proposal and specs must match the approved prototype.
3. User reviews the plan and approves (in the PR or in chat). No code before this.
4. `/opsx:apply` on the same branch (add `stage:build` to the issue); tick tasks as you go; CI runs on each push.
5. `/opsx:archive` **on the same branch once CI is green** (moves the change to `archive/`, syncs `openspec/specs/`, ticks the roadmap).
6. Mark the PR ready only after the build is done, CI is green and the change is archived (the **PR ready gate** check fails otherwise); this moves the issue to Review; the user merges once. Then delete the local branch and pull `main`. After the post-deploy check, test on the live app and close the issue.

Non-negotiables:

- The plan lives in `openspec/changes/<name>/` (proposal, specs, design, tasks). No other local PLAN/DESIGN docs.
- A change is required for user-visible or API behaviour. Small bugs and chores can go straight to a PR with the plan in its description.
- No code until the user approves the change, and no `/opsx:propose` for a UI-affecting change until the prototype is up to date and approved (step 1a).
- Explore mode never edits the prototype; the edit happens in step 1a after the user says yes.
- Big features: one change per PR-sized slice. A change that depends on an unmerged one starts after it merges.
- Branch: `claude/feature-<change-name>` from `origin/main`, ideally in its own worktree so two changes never share a working tree. The PR names the change and holds its plan, code and archive; there are no separate planning or archive PRs.
- Stage explicit paths on every commit (never `git add -A`), so a PR holds only its own files.
- Tick the roadmap and update the main specs in the same PR as the change.
- Before a PR: `npm run lint` and `npm run build` (backend: ruff, mypy, pytest).
- Delete the branch right after merge. Never force-push `main`.
- UX source of truth: `design/prototype/myfarm-prototype.html` and `design/prototype/myfarm-design-system.html`.

## Usage optimization

- Keep reasoning effort at `medium` unless the architecture is genuinely complex.
- Batch independent tool calls; reuse context already in the conversation.
- Keep commit messages and PR descriptions concise; name the OpenSpec change.
- Check for existing code to reuse before writing new code.
- When doing more than one thing at once, delegate the independent tasks (research and searches included) to subagents; keep dependent work in order.
- Every delegated task still follows the Pipeline above: a subagent never merges, approves or skips a stage, and one that writes code uses its own worktree.

## Interaction & styling

- **Don't drive the Browser** unless asked. Run `npm run build` to catch errors, but don't screenshot or navigate to verify UI unless requested.
- **Prefer Bootstrap CSS** over custom CSS. Use utility classes (`d-flex`, `btn`, `badge`) first; write custom CSS only as a last resort.
- **Angular/TypeScript coding rules:** the `angular-best-practices` skill ([`.claude/skills/angular-best-practices/SKILL.md`](.claude/skills/angular-best-practices/SKILL.md)). Load it whenever writing or reviewing frontend code.
- **Home Daily brief card:** removed from the prototype for now; do not build it until a new design is chosen.

