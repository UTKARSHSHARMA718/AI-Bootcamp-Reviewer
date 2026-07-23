import { DeleteUserPayload, DeleteUserResponse } from "../users.type";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import {  deleteUser } from "../api";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";

const useDeleteUser = (
  options?: UseMutationOptions<
    ApiClientResponse<DeleteUserResponse>,
    ApiErrorResponse,
    DeleteUserPayload
  >,
) => {
  return useMutation(
    {
      mutationFn: deleteUser,
      ...options,
    },
  );
};

export default useDeleteUser;
