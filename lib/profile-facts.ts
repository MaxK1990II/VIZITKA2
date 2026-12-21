/** Shared numerical facts. Translations must not maintain their own copies. */
export const PROFILE_FACTS = {
  careerStartYear: 2013,
  referenceYear: 2026,
  yearsInIndustry: 13,
  robotBodyTypes: 100,
  teamSize: 4,
  customerDivisions: 6,
  serialPositions: 50,
  /** Current figures from the center lead. Distinct designs and physical output are counted separately. */
  developedPartTypes: 1119,
  /** Exclusive lower bound for the number of printed items. */
  printedItems: 3000,
  sparePartsCoveragePercent: 70,
  annualSavingsMillionsRub: 5,
  itProjects: "6+",
  localDataPercent: 100,
  inHousePercent: 100,
} as const;
