import axiosClient from "./axiosClient";
import type { Visit, CreateVisitPayload, ApiResponse } from "./types";

export const visitsApi = {

  getAll: async (): Promise<Visit[]> => {
    try {
      const response = await axiosClient.get<ApiResponse<Visit[]>>("/visits");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to fetch visits:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch visits");
    }
  },


  getById: async (id: string): Promise<Visit> => {
    try {
      const response = await axiosClient.get<ApiResponse<Visit>>(`/visits/${id}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to fetch visit:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch visit");
    }
  },


  create: async (patientId: string, visitData: CreateVisitPayload): Promise<Visit> => {
    try {
      console.log("📤 [VISITS_API] Creating visit for patient:", patientId);
      const response = await axiosClient.post<ApiResponse<Visit>>(
        `/visits/${patientId}`,
        {
          ...visitData,
        }
      );
      console.log("✅ [VISITS_API] Visit created successfully");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to create visit:", error);
      throw new Error(error.response?.data?.message || "Failed to create visit");
    }
  },


  update: async (id: string, visitData: Partial<Visit>): Promise<Visit> => {
    try {
      const response = await axiosClient.put<ApiResponse<Visit>>(`/visits/${id}`, visitData);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to update visit:", error);
      throw new Error(error.response?.data?.message || "Failed to update visit");
    }
  },


  delete: async (id: string): Promise<void> => {
    try {
      await axiosClient.delete(`/visits/${id}`);
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to delete visit:", error);
      throw new Error(error.response?.data?.message || "Failed to delete visit");
    }
  },


  getByPatient: async (patientId: string): Promise<Visit[]> => {
    try {
      const response = await axiosClient.get<ApiResponse<Visit[]>>(`/visits/patient/${patientId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [VISITS_API] Failed to fetch patient visits:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch patient visits");
    }
  },
};
