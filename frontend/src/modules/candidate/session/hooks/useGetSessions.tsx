import { ApiClientResponse } from "@/common/api/client";
import { useQuery } from "@tanstack/react-query";
import { getSessions } from "../api";
import { GetSessionsPayload, GetSessionsResponse } from "../session.types";

const useGetSessions = ({ mode, status }: GetSessionsPayload) => {
  return useQuery<ApiClientResponse<GetSessionsResponse>>({
    queryKey: ["sessions", mode],
    queryFn: () => getSessions({ mode, status }),
  });
};

export default useGetSessions;
