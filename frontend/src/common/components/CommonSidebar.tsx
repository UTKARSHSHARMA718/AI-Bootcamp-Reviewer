"use client";

import React from "react";
import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { LogoSvg } from "@/libs/svgs/SvgImage";

/* =======================================================
   Types
======================================================= */

export type CommonSidebarItem = {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  isVisible?: boolean;
};

export type CommonSidebarGroup = {
  title?: string;
  items: CommonSidebarItem[];
};

type CommonSidebarProps = {
  groups: CommonSidebarGroup[];
  logoRedirect: string;
  footer?: React.ReactNode;
  className?: string;
};

/* =======================================================
   Component
======================================================= */

const CommonSidebar: React.FC<CommonSidebarProps> = ({
  groups,
  logoRedirect,
  footer,
  className,
}) => {
  const pathname = usePathname();

  return (
    <aside
      className={clsx(
        "flex h-screen w-64 flex-col justify-between overflow-hidden",
        "bg-gradient-to-b from-[#0B1E3A] via-[#0A182F] to-[#081526] text-white",
        "border-r border-white/10",
        className,
      )}
    >
      {/* Top Section */}
      <div className="flex flex-col overflow-hidden">
        {/* Logo Section */}
        <div className="px-6 py-6 border-b border-white/10">
          <Link
            href={logoRedirect}
            className="flex items-center justify-center hover:scale-105 transition-transform duration-200"
          >
            <LogoSvg />
          </Link>
        </div>

        {/* Navigation Area */}
        <div className="flex-1 overflow-y-auto px-3 py-6 space-y-8 custom-scrollbar">
          {groups.map((group) => (
            <div key={group.title}>
              {/* Group Title */}
              {group.title && (
                <p className="px-4 mb-3 text-[10px] font-semibold uppercase tracking-[0.5px] text-zinc-400">
                  {group.title}
                </p>
              )}

              {/* Group Items */}
              <nav className="space-y-1 px-1">
                {group.items
                  .filter((item) => item.isVisible !== false)
                  .map((item) => {
                    const isActive =
                      !!item.href &&
                      (pathname === item.href ||
                        pathname.startsWith(`${item.href}/`));

                    return (
                      <div key={item?.label}>
                        {item.href ? (
                          /* Link Item */
                          <Link
                            href={item.href}
                            className={clsx(
                              "group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200",
                              isActive
                                ? "bg-white/10 text-white shadow-md shadow-black/20 backdrop-blur-md"
                                : "text-zinc-300 hover:bg-white/5 hover:text-white active:scale-[0.985]",
                            )}
                          >
                            {item.icon && (
                              <span
                                className={clsx(
                                  "text-xl shrink-0 transition-colors duration-200",
                                  isActive
                                    ? "text-white"
                                    : "text-zinc-400 group-hover:text-zinc-300",
                                )}
                              >
                                {item.icon}
                              </span>
                            )}
                            <span className="truncate">{item.label}</span>
                          </Link>
                        ) : (
                          /* Button Item */
                          <button
                            type="button"
                            onClick={item.onClick}
                            className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white active:scale-[0.985] transition-all duration-200 cursor-pointer"
                          >
                            {item.icon && (
                              <span className="text-xl shrink-0 text-zinc-400 group-hover:text-zinc-300 transition-colors">
                                {item.icon}
                              </span>
                            )}
                            <span className="truncate">{item.label}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-white/10 px-4 py-5 bg-black/20">
          {footer}
        </div>
      )}
    </aside>
  );
};

export default CommonSidebar;
