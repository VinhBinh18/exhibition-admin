import { apiService } from "../api-service";


/** WFX remote API — one row in responseData */
export interface IWfxArticlePostResponseDataItem {
  ArticleCode: string;
  ArticleID?: number | string;
}
/** WFX remote API body */
export interface IWfxArticlePostRemote {
  responseID: number;
  responseData: IWfxArticlePostResponseDataItem[];
  errorMsg: string;
  status: string;
  statusCode: number;
}
export interface IWfxArticlePostSizeItem {
  SizeCode: string;
  Inseam: string;
}
export interface IWfxArticlePostColorItem {
  ColorCode: string;
  ColorName: string;
}
export interface IWfxArticlePostFlexField {
  AttributeName: string;
  AttributeValue: string | number;
}
/** One element of `payload` (request sent to WFX) */
export interface IWfxArticlePostPayloadItem {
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
  Brand: string;
  Gender: string;
  SellingPrice: string;
  SellingPriceCurrency: string;
  BuyerDepartment: string;
  HSCode: string;
  StyleType: string;
  Supplier: string;
  SizeList: IWfxArticlePostSizeItem[];
  ColorList: IWfxArticlePostColorItem[];
  FlexFieldList: IWfxArticlePostFlexField[];
}
/** Full `createStyleWFX` / route success `data` shape */
export interface IResponseCreateStyleWFXData {
  ArticleCode: string;
  ArticleID?: number | string;
  remote: IWfxArticlePostRemote;
  payload: IWfxArticlePostPayloadItem[];
}

export function normalizeWfxArticleCode(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";

  const reviseMatch = s.match(
    /^[“"']([^“"'”]+)[”"']\s+is\s+revise\s+or\s+updated\s+successfully\.?\s*$/i
  );
  if (reviseMatch?.[1]) return reviseMatch[1].trim();

  if (/is\s+revise\s+or\s+updated/i.test(s)) {
    const quoted = s.match(/^[“"']([^“"'”]+)[”"']/);
    if (quoted?.[1]) return quoted[1].trim();
  }

  return s;
}

export function getArticleCodeFromCreateStyleWFXResponse(
  data: Partial<IResponseCreateStyleWFXData> & { status?: string; message?: string } | undefined
): string {
  const direct = normalizeWfxArticleCode(data?.ArticleCode);
  if (direct) return direct;
  return normalizeWfxArticleCode(data?.remote?.responseData?.[0]?.ArticleCode);
}



export interface IFileAttachment {
  Id: string;
  StyleId: string;
  FileName: string;
  FilePath: string;
  SortOrder: number;
}

export interface IClassDetail {
  Id: string;
  ClassId: string;
  Name: string;
  Description: string | null;
  CreateUserId: number;
  CreateDate: string;
  UpdateUserId: number;
  UpdateDate: string;
  UpdateUserName: string | null;
  IsActive: boolean;
  ExtraData?: any | null;
}

interface StyleCostsheetItem {
  CostsheetCode: string | null;
  InternalId: string | null;
  Color: string | null;
}

export interface StyleSP {
  Id: string;
  StyleGTAS: string;
  BuyerStyleRef: string;
  BuyerNameRef: string | null;
  CreatedUserName: string | null;
  UpdatedUserName: string | null;
  StyleDescription: string | null;
  HSCode: string | null;
  GTASStyleID: string | null;
  WFXStyleCode?: string | null;
  /** Saved when user confirms Create Style WFX modal (edit flow). */
  WfxStyleCreatedBy?: string | null;
  WfxStyleCreatedDate?: string | null;
  WfxPath?: string | null;
  /** Catalog path selected in Create Style WFX (persisted on Style). */
  CatalogGroupID?: number | string | null;
  CatalogName?: string | null;
  FitType: string | null;
  RangeId?: string | null;
  RangeName?: string | null;
  Remarks: string | null;
  ModelID?: string | number | null;
  Model?: string | null;
  ModelName?: string | null;
  SewingTypeID?: string | number | null;
  SewingType?: string | null;
  SewingTypeName?: string | null;
  TechpackLink?: string | null;
  StatusId: string;
  StatusName: string;
  CurrencyId: string;
  CurrencyName: string;
  MaterialTypeId: string;
  MaterialTypeName: string;
  ProductGroupId: string;
  ProductGroupName: string;
  BuyerId: string | null;
  BuyerName: string | null;
  GenderId: string;
  GenderName: string;
  SubcategoryId: string;
  SubcategoryName: string;
  BuyerDepartmentId: number | null;
  BuyerDepartmentName: string | null;
  ThemeId: string;
  ThemeName: string;
  SeasonId: string;
  SeasonName: string;
  SellingPrice?: number | null;
  IndirectCostTemplateId: string | null;
  IndirectCostTemplateName: string | null;
  Vendor: string | null;
  AttchedFileJSON: string | null;
  AttachedImgJson: string | null;
  MemberCompanyCode: number;
  MemberCompanyCodeBuyer: number;
  IsEmbroidery: boolean;
  IsWashing: boolean;
  IsPrint: boolean;
  IsNovelty?: boolean;
  OperationNovelty?: string | null;
  FrontImageUrl: string | null;
  BackImageUrl: string | null;
  CreatedUserId: string;
  CreateDate: string;
  UpdateUserId: string;
  UpdateDate: string;
  IsDeleted: boolean;
  fileAttachments: IFileAttachment[];
  attachedImages: IFileAttachment[];
  CostsheetList?: StyleCostsheetItem[];
  baseColorList?: any[];
  baseSizeList?: any[];
  operationTechniqueList?: any[];
  SizeGroupID?: number | null;
  ColorGroupID?: number | null;
  StyleName?: string | null
}

