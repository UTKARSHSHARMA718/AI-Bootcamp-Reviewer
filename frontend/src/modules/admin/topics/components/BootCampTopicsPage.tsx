"use client";

import { SYSTEM_MODE } from "@/common/types/system.types";
import TopicsListing from "./TopicsListing";

const BootCampTopicsPage = () => {
  return <TopicsListing mode={SYSTEM_MODE.BOOTCAMP} />;
};

export default BootCampTopicsPage;
