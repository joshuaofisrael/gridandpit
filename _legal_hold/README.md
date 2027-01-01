# Legal hold archive (reversible)

This directory preserves material that the 2027-01 legal gate holds from public output. Nothing here is deleted from history; public pages keep their URLs and show a hold notice or independently rewritten facts instead.

## Holds

| Flag | Default | What it covers | Restore |
| --- | --- | --- | --- |
| `LEGAL_HOLD_F1_COPIED_OUTPUTS` | `true` (held) | Standings/results/timing tables copied from Formula1.com results pages; `/data/` points table | Set env to `false` after counsel confirms commercial rights, then restore tables from `posts/` / `data/` |
| `LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY` | `true` (held) | AI photoreal race-car / pit / grid imagery that can read as F1 photography | Set env to `false` after image counsel review |

## Contents

- `posts/` — pre-hold article markdown that contained full Pos/Driver/Team/Gap/Pts (or similar) tables sourced from Formula1.com results pages.
- `data/dashboard.js` — pre-hold `/data/` figures copied from Formula1.com drivers/team standings URLs.
- `photoreal-image-keys.json` — basenames from `src/_data/image-licences.json` whose creator field records AI photoreal race imagery.

## Do not

- Do not deploy this folder as a public site path.
- Do not treat attribution or a generic image policy as permission.
- Do not contact Formula 1 / FIA from this sprint; counsel owns outreach.
