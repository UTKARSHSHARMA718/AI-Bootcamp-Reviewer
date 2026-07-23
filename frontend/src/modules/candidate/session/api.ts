import { apiClient } from "@/common/api/client";
import { GetSessionsPayload, GetSessionsResponse } from "./session.types";

export const getSessions = ({ mode, status }: GetSessionsPayload) => {
  const query = mode ? `?mode=${mode}` : "";
  const statusPrefix = query ? "&" : "?";
  const statusQuery = status ? `${statusPrefix}status=${status}` : "";
  return apiClient<GetSessionsResponse>(`/sessions${query}${statusQuery}`, {
    method: "GET",
  });
};
