import NavigationAnimation from "@/common/components/NavigationAnimation";
import { SYSTEM_MODE } from "@/common/types/system.types";
import ProgressPage from "@/modules/candidate/progress/components/ProgressPage";

const page = () => {
  return (
    <NavigationAnimation>
      <ProgressPage mode={SYSTEM_MODE.AI_TRAINING} />
    </NavigationAnimation>
  );
};

export default page;
