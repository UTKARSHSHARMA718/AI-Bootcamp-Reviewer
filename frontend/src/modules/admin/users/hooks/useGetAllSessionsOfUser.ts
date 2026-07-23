import { ApiClientResponse } from "@/common/api/client";
import { useQuery } from "@tanstack/react-query";
import {
  GetAllSessionsOfUserPayload,
  GetAllSessionsOfUserResponse,
} from "../users.type";
import { getAllSessionsOfUser } from "../api";

const useGetAllSessionsOfUser = ({
  userId,
  mode,
}: GetAllSessionsOfUserPayload) => {
  return useQuery<ApiClientResponse<GetAllSessionsOfUserResponse>>({
    queryKey: ["allSessionsOfUser", userId, mode],
    queryFn: () => getAllSessionsOfUser({ userId, mode }),
  });
};

export default useGetAllSessionsOfUser;
