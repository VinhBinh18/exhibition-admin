"use client";

import { Bell, ChevronDown, ChevronRight, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/auth-provider";
import { type Company, type CompanyDivision } from "@/lib/api/company";
// import { useCompanyQuery } from "@/lib/hooks/use-company-query";
import { cn } from "@/lib/utils";

const LS_MEMBER = "MemberCompanyCode";
const LS_COMPANY_DIVISION = "CompanyDivisionCode";
const LS_DIVISION_CODE = "DivisionCode";
const LS_DIVISION_NAME = "DivisionName";

const COMPANY_DIVISION_CHANGED_EVENT = "gtas:company-division-changed";

const COMPANY_FLYOUT =
  "w-[min(100vw-1.5rem,52rem)] overflow-hidden rounded-md border border-border bg-popover p-0 shadow-md";

const COMPANY_SCROLL = "max-h-[min(420px,70vh)] overflow-y-auto overflow-x-hidden";

function writeSelectionToStorage(company: Company, division: CompanyDivision) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LS_MEMBER, company.MemberCompanyCode);
  window.localStorage.setItem(LS_COMPANY_DIVISION, String(division.CompanyDivisionCode));
  window.localStorage.setItem(LS_DIVISION_CODE, division.DivisionCode);
  window.localStorage.setItem(LS_DIVISION_NAME, division.DivisionName);
}

function notifyCompanyDivisionChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COMPANY_DIVISION_CHANGED_EVENT));
}

function pickFirstDivision(company: Company): CompanyDivision | undefined {
  return (company.divisions ?? [])[0];
}

function pickDefaultDivision(company: Company): CompanyDivision | undefined {
  const isPhongPhu =
    (company.CompanyName || "").toLowerCase() === "phong phu international jsc";

  if (isPhongPhu) {
    const divisions = company.divisions ?? [];
    return (
      divisions.find((d) => (d.DivisionName || "").toLowerCase() === "ppj hcm") ??
      divisions.find((d) => d.DivisionCode === "77500COM-ADD") ??
      divisions.find((d) => String(d.CompanyDivisionCode) === "7750001") ??
      pickFirstDivision(company)
    );
  }

  return pickFirstDivision(company);
}

function findDivisionInCompany(
  company: Company,
  divisionCode: string | null,
  companyDivisionCode: string | null
): CompanyDivision | undefined {
  const divisions = company.divisions ?? [];
  if (divisionCode) {
    const by = divisions.find((d) => d.DivisionCode === divisionCode);
    if (by) return by;
  }
  if (companyDivisionCode) {
    return divisions.find((d) => String(d.CompanyDivisionCode) === companyDivisionCode);
  }
  return undefined;
}

function parseJsonArray(value: unknown): any[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];

  const trimmedValue = value.trim();
  try {
    const parsedValue = JSON.parse(trimmedValue);
    return Array.isArray(parsedValue) ? parsedValue : [parsedValue];
  } catch {
    try {
      const parsedValue = JSON.parse(`[${trimmedValue}]`);
      return Array.isArray(parsedValue) ? parsedValue : [];
    } catch {
      return [];
    }
  }
}

function filterCompaniesByRoles(
  companies: Company[],
  userRoles: Array<{ DivisionJson?: unknown }>
): Company[] {
  const allowedDivisionsByCompany = new Map<string, Set<string>>();

  userRoles.forEach((role) => {
    parseJsonArray(role.DivisionJson).forEach((roleCompany) => {
      const memberCompanyCode = String(roleCompany.MemberCompanyCode ?? "");
      if (!memberCompanyCode) return;

      const allowedDivisionCodes =
        allowedDivisionsByCompany.get(memberCompanyCode) ?? new Set<string>();
      (roleCompany.divisions ?? []).forEach((division: CompanyDivision) => {
        allowedDivisionCodes.add(String(division.CompanyDivisionCode));
      });
      allowedDivisionsByCompany.set(memberCompanyCode, allowedDivisionCodes);
    });
  });

  return companies.flatMap((company) => {
    const allowedDivisionCodes = allowedDivisionsByCompany.get(
      String(company.MemberCompanyCode)
    );
    if (!allowedDivisionCodes) return [];

    return [{
      ...company,
      divisions: (company.divisions ?? []).filter((division) =>
        allowedDivisionCodes.has(String(division.CompanyDivisionCode))
      )
    }];
  });
}

function CompanyFlyoutHoverInit({ onInit }: { onInit: () => void }) {
  useLayoutEffect(() => {
    onInit();
  }, [onInit]);
  return null;
}

