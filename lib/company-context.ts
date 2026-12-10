import type { Company, CompanyDivision } from "@/lib/api/company";

export const COMPANY_DIVISION_CHANGED_EVENT = "gtas:company-division-changed";

/** MemberCompanyCode / CompanyDivisionCode from browser localStorage (WFX context). */
export function getMemberCompanyCode(): number {
  if (typeof window !== "undefined") {
    const storedCode = window.localStorage.getItem("MemberCompanyCode");
    return storedCode ? parseInt(storedCode, 10) : 1;
  }
  return 1;
}

export function getCompanyDivisionCode(): number {
  if (typeof window !== "undefined") {
    const storedCode = window.localStorage.getItem("CompanyDivisionCode");
    return storedCode ? parseInt(storedCode, 10) : 1;
  }
  return 1;
}

export function setCompanyDivisionContext(company: Company, division: CompanyDivision): void {
  if (typeof window === "undefined") return;

  window.localStorage.setItem("MemberCompanyCode", company.MemberCompanyCode);
  window.localStorage.setItem("CompanyDivisionCode", String(division.CompanyDivisionCode));
  window.localStorage.setItem("DivisionCode", division.DivisionCode);
  window.localStorage.setItem("DivisionName", division.DivisionName);
  window.dispatchEvent(new Event(COMPANY_DIVISION_CHANGED_EVENT));
}
