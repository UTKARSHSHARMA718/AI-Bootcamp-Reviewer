import { apiClient } from "@/common/api/client";

import {
  AddUserPayload,
  AddUserResponse,
  DeleteUserPayload,
  DeleteUserResponse,
  DeleteUserSessionPayload,
  DeleteUserSessionResponse,
  EditUserPayload,
  EditUserResponse,
  GetAllSessionsOfUserPayload,
  GetAllSessionsOfUserResponse,
  GetUserDetailsPayload,
  GetUserDetailsResponse,
  GetUsersPayload,
  GetUsersResponse,
  UserProfileResponse,
} from "./users.type";

export const addNewUser = (data: AddUserPayload) => {
  return apiClient<AddUserResponse>("/auth/candidate/register", {
    method: "POST",
    data: data,
  });
};

export const editUser = (data: EditUserPayload) => {
  const { userId, ...rest } = data;
  return apiClient<EditUserResponse>(`/users/${userId}`, {
    method: "PUT",
    data: rest,
  });
}

export const getUserProfiles = () => {
  return apiClient<UserProfileResponse>("/users/profiles/list", {
    method: "GET",
  });
};

export const getUsers = ({ page, perPage }: GetUsersPayload) => {
  return apiClient<GetUsersResponse>(
    `/users?page=${page}&pageSize=${perPage}`,
    {
      method: "GET",
    },
  );
};

export const deleteUser = ({ userId }: DeleteUserPayload) => {
  return apiClient<DeleteUserResponse>(`/users/${userId}`, {
    method: "DELETE",
  });
};

export const getUserDetails = ({ userId }: GetUserDetailsPayload) => {
  return apiClient<GetUserDetailsResponse>(`/users/${userId}`, {
    method: "GET",
  });
};

export const getAllSessionsOfUser = ({
  userId,
  mode,
}: GetAllSessionsOfUserPayload) => {
  let url = `/sessions/user/${userId}`;
  if (mode) {
    url += `?mode=${mode}`;
  }
  return apiClient<GetAllSessionsOfUserResponse>(url, {
    method: "GET",
  });
};

export const deleteUserSession = ({ sessionId }: DeleteUserSessionPayload) => {
  return apiClient<DeleteUserSessionResponse>(`/sessions/${sessionId}`, {
    method: "DELETE",
  });
};
