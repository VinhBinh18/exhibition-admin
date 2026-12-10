import { gtasApiService } from '@/lib/api-service';

export interface ArticleRequest {
  id: string;
  articleCode: string;
  requestDate: string;
  status: string;
  [key: string]: any;
}

export interface ArticleRequestResponse {
  data: ArticleRequest[];
  total: number;
  pageNumber?: number;
  pageSize?: number;
}

export interface ArticleRequestDetail extends ArticleRequest {
  id: string;
  statusId: string | null;
  copiedFromRequestId?: string | null;
  trimsTypeId: string | null;
  articleName: string;
  description: string;
  memberCompanyCode: string;
  companyDivisionCode: string;
  categoryCode: string;
  productGroupId?: string | null;
  productGroup: string | null;
  wfxArticleCode?: string | null;
  supplierCode: string;
  supplierName: string;
  version?: string | number | null;
  supplierWisePurchaseOption: {
    purchaseValue: number;
    purchaseOption: string;
  };
  colors: {
    colorGroupId: string | null;
    colorGroupName: string;
    colorCardId: string | null;
    colorCardName: string;
    colorDetail: {
      id: string | null;
      wfxColorId: string | null;
      colorCode: string;
      colorName: string;
      expectedQty: number;
      sortOrder: number;
      isExisting?: boolean;
    }[];
  };
  sizes: {
    sizeGroupId: string | null;
    sizeGroupName: string;
    sizeCardId: string | null;
    sizeCardName: string;
    sizesDetail: {
      id: string | null;
      wfxSizeId: string | null;
      sizeCode: string;
      sizeName: string;
      inseam: string | null;
      expectedQty: number;
      sortOrder: number;
      isExisting?: boolean;
    }[];
  };
  techpackInfo: {
    id: string | null;
    propertyId: string;
    value: string | null;
    valueText: string | null;
    sortOrder: number;
    code: string;
    wfxFieldName: string;
    wfxTargetId: string;
    name?: string | null;
    valueTypeId?: string | null;
    valueTypeName?: string | null;
    isRequired?: boolean;
    isDisable?: boolean;
    defaultValue?: string | null;
    maxLength?: number | null;
    decimalPlaces?: number | null;
  }[];
  pricesList: {
    pricePerId: string | null;
    prices: {
      validFrom: string;
      validTo: string;
      id: string | null;
      colorId: string | null;
      sizeId: string | null;
      wfxColorId: string | null;
      wfxSizeId: string | null;
      deliveryTermCode: string;
      deliveryTermName: string;
      currencies: Record<string, number>;
      colorCode: string;
      sizeCode: string;
    }[];
  };
}

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

export interface ArticleRequestListItem {
  id: string;
  requestNo: string;
  statusId: string;
  statusName: string;
  source: number;
  memberCompanyCode: string;
  companyDivisionCode: string;
  categoryCode: string;
  categoryName: string;
  trimsTypeId: string | null;
  creationMode: number;
  copiedFromWfxArticleId: string | null;
  articleName: string;
  productGroupId: string | null;
  productGroupCode: string | null;
  supplierCode: string | null;
  supplierName: string | null;
  purchaseOption: string;
  description: string;
  createUserId: number;
  createUserName: string;
  createDate: string;
  updateUserId: number;
  updateUserName: string;
  updateDate: string;
  isDeleted: boolean;
  divisionName: string;
  companyShortName: string;
  wfxArticleId: string | null;
}

export interface ArticleRequestQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: ArticleRequestListItem[];
}

export interface CopyArticleSource {
  source: "GTAS" | "WFX";
  sourceId: string;
  requestNo: string | null;
  statusName: string | null;
  creationMode: number | null;
  articleCode: string;
  articleName: string;
  productGroupName: string;
  subCategoryName: string;
  memberCompanyCode: string;
  companyShortName: string;
  companyDivisionCode: string;
  divisionName: string;
  formNodeId: string | null;
  typeName: string | null;
  supplierCode: string | null;
  supplierName: string | null;
  date: string;
}

export interface CopyArticleSourceQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: CopyArticleSource[];
}

export interface ReviseArticleDraft extends ArticleRequestDetail {
  insertFromCopy: {
    existingColors: {
      colorID: string;
      colorCode: string;
      colorName: string;
    }[];
    existingSizes: {
      sizeID: string;
      sizeCode: string;
      sizeName: string;
      sortCode: string;
    }[];
  };
}

export interface ReviseArticlePreviewData {
  draft: ReviseArticleDraft;
  catalogGroupIds: string[];
  missing: string[];
  unmapped: unknown[];
  warnings: string[];
}

export interface CopyArticlePreviewData {
  draft: Omit<ReviseArticleDraft, "insertFromCopy"> & {
    creationMode: number;
    copiedFromRequestId: string | null;
    copiedFromRequestNo: string | null;
    companyName: string | null;
    formNodeId: string | null;
    formNodeName: string | null;
    attachments: unknown[];
    insertFromCopy: ReviseArticleDraft["insertFromCopy"] | null;
    transferWarnings: unknown[] | null;
  };
  catalogGroupIds: string[];
  missing: string[];
  unmapped: unknown[];
  warnings: string[];
}

