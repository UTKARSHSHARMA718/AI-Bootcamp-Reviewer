import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { DeleteProfilePayload, DeleteProfileResponse } from "../profiles.types";
import { deleteProfile } from "../api";

const useDeleteUserProfile = (
  options?: UseMutationOptions<
    ApiClientResponse<DeleteProfileResponse>,
    ApiErrorResponse,
    DeleteProfilePayload
  >,
) => {
  return useMutation({
    mutationFn: deleteProfile,
    ...options,
  });
};

export default useDeleteUserProfile;