interface StyleFilter {
  Search: string;
  PageNumber: number;
  PageSize: number;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
}

export interface IProductGroup {
  ProductGroupID: string;
  ProductGroupCode: string;
  ProductGroupName: string;
  ProductCatCode: string;
  TranslatedString: string;
  Active: boolean;
  MemberCompanyCode: string;
  CompanyName: string;
  WFX_xtArticleProductGroup_ID: string;
  WFX_xtObjectLinkDetail_ID: string;
  Description: string | null;
  CreateUserId: string;
  CreateDate: string | Date;
  UpdateUserId: string;
  UpdateDate: string | Date;
  IsDeleted: boolean;
  IsDisable: boolean;
}

export interface IProductGroupByMaterial {
  Id: number;
  ProductGroupID: string;
  ProductGroupCode: string;
  ProductGroup: string;
}
export interface ICurrency {
  Id: string;
  value: string;
  text: string;
  SortOrder: number;
  InsertedOrderID: number;
  disable: boolean;
}

export interface ICompanyCurrencyCodeRow {
  CurrencyCode1?: string | null;
  MemberCompanyCode?: string | number | null;
}

export interface ISubCategory {
  Id: string;
  ProductCatCode: string;
  ProductGroupCode: string;
  ProductGroup: string;
  ProductSubCategoryCode: string;
  ProductSubCategoryName: string;
  ProductSubCategoryGroupName: string;
  ProductSubCategoryGroupID: string;
}

export interface ISubCategoryByProductGroupMaterialType {
  Id: string;
  ProductSubCategoryCode: string;
  ProductSubCategoryName: string;
}

export interface IBuyer {
  Id: string;
  MemberCompanyCode: string;
  CompanyName: string;
  CompanyShortName: string;
}

export interface IMaterialType {
  Id: string;
  value: string;
  text: string;
}
export interface IGender {
  id: string;
  value: string;
  text: string;
}

export interface ITheme {
  id: string;
  value: string;
  text: string;
}

export interface IThemeByProductGroupSubCategory {
  Id: string;
  Name: string;
}

export interface IFileAttachment {
  Id: string;
  StyleId: string;
  FileName: string;
  FilePath: string;
  SortOrder: number;
}

export interface IBuyerDepartment {
  Id: number;
  BuyerCode: string;
  Buyer: string;
  DepartmentName: string;
  Department: string;
  Active: boolean;
  IsDeletable: number;
  TNAMandatory: boolean;
  CompanyCode: string;
  MemberCompanyCode: string;
  CompanyDivisionCode: string;
}

export interface ISeason {
  Id: string;
  value: string;
  text: string;
  SortOrder: number;
  InsertedOrderID: number;
  disable: boolean;
}

