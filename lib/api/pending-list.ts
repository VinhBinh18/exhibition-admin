import { gtasApiService } from "../api-service";

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

export interface PendingListResponse {
  data: any;
  total: number;
  pageNumber?: number;
  pageSize?: number;
}

export interface PendingListItem {
  companyName: string
  companyShortName: string
  divisionName: string | null
  id: string
  statusCode: string
  statusName: string
  requestNo: string
  requestTypeCode: string
  requestTypeName: string
  categoryCode: string
  categoryName: string
  productGroupId: string | null
  productGroupCode: string | null
  articleName: string
  supplierName: string
  buyer: string | null
  createUserId: number
  createUserName: string | null
  createDate: string
}

export interface PendingRequestQueryData {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  items: PendingListItem[];
}



const queryPendingList = async (params?: {
  FromDate: string;
  ToDate: string;
  RequestType: string;
  CategoryCode: string;
  PageIndex: number;
  PageSize: number;
}) => {
  const query = new URLSearchParams();

  query.append("FromDate", String(params?.FromDate));
  query.append("ToDate", String(params?.ToDate));
  query.append("RequestType", String(params?.RequestType));
  query.append("PageIndex", String(params?.PageIndex));
  query.append("PageSize", String(params?.PageSize));
  query.append("CategoryCode", String(params?.CategoryCode));

  const url = `/import-tool/library/pending-requests/query?${query.toString()}`;
  const response = await gtasApiService.get<PendingListResponse>(url);

  if (response.error) {
    throw new Error(response.error);
  }

  return response.data;
};

const getPendingLists = async (params?: {
  FromDate?: string;
  ToDate?: string;
  RequestType?: string;
  CategoryCode?: string;
  PageIndex: number;
  PageSize: number;
}): Promise<ApiResponse<PendingRequestQueryData>> => {
  const query = new URLSearchParams();

  if (params?.FromDate) {
    query.append("FromDate", params.FromDate);
  }

  if (params?.ToDate) {
    query.append("ToDate", params.ToDate);
  }

  if (params?.RequestType) {
    query.append("RequestType", params.RequestType);
  }

  if (params?.CategoryCode) {
    query.append("CategoryCode", params.CategoryCode);
  }

  query.append("PageIndex", String(params?.PageIndex));
  query.append("PageSize", String(params?.PageSize));

  const url = `/import-tool/pending-requests/query?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<PendingRequestQueryData>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch pending requests');
  }

  return response.data;
};

export const pendingListApi = {
  queryPendingList,
  getPendingLists
}