export interface StyleArticleSourceRow {
  Id: string;
  /** May arrive as number / string / bigint from SQL driver */
  ArticleID: number | string | bigint | null;
  StyleGTAS: string;
  BuyerStyleRef: string | null;
  BuyerNameRef: string | null;
  StyleDescription: string | null;
  HSCode: string | null;
  MemberCompanyCode: number | string | bigint | null;
  CompanyDivisionCode: number | string | bigint | null;
  GtasID: string | null;
  BaseColorListJson: string | null;
  BaseSizeListJson: string | null;
  ColorGroupId: number | null;
  SizeGroupId: number | null;
  IsEmbroidery: boolean | number | null;
  IsWashing: boolean | number | null;
  IsPrint: boolean | number | null;
  IsNovelty: boolean | number | null;
  FitType: string | null;
  Remarks: string | null;
  Vendor: string | null;
  MaterialCode: string | null;
  ProductGroupCode: string | null;
  ProductGroupName: string | null;
  ProductSubCategoryCode: string | null;
  ProductSubCategoryName: string | null;
  BuyerMemberCompanyCode: string | null;
  BuyerCompanyName: string | null;
  GenderName: string | null;
  Gender: string | null;
  ThemeText: string | null;
  SeasonText: string | null;
  SeasonWfxValue: string | null;
  CurrencyWfxValue: string | null;
  BuyerDepartmentId: string | number | null;
  SellingPrice: number | string | null;
  Model: string | null;
  SewingType: string | null;
  TechpackLink: string | null;
  OperationNovelty: string | null;
  OperationTechniqueJson: string | null;
  RangeName: string | null;
}

export interface WfxArticlePostItem {
  ArticleID: number;
  CompanyCode: string;
  MemberCompanyCode: string;
  CompanyDivisionCode: string;
  UserName: string;
  MaterialTypeID: string;
  ArticleName: string;
  ArticleDesc: string;
  CatalogGroupID: string;
  ProductGroup: string;
  ProductSubCatCode: string;
  MaterialCode: string;
  OurContact: string;
  UOM: string;
  Buyer: string;
  MaximumQty: string;
  Season: string;
  BuyerReference: string;
  SAM: string;
  DivisionCode: string;
  ColorGroupID: string;
  SizeGroupID: string;
  PricePer: string;
  PrintType?: string;
  EmbroidaryType?: string;
  Brand: string;
  Gender: string;
  SellingPrice: string;
  SellingPriceCurrency: string;
  BuyerDepartment: string;
  HSCode: string;
  StyleType: string;
  Supplier: string;
  SizeList: { SizeCode: string; Inseam: string }[];
  ColorList: { ColorCode: string; ColorName: string }[];
  FlexFieldList: { AttributeName: string; AttributeValue: string | number }[];
}

/** Built from env: local/test → 172.16.39.172; production → 172.16.39.175 (keys shared). */
export function buildWfxArticlePostUrl(): string {
  const host = (process.env.WFX_API_HOST ?? "172.16.39.172").replace(/\/+$/, "");
  const apiKey = process.env.WFX_API_KEY ?? "f01cbd3f-c2db-416a-a242-5437eeff73a4";
  const secretKey =
    process.env.WFX_SECRET_KEY ?? "804d7faffce949549c03b110d17fa4b4_1LXaBc";
  const productCatCode = process.env.WFX_PRODUCT_CAT_CODE ?? "01";

  return (
    `http://${host}/WFXDotNetCoreAPI/WFXWebSharedAPI/api/WFXTechPack/ArticlePostJSONData` +
    `?APIKey=${encodeURIComponent(apiKey)}` +
    `&SecretKey=${encodeURIComponent(secretKey)}` +
    `&ProductCatCode=${encodeURIComponent(productCatCode)}`
  );
}

export const WFX_ARTICLE_POST_URL = buildWfxArticlePostUrl();

const DEFAULTS = {
  articleId: 0,
  companyCode: "77500",
  catalogGroupId: "775004167",
  uom: "PCS",
  maximumQty: "0",
  sam: "1",
  pricePer: "Article",
  brand: "WFXAPI",
  sellingPrice: "0",
  sellingPriceCurrency: "USD",
  styleType: "1",
  colorGroupId: "0",
  sizeGroupId: "0",
  supplier: "0",
  buyerDepartment: "",
  memberCompanyCode: "",
  companyDivisionCode: "",
  ourContact: "",
  userName: "1",
  printType: "",
  embrodaryType: "",
  colorList: [],
  sizeList: []
} as const;

function toSafeString(value: string | null | undefined): string {
  return value ?? "";
}

/** SQL BIGINT / INT may arrive as number, string, or bigint from the driver. */
function toNumericString(value: unknown, fallback = ""): string {
  if (value == null || value === "") return fallback;
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    const num = Number(trimmed);
    return Number.isFinite(num) ? String(num) : fallback;
  }
  return fallback;
}

function toBitYesNo(value: boolean | number | null | undefined): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value === 1 ? "Yes" : "No";
  return "No";
}