export interface IParamsAddUpdateStyle {
  Id?: string;
  StyleGTAS?: string;
  BuyerStyleRef?: string;
  StyleDescription?: string;
  HSCode?: string | null;
  GTASStyleID?: string | null;
  WFXStyleCode?: string | null;
  FitType?: string | null;
  RangeId?: string | null;
  RangeName?: string | null;
  Remarks?: string | null;
  ModelID?: string | number | null;
  Model?: string | null;
  SewingTypeID?: string | number | null;
  SewingType?: string | null;
  TechpackLink?: string | null;
  StatusId?: string;
  MaterialTypeId?: string;
  ProductGroupId?: string;
  BuyerId?: string | null;
  GenderId?: string;
  SubcategoryId?: string;
  BuyerDepartmentId?: number | null;
  ThemeId?: string;
  SeasonId?: string;
  Vendor?: string | null;
  IsEmbroidery?: string | null;
  IsWashing?: string | null;
  IsPrint?: string | null;
  ImageUrl?: string | null;
  FileAttachments?: IFileAttachment[] | null;
  ImageAttachments?: IFileAttachment[] | null;
  CreatedUserId?: string;
  CreateDate?: string | Date;
  UpdateUserId?: string;
  UpdateDate?: string | Date;
  IsDeleted?: boolean | null;
  MemberCompanyCode?: number | null;
  DivisionName?: string | null;
  DivisionCode?: string | null;
  CompanyDivisionCode?: number | null;
  IndirectCostTemplateId?: string | null;
  CurrencyId?: string | null;
  baseColorList?: unknown[];
  baseSizeList?: unknown[];
  BaseColorListJson?: unknown;
  BaseSizeListJson?: unknown;
  OperationTechniqueListJson?: unknown;
  SizeGroupID?: number | null;
  SizeGroupId?: number | null;
  RemoveEmbroideryMaterials?: boolean;
}

export interface IWFXColorByGroup {
  ColorId: number;
  ColorCode: string;
  ColorName: string;
}

export interface GetWFXColorByGroupPayload {
  ColorName?: string;
  PageIndex: number;
  PageSize: number;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
  /** Defaults to "GMT COLOR" on the server when omitted. */
  ColorGroupTitle?: string;
}

export interface GetWFXStylePathsPayload {
  Search: string;
  UserID: number;
  MemberCompanyCode: number;
  PageIndex: number;
  PageSize: number;
}

export interface GetWFXStyleAttributePayload {
  AttributeName: string;
  PageIndex: number;
  PageSize: number;
  Search: string;
}

/** Row from `sp_Get_WFX_StyleAttribute` (field names may vary by SP version). */

export interface IWFXSizeGroupTitle {
  TitleGroup: string;
  MemberCompanyCode: string;
  CompanyDivisionCode: string;
  SizeGroupID: number;
  Title: string;
}

export interface IWFXSizeBySizeGroup {
  SizeID?: number;
  SizeCode: string;
  SizeName: string;
}

export interface IStyleCostingSaveResponse {
  status: string;
  message: string;
  Id: string;
  InternalCostingId: string;
  CostsheetId: string;
  BuyerId: string;
  BuyerName: string;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
  DivisionName: string;
  MemberCompanyCodeBuyer: number;
  SellingPrice: number;
  SizeGroupID: number;
  ColorGroupID: number;
}

export interface IWfxStylePathRow {
  Path?: string;
  path?: string;
  Id?: string;
  id?: string;
}

export interface IParamsCreateStyleWFX {
  StyleId: string;
  PathId: string;
}

export interface IWfxArticlePostPreview {
  wfxUrl: string;
  payload: unknown[];
  styleGTAS: string;
}

export interface IWFXStyleAttribute {
  CodeDefID: number;
  AttributeID: number;
  AttributeName: string;
  CodeDefCode: string;
  CodeDefName: string;
  CodeDefMemberCompanyCode: number;
  CodeDefCompanyDivisionCode: number;
  MaterialType: string;
  Visibility: boolean;
  Lock: boolean;
}

export interface IWfxCatalogGroupRow {
  CatalogGroupID: number | string;
  CatalogName: string;
  GroupName: string;
  MemberCompanyCode: string | number;
  MemberCompanyName: string;
}



