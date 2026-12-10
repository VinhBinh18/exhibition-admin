import { authService } from '../api-service';
import { API_ENDPOINTS } from '../api-config';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  // ... other profile fields
}

export const authApi = {
  // Get user profile
  getProfile: () => {
    return authService.get<UserProfile>(API_ENDPOINTS.auth.profile);
  },

  // Example of other auth-related API calls
  updateProfile: (data: Partial<UserProfile>) => {
    return authService.put<UserProfile>(API_ENDPOINTS.auth.profile, data);
  },
}; 