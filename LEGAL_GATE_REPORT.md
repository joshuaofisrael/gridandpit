# Legal gate report — gridandpit.com

Domain: **gridandpit.com**  
Repo: `joshuaofisrael/gridandpit`  
Branch: `legal-gate-2027-01` (draft PR — do not merge or deploy)  
Operator: Joshua Israel Ventures LLC  
Owner policy update applied: **1 January 2027** (public facts stay; take down only clearly owned/protected material)

Formula 1 terms checked: [Legal Notices](https://www.formula1.com/en/information/legal-notices.7egvZU48hzrypubGBNcQKt) (2027-01-01). Clause cited for **owned Site content** (photos, logos, verbatim text), not for removing restated public race facts:

> “Except as otherwise indicated, all materials on this Site, including, but not limited to live timing data, historical race data, photographs, other images, illustrations, text… are protected… The material and content provided on the Site is for your personal, non-commercial use only…”

Under the owner policy, bare facts are restated in Grid and Pit layout with source credit; that clause is applied to clearly owned expression/imagery and affiliation-implying marks, not to wipe factual tables.

This report does **not** claim zero risk or legal compliance.

## Overlapping open PRs

| PR | Head | Note |
| --- | --- | --- |
| #55 | `cursor/search-visibility-fixes-5d5a` | Evergreen results/rules surfaces |
| #54 | `cursor/final-2026-points-table-aa24` | Final standings tables (facts OK if restated) |
| #53 | `cursor/f1-stewards-decisions-8deb` | FIA decision summaries |
| #52 | `cursor/ga4-consent-mode-00d4` | Less conservative GA load |
| #51 | `cursor/adsense-content-quality-b3b5` | Ad readiness |
| #50 | `news-2026-11-22` | Live-ahead posts |
| #48 | `cursor/f1-records-asset-08b4` | Records JSON |

## What stays (public facts + labeled AI)

| Item | Why it stays |
| --- | --- |
| Results, lap times, standings, dates, driver/team facts in articles | Public facts restated in our layout with source credit/link |
| `/data/` points table | Same facts, Grid and Pit charts/tables, per-row source links |
| Accuracy labels Announced / Reported / Confirmed | Editorial signal retained |
| Non-affiliation statement | Still required; marks not used as brand |
| AI illustrations with clear in-context labels | Kept; not treated as F1 photos; not intended as identifiable driver likenesses |
| Abstract site art / own logo/favicon | Original; **no finding** of official F1 logos in chrome |
| Consent gating, privacy/ad-disclosure alignment | Still needed; unchanged intent from prior pass |

## What comes down (or stays withheld) and why

| Item | Why |
| --- | --- |
| Official F1 / team logos used as site branding | **no finding** in repo chrome; policy forbids affiliation-implying use |
| Copied third-party race photographs | **no finding** of licensed F1 photo files; any future find → takedown path |
| Word-for-word Formula1.com article dumps / distinctive analysis pastes | Not restored as verbatim scrapes; reporting remains paraphrased with links |
| Misleading identifiable-driver AI imagery | None listed in `misleadingIdentifiableDriverImages` after alt/creator review; hold hook retained |
| Live-ahead analytics before consent | Live still loads gtag/CF/`_ga` before Accept — **port branch consent before deploy** |

## Issue table (post policy revision)

| domain | exact URL | observed issue | priority | evidence | fix made | test results | unresolved / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gridandpit.com | `/data/` + standings/results articles | Prior gate removed factual tables | P0 | `_legal_hold/posts/*`; prior hold notices | Restored facts in Place/Driver/Constructor tables + source credit; `/data/` live again | Build + unit tests | Monitor live-only posts — Joshua |
| gridandpit.com | Article images | Risk of unlabeled photoreal lookalikes | P0 | photoreal keys; image policy | Keep with clear AI illustration labels; hold only listed misleading IDs | Labels in figcaptions | Spot-check new assets — editorial |
| gridandpit.com | Sitewide | Need clear corrections/takedown contact | P0 | prior corrections page | `/corrections/#takedown` + footer/contact/DMCA links; prompt review language | Page + link checks | Monitor inbox — Joshua |
| gridandpit.com | Branding | F1 logos / affiliation | P0 | favicon/logo | **no finding**; strengthened non-affiliation retained | Logo test | Trademark clearance — counsel |
| gridandpit.com | Consent (live) | Tracking before Accept | P1 | live Playwright | Branch still gates; live-ahead remains | Local pass; live fail before consent | Port — Joshua |
| gridandpit.com | Legal pages | Presence | P1 | footer set | **no finding** | 200s | — |
| gridandpit.com | a11y sample | WCAG target | P1 | axe | Re-run on home/disclaimer/data | Report in tests section | Automation ≠ AA |

## Live vs repo

Live `https://gridandpit.com` remains ahead of this branch for many articles. Fact restoration here covers repo posts; **live-only** copied photos or verbatim dumps still need a ported pass after deploy approval.

## Manifest

`license-manifest.csv` retained. Attribution is not permission. Photoreal rows remain internal Original claims with clear AI labeling on pages.

## Tests

See latest commit message / PR comment after re-run: `npm test`, `npm run build`, consent/legal/axe script as available.
