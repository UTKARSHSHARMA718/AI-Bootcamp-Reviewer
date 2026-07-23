import { ROUTES } from "@/common/config/constant";
import { redirect } from "next/navigation";

const page = () => {
  redirect(ROUTES.CANDIDATE.AI_TRAINING.SESSION);
};

export default page;