const getStyles = async (payload: StyleFilter): Promise<{ data: StyleSP[]; total: number }> => {
  try {
    const response = await apiService.post<{
      data: {
        data: StyleSP[];
        pageNumber: number;
        pageSize: number;
        totalPage: number;
        totalRecords: number;
      };
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_Style_gets", payload);
    if (response.error) {
      throw new Error(response.error);
    }

    return {
      data: response?.data?.data?.data || [],
      total: response?.data?.data?.totalRecords || 0
    };
  } catch (error) {
    console.error("Error fetching Styles:", error);
    throw new Error(error as string);
  }
};

const getStylesById = async (payload: { Id: string }): Promise<StyleSP> => {
  try {
    const response = await apiService.post<{
      data: StyleSP;
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_Style_get_by_id", payload);
    if (response.error) {
      throw new Error(response.error);
    }

    return response?.data?.data || ({} as StyleSP);
  } catch (error) {
    console.error("Error fetching Styles:", error);
    throw new Error(error as string);
  }
};

const getSupplierListByMemberCompanyCode = async (payload: {
  MemberCompanyCode: number;
}): Promise<any> => {
  try {
    const response = await apiService.post<{
      data: any;
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_GetSupplierListByMemberCompanyCode", payload);
    if (response.error) {
      throw new Error(response.error);
    }

    return response?.data?.data || ({} as any);
  } catch (error) {
    console.error("Error fetching Styles:", error);
    throw new Error(error as string);
  }
};

const deleteStyles = async (Id: {
  Id: string;
}): Promise<{ data: { message: string; status: string } }> => {
  try {
    const response = await apiService.post<{
      data: {
        message: string;
        status: string;
      };
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_Style_delete", Id);
    if (response.error) {
      throw new Error(response.error);
    }

    return {
      data: response?.data?.data || ""
    };
  } catch (error) {
    console.error("Error deleting Style:", error);
    throw new Error(error as string);
  }
};


const addOrEditStyles = async (
  payload: IParamsAddUpdateStyle
): Promise<{ data: IStyleCostingSaveResponse }> => {
  try {
    const response = await apiService.post<{
      data: IStyleCostingSaveResponse;
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_Style_save", payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return {
      data: response?.data?.data ?? ({} as IStyleCostingSaveResponse)
    };
  } catch (error) {
    console.error("Error adding or editing Style:", error);
    throw new Error(error as string);
  }
};

const getWFXMaterialType = async (): Promise<IMaterialType[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IMaterialType[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_MaterialType_Gets/usp_WFX_MaterialType_get_all`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Material Type:", error);
    return [];
  }
};

const getWFXMaterialTypeByCategory = async (payload: {
  ProductCat: string;
}): Promise<IMaterialType[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IMaterialType[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(
      `/api/style-ic-bc/sp_Style/usp_WFX_MaterialType_Gets/usp_WFX_MaterialType_get_by_category`,
      payload
    );
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Material Type by Category:", error);
    return [];
  }
};

const getWFXNewBuyer = async (
  payload: {
    PartyMemberCompanyCode: number;
  }
): Promise<IBuyer[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IBuyer[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_New_Buyer_Gets`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX New Buyer:", error);
    return [];
  }
};

const getWFXCurrency = async (): Promise<ICurrency[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: ICurrency[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_Currency_Gets`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Currency:", error);
    return [];
  }
};

const getWFXSubCategory = async (payload: {
  ProductGroup: string;
  MaterialType: string;
}): Promise<ISubCategoryByProductGroupMaterialType[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: ISubCategoryByProductGroupMaterialType[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_ProductSubCategory_Gets/get_sub_category`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX SubCategory:", error);
    return [];
  }
};

export interface IWfxSubCategoryLite {
  Id: string;
  ProductSubCategoryName: string;
  ProductSubCategoryCode: string;
}
export interface IWfxMaterialTypeLite {
  Id: string;
  value: string;
  text: string;
}
export interface IWfxSubCategoryAndMaterialTypeBundle {
  subCategories: IWfxSubCategoryLite[];
  materialTypes: IWfxMaterialTypeLite[];
}


const getWFXSubCategoryByTheme = async (payload: {
  ProductGroup: string;
  Theme: string;
}): Promise<IWfxSubCategoryAndMaterialTypeBundle> => {
  const empty: IWfxSubCategoryAndMaterialTypeBundle = {
    subCategories: [],
    materialTypes: []
  };
  try {
    const response = await apiService.post<{
      data:
        | {
            data: IWfxSubCategoryAndMaterialTypeBundle;
            maxPage?: number;
            maxRecords?: number;
          }
        | IWfxSubCategoryAndMaterialTypeBundle;
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_ProductSubCategory_Gets/get_by_theme`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    const layer = response?.data?.data as
      | IWfxSubCategoryAndMaterialTypeBundle
      | { data?: IWfxSubCategoryAndMaterialTypeBundle }
      | undefined;
    const bundle =
      layer && typeof layer === "object" && "subCategories" in layer
        ? (layer as IWfxSubCategoryAndMaterialTypeBundle)
        : (layer as { data?: IWfxSubCategoryAndMaterialTypeBundle } | undefined)?.data;
    if (!bundle || typeof bundle !== "object") return empty;
    return {
      subCategories: Array.isArray(bundle.subCategories) ? bundle.subCategories : [],
      materialTypes: Array.isArray(bundle.materialTypes) ? bundle.materialTypes : []
    };
  } catch (error) {
    console.error("Error getting WFX SubCategory by Theme:", error);
    return empty;
  }
};






const getWFXProductGroupByMaterial = async (payload: {
  MaterialType: string;
}): Promise<IProductGroupByMaterial[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IProductGroupByMaterial[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_ProductSubCategory_Gets/get_by_product_group`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Product Group by Material:", error);
    return [];
  }
};

const getWFXThemeByProductGroupSubCategory = async (payload: {
  ProductGroup: string;
  ProductSubCategory: string;
}): Promise<IThemeByProductGroupSubCategory[]> => {
  try {
    const response = await apiService.post<{
      data: IThemeByProductGroupSubCategory[];
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/GetWFX_ThemeByProductGroupSubCategory`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Theme:", error);
    return [];
  }
};

const getWFXProductGroup = async (payload: {
  MemberCompanyCode: number;
}): Promise<IProductGroup[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IProductGroup[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/sp_L10_ProductGroups`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Product Group:", error);
    return [];
  }
};

const getWFXBuyerDepartment = async (payload: {
  MemberCompanyCode: number;
  BuyerCode: string;
}): Promise<IBuyerDepartment[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IBuyerDepartment[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_BuyerDepartment_Gets`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Buyer Department:", error);
    return [];
  }
};

const getWFXGender = async (payload: { MemberCompanyCode: number }): Promise<IGender[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IGender[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_NEW_Gender_Gets`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Gender:", error);
    return [];
  }
};

const getWFXTheme = async (): Promise<ITheme[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: ITheme[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_Theme_Gets`, {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Theme:", error);
    return [];
  }
};

const getWFXSeason = async (
  payload: {
    BuyerCode: number;
  }
): Promise<ISeason[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: ISeason[];
        maxPage: number;
        maxRecords: number;
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/usp_WFX_Season_Gets`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Season:", error);
    return [];
  }
};

const getDetailSimpleLibrary = async (id: string): Promise<IClassDetail[]> => {
  try {
    const response = await apiService.post<{
      data: IClassDetail[];
    }>(`/api/simple-libraries/Get_L02_TblClassDetail`, { ClassId: id });
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data.data;
  } catch (error) {
    console.error("Error getting detail simple library:", error);
    return [];
  }
};

const getCompanyCurrencyCode = async (code: number): Promise<ICompanyCurrencyCodeRow> => {
  try {
    const response = await apiService.post<{
      data: ICompanyCurrencyCodeRow;
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/sp_GetXtCompanyCurrencyCode1`, { MemberCompanyCode: code });
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data || ({} as ICompanyCurrencyCodeRow);
  } catch (error) {
    console.error("Error getting WFX Company Currency Code:", error);
    return {};
  }
};

const getStyleForLink = async (payload: {
  Active: string;
  MaterialTypeName: string;
  ProductGroupName: string;
  SubcategoryName: string;
  StyleGTASSearch: string;
  ThemeName: string;
  GenderName: string;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
}): Promise<StyleSP[]> => {
  try {
    const response = await apiService.post<{
      data: StyleSP[];
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/get_style_for_link`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data || [];
  } catch (error) {
    console.error("Error getting Style for Link:", error);
    return [];
  }
};

const getWFXColorByGroup = async (
  payload: GetWFXColorByGroupPayload
): Promise<IWFXColorByGroup[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IWFXColorByGroup[], 
        maxPage: number, 
        maxRecord: number
      };
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/GetWFX_ColorByGroup`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Color by Group:", error);
    return [];
  }
};

const getWFXSizeGroupTitles = async (payload: {
  TitleGroup: string;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
}): Promise<IWFXSizeGroupTitle[]> => {
  try {
    const response = await apiService.post<{
      data: IWFXSizeGroupTitle[];
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/GetWFX_SizeGroupTitles`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data || [] as IWFXSizeGroupTitle[];
  } catch (error) {
    console.error("Error getting WFX Size Group Titles:", error);
    return [];
  }
};

const getWFXSizesBySizeGroupId = async (payload: {
  SizeGroupId: number;
  MemberCompanyCode: number;
  CompanyDivisionCode: number;
}): Promise<IWFXSizeBySizeGroup[]> => {
  try {
    const response = await apiService.post<{
      data: IWFXSizeBySizeGroup[];
      message: string;
      status: string;
    }>(`/api/style-ic-bc/sp_Style/GetWFX_SizesBySizeGroupId`, payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Sizes by Size Group Id:", error);
    return [];
  }
};

const previewArticlePostPayload = async (
  payload: IParamsCreateStyleWFX
): Promise<IWfxArticlePostPreview> => {
  const response = await apiService.post<{
    data: IWfxArticlePostPreview;
    message: string;
    status: string;
  }>("/api/style-ic-bc/sp_Style/sp_WFXTechPack_ArticlePostJSONData/preview", payload);
  if (response.error) {
    throw new Error(response.error);
  }
  const data = response?.data?.data;
  if (!data?.payload) {
    throw new Error(response?.data?.message || "Failed to load payload preview");
  }
  return data;
};

const syncWFXUserGroupCatalog = async (): Promise<{ status: string; message: string }> => {
  try {
    const response = await apiService.post<{
      data: {
        message: string;
        status: string;
      };
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_WFX_option_data/sp_Sync_WFX_UserGroupCatalog", {});
    if (response.error) {
      throw new Error(response.error);
    }
    return {
      status: response?.data?.data?.status,
      message: response?.data?.data?.message
    };
  } catch (error) {
    console.error("Error synchronizing articles:", error);
    throw new Error(error as string);
  }
};



const getWFXStyleAttribute = async (
  payload: GetWFXStyleAttributePayload
): Promise<IWFXStyleAttribute[]> => {
  try {
    const response = await apiService.post<{
      data: {
        data: IWFXStyleAttribute[];
        pageIndex: number;
        pageSize: number;
        totalPage: number;
        totalRecords: number;
      } 
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_Get_WFX_StyleAttribute", payload);
    if (response.error) {
      throw new Error(response.error);
    }
    return response?.data?.data?.data || [];
  } catch (error) {
    console.error("Error getting WFX Catalog Group:", error);
    return [];
  }
};

const createStyleWFX = async (
  payload: IParamsCreateStyleWFX
): Promise<{
  data: IResponseCreateStyleWFXData & { message: string; status: string };
}> => {
  try {
    const response = await apiService.post<{
      data: IResponseCreateStyleWFXData;
      message: string;
      status: string;
    }>("/api/style-ic-bc/sp_Style/sp_WFXTechPack_ArticlePostJSONData", payload);
    if (response.error) {
      throw new Error(response.error);
    }
    const body = response?.data;
    const inner: Partial<IResponseCreateStyleWFXData> =
      body?.data && typeof body.data === "object" && !Array.isArray(body.data)
        ? (body.data as IResponseCreateStyleWFXData)
        : {};
    return {
      data: {
        ArticleCode: inner.ArticleCode ?? "",
        remote: inner.remote ?? {
          responseID: 0,
          responseData: [],
          errorMsg: "",
          status: "",
          statusCode: 0
        },
        payload: inner.payload ?? [],
        status: String(body?.status ?? ""),
        message: String(body?.message ?? "")
      }
    };
  } catch (error) {
    console.error("Error creating Style WFX:", error);
    throw new Error(error as string);
  }
};


export const styleApi = {
  getStyles,
  deleteStyles,
  addOrEditStyles,
  getWFXMaterialType,
  getWFXMaterialTypeByCategory,
  getWFXNewBuyer,
  getWFXCurrency,
  getWFXSubCategory,
  getWFXProductGroup,
  getWFXProductGroupByMaterial,
  getWFXBuyerDepartment,
  getWFXGender,
  getWFXTheme,
  getWFXThemeByProductGroupSubCategory,
  getWFXSeason,
  getStylesById,
  getDetailSimpleLibrary,
  getSupplierListByMemberCompanyCode,
  getCompanyCurrencyCode,
  getStyleForLink,
  getWFXColorByGroup,
  getWFXSizeGroupTitles,
  getWFXSizesBySizeGroupId,
  previewArticlePostPayload,
  createStyleWFX,
  getWFXStyleAttribute,
  getWFXSubCategoryByTheme,
  syncWFXUserGroupCatalog
};