import { gtasApiService } from "../api-service";

export interface ApiResponse<T> {
    success: boolean | string
    status: number | string
    message: string
    data: T
}

const getRequestLog = async (params: {
    requestId: null | string;
}) => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, String(value));
            }
        });
    }

    const url = `/import-tool/request-logs/by-request/${params.requestId}`;
    const response = await gtasApiService.get<ApiResponse<any>>(url);

    if (response.error || !response.data?.success) {
        throw new Error(response.error || response.data?.message || 'Failed to get request log');
    }

    return response.data;
};


export const requestLogApi = {
    getRequestLog,
};