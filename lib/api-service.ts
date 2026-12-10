import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_BASE_URLS } from './api-config';

interface ApiResponse<T> {
  data: T;
  error?: string;
}

export class ApiService {
  private api: AxiosInstance;

  constructor(baseURL: string) {
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor
    this.api.interceptors.request.use(
      (config) => {
        let token: string | null = null;
        
        if (typeof window !== 'undefined') {
          // Get form login token
          token = localStorage.getItem('auth_token');
        }
        
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
        }
        // Nếu data là FormData, xóa Content-Type để axios tự set
        if (config.data instanceof FormData) {
          if (config.headers && config.headers['Content-Type']) {
            delete config.headers['Content-Type'];
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => Promise.reject(error)
    );
  }

  // Generic GET request
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.api.get<T>(url, config);
      return { data: response.data };
    } catch (error) {
      console.error(`GET request failed: ${url}`, error);
      const axiosError = error as AxiosError<{ message?: string }>;
      return { 
        data: null as any, 
        error:
          axiosError.response?.data?.message ??
          (error instanceof Error ? error.message : 'An unknown error occurred')
      };
    }
  }

  // Generic POST request
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.api.post<T>(url, data, config);
      return { data: response.data };
    } catch (error) {
      console.error(`POST request failed: ${url}`, error);
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message ??
        (error instanceof Error ? error.message : "An unknown error occurred");
      return {
        data: null as any,
        error: message
      };
    }
  }

  // Generic PUT request
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.api.put<T>(url, data, config);
      return { data: response.data };
    } catch (error) {
      console.error(`PUT request failed: ${url}`, error);
      const axiosError = error as AxiosError<T>;
      return { 
        data: axiosError.response?.data ?? (null as any),
        error:
          (axiosError.response?.data as { message?: string } | undefined)?.message ??
          (error instanceof Error ? error.message : 'An unknown error occurred')
      };
    }
  }

  // Generic DELETE request
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.api.delete<T>(url, config);
      return { data: response.data };
    } catch (error) {
      console.error(`DELETE request failed: ${url}`, error);
      const axiosError = error as AxiosError<T>;
      return { 
        data: axiosError.response?.data ?? (null as any),
        error:
          (axiosError.response?.data as { message?: string } | undefined)?.message ??
          (error instanceof Error ? error.message : 'An unknown error occurred')
      };
    }
  }

  // Generic PATCH request
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.api.patch<T>(url, data, config);
      return { data: response.data };
    } catch (error) {
      console.error(`PATCH request failed: ${url}`, error);
      return { 
        data: null as any, 
        error: error instanceof Error ? error.message : 'An unknown error occurred' 
      };
    }
  }
}

export const apiService = new ApiService(API_BASE_URLS.default);
export const authService = new ApiService(API_BASE_URLS.authService);
export const userService = new ApiService(API_BASE_URLS.userService);
export const gtasApiService = new ApiService(API_BASE_URLS.gtasApi);
