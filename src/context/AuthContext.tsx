// AuthContext.tsx
import { createContext, useContext, useState, useEffect, useRef } from "react";

interface User {
  id: string;
  phone: string;
  name: string;
  role: string;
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
  login: (userData: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasCheckedAuth = useRef(false); 

  useEffect(() => {
    if (hasCheckedAuth.current) return;
    hasCheckedAuth.current = true;

    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem("authToken");
        const storedUser = localStorage.getItem("user");

        console.log('🔍 Auth Check - Token:', token ? 'Exists' : 'Missing', 'User:', storedUser ? 'Exists' : 'Missing');

        if (token && storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          
          if (userData.role === "MERCHANT") {
            window.location.href = "https://tajer-jo.com/";
          }
        } else {
          console.log(' No auth data found in localStorage');
        }
      } catch (error) {
        console.error(' Error checking auth status:', error);
        if (error instanceof SyntaxError) {
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
        }
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = (userData: User, token: string) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("authToken", token);
  };

  const logout = async() => {
    try {
      await fetch('https://tajer-backend.tajerplatform.workers.dev/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      isAuthenticated: !!user,
      login, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth لازم يتستخدم جوة AuthProvider");
  }
  return context;
}