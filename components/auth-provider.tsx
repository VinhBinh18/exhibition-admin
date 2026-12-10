'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface AuthUser {
  token: string;
  userID: number;
  userLogin: string;
  fullName: string;
  email: string;
  isAdmin: boolean;
  groupId: string;
  groupName: string | null;
  list_PagePermission: any[];
  [key: string]: any;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  logout: (reason?: 'no-permission') => Promise<void>;
  loadAuthFromStorage: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  // Load auth from localStorage (used both on mount and after login)
  const loadAuthFromStorage = () => {
    try {
      const formLoginToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const userDataStr = typeof window !== 'undefined' ? localStorage.getItem('auth_user_data') : null;
      
      if (formLoginToken && userDataStr) {
        // User logged in with form login
        const userData = JSON.parse(userDataStr) as AuthUser;
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Auth error:', error);
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        loadAuthFromStorage();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const logout = async (reason?: 'no-permission') => {
    setIsLoading(true);
    try {
      // Delete form login data
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_server');
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_user_data');
      
      // Clear all localStorage to remove any SSO or other data
      const keysToKeep = ['theme_preset', 'theme_chart_preset', 'theme_scale', 'theme_radius', 'theme_font', 'theme_content_layout'];
      const allKeys = Object.keys(localStorage);
      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
        }
      });
      
      // Delete cookie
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
      
      setIsAuthenticated(false);
      setUser(null);
      
      // Redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/dashboard/default';
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, logout, loadAuthFromStorage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 