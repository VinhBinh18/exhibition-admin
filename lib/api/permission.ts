import { apiService } from "../api-service";
interface PermissionRole {
  PermissionRoleID: string;
}
interface UserPermission {
  Id: string;
  UserID: number;
  ResponsibleCompany: string;
  ResponsibleGroup: {GroupID: string}[];
  PermissionRolesJSon: PermissionRole[];
  IsActive: number; // if this should be boolean, change to `boolean`
  UserGroupCodesJson?: []
}
export interface UserLogin {
  UserID: number;
  UserLogin: string;
}
export interface PermissionGroup {
  id: string;
  Name: string;
  Description: string;
  UpdateUserId: number;
  UpdateDate: string;
  PermissionRoleGroupJson: string | null;
  UserLoginNameArray: string | UserLogin[];
  UserLogin: string | null;
}

export interface PayloadAddRole {
  Id: string;
  Name: string;
  Description: string;
  UserJson: {
    UserId: number;
  }[];
}

const searchUserRoles = async (data: {
    PageNumber: number;
    UserName: string;
    PageSize: number;
}): Promise<{data: any[], total: number}> => {
try {
  const response = await apiService.post<any>('/api/permission/SearchUserRoles',data);
  if (response.error) {
    throw new Error(response.error);
  }
  return {data: response?.data?.data?.data || [], total: response?.data?.data?.maxPage || 0};;
    } catch (error) {
        console.error('Error fetching customers:', error);
        throw new Error(error as string);
    }
}

const addnewOrUpdateP01_UserRoles = async (data: UserPermission): Promise<any> => {
  try {
    const response = await apiService.post<any>('/api/permission/AddnewOrUpdateP01_UserRoles', data);
    if (response.error) {
      throw new Error(response.error);
    }
    return {data: response?.data?.data?.data || [], total: response?.data?.data?.maxPage || 0};
  } catch (error) {
    console.error('Error adding or updating user roles:', error);
    throw new Error(error as string);
  }
}

const addnewOrUpdateP03_Group = async (data: PayloadAddRole): Promise<any> => {
  try {
    const response = await apiService.post<any>('/api/permission/AddnewOrUpdateP03_Group', data);
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data.data;
  } catch (error) {
    console.error('Error adding or updating group:', error);
    throw new Error(error as string);
  }
}

const deleteP03_Group = async (data: {Id: string}): Promise<any> => {
  try {
    const response = await apiService.post<any>('/api/permission/DeleteP03_Group', data);
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data.data;
  }
  catch (error) {
    console.error('Error deleting group:', error);
    throw new Error(error as string);
  }
}

const updatePermissionRoleGroupJson = async (data: {
  Id: string;
  PermissionRoleGroupJson: string;
}): Promise<any> => {
  try {
    const response = await apiService.post<any>('/api/permission/UpdatePermissionRoleGroupJson', data);
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data.data;
  }
  catch (error) {
    console.error('Error updating permission role group json:', error);
    throw new Error(error as string);
  }
}

const getUserRolesByUser = async (): Promise<{
  userid: number;
  PermissionRoleID: string;
  PermissionRoleGroupJson: string | null;
  FullName: string;
  UserLogin: string;
  ResponsibleGroup: string;
  ResponsibleGroupName: string;
}> => {
  try {
    const response = await apiService.post<any>('/api/permission/getUserRolesByUser', {});
    if (response.error) {
      throw new Error(response.error);
    }
    return response.data.data;
  }
  catch (error) {
    console.error('Error getting user roles by user:', error);
    throw new Error(error as string);
  }
}

export const permissionApi = {
  searchUserRoles,
  addnewOrUpdateP01_UserRoles,
  addnewOrUpdateP03_Group,
  deleteP03_Group,
  updatePermissionRoleGroupJson,
  getUserRolesByUser,
}