# Smart Task Manager

## Overview
Single-page Smart Task Manager built with vanilla JS and Tailwind (hybrid @apply). Local persistence via localstorage.

## Features
- Add / remove / complete tasks
- Priority and deadline
- Search, filter, sort
- Expand/collapse long tasks
- Progress bar

## Tech
- HTML, Vanilla JS
- Tailwind CSS (v3 - built via PostCSS)
- Git + GitHub + GitHub Actions (CI)

## Local Setup
```bash
# install deps
npm install

# dev build (tailwind watch)
npm run dev

# open index.html in browser (or use Live Server)
```

## Git Branch Workflow

We follow a professional Git branching strategy:

- **main** → production-ready, stable code (protected)
- **dev** → active integration branch (daily integration & testing)
- **feature/** → short-lived branches for new features (merge → dev)
- **fix/** → short-lived branches for bug fixes (merge → dev)
- **hotfix/** → urgent production fixes (merge → main)

**Developer rules:**
1. Start every change from the `dev` branch: `git checkout dev && git pull origin dev`.
2. Create a feature/fix branch: `git checkout -b feature/short-description` or `git checkout -b fix/short-description`.
3. Make focused commits with Conventional Commit style (e.g. `feat:`, `fix:`, `chore:`).
4. Push your branch: `git push -u origin feature/short-description`.
5. Open a Pull Request (PR) to merge your branch into `dev`.
6. Request at least one reviewer, wait for CI checks to pass and for approval.
7. Once approved, merge the PR into `dev` (Squash & Merge recommended for cleanner history).
8. When `dev` is stable and tested, open a PR from `dev` → `main` to release. `main` merges require CI green + at least one approver.
Tag releases on `main` (e.g., `v1.2.0`) after merge.

**Notes:**
- Do **not** commit directly to `dev` or `main`. Use PRs.
- Keep branches short-lived and focused on a single change.
- Use meaningful commit messages: `feat: add expand/collapse for task details`.