import { EditUserPayload, EditUserResponse } from "../users.type";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { editUser } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";

const useEditUser = (
  options?: UseMutationOptions<
    ApiClientResponse<EditUserResponse>,
    ApiErrorResponse,
    EditUserPayload
  >,
) => {
  return useMutation<
    ApiClientResponse<EditUserResponse>,
    ApiErrorResponse,
    EditUserPayload
  >({
    mutationFn: editUser,
    ...options,
  });
};

export default useEditUser;
