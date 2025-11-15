import axiosClient from "./axiosClient";
import type { ApiResponse } from "./types";

export interface QueueItem {
  id: string;
  position: number;
  triageLevel: string;
  estimatedWaitingTime: string;
  createdAt: string;
  updatedAt: string;
  visit: {
    id: string;
    status: string;
    triageLevel: string;
    scheduledAt: string;
    createdAt: string;
    updatedAt: string;
    patient: {
      id: string;
      nationalId: string;
      gender: string;
      dateOfBirth: string;
      address: string;
      emergencyContact: string;
      createdAt: string;
      updatedAt: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    };
  };
}

export const queueApi = {
  getAll: async (): Promise<QueueItem[]> => {
    try {
      const response = await axiosClient.get<ApiResponse<QueueItem[]>>("/queue");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [QUEUE_API] Failed to fetch queue:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch queue");
    }
  },

  getNext: async (): Promise<QueueItem> => {
    try {
      const response = await axiosClient.get<ApiResponse<QueueItem>>("/queue/next");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [QUEUE_API] Failed to fetch next in queue:", error);
      throw new Error(error.response?.data?.message || "Failed to fetch next in queue");
    }
  },

  callNext: async (): Promise<QueueItem> => {
    try {
      const response = await axiosClient.post<ApiResponse<QueueItem>>("/queue/call-next");
      return response.data.data || response.data;
    } catch (error: any) {
      console.error("❌ [QUEUE_API] Failed to call next patient:", error);
      throw new Error(error.response?.data?.message || "Failed to call next patient");
    }
  },

  skip: async (queueItemId: string): Promise<void> => {
    try {
      await axiosClient.post(`/queue/${queueItemId}/skip`);
    } catch (error: any) {
      console.error("❌ [QUEUE_API] Failed to skip queue item:", error);
      throw new Error(error.response?.data?.message || "Failed to skip queue item");
    }
  },

  complete: async (queueItemId: string): Promise<void> => {
    try {
      await axiosClient.post(`/queue/${queueItemId}/complete`);
    } catch (error: any) {
      console.error("❌ [QUEUE_API] Failed to complete queue item:", error);
      throw new Error(error.response?.data?.message || "Failed to complete queue item");
    }
  }
};