"use client";
import Link from "next/link";
import useRoute from "../hooks/useRoute";
import UserProfile from "./UserProfile";
import clsx from "clsx";
import { ROUTES } from "../config/constant";
import { LogoSvg } from "@/libs/svgs/SvgImage";
import { useSession } from "next-auth/react";

const Navbar = () => {
  const { isOnReviewPage } = useRoute();
  const { data } = useSession();
  const user = data?.user;

  return (
    <nav
      className={clsx(
        "w-full h-15 shrink-0 flex items-center px-7 z-50",
        "bg-white/97 backdrop-blur-xl border-b border-zinc-200/80",
        isOnReviewPage ? "justify-between" : "justify-end",
      )}
    >
      {/* Logo — only on review page */}
      {isOnReviewPage && (
        <Link
          href={ROUTES.CANDIDATE.MODES}
          className="flex items-center gap-2.5 group"
        >
          <LogoSvg />
        </Link>
      )}

      {/* Right — user profile */}
      <div className="flex items-center">
        <UserProfile
          userEmail={user?.email || ""}
          userName={user?.name || ""}
        />
      </div>
    </nav>
  );
};

export default Navbar;
