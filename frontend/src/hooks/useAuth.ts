import { useState, useEffect, useCallback } from "react";
import { fetchMe } from "../features/auth/api/authApi";

export function useAuth() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const response = await fetchMe();
      const userData = response.data || response;
      console.log('Setting user:', userData);
      setUser(userData);
      return userData;
    } catch (error) {
      localStorage.removeItem("access_token");
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (token: string, userObj?: any) => {
    console.log("login() called with token:", token?.substring(0, 20) + "...");
    localStorage.setItem("access_token", token);
    if (userObj) {
      console.log("Setting user directly:", userObj);
      setUser(userObj);
      return userObj;
    } else {
      console.log("Calling loadUser()...");
      const userData = await loadUser();
      console.log("loadUser() completed, user:", userData);
      return userData;
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  return { user, login, logout, loading, reloadUser: loadUser };
}
