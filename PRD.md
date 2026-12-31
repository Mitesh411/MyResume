# MyResume — 12-Month Product Roadmap

_December 2026 – November 2027 · Prepared 2026-11-19 · Updated 2026-12-31 · Owner: Mitesh Dandade_

This document tells the story of where the portfolio site goes over the next twelve months and why. Each initiative is tied to the outcome it is meant to change. The detailed backlog, with effort estimates and technical notes, lives in [ROADMAP.md](ROADMAP.md); the item numbers in brackets (for example **[1.3]**) point there.

---

## 1. Why this site exists

The site at https://mitesh411.github.io/MyResume/ is the public face of a QA Lead with 8+ years in CI-driven test automation. It has one job: **turn the right visitor into a conversation** — a recruiter who books a call, a hiring manager who asks for the CV, a team that wants help with a Playwright migration or AI-assisted testing.

It also has a second, quieter job. For someone whose craft is quality, the site *is* a work sample. Every slow page, broken link or accessibility gap is evidence against the claim; every visible quality gate is evidence for it.

So the roadmap is judged on two questions:

1. **Does it bring more of the right conversations?**
2. **Does it make the quality claim easier to believe?**

---

## 2. Where we are today

The last month moved the site from a template to a credible, well-engineered product:

- **Recruiter basics are in place.** A one-page printable résumé, copy-to-clipboard email, link previews with a branded card for LinkedIn and Slack, and structured data that names the employer, university and all three certifications.
- **It is installable and works offline.** Visitors can add it to a phone's home screen, and it loads without a connection after the first visit.
- **It is locked down.** A Content Security Policy and referrer policy are in place; only the site's own scripts can run.
- **It is lighter.** About 2.4 MB of icon fonts were replaced by a 7 KB icon set.
- **It is tested like production software.** 152 Jest automated checks plus 13 Playwright browser checks (6 accessibility, 7 visual), and a mutation score of **91.86%** baseline — meaning more than nine in ten deliberately planted bugs are caught by the tests.

**The gap:** cookieless GoatCounter analytics **[5.1]** is now built into the site (pending live account activation), so we do not yet have 60 days of funnel data; the contact form still depends on the visitor having an email app set up, and there is no downloadable CV yet. The next twelve months close that gap first, then build on it.

---

## 3. The outcomes we are steering by

| Outcome | What it means | How we'll know |
|---|---|---|
| **A. More qualified conversations** | Recruiters and hiring teams reach out, and fewer drop off on the way. | Contact-form submissions, CV downloads, booking-link clicks, copy-email clicks. |
| **B. A quality claim that proves itself** | The site's own engineering is visible, measurable evidence of the owner's skills. | Public CI badges; Lighthouse, accessibility and mutation scores held above their gates. |
| **C. Being found** | People searching for a QA Lead in Playwright, Selenium or AI-assisted testing — and the AI assistants they ask — find and describe the owner accurately. | Search impressions and clicks (Google Search Console); referral sources. |
| **D. Lasting authority** | The site becomes a place people return to and share, not a one-time CV check. | Returning visitors, article reads, inbound links, RSS feed requests. |

**Targets.** Business numbers (A, C, D) will be set at the end of Quarter 1, once 60 days of baseline data exist. Setting them now would mean guessing. Engineering targets (B) are measurable today and are set below.

---

## 4. The plan, quarter by quarter

### Quarter 1 · Dec 2026 – Feb 2027 — *See the funnel, then widen it*

**Business outcome: A (more qualified conversations).**

Today a recruiter who likes what they see has two options: copy an email address or open their own mail app. Both leak interest. This quarter removes that friction and, just as importantly, starts measuring it.

- **Measure first.** Add privacy-friendly, cookieless analytics so we can count visits, CV downloads, copy-email clicks and messages sent — without a consent banner **[5.1]**.
- **Make contact effortless.** A contact form that sends directly, with the email-app route kept as a fallback **[1.3]**; a "Download CV" button **[1.1]**; an "open to work" status with a booking link for intro calls **[1.4]**; and, for in-person events and printed CVs, a QR code and a downloadable contact card **[1.6, 5.3]**.
- **Lead with a result.** Replace the template's generic hero line with a concrete achievement from the résumé, such as the 800+ test migration finished in 3 weeks instead of 9 **[1.5]**.
- **Quick wins** that cost about a day: richer search-result data **[0.9]**, an accessibility fix in the skills cloud **[0.7]**, one less third-party library **[0.10]**, and a one-command release step that removes the most likely deployment mistake **[0.8]**.

**What success looks like by end of February:** 60 days of funnel data; every route to contact works for every visitor; first business targets set for Quarters 2–4.

### Quarter 2 · Mar – May 2027 — *Make quality visible*

**Business outcome: B (a quality claim that proves itself).**

A hiring manager for a QA Lead role wants evidence, not adjectives. This quarter turns the site's existing engineering into something a visitor can see and verify in under a minute.

- **Every change is gated.** Automated checks run on every update: unit tests, real-browser tests, accessibility, performance, offline behaviour and the Docker image **[2.1–2.5, 2.9, 2.10]**.
- **Raise the bar on test strength.** Close the real gaps found by mutation testing and lock the score in so it can't regress **[2.13]**.
- **Show the work.** A short "How this site is tested" section with live badges and scores, linking to the pipelines **[2.6]**.
- **Keep dependencies honest.** Automatic dependency and security scanning **[2.7]**.

