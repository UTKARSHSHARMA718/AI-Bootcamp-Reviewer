import { ApiClientResponse, ApiErrorResponse } from "@/common/api/client";
import { useQuery } from "@tanstack/react-query";
import { GetEvaluationCriteriaResponse } from "../profiles.types";
import { getEvaluationCriterias } from "../api";

const useGetEvaluationCriterias = () => {
  return useQuery<
    ApiClientResponse<GetEvaluationCriteriaResponse>,
    ApiErrorResponse
  >({
    queryKey: ["evaluationCriterias"],
    queryFn: getEvaluationCriterias,
  });
};

export default useGetEvaluationCriterias;
