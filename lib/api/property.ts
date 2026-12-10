import { gtasApiService } from "../api-service";

export interface ApiResponse<T> {
    success: boolean | string
    status: number | string
    message: string
    data: T
}

const queryProperty = async (params?: {
    PageIndex: number;
    PageSize: number;
    Name?: string;
}) => {
    const query = new URLSearchParams();

    if (params?.Name) {
        query.append("Name", params.Name);
    }

    query.append("PageIndex", String(params?.PageIndex));
    query.append("PageSize", String(params?.PageSize));

    const url = `/import-tool/library/properties/query?${query.toString()}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch properties');
    }

    return response.data;
};

const deleteProperty = async (id: string) => {
    const url = `/import-tool/library/properties/${id}`;
    const response = await gtasApiService.delete<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to delete property');
    }

    return response.data;
};

const addProperty = async (payload: any) => {
    const url = `/import-tool/library/properties`;
    const response = await gtasApiService.post<ApiResponse<any>>(url, payload);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to add property');
    }

    return response.data;
};

const getPropertyRecursive = async (params?: {
    simpleLibraryId : string;
}) => {
    const query = new URLSearchParams();
    query.append("simpleLibraryId", String(params?.simpleLibraryId));

    const url = `/import-tool/library/properties/by-node/${params?.simpleLibraryId}/recursive`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to fetch properties');
    }

    return response.data;
};

export const propertyApi = {
    queryProperty,
    deleteProperty,
    addProperty,
    getPropertyRecursive
}