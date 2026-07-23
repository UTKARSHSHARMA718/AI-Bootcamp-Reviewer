import { apiClient } from "@/common/api/client";
import {
  CreateAiTrainingSessionResponse,
  CreateNewSessionPayload,
  CreateNewSessionResponse,
  GetSessionDetailsResponse,
  GetTopicsPayload,
  GetTopicsResponse,
  GetUserSessionsHistoryResponse,
  SessionsContextResponse,
} from "./sessions.types";

export const getTopics = (data: GetTopicsPayload) => {
  let queryString = `/sessions/topics?page=${data.page}&pageSize=${data.perPage}`;
  if (data?.mode) {
    queryString += `&mode=${data.mode}`;
  }
  return apiClient<GetTopicsResponse>(queryString, {
    method: "GET",
  });
};

export const getUserSessionHistory = () => {
  return apiClient<GetUserSessionsHistoryResponse>(`/sessions/history`, {
    method: "GET",
  });
};

export const createNewBootcampSession = (payload: CreateNewSessionPayload) => {
  return apiClient<CreateNewSessionResponse>(`/sessions`, {
    method: "POST",
    data: payload,
  });
};

export const createNewAITrainingSession = () => {
  return apiClient<CreateAiTrainingSessionResponse>(`/sessions/ai-training`, {
    method: "POST",
  });
};

export const getSessionDetails = (sessionId: string) => {
  return apiClient<GetSessionDetailsResponse>(`/sessions/c/${sessionId}`, {
    method: "GET",
  });
};

export const getSessionsContext = () => {
  return apiClient<SessionsContextResponse>(`/sessions/prompt-context`, {
    method: "GET",
  });
};
