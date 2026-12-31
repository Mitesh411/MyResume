# [Mitesh Dandade — QA Lead & Test Automation](https://mitesh411.github.io/MyResume/)

The personal resume and portfolio site of Mitesh Dandade, a QA Lead with 8+ years in CI-driven test automation for SaaS and product companies.

**Live site:** https://mitesh411.github.io/MyResume/

## Overview

The site is one static page made of HTML, CSS and plain JavaScript. It has no framework, no build step and no backend; npm is used only to run the tests. Visitors move between sections with a floating menu on the left; on phones the menu becomes a slide-out drawer.

### Sections

| Menu item | Section | What it contains |
|---|---|---|
| Home | `#hero` | Animated name and a short introduction, with social links |
| About | `#about` | Background, working approach and principles |
| Resume | `#resume` | Career timeline, toolbox, a tool cloud linking each tool to its case studies, certifications with badges, and education |
| Portfolio | `#portfolio` | Nine case studies with measured outcomes, filterable by area |
| Services | `#services` | Eight areas of specialisation, each backed by a real result |
| Contact | `#contact` | Email, LinkedIn, GitHub and a contact form |

### Features

- **Light and dark themes.** A toggle at the top right switches themes and remembers the choice. Without JavaScript, the site follows the device's setting.
- **Responsive layout.** The editorial 12-column grid stacks into one column on phones.
- **Verified certifications.** The AWS and Azure badges link to their Credly records, and the ISTQB badge links to ISTQB India.
- **Static contact form.** It opens the visitor's own email app with the message filled in, so no server is needed.
- **Tool cloud.** Every tool tagged on a case study appears as a button, sized by how many projects used it. Choosing one lists links to those case studies.
- **Works offline and installs like an app.** A web app manifest and a small service worker (`sw.js`) cache the page after the first visit, so it opens without a connection and can be added to a phone's home screen.
- **Privacy-friendly analytics.** [GoatCounter](https://www.goatcounter.com/) counts visits, copy-email clicks, contact-form submissions, printed résumés and CV downloads. It uses no cookies and stores nothing on the visitor's device, so no consent banner is needed. `main.js` sends the hits directly (no third-party script), and only from the live site, never from local or Docker previews.
- **Security policy.** A Content Security Policy and a referrer policy are set with `<meta>` tags, because GitHub Pages can't send custom headers.
- **Light icons.** Icons are an inline SVG sprite of 11 symbols instead of two icon fonts (about 2.4 MB removed).
- **Copy email.** Every email address has a **Copy** button that copies it and shows a "Copied" toast.
- **Printable résumé.** Printing the page (or saving it as PDF) gives a clean one-page A4 résumé: experience, skills and certifications in black on white, without the menu, portfolio or contact form.
- **Accessibility.** The site has a skip link, semantic headings, focus styles and labelled controls, and it respects reduced-motion settings.
- **Structured data.** The page includes Schema.org `WebSite` + `ProfilePage` JSON-LD (wrapping `Person` as `mainEntity` with employer, university, the three certifications, skills, email and image), `og:locale` (`en_IN`), and an `llms.txt` for search engines and AI tools.
- **Predictable Hero landing on load/reload.** Every initial page load or browser refresh resets scroll to the Hero section (`#hero`) and clears persisted URL hashes, while preserving smooth in-page navigation afterward.
- **Visible test practice.** A "How this site is tested" panel explains the test pyramid, coverage and mutation scores, and links to the live CI workflow badges.

## Project structure

```
MyResume/
├── index.html              # The whole site
├── 404.html                # "Page not found" page (self-contained: inline CSS, no relative paths)
├── manifest.webmanifest    # Web app manifest (name, colours, icons) for installing the site
├── sw.js                   # Service worker: offline cache (VERSION must match the ?v= in index.html)
├── robots.txt              # Crawler rules and sitemap pointer
├── sitemap.xml             # XML sitemap for search engines
├── assets/
│   ├── css/
│   │   ├── styles.css      # Design system: colour tokens, light/dark themes, grid, components
│   │   └── hero.css        # Hero and side-menu styles (from the BootstrapMade template) + hero dark theme
│   ├── js/
│   │   └── main.js         # Theme toggle, side menu, Typed/AOS, reveal-on-scroll, filters, contact form, analytics
│   ├── img/
│   │   ├── hero-bg.jpg     # Hero and page background
│   │   ├── favicon.svg
│   │   ├── icons/          # App icons: 192, 512, maskable 512, Apple touch 180
│   │   ├── og-card.png     # 1200×630 preview image for LinkedIn, Slack and other link shares
│   │   └── badges/         # AWS, Azure and ISTQB certification badges
│   └── vendor/             # Typed.js and AOS (stored locally)
├── scripts/
│   └── bump.js             # Dev-only script (`npm run bump`) to sync ?v= in index.html and VERSION in sw.js
├── tests/
│   ├── main.test.js        # Unit tests for assets/js/main.js, run against the real index.html
│   ├── index.html.test.js  # Structural checks: navigation, accessibility, SEO, asset paths
│   ├── static-files.test.js # Checks for 404.html, robots.txt, sitemap.xml, manifest, sw.js, Docker/nginx, tokens
│   ├── helpers.js          # Loads the page into jsdom and mocks browser APIs
│   ├── accessibility.spec.js # Playwright + axe checks for WCAG 2.2 AA in both themes (desktop, mobile drawer, 404)
│   ├── visual-regression.spec.js # Responsive and print screenshots
│   └── visual-regression.spec.js-snapshots/ # Committed Windows Chromium baselines
├── package.json            # Test scripts and dev dependencies (Jest, jsdom, Playwright, axe-core, Stryker)
├── package-lock.json       # Reproducible npm test-tool dependencies
├── jest.config.js          # Test environment, coverage target and thresholds
├── stryker.config.json     # Mutation testing (Stryker) for assets/js/main.js
├── playwright.config.js    # Browser test settings and local HTTP server
├── README.md               # Project overview, local setup, tests and deployment
├── DEPLOY.md               # Step-by-step publishing guide for beginners
├── ROADMAP.md              # Prioritised future work (static HTML/CSS/JS only)
├── PRD.md                  # 12-month narrative roadmap for leadership: initiatives tied to business outcomes
├── SECURITY-REVIEW.md      # Security assessment report and checklist
├── CODE_REVIEW_AUDIT_REPORT.md # Comprehensive code review, security, quality and readiness audit
├── Dockerfile              # nginx image that serves an explicit allowlist of public site files
├── docker/
│   └── nginx.conf          # nginx site config: 404 page, dotfile block, HTTP security headers, no-cache sw.js, manifest type
├── .github/workflows/
│   ├── quality-gates.yml   # Manual (workflow_dispatch) unit/coverage, accessibility, visual and mutation jobs
│   └── LightHouseCI.yml    # Manual Lighthouse audit of the live site
├── .dockerignore           # Keeps tests, Playwright config/reports, node_modules, dotfiles and docs out of the image
├── .gitignore              # Keeps node_modules, coverage, mutation/Playwright reports and local editor files untracked
├── llms.txt                # Site facts and SEO guidance for search engines and AI tools
├── AGENTS.md               # Repository guidance for coding agents
└── CLAUDE.md               # Notes for AI coding assistants
```

## Run it locally

You don't need to install anything.

- **Quickest:** open `index.html` in your browser.
- **With a local server:** use this to check behaviour that depends on a real web server.
  ```bash
  python -m http.server
  ```
  Then visit http://localhost:8000.

## Tests and coverage

The tests use [Jest](https://jestjs.io/) with jsdom and Playwright's Chromium browser. They need [Node.js](https://nodejs.org/) 20 or later.

```bash
npm install                    # once
npm test                       # Jest unit, structure and static-file suites
npm run test:coverage          # Jest with coverage thresholds
npm run test:accessibility     # axe / WCAG 2.2 AA, light and dark
npm run test:visual            # responsive and print screenshot comparisons
npm run test:mutation          # Stryker mutation testing on main.js (about 20 min)
npx playwright install chromium # once, for browser tests
```

The coverage report opens from `coverage/lcov-report/index.html`. Coverage is measured on `assets/js/main.js`, the site's only script with logic, and the run fails if it drops below the thresholds in `jest.config.js`.

- Playwright uses the Python 3 HTTP server configured in `playwright.config.js`. Visual baselines are Windows Chromium screenshots; review changes before refreshing them with `npx playwright test tests/visual-regression.spec.js --update-snapshots`.
- The test pyramid is represented by Jest unit/structure tests, real-browser axe checks, then responsive and print screenshot comparisons. Both the quality-gates workflow and the Lighthouse workflow run manually via `workflow_dispatch` from the repository's **Actions** tab.
- **`tests/main.test.js`** loads the real `index.html` and checks every behaviour in `main.js`: the theme toggle, side menu and scroll highlighting, Typed and AOS start-up, reveal-on-scroll, the clock, the portfolio filters, the tool cloud, the copy-email buttons, service-worker registration, contact-form validation and analytics (page views, events, live-site-only and opt-out rules). It also covers fallbacks, such as missing libraries or blocked storage.
- **`tests/index.html.test.js`** checks the page itself:
  - menu links match section IDs
  - there is one `h1`
  - images have alt text and dimensions
  - links that open a new tab use `noopener`
  - the title and meta description follow the length rules
  - the JSON-LD is valid and its employer, university, certifications and skills match `llms.txt`
  - the print-only résumé header is present
  - the Content Security Policy is placed first and its script hash matches the inline script
  - the GoatCounter endpoint is allowed by the policy, no analytics script is loaded, and every download link is tracked
  - every icon points at a symbol in the SVG sprite, and no icon fonts are used
  - every local file the page references exists
- **`tests/static-files.test.js`** checks `404.html`, `robots.txt`, `sitemap.xml`, the web app manifest and its icon sizes, `sw.js` precache and version alignment, Docker/nginx hardening, and colour-token sync between `404.html`, `styles.css` and `hero.css`.
- **`tests/accessibility.spec.js`** runs axe-core against the live DOM in both themes (desktop with revealed interactive regions, 375px mobile with open drawer and focus-ring check, and `404.html`) and fails on WCAG 2.2 AA violations.
- **`tests/visual-regression.spec.js`** compares Chromium screenshots at 375px, 768px and 1440px in both themes, including the testing panel, plus print output.

## Editing content

- **Text:** everything is in `index.html`, grouped by section (`#about`, `#resume`, `#portfolio`, `#services`, `#contact`). Use only facts from the résumé; `llms.txt` lists the approved ones.
- **Portrait:** save a photo as `assets/img/portrait.jpg`, then uncomment the `<img>` in the About section. Until then, an "md" monogram is shown.
- **Colours and themes:** change the tokens at the top of `assets/css/styles.css`. The light set is on `:root` and the dark set under `[data-theme="dark"]`.
- **Hero and side menu:** don't change their markup or light-mode styles, which come from the original template. Each side-menu link must match a section `id`.

## Deployment

### GitHub Pages

The site is published from the `master` branch. Push to `master` and GitHub Pages updates https://mitesh411.github.io/MyResume/ within a minute or two. [DEPLOY.md](DEPLOY.md) has beginner-friendly steps for GitHub Pages and Netlify Drop.

### Docker

The `Dockerfile` serves the site with nginx (Alpine, slim) and includes a healthcheck. It copies only an explicit allowlist of public site files and installs `docker/nginx.conf`, which makes the container behave like GitHub Pages with hardened HTTP headers:

- Missing URLs show `404.html` with a 404 status, and dotfiles return 404.
- `sw.js` is sent with `Cache-Control: no-cache`, so site updates reach returning visitors.
- `manifest.webmanifest` is served as `application/manifest+json`.
- `server_tokens off;` and HTTP security headers (`Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) are sent on all responses.

`.dockerignore` also keeps tests, Playwright config/reports, tooling, dotfiles and docs out of the build context.

```bash
docker build -t my-resume .
docker run -p 80:80 my-resume
```

Then open http://localhost.

### Lighthouse audit

`.github/workflows/LightHouseCI.yml` runs a Lighthouse audit of the live site. It only runs when started manually from the repository's **Actions** tab, and the reports are saved as workflow artifacts.

## Contributing

1. Fork the repository and clone your fork.
2. Create a branch, such as `feature/short-description` or `fix/short-description`.
3. Make your changes, run `npm test`, and check the page in a browser in both light and dark themes and at phone width.
4. Commit with a clear message and push to your fork.
5. Open a pull request against the **`master`** branch.

Issues and suggestions are welcome on [GitHub Issues](https://github.com/mitesh411/MyResume/issues).

## Credits

- The hero section and floating side menu are adapted from the [MyResume template by BootstrapMade](https://bootstrapmade.com/free-html-bootstrap-template-my-resume/).
- [Typed.js](https://github.com/mattboldt/typed.js), [AOS](https://github.com/michalsnik/aos), [Boxicons](https://boxicons.com/) and [Bootstrap Icons](https://icons.getbootstrap.com/).
- The fonts are Fraunces, Instrument Sans and JetBrains Mono, plus Open Sans, Raleway and Poppins for the hero. All come from Google Fonts.
- The certification badges belong to their issuers (AWS, Microsoft, ISTQB) and are shown under each issuer's rules for credential holders.

## License

This project is licensed under the MIT License. No `LICENSE` file is included in the repository yet. The BootstrapMade template and the vendor libraries keep their own licences.
