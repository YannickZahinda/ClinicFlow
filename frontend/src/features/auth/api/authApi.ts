import axiosClient from "../../../api/axiosClient";

export async function registerUser(payload: any) {
  const { data } = await axiosClient.post("/auth/register", payload);
  return data;
}

export async function loginUser(payload: any) {
  const { data } = await axiosClient.post("/auth/login", payload);
  return data.data || data;
}

export async function fetchMe() {
  const token = localStorage.getItem("access_token");
  const { data } = await axiosClient.get("/users/profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data.data || data;
}
