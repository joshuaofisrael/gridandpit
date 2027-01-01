# Legal gate report — gridandpit.com

Domain: **gridandpit.com**  
Repo: `joshuaofisrael/gridandpit`  
Branch: `legal-gate-2027-01`  
Operator: Joshua Israel Ventures LLC  
Sprint date: 2027-01-01  
Formula 1 terms checked: [Legal Notices](https://www.formula1.com/en/information/legal-notices.7egvZU48hzrypubGBNcQKt) (2027-01-01)

This report does **not** claim zero risk or legal compliance. It records what was inspected, what was held or changed, and what remains for the owner or counsel.

## Overlapping open PRs (do not merge this gate into them blindly)

| PR | Head | Overlap |
| --- | --- | --- |
| #55 Restore crawl paths / evergreen F1 results | `cursor/search-visibility-fixes-5d5a` | Surfaces results/rules pages |
| #54 Final 2026 points table | `cursor/final-2026-points-table-aa24` | Copies full final standings tables from Formula1.com |
| #53 Stewards' decisions archive | `cursor/f1-stewards-decisions-8deb` | New FIA decision dataset |
| #52 GA4 Consent Mode | `cursor/ga4-consent-mode-00d4` | Loads gtag on every visit (less conservative than this branch) |
| #51 AdSense content quality | `cursor/adsense-content-quality-b3b5` | Ad readiness |
| #50 News 22 Nov 2026 | `news-2026-11-22` | Live-ahead race result posts |
| #48 F1 records dataset | `cursor/f1-records-asset-08b4` | Race records JSON from Formula1.com results URLs |

## Live vs repo

Live `https://gridandpit.com` sitemap listed ~191 articles vs ~93 on `main` at gate time. Daily news is generated outside this repo. **Live-only content, fix must be ported** after deploy approval: later standings/results posts, live `/data/` “Final 2026” tables, and any live photoreal heroes not on this branch.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gridandpit.com | https://gridandpit.com/data/ | `/data/` republishes driver/team points tables sourced from Formula1.com results URLs; page text said standings are “copied from the official standings tables.” | P0 | `src/data.njk`; `src/_data/dashboard.js` citing `formula1.com/en/results/2026/drivers` and `/team`; F1 Legal Notices restrict historical race data to personal non-commercial use | Held behind `LEGAL_HOLD_F1_COPIED_OUTPUTS` (default on). `/data/` keeps URL alive with hold notice. Pre-hold figures archived in `_legal_hold/data/dashboard.js` | Build serves hold page; `test/legal-gate-f1.test.js` | Commercial licence / counsel — Joshua + counsel |
| gridandpit.com | https://gridandpit.com/articles/2026-10-27-f1-standings-after-austin/ | Full Pos/Driver/Team/Points markdown tables from Formula1.com standings | P0 | Pre-hold body in `_legal_hold/posts/…`; live article mirrored pattern | Tables removed; independent lead facts + source links retained; hold notice in body | Table absent in live source file; build | Counsel rights review before restoring tables |
| gridandpit.com | https://gridandpit.com/articles/2026-11-09-norris-wins-sao-paulo-verstappen-second/ | “Official classification” Pos/Driver/Team/Gap/Pts table incl. race time extracts | P0 | `_legal_hold/posts/2026-11-09-norris-wins-sao-paulo-verstappen-second.md` | Table held; independent podium reporting + link to official classification | File no longer contains `\| Pos \| Driver \|` table | Counsel |
| gridandpit.com | https://gridandpit.com/articles/2026-11-02-mexico-city-gp-results-verstappen-wins-antonelli-champion/ | Full classification + post-race standings tables from Formula1.com / FIA pages | P0 | `_legal_hold/posts/…mexico…` | Tables held; independent winner/title facts kept; FIA/F1 links for verification only | Hold notice present | Counsel |
| gridandpit.com | Multiple results/qualifying/practice articles listed in `_legal_hold/posts/` | Session timing grids / top-ten dumps copied from Formula1.com results or reports | P0 | 9 archived posts under `_legal_hold/posts/` | Tables/lists stripped; reversible archive retained | `npm test` legal-gate cases | Counsel; port hold to live-only articles |
| gridandpit.com | Article hero/body images under `/assets/images/*` | 176 AI “photoreal” race-car/pit/grid images; disclaimer claimed abstract-only / no people; risk of looking like F1 photos | P0 | `image-licences.json` creator strings; `_legal_hold/photoreal-image-keys.json` | `LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY` withholds serving and passthrough; placeholders explain hold; files not deleted | `imageFilesReady` false for photoreal keys; build | Image counsel — Joshua |
| gridandpit.com | Site chrome logos | F1 logos / official photos | P0 | Prompt required inspection | **No finding** of official F1 logo or team logo files in `logo.png` / `favicon.svg` / CSS | Favicon/logo SVG/PNG inspection in test | Monitor brand clearance — counsel |
| gridandpit.com | Trademark wording sitewide | Descriptive use of “F1” / “Formula 1” in SEO titles and copy; marks belong to Formula One Licensing BV per legal notices | P0 | F1 Legal Notices trademark list; `site.disclaimerLine` | Strengthened non-affiliation statement (LLC named; F1/FORMULA 1/FORMULA ONE ownership; no endorsement) on disclaimer, about, footer, terms, image policy | Pages updated | Trademark clearance still for counsel |
| gridandpit.com | Article templates | No Announced/Reported/Confirmed accuracy labels | P0 (accuracy) | `article.njk` previously only opinion/analysis/speculation | Added `verificationStatus` (`announced`/`reported`/`confirmed`), UI badges, sources-ethics rules; bulk-labeled existing posts | Labels render in article layout; validator accepts field | Human editorial pass on edge cases — Joshua |
| gridandpit.com | https://gridandpit.com/privacy/ vs ads | Privacy claimed AdSense live; `adsenseClient` empty; ad-disclosure said no ads | P1 | `privacy.njk` vs `site.js` `adsenseClient: ""` | Privacy and ad-disclosure aligned: no AdSense loaded; certified CMP listed unresolved if ads return | Policy text matches config | Certified CMP before EEA personalized ads — Joshua |
| gridandpit.com | Consent / analytics | Cloudflare beacon loaded without consent; no GPC; page_location not stripped | P1 | `base.njk` beacon; `consent.js` | Consent Mode defaults denied; gtag only after Accept; GPC=reject; equal Accept/Reject; Cookie choices withdraw; page_location path-only; CF beacon gated on same consent | Local Playwright: pass. Live site still loads gtag/CF/`_ga` before consent (live-ahead; port required) | Real geo-IP EEA cannot be simulated; certified CMP still unresolved if ads return — Joshua |
| gridandpit.com | Scrape/import scripts | Risk of automated Formula1.com harvesting | P0 check | `scripts/` inventory | **No finding** of scrape/import scripts on this branch | File inventory | Monitor unmerged #48/#53/#54 |
| gridandpit.com | Legal pages set | Presence of privacy/terms/disclaimer/DMCA/ads/corrections | P1 | Footer links | **No finding** — pages present and linked; updated for hold/accuracy | Legal-pages check script | Monitor contact responsiveness — Joshua |
| gridandpit.com | https://gridandpit.com/ (home) + key pages | WCAG target | P1 | Brief requires axe/pa11y | Automated axe on home, `/disclaimer/`, `/data/` (local build) | See test results section | Automation ≠ conformance — qualified a11y review |

## Flags (reversible)

| Env var | Default | Effect |
| --- | --- | --- |
| `LEGAL_HOLD_F1_COPIED_OUTPUTS` | held (`true`) | Empty `/data/` figures; hold page; posts rewritten without copied tables |
| `LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY` | held (`true`) | Photoreal race images not passed through to `_site` and not rendered |

Set either to `false` only after rights review. Archives remain in `_legal_hold/`.

## Unverified / owner actions

1. **Counsel:** commercial rights to republish Formula1.com historical race data / classifications (or rebuild solely from independently licensed feeds).
2. **Counsel:** trademark/brand clearance for ongoing descriptive “F1” SEO titles.
3. **Joshua:** port holds to live-only posts and live `/data/` after approving deploy (do not deploy from this PR).
4. **Joshua:** close or rebase overlapping PRs #48, #53, #54 that add more copied F1 datasets.
5. **Joshua:** Google-certified CMP before any personalized AdSense in EEA/UK/CH.
6. **Editorial:** spot-check `verificationStatus` labels on sensitive driver-market stories.

## Manifest

See `license-manifest.csv` at repo root (asset-level rows). Attribution is not permission; photoreal and Formula1.com table rows record **proof found: none found** for commercial use.

## Tests actually run (2027-01-01)

| Check | Result |
| --- | --- |
| `npm test` | 34/34 pass |
| `HOLD_GATE_DRY=1 npm run build` | Pass; photoreal heroes not copied to `_site`; `/data/` hold page; accuracy badges render |
| Consent Playwright local US + EEA-like | **Pass**: 0 nonessential track requests before interaction / after Reject / after withdraw; Accept loads gtag + CF beacon only then; GPC forces denied and blocks Accept |
| Consent Playwright live gridandpit.com | **Fail before consent** (live-ahead): gtag.js + cloudflareinsights + `_ga` cookies on first load. After Reject cookies cleared, but some GA collect still observed on withdraw reopen. **Port branch consent + beacon gating before deploy.** Real geo-IP not simulated. |
| axe-core local `/`, `/disclaimer/`, `/data/` | **no finding** (0 violations) |
| Legal pages local + live (privacy, terms, disclaimer, DMCA, ad-disclosure, corrections, sources-ethics, image-policy, contact, about) | **no finding** — all HTTP 200 |
| License manifest | `license-manifest.csv` written (303 rows) |
| Official F1 logo files in chrome | **no finding** |
