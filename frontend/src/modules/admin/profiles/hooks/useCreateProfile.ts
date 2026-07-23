import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import {
  CreateProfilePayload,
  CreateProfileResponse,
} from "../profiles.types";
import { createProfile } from "../api";

const useCreateUserProfile = (
  options?: UseMutationOptions<
    ApiClientResponse<CreateProfileResponse>,
    ApiErrorResponse,
    CreateProfilePayload
  >,
) => {
  return useMutation({
    mutationFn: createProfile,
    ...options,
  });
};

export default useCreateUserProfile;
