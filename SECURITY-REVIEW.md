# Security Review

## Executive Summary

The assessment found no exploitable vulnerability in the deployed static application
code. Two supply-chain and CI hardening concerns remain:

- Development dependencies contain 28 npm advisories, including 5 high-severity
  advisories; these affect test/build tooling rather than the static production
  bundle.
- The Lighthouse workflow omits a job/workflow `permissions` block and uses a
  mutable third-party action tag.

The live-site HTTP-header check could not be completed because external DNS
resolution was unavailable from the assessment environment.

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | package.json; package-lock.json | package.json 11-18; package-lock.json 3392, 5912 | Vulnerable development dependencies, including parse5, ws, jsdom, glob, minimatch, and semver | 9/10 |
| 2 | 🟡 MEDIUM | .github/workflows/LightHouseCI.yml | 11-22 | Missing least-privilege permissions and mutable third-party action tag | 8/10 |

### 1. Vulnerable development dependencies

**Problem:** `npm audit` reports 28 vulnerabilities in the development dependency
tree: 23 moderate and 5 high. The affected packages include `parse5`, `ws`,
`jsdom`, `glob`, `minimatch`, and `semver`.

**Evidence:** The direct dev dependencies are pinned in `package.json:11-18`.
The lockfile records the affected transitive dependencies. The high-severity
`parse5` advisory can cause denial of service through malformed input, and the
high-severity `ws` advisory can cause memory exhaustion through unbounded pong
responses.

**Impact:** The static production bundle has no runtime npm dependencies, so
direct production impact is low. CI and local test runners could still be
affected when processing untrusted repository content or test output.

**Fix:** Upgrade or replace the affected dev dependencies, then run
`npm audit` and `npm test`. Apply compatible fixes for Jest/jsdom, Stryker,
`minimatch`/`glob`, `parse5`, `ws`, `qs`, and `semver`; do not use
`npm audit fix --force` until compatibility has been tested.

### 2. Lighthouse workflow CI permissions

**Problem:** `.github/workflows/LightHouseCI.yml` has no `permissions` block and
executes `foo-software/lighthouse-check-action@v12.0.1`, a mutable third-party
tag.

**Impact:** If the repository's default `GITHUB_TOKEN` permissions are broad,
compromise or unexpected replacement of the action could run under excessive CI
privileges.

**Fix:** Add `permissions: contents: read` at workflow or job scope. Pin actions
to verified immutable commit SHAs, including `actions/checkout` and
`actions/upload-artifact`, and review/update pins deliberately.

## Scope and Validation

Repository: `Mitesh411/MyResume` (`master`, updated 2026-12-31)

Validated:

- `npm run test:coverage`: 3 suites and 152 tests passed (`assets/js/main.js` coverage: 99.61% statements, 99.15% branches, 100% functions, 100% lines).
- Client-side URL hash handling: `assets/js/main.js` no longer passes `window.location.hash` to `document.querySelector()`; instead it disables scroll restoration (`history.scrollRestoration = "manual"`), strips persisted hashes via `history.replaceState` inside `try/catch`, and resets scroll to `#hero` on load.
- `npm audit --omit=dev`: 0 production dependency vulnerabilities.
- `npm audit`: 28 development dependency vulnerabilities.
- Secret-pattern scan: no hardcoded credentials or tokens found in source/config.
- Static application code: no database, server API, authentication, session,
  cookie, or server-side authorization surface.

## Checklist

- Injection: Clean for SQL, NoSQL, OS command, LDAP, template, and header injection.
- Authentication: Not applicable; the site is public and stateless.
- Session management: Not applicable; no application session or authentication state.
- Access control: Not applicable; no protected application operations or objects.
- XSS and output encoding: No unsafe HTML sinks in application code; dynamic values
  use `textContent`, escaped HTML, or encoded mailto parameters.
- CSRF: Not applicable; the contact form composes a local mailto and has no server
  state-changing request.
- Cryptography: No application cryptographic operations or hardcoded secrets.
- Security headers: CSP, frame protection, MIME-sniffing protection,
  referrer policy, and permissions policy are present in the Nginx configuration
  and the main page CSP.
- Dependencies: Development dependency advisories documented above.
- DoS and resource exhaustion: No unbounded server-side operations or API endpoints.
- Business logic: No server-side state machine or transactional business logic.
- Logging and monitoring: No application logs or security event logging surface.
  GoatCounter analytics is cookieless and only active on the canonical live host.
- Supply chain and CI: Least-privilege/mutable-action concern documented above.

## Areas Not Fully Verified

- External live-site and GoatCounter header checks were blocked by unavailable DNS.
- Docker image build and runtime penetration testing were not executed.
- Automated browser accessibility/visual Playwright suites were not executed;
  only the Jest suite was run.
- Repository history was not re-audited in this follow-up review.
