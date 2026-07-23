import { AddUserPayload, AddUserResponse } from "../users.type";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { addNewUser } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";

const useAddUser = (
  options?: UseMutationOptions<
    ApiClientResponse<AddUserResponse>,
    ApiErrorResponse,
    AddUserPayload
  >,
) => {
  return useMutation<
    ApiClientResponse<AddUserResponse>,
    ApiErrorResponse,
    AddUserPayload
  >({
    mutationFn: addNewUser,
    ...options,
  });
};

export default useAddUser;
