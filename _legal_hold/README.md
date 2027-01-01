# Legal hold archive (evidence + reversible controls)

Owner policy update **1 January 2027**: public facts (results, lap times, standings, dates, driver/team facts) stay published when restated in Grid and Pit layout with source credit. This folder keeps earlier archives and optional hold switches for **clearly owned/protected** material only.

## What stays public

- Championship and race facts restated in our tables/pages with source links
- Accuracy labels (Announced / Reported / Confirmed)
- Non-affiliation statement
- Clearly labeled AI illustrations that are not misleading identifiable-driver likenesses

## What comes down (only when identified)

| Category | Why | Mechanism |
| --- | --- | --- |
| Copied photographs / official logos | Owned imagery; F1 marks must not imply affiliation | Do not ship; takedown via `/corrections/#takedown` |
| Word-for-word article text / distinctive analysis | Protected expression (not bare facts) | Edit out; archive if needed |
| Misleading identifiable-driver AI imagery | Policy: keep AI only when clearly labeled and not misleading | `legalGate.misleadingIdentifiableDriverImages` or `LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY=true` |
| Material under an explicit anti-reuse clause for that use | Cite the clause in the gate report | Feature hold / removal |

Formula1.com Legal Notices (checked 2027-01-01) still protect Site photographs, logos, and text. Under the owner policy those clauses are **not** used to remove restated public race facts in our own format.

## Contents kept for evidence

- `posts/` — bodies from the 2027-01-01 gate pass (tables later restored in-repo in our layout)
- `data/dashboard.js` — snapshot of `/data/` figures
- `photoreal-image-keys.json` — AI photoreal basenames (kept for labeling / optional holds)

## Flags

| Env var | Default | Effect |
| --- | --- | --- |
| `LEGAL_HOLD_F1_COPIED_OUTPUTS` | off | Only for non-fact protected dumps |
| `LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY` | off | Withhold all photoreal keys when on |
