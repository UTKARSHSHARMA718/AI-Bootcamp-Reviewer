import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { CreateAiTrainingSessionResponse } from "../sessions.types";
import { createNewAITrainingSession } from "../api";

const useCreateAiTrainingSession = (
  options?: UseMutationOptions<
    ApiClientResponse<CreateAiTrainingSessionResponse>,
    ApiErrorResponse
  >,
) => {
  return useMutation({
    mutationFn: createNewAITrainingSession,
    ...options,
  });
};

export default useCreateAiTrainingSession;
