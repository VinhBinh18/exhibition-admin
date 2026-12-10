import { callStoredProcedure } from "@/app/lib/db/db";

export type PurchaseCostingRecord = Record<string, unknown>;
export type PurchaseInformationRecord = Record<string, unknown>;

export type PurchaseCostingRequestType = "material" | "cost";

export type PurchaseRecipientTemplateKey = "consumption" | "iedSew" | "iedWash";

const MATERIAL_JSON_SECTION_KEYS = [
  "fabric",
  "sewingTrim",
  "packingTrim",
  "pt",
  "embroidery",
] as const;

export function escapePurchaseCostingHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function displayPurchaseCostingOrEmpty(value: unknown): string {
  const text = String(value ?? "").trim();
  return text ? escapePurchaseCostingHtml(text) : "";
}

/**
 * Mail Costsheet ID = CostsheetCode without trailing ::Version
 * → {BuyerStyleRef|ArticleName}::{ColorName} ({ColorCode})::{ArticleID}::{CostsheetType}::{Option}
 */
export function formatPurchaseCostsheetCodeForMail(
  purchaseCosting: PurchaseCostingRecord
): string {
  const full = String(purchaseCosting.CostsheetCode ?? "").trim();
  if (!full) return "";

  const version = String(purchaseCosting.Version ?? "").trim();
  if (version) {
    const suffix = `::${version}`;
    if (full.endsWith(suffix)) {
      return full.slice(0, -suffix.length);
    }
  }

  // Fallback: drop last ::segment when pattern ends with ::{Type}::{Option}::{Version}
  const parts = full.split("::");
  if (parts.length >= 6) {
    return parts.slice(0, -1).join("::");
  }

  return full;
}

export function isPurchaseCostingTruthyFlag(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const normalized = String(value ?? "").trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

/** Boolean-like flag → "Yes" / "No" for purchase mail templates. */
export function formatPurchaseYesNo(value: unknown): string {
  return isPurchaseCostingTruthyFlag(value) ? "Yes" : "No";
}

export function resolvePurchaseStyleRangeName(
  purchaseInformation: PurchaseInformationRecord
): string {
  return String(purchaseInformation.StyleRange ?? "").trim();
}

export function isPurchaseNoveltyRangeName(rangeName: string): boolean {
  return rangeName.trim().toLowerCase() === "novelty";
}

/**
 * When StyleRange is Novelty, build technique lines from L18 technique string fields.
 * Only includes techniques with non-empty values.
 */
export function parsePurchaseTechniqueLines(
  purchaseInformation: PurchaseInformationRecord
): Array<{ label: string; value: string }> {
  const candidates: Array<{ label: string; field: string }> = [
    { label: "PRINTING Technique", field: "PrintingTechnique" },
    { label: "EMBROIDERY Technique", field: "EmbroideryTechnique" },
    { label: "WASH Technique", field: "WashTechnique" },
    { label: "FINISHING Technique", field: "FinishingTechnique" },
  ];

  const lines: Array<{ label: string; value: string }> = [];
  for (const candidate of candidates) {
    const value = String(purchaseInformation[candidate.field] ?? "").trim();
    if (!value) continue;
    lines.push({ label: candidate.label, value });
  }
  return lines;
}

/** Range block: always show name; when Novelty, append technique action lines. */
export function buildPurchaseRangeBlockHtml(args: {
  rangeName: string;
  techniqueLines: Array<{ label: string; value: string }>;
  emptyDisplay?: string;
}): string {
  const rangeName = args.rangeName.trim();
  const displayName = rangeName || (args.emptyDisplay ?? "");
  const showTechniques = isPurchaseNoveltyRangeName(rangeName);
  const techniqueHtml =
    showTechniques && args.techniqueLines.length > 0
      ? `<br/>${args.techniqueLines
          .map(
            (line) =>
              `- ${escapePurchaseCostingHtml(line.label)}: ${escapePurchaseCostingHtml(line.value)}`
          )
          .join("<br/>")}`
      : "";

  return `<li style="margin:0 0 6px 0;font-size:14px;"><span style="font-weight:700;">Range:</span> ${escapePurchaseCostingHtml(displayName)}${techniqueHtml}</li>`;
}

export function isPurchaseCostingSent(
  record: PurchaseCostingRecord | null | undefined
): boolean {
  if (!record) return false;
  const value = record.IsSend;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const normalized = String(value ?? "").trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0" || normalized === "") return false;
  return Boolean(value);
}

export function hasPurchaseConsumptionId(
  purchaseCosting: PurchaseCostingRecord
): boolean {
  return String(purchaseCosting.ConsumptionId ?? "").trim().length > 0;
}

export function extractPurchaseWfxColorLabel(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      return extractPurchaseWfxColorLabel(parsed);
    } catch {
      return trimmed;
    }
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    const row = value as Record<string, unknown>;
    const candidates = [
      row.wfxColor,
      row.WFXColor,
      row.ColorName,
      row.colorName,
      row.ColorCode,
      row.colorCode,
    ];
    for (const candidate of candidates) {
      const text = String(candidate ?? "").trim();
      if (text) return text;
    }
  }
  return "";
}

