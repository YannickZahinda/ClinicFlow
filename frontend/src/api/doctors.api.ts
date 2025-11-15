import axiosClient from "./axiosClient";
import type { Doctor, ApiResponse } from "./types";

export const doctorsApi = {

  getAll: async (): Promise<Doctor[]> => {
    try {
      const response = await axiosClient.get<ApiResponse<Doctor[]>>("/doctors");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [DOCTORS_API] Failed to fetch doctors:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch doctors");
    }
  },

  getById: async (id: string): Promise<Doctor> => {
    try {
      const response = await axiosClient.get<ApiResponse<Doctor>>(`/doctors/${id}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [DOCTORS_API] Failed to fetch doctor:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch doctor");
    }
  },
};