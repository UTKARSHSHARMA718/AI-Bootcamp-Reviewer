import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { addNewTopic } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { AddTopicPayload, AddTopicResponse } from "../topics.types";

const useAddNewTopic = (
  options?: UseMutationOptions<
    ApiClientResponse<AddTopicResponse>,
    ApiErrorResponse,
    AddTopicPayload
  >,
) => {
  return useMutation({
    mutationFn: addNewTopic,
    ...options,
  });
};

export default useAddNewTopic;
