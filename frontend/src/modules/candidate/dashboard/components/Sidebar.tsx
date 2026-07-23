"use client";

import CommonSidebar from "@/common/components/CommonSidebar";
import { MdOutlineRateReview } from "react-icons/md";
import { GiProgression } from "react-icons/gi";
import useRoute from "@/common/hooks/useRoute";
import { ROUTES } from "@/common/config/constant";
import { useMemo } from "react";

export const Sidebar = ({ className }: { className?: string }) => {
  const { isOnReviewPage, isOnAITrainingPage, isOnBootcampPage } = useRoute();

  const currentCandidateRoutes = useMemo(() => {
    if (isOnAITrainingPage) {
      return ROUTES.CANDIDATE.AI_TRAINING;
    }

    if (isOnBootcampPage) {
      return ROUTES.CANDIDATE.BOOTCAMP;
    }

    return null;
  }, [isOnAITrainingPage, isOnBootcampPage]);
  
  let modeType: string | null = null;

  if (isOnAITrainingPage) {
    modeType = "AI Training";
  } else if (isOnBootcampPage) {
    modeType = "Bootcamp";
  }

  // Check if the path matches "/candidate/dashboard/session/[id]" where [id] exists
  if (isOnReviewPage) {
    return null;
  }

  const SIDEBAR_ITEMS = [
    {
      title: "General",
      items: [
        {
          label: `Evaluation (${modeType})`,
          href: currentCandidateRoutes?.SESSION ?? "#",
          icon: <MdOutlineRateReview size={25} />,
        },
        {
          label: `My Progress (${modeType})`,
          href: currentCandidateRoutes?.PROGRESS ?? "#",
          icon: <GiProgression size={25} />,
        },
      ],
    },
  ];

  return (
    <CommonSidebar
      className={className}
      groups={SIDEBAR_ITEMS}
      logoRedirect="/candidate/dashboard/session"
    />
  );
};
