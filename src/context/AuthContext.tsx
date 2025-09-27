import { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";

interface User {
  id: string;
  phone: string;
  name: string;
  role: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: { phone: string; passwordHash: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        setIsLoading(false);
        return;
      }

      const response = await fetch(
        "https://tajer-backend.tajerplatform.workers.dev/api/auth/me",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`, 
          },
        }
      );

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));

        if (userData.role === "ADMIN") {
          window.location.href = "https://tajer-admin-worker.tajerplatform.workers.dev/";
        } else if (userData.role === "MERCHANT") {
          window.location.href = "https://tajer-jo.com/en/";
        } 
      } else {
        throw new Error("Token expired");
      }
    } catch (error) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      setUser(null);
      // ✅ هنا ممكن ترجعه للصفحة /login
      window.location.href = "/login";
    } finally {
      setIsLoading(false);
    }
  };

  checkAuthStatus();
}, []);



 const login = async (credentials: { phone: string; passwordHash: string }) => {
  setIsLoading(true);
  try {
    const response = await fetch(
      "https://tajer-backend.tajerplatform.workers.dev/api/auth/login",
      {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials),
      }
    );

    if (!response.ok) {
      toast.error("حصل خطأ أثناء تسجيل الدخول، جرّب مرة أخرى.");
      return;
    }

    const data = await response.json();

    if (data.token) {
      localStorage.setItem("authToken", data.token);
    }

    if (data.user) {
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "ADMIN") {
        window.location.href = "https://tajer-admin-worker.tajerplatform.workers.dev/";
      } else if (data.user.role === "MERCHANT") {
        window.location.href = "https://tajer-jo.com/en/";
      } else if (data.user.role === "SALES_REP") {
        toast.success("تم تسجيل الدخول بنجاح ");
      }
    }
  } catch (error) {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setUser(null);
    throw error;
  } finally {
    setIsLoading(false);
  }
};

  const logout = () => {
    setUser(null);
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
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