export function resolvePurchaseCreatedByLabel(
  purchaseCosting: PurchaseCostingRecord,
  purchaseInformation: PurchaseInformationRecord
): string {
  const candidates = [
    purchaseCosting.CreatedUserName,
    purchaseInformation.CreatedUserName,
    purchaseCosting.CreatedUserId,
    purchaseInformation.CreatedUserId,
  ];
  for (const candidate of candidates) {
    const text = String(candidate ?? "").trim();
    if (text) return text;
  }
  return "-";
}

export function resolvePurchaseCreatedUserId(
  purchaseCosting: PurchaseCostingRecord,
  purchaseInformation: PurchaseInformationRecord
): unknown {
  const candidates = [
    purchaseCosting.CreatedUserId,
    purchaseInformation.CreatedUserId,
  ];
  for (const candidate of candidates) {
    const userId = Number(candidate);
    if (Number.isFinite(userId) && userId > 0) return userId;
  }
  return null;
}

/** P01_UserRoles.UserGroupCodesJson e.g. ["13"] or ["13","14"] → "13" or "13,14". */
export function formatSaleGroupFromUserGroupCodesJson(raw: unknown): string {
  if (raw == null) return "";

  let codes: unknown[] = [];
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text || text === "null") return "";
    try {
      const parsed: unknown = JSON.parse(text);
      if (Array.isArray(parsed)) {
        codes = parsed;
      } else {
        return text;
      }
    } catch {
      return text;
    }
  } else if (Array.isArray(raw)) {
    codes = raw;
  } else {
    return "";
  }

  return codes
    .map((item) => String(item ?? "").trim())
    .filter(Boolean)
    .join(",");
}

export async function fetchPurchaseSaleGroupForCreatedUser(
  createdUserId: unknown
): Promise<string> {
  const userId = Number(createdUserId);
  if (!Number.isFinite(userId) || userId <= 0) return "";

  try {
    const rows = (await callStoredProcedure("getUserRolesByUser", [
      { name: "UserID", value: userId },
    ])) as Array<{ UserGroupCodesJson?: unknown }>;
    const first = Array.isArray(rows) ? rows[0] : undefined;
    return formatSaleGroupFromUserGroupCodesJson(first?.UserGroupCodesJson);
  } catch {
    return "";
  }
}

export function resolvePurchaseStyleName(
  purchaseCosting: PurchaseCostingRecord,
  purchaseInformation: PurchaseInformationRecord
): string {
  const candidates = [
    purchaseInformation.ArticleName,
    purchaseInformation.GTASStyleName,
    purchaseCosting.ArticleName,
  ];
  for (const candidate of candidates) {
    const text = String(candidate ?? "").trim();
    if (text) return text;
  }
  return "-";
}

/**
 * When ConsumptionId exists, consumption mail only if MaterialJson has data.
 * Supports flat material line array (L19) and legacy nested section object.
 */
export function hasPurchaseMaterialJsonDataForConsumptionEmail(
  purchaseCosting: PurchaseCostingRecord
): boolean {
  const raw = purchaseCosting.MaterialJson;
  if (raw == null) return false;

  let parsed: unknown;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "null") return false;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return false;
    }
  } else {
    parsed = raw;
  }

  if (Array.isArray(parsed)) {
    return parsed.length > 0;
  }

  if (!parsed || typeof parsed !== "object") {
    return false;
  }

  const objectValue = parsed as Record<string, unknown>;
  for (const key of MATERIAL_JSON_SECTION_KEYS) {
    const sectionRows = objectValue[key];
    if (Array.isArray(sectionRows) && sectionRows.length > 0) return true;
  }

  return false;
}

export function shouldIncludePurchaseRecipientTemplate(args: {
  requestType: PurchaseCostingRequestType;
  template: PurchaseRecipientTemplateKey;
  roleName: string;
  purchaseInformation: PurchaseInformationRecord;
}): boolean {
  if (args.requestType === "material") {
    if (args.template !== "consumption") return false;
    // Tech Embroidery only when purchase info has embroidery.
    if (
      normalizePurchaseRoleName(args.roleName) === "tech embroidery" &&
      !isPurchaseCostingTruthyFlag(args.purchaseInformation.IsEmbroidery)
    ) {
      return false;
    }
    return true;
  }

  if (args.template === "iedSew") return true;
  if (args.template === "iedWash") {
    return (
      isPurchaseCostingTruthyFlag(args.purchaseInformation.IsWashing) ||
      isPurchaseCostingTruthyFlag(args.purchaseInformation.IsPrint)
    );
  }

  return false;
}

function normalizePurchaseRoleName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getPurchaseTemplateTitle(
  template: PurchaseRecipientTemplateKey
): string {
  if (template === "consumption") return "GTAS Consumption";
  if (template === "iedSew") return "GTAS IED Sew";
  return "GTAS IED Wash";
}
