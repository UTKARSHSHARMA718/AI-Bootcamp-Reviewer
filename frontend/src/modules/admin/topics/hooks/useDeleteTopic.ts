import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { deleteTopic } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { DeleteTopicResponse, DeleteTopicsPayload } from "../topics.types";

const useDeleteTopic = (
  options?: UseMutationOptions<
    ApiClientResponse<DeleteTopicResponse>,
    ApiErrorResponse,
    DeleteTopicsPayload
  >,
) => {
  return useMutation({
    mutationFn: deleteTopic,
    ...options,
  });
};

export default useDeleteTopic;
