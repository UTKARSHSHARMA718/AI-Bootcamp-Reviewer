import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { UpdateProfilePayload, UpdateProfileResponse } from "../profiles.types";
import { updateProfile } from "../api";

const useUpdateProfile = (
  options?: UseMutationOptions<
    ApiClientResponse<UpdateProfileResponse>,
    ApiErrorResponse,
    UpdateProfilePayload
  >,
) => {
  return useMutation({
    mutationFn: updateProfile,
    ...options,
  });
};

export default useUpdateProfile;
