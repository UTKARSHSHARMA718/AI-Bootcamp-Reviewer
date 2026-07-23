import { useQuery } from "@tanstack/react-query";
import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { getTopics } from "../api";
import { GetTopicsPayload, GetTopicsResponse } from "../sessions.types";

const useGetTopics = ({ page, perPage, mode }: GetTopicsPayload) => {
  return useQuery<ApiClientResponse<GetTopicsResponse>, ApiErrorResponse>({
    queryKey: ["topics", page, perPage, mode],
    queryFn: () => getTopics({ page, perPage, mode }),
  });
};

export default useGetTopics;
