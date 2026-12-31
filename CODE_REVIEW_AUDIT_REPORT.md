# Code Review, Security, Quality & Production-Readiness Audit Report — MyResume

**Repository:** `Mitesh411/MyResume` (`d:\delete\ResumeTest\MyResume`)  
**Audited Revision:** Branch `Version-30`, commit `0ee07cc6b539d0d647ef368d65d0a142a6a679b7` (clean working tree)  
**Remote Default Branch Note:** `origin/master` is at `005cc1a` (diverged: 6 commits ahead of `HEAD`, including Dependabot PR #47 fixing `cross-spawn` and commit `7d9eb15` removing `push`/`pull_request` triggers from `quality-gates.yml`; `HEAD` is 1 commit ahead with `0ee07cc`). Local `master` is 11 commits behind `HEAD` at `b4d4571`.  
**Audit Date:** 2026-12-14  
**Primary Reference Documents:** `ROADMAP.md`, `PRD.md`, and git history of `ROADMAP.md` (`694fc46` → `85db8bd`)  
**Scope Clarification:** The original audit prompt referenced `bugmagnet_ai_product_roadmap.md`, which does not exist in this repository. Per owner confirmation, this audit evaluates the **MyResume** repository against all 5 struck-through items in `ROADMAP.md` (`2.3`, `2.4`, `2.6`, `2.13`, `5.1`) plus all 17 previously shipped roadmap items documented in `PRD.md` and git history (22 completed/shipped items total), and includes full execution of Jest, Playwright accessibility, Playwright visual regression, `npm audit`, browser diagnostics, and Stryker mutation testing.  
**Audit Policy:** Read-only inspection and non-destructive verification; zero application source files were modified.

---

## A. Executive Summary

### Overall Project Health
**MyResume** is a well-crafted, framework-free static resume and portfolio site (HTML, CSS, vanilla JS) hosted on GitHub Pages with an optional nginx Docker container. The core architecture is disciplined: zero runtime npm dependencies, zero `innerHTML` usage in application code (`assets/js/main.js`), strong static structural tests (`150` Jest tests), a thoughtful `<meta>` Content Security Policy, offline PWA support, and a clean one-page A4 print layout.

However, independent source review and live Chromium testing uncovered **concrete defects masked by gaps in the current test gates**, container hardening issues in the Docker deployment path, significant mutation-testing timeout inflation, and branch/documentation drift.

| Assessment Area | Rating | Summary |
|---|---|---|
| **Code Quality** | **Good (7.5/10)** | Clean vanilla JS and semantic CSS tokens, but lacks automated linting/formatting, carries inherited template CSS defects (`outline: none !important`, invalid `transition-delay: 0`, 992–1199px breakpoint collision), violates its own `AGENTS.md` comment rules in 10 files, and has documentation/metric drift. |
| **Security** | **Moderate Risk (7.0/10)** | Static GitHub Pages runtime surface is well-hardened (zero CSP errors on page load, zero secrets in repo or git history). However, the **Docker image** exposes `playwright.config.js`, dotfiles, and local Playwright artifacts if present, lacks HTTP security headers (`frame-ancestors`, `X-Content-Type-Options`, `server_tokens off`), `LightHouseCI.yml` omits least-privilege `permissions`, and `Version-30` carries 24 `npm audit` devDependency advisories (1 Critical `cross-spawn` already patched on `origin/master`, 1 High `ws`, 22 Moderate). |
| **Performance** | **Fair (6.5/10)** | Zero framework overhead (~284 KB local initial payload), but hindered by 6 Google Font families including 28 legacy CSS v1 font faces loaded **without `display=swap`**, unoptimized 2400×1600 JPEG hero without preload/WebP/AVIF, oversized 600×600 PNG badges rendered at 96×96, 40.7 KB of AOS loaded for one hero animation, unthrottled scroll layout reads, and no nginx gzip/asset cache headers. |
| **Testing & QA** | **Mixed (7.0/10)** | All 4 configured suites pass (`150/150` Jest, `2/2` axe, `7/7` visual, `99.53%` Stryker), **but three major false-confidence blind spots exist**: (1) `tests/accessibility.spec.js` skips `[data-reveal]` elements at `opacity: 0` and mobile widths, missing **12 real WCAG 2.2 AA `color-contrast` violations**; (2) `tests/visual-regression.spec.js` omits `fullPage: true`, leaving `#about`–`#contact` and footer uncovered; (3) **135 of 427 Stryker mutants (31.6%) timed out** on non-looping code and were counted as killed, inflating the reported 99.53% mutation score. |
| **Production Readiness** | **Conditional** | **GitHub Pages:** Conditionally ready after fixing P1 accessibility contrast failures, no-JS hero invisibility, malformed hash crash, and stale testing-panel metrics. **Docker Container:** Not ready for public production deployment until `.dockerignore`, multi-layer `COPY`, and `docker/nginx.conf` security headers are fixed. |

---

## B. Project Overview

### Technology Stack
- **Runtime Application:** Static HTML5 (`index.html`, `404.html`), Vanilla CSS3 (`assets/css/styles.css`, `assets/css/hero.css`), Vanilla ES2020+ JavaScript (`assets/js/main.js`, `sw.js`), Web App Manifest (`manifest.webmanifest`), Schema.org JSON-LD, XML Sitemap (`sitemap.xml`), `robots.txt`, `llms.txt`.
- **Vendored Client Libraries:** `AOS` (`assets/vendor/aos/aos.js`, `aos.css`), `Typed.js v2.0.12` (`assets/vendor/typed.js/typed.min.js`).
- **Hosting & Containerization:** GitHub Pages (from `master`); Docker (`nginx:1.31.3-alpine3.24-slim` + `docker/nginx.conf`).
- **Testing & CI Tooling (dev-only):** Node.js 24, Jest `30.5.2` + `jest-environment-jsdom`, Playwright `1.65.1`, `@axe-core/playwright` `4.14.1`, Stryker `10.0.0` (`@stryker-mutator/core` + `jest-runner`), Python 3 (`http.server` for Playwright), GitHub Actions (`quality-gates.yml`, `LightHouseCI.yml`).
- **Backend / Database / Auth:** None (static single-page site; contact form composes a `mailto:` URI; cookieless analytics beacons directly to GoatCounter).

### Architecture Overview
```
index.html (68.4 KB, single-page entry + inline SVG sprite + JSON-LD + <meta> CSP + head theme script)
 ├── assets/css/styles.css  (34.4 KB: editorial tokens, light/dark themes, 12-col grid, components, @media print)
 ├── assets/css/hero.css    (11.2 KB: BootstrapMade template hero/side-menu + dark token overrides)
 ├── assets/vendor/aos/     (40.7 KB: CSS + JS used solely for #hero .container zoom-in)
 ├── assets/vendor/typed.js (11.8 KB: hero name typing loop across English/Hindi/Gujarati)
 ├── assets/js/main.js      (15.1 KB: single IIFE — theme, menu/scroll-spy, Typed/AOS, reveal IO, clock, year,
 │                            portfolio filters, tool cloud, GoatCounter beacons, copy-email/toast, form validation, SW reg)
 ├── sw.js                  (2.8 KB: precache + network-first navigations + SWR same-origin/Google Fonts)
 └── 404.html               (9.5 KB: self-contained error page with inline CSS, hashed CSP, dynamic base-path script)
```

### Major Application Modules & File Coverage
Every tracked source, configuration, workflow, test, and documentation file in the repository was inspected in full (`0` files skipped):
- **Core Pages & Metadata:** `index.html` (901 lines), `404.html` (234 lines), `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `llms.txt`
- **Styles & Scripts:** `assets/css/styles.css` (1,804 lines), `assets/css/hero.css` (473 lines), `assets/js/main.js` (396 lines), `sw.js` (88 lines)
- **Vendor & Media Assets:** `assets/vendor/aos/{aos.css,aos.js}`, `assets/vendor/typed.js/typed.min.js`, `assets/img/favicon.svg`, plus dimension/byte inspection of all PNG/JPG/AVIF assets and visual inspection of Playwright baseline snapshots
- **Container & CI:** `Dockerfile`, `docker/nginx.conf`, `.dockerignore`, `.gitignore`, `.github/workflows/quality-gates.yml`, `.github/workflows/LightHouseCI.yml`
- **Test Suites & Configs:** `package.json`, `package-lock.json` (via `npm audit`/`outdated`), `jest.config.js`, `playwright.config.js`, `stryker.config.json`, `tests/helpers.js`, `tests/index.html.test.js`, `tests/main.test.js`, `tests/static-files.test.js`, `tests/accessibility.spec.js`, `tests/visual-regression.spec.js`
- **Documentation:** `AGENTS.md`, `CLAUDE.md`, `README.md`, `DEPLOY.md`, `ROADMAP.md`, `PRD.md`

### Important Dependencies
| Category | Package / Image | Version | Role | Notes |
|---|---|---|---|---|
| Vendored JS/CSS | `typed.js` | `2.0.12` | Hero name typing | Uses `innerHTML` by default (`contentType: "html"`); broken `typed.min.js.map` reference |
| Vendored JS/CSS | `aos` | `2.x` (unversioned header) | Single hero zoom-in | 40.7 KB total; causes invisible hero when JS is disabled |
| Container Base | `nginx` | `1.31.3-alpine3.24-slim` | Static HTTP server | Pinned by tag (not digest); runs as root |
| Dev Test Runner | `jest` / `jest-environment-jsdom` | `30.5.2` | Unit & structural tests | Transitive moderate advisories (`minimatch`/`glob`) |
| Dev Browser Test | `@playwright/test` | `1.65.1` | Accessibility & visual tests | Outdated (latest `1.66.0`) |
| Dev A11y | `@axe-core/playwright` | `4.14.1` | WCAG 2.2 AA scanning | Up to date |
| Dev Mutation | `@stryker-mutator/core` & `jest-runner` | `10.0.0` | Mutation testing on `main.js` | Outdated (latest `10.1.1`); transitive moderate `minimatch` |

---

## C. Roadmap Completion Verification

All **22 completed/shipped items** across `ROADMAP.md` (5 currently struck-through: `2.3`, `2.4`, `2.6`, `2.13`, `5.1`) and prior git history / `PRD.md` Section 2 (17 previously shipped and removed) were mapped to source code and verified independently.

> **Roadmap Governance Anomalies Identified:**
> 1. **Rule Violation — Completed Rows Retained:** `ROADMAP.md:14` states *"Once an item is committed to `master` and deployed, remove its row."* Yet `2.3`, `2.4`, `2.6`, `2.13`, and `5.1` remain struck-through in `ROADMAP.md`, and `5.1` still carries the 🚀 (*"awaiting commit and deploy"*) marker despite being committed in `78e6260` (2026-11-30) and merged to `origin/master` via PR #46 (`63eb49f`).
> 2. **Rule Violation — Reused Item IDs:** `ROADMAP.md:14` states *"Item numbers aren't reused."* In commit `33269af` (which added that very rule), IDs **`1.5`** (previously *Copy-email button*, shipped in `7353209`) and **`1.6`** (previously *Fuller JSON-LD*, shipped in `7353209`) were reused for *Sharper hero tagline* and *QR code on the printed résumé*.
> 3. **Unmarked Partial Work (`2.1`):** Open item `2.1` (*CI on every push and PR*) is already partially implemented by `.github/workflows/quality-gates.yml` (Jest coverage, Playwright accessibility/visual, Stryker), though it omits `html-validate`, `stylelint`, and `lychee`—and `origin/master` commit `7d9eb15` subsequently removed the `push`/`pull_request` triggers.

### Task-by-Task Verification Table

| Roadmap Task | Implementation Status | Evidence | Issues Identified | Assessment |
|---|---|---|---|---|
| **2.3** Accessibility gate *(struck-through in `ROADMAP.md:61`)* | **Partially Implemented** | `tests/accessibility.spec.js:1-15`; `package.json:9`; `.github/workflows/quality-gates.yml:26-46`; executed `npm run test:accessibility` (2/2 pass). | Scans only `index.html` at 1280×720 initial scroll with `[data-reveal]` elements at `opacity: 0`. Misses **12 real WCAG 2.2 AA `color-contrast` violations** (8 `.service__num` once revealed; 4 `.fig__big small` at 375px), skips `404.html` and open mobile drawer, and misses `.mobile-nav-toggle` `outline: none !important` (`BUG-01`, `BUG-04`). | Gate exists and runs in CI, but does not reliably enforce WCAG 2.2 AA on visible page states or mobile viewports. |
| **2.4** Visual regression *(struck-through in `ROADMAP.md:62`)* | **Partially Implemented** | `tests/visual-regression.spec.js:1-62`; 13 Windows Chromium snapshots in `tests/visual-regression.spec.js-snapshots/`; `quality-gates.yml:48-70`; executed `npm run test:visual` (7/7 pass). | Responsive `page-{375,768,1440}` shots omit `fullPage: true` (capture only hero + `#testing`, leaving `#about`–`#contact` and footer completely uncovered); print shot tests light theme only at 1440px viewport width; stubs both CI badges with identical `"quality gates \| passing"` SVG (`tests/visual-regression.spec.js:17`); depends on live Google Fonts. | Working baseline pipeline, but coverage of actual page sections is severely incomplete. |
| **2.6** "How this site is tested" section *(struck-through in `ROADMAP.md:64`)* | **Partially Implemented** | `index.html:817-867`; `assets/css/styles.css:1330-1422`; `tests/index.html.test.js:103-119`; CSP `img-src` allows `https://github.com` (`index.html:11`). | Hardcoded metrics are stale (`98.31%` branches vs actual `99.15%`; `91.86%` mutation baseline vs actual `99.53%`); `LightHouseCI.yml:3` is named `CI`, making its badge text misleading; `.testing-badge img` forces fixed `145×20` dimensions; external GitHub links lack `target="_blank" rel="noopener"`; badge `<img>` tags lack `loading="lazy"`; test pyramid omits mutation testing (`BUG-11`). | Present and styled cleanly, but displays outdated numbers and inconsistent external link/badge handling. |
| **2.13** Kill the surviving mutants *(struck-through in `ROADMAP.md:69`)* | **Partially Implemented** | `tests/main.test.js` (+306 lines added in `78e6260`); `stryker.config.json:21` (`break: 90`); 5 `// Stryker disable next-line all` comments in `assets/js/main.js`; executed `npm run test:mutation` (99.53%, exit 0). | `// Stryker disable next-line all` at `main.js:314` sits between `if` and `else`, failing to suppress `main.js:315` (still survives); **135/427 tested mutants (31.6%) timed out** on non-looping code (counted as detected, masking real kill rate of `290/427 = 67.9%`); `main.js:253` equivalent mutant survives unsuppressed. | Break threshold and targeted tests landed, but timeout inflation and broken pragma undercut mutation-testing reliability. |
| **5.1** Privacy-friendly analytics *(struck-through + 🚀 in `ROADMAP.md:114`)* | **Partially Implemented** | `index.html:11,34`; `assets/js/main.js:239-279,324,374`; `tests/main.test.js:636-824`; `tests/index.html.test.js:207-218`. | Still marked 🚀 after commit/merge; live GoatCounter account (`mitesh411`) provisioning is external (unverifiable from repo); no `document.visibilityState === "prerender"` or `navigator.webdriver` guard; `new URL(canonical.href)` (`main.js:260`) is unguarded against malformed `href`; no real-browser contract test yet (open item `2.14`). | Client-side cookieless implementation and unit tests are solid; operational provisioning and bot/prerender hygiene remain open. |
| **0.1** Fix the hero social links *(shipped `b4d4571`)* | **Verified Complete** | `index.html:121-126`; `tests/index.html.test.js:320-328`. | Minor visual polish: `.copy-email--icon` keeps `margin-right: 20px` (`hero.css:337`), shifting the centered mobile icon row slightly left by ~10px. | LinkedIn, GitHub, email, and copy button all present, approved, and labelled with `aria-label` and `rel="me noopener"`. |
| **0.2** Put real text in the `<h1>` *(shipped `b4d4571`)* | **Verified Complete** | `index.html:119`; `tests/index.html.test.js:51-55,302-318`. | None. | Real text `"Mitesh Dandade"` in `.visually-hidden`; `.typed` is `aria-hidden="true"`; `data-typed-items` has no stray whitespace. |
| **0.3** Add the missing SEO tags *(shipped `b4d4571`)* | **Verified Complete** | `index.html:17-31`; `assets/img/og-card.png` (verified 1200×630); `tests/index.html.test.js:122-148`. | None. | Canonical, Open Graph, Twitter Card tags, and local preview image are all present and verified. |
| **0.4** Add `robots.txt` and `sitemap.xml` *(shipped `694fc46`)* | **Verified Complete** | `robots.txt:1-10`; `sitemap.xml:1-11`; `index.html:32`; `tests/static-files.test.js:45-76`. | None in code (Search Console submission is external/manual per `DEPLOY.md:82`). | Valid XML sitemap with `image:` entry and ISO `lastmod` (`2026-11-30`), valid `robots.txt` with root-domain caveat documented. |
| **0.5** Delete leftover pages *(shipped `b4d4571`)* | **Verified Complete** | `tests/static-files.test.js:39-43`; directory scan confirms absence of `Landing Page.html` and `testindex.html`. | None. | Leftover files removed and regression-tested. |
| **0.6** Add custom `404.html` *(shipped `694fc46`)* | **Verified Complete** | `404.html:1-234`; `tests/static-files.test.js:12-37,130-145`; live Chromium check (0 WCAG violations, 0 console/CSP errors). | Minor hardening gap: `404.html:8` CSP omits `upgrade-insecure-requests` (present in `index.html:11`). | Self-contained, accessible, `noindex`, CSP-hashed, dynamically rewrites `/MyResume/` vs `/` links safely using `textContent`. |
| **1.2** Print stylesheet *(shipped `7353209`)* | **Partially Implemented** | `index.html:132-136`; `assets/css/styles.css:1541-1804`; `tests/index.html.test.js:285-299`; Chromium PDF check (`pages: 1` for light & dark). | Fails when **JS is disabled + OS dark mode is active**: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` (`0,2,0`) overrides `@media print { :root }` (`0,1,0`), leaving light cream `--ink: #ece6da` on white paper (`BUG-06`). | Excellent one-page A4 print output with JS enabled; broken CSS specificity fallback in no-JS OS-dark mode. |
| **1.5 [orig]** Copy-email button *(shipped `7353209`)* | **Verified Complete** | `index.html:125,761,881,895`; `assets/js/main.js:281-329`; `tests/main.test.js:415-532`. | Minor progressive-enhancement gap: buttons remain visible and inert when JS is disabled (`BUG-13`). | Implemented next to all 3 `mailto:` links with Clipboard API, `execCommand` fallback, timer reset, and `aria-live` toast. |
| **1.6 [orig]** Fuller JSON-LD *(shipped `7353209`)* | **Verified Complete** | `index.html:46-67`; `llms.txt:57-156`; `tests/index.html.test.js:150-160,251-283`; Python deep-equality verification (`True`). | Minor test gap: `tests/index.html.test.js` checks key fields rather than full deep-equality against `llms.txt`. | Valid Schema.org `Person` JSON-LD with employer, university, 3 credentials, 25 skills, email, URL, image; exact match with `llms.txt`. |
| **2.8** Mutation testing *(shipped `8c7a73e`)* | **Verified Complete** | `stryker.config.json:1-29`; `package.json:8,15-16`; `.github/workflows/quality-gates.yml:72-83`; executed `npm run test:mutation`. | CI does not cache `reports/stryker-incremental.json` or upload `reports/mutation/index.html`; timeout noise tracked under `2.13`. | Stryker 10 is properly configured and runs cleanly against `assets/js/main.js`. |
| **2.11** 404 page colour-token sync test *(shipped `b703b96`)* | **Verified Complete** | `tests/static-files.test.js:174-203`; executed via `npm test`. | None. | Verifies all colour tokens in light, forced-dark, and OS-dark blocks plus shared font/layout tokens between `404.html` and `styles.css`. |
| **3.3** SVG icon sprite *(shipped `f38293f`)* | **Verified Complete** | `index.html:72-84`; `assets/css/styles.css:137-154`; `assets/css/hero.css:320-329`; `tests/index.html.test.js:221-242`. | Dead CSS rules left in `hero.css:177-179` (`.nav-menu a i`) and `hero.css:227-229` (`.mobile-nav-toggle i`) (`CQ-04`). | 11 inline SVG symbols cleanly replace icon fonts (~2.4 MB removed); verified by tests. |
| **3.5** PWA basics *(shipped `f38293f`)* | **Partially Implemented** | `manifest.webmanifest:1-19`; `assets/img/icons/*` (verified exact 192/512/maskable/180 PNG dimensions); `sw.js:1-88`; `assets/js/main.js:389-395`; live Chromium offline reload verified (`controlled: true`). | `sw.js` omits `event.waitUntil()` on background cache writes (`sw.js:63,77-84`), returns `undefined` to `respondWith()` on offline cache misses (`sw.js:83`), caches opaque cross-origin font responses regardless of HTTP status (`sw.js:80`), and precaches `"404.html"` (`sw.js:14`) without ever using it as an offline fallback (`BUG-08`). | Installable manifest and basic offline reload work, but `sw.js` fetch/caching edge cases need hardening. |
| **3.6** Content Security Policy *(shipped `f38293f`)* | **Verified Complete** | `index.html:11-12`; `404.html:8-9`; `tests/index.html.test.js:163-219`; `tests/static-files.test.js:130-145`; live Chromium verified 0 CSP violations on `/` and `/404.html`. | `style-src` requires `'unsafe-inline'` (tracked in open item `3.8`); `404.html` omits `upgrade-insecure-requests`; `docker/nginx.conf` sets no HTTP CSP/`frame-ancestors` header (`SEC-03`, `SEC-05`). | Strong `<meta>` CSP and referrer policy for GitHub Pages constraints, verified hash-locked by tests and browser checks. |
| **3.7** Serve `404.html` from Docker *(shipped `224f0b9`)* | **Partially Implemented** | `Dockerfile:1-8`; `docker/nginx.conf:1-29`; `.dockerignore:1-15`; `tests/static-files.test.js:147-170`. | `.dockerignore` fails to exclude `playwright.config.js`, `playwright-report`, `test-results`, `.gitignore`, `.dockerignore` (served publicly by nginx); `COPY .` + `RUN rm` leaves `Dockerfile`/`docker/` in lower image layer; `docker/nginx.conf` lacks dotfile blocking and HTTP security headers; no CI Docker build test (open item `2.9`) (`SEC-01`, `SEC-03`). | Core 404/sw.js/manifest routing works, but image packaging leaks non-site files and lacks HTTP security hardening. |
| **4.5** Interactive skills matrix / tool cloud *(shipped `f38293f`)* | **Partially Implemented** | `index.html:330-343`; `assets/js/main.js:174-237`; `assets/css/styles.css:965-1057`; `tests/main.test.js:534-605`. | `assets/js/main.js:227` attaches `aria-label` to a generic `<span class="tool__count">`, which most screen readers ignore (acknowledged in open item `0.7`) (`CQ-06`). | Clean data-driven implementation synced with portfolio tags, with one known screen-reader accessibility flaw. |
| **6.2** Bring hero's colours into the palette *(shipped `b703b96`)* | **Verified Complete** | `assets/css/hero.css:350-451`; `tests/static-files.test.js:205-228`. | None. | Dark-mode hero/menu rules exclusively reference `styles.css` tokens, and forced-dark/OS-dark blocks are verified identical. |

**Verification Summary:** `13` Verified Complete · `9` Partially Implemented · `0` Incorrectly Implemented · `0` Not Implemented · `0` Unable to Verify.

---

## D. Code Quality & Linting Findings

No automated linter or formatter (`eslint`, `stylelint`, `html-validate`, `prettier`) is configured in `package.json` (confirmed intentional per `AGENTS.md`). Manual static inspection and automated checks identified the following code quality and convention issues:

| Issue ID | Severity | File & Line | Description | Technical Impact | Recommended Solution |
|---|---|---|---|---|---|
| **CQ-01** | **Medium** | `assets/css/hero.css:113` | `transition-delay: 0 !important;` uses unitless `0` for a `<time>` property (also repeated across `assets/vendor/aos/aos.css`). | Invalid CSS per CSS Values & Units spec; browsers ignore unitless `0` on `transition-delay`, so the mobile AOS delay override does not execute. | Change to `transition-delay: 0s !important;` (or remove AOS per open item `0.10`). |
| **CQ-02** | **Medium** | `index.html:423,449,478,504,527,554,577,603,626,663-733` | All 9 `.case__title` headings inside `#portfolio` and all 8 `.service__title` headings inside `#services` use `<h2>` instead of `<h3>`, sitting as flat siblings beneath `<h2 id="portfolio-title">` and `<h2 id="services-title">`. | Flattens document outline hierarchy for assistive technologies; inconsistent with `#about` (`h2`→`h3`), `#resume` (`h2`→`h3`), and `#testing` (`h2`→`h3`). | Change `.case__title` and `.service__title` elements from `<h2>` to `<h3>` (preserving visual styles via existing class selectors). |
| **CQ-03** | **Medium** | `assets/js/main.js:314-315` | `// Stryker disable next-line all` is placed between `if (ok) resolve();` and `else reject(new Error("Copy command failed"));`. | Stryker's AST attaches `else` to the `if` statement on line 313, so the pragma does **not** suppress line 315; confirmed `StringLiteral` mutant survived in live Stryker run. | Use block braces (`} else {`) with `// Stryker disable next-line StringLiteral: ...` inside the `else` block, or wrap the `else` body cleanly. |
| **CQ-04** | **Low** | `assets/css/hero.css:99,168,175,177-179,227-229` | Multiple CSS hygiene issues: duplicate `transition: 0.3s;` on lines 168 & 175; dead icon-font selectors `.nav-menu a i` (177) and `.mobile-nav-toggle i` (227) after SVG sprite migration; non-standard `-webkit-appearance: button;` (99) without standard `appearance: button;`. | Dead code increases maintenance burden and triggers `stylelint` violations if added in Roadmap `2.1`. | Remove dead `i` selectors and duplicate `transition`; add standard `appearance: button;`. *(Obtain owner approval if considered inside template boundary.)* |
| **CQ-05** | **Low** | `assets/js/main.js:1`, `sw.js:1`, `jest.config.js:1`, `assets/css/styles.css:1`, `assets/css/hero.css:1`, `tests/main.test.js:1`, `tests/index.html.test.js:1`, `tests/static-files.test.js:1`, `docker/nginx.conf:1`, `.github/workflows/LightHouseCI.yml:1` | 10 files start with comments on lines 1–2, violating `AGENTS.md`'s explicit rule: *"Never put comments on the first two lines of a source file; start with imports or declarations."* `main.js` also uses `/* ---------- ... ---------- */` instead of `// ── ... ──`. | Contradicts repository contributor guidelines and creates inconsistent style between old and new files (`tests/helpers.js`, `playwright.config.js` follow the rule). | Either relocate file-header comments below initial declarations/imports or update `AGENTS.md` to apply only to new/edited files. |
| **CQ-06** | **Low** | `assets/js/main.js:227`; `index.html:139` | `aria-label` is set on generic elements without roles: `<span class="tool__count" aria-label="3 projects">` (`main.js:227`, open item `0.7`) and `<div class="ticker" aria-label="Tools I work with">` (`index.html:139`). | Prohibited/ignored by ARIA in HTML on generic `<span>`/`<div>`; screen readers announce `"MySQL 3"` instead of `"MySQL, 3 projects"`, and ignore the ticker label. | Replace `tool__count` `aria-label` with `<span class="visually-hidden"> projects</span>` and `aria-hidden="true"` or combined text; give `.ticker` `role="region"` or remove its `aria-label`. |
| **CQ-07** | **Low** | `index.html:827-834` | External links in `#testing` (2 badges + 2 workflow links marked with `↗`) omit `target="_blank" rel="noopener"`, unlike every other external `↗` link on the page. | Inconsistent navigation UX (navigates away from the portfolio in the same tab despite the `↗` external-window indicator). | Add `target="_blank" rel="noopener"` to all 4 external GitHub links in `#testing`. |
| **CQ-08** | **Low** | `assets/vendor/typed.js/typed.min.js:11` | Minified vendor script ends with `//# sourceMappingURL=typed.min.js.map`, but `typed.min.js.map` is not in the repository. | Generates 404 requests whenever a visitor or developer opens browser DevTools. | Strip the trailing `sourceMappingURL` comment (or replace Typed.js per Roadmap `3.10`). |
| **CQ-09** | **Low** | `Dockerfile:1`; `.github/workflows/LightHouseCI.yml:3` | `Dockerfile:1` uses mixed-case `From` instead of `FROM` (Docker BuildKit `FromAsCasing` warning). `LightHouseCI.yml:3` sets `name: CI` instead of `Lighthouse CI`. | Misleading GitHub Actions badge label (`CI` instead of `Lighthouse CI`) on `index.html:831`; inconsistent Dockerfile lint compliance. | Uppercase `FROM` in `Dockerfile:1`; rename `LightHouseCI.yml:3` to `name: Lighthouse CI`. |
| **CQ-10** | **Low** | `tests/helpers.js:51-58`; `assets/js/main.js:141` | `loadPage()` does not remove dynamically added attributes on `document.documentElement` (e.g., `data-theme`, `class="js"`) between tests, and `main.js:141` creates an uncleaned `setInterval(tick, 30000)` on every `loadPage()` call using real timers. | Minor test isolation leak (mitigated today by `mutate` calls in `main.test.js`, but open timer handles can delay Jest worker exit and contribute to Stryker timeouts). | Reset `document.documentElement` attributes in `loadPage()` and track/clear `setInterval` handles in `tests/helpers.js` cleanup. |
| **CQ-11** | **Informational** | `CLAUDE.md:40,82,86,110`; `README.md:65,70,134,189`; `ROADMAP.md:14,61-69,114`; `PRD.md:30` | Multiple documentation discrepancies: `CLAUDE.md:110` references deleted `.jules/bolt.md` (removed in `0ee07cc`), line `40` still shows removed `§` marker, line `82` claims artifacts upload only on failure (workflow uses `if: always()`), line `86` claims `devicePixelRatio \|\| 1` is uncovered (now covered); `README.md:134` has an orphaned sub-bullet under `visual-regression.spec.js`, line `65`/`70` descriptions are outdated, project tree omits `.gitignore`/`README.md`, and line `189` notes MIT license with no `LICENSE` file; `PRD.md:30` cites `122` tests (actual: `150` Jest + `9` Playwright). | Causes developer/agent confusion and erodes documentation credibility on a QA portfolio. | Reconcile docs, add a `LICENSE` file, prune committed rows from `ROADMAP.md`, and implement automated docs-sync check (Roadmap `2.16`). |

---

## E. Security Audit Findings

### Threat Model & OWASP Top 10 Coverage Matrix
Because MyResume is a static HTML/CSS/JS site with no backend, database, authentication, session storage, or file-upload endpoints, several server-side OWASP classes are **Not Applicable (N/A)**: SQL/NoSQL injection, broken authentication/session management, SSRF, insecure deserialization, insecure file upload, server-side rate limiting, and encryption at rest.

The **active trust boundaries** audited in full are:
1. **Browser Runtime & DOM Boundary:** Untrusted URL fragments (`location.hash`, `location.pathname`), CSP enforcement, third-party origins (Google Fonts, GoatCounter, GitHub badges), `mailto:` URI composition, and Service Worker caching.
2. **Container & Static Server Boundary:** `Dockerfile`, `.dockerignore`, and `docker/nginx.conf` serving repository files over HTTP.
3. **CI/CD & Developer Supply-Chain Boundary:** GitHub Actions workflows (`GITHUB_TOKEN`, third-party actions), `package-lock.json` `devDependencies`, and git commit history.

### Detailed Security Findings

#### ~~SEC-01 — Docker Image Leaks Internal Configuration, Dotfiles, and Local Test Artifacts~~ *(Resolved 2026-12-14)*
- **Severity:** **High** *(Docker deployment scope; does not affect GitHub Pages)*
- **Affected Files:** `Dockerfile:3-5`, `.dockerignore:1-15`, `docker/nginx.conf:13-15`
- **Description:** `Dockerfile:3` runs `COPY . /usr/share/nginx/html` using a denylist `.dockerignore` that **omits** `playwright.config.js`, `playwright-report`, `test-results`, `.gitignore`, and `.dockerignore`. Furthermore, `Dockerfile:5` deletes `docker/` and `Dockerfile` in a separate `RUN rm -rf` layer (leaving both files recoverable inside the lower image layer), and `docker/nginx.conf` has no `location ~ /\.` rule denying dotfiles.
- **Potential Impact:** Any containerized deployment publicly serves `/playwright.config.js`, `/.gitignore`, and `/.dockerignore` (HTTP 200). If an operator runs Playwright locally prior to `docker build`, the entire `/playwright-report/` and `/test-results/` directories (potentially containing local filesystem paths and traces) are bundled and served publicly.
- **Recommended Remediation:**
  1. Replace `COPY .` in `Dockerfile` with an explicit allowlist of runtime assets (`index.html`, `404.html`, `manifest.webmanifest`, `sw.js`, `robots.txt`, `sitemap.xml`, `llms.txt`, and `assets/`), eliminating `RUN rm -rf` and lower-layer residue completely.
  2. Add `playwright.config.js`, `playwright-report`, `test-results`, `.gitignore`, and `.dockerignore` to `.dockerignore`.
  3. Add `location ~ /\. { return 404; }` in `docker/nginx.conf`.

#### SEC-02 — Known Vulnerabilities in npm `devDependencies` (Including Critical `cross-spawn` on `Version-30`)
- **Severity:** **High** *(Dev/CI supply-chain scope; zero impact on static site runtime visitors)*
- **Affected Files:** `package.json`, `package-lock.json` (on audited branch `Version-30` @ `0ee07cc`)
- **Description:** Executing `npm audit --json` reported **24 advisories** (`1 Critical`, `1 High`, `22 Moderate`) across transitive test tooling:
  - **Critical (`cross-spawn` `7.0.6`):** `GHSA-ghv9-86vm-4v8m` (CWE-78: Command injection on Windows when spawning batch files), plus High `GHSA-m6qr-m48x-3xhh` (CWE-88) and `GHSA-w3gc-668g-rf8f` (CWE-78, CVSS 8.1). *Note: `origin/master` commit `9ddc841` (PR #47) already bumped `cross-spawn` to `7.1.2`, but `Version-30` does not yet include it.*
  - **High (`ws` `<8.23.0`):** `GHSA-37g9-w4hg-h9qr` (CWE-400/770, CVSS 7.5: Memory exhaustion DoS via unbounded automatic pong responses).
  - **Moderate (`minimatch`, `glob`, `qs`, `typed-rest-client`, transitive `@jest/*`, `@stryker-mutator/*`):** 22 advisories spanning ReDoS/amplification (`GHSA-g3hv-75wg-m249`), `minimatch.escape()` mismatch (`GHSA-c859-jr93-m5j4`), `glob` ignore bypasses (`GHSA-c6wh-w8c3-cv3g`, `GHSA-qxr8-q827-836c`, `GHSA-3g3m-2fjr-6pw4`), and `qs` DoS (`GHSA-q8mj-m7cp-5q26`, `GHSA-x5fp-wj9c-mxmx`, `GHSA-4mjr-xmp4-gh2g`, `GHSA-6pq8-jhm2-2vcw`).
- **Potential Impact:** Because npm packages are never deployed to the browser, end users are unaffected. However, Windows developer machines and Windows GitHub Actions runners (`accessibility` and `visual-regression` jobs) execute tooling depending on vulnerable `cross-spawn`.
- **Recommended Remediation:** Rebase/merge `origin/master` (bringing in `cross-spawn@7.1.2`), update `ws`, `qs`, and `typed-rest-client` (`npm update`), update `@playwright/test` and `@stryker-mutator/*` to latest releases, and enable Dependabot across npm, GitHub Actions, and Docker (Roadmap `2.7`).

#### ~~SEC-03 — Missing HTTP Security Headers, Clickjacking Exposure~~, and Root Execution in Docker/nginx *(HTTP headers & `server_tokens off` resolved 2026-12-14; root execution remains optional hardening)*
- **Severity:** **Medium** *(Docker deployment scope)*
- **Affected Files:** `docker/nginx.conf:1-29`, `Dockerfile:1-8`
- **Description:** Unlike GitHub Pages (which prohibits custom HTTP headers), the Docker nginx server can emit HTTP security headers but currently sends **none**:
  - No `Content-Security-Policy` HTTP header with `frame-ancestors 'none'` (note: `<meta http-equiv="Content-Security-Policy">` cannot enforce `frame-ancestors`, per CSP3 spec and `CLAUDE.md:53`).
  - No `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, or `Permissions-Policy`.
  - `server_tokens off;` is not set (exposes exact nginx version in `Server` header).
  - `Dockerfile` uses standard `nginx` running master process as `root` on port `80`.
- **Potential Impact:** Containerized deployments are frameable (clickjacking risk), lack MIME-sniffing protection, and run with unnecessary container root privileges.
- **Recommended Remediation:** Add HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` including `frame-ancestors 'none'`) and `server_tokens off;` to `docker/nginx.conf` (remembering nginx `add_header` inheritance inside `location = /sw.js`). Consider `nginxinc/nginx-unprivileged` on port `8080`.

#### SEC-04 — Over-Broad Workflow Token Permissions and Mutable Action Tag Pinning
- **Severity:** **Medium** *(CI/CD supply chain)*
- **Affected Files:** `.github/workflows/LightHouseCI.yml:1-31`, `.github/workflows/quality-gates.yml:18-83`
- **Description:** `.github/workflows/LightHouseCI.yml` declares **no `permissions:` block** (inheriting repository default `GITHUB_TOKEN` permissions, potentially `write-all`), unlike `quality-gates.yml:10-11` (`permissions: contents: read`). Both workflows pin actions—including third-party `foo-software/lighthouse-check-action@v12.0.1`—to mutable tags rather than immutable 40-character commit SHAs.
- **Potential Impact:** Compromise of a third-party action tag could execute arbitrary code in CI with excessive `GITHUB_TOKEN` scope if repo defaults allow write access.
- **Recommended Remediation:** Add top-level `permissions: { contents: read }` to `LightHouseCI.yml`, and pin all GitHub Actions (especially third-party actions) to full commit SHAs with version comments.

#### SEC-05 — Relaxed Style CSP, `404.html` CSP Gap, and Typed.js `innerHTML` Sink
- **Severity:** **Low** *(Defense-in-depth hardening)*
- **Affected Files:** `index.html:11`, `404.html:8`, `assets/js/main.js:92-98`, `assets/vendor/typed.js/typed.min.js:10`
- **Description:**
  - `index.html:11` allows `style-src 'self' 'unsafe-inline'` due to 34 inline `style="..."` attributes and Typed.js's injected `<style>` tag.
  - `404.html:8` omits `upgrade-insecure-requests` (present in `index.html:11`).
  - `main.js:92-98` initializes `Typed` without `contentType: "null"`, causing Typed.js v2.0.12 to write via `innerHTML` (`typed.min.js:10`). Because inputs come solely from static HTML (`data-typed-items`), this is **not** currently exploitable XSS, but it leaves a DOM-XSS sink active and blocks Trusted Types (Roadmap `3.9`).
  - `assets/vendor/aos/aos.js:1` contains `Function("return this")()` fallback calls (unreachable in modern browsers because `self`/`window` short-circuit first, so CSP is not tripped).
- **Potential Impact:** Reduced defense-in-depth against CSS injection or future DOM-XSS regressions.
- **Recommended Remediation:** Pass `contentType: "null"` and `autoInsertCss: false` to Typed.js (or replace Typed.js per Roadmap `3.10`), add `upgrade-insecure-requests` to `404.html`, and execute Roadmap `3.8` & `3.9` to eliminate `'unsafe-inline'` and enable Trusted Types.

#### SEC-06 — Unsanitized URL Hash Passed to `document.querySelector()`
- **Severity:** **Low** *(Client-side availability / defensive coding)*
- **Affected Files:** `assets/js/main.js:83-87`
- **Description:** On `window.load`, `document.querySelector(window.location.hash)` passes attacker-controllable URL hash input directly into a CSS selector engine without validation or `try/catch`. (Empirically verified: `/#123` throws uncaught `DOMException`.)
- **Potential Impact:** Uncaught runtime exception on load for crafted links or non-ID fragments (client-side crash of the load handler; no XSS or data breach).
- **Recommended Remediation:** Replace `document.querySelector(hash)` with safe ID lookup via `document.getElementById(decodeURIComponent(hash.slice(1)))` wrapped in `try/catch` (handles malformed percent-encoding too).

#### SEC-07 — Secrets, Credentials & Git History Verification (Clean)
- **Severity:** **Informational**
- **Affected Files:** Entire working tree + git history (`6bf53e6`, `557dc47`, `.vscode/settings.json`)
- **Description:** Automated secret-pattern scanning across all current source files found **zero** hardcoded keys, tokens, or passwords. Inspection of historical PHP files (`forms/config.php` in commits `6bf53e6` and `557dc47`, later deleted in `fd3891d`) confirmed all credential values were empty Mailtrap sandbox placeholders. Local `.vscode/settings.json` (containing a Snyk org ID) is properly listed in `.gitignore:1` and confirmed untracked (`git ls-files .vscode` returned empty).

#### Security Items Requiring External Validation (Outside Repository Visibility)
- **GitHub Pages HTTPS/HSTS Enforcement:** Cannot be verified from source; confirm "Enforce HTTPS" is enabled in GitHub repository Pages settings.
- **GoatCounter Site Ownership (`mitesh411`):** Verify the `mitesh411` site code at `goatcounter.com` is actually registered and controlled by Mitesh Dandade (prevents accidental analytics squatting on an unclaimed subdomain).
- **GitHub Repository Settings:** Verify branch protection on `master` and default `GITHUB_TOKEN` read-only permissions.

---

## F. Performance & Scalability Findings

Because this is a static site served from GitHub's CDN, server-side database/N+1 bottlenecks do not apply. Client-side loading, rendering, caching, and CI pipeline bottlenecks are concrete and measurable:

| Finding ID | Severity | File & Line | Evidence / Metric | Impact | Recommendation |
|---|---|---|---|---|---|
| **PERF-01** | **High** | `index.html:41-42` | Loads 6 Google Font families via two CSS requests: CSS2 (`Fraunces` full 5-axis variable `100..900`, `Instrument Sans`, `JetBrains Mono`) **plus legacy CSS v1** (`Open Sans` 8 styles, `Raleway` 10 styles, `Poppins` 10 styles = **28 font faces**) **without `&display=swap`**. | Render-blocking font requests and Flash of Invisible Text (FOIT) directly on `#hero` (LCP/FCP viewport); high mobile bandwidth cost. | Drop unused weights/italic styles, migrate line 42 to CSS2 with `&display=swap` (or consolidate/self-host WOFF2 subsets per Roadmap `3.2`). |
| **PERF-02** | **Medium** | `assets/img/hero-bg.jpg`; `assets/img/badges/*.png`; `index.html:353,362,371,828,831` | `hero-bg.jpg` is **2400×1600** (**102 KB** JPEG) loaded via CSS `background` with no `<link rel="preload" as="image">`, no AVIF/WebP, and no responsive breakpoints; AWS (`44.9 KB`) and Azure (`28.6 KB`) badges are **600×600 PNG** rendered at **96×96** (39× pixel oversizing); `#testing` CI badge `<img>` tags lack `loading="lazy"`. | Delayed LCP discovery on mobile connections; wasted decode/network bytes for oversized badges and below-the-fold CI badges. | Generate AVIF/WebP + responsive sizes for `hero-bg` with `<link rel="preload">` (Roadmap `3.1`); resize AWS/Azure badges to 192×192 PNG/WebP (~5–8 KB each); add `loading="lazy"` to `#testing` badges. |
| **PERF-03** | **Medium** | `index.html:43,897-898`; `assets/vendor/aos/*`; `assets/vendor/typed.js/*` | `aos.css` (**26.1 KB**, render-blocking in `<head>`) + `aos.js` (**14.7 KB**, non-deferred) = **40.7 KB** loaded solely for one `zoom-in` on `#hero .container`; `aos.js` attaches a permanent `MutationObserver` on `documentElement` (`subtree: true`) + global `scroll`/`resize`/`orientationchange` listeners. `typed.min.js` (**11.8 KB**, non-deferred) runs infinite `setTimeout` timers continuously. | Unnecessary critical-path bytes, permanent DOM mutation overhead, and continuous background timer wakeups (even when off-screen or under reduced motion). | Remove AOS entirely and reuse CSS/reveal (Roadmap `0.10`); `defer` `typed.min.js` or replace with lightweight vanilla JS that pauses when off-screen and skips under `prefers-reduced-motion` (Roadmap `3.4`/`3.10`). |
| **PERF-04** | **Medium** | `assets/js/main.js:70-81` | `navbarlinksActive` runs synchronously on every `scroll` event (even though listener is `{ passive: true }`), reading `section.offsetTop` and `section.offsetHeight` for all 6 sections every scroll tick. | Forces layout recalculation/thrashing on scroll frames, especially on low-end mobile devices. | Throttle with `requestAnimationFrame` or migrate active-section tracking to `IntersectionObserver`. |
| **PERF-05** | **Medium** | `docker/nginx.conf:1-29` | No `gzip on;` compression enabled for HTML/CSS/JS/SVG/JSON; no `Cache-Control: public, max-age=31536000, immutable` for `?v=` versioned CSS/JS or static images. | Containerized deployments transfer uncompressed text (~145 KB vs ~35 KB gzipped) and revalidate static assets unnecessarily. | Enable `gzip on;` (with `text/css`, `application/javascript`, `image/svg+xml`, `application/manifest+json`) and add long-lived `Cache-Control` for versioned assets in `docker/nginx.conf`. |
| **PERF-06** | **Low** | `sw.js:63,74-87` | Stale-while-revalidate does not wrap background `fetch` + `cache.put` in `event.waitUntil()`, caches opaque cross-origin font responses (status `0` could be an error response), and caches arbitrary query-string navigation variants (`?utm_source=...`). | Background cache updates can be aborted by the browser before completing; cache can be poisoned by transient font failures or bloated by query-tagged URLs. | Wrap background revalidation in `event.waitUntil(network)` and normalize navigation cache keys (`ignoreSearch: true` or canonical path). |
| **PERF-07** | **Low** | `.github/workflows/quality-gates.yml:26-83`; `stryker.config.json` | `accessibility` job runs on slower/2×-cost `windows-latest` instead of `ubuntu-latest`; `mutation` job runs cold every push (no `actions/cache` for `reports/stryker-incremental.json`) taking ~21 minutes; no `concurrency` cancel-in-progress group; no `timeout-minutes` on 3 of 4 jobs. | High CI latency and runner-minute burn; potential 6-hour hang on browser jobs. | Move `accessibility` to `ubuntu-latest`, add `timeout-minutes` to all jobs, add PR `concurrency` cancellation, and cache `reports/stryker-incremental.json`. |

---

## G. Bug & Functional Defect Report

All defects below were confirmed via source inspection and/or empirical reproduction in headless Chromium (`Playwright 1.65.1`) against the local server.

### ~~BUG-01 — 12 Real WCAG 2.2 AA `color-contrast` Violations Missed by Accessibility Gate~~ *(Resolved 2026-12-14)*
- **Severity:** **High**
- **Location:** `assets/css/styles.css:14,17,677-689,1118-1124`; `tests/accessibility.spec.js:4-15`
- **Reproducible Scenario:** Open `/` in Light theme with `prefers-reduced-motion: reduce` (or scroll down to reveal `[data-reveal]` elements) and run axe-core WCAG 2.2 AA at `1280×800` and `375×800`.
- **Expected Behavior:** Zero WCAG 2.2 AA `color-contrast` violations across all visible elements and viewports.
- **Actual Behavior:**
  1. **All viewports (Light mode):** All **8** `.service__num` elements (`01`–`08`, `12px` normal) use `color: var(--ink-3)` (`#7d766c`) on `#f2ede3` → **3.84:1 contrast** (requires **4.5:1**).
  2. **375px Mobile (Light mode):** **4** `.fig__big small` labels (`+ gaps`, `+ fixed`, `/5`, `+ ★`) shrink via `clamp(3.4rem, ...)` × `0.38em` to `20.672px` (`15.5pt`, below WCAG 18pt/24px large-text threshold) using `color: var(--accent)` (`#b0421a`) on `.fig` background `#e9e2d4` (`--paper-2`) → **4.47:1 contrast** (requires **4.5:1**).
- **Why Missed:** `tests/accessibility.spec.js` loads `/` at desktop `1280×720` without scrolling or enabling reduced motion, leaving all `[data-reveal]` elements at `opacity: 0` (which axe-core skips for contrast).
- **Impact:** Directly contradicts the site's advertised zero-violation WCAG 2.2 AA quality claim (`PRD.md:81`, `index.html:858`).
- **Fix:** Change `.service__num` from `var(--ink-3)` to `var(--ink-2)` (`#57514a`, >7:1 contrast) or darken `--ink-3` to ≤ `#696259`; darken light `--accent` slightly (e.g., `#ab3f18`, ≥4.6:1 on `--paper-2`) or keep `.fig__big small` ≥ `24px`. Update `tests/accessibility.spec.js` to reveal `[data-reveal]` and test both `375px` (with open drawer) and `1280px` plus `404.html`.

### BUG-02 — Hero Content Completely Invisible (`opacity: 0`) When JavaScript Is Disabled
- **Severity:** **High**
- **Location:** `index.html:43,116`; `assets/vendor/aos/aos.css:1`; `assets/css/styles.css`
- **Reproducible Scenario:** Disable JavaScript in Chromium (or block `assets/vendor/aos/aos.js`) and load `/`.
- **Expected Behavior:** Per `assets/js/main.js:3` (*"Content is readable without this file; everything here is progressive"*), hero `<h1>`, tagline, and social links remain visible.
- **Actual Behavior:** `aos.css` applies `[data-aos^=zoom][data-aos^=zoom] { opacity: 0; }` unconditionally (without `.js` or `.aos-init` scoping). Without `aos.js` adding `.aos-animate`, `#hero .container` remains stuck at `opacity: 0; transform: scale(.6)`—the entire above-the-fold hero is blank.
- **Impact:** Breaks progressive enhancement and renders the primary hero blank when JS is disabled, slow, or blocked.
- **Fix:** Add `html:not(.js) [data-aos] { opacity: 1 !important; transform: none !important; }` in `styles.css` (or remove AOS per Roadmap `0.10`).

### BUG-03 — Uncaught `DOMException` on Malformed URL Hash Fragments
- **Severity:** **Medium**
- **Location:** `assets/js/main.js:83-87` (and `scrollto` at line `53`)
- **Reproducible Scenario:** Open `http://127.0.0.1:8124/#123` (or `/#foo/bar`, `/#bad[selector`) in Chromium.
- **Expected Behavior:** Unknown or non-section URL fragments are ignored gracefully without errors.
- **Actual Behavior:** Uncaught page error on `load`: `Failed to execute 'querySelector' on 'Document': '#123' is not a valid selector.`
- **Impact:** Throws an uncaught runtime exception on page load for numeric/special-character fragments or malformed shared links.
- **Fix:** Look up targets using `document.getElementById(decodeURIComponent(hash.slice(1)))` inside a `try/catch` instead of `document.querySelector(hash)`.

### ~~BUG-04 — Mobile Navigation Toggle Suppresses Keyboard Focus Indicator (WCAG 2.4.7)~~ *(Resolved 2026-12-14)*
- **Severity:** **Medium**
- **Location:** `assets/css/hero.css:221`
- **Reproducible Scenario:** Resize viewport below `1200px` and Tab to `.mobile-nav-toggle`.
- **Expected Behavior:** Global `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }` (`styles.css:166`) highlights the focused toggle button.
- **Actual Behavior:** `outline: none !important;` in `hero.css:221` overrides `:focus-visible`, producing `outlineStyle: 'none'` (empirically verified in Chromium).
- **Impact:** Keyboard-only users cannot see when focus is on the mobile menu button (WCAG 2.2 SC 2.4.7 Focus Visible failure).
- **Fix:** Remove `outline: none !important;` from `.mobile-nav-toggle` (or add `.mobile-nav-toggle:focus-visible { outline: 2px solid var(--accent) !important; outline-offset: 3px; }`).

### BUG-05 — Responsive Breakpoint Collision & Dual Navigation Between `992px` and `1199px`
- **Severity:** **Medium**
- **Location:** `assets/css/hero.css:63-67,129-142,469-473`
- **Reproducible Scenario:** Load `/` in Chromium at `992px` and `1024px` (iPad Pro landscape).
- **Expected Behavior:** Either the desktop sidebar is visible (and `.mobile-nav-toggle` is hidden) OR the sidebar is off-canvas (and `#main` has `margin-left: 0`).
- **Actual Behavior:** Empirically verified:
  - At **`992px`**: `toggleDisplay: 'block'`, `headerLeft: '-300px'` (hidden), AND `mainMarginLeft: '100px'` (both `max-width: 992px` and `min-width: 992px` match simultaneously, leaving an orphaned 100px left gutter).
  - At **`1024px–1199px`**: `toggleDisplay: 'block'`, `headerLeft: '0px'`, `mainMarginLeft: '100px'` — BOTH the desktop floating menu and mobile hamburger button appear simultaneously; clicking the hamburger adds `body.mobile-nav-active { overflow: hidden }`, locking scrolling on a tablet/small laptop while the sidebar is already visible.
- **Impact:** Broken tablet/landscape layout and confusing redundant menu button across the 992–1199px viewport band.
- **Fix:** Align breakpoints consistently (change `max-width: 992px` → `max-width: 991.98px`, and hide `.mobile-nav-toggle` at `min-width: 992px` instead of `1200px`, matching `.theme-toggle--floating`).

### BUG-06 — Print Stylesheet Fails in No-JS + OS Dark Mode (CSS Specificity Bug)
- **Severity:** **Medium**
- **Location:** `assets/css/styles.css:55-73,1554-1564`
- **Reproducible Scenario:** Open `/` in Chromium with JavaScript disabled and `prefers-color-scheme: dark`, then trigger Print / PDF export.
- **Expected Behavior:** Black text (`#000`) on white background (`#fff`) with `color-scheme: light`, identical to JS light/dark print.
- **Actual Behavior:** Empirically verified computed print styles: `{ ink: '#ece6da', paper: '#15130f', accent: '#ec8456', colorScheme: 'dark' }`. Because `:root:not([data-theme="light"])` (specificity `0,2,0`) outweighs `@media print { :root }` (`0,1,0`), dark tokens bleed into print, rendering pale `#ece6da` headings/text on `#fff` paper.
- **Impact:** Printed résumé is nearly unreadable when printed from a no-JS browser in OS dark mode.
- **Fix:** Add `:root:not([data-theme="light"])` to the `@media print` token reset selector at `styles.css:1554-1555`.

### BUG-07 — Contact Form Accepts Whitespace-Only Inputs & Short-Circuits Multi-Field Validation
- **Severity:** **Medium**
- **Location:** `assets/js/main.js:346-367`
- **Reproducible Scenario:** Enter `"   "` in Name, `"a@b.com"` in Email, `"   "` in Message, and click **Compose email**.
- **Expected Behavior:** Trimmed empty fields fail validation with `"Required"`, and submitting an empty form highlights all invalid fields at once.
- **Actual Behavior:** Empirically verified: `nameErr: ''`, `msgErr: ''`, `formStatus: 'Opening your email app with the message ready to send…'`. HTML5 `validity.valueMissing` treats spaces as non-empty, so `main.js` trims them to empty strings, fires `contact-submit` analytics, and opens a blank `mailto:` URI. Additionally, `fields.find((f) => f && !validate(f))` (`main.js:363`) stops validating after the first invalid field.
- **Impact:** Inflates `contact-submit` conversion analytics on blank submissions and degrades form error UX.
- **Fix:** Check `!field.value.trim()` alongside `field.validity.valueMissing`, and validate all fields before focusing the first invalid one (`const invalid = fields.filter((f) => f && !validate(f));`).

### BUG-08 — Service Worker Offline Cache-Miss `TypeError`, Missing `waitUntil()`, and Unused `404.html` Precache
- **Severity:** **Medium**
- **Location:** `sw.js:14,63,74-87`
- **Reproducible Scenario:** Load `/` so `sw.js` activates, go offline, then (a) `fetch("/nonexistent-asset.txt")` and (b) navigate to `/nope-offline`.
- **Expected Behavior:** Clean offline error response (`503`/`404` `Response`), guaranteed background SWR cache refresh, and offline navigation miss handled predictably.
- **Actual Behavior:** Empirically verified: (a) `fetch("/nonexistent-asset.txt")` throws `TypeError: Failed to fetch` because `.catch(() => cached)` (`sw.js:83`) resolves `undefined` into `event.respondWith()`; (b) SWR background `network` fetch (`sw.js:77-84`) and navigation `cache.put` (`sw.js:63`) are not wrapped in `event.waitUntil()`, risking premature worker termination before cache write completes; (c) `"404.html"` is precached (`sw.js:14`) but never referenced in `sw.js` (`caches.match("./")` serves `index.html` for `/nope-offline`).
- **Impact:** Unreliable background cache updates and unnecessary precache bandwidth for an unused `404.html` entry.
- **Fix:** Pass `event.waitUntil(network)` in SWR and navigation cache writes, return `new Response("", { status: 503 })` when both cache and network fail, and either serve `caches.match("404.html")` for offline non-root paths or document why `404.html` is precached.

### BUG-09 — Motion Accessibility Gaps: Typed.js Ignores `prefers-reduced-motion` & Ticker Lacks Pause Control
- **Severity:** **Low**
- **Location:** `assets/js/main.js:8,90-99`; `assets/css/styles.css:437-446`
- **Reproducible Scenario:** Enable OS `prefers-reduced-motion: reduce` and load `/`; or attempt to pause the moving ticker via keyboard/touch.
- **Expected Behavior:** Hero displays static text `"Mitesh Dandade"` without continuous typing/deleting under reduced motion; moving ticker (>5s animation) provides a pause control (WCAG 2.2 SC 2.2.2).
- **Actual Behavior:** `main.js:90-99` starts infinite `Typed` loop without checking `reduceMotion`; ticker pauses only on `:hover` (not keyboard focus or touch button).
- **Impact:** Discomfort for motion-sensitive users and WCAG 2.2.2 non-conformance on touch/keyboard devices.
- **Fix:** Check `if (reduceMotion) { typed.textContent = "MITESH DANDADE"; }` before starting `Typed` (Roadmap `3.4`), and add a ticker pause button (Roadmap `6.3`).

### BUG-10 — Scroll-Spy Highlights Two Navigation Items Simultaneously at Section Boundaries
- **Severity:** **Low**
- **Location:** `assets/js/main.js:75-77`
- **Reproducible Scenario:** Scroll to `resume.offsetTop - 200` (`position === 3847`, where `aboutEnd === resumeTop === 3847`).
- **Expected Behavior:** Exactly one section nav link (`#resume`) is `.active`.
- **Actual Behavior:** Empirically verified: `activeAtBoundary: ['#about', '#resume']` because both `>=` and `<=` are inclusive.
- **Impact:** Minor visual glitch where two side-menu pills highlight simultaneously at boundary pixels.
- **Fix:** Change `<=` to `<` on `main.js:76` (`position >= section.offsetTop && position < section.offsetTop + section.offsetHeight`).

### BUG-11 — Testing Panel Displays Stale Hardcoded Metrics & Misleading Badge Text
- **Severity:** **Low**
- **Location:** `index.html:828-845`; `assets/css/styles.css:1355-1358`; `.github/workflows/LightHouseCI.yml:3`
- **Reproducible Scenario:** Compare `#testing` panel against actual test runs and `LightHouseCI.yml`.
- **Expected Behavior:** Displayed metrics match verified test runs, badges preserve natural SVG aspect ratio, and Lighthouse badge identifies itself as Lighthouse CI.
- **Actual Behavior:** Displays `98.31% branches` (actual: `99.15%`) and `91.86% baseline` (actual: `99.53%`); CSS enforces fixed `width: 145px; height: 20px` on variable-width GitHub SVGs; `LightHouseCI.yml:3` is named `CI` so its badge renders `"CI"` rather than `"Lighthouse CI"`.
- **Impact:** Outdated metrics on a QA Lead's testing-practice showcase undermine attention-to-detail credibility.
- **Fix:** Update metrics (or qualify clearly), use `height: 20px; width: auto;` on `.testing-badge img`, and rename `LightHouseCI.yml` to `Lighthouse CI`.

### BUG-12 — Hero Landmark Missing (`best-practice` `region` Violations)
- **Severity:** **Low**
- **Location:** `index.html:115-128`
- **Reproducible Scenario:** Run axe-core with `best-practice` rules on `/`.
- **Expected Behavior:** All page content resides within ARIA landmarks.
- **Actual Behavior:** 5 `region` violations across `#hero` elements (`h1`, `p`, social links) because `<section id="hero">` sits outside `<main>` and has no `aria-label`/`aria-labelledby`.
- **Impact:** Screen-reader landmark navigation skips the hero introduction and primary social links.
- **Fix:** Add `aria-label="Introduction"` to `<section id="hero">` (or move `#hero` inside `<main>` with owner approval).

### BUG-13 — JS-Dependent Controls Remain Visible & Non-Functional Without JavaScript
- **Severity:** **Low**
- **Location:** `index.html:88,94,125,402-410,761,881`; `assets/css/styles.css:333-343,967-969`
- **Reproducible Scenario:** Load `/` with JavaScript disabled in OS dark mode.
- **Expected Behavior:** JS-only buttons either gracefully hide via `html:not(.js)` (like `.toolcloud-section`) or remain accurately styled.
- **Actual Behavior:** `.theme-toggle`, `.copy-email`, `.filters`, and `.mobile-nav-toggle` all render as clickable buttons that do nothing, and `.theme-toggle` displays the moon icon while already in OS dark mode.
- **Impact:** Confusing dead UI controls for no-JS users.
- **Fix:** Hide JS-only controls (`.theme-toggle`, `.copy-email`, `.filters`) under `html:not(.js)` and provide an accessible CSS-only fallback or static links for mobile navigation without JS.

---

## H. Testing & Coverage Assessment

### Executed Test Commands & Verified Results
All configured test suites were executed directly in this audit (note: Windows PowerShell ExecutionPolicy blocks `npm.ps1`, so commands were invoked via `npm.cmd`; Playwright and Stryker required local loopback/socket permissions outside the restricted sandbox):

| Suite | Command Executed | Exit Code | Duration | Result |
|---|---|---|---|---|
| **Jest Unit, Structure & Coverage** | `npm.cmd run test:coverage` | `0` | `24.4s` | **3/3 suites, 150/150 tests passed** (`tests/main.test.js`: 76, `tests/index.html.test.js` + `tests/static-files.test.js`: 74) |
| **Playwright Accessibility (WCAG 2.2 AA)** | `npm.cmd run test:accessibility` | `0` | `12.7s` | **2/2 tests passed** (light & dark at default 1280×720 initial state) |
| **Playwright Visual Regression** | `npm.cmd run test:visual` | `0` | `18.4s` | **7/7 tests passed** (13 snapshots matched within `maxDiffPixelRatio: 0.005`) |
| **Stryker Mutation Testing** | `npm.cmd run test:mutation` | `0` | `20m 45s` | **99.53% reported score** (`290` killed, **`135` timed out**, `2` survived, `25` ignored, `0` no-cov, `0` errors) |
| **Dependency Security Audit** | `npm.cmd audit --json` | `1` | `<2s` | **24 devDependency advisories** (`1` Critical, `1` High, `22` Moderate) |

### Jest Coverage Breakdown (`assets/js/main.js`)
| Metric | Measured | Threshold (`jest.config.js`) | Status |
|---|---|---|---|
| **Statements** | `99.6%` (`250/251`) | `≥ 95%` | Pass |
| **Branches** | `99.15%` (`118/119`) | `≥ 90%` | Pass |
| **Functions** | `100%` (`58/58`) | `≥ 95%` | Pass |
| **Lines** | `100%` (`221/221`) | `≥ 95%` | Pass |
| **Uncovered Line** | Line `55` (`if (!el) return;` defensive guard in `scrollto`) | — | Acceptable |

### Critical Diagnosis: Stryker Mutation Testing Timeout Inflation
Inspecting `reports/stryker-incremental.json` revealed a critical testing-reliability flaw behind the `99.53%` score:
- **Total Instrumented Mutants:** `452` (`427` tested + `25` ignored across lines `55`, `161`, `306`, `389`).
- **Timeouts:** **`135` of `427` tested mutants (`31.6%`) timed out** across **71 distinct lines**, including trivial non-looping expressions such as `main.js:24-26` (theme `aria-label` string literals), `main.js:50` (`if (sideToggle)`), `main.js:91-93` (`Typed` init), `main.js:227` (tool count `aria-label`), and `main.js:259` (`counting` boolean).
- **Root Cause:** Every `loadPage()` call in `tests/main.test.js` synchronously parses the 68.4 KB `index.html` via jsdom's `DOMParser` and executes the full top-level IIFE (including creating an uncleaned `setInterval(tick, 30000)` at `main.js:141`). When Stryker mutates any startup line covered by all ~76 tests across 4 concurrent CPU-bound workers, Jest exceeds Stryker's default per-mutant timeout (`5000ms + 1.5×`). Because Stryker scores `Timeout` identically to `Killed`, **`135` performance-induced timeouts inflated the mutation score** from a confirmed-kill floor of `290/427 (67.9%)` to `425/427 (99.53%)` and stretched runtime to `20m 45s`.
- **Two Actual Survivors (both equivalent):**
  1. `assets/js/main.js:253:17` (`BlockStatement`): `catch (e) { return false; }` → `catch (e) {}` (returns `undefined`, still falsy).
  2. `assets/js/main.js:315:29` (`StringLiteral`): `reject(new Error("Copy command failed"))` → `reject(new Error(""))` — survived because `// Stryker disable next-line all` on line `314` sits between `if` and `else` and does not apply to line `315`.

### Missing Critical Test Scenarios
1. **Revealed-DOM, Mobile & `404.html` Accessibility:** No axe-core scan runs with `[data-reveal]` visible (`reducedMotion: "reduce"` or scrolled), at `375px` mobile width, with the mobile drawer open, with validation errors/tool-cloud results open, or on `404.html`.
2. **Full-Page & Dark-Print Visual Regression:** Responsive snapshots only capture the hero and `#testing`; `#about`, `#resume`, `#tool-cloud`, `#portfolio`, `#services`, `#contact`, `footer`, and dark-mode/no-JS print are untested.
3. **Real-Browser Functional E2E (`ROADMAP 2.2`, `2.14`):** No Playwright tests verify real-browser theme persistence, portfolio filtering, tool-cloud linking, mobile drawer interactions, copy-email clipboard, malformed hash handling (`/#123`), whitespace form submission, or GoatCounter network contracts.
4. **Service Worker Offline & CSP Runtime Tests (`ROADMAP 2.10`):** `sw.js` has zero unit or Playwright runtime tests (only regex file-existence checks in `tests/static-files.test.js`).
5. **Docker Container Verification (`ROADMAP 2.9`):** No automated test builds the Docker image or asserts HTTP 404, dotfile blocking, absence of `playwright.config.js`, HTTP security headers, or healthcheck status.
6. **HTML/CSS Linting & External Link Checking (`ROADMAP 2.1`):** No automated validation catches invalid CSS (`transition-delay: 0`), dead selectors, heading outline skips, or broken external links (`credly.com`, `istqb.in`).
7. **Full `llms.txt` JSON-LD Sync:** `tests/index.html.test.js` checks selected fields rather than deep equality between `index.html` and `llms.txt`.

---

## I. Architecture & Maintainability Review

### Architectural Strengths
- **Framework-free Simplicity:** Zero runtime npm dependencies, zero build-pipeline fragility, ~15 KB of custom JS with clean progressive DOM construction (`createElement` / `textContent`, zero `innerHTML`).
- **Well-Scoped Static Security Model:** Hash-based inline script CSP verified automatically by tests; cookieless first-party-initiated GoatCounter beacons without loading third-party analytics JavaScript.
- **Disciplined Content Governance:** `llms.txt` serves as an explicit single source of truth for approved résumé facts, enforced across JSON-LD and HTML tests.

### Architectural Weaknesses & Recommendations
1. **Duplicated Design-Token & Dark-Theme Rules:** Light/dark/OS-dark colour tokens are duplicated across `styles.css` (lines `8-73`) and `404.html` (lines `24-68`), and the hero dark-mode block is duplicated verbatim between `:root[data-theme="dark"]` and `@media (prefers-color-scheme: dark)` in `hero.css` (lines `356-451`). While tests guard against drift, the maintenance cost is high whenever a token changes. *Recommendation:* Keep the sync tests and consider unifying print/no-JS dark rules via CSS custom property inheritance cleanly.
2. **Template Boundary Friction:** Preserving BootstrapMade markup/CSS verbatim in `hero.css` has preserved three upstream defects (`992px` vs `1200px` breakpoint mismatch, `outline: none !important`, and `aos.css` no-JS opacity trap). *Recommendation:* Secure owner sign-off (marked 🔒 in `ROADMAP.md`) for targeted surgical fixes to `hero.css` and AOS removal (`0.10`).
3. **Monolithic IIFE & Test Performance Coupling:** `assets/js/main.js` bundles 11 independent behaviors into a single auto-executing IIFE. While simple for browsers, it forces every unit test to reload/parse the entire 68 KB DOM and execute all 11 subsystems (driving Stryker's 135 timeouts). *Recommendation:* Extract pure helpers (e.g., hash lookup, validation, tool-cloud aggregation, GoatCounter URL builder) or optimize `tests/helpers.js` (clone pre-parsed template DOM instead of re-running `DOMParser.parseFromString()` 76 times per mutant, and clear intervals).
4. **Branch & CI Governance Drift:** `Version-30` (`0ee07cc`) and `origin/master` (`005cc1a`) have diverged meaningfully: `origin/master` patched `cross-spawn` (PR #47) **and** disabled automatic `push`/`pull_request` triggers on `quality-gates.yml` (`7d9eb15`), contradicting `CLAUDE.md:20`, `README.md:118`, and `DEPLOY.md:71` which state quality gates run automatically on every push and PR. *Recommendation:* Reconcile `Version-30` and `master`, restore fast `push`/`pull_request` gates (keeping slow Stryker on PR/schedule/manual or cached incremental), and delete stale feature branches.
5. **Analytics Signal Quality:** `main.js:258-279` does not skip speculative browser prerenders (`document.visibilityState === "prerender"`) or headless automation (`navigator.webdriver`), and does not guard `new URL(canonical.href)` with `try/catch`.

---

## J. Dependency & Configuration Review

### Vendored Runtime Assets
- **`assets/vendor/typed.js/typed.min.js` (`v2.0.12`):** Released in 2021; uses `innerHTML` by default (`contentType: "html"`), injects inline `<style>` (forcing `style-src 'unsafe-inline'`), and references missing `typed.min.js.map`. Strongly recommended to replace with ~30 lines of vanilla JS (Roadmap `3.10`).
- **`assets/vendor/aos/{aos.css,aos.js}`:** Unversioned 2.x bundle (40.7 KB) used for a single hero animation; causes no-JS hero invisibility (`BUG-02`) and runs a global `MutationObserver`. Strongly recommended to remove (Roadmap `0.10`).

### npm `devDependencies` (`package.json` / `package-lock.json`)
- **Outdated Direct Packages (`npm outdated`):**
  - `@playwright/test`: `1.65.1` → `1.66.0`
  - `@stryker-mutator/core`: `10.0.0` → `10.1.1`
  - `@stryker-mutator/jest-runner`: `10.0.0` → `10.1.1`
- **Vulnerable Transitive Packages (`npm audit` on `Version-30`):** `cross-spawn` (`7.0.6`, Critical — patched to `7.1.2` on `origin/master`), `ws` (High), `minimatch`, `glob`, `qs`, `typed-rest-client` (Moderate). Note: `npm audit` metadata reports `prod: 1` (the root workspace itself) and `dev: 534`; zero npm packages ship to production.
- **Missing License File:** `README.md:189` declares MIT License, but no `LICENSE` file exists in the repository.

### Configuration Audit
| File | Findings |
|---|---|
| `Dockerfile` | Lowercase `From` (line 1); `COPY .` + separate `RUN rm -rf` leaks build files in earlier layer and copies non-ignored files (`SEC-01`); runs as `root`; tag not digest-pinned. |
| `.dockerignore` | Missing `playwright.config.js`, `playwright-report`, `test-results`, `.gitignore`, `.dockerignore` (`SEC-01`). |
| `docker/nginx.conf` | Missing HTTP security headers (`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), missing `server_tokens off;`, missing dotfile deny rule (`location ~ /\.`), missing `gzip on;` and asset caching (`SEC-03`, `PERF-05`). |
| `.github/workflows/quality-gates.yml` | Good `permissions: contents: read`. Missing `timeout-minutes` on 3 jobs, missing `concurrency` cancellation, runs `accessibility` on `windows-latest` unnecessarily, does not cache `reports/stryker-incremental.json` or upload mutation HTML report, pins actions by mutable tags (`@v4`/`@v5`). Note: `origin/master` commit `7d9eb15` removed `push`/`pull_request` triggers. |
| `.github/workflows/LightHouseCI.yml` | Missing `permissions:` block (`SEC-04`); misleading `name: CI` (`BUG-11`); mutable tag `foo-software/lighthouse-check-action@v12.0.1`; only audits live URL manually (`workflow_dispatch`). |
| `stryker.config.json` | Solid `thresholds.break: 90` and `incremental: true`, but `concurrency: 4` with default timeouts caused 135/427 false timeouts (`31.6%`) under jsdom DOM parsing load. Consider `timeoutMS: 15000`, `timeoutFactor: 2.5`, and faster DOM cloning in `tests/helpers.js`. |
| `playwright.config.js` | Properly runs sequentially (`workers: 1`), binds `127.0.0.1:8123`, retains trace/screenshot on failure. Both specs share `playwright-report/`, requiring sequential execution as documented in `AGENTS.md`. |
| `.gitignore` | Properly ignores `.vscode/settings.json`, `node_modules/`, `coverage/`, `reports/`, `.stryker-tmp/`, `playwright-report/`, `test-results/`. |

---

## K. Production Readiness Checklist

| Domain | Check | Status | Notes |
|---|---|---|---|
| **Security** | No hardcoded secrets in source or git history | **PASS** | Verified working tree & historical `forms/config.php` |
| **Security** | CSP & Referrer-Policy active with zero runtime violations | **PASS** | Verified in Chromium on `/` and `/404.html` |
| ~~**Security**~~ | ~~Container excludes test/config files & dotfiles~~ | **PASS** *(was ~~FAIL~~)* | ~~`playwright.config.js`, dotfiles, and local Playwright reports exposed (`SEC-01`)~~ — Fixed 2026-12-14: explicit `Dockerfile` allowlist, updated `.dockerignore`, dotfile `return 404` in `docker/nginx.conf`, guarded by `tests/static-files.test.js`. |
| ~~**Security**~~ | ~~HTTP security headers (`frame-ancestors`, `nosniff`) in Docker/nginx~~ | **PASS** *(was ~~FAIL~~)* | ~~None configured in `docker/nginx.conf` (`SEC-03`)~~ — Fixed 2026-12-14: `server_tokens off` and `CSP frame-ancestors 'none'`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (`always`, including `location = /sw.js`), guarded by `tests/static-files.test.js`. |
| **Security** | CI workflows enforce least-privilege `permissions` & pinned SHAs | **FAIL** | `LightHouseCI.yml` lacks `permissions`; mutable tags used (`SEC-04`) |
| **Security** | DevDependencies free of Critical/High advisories | **FAIL** | `Version-30` lacks `cross-spawn` fix from `origin/master`; `ws` High open (`SEC-02`) |
| ~~**Accessibility**~~ | ~~Zero WCAG 2.2 AA violations across all visible states & viewports~~ | **PASS** *(was ~~FAIL~~)* | ~~12 real contrast violations in Light/Mobile (`BUG-01`); missing focus ring (`BUG-04`)~~ — Fixed 2026-12-14: light `--ink-3` (`#645e55`) & `--accent` (`#ab3e17`, synced with `404.html` + CSP hash), removed `outline: none !important` in `hero.css`, expanded `tests/accessibility.spec.js` (6/6 pass). |
| **Accessibility** | Reduced motion respected & moving content pausable | **FAIL** | Typed.js runs under reduced motion; ticker has no pause button (`BUG-09`) |
| **Reliability** | Progressive enhancement without JavaScript | **FAIL** | Hero invisible (`opacity: 0`) without JS (`BUG-02`); print breaks in no-JS OS dark (`BUG-06`) |
| **Reliability** | Graceful handling of malformed URLs & inputs | **FAIL** | `/#123` throws uncaught `DOMException` (`BUG-03`); whitespace passes form (`BUG-07`) |
| **Reliability** | Offline PWA reload & clean SW cache-miss handling | **WARN** | Reload works, but uncached misses throw `TypeError` & SWR lacks `waitUntil` (`BUG-08`) |
| **Performance** | Fonts non-blocking (`display=swap`) & optimized images | **FAIL** | 28 legacy fonts without `display=swap`; unoptimized 2400px hero & 600px badges (`PERF-01`/`02`) |
| **Performance** | Compression & cache headers in Docker nginx | **FAIL** | No `gzip` or static asset `Cache-Control` (`PERF-05`) |
| **Testing** | Unit, accessibility, visual, and mutation suites passing | **WARN** | All pass, but a11y/visual/Stryker have proven coverage/timeout blind spots |
| **Deployment & Ops** | Branches synchronized & automated CI gates active on `master` | **FAIL** | `Version-30` diverged from `origin/master`; push/PR triggers removed on `origin/master` |
| **Monitoring** | Analytics live provisioning & uptime/freshness alerts | **WARN** | GoatCounter `mitesh411` account unverified externally; uptime/expiry checks open (`5.4`/`5.5`) |

---

## L. Prioritized Remediation Roadmap

### P0 — Critical (Fix Immediately / Before Any Containerized Deployment)
| Priority | Action | Addresses | Complexity | Affected Modules |
|---|---|---|---|---|
| ~~**P0.1**~~ | ~~Replace `COPY .` in `Dockerfile` with explicit allowlist of site files, add Playwright/dotfile entries to `.dockerignore`, and add `location ~ /\. { return 404; }` in `docker/nginx.conf`.~~ *(Completed 2026-12-14)* | ~~`SEC-01`~~ | **Low** | `Dockerfile`, `.dockerignore`, `docker/nginx.conf` |
| **P0.2** | Reconcile `Version-30` with `origin/master` (bringing in `cross-spawn@7.1.2` Critical fix), update `ws` and outdated `devDependencies`, and confirm intended CI triggers on `quality-gates.yml`. | `SEC-02`, Branch Drift | **Low** | `package.json`, `package-lock.json`, `.github/workflows/quality-gates.yml` |

### P1 — High (Fix Before Next Production Release)
| Priority | Action | Addresses | Complexity | Affected Modules |
|---|---|---|---|---|
| ~~**P1.1**~~ | ~~Fix all 12 WCAG 2.2 AA contrast violations (`.service__num` token + light `--accent` or `.fig__big small` sizing at 375px), remove `outline: none !important` on `.mobile-nav-toggle`, and expand `tests/accessibility.spec.js` to scan revealed DOM, `375px` + open drawer, and `404.html`.~~ *(Completed 2026-12-14)* | ~~`BUG-01`, `BUG-04`, `2.3`~~ | **Low** | `assets/css/styles.css`, `assets/css/hero.css`, `tests/accessibility.spec.js` |
| **P1.2** | Restore no-JS hero visibility (`html:not(.js) [data-aos] { opacity: 1 !important; transform: none !important; }` or execute Roadmap `0.10` to remove AOS completely). | `BUG-02`, `PERF-03`, `CQ-01` | **Low** | `index.html`, `assets/css/styles.css`, `assets/js/main.js`, `sw.js`, `assets/vendor/aos/` |
| **P1.3** | ~~Harden `docker/nginx.conf` with HTTP security headers (`frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `server_tokens off;`)~~ *(Completed 2026-12-14)* and add `gzip on;` (`PERF-05`). | ~~`SEC-03`~~, `PERF-05` | **Low** | `docker/nginx.conf` |
| **P1.4** | Add `permissions: { contents: read }` to `LightHouseCI.yml`, rename workflow to `Lighthouse CI`, and pin Actions to commit SHAs across both workflows. | `SEC-04`, `CQ-09`, `BUG-11` | **Low** | `.github/workflows/LightHouseCI.yml`, `.github/workflows/quality-gates.yml` |
| **P1.5** | Eliminate Stryker's 135 false timeouts: clone a cached DOM fragment in `tests/helpers.js` instead of re-parsing 68 KB HTML per test, clear `setInterval` handles, raise `timeoutMS`, fix the `main.js:314` Stryker pragma, and suppress `main.js:253` equivalent mutant. Re-run Stryker to establish a true kill rate. | `2.13`, `CQ-03`, `CQ-10`, `PERF-07` | **Medium** | `tests/helpers.js`, `assets/js/main.js`, `stryker.config.json` |
| **P1.6** | Fix malformed URL hash crash (`document.getElementById` with `try/catch`), whitespace-only contact form validation & full-form validation on submit, and no-JS OS-dark `@media print` specificity bug. | `BUG-03`, `BUG-06`, `BUG-07`, `SEC-06` | **Low** | `assets/js/main.js`, `assets/css/styles.css`, `tests/main.test.js` |

### P2 — Medium (Fix in Next Development Cycle)
| Priority | Action | Addresses | Complexity | Affected Modules |
|---|---|---|---|---|
| **P2.1** | Fix Google Fonts loading: migrate `index.html:42` to CSS2 with `&display=swap` and drop unused weights; convert `hero-bg.jpg` to AVIF/WebP + preload; resize AWS/Azure badges to 192×192; add `loading="lazy"` to `#testing` badges. | `PERF-01`, `PERF-02` | **Medium** | `index.html`, `assets/css/styles.css`, `assets/img/`, `sw.js` |
| **P2.2** | Harden `sw.js`: wrap background cache writes in `event.waitUntil()`, return a valid offline `Response` on cache misses, avoid caching unknown opaque error responses, and resolve unused `"404.html"` precache entry. Add Playwright offline + CSP test (Roadmap `2.10`). | `BUG-08`, `PERF-06`, `3.5` | **Medium** | `sw.js`, `tests/` |
| **P2.3** | Align `hero.css` responsive breakpoints (`991.98px` / `992px`) to eliminate the 992–1199px dual-menu overlap (with owner sign-off 🔒), and change scroll-spy upper bound to `<` (`main.js:76`) with `requestAnimationFrame` throttling. | `BUG-05`, `BUG-10`, `PERF-04` | **Low** | `assets/css/hero.css`, `assets/js/main.js`, `tests/main.test.js` |
| **P2.4** | Expand `tests/visual-regression.spec.js` to cover full page sections (or key chapters), dark-mode print, and distinct badge mocks; update `#testing` metrics, add `target="_blank" rel="noopener"` to workflow links, and fix badge CSS sizing. | `2.4`, `2.6`, `BUG-11`, `CQ-07` | **Medium** | `tests/visual-regression.spec.js`, `index.html`, `assets/css/styles.css`, snapshots |
| **P2.5** | Fix remaining semantic/accessibility issues: `.case__title`/`.service__title` `<h2>`→`<h3>`, `aria-label` on `tool__count` & `.ticker`, `#hero` landmark label, reduced-motion guard on `Typed`, and ticker pause control. | `CQ-02`, `CQ-06`, `BUG-09`, `BUG-12`, `0.7`, `6.3` | **Low** | `index.html`, `assets/js/main.js`, `assets/css/styles.css`, `tests/` |
| **P2.6** | Optimize CI workflow: move `accessibility` to `ubuntu-latest`, add `timeout-minutes` & `concurrency` groups, cache `reports/stryker-incremental.json`, upload mutation HTML reports, and add Docker smoke test (`2.9`). | `PERF-07`, `2.9` | **Low** | `.github/workflows/quality-gates.yml` |

### P3 — Low (Long-Term Improvements)
| Priority | Action | Addresses | Complexity | Affected Modules |
|---|---|---|---|---|
| **P3.1** | Replace Typed.js with ~30 lines of vanilla JS (`3.10`), migrate inline `style=` attributes to classes/CSS rules (`3.8`), drop `'unsafe-inline'` from `style-src`, add `upgrade-insecure-requests` to `404.html`, and enable Trusted Types (`3.9`). | `SEC-05`, `CQ-08`, `PERF-03` | **Medium** | `index.html`, `404.html`, `assets/js/main.js`, `assets/css/styles.css`, `assets/vendor/typed.js/` |
| **P3.2** | Clean up dead CSS selectors (`hero.css`), reconcile documentation drift (`CLAUDE.md`, `README.md`, `ROADMAP.md`, `PRD.md`), add `LICENSE` file, align `AGENTS.md` comment rules, hide JS-only buttons under `html:not(.js)`, and add `prerender`/`webdriver` guards to GoatCounter `count()`. | `CQ-04`, `CQ-05`, `CQ-11`, `BUG-13`, `5.1` | **Low** | `assets/css/`, `assets/js/main.js`, `*.md`, `LICENSE` |
| **P3.3** | Add lightweight static quality checks (`html-validate`, `stylelint`, `lychee` link check, Dependabot config for npm/Actions/Docker, and `llms.txt` full JSON-LD equality test). | `2.1`, `2.7`, `2.16` | **Medium** | `.github/`, `package.json`, `tests/` |

---

## M. Final Assessment

### Overall Codebase Health Rating
**7.4 / 10** — Strong static web engineering fundamentals, clean vanilla JavaScript, solid `<meta>` CSP, and thorough Jest unit coverage; held back by real WCAG 2.2 AA contrast failures hidden behind test blind spots, no-JS hero invisibility, Stryker timeout inflation, Docker container packaging/header gaps, and branch/documentation drift.

### Roadmap Implementation Accuracy
- **22 completed/shipped items verified** (`5` struck-through in `ROADMAP.md`, `17` previously shipped in `PRD.md` & git history):
  - **Verified Complete:** `13 / 22` (**59.1%**) — `0.1`, `0.2`, `0.3`, `0.4`, `0.5`, `0.6`, `1.5 [orig]`, `1.6 [orig]`, `2.8`, `2.11`, `3.3`, `3.6`, `6.2`
  - **Partially Implemented:** `9 / 22` (**40.9%**) — `1.2`, `2.3`, `2.4`, `2.6`, `2.13`, `3.5`, `3.7`, `4.5`, `5.1`
  - **Incorrectly Implemented / Not Implemented / Unable to Verify:** `0 / 22` (**0%**)
  - *Notable pattern:* All 5 newly struck-through items in `ROADMAP.md` (`2.3`, `2.4`, `2.6`, `2.13`, `5.1`) landed core functionality but contain verified completeness or reliability gaps preventing a full `Verified Complete` verdict.

### Findings Summary by Severity
Every unique finding across Sections D (`CQ`), E (`SEC`), F (`PERF`), and G (`BUG`) is accounted for below (total: **38 findings**; `0` Critical runtime defects, `5` High, `15` Medium, `16` Low, `2` Informational):

| Severity | Security (`SEC`) | Bugs (`BUG`) | Performance (`PERF`) | Code Quality (`CQ`) | Total |
|---|:-:|:-:|:-:|:-:|:-:|
| **Critical** | 0 | 0 | 0 | 0 | **0** |
| **High** | 2 (`SEC-01`, `SEC-02`) | 2 (`BUG-01`, `BUG-02`) | 1 (`PERF-01`) | 0 | **5** |
| **Medium** | 2 (`SEC-03`, `SEC-04`) | 6 (`BUG-03`–`BUG-08`) | 4 (`PERF-02`–`PERF-05`) | 3 (`CQ-01`–`CQ-03`) | **15** |
| **Low** | 2 (`SEC-05`, `SEC-06`) | 5 (`BUG-09`–`BUG-13`) | 2 (`PERF-06`, `PERF-07`) | 7 (`CQ-04`–`CQ-10`) | **16** |
| **Informational** | 1 (`SEC-07`) | 0 | 0 | 1 (`CQ-11`) | **2** |
| **Total** | **7** | **13** | **7** | **11** | **38** |

*(Note: `SEC-02` contains a **Critical** upstream npm advisory in `cross-spawn@7.0.6` on `Version-30`, rated **High** at the project level because it affects Windows dev/CI tooling only and is never shipped to production visitors—and is already patched on `origin/master`.)*

### Critical Blockers
- **For Docker Container Deployment:** `SEC-01` (exposing `playwright.config.js`, dotfiles, and local test reports via `COPY .`) and `SEC-03` (zero HTTP security headers).
- **For Quality-Claim Credibility on GitHub Pages:** `BUG-01` (12 real WCAG 2.2 AA color-contrast failures on Light/Mobile), `BUG-02` (hero invisible without JS), and Stryker's 135 false timeouts (`2.13`).

### Production Readiness Verdict
- **GitHub Pages Static Deployment:** **Conditionally Ready** — Safe to serve today from a runtime security perspective, but **P1 accessibility (`BUG-01`, `BUG-04`), progressive-enhancement (`BUG-02`, `BUG-06`), hash/form (`BUG-03`, `BUG-07`), and stale-metric (`BUG-11`) fixes** should be resolved before promoting the site's quality gates as a QA Lead showcase.
- **Docker Container Deployment:** **Not Ready** — Must resolve `SEC-01` and `SEC-03` before exposing the container to any untrusted network.

### Recommended Next Steps
1. **Sync branches first:** Merge `origin/master` (`005cc1a`) into `Version-30` (or vice versa) to absorb `cross-spawn@7.1.2` and intentionally decide on `quality-gates.yml` triggers.
2. **Close the P0/P1 accessibility & container gaps** in one focused PR (explicit `Dockerfile` allowlist + `docker/nginx.conf` security headers, Light/Mobile contrast fixes + expanded `tests/accessibility.spec.js`, no-JS hero/print fixes, safe hash/form validation, and `LightHouseCI.yml` permissions/name).
3. **Fix Stryker timeout saturation** (`tests/helpers.js` DOM cloning + interval cleanup + `main.js:314` pragma), re-run `npm run test:mutation` to verify the genuine kill rate, and update `#testing` metrics and `ROADMAP.md` (pruning committed rows and syncing docs).
4. **Update `?v=` in `index.html` and `VERSION` in `sw.js`** together on the release commit, then verify the live GoatCounter `mitesh411` dashboard and GitHub Pages HTTPS settings.
