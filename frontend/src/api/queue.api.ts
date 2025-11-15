import axiosClient from "./axiosClient";
import type { ApiResponse } from "./types";
import type { QueueItem } from "./types";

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