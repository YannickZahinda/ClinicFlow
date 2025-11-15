import axiosClient from "./axiosClient";
import type { Patient, ApiResponse } from "./types";

export const patientsApi = {

  getAll: async (): Promise<Patient[]> => {
    try {
      const response = await axiosClient.get<ApiResponse<Patient[]>>("/patients");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [PATIENTS_API] Failed to fetch patients:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch patients");
    }
  },

  getById: async (id: string): Promise<Patient> => {
    try {
      const response = await axiosClient.get<ApiResponse<Patient>>(`/patients/${id}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [PATIENTS_API] Failed to fetch patient:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch patient");
    }
  },


  create: async (patientData: Partial<Patient>): Promise<Patient> => {
    try {
      const response = await axiosClient.post<ApiResponse<Patient>>("/patients", patientData);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [PATIENTS_API] Failed to create patient:", error);
      throw new Error(error.response?.data?.message || "Failed to create patient");
    }
  },


  update: async (id: string, patientData: Partial<Patient>): Promise<Patient> => {
    try {
      const response = await axiosClient.put<ApiResponse<Patient>>(`/patients/${id}`, patientData);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [PATIENTS_API] Failed to update patient:", error);
      throw new Error(error.response?.data?.message || "Failed to update patient");
    }
  },


  delete: async (id: string): Promise<void> => {
    try {
      await axiosClient.delete(`/patients/${id}`);
    } catch (error: any) {
      console.error("❌ [PATIENTS_API] Failed to delete patient:", error);
      throw new Error(error.response?.data?.message || "Failed to delete patient");
    }
  },
};