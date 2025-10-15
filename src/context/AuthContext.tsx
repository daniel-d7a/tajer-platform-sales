'use client';

import { createContext, useContext, useEffect, useState, useRef } from 'react';

interface User {
  id: string;
  phone: string;
  name: string;
  email: string;
  role: "ADMIN" | "MERCHANT" | "SALES_REP";
  commercialName?: string;
  city?: string;
  area?: string;
  businessType?: string;
  isActive?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userData: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasCheckedAuth = useRef(false);

  const validateToken = async (token: string): Promise<{ isValid: boolean; userData?: User }> => {
    try {
      
      const response = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (response.ok) {
        const userData = await response.json();
        console.log(' Token is valid, user data:', userData);
        return { isValid: true, userData };
      } else {
        console.log(' Token validation failed, status:', response.status);
        return { isValid: false };
      }
    } catch (error) {
      console.error(' Token validation error:', error);
      return { isValid: false };
    }
  };

  // دالة للتخزين المحلي
  const storage = {
    setToken: (token: string) => {
      localStorage.setItem("authToken", token);
    },
    getToken: (): string | null => {
      return localStorage.getItem("authToken");
    },
    setUser: (userData: User) => {
      localStorage.setItem("user", JSON.stringify(userData));
    },
    getUser: (): User | null => {
      try {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    },
    clearAuth: () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  };

  useEffect(() => {
    if (hasCheckedAuth.current) return;
    hasCheckedAuth.current = true;

    const checkAuthStatus = async () => {
      try {
        
        const token = storage.getToken();
        const storedUser = storage.getUser();



        if (token && storedUser) {
          console.log(' Validating existing token...');
          const { isValid, userData } = await validateToken(token);
          
          if (isValid && userData) {
            console.log('User authenticated:', userData.name);
            setUser(userData);
            storage.setUser(userData);
            
            if (userData.role === "MERCHANT") {
              console.log(' Redirecting merchant to homepage...');
              window.location.href = "https://tajer-jo.com/";
              return; 
            }
          } else {
            console.log(' Token invalid, clearing auth...');
            storage.clearAuth();
            setUser(null);
          }
        } else {
          console.log(' No valid auth data found');
          storage.clearAuth();
          setUser(null);
        }
      } catch (error) {
        console.error(' Error checking auth status:', error);
        storage.clearAuth();
        setUser(null);
      } finally {
        setIsLoading(false);
        console.log('🏁 Auth check completed');
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (userData: User, token: string) => {
    try {
      
      const { isValid } = await validateToken(token);
      if (!isValid) {
        throw new Error('Invalid token');
      }

      setUser(userData);
      storage.setUser(userData);
      storage.setToken(token);
      
      console.log(' Login successful');

      if (userData.role === "MERCHANT") {
        console.log(' Redirecting merchant after login...');
        setTimeout(() => {
          window.location.href = "https://tajer-jo.com/";
        }, 100);
      }
    } catch (error) {
      console.error(' Login error:', error);
      storage.clearAuth();
      setUser(null);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Logging out...');
      
      const token = storage.getToken();
      
      if (token) {
        await fetch('https://tajer-backend.tajerplatform.workers.dev/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          credentials: 'include'
        });
        console.log(' Logout API call successful');
      }
    } catch (error) {
      console.error(' Logout API error:', error);
    } finally {
      setUser(null);
      storage.clearAuth();
    }
  };

  const value: AuthContextType = {
    user, 
    isLoading, 
    isAuthenticated: !!user,
    login, 
    logout 
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}