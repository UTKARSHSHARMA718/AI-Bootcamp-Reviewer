import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { bulkAddTopics } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { BulkTopicUploadPayload, BulkTopicUploadResponse } from "../topics.types";

const useBulkAddTopics = (
  options?: UseMutationOptions<
    ApiClientResponse<BulkTopicUploadResponse>,
    ApiErrorResponse,
    BulkTopicUploadPayload
  >,
) => {
  return useMutation({
    mutationFn: bulkAddTopics,
    ...options,
  });
};

export default useBulkAddTopics;
