// Legal-gate feature flags (owner policy update 1 Jan 2027).
// Public facts (results, lap times, standings, dates, driver/team facts) stay published
// in Grid and Pit layout with source credit. Holds cover only clearly owned/protected material.
function envHold(name, defaultOn = false) {
  const raw = process.env[name];
  if (raw === undefined || raw === null || String(raw).trim() === "") return defaultOn;
  return !/^(0|false|off|no)$/i.test(String(raw).trim());
}

const legalGate = {
  // Reserved: set LEGAL_HOLD_F1_COPIED_OUTPUTS=true only for material that is not bare
  // public facts (e.g. a verbatim Formula1.com article dump). Default off under the
  // 1 Jan 2027 owner policy that public facts may be restated with source credit.
  f1CopiedOutputs: envHold("LEGAL_HOLD_F1_COPIED_OUTPUTS", false),
  // Hold only AI/photoreal assets that depict a real identifiable driver in a misleading way.
  // Generic labeled AI illustrations stay up. Default off; enable with env or list keys below.
  photorealRaceImagery: envHold("LEGAL_HOLD_PHOTOREAL_RACE_IMAGERY", false),
  // Optional explicit basenames to withhold even when the global photoreal flag is off.
  misleadingIdentifiableDriverImages: [],
  termsChecked: {
    formula1LegalNotices: {
      url: "https://www.formula1.com/en/information/legal-notices.7egvZU48hzrypubGBNcQKt",
      dateChecked: "2027-01-01",
      // Owner policy 1 Jan 2027: bare facts are not treated as owned; restated with credit.
      // Clause still cited for clearly owned Site content (photos, logos, verbatim text):
      clauseCited:
        "Except as otherwise indicated, all materials on this Site, including, but not limited to live timing data, historical race data, photographs, other images, illustrations, text, video clips and written and other materials contained in this Site are protected by copyrights, database rights, trademarks and/or other intellectual property rights... The material and content provided on the Site is for your personal, non-commercial use only...",
      appliedTo:
        "Used to justify holding copied photos/logos/verbatim article text and F1 marks used to imply affiliation — not to remove restated public race facts in our own layout.",
    },
  },
};

export default legalGate;
