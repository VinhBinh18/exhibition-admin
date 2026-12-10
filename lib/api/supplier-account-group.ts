import { gtasApiService } from '@/lib/api-service';

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

export interface SupplierAccountGroup {
  acCode: string;
  acName: string;
  supplierType: {
    code: string;
    name: string;
  } | null;
  categories: {
    code: string;
    name: string;
  }[];
  currencies: string[];
  isMapped: boolean;
  updateDate: string | null;
}

const getSupplierAccountGroups = async (params?: {
  keyword?: string;
}): Promise<ApiResponse<SupplierAccountGroup[]>> => {
  let url = `/import-tool/library/supplier-account-groups`;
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

  const response = await gtasApiService.get<ApiResponse<SupplierAccountGroup[]>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch supplier account groups');
  }

  return response.data;
};

const postSync = async (payload: any): Promise<ApiResponse<any>> => {
  const url = `/import-tool/library/wfx-library/sync`;
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to sync');
  }

  return response.data;
};

const saveSupplierAccountGroup = async (payload: any): Promise<ApiResponse<any>> => {
  const url = `/import-tool/library/supplier-account-groups/save`;
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to save supplier account group');
  }

  return response.data;
};

const getSupplierAccountGroupsOptions = async (params?: {
  supplierType: string;
  categoryCode: string;
  currencyCode?: string;
}): Promise<ApiResponse<SupplierAccountGroup[]>> => {
  const query = new URLSearchParams();

  if (params?.supplierType) {
    query.append("supplierType", String(params.supplierType));
  }

  if (params?.categoryCode) {
    query.append("categoryCode", params.categoryCode);
  }
  if (params?.currencyCode) {
    query.append("currencyCode", params.currencyCode);
  }

  const url = `/import-tool/library/supplier-account-groups/options?${query.toString()}`;
  const response = await gtasApiService.get<ApiResponse<SupplierAccountGroup[]>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to fetch supplier account groups options');
  }

  return response.data;
};

export const supplierAccountGroupsApi = {
  getSupplierAccountGroups,
  postSync,
  saveSupplierAccountGroup,
  getSupplierAccountGroupsOptions
};