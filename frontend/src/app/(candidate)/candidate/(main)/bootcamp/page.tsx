import { ROUTES } from "@/common/config/constant";
import { redirect } from "next/navigation";

const page = () => {
  redirect(ROUTES.CANDIDATE.BOOTCAMP.SESSION);
};

export default page;
