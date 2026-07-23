import { apiClient } from "@/common/api/client";
import {
  AddTopicPayload,
  AddTopicResponse,
  BulkTopicUploadPayload,
  BulkTopicUploadResponse,
  DeleteTopicResponse,
  DeleteTopicsPayload,
} from "./topics.types";

export const deleteTopic = async ({ topicIds }: DeleteTopicsPayload) => {
  return apiClient<DeleteTopicResponse>(`/topics/bulk`, {
    method: "DELETE",
    data: { topicIds },
  });
};

export const addNewTopic = async (data: AddTopicPayload) => {
  return apiClient<AddTopicResponse>("/topics", {
    method: "POST",
    data: data,
  });
};

export const bulkAddTopics = async ({file, mode}:BulkTopicUploadPayload) => {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient<BulkTopicUploadResponse>(`/topics/bulk-upload?mode=${mode}`, {
    method: "POST",
    data: formData,
  });
};