export interface ReviseArticleListItem {
  articleID: number;
  articleCode: string;
  articleName: string;
  uom: string;
  productGroup: string;
  productSubCatCode: string;
  supplierCode: string;
  supplierName: string | null;
  hasPicture: boolean;
  lastChanged: string;
  formNodeId: string | null;
  formNodeName: string | null;
  transferredByRequestNo: string | null;
  editingRequestNo: string | null;
  canEdit: boolean;
  blockReason: string | null;
}

export interface ReviseArticleQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: ReviseArticleListItem[];
}

export interface TransferField {
  propertyId: string
  fieldCode: string
  name: string
  isRequired: boolean
  isDisable: boolean
  sortOrder: number
  value: string | null
  valueText: string | null
  isSaved: boolean
}

export interface TransferFieldValue {
  propertyId: string
  value: string
  valueText: string
}

export interface TransferInformation {
  fields: TransferFieldValue[]
}

export interface TransferColor {
  id: string | null
  wfxColorId: string
  colorCode: string
  colorName: string
}

export interface TransferSize {
  id: string | null
  wfxSizeId: string
  sizeCode: string
  sizeName: string
}


/**
 * Fetch article requests from GTAS API
 * Token is automatically added via axios interceptor
 */
const getArticleRequest = async (params?: {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
  [key: string]: any;
}): Promise<ArticleRequestResponse> => {
  let url = `/import-tool/article-requests`;
  if (params) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
    if (queryParams.toString()) {
      url += `?${queryParams.toString()}`;
    }
  }

  const response = await gtasApiService.get<ArticleRequestResponse>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  return response.data;
};

const queryArticleRequests = async (params?: {
  FromDate?: string;
  ToDate?: string;
  CategoryCode?: string;
  PageIndex: number;
  PageSize: number;
  Keyword?: string;
}): Promise<ApiResponse<ArticleRequestQueryData>> => {
  const query = new URLSearchParams();

  if (params?.FromDate) {
    query.append("FromDate", params.FromDate);
  }

  if (params?.ToDate) {
    query.append("ToDate", params.ToDate);
  }

  if (params?.CategoryCode) {
    query.append("CategoryCode", params.CategoryCode);
  }

  if (params?.Keyword) {
    query.append("Keyword", params.Keyword);
  }

  query.append("PageIndex", String(params?.PageIndex));
  query.append("PageSize", String(params?.PageSize));

  const url = `/import-tool/article-requests/query?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<ArticleRequestQueryData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch article requests');
  }

  return response.data;
};

const getCopyArticleSources = async (params: {
  CategoryCode: string;
  MemberCompanyCode: string;
  Keyword?: string;
  PageIndex: number;
  PageSize: number;
}): Promise<ApiResponse<CopyArticleSourceQueryData>> => {
  const query = new URLSearchParams({
    CategoryCode: params.CategoryCode,
    MemberCompanyCode: params.MemberCompanyCode,
    PageIndex: String(params.PageIndex),
    PageSize: String(params.PageSize),
  });
  if (params.Keyword) {
    query.append("Keyword", params.Keyword);
  }

  const response = await gtasApiService.get<ApiResponse<CopyArticleSourceQueryData>>(
    `/import-tool/article-requests/copy/sources?${query.toString()}`
  );
  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch copy article sources');
  }
  return response.data;
};

const addAndUpdateArticleRequest = async (payload: any) => {
  const url = `/import-tool/article-requests/add-new-or-update`;
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to add article request');
  }

  return response.data;
};

const getArticleRequestById = async (id: string): Promise<ApiResponse<ArticleRequestDetail>> => {
  const url = `/import-tool/article-requests/${id}`;
  const response = await gtasApiService.get<ApiResponse<ArticleRequestDetail>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Article request not found');
  }

  return response.data;
};

const deleteArticleRequest = async (id: string): Promise<ApiResponse<any>> => {
  const url = `/import-tool/article-requests/${id}`;
  const response = await gtasApiService.delete<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to delete article request');
  }

  return response.data;
};

const submitArticleRequest = async (payload: any): Promise<ApiResponse<any>> => {
  const url = `/import-tool/article-requests/submit`;
  const response = await gtasApiService.put<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to submit article request');
  }

  return response.data;
};

const denyArticleRequestById = async (id: string, reason: string): Promise<ApiResponse<ArticleRequestDetail>> => {
  const url = `/import-tool/article-requests/${id}/deny`;
  const response = await gtasApiService.put<ApiResponse<ArticleRequestDetail>>(url, { reason });

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Article request denial not failed');
  }

  return response.data;
};

const approveArticleRequestById = async (id: string): Promise<ApiResponse<ArticleRequestDetail>> => {
  const url = `/import-tool/article-requests/${id}/approve`;
  const response = await gtasApiService.put<ApiResponse<ArticleRequestDetail>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to approve article request');
  }

  return response.data;
};

const getTransferInformationById = async (id: string): Promise<ApiResponse<TransferField[]>> => {
  const url = `/import-tool/article-requests/${id}/transfer-info`;
  const response = await gtasApiService.get<ApiResponse<TransferField[]>>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  if (!response.data?.data) {
    throw new Error('Transfer information not found');
  }

  return response.data;
};

const putTransferInformation = async (id: string, payload: TransferInformation): Promise<ApiResponse<any>> => {
  const url = `/import-tool/article-requests/${id}/transfer-info`;
  const response = await gtasApiService.put<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to update transfer information');
  }

  return response.data;
};

const transferArticleRequestById = async (id: string, payload: null): Promise<ApiResponse<unknown>> => {
  const url = `/import-tool/article-requests/${id}/transfer`;
  const response = await gtasApiService.put<ApiResponse<unknown>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to transfer article request');
  }

  return response.data;
};

const jsonArticleRequest = async (id: string): Promise<ApiResponse<unknown>> => {
  const url = `/import-tool/article-requests/${id}/transfer/json`;
  const response = await gtasApiService.get<ApiResponse<unknown>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to get JSON for article request');
  }

  return response.data;
};

const previewArticleRequest = async (id: string): Promise<ApiResponse<unknown>> => {
  const url = `/import-tool/article-requests/${id}/transfer/preview`;
  const response = await gtasApiService.get<ApiResponse<unknown>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to preview article request');
  }

  return response.data;
};

const putCancel = async (id: string, payload: { reason: string }): Promise<ApiResponse<any>> => {
  const url = `/import-tool/article-requests/${id}/cancel`;
  const response = await gtasApiService.put<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to cancel article request');
  }

  return response.data;
};

const getListReviseArticleRequests = async (params?: {
  MemberCompanyCode: string;
  CompanyDivisionCode: string;
  CategoryCode: string;
  FormNodeId?: string;
  Keyword?: string;
  PageIndex: number;
  PageSize: number;
}): Promise<ApiResponse<ReviseArticleQueryData>> => {
  const query = new URLSearchParams();

  if (params?.CategoryCode) {
    query.append("CategoryCode", params.CategoryCode);
  }

  if (params?.MemberCompanyCode) {
    query.append("MemberCompanyCode", params.MemberCompanyCode);
  }

  if (params?.CompanyDivisionCode) {
    query.append("CompanyDivisionCode", params.CompanyDivisionCode);
  }

  if (params?.FormNodeId) {
    query.append("FormNodeId", params.FormNodeId);
  }

  if (params?.Keyword) {
    query.append("Keyword", params.Keyword);
  }

  query.append("PageIndex", String(params?.PageIndex));
  query.append("PageSize", String(params?.PageSize));

  const url = `/import-tool/article-requests/insert-from-copy-article/articles?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<ReviseArticleQueryData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch list revise article requests');
  }

  return response.data;
};

