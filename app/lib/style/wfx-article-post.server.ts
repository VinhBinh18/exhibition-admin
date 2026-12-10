import { getDataSource } from "@/app/lib/db/db";
import {
  buildWfxArticlePostPayload,
  WFX_ARTICLE_POST_URL,
  type StyleArticleSourceRow,
  type WfxArticlePostItem
} from "@/app/lib/style/wfx-article-post-payload";

export const STYLE_ARTICLE_SOURCE_SQL = `
  SELECT
    s.Id,
    s.StyleGTAS,
    s.BuyerStyleRef,
    s.BuyerNameRef,
    s.StyleDescription,
    s.HSCode,
    s.MemberCompanyCode,
    s.CompanyDivisionCode,
    s.GtasID,
    s.BaseColorListJson,
    s.BaseSizeListJson,
    s.ColorGroupId,
    s.SizeGroupId,
    s.SellingPrice,
    s.IsEmbroidery,
    s.IsWashing,
    s.IsPrint,
    s.IsNovelty,
    s.OperationNovelty,
    s.FitType,
    s.Remarks,
    s.Vendor,
    s.Model,
    s.SewingType,
    s.TechpackLink,
    s.ArticleID,
    s.OperationTechniqueJson,
    s.RangeName,
    mt.WfxValue AS MaterialCode,
    pg.ProductGroupCode,
    pg.ProductGroupName,
    sc.ProductSubCategoryCode,
    sc.ProductSubCategoryName,
    buyer.MemberCompanyCode AS BuyerMemberCompanyCode,
    buyer.CompanyName AS BuyerCompanyName,
    g.GenderName,
    g.Gender,
    th.Text AS ThemeText,
    se.Text AS SeasonText,
    se.WfxValue AS SeasonWfxValue,
    cur.WfxValue AS CurrencyWfxValue,
    bd.Id AS BuyerDepartmentId
  FROM dbo.Style s
  LEFT JOIN dbo.WFX_MaterialType mt ON mt.Id = s.MaterialTypeId
  LEFT JOIN dbo.L10_ProductGroups pg ON pg.ProductGroupID = s.ProductGroupId
  LEFT JOIN dbo.WFX_Subcategory sc ON sc.Id = s.SubcategoryId
  LEFT JOIN dbo.WFX_New_Buyer buyer ON buyer.Id = s.BuyerId
  LEFT JOIN dbo.WFX_NEW_Gender g ON g.Id = s.GenderId
  LEFT JOIN dbo.WFX_Theme th ON th.Id = s.ThemeId
  LEFT JOIN dbo.WFX_Season se ON se.Id = s.SeasonId
  LEFT JOIN dbo.WFX_Currency cur ON cur.Id = s.CurrencyId
  LEFT JOIN dbo.WFX_BuyerDepartment bd ON bd.Id = s.BuyerDepartmentId
  WHERE s.Id = @0
    AND ISNULL(s.IsDeleted, 0) = 0
`;

export async function loadStyleArticleSourceRow(
  styleId: string
): Promise<StyleArticleSourceRow | null> {
  const dataSource = await getDataSource();
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  try {
    const rows = (await queryRunner.query(STYLE_ARTICLE_SOURCE_SQL, [
      styleId
    ])) as StyleArticleSourceRow[];
    return rows[0] ?? null;
  } finally {
    await queryRunner.release();
  }
}

export async function getWfxArticlePostPreview(
  styleId: string,
  pathId: string,
  userName: string
): Promise<{
  wfxUrl: string;
  payload: WfxArticlePostItem[];
  styleGTAS: string;
}> {
  const row = await loadStyleArticleSourceRow(styleId);
  if (!row) {
    throw new Error("Style not found");
  }

  return {
    wfxUrl: WFX_ARTICLE_POST_URL,
    payload: buildWfxArticlePostPayload(row, userName, userName, pathId),
    styleGTAS: row.StyleGTAS
  };
}
