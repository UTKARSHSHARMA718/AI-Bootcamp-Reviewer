"use client";

import { SYSTEM_MODE } from "@/common/types/system.types";
import TopicsListing from "./TopicsListing";

const TrainingTopicsPage = () => {
  return <TopicsListing mode={SYSTEM_MODE.AI_TRAINING} />;
};

export default TrainingTopicsPage;
