export const API_BASE_URLS = {
  default: process.env.NEXT_PUBLIC_DEFAULT_API_URL || 'https://localhost:3000',
  authService: process.env.NEXT_PUBLIC_AUTH_API_URL || 'https://localhost:3001',
  userService: process.env.NEXT_PUBLIC_USER_API_URL || 'https://localhost:3002',
  gtasApi: process.env.NEXT_PUBLIC_GTAS_API_URL || 'https://gtas-api.ppj-international.com/api',
  // Add more backend services as needed
} as const;

export const API_ENDPOINTS = {
  auth: {
    profile: '/api/auth/profile', // This would be relative to the authService base URL
    // ... other auth endpoints
  },
  users: {
    list: '/users', // This might be relative to userService or default
    // ... other user endpoints
  }
  // ... other API groups
} as const; 