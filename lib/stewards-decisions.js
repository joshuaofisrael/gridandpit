const REQUIRED = [
  "slug",
  "title",
  "season",
  "race",
  "raceSlug",
  "session",
  "date",
  "category",
  "categorySlug",
  "regulation",
  "penalty",
  "appealStatus",
  "finalOutcome",
  "summary",
  "documentTitle",
  "officialUrl",
  "officialPdfUrl",
];

function isHttpUrl(value) {
  return /^https:\/\/\S+$/i.test(String(value ?? "").trim());
}

export function decisionSearchText(decision) {
  return [
    decision.title,
    decision.summary,
    decision.race,
    decision.session,
    decision.category,
    decision.regulation,
    decision.penalty,
    decision.appealStatus,
    decision.finalOutcome,
    ...(decision.drivers || []),
    ...(decision.teams || []),
    String(decision.season),
  ]
    .join(" ")
    .toLowerCase();
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b), "en", { numeric: true }),
  );
}

export function archiveFacets(decisions) {
  const list = decisions || [];
  return {
    seasons: uniqueSorted(list.map((item) => item.season)).reverse(),
    races: uniqueSorted(list.map((item) => item.race)),
    categories: uniqueSorted(list.map((item) => item.category)),
  };
}

export function validateDecisions(decisions) {
  const errors = [];
  if (!Array.isArray(decisions)) {
    return { ok: false, errors: ["Stewards decisions data must be an array."] };
  }
  if (decisions.length !== 15) {
    errors.push(`Expected 15 stewards decisions, found ${decisions.length}.`);
  }
  const slugs = new Set();
  for (const [index, decision] of decisions.entries()) {
    const label = decision?.slug || `entry ${index + 1}`;
    for (const key of REQUIRED) {
      if (decision?.[key] === undefined || decision?.[key] === "") {
        errors.push(`${label} is missing ${key}.`);
      }
    }
    if (decision?.slug) {
      if (slugs.has(decision.slug)) errors.push(`Duplicate slug ${decision.slug}.`);
      slugs.add(decision.slug);
      if (!/^[a-z0-9-]+$/.test(decision.slug)) {
        errors.push(`${label} has a slug that is not URL-safe.`);
      }
    }
    if (!Array.isArray(decision?.explanation) || decision.explanation.length < 2) {
      errors.push(`${label} needs at least two explanation paragraphs.`);
    }
    if (!Array.isArray(decision?.drivers) || !decision.drivers.length) {
      errors.push(`${label} needs at least one driver or party name.`);
    }
    if (!isHttpUrl(decision?.officialUrl) || !String(decision.officialUrl).includes("fia.com")) {
      errors.push(`${label} must link an official fia.com page.`);
    }
    if (!isHttpUrl(decision?.officialPdfUrl) || !String(decision.officialPdfUrl).includes("fia.com")) {
      errors.push(`${label} must link an official FIA PDF.`);
    }
    if (decision?.relatedPdfUrl && (!isHttpUrl(decision.relatedPdfUrl) || !String(decision.relatedPdfUrl).includes("fia.com"))) {
      errors.push(`${label} has a related document URL that is not an official FIA link.`);
    }
  }
  return { ok: errors.length === 0, errors };
}
