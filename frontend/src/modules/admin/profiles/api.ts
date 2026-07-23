import { apiClient } from "@/common/api/client";
import {
  CreateProfilePayload,
  CreateProfileResponse,
  DeleteProfilePayload,
  DeleteProfileResponse,
  GetEvaluationCriteriaResponse,
  GetProfileResponse,
  GetProfilesPayload,
  UpdateProfilePayload,
  UpdateProfileResponse,
} from "./profiles.types";

export const getProfiles = async ({ page, perPage }: GetProfilesPayload) => {
  return apiClient<GetProfileResponse>(
    `/profiles?page=${page}&perPage=${perPage}`,
    {
      method: "GET",
    },
  );
};

export const createProfile = async (payload: CreateProfilePayload) => {
  return apiClient<CreateProfileResponse>("/profiles", {
    method: "POST",
    data: payload,
  });
};

export const updateProfile = async (payload: UpdateProfilePayload) => {
  const {id, ...rest} = payload;
  return apiClient<UpdateProfileResponse>(`/profiles/${id}`, {
    method: "PUT",
    data: rest,
  });
};

export const deleteProfile = async (payload: DeleteProfilePayload) => {
  return apiClient<DeleteProfileResponse>(`/profiles/${payload.id}`, {
    method: "DELETE",
  });
};

export const getEvaluationCriterias = async () => {
  return apiClient<GetEvaluationCriteriaResponse>(
    `/profiles/evaluation-criteria`,
    {
      method: "GET",
    },
  );
};
