/**
 * Central Legal & Compliance Profile (India — IT Rules 2021, DPDP Act 2023, Copyright Act 1957).
 * Update these fields once legal counsel and company registration details are finalised.
 */
export const LEGAL_PROFILE = {
  brandName: "TerraMatrix Academy",
  /** Confirm exact legal entity name with counsel before commercial launch (see docs/KEY_ITEMS_REQUIRING_LEGAL_REVIEW_INDIA.md) */
  legalEntityName: "TerraMatrix Engineering & Environmental Geotechnics Private Limited",
  /** Named Grievance Officer / DPO required under IT Rules 2021 & DPDP Act 2023 */
  grievanceOfficerName: "Designated Grievance Redressal Officer (Assign Named Officer)",
  grievanceEmail: "grievance@terramatrix.in",
  complianceEmail: "compliance@terramatrix.in",
  /** Replace with complete registered Indian street address */
  registeredOfficeAddress: "Data Governance & IP Cell, TerraMatrix Academy, Bengaluru / Kolkata, India",
  effectiveDate: "14 October 2026",
  courtsJurisdiction: "Bengaluru or Kolkata, India",
} as const;
