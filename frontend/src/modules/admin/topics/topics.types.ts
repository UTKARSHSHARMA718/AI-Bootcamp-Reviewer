import { SYSTEM_MODE } from "@/common/types/system.types";

export interface DeleteTopicsPayload {
    topicIds: string[];
}

export interface DeleteTopicResponse {
  message: string;
}

export interface AddTopicPayload {
  title: string;
  type: SYSTEM_MODE
}

export interface AddTopicResponse {
  message: string;
}

export interface BulkTopicUploadResponse {
  message: string;
}

export interface BulkTopicUploadPayload {
  file: File;
  mode: SYSTEM_MODE;
}