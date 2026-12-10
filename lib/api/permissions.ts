import { gtasApiService } from "../api-service";

export interface ApiResponse<T> {
    success: boolean | string
    status: number | string
    message: string
    data: T
}

export interface ApiResponseQueryUser<T> {
    success: boolean
    status: number
    message: string
    data: T
}

export interface PermissionResourceAction {
    id: string
    name: string
    description?: string
    isChecked: boolean
}

export interface PermissionResourceCategory {
    code: string
    name: string
    custom: boolean
    actions: PermissionResourceAction[]
    productGroups: PermissionResourceCategory[] | null
}

export interface PermissionResourceItem {
    id: string
    name: string
    actions: PermissionResourceAction[]
    categories?: PermissionResourceCategory[] | null
}

export interface QueryUserItem {
    Id: number | null
    UserID: number
    UserLogin: string
    FullName: string
    PermissionRolesJSon: string | null
    PermissionRolesJSonName: string | null
    UserGroupCodesJson: string | null
    CompanyJson: string | null
    DivisionJson: string | null
    IsActive: boolean
    UpdatedDate: string | null
    UpdatedUserId: number | null
    UpdatedUserName: string | null
}

export interface QueryUserResult {
    data: QueryUserItem[]
    maxPage: number
    maxRecord: number
}

export interface Daum {
  id: string
  Name: string
  Description: string
  UpdateUserId: number
  UpdateDate: string
  PermissionRoleGroupJson: string
  UserLoginNameArray: string
  UserLogin: string
}

export interface PermissionRoleItem {
  id: string
  Name: string
  Description: string
  UpdateUserId: number
  UpdateDate: string
  PermissionRoleGroupJson: string
  UserLoginNameArray: string
  UserLogin: string
}

export interface QueryPermissionRoleResult {
  data: PermissionRoleItem[]
  maxPage: number
  maxRecord: number
}

const getUserRolesByUser = async () => {
    const url = `/import-tool/permission/getUserRolesByUser`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to get user roles by user');
    }

    return response.data;
};

const queryUser = async (params?: {
    PageNumber: number;
    PageSize: number;
    UserName?: string;
}) => {
    const query = new URLSearchParams();

    if (params?.UserName) {
        query.append("UserName", params.UserName);
    }

    query.append("PageIndex", String(params?.PageNumber));
    query.append("PageSize", String(params?.PageSize));

    const url = `/import-tool/permission/SearchUserRoles?${query.toString()}`;
    const response = await gtasApiService.get<ApiResponseQueryUser<QueryUserResult>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch properties');
    }

    return response.data;
};

const getAllUsers = async () => {
    const url = `/import-tool/permission/GetAllUser`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to get all users');
    }

    return response.data;
};

const searchUserForPermissionRoles = async (params?: {
    RolesName?: string;
    PageNumber?: number;
    PageSize?: number;
}) => {
    const query = new URLSearchParams();

    if (params?.RolesName) {
        query.append("RolesName", params.RolesName);
    }

    if (params?.PageNumber != null) {
        query.append("PageIndex", String(params.PageNumber));
    }
    if (params?.PageSize != null) {
        query.append("PageSize", String(params.PageSize));
    }

    const queryString = query.toString();
    const url = `/import-tool/permission/SearchUserForPermissionRoles${queryString ? `?${queryString}` : ""}`;
    const response = await gtasApiService.get<ApiResponseQueryUser<QueryUserResult>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch users for permission roles');
    }

    return response.data;
};

const addAndUpdatePermissionRole = async (payload: any) => {
  const url = `/import-tool/permission/AddNewOrUpdateGroup`;
  const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to add or update permission role');
  }

  return response.data;
};

const deletePermissionRole = async (id: string): Promise<ApiResponse<any>> => {
  const url = `/import-tool/permission/DeleteGroup/${id}`;
  const response = await gtasApiService.delete<ApiResponse<any>>(url);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to delete permission role');
  }

  return response.data;
};

const getUserGroup = async () => {
    const url = `/import-tool/library/wfx-library/user-groups`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to get user groups');
    }

    return response.data;
};

const putUserRoles = async (id: string, payload: any): Promise<ApiResponse<any>> => {
  const url = `/import-tool/permission/UpdateUserRoles/${id}`;
  const response = await gtasApiService.put<ApiResponse<any>>(url, payload);

  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || 'Failed to update user roles');
  }

  return response.data;
};

const getPermissionResources = async () => {
    const url = `/import-tool/permission/GetPermissionResources`;
    const response = await gtasApiService.get<ApiResponse<PermissionResourceItem[]>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to get permission resources');
    }

    return response.data;
};

const updatePermissionRoleGroupJSON = async (
    id: string,
    payload: { PermissionRoleGroupJson: { resourceId: string; actionId: string; categoryCode?: string; productGroupId?: string }[] },
): Promise<ApiResponse<any>> => {
    const url = `/import-tool/permission/UpdatePermissionRoleGroupJson/${id}`;
    const response = await gtasApiService.put<ApiResponse<any>>(url, payload);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to update permission role group');
    }

    return response.data;
};


export const permissionsApi = {
    getUserRolesByUser,
    queryUser,
    searchUserForPermissionRoles,
    addAndUpdatePermissionRole,
    deletePermissionRole,
    getAllUsers,
    getUserGroup,
    putUserRoles,
    getPermissionResources,
    updatePermissionRoleGroupJSON
}