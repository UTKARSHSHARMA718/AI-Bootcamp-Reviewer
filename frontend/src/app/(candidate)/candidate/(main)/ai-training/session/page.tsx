import NavigationAnimation from "@/common/components/NavigationAnimation";
import { SYSTEM_MODE } from "@/common/types/system.types";
import TrainingSessionPage from "@/modules/candidate/session/components/TrainingSessionPage";

const Page = () => {
  return (
    <NavigationAnimation>
      <TrainingSessionPage mode={SYSTEM_MODE.AI_TRAINING} />
    </NavigationAnimation>
  );
};

export default Page;