export default function UserMenu() {
  const { user } = useAuth();
  const router = useRouter();
  // const { data: companyData } = useCompanyQuery();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedMemberCompanyCode, setSelectedMemberCompanyCode] = useState<string | null>(null);
  const [selectedDivisionCode, setSelectedDivisionCode] = useState<string | null>(null);
  const [hoveredMemberCompanyCode, setHoveredMemberCompanyCode] = useState<string | null>(null);

  // useEffect(() => {
  //   const fetchCompanies = async () => {
  //     try {
  //       if (!companyData) return;
  //       const data = companyData;
  //       const list = filterCompaniesByRoles(data.companies || [], userRoles);
  //       setCompanies(list);
  //       if (typeof window === "undefined" || list.length === 0) return;

  //       const storedMember = window.localStorage.getItem(LS_MEMBER);
  //       const storedDivisionCode = window.localStorage.getItem(LS_DIVISION_CODE);
  //       const storedCompanyDivision = window.localStorage.getItem(LS_COMPANY_DIVISION);

  //       const hasAnyStored =
  //         Boolean(storedMember) || Boolean(storedDivisionCode) || Boolean(storedCompanyDivision);

  //       let company: Company | undefined;
  //       let division: CompanyDivision | undefined;

  //       // First-time default (no localStorage yet): PHONG PHU INTERNATIONAL JSC → PPJ HCM
  //       if (!hasAnyStored) {
  //         company =
  //           list.find(
  //             (c) => (c.CompanyName || "").toLowerCase() === "phong phu international jsc"
  //           ) ??
  //           list.find((c) => c.MemberCompanyCode === "77500") ??
  //           list[0];

  //         division = company ? pickDefaultDivision(company) : undefined;
  //       } else {
  //         company = storedMember
  //           ? list.find((c) => c.MemberCompanyCode === storedMember)
  //           : undefined;

  //         if (company) {
  //           division =
  //             findDivisionInCompany(company, storedDivisionCode, storedCompanyDivision) ??
  //             pickDefaultDivision(company);
  //         }

  //         if (!company || !division) {
  //           company = list[0];
  //           division = pickDefaultDivision(company);
  //         }
  //       }

  //       if (company && division) {
  //         setSelectedMemberCompanyCode(company.MemberCompanyCode);
  //         setSelectedDivisionCode(division.DivisionCode);
  //         writeSelectionToStorage(company, division);
  //       } else if (company) {
  //         setSelectedMemberCompanyCode(company.MemberCompanyCode);
  //         setSelectedDivisionCode(null);
  //         window.localStorage.setItem(LS_MEMBER, company.MemberCompanyCode);
  //       }
  //     } catch (error) {
  //       console.error("Failed to fetch companies:", error);
  //     }
  //   };
  //   fetchCompanies();
  // }, [companyData, userRoles]);

  const effectiveHoverCode = useMemo(() => {
    if (
      hoveredMemberCompanyCode &&
      companies.some((c) => c.MemberCompanyCode === hoveredMemberCompanyCode)
    ) {
      return hoveredMemberCompanyCode;
    }
    if (
      selectedMemberCompanyCode &&
      companies.some((c) => c.MemberCompanyCode === selectedMemberCompanyCode)
    ) {
      return selectedMemberCompanyCode;
    }
    return companies[0]?.MemberCompanyCode ?? null;
  }, [companies, hoveredMemberCompanyCode, selectedMemberCompanyCode]);

  const hoveredCompany = useMemo(
    () => companies.find((c) => c.MemberCompanyCode === effectiveHoverCode) ?? companies[0],
    [companies, effectiveHoverCode]
  );

  const handleNotificationClick = () => { };

  const syncHoverToSelectionOrFirst = useCallback(() => {
    const next =
      selectedMemberCompanyCode &&
        companies.some((c) => c.MemberCompanyCode === selectedMemberCompanyCode)
        ? selectedMemberCompanyCode
        : (companies[0]?.MemberCompanyCode ?? null);
    setHoveredMemberCompanyCode(next);
  }, [companies, selectedMemberCompanyCode]);

  const handleSelectDivision = (company: Company, division: CompanyDivision) => {
    setSelectedMemberCompanyCode(company.MemberCompanyCode);
    setSelectedDivisionCode(division.DivisionCode);
    writeSelectionToStorage(company, division);
    notifyCompanyDivisionChanged();
    router.push("/dashboard/default");
  };

  const selectedCompany = companies.find((c) => c.MemberCompanyCode === selectedMemberCompanyCode);
  const selectedDivision = selectedCompany?.divisions?.find(
    (d) => d.DivisionCode === selectedDivisionCode
  );

  const triggerLine2 = useMemo(() => {
    if (!selectedCompany && !selectedDivision) return "";
    const companyName = selectedCompany?.CompanyName ?? "";
    const companyShort = selectedCompany?.CompanyShortName
      ? ` (${selectedCompany.CompanyShortName})`
      : "";
    const division = selectedDivision?.DivisionName ? ` - ${selectedDivision.DivisionName}` : "";
    return `${companyName}${companyShort}${division}`.trim();
  }, [selectedCompany, selectedDivision]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 outline-none focus:ring-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage
              src={
                process.env.ASSETS_URL
                  ? `${process.env.ASSETS_URL}/avatars/01.png`
                  : undefined
              }
              alt="shadcn ui kit"
            />
            <AvatarFallback className="rounded-lg text-xs">
              {user?.fullName?.[0] || ""}
            </AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 text-left leading-tight max-w-[min(22rem,55vw)]">
            <span className="truncate text-sm font-medium text-foreground">
              {user?.fullName || ""}
            </span>
            {triggerLine2 ? (
              <span className="text-muted-foreground truncate text-xs">
                {triggerLine2}
              </span>
            ) : null}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width) min-w-60" align="end">
        {/* {companies.length > 0 && (
          <DropdownMenuGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                showChevron={false}
                className="group text-primary data-[state=open]:text-primary cursor-pointer font-medium transition-colors"
                onPointerEnter={syncHoverToSelectionOrFirst}
                onFocus={syncHoverToSelectionOrFirst}>
                <span className="flex-1 text-left transition-colors group-hover:text-blue-500 group-data-[state=open]:text-blue-500">
                  Company
                </span>
                <ChevronRight className="ml-auto size-4 shrink-0 opacity-60 transition-opacity group-hover:hidden group-data-[state=open]:hidden" />
                <ChevronDown className="ml-auto hidden size-4 shrink-0 opacity-60 group-hover:block group-data-[state=open]:block" />
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                className={COMPANY_FLYOUT}
                sideOffset={6}
                alignOffset={-4}
                {...{
                  side: "left" as const,
                  align: "start" as const,
                  avoidCollisions: true,
                  collisionPadding: 16
                }}>
                <CompanyFlyoutHoverInit onInit={syncHoverToSelectionOrFirst} />
                <div className="relative min-w-0 sm:grid sm:grid-cols-[min(14rem,36vw)_minmax(0,1fr)]">
                  <div
                    className={cn(
                      "border-border bg-muted/30 sm:border-border flex flex-col border-b sm:w-[min(14rem,36vw)] sm:max-w-[40vw] sm:border-r sm:border-b-0"
                    )}>
                    <div className="overflow-x-hidden">
                      {(hoveredCompany?.divisions ?? []).length === 0 ? (
                        <div className="text-muted-foreground px-3 py-6 text-sm">No divisions</div>
                      ) : (
                        (hoveredCompany?.divisions ?? []).map((division) => {
                          const isDivisionSelected =
                            hoveredCompany?.MemberCompanyCode === selectedMemberCompanyCode &&
                            division.DivisionCode === selectedDivisionCode;
                          return (
                            <DropdownMenuItem
                              key={division.DivisionCode}
                              className={cn(
                                "h-auto min-h-10 cursor-pointer items-start gap-2 rounded-none py-2 transition-colors",
                                "hover:text-blue-500 focus:text-blue-500 data-[highlighted]:text-blue-500",
                                isDivisionSelected &&
                                "bg-primary/10 text-primary font-semibold hover:text-blue-500 data-[highlighted]:text-blue-500"
                              )}
                              onSelect={() => {
                                if (hoveredCompany) handleSelectDivision(hoveredCompany, division);
                              }}>
                              <span className="min-w-0 flex-1 pr-1 text-left leading-snug break-words whitespace-normal transition-colors">
                                {division.DivisionName}
                              </span>
                              <Star
                                className={cn(
                                  "mt-0.5 size-4 shrink-0 transition-colors",
                                  isDivisionSelected
                                    ? "fill-yellow-400 text-yellow-500 opacity-100"
                                    : "text-muted-foreground opacity-50 hover:text-blue-500 data-[highlighted]:text-blue-500"
                                )}
                              />
                            </DropdownMenuItem>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className={cn(COMPANY_SCROLL, "min-w-0 sm:border-0")}>
                    {companies.map((company) => {
                      const isActiveHover = company.MemberCompanyCode === effectiveHoverCode;
                      const isPersistedSelection =
                        company.MemberCompanyCode === selectedMemberCompanyCode;
                      return (
                        <DropdownMenuItem
                          key={company.MemberCompanyCode}
                          onSelect={(e) => e.preventDefault()}
                          onPointerEnter={() =>
                            setHoveredMemberCompanyCode(company.MemberCompanyCode)
                          }
                          onFocus={() => setHoveredMemberCompanyCode(company.MemberCompanyCode)}
                          className={cn(
                            "group h-auto min-h-9 cursor-default items-start gap-2 rounded-none py-2",
                            isActiveHover && "bg-accent text-accent-foreground",
                            isPersistedSelection && "text-primary font-semibold"
                          )}>
                          <span
                            className={cn(
                              "min-w-0 flex-1 pr-1 text-left leading-snug break-words whitespace-normal transition-colors group-hover:text-blue-500"
                            )}>
                            {company.CompanyName}
                          </span>
                          <ChevronRight className="mt-0.5 size-4 shrink-0 opacity-60 transition-opacity group-hover:hidden" />
                          <ChevronDown className="mt-0.5 hidden size-4 shrink-0 opacity-60 group-hover:block" />
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </div>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
        )} */}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={handleNotificationClick}
            className="[&_svg]:text-muted-foreground cursor-pointer transition-colors hover:text-blue-500 focus:text-blue-500 data-[highlighted]:text-blue-500 hover:[&_svg]:text-blue-500 data-[highlighted]:[&_svg]:text-blue-500">
            <Bell />
            Notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
