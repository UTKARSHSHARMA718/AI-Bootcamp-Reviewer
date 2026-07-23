"use client";

import React, { useState, useRef, useEffect } from "react";
import clsx from "clsx";
import useAuth from "@/modules/auth/hooks/useAuth";
import { Button } from "./Button";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ROUTES } from "../config/constant";
import { FiChevronDown, FiLogOut, FiUser } from "react-icons/fi";

function getInitials(name?: string) {
  if (!name) return null;
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

const UserProfile: React.FC<{
  className?: string;
  userName?: string;
  userEmail?: string;
}> = ({ className, userName, userEmail }) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { mutate: logout, isPending: isLogoutLoading } = useAuth();
  const { data } = useSession();
  const router = useRouter();
  const userModes = data?.user?.modes || [];
  const initials = getInitials(userName);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className={clsx("relative", className)}>
      {/* Trigger */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-[9px] border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-150"
      >
        {/* Avatar */}
        <div className="w-7 h-7 rounded-[6px] bg-gradient-to-br from-indigo-500 to-violet-400 flex items-center justify-center text-[11px] font-medium text-white flex-shrink-0">
          {initials ?? <FiUser className="w-3.5 h-3.5 text-white" />}
        </div>

        {userName && (
          <span className="hidden sm:block text-[13px] font-medium text-zinc-800">
            {userName}
          </span>
        )}

        <FiChevronDown
          className={clsx(
            "w-3.5 h-3.5 text-zinc-400 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/* Dropdown */}
      <div
        className={clsx(
          "absolute right-0 mt-2 w-[220px] origin-top-right z-30",
          "bg-white border border-zinc-200/80 rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.07),0_1px_4px_rgba(0,0,0,0.04)]",
          "overflow-hidden transition-all duration-150 ease-out",
          open
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-1 pointer-events-none",
        )}
      >
        {/* User info header */}
        {(userName || userEmail) && (
          <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-zinc-100">
            <div className="w-[34px] h-[34px] rounded-[8px] bg-gradient-to-br from-indigo-500 to-violet-400 flex items-center justify-center text-[12px] font-medium text-white flex-shrink-0">
              {initials ?? "?"}
            </div>
            <div className="min-w-0">
              {userName && (
                <p className="text-[13px] font-medium text-zinc-900 truncate">
                  {userName}
                </p>
              )}
              {userEmail && (
                <p className="text-[11px] text-zinc-400 truncate">
                  {userEmail}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Menu items */}
        <div className="p-1.5 flex flex-col gap-0.5">
          {userModes?.length > 1 && (
            <button
              onClick={() => {
                router.push(ROUTES.CANDIDATE.MODES);
                setOpen(false);
              }}
              className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-[8px] text-[13px] text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors duration-100 text-left group"
            >
              <FiUser className="w-3.75 h-3.75 text-zinc-400 group-hover:text-indigo-500 transition-colors" />
              Change Mode
            </button>
          )}

          <div className="h-px bg-zinc-100 my-0.5" />

          {/* Logout */}
          <Button
            variant="none"
            onClick={() => logout()}
            loading={isLogoutLoading}
            className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-[8px] text-[13px] text-red-500 hover:bg-red-50 transition-colors duration-100 text-left"
          >
            <FiLogOut className="w-3.75 h-3.75 flex-shrink-0" />
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
