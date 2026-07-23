import CommonSidebar from "@/common/components/CommonSidebar";
import { ROUTES } from "@/common/config/constant";

export const Sidebar = ({ className }: { className?: string }) => {
  return (
    <CommonSidebar
      className={className}
      groups={SIDEBAR_ITEMS}
      logoRedirect="/admin/dashboard"
    />
  );
};

const SIDEBAR_ITEMS = [
  {
    title: "General",
    items: [
      { label: "Users", href: ROUTES.ADMIN.USERS_MANAGEMENT },
      { label: "Profiles", href: ROUTES.ADMIN.PROFILES_MANAGEMENT },
      { label: "Sessions", href: ROUTES.ADMIN.SESSIONS_MANAGEMENT },
    ],
  },
  {
    title: "AI Training",
    items: [

      { label: "Topics", href: ROUTES.ADMIN.AI_TRAINING.TOPICS },
    ],
  },
  {
    title: "Bootcamp",
    items: [
      { label: "Topics", href: ROUTES.ADMIN.BOOTCAMP.TOPICS },
    ],
  },
];
