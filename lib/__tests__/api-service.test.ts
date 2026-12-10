import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { ApiService } from '../api-service';
import { authService as oidcAuthService } from '@/lib/auth';

// Create mock interceptors
const mockInterceptors = vi.hoisted(() => ({
  request: {
    use: vi.fn(),
    eject: vi.fn(),
    clear: vi.fn(),
  },
  response: {
    use: vi.fn(),
    eject: vi.fn(),
    clear: vi.fn(),
  },
}));

// Create mock axios instance
const mockAxiosInstance = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  interceptors: mockInterceptors,
  // Add request method to handle retries
  request: vi.fn().mockImplementation((config: { method?: string; url: string; data?: any }) => {
    const method = (config.method?.toLowerCase() || 'get') as 'get' | 'post' | 'put' | 'delete';
    return mockAxiosInstance[method](config.url, config.data, config);
  }),
}));

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn().mockReturnValue(mockAxiosInstance),
  },
}));

// Mock localStorage
const localStorageMock = (() => {
  let store: { [key: string]: string } = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock oidcAuthService
vi.mock('@/lib/auth', () => ({
  authService: {
    renewToken: vi.fn(),
  },
}));

describe('ApiService', () => {
  let apiServiceInstance: ApiService;
  const baseURL = 'http://test-api.com';

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
    
    // Create new instance for each test
    apiServiceInstance = new ApiService(baseURL);
  });

  describe('constructor', () => {
    it('should create axios instance with correct baseURL', () => {
      expect(axios.create).toHaveBeenCalledWith({
        baseURL,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });
  });

  describe('request interceptor', () => {
    it('should add authorization header when token exists', async () => {
      const token = 'test-token';
      localStorage.setItem('access_token', token);

      const config = {
        headers: {},
      };

      const interceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
      const result = await interceptor(config);

      expect(result.headers.Authorization).toBe(`Bearer ${token}`);
    });

    it('should remove Content-Type header for FormData', async () => {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
        data: new FormData(),
      };

      const interceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
      const result = await interceptor(config);

      expect(result.headers['Content-Type']).toBeUndefined();
    });
  });

  describe('response interceptor', () => {
    it('should handle 401 error and refresh token', async () => {
      const token = 'new-token';
      const mockUser = { access_token: token };
      
      // Mock oidcAuthService.renewToken
      (oidcAuthService.renewToken as ReturnType<typeof vi.fn>).mockResolvedValue(mockUser);

      const error = {
        response: { status: 401 },
        config: { 
          _retry: false,
          headers: {},
          method: 'get',
          url: '/test',
        },
      };

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      await interceptor(error);

      expect(oidcAuthService.renewToken).toHaveBeenCalled();
      expect(localStorage.setItem).toHaveBeenCalledWith('access_token', token);
      expect(localStorage.setItem).toHaveBeenCalledWith('oidc.user', JSON.stringify(mockUser));
    });

    it('should redirect to home page when token refresh fails', async () => {
      // Mock oidcAuthService.renewToken to reject
      const refreshError = new Error('Refresh failed');
      (oidcAuthService.renewToken as ReturnType<typeof vi.fn>).mockRejectedValue(refreshError);

      const error = {
        response: { status: 401 },
        config: { 
          _retry: false,
          headers: {},
          method: 'get',
          url: '/test',
        },
      };

      const interceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
      
      // Expect the interceptor to reject with the refresh error
      await expect(interceptor(error)).rejects.toThrow('Refresh failed');

      expect(localStorage.removeItem).toHaveBeenCalledWith('access_token');
      expect(localStorage.removeItem).toHaveBeenCalledWith('oidc.user');
    });
  });

  describe('HTTP methods', () => {
    const mockResponse = { data: { message: 'success' } };
    const url = '/test';
    const data = { test: 'data' };

    it('should make GET request', async () => {
      mockAxiosInstance.get.mockResolvedValue(mockResponse);
      const result = await apiServiceInstance.get(url);
      expect(result).toEqual(mockResponse.data);
    });

    it('should make POST request', async () => {
      mockAxiosInstance.post.mockResolvedValue(mockResponse);
      const result = await apiServiceInstance.post(url, data);
      expect(result).toEqual(mockResponse.data);
    });

    it('should make PUT request', async () => {
      mockAxiosInstance.put.mockResolvedValue(mockResponse);
      const result = await apiServiceInstance.put(url, data);
      expect(result).toEqual(mockResponse.data);
    });

    it('should make DELETE request', async () => {
      mockAxiosInstance.delete.mockResolvedValue(mockResponse);
      const result = await apiServiceInstance.delete(url);
      expect(result).toEqual(mockResponse.data);
    });
  });
}); 