const previewReviseArticleRequest = async (params?: {
  wfxArticleId: string | number;
  formNodeId: string;
}): Promise<ApiResponse<ReviseArticlePreviewData>> => {
  const query = new URLSearchParams();

  if (params?.wfxArticleId) {
    query.append("wfxArticleId", String(params.wfxArticleId));
  }

  if (params?.formNodeId) {
    query.append("formNodeId", params.formNodeId);
  }

  const url = `/import-tool/article-requests/insert-from-copy-article/preview?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<ReviseArticlePreviewData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch article requests');
  }

  return response.data;
};

const getListCopyPreviewArticleRequests = async (params?: {
  NewArticleName: string;
  MemberCompanyCode: string;
  CompanyDivisionCode: string;
  CategoryCode: string;
  Source: string;
  SourceId?: string;
  FormNodeId?: string;
}): Promise<ApiResponse<CopyArticlePreviewData>> => {
  const query = new URLSearchParams();

  if (params?.NewArticleName) {
    query.append("NewArticleName", params.NewArticleName);
  }

  if (params?.Source) {
    query.append("Source", params.Source);
  }

  if (params?.SourceId) {
    query.append("SourceId", params.SourceId);
  }

  if (params?.CategoryCode) {
    query.append("CategoryCode", params.CategoryCode);
  }

  if (params?.MemberCompanyCode) {
    query.append("MemberCompanyCode", params.MemberCompanyCode);
  }

  if (params?.CompanyDivisionCode) {
    query.append("CompanyDivisionCode", params.CompanyDivisionCode);
  }

  if (params?.FormNodeId) {
    query.append("FormNodeId", params.FormNodeId);
  }

  const url = `/import-tool/article-requests/copy/preview?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<CopyArticlePreviewData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch list copy preview article requests');
  }

  return response.data;
};

export const articleRequestApi = {
  getArticleRequest,
  addAndUpdateArticleRequest,
  getArticleRequestById,
  deleteArticleRequest,
  queryArticleRequests,
  getCopyArticleSources,
  submitArticleRequest,
  denyArticleRequestById,
  approveArticleRequestById,
  getTransferInformationById,
  putTransferInformation,
  transferArticleRequestById,
  jsonArticleRequest,
  previewArticleRequest,
  putCancel,
  getListReviseArticleRequests,
  previewReviseArticleRequest,
  getListCopyPreviewArticleRequests
}
