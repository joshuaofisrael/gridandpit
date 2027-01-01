// Legal-gate feature flags for the 2027-01 remediation sprint.
// Default ON (held). Set LEGAL_HOLD_<NAME>=false to reverse a hold after counsel review.
function envHold(name, defaultOn = true) {
  const raw = process.env[name];
  if (raw === undefined || raw === null || String(raw).trim() === "") return defaultOn;
  return !/^(0|false|off|no)$/i.test(String(raw).trim());
}

const legalGate = {
  // Formula1.com legal notices (checked 2027-01-01) limit site content, including
  // live timing and historical race data, to personal non-commercial use. No written
  // commercial licence was found in this repo, so copied standings/results/timing
  // tables stay held until counsel clears rights.
  f1CopiedOutputs: envHold("LEGAL_HOLD_F1_COPIED_OUTPUTS", true),
  // Photoreal race-car / pit imagery can read as F1 photography even when AI-generated.
  // No third-party photo licence or F1 image licence was found; hold public serving.
  photorealRaceImagery: envHold("LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY", true),
  termsChecked: {
    formula1LegalNotices: {
      url: "https://www.formula1.com/en/information/legal-notices.7egvZU48hzrypubGBNcQKt",
      dateChecked: "2027-01-01",
      proofFound: "none found for commercial republication of timing, historical race data, photos or logos",
    },
  },
};

export default legalGate;
