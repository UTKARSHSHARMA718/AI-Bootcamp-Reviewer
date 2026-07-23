import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { useQuery } from "@tanstack/react-query";
import { GetProfileResponse, GetProfilesPayload } from "../profiles.types";
import { getProfiles } from "../api";

const useGetUserProfiles = ({ page, perPage }: GetProfilesPayload) => {
  return useQuery<ApiClientResponse<GetProfileResponse>, ApiErrorResponse>({
    queryKey: ["profiles", page, perPage],
    queryFn: () => getProfiles({ page, perPage }),
  });
};

export default useGetUserProfiles;
