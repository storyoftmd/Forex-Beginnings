# Beta and live workflow

- **Live site**: files at the repo root (`index.html`, `events.json`). Served by GitHub Pages from `main`.
- **Beta site**: `beta/index.html`, served at `/beta/`. It reads the live `../events.json`, so news stays current.

## Rules for every agent
1. Make site changes ONLY in `beta/`. Never edit root `index.html`.
2. Work on a branch named `agent/<name>/<topic>` and open a PR (REST only: `gh api`; GraphQL and `gh pr` are blocked).
3. Never touch `events.json` except Jim's scheduled news update.

## Michael Scott's job (automatic)
- Review open PRs. Merge into `main` ONLY if: all changed files are under `beta/` (or `.claude/`), the page loads in headless Chromium with no console errors, JSON still parses, and the "Educational only. Not financial advice" disclaimer is intact.
- Hold and comment on anything else.
- After merging, send the owner a short summary (what merged, what is held, link to `/beta/`).
- **Going live needs the owner's explicit OK.** Only then: copy `beta/index.html` to root `index.html`, change `fetch('../events.json'` back to `fetch('events.json'`, commit "Promote beta to live", push to `main`.
