// apiClient.ts
interface ApiResponse<T> {
  data: T;
  error?: string;
}

export const UPLOAD_IMAGE_URL = process.env.NEXT_PUBLIC_UPLOAD_FILE;

async function apiClient<T>(
  endpoint: string,
  method: string = 'GET',
  body?: any,
  headers: HeadersInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    return { data: null as any, error: error instanceof Error ? error.message : 'An unknown error occurred' };
  }
}

export const get = <T>(endpoint: string, headers?: HeadersInit) =>
  apiClient<T>(endpoint, 'GET', undefined, headers);

export const post = <T>(endpoint: string, body: any, headers?: HeadersInit) =>
  apiClient<T>(endpoint, 'POST', body, headers);

export const put = <T>(endpoint: string, body: any, headers?: HeadersInit) =>
  apiClient<T>(endpoint, 'PUT', body, headers);

export const del = <T>(endpoint: string, headers?: HeadersInit) =>
  apiClient<T>(endpoint, 'DELETE', undefined, headers);

export const uploadFile = async (file: File): Promise<ApiResponse<any>> => {
  try {
    const formData = new FormData();
    formData.append('File', file);

    const response = await fetch(UPLOAD_IMAGE_URL!, {
      method: 'POST',
      headers: {
        // Don't set Content-Type here, let the browser set it with boundary for multipart/form-data
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    console.error('File upload failed:', error);
    return { 
      data: null as any, 
      error: error instanceof Error ? error.message : 'An unknown error occurred' 
    };
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (files: File[]): Promise<ApiResponse<any>> => {
  try {
    const formData = new FormData();

    // Append all files
    files.forEach((file) => {
      formData.append('File', file);
    });

    const response = await fetch(UPLOAD_IMAGE_URL!, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    console.error('Multiple files upload failed:', error);
    return {
      data: null as any,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
};