function parseJsonArray(raw: string | null): unknown[] | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function toWfxGroupId(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return "";
  return String(Math.trunc(value));
}

/** WFX treats ArticleID <= 0 as create; only positive ids are updates. */
function toArticleId(value: number | string | bigint | null | undefined): number {
  if (value == null || value === "") return DEFAULTS.articleId;
  if (typeof value === "bigint") {
    const asNumber = Number(value);
    return Number.isFinite(asNumber) && asNumber > 0 ? Math.trunc(asNumber) : DEFAULTS.articleId;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? Math.trunc(value) : DEFAULTS.articleId;
  }
  const trimmed = String(value).trim();
  if (!trimmed) return DEFAULTS.articleId;
  const num = Number(trimmed);
  return Number.isFinite(num) && num > 0 ? Math.trunc(num) : DEFAULTS.articleId;
}

function toSellingPrice(value: number | string | null | undefined): string {
  if (value == null || value === "") return DEFAULTS.sellingPrice;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return DEFAULTS.sellingPrice;
  return String(num);
}

function buildColorList(row: StyleArticleSourceRow): { ColorCode: string; ColorName: string }[] {
  const arr = parseJsonArray(row.BaseColorListJson);
  if (!arr?.length) return [];

  const out: { ColorCode: string; ColorName: string }[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    const code =
      typeof o.ColorCode === "string"
        ? o.ColorCode
        : typeof o.colorCode === "string"
          ? o.colorCode
          : "";
    const name =
      typeof o.ColorName === "string"
        ? o.ColorName
        : typeof o.ColorDesc === "string"
          ? o.ColorDesc
          : typeof o.colorName === "string"
            ? o.colorName
            : code;
    if (code || name) out.push({ ColorCode: code || name, ColorName: name || code });
  }
  return out.length ? out : [...DEFAULTS.colorList];
}

function buildSizeList(row: StyleArticleSourceRow): { SizeCode: string; Inseam: string }[] {
  const arr = parseJsonArray(row.BaseSizeListJson);
  if (!arr?.length) return [];

  const out: { SizeCode: string; Inseam: string }[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    const code =
      typeof o.SizeCode === "string"
        ? o.SizeCode
        : typeof o.sizeCode === "string"
          ? o.sizeCode
          : "";
    const inseam =
      typeof o.Inseam === "string" ? o.Inseam : typeof o.inseam === "string" ? o.inseam : "";
    if (code) out.push({ SizeCode: code, Inseam: inseam });
  }
  return out.length ? out : [...DEFAULTS.sizeList];
}

/** Join actionName values from a technique entry; empty actions → "". */
function joinTechniqueActionNames(technique: unknown): string {
  if (!technique || typeof technique !== "object" || Array.isArray(technique)) return "";
  const actions = (technique as { actions?: unknown }).actions;
  if (!Array.isArray(actions) || actions.length === 0) return "";

  const names = actions
    .map((action) => {
      if (!action || typeof action !== "object" || Array.isArray(action)) return "";
      const name = (action as { actionName?: unknown }).actionName;
      return typeof name === "string" ? name.trim() : "";
    })
    .filter(Boolean);

  return names.join(", ");
}

function buildTechniqueActionStrings(raw: string | null): {
  printingTechnique: string;
  embroideryTechnique: string;
  washTechnique: string;
  finishingTechnique: string;
} {
  const empty = {
    printingTechnique: "",
    embroideryTechnique: "",
    washTechnique: "",
    finishingTechnique: ""
  };
  const arr = parseJsonArray(raw);
  if (!arr?.length) return empty;

  const byName = new Map<string, unknown>();
  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const name = (item as { operationTechniqueName?: unknown }).operationTechniqueName;
    if (typeof name === "string" && name.trim()) {
      byName.set(name.trim().toLowerCase(), item);
    }
  }

  return {
    printingTechnique: joinTechniqueActionNames(byName.get("printing technique")),
    embroideryTechnique: joinTechniqueActionNames(byName.get("embroidery technique")),
    washTechnique: joinTechniqueActionNames(byName.get("wash technique")),
    finishingTechnique: joinTechniqueActionNames(byName.get("finishing technique"))
  };
}

