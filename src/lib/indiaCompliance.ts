export type AgeBracket = "" | "under_13" | "13_to_17" | "18_plus";

export const TERMS_VERSION = "3.2";
export const PRIVACY_VERSION = "DPDP-2023-2026.1";
export const UNDER_13_NOTICE =
  "Learners under 13 years cannot submit independent registrations without verifiable parent or institutional consent. Please ask a parent/guardian or your institution to contact grievance@terramatrix.in.";
const AGE_BLOCK_KEY = "tm_age_gate_blocked";

export function isAgeGateSessionBlocked(): boolean {
  try {
    return sessionStorage.getItem(AGE_BLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function markAgeGateSessionBlocked(): void {
  try {
    sessionStorage.setItem(AGE_BLOCK_KEY, "1");
  } catch {
    // ignore storage quota errors
  }
}

export function validateIndiaCompliance(
  ageBracket: AgeBracket,
  termsAccepted: boolean
): string | null {
  if (isAgeGateSessionBlocked() || ageBracket === "under_13") {
    markAgeGateSessionBlocked();
    return UNDER_13_NOTICE;
  }
  if (!ageBracket) {
    return "Please select your age group before submitting.";
  }
  if (!termsAccepted) {
    return "Please review and accept the Terms of Service and Privacy Notice before submitting.";
  }
  return null;
}
