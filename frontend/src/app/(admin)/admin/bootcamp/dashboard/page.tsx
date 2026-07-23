import NavigationAnimation from "@/common/components/NavigationAnimation";
import DashboardPage from "@/modules/admin/dashboard/components/DashboardPage";

const page = () => {
  return (
    <NavigationAnimation>
      <DashboardPage />
    </NavigationAnimation>
  );
};

export default page;
