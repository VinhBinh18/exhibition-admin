import axios from 'axios';

export interface LoginRequest {
  userLogin: string;
  password: string;
  server: 'test' | 'live';
}

export interface LoginResponseData {
  token: string;
  userID: number;
  userLogin: string;
  fullName: string;
  email: string;
  isAdmin: boolean;
  groupId: string;
  groupName: string | null;
  list_PagePermission: any[];
}

export interface LoginResponse {
  success: boolean;
  status: number;
  message: string;
  data: LoginResponseData;
}

const API_BASE = process.env.NEXT_PUBLIC_GTAS_API_URL;
const API_BASE_URL = `${API_BASE}/import-tool`;

class AuthLoginService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async login(credentials: LoginRequest): Promise<LoginResponseData> {
    try {
      const response = await this.api.post<LoginResponse>('/Auth/login', {
        userLogin: credentials.userLogin,
        password: credentials.password,
        server: credentials.server,
      });

      if (response.data && response.data.data && response.data.data.token) {
        const userData = response.data.data;
        
        // Lưu token vào localStorage
        localStorage.setItem('auth_token', userData.token);
        localStorage.setItem('auth_server', credentials.server);
        localStorage.setItem('auth_user', userData.userLogin);
        
        // Lưu user data vào localStorage
        localStorage.setItem('auth_user_data', JSON.stringify(userData));
        localStorage.setItem('auth_user_id', userData.userID.toString());
        localStorage.setItem('auth_full_name', userData.fullName);
        localStorage.setItem('auth_email', userData.email);
        localStorage.setItem('auth_is_admin', userData.isAdmin.toString());
        
        // Lưu vào cookie
        return userData;
      }

      throw new Error('Invalid response structure');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Login failed: ${message}`);
      }
      throw error;
    }
  }

  async logout(): Promise<void> {
    // Xóa token từ localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_server');
    localStorage.removeItem('auth_user');

    // Xóa cookie
    try {
      await fetch('/api/auth/delete-cookie', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Failed to delete cookie:', error);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  getUser(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_user');
    }
    return null;
  }

  getServer(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_server');
    }
    return null;
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }
}

export const authLoginService = new AuthLoginService();
