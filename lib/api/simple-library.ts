import { gtasApiService } from '@/lib/api-service';

export interface ItemQuerySimpleLibrary {
  parentId: any
  code: string
  name: string
  refCode?: string
  sortOrder: number
  isSystem: boolean
  isActive: boolean
  extraData: any
  parent: any
  children: any
  createUserName: any
  updateUserName: any
  id: string
  description?: string
  createUserId: number
  createDate: string
  updateUserId: number
  updateDate: string
  isDeleted: boolean
}

export interface QuerySimpleLibrary {
  pageIndex: number
  pageSize: number
  totalCount: number
  items: ItemQuerySimpleLibrary[]
}

export interface ApiResponse<T> {
  success: boolean | string
  status: number | string
  message: string
  data: T
}

const querySimpleLibrary = async (params?: {
  PageIndex: number;
  PageSize: number;
  RootOnly?: string;
  ParentId?: string;
  Name?: string;
  [key: string]: any;
}) => {
  // Build URL with query params
  const queryParams = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });
  }

  const url = `/import-tool/library/simple-libraries/query?${queryParams.toString()}`;
  const response = await gtasApiService.get<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to query simple library');
  }

  return response.data;
};

const deleteSimpleLibrary = async (id: string) => {
  const url = `/import-tool/library/simple-libraries/${id}`;
  const response = await gtasApiService.delete<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to delete simple library');
  }

  return response.data;
};

const addSimpleLibrary = async (payload: any) => {
  const url = '/import-tool/library/simple-libraries';
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to add simple library');
  }

  return response.data;
};

export const simpleLibraryApi = {
  querySimpleLibrary,
  deleteSimpleLibrary,
  addSimpleLibrary
}