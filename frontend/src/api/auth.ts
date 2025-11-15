import axiosClient from "./axiosClient";

export async function register(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  patient?: any;
  doctor?: any;
}) {
  try {
    
    const response = await axiosClient.post("/auth/register", data);
    
    
    const access_token = response.data.data?.access_token;

    if (!access_token) {
      console.error("❌ [REGISTER] No access token in response:", response.data);
      throw new Error("No access token received");
    }

    console.log("💾 [REGISTER] Storing token in localStorage");
    localStorage.setItem("access_token", access_token);
    
    console.log("✅ [REGISTER] Token stored successfully");
    
    return { access_token};
  } catch (error) {
    const err = error as any;
    console.error("❌ [REGISTER] Registration failed:", {
      message: err.message,
      response: err.response?.data,
      status: err.response?.status,
      fullError: err
    });
    
    const message = err.response?.data?.message || err.message || "Registration failed";
    throw new Error(message);
  }
}

export async function login(email: string, password: string) {
  try {
    const response = await axiosClient.post("/auth/login", {
      email,
      password,
    });

    const { access_token, user } = response.data.data;

    localStorage.setItem("access_token", access_token);
    localStorage.setItem("user", JSON.stringify(user));

    console.log("Login successful: ", user);
    return { access_token, user };
  } catch (error) {
    const err = error as any;
    const message = err.response?.data?.message || err.message || "Login failed";
    console.error("Login error: ", message);
    throw new Error(message);
  }
}

export async function fetchMe() {
  try {
    const response = await axiosClient.get("/users/profile");
    const user = response.data.data;
    
    localStorage.setItem("user", JSON.stringify(user));
    
    return user;
  } catch (error) {
    console.error("Fetch user error: ", error);
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    throw error;
  }
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

export function isAuthenticated() {
  const token = localStorage.getItem("access_token");
  return !!token;
}

export function getCurrentUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}