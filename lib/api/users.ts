import { post } from "../api-client";


const getAllUsers = async (params: any = {}): Promise<any> => {
    try {
        const response = await post<any>('/api/get-all-users/GetAllUser', params);
        if (response.error) {
            throw new Error(response.error);
        }
    return response.data.data.map((item: any) => ({
      Id: item.UserID,
      Name: item.UserLogin
    }));
    } catch (error) {
        console.error('Error fetching users:', error);
        throw new Error(error as string);
    }
}

export const usersApi = {
  getAllUsers,
}