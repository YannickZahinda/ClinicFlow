import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import type { ReactNode } from "react";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string;
  patient?: {
    nationalId: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    emergencyContact: string;
  };
  doctor?: {
    specialty: string;
    yearsOfExperience: number;
    phoneNumber: string;
    address: string;
  };
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    console.log("🔄 [AUTH_CONTEXT] Initializing...");
    
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("access_token");

    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        console.log("✅ [AUTH_CONTEXT] User loaded from localStorage:", parsedUser);
        setUserState(parsedUser);
      } catch (error) {
        console.error("❌ [AUTH_CONTEXT] Failed to parse stored user:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("access_token");
      }
    } else {
      console.log("ℹ️ [AUTH_CONTEXT] No stored user or token found");
    }

    setIsLoading(false);
  }, []);

  const setUser = (user: User | null) => {
    console.log("🔄 [AUTH_CONTEXT] setUser called with:", user);
    
    if (user) {
      // Store user in localStorage
      localStorage.setItem("user", JSON.stringify(user));
      console.log("✅ [AUTH_CONTEXT] User stored in localStorage");
    } else {
      // Remove user from localStorage
      localStorage.removeItem("user");
      console.log("✅ [AUTH_CONTEXT] User removed from localStorage");
    }
    
    setUserState(user);
    console.log("✅ [AUTH_CONTEXT] User state updated");
  };

  const logout = () => {
    console.log("🚪 [AUTH_CONTEXT] Logging out");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUserState(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}