function buildFlexFieldList(
  row: StyleArticleSourceRow
): { AttributeName: string; AttributeValue: string | number }[] {
  const hs = toSafeString(row.HSCode) || "0";
  const theme = toSafeString(row.ThemeText);
  const range = toSafeString(row.RangeName);
  // const sewing = toSafeString(row.FitType) || "";
  const gtasId = toSafeString(row.GtasID);
  const model = toSafeString(row.Model);
  const sewingType = toSafeString(row.SewingType);
  const techpackLink = toSafeString(row.TechpackLink);
  const operationNovelty = toSafeString(row.OperationNovelty);
  const {
    printingTechnique,
    embroideryTechnique,
    washTechnique,
    finishingTechnique
  } = buildTechniqueActionStrings(row.OperationTechniqueJson);

  return [
    { AttributeName: "Customs HS Code", AttributeValue: hs },
    { AttributeName: "Is Print", AttributeValue: toBitYesNo(row.IsPrint) },
    { AttributeName: "Is Embroidery", AttributeValue: toBitYesNo(row.IsEmbroidery) },
    { AttributeName: "Is Washing", AttributeValue: toBitYesNo(row.IsWashing) },
    { AttributeName: "Is Novelty", AttributeValue: toBitYesNo(row.IsNovelty) },
    { AttributeName: "Theme", AttributeValue: theme || "" },
    { AttributeName: "Sewing Type", AttributeValue: sewingType },
    // { AttributeName: "GTAS ID", AttributeValue: gtasId || "" },
    { AttributeName: "Model", AttributeValue: model || "" },
    { AttributeName: "Techpack Link", AttributeValue: techpackLink || "" },
    { AttributeName: "Operation Novelty", AttributeValue: operationNovelty || "" },


    { AttributeName: "Range", AttributeValue: range || "" },
    { AttributeName: "PRINTING Technique", AttributeValue: printingTechnique || "" },
    { AttributeName: "EMBROIDERY Technique", AttributeValue: embroideryTechnique || "" },
    { AttributeName: "WASH Technique", AttributeValue: washTechnique || "" },
    { AttributeName: "FINISHING Technique", AttributeValue: finishingTechnique || "" },
  ];
}

export function buildWfxArticlePostPayload(
  row: StyleArticleSourceRow,
  userName: string,
  ourContact: string,
  pathId: string
): WfxArticlePostItem[] {
  const catalogGroupId = pathId || DEFAULTS.catalogGroupId;
  const mcc = toNumericString(row.MemberCompanyCode, DEFAULTS.memberCompanyCode);
  const div = toNumericString(row.CompanyDivisionCode, DEFAULTS.companyDivisionCode);

  const buyerWfx = toSafeString(row.BuyerMemberCompanyCode) || "77897";
  const materialWfxValue = toSafeString(row.MaterialCode) || "5";
  const productGroup =
    toSafeString(row.ProductGroupName) || toSafeString(row.ProductGroupCode) || "DENIM";
  const productSub =
    toSafeString(row.ProductSubCategoryCode) ||
    toSafeString(row.ProductSubCategoryName) ||
    "JACKETS";
  const articleName = toSafeString(row.StyleGTAS) || "TEST API";
  const articleId = toArticleId(row.ArticleID);
  const articleDesc =
    toSafeString(row.StyleDescription) ||
    toSafeString(row.BuyerStyleRef) ||
    "PPJ Style API TEST-Reference";
  const buyerRef = toSafeString(row.BuyerStyleRef) || toSafeString(row.BuyerNameRef) || "";
  const season = toSafeString(row.SeasonText) || toSafeString(row.SeasonWfxValue) || "";
  const gender = toSafeString(row.GenderName) || toSafeString(row.Gender) || "WOMEN";
  const currency = toSafeString(row.CurrencyWfxValue) || DEFAULTS.sellingPriceCurrency;
  const buyerDept =
    row.BuyerDepartmentId != null && String(row.BuyerDepartmentId).trim() !== ""
      ? String(row.BuyerDepartmentId)
      : DEFAULTS.buyerDepartment;

  return [
    {
      CompanyCode: DEFAULTS.companyCode,
      MemberCompanyCode: mcc,
      CompanyDivisionCode: div,
      UserName: DEFAULTS.userName,
      MaterialTypeID: materialWfxValue,
      ArticleID: articleId,
      ArticleName: articleName,
      ArticleDesc: articleDesc,
      CatalogGroupID: catalogGroupId,
      ProductGroup: productGroup,
      ProductSubCatCode: productSub,
      MaterialCode: materialWfxValue,
      OurContact: DEFAULTS.ourContact,
      UOM: DEFAULTS.uom,
      Buyer: buyerWfx,
      MaximumQty: DEFAULTS.maximumQty,
      Season: season,
      BuyerReference: buyerRef,
      SAM: DEFAULTS.sam,
      DivisionCode: div,
      ColorGroupID: toWfxGroupId(row.ColorGroupId) || DEFAULTS.colorGroupId,
      SizeGroupID: toWfxGroupId(row.SizeGroupId) || DEFAULTS.sizeGroupId,
      PricePer: DEFAULTS.pricePer,
      PrintType: DEFAULTS.printType,
      EmbroidaryType: DEFAULTS.embrodaryType,
      Brand: DEFAULTS.brand,
      Gender: gender,
      SellingPrice: toSellingPrice(row.SellingPrice),
      SellingPriceCurrency: currency,
      BuyerDepartment: buyerDept,
      HSCode: toSafeString(row.HSCode) || "0",
      StyleType: DEFAULTS.styleType,
      Supplier: DEFAULTS.supplier,
      SizeList: buildSizeList(row),
      ColorList: buildColorList(row),
      FlexFieldList: buildFlexFieldList(row)
    }
  ];
}
