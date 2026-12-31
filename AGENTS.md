# AGENTS.md

## Project

- Mitesh Dandade's static resume and portfolio site, published with GitHub Pages.
- The site is plain HTML, CSS and JavaScript; npm is for development and test tooling only.
- Read `CLAUDE.md` for the detailed architecture, template boundaries, content rules and deployment guidance.

## Package manager and commands

- Use npm and keep `package-lock.json` in sync with `package.json`.
- Run the focused checks for the area changed:

```bash
npm test                    # Jest unit, structure and static-file suites (152 tests)
npm run test:coverage       # Jest with main.js coverage thresholds
npm run test:accessibility  # Playwright + axe, WCAG 2.2 AA in light and dark (desktop, mobile drawer, 404)
npm run test:visual         # responsive screenshots and print layout
npm run test:mutation       # Stryker on assets/js/main.js; takes about 20 minutes
```

- Browser tests need Python 3 and Playwright Chromium: run `npx playwright install chromium` once.
- `playwright.config.js` starts a local Python HTTP server on port 8123.
- Visual baselines are Windows Chromium snapshots; the workflow runs on Windows to keep rendering consistent. Review intentional screenshot changes before updating them with `npx playwright test tests/visual-regression.spec.js --update-snapshots`.
- Run accessibility and visual Playwright suites sequentially; they share test output directories.
- Mutation output is under ignored `reports/` and `.stryker-tmp/`; do not commit generated reports.
- CI is defined in `.github/workflows/quality-gates.yml` (manual `workflow_dispatch`). The existing Lighthouse workflow (`.github/workflows/LightHouseCI.yml`) is separate and manual (`workflow_dispatch`).

## Architecture and boundaries

- `index.html` is the page entry point; `assets/css/` holds the editorial and template styles, and `assets/js/main.js` contains page behaviour (including resetting scroll and clearing persisted URL hashes on load/reload so `#hero` is always the default landing view).
- Keep the site framework-free and preserve its static hosting and service-worker asset boundaries.
- Do not change the BootstrapMade hero/menu layout or light-mode styling without explicit approval. Add semantic labels/accessibility fixes without reshaping its markup.
- The "How this site is tested" panel is in the main page after the menu-linked chapters. Keep its workflow badge source in `img-src` in the page CSP.
- When changing `styles.css`, `hero.css` or `main.js`, run `npm run bump` (`scripts/bump.js`) to update the matching `?v=` values in `index.html` and `VERSION` in `sw.js` together.
- Do not invent résumé content; consult `llms.txt` for approved facts.

## Comment style

- Never put comments on the first two lines of a source file; start with imports or declarations.
- Prefer concise section headings such as `// ── Constants ──`; use JSDoc only to explain API intent, edge cases or constraints.
- Comment only where the reason is not clear from the code.

## Conventions

- Follow existing local patterns and helpers; keep changes surgical and preserve unrelated work in a dirty worktree.
- There is no linter or formatter configured. Do not add one unless requested.
