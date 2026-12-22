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

## Data check
Run `node .claude/validate-events.js` before any PR touching events.json or the event types in `beta/index.html`. It checks that the file parses, ids are unique, times are ISO with offsets, and only known type codes are used.

## Promote beta to live checklist (owner OK required)
- [ ] `node .claude/validate-events.js` prints OK
- [ ] `diff beta/index.html index.html` reviewed; only intended changes
- [ ] Disclaimer "Educational only. Not financial advice" intact
- [ ] Copy beta/index.html to index.html, then change `fetch('../events.json'` to `fetch('events.json'`
- [ ] Test at 390px wide and at desktop: no console errors, charts draw, "Updated" time visible
- [ ] Test with events.json blocked/empty/stalled: page still usable, no blank charts (a stalled request gives up after 8s and shows the saved copy)
- [ ] Commit "Promote beta to live" and push to main