**Engineering targets, held from this quarter on:**

| Gate | Target |
|---|---|
| Lighthouse Performance | ≥ 90 |
| Lighthouse Accessibility, SEO, Best Practices | ≥ 95 |
| Accessibility violations (WCAG 2.2 AA, light and dark) | 0 |
| Mutation score | ≥ 90% (current: 91.86%) |
| Broken links | 0 |

**What success looks like by end of May:** the gates above run on every change and are shown publicly on the site.

### Quarter 3 · Jun – Aug 2027 — *Be found, load fast, stay trusted*

**Business outcomes: C (being found) and B.**

Search engines and AI assistants are now how many recruiters shortlist. This quarter makes the site easier to find, faster to load on a phone, and harder to tamper with.

- **Own the address.** Move to a custom domain, which also makes the existing crawler rules take effect and consolidates search ranking under one name **[5.2]**.
- **Deeper pages to rank.** Start publishing one page per case study — problem, approach, measured result — so each piece of work can be found and shared on its own **[4.1]**.
- **Faster on mobile.** Modern image formats, fewer fonts and fewer scripts **[3.1, 3.2, 3.4, 3.10]**.
- **Stricter security.** Tighten the style policy and add browser-enforced protection against script injection **[3.8, 3.9]**.
- **Never be stale or down.** Uptime monitoring, automatic alerts when content dates or certifications approach expiry, and a sitemap that tells search engines the moment content changes **[5.4, 5.5, 2.12]**.

**What success looks like by end of August:** the site lives at its own domain; search impressions and clicks are growing against the Quarter 1 baseline; Performance holds at 90+ on mobile.

### Quarter 4 · Sep – Nov 2027 — *Build lasting authority*

**Business outcome: D (lasting authority).**

A CV gets read once. Useful writing gets read, shared and returned to — and keeps working while the owner isn't job-hunting.

- **Field notes.** Short articles drawn from real work, such as AI-assisted test design or large framework migrations, with an RSS feed **[4.2]**.
- **Social proof.** Testimonials from LinkedIn recommendations, used with permission **[4.3]**.
- **Community work.** Give the open-source ISTQB CTFL 4.0 exam-prep project, mentoring and speaking their own section **[4.4]**.
- **Wider reach.** Hindi and Gujarati versions of the core pages **[4.6]**.
- **Polish.** A light/dark/system theme choice, a pause control for moving content, and the offline and update notices **[6.1, 6.3, 3.11, 3.12]**.

**What success looks like by end of November:** returning visitors and inbound links are growing against baseline, and the site generates conversations even in months with no active job search.

---

## 5. What we are deliberately not doing

- **No framework rewrite.** The site stays plain HTML, CSS and JavaScript. It is fast, cheap to host, and easy to audit; a framework would add cost without changing any outcome above.
- **No invented content.** No inflated metrics, no proficiency ratings or "years per tool" that aren't on the résumé. Credibility is the product.
- **No tracking that needs a cookie banner.** Analytics stays cookieless and privacy-friendly.
- **No paid promotion** in this plan. Growth comes from conversion, search and content.

---

## 6. Risks and dependencies

| Risk | Effect | Mitigation |
|---|---|---|
| Content depends on the owner's time (CV PDF, case-study write-ups, articles, testimonials) | Quarters 1, 3 and 4 slip | Engineering work in each quarter is independent and proceeds regardless; content items are scheduled but not blocking. |
| No baseline until analytics lands | Business targets can't be set until end of Quarter 1 | Analytics is the first item delivered. |
| Third-party services (form endpoint, analytics, booking) | A vendor outage or policy change breaks a funnel step | Keep the email fallback; pick providers with free tiers and no lock-in; uptime monitoring in Quarter 3. |
| Custom domain move | Short-term dip in search ranking while engines re-index | Canonical tags and redirects; move early in Quarter 3 so the dip is behind us by Quarter 4. |
| Certification validity | The ISTQB logo may only be shown while the certification is valid | Automatic expiry alert **[5.5]**. |

---

## 7. Decisions needed

| Decision | Needed by | Recommendation |
|---|---|---|
| Analytics provider | Start of Quarter 1 | A cookieless option (GoatCounter or Cloudflare Web Analytics). |
| Contact-form provider | Start of Quarter 1 | A free static-form service with spam protection; keep email as fallback. |
| Approve hero changes (new tagline, removing two animation libraries) | Quarter 1 | Approve — the tagline is the highest-impact copy change on the site. |
| Custom domain and budget for it | Start of Quarter 3 | Approve — a small annual cost, and a prerequisite for the search work. |
| Owner time for content | Ongoing | Roughly half a day per month for Quarters 3–4 writing. |

---

## 8. Summary

| Quarter | Theme | Primary outcome | Headline deliverables |
|---|---|---|---|
| Q1 · Dec–Feb | See the funnel, then widen it | A. More qualified conversations | Analytics, working contact form, CV download, booking link, result-led hero |
| Q2 · Mar–May | Make quality visible | B. A quality claim that proves itself | Full quality gates on every change, public scores, stronger tests |
| Q3 · Jun–Aug | Be found, load fast, stay trusted | C. Being found | Custom domain, case-study pages, mobile speed, stricter security, monitoring |
| Q4 · Sep–Nov | Build lasting authority | D. Lasting authority | Field notes, testimonials, community section, Hindi and Gujarati |

The order is intentional: **measure, then convert, then prove, then grow.** Each quarter makes the next one's results visible.
