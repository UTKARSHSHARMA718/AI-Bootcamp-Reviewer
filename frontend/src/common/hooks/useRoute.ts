"use client";

import { useMemo } from "react";
import { ROUTES } from "../config/constant";
import { usePathname } from "next/navigation";

const useRoute = () => {
  const pathName = usePathname();
  const isOnReviewPage = useMemo(() => {
    if (
      (pathName?.startsWith(ROUTES.CANDIDATE.AI_TRAINING.SESSION) ||
        pathName?.startsWith(ROUTES.CANDIDATE.BOOTCAMP.SESSION)) &&
      pathName.split("/").length === 5
    ) {
      return true;
    }
    return false;
  }, [pathName]);

  const isOnAITrainingPage = useMemo(() => {
    if (pathName?.startsWith("/candidate/ai-training")) {
      return true;
    }
    return false;
  }, [pathName]);

  const isOnBootcampPage = useMemo(() => {
    if (pathName?.startsWith("/candidate/bootcamp")) {
      return true;
    }
    return false;
  }, [pathName]);

  return { isOnReviewPage, isOnAITrainingPage, isOnBootcampPage };
};

export default useRoute;
