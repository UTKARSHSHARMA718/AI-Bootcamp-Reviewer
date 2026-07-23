import React, { useState, useRef, useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";

interface AccordionProps {
  header: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  hideBtn?: boolean;
  btnClassName?: string;
  childClassName?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  header,
  children,
  defaultOpen = false,
  className,
  hideBtn = false,
  btnClassName,
  childClassName,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(
    defaultOpen ? undefined : 0,
  );

  useEffect(() => {
    if (!contentRef.current) return;
    if (open) {
      // Measure and animate to full height
      setHeight(contentRef.current.scrollHeight);
      // After transition, remove fixed height so content can reflow freely
      const timer = setTimeout(() => setHeight(undefined), 250);
      return () => clearTimeout(timer);
    } else {
      // Fix height first (for transition to animate from), then collapse
      setHeight(contentRef.current.scrollHeight);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setHeight(0));
      });
    }
  }, [open]);

  return (
    <div
      className={`${className ?? ""} w-full rounded-2xl border transition-all duration-200 ${
        open
          ? "border-zinc-700 bg-zinc-800 shadow-lg shadow-black/30"
          : "border-zinc-800 bg-zinc-800 hover:border-zinc-700"
      }`}
    >
      {/* Trigger */}
      <button
        className={`${btnClassName} w-full flex items-center justify-between px-5 py-4 text-left gap-3 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-600 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded-2xl`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex-1 min-w-0">{header}</div>

        {!hideBtn && (
          <div
            className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 border ${
              open
                ? "bg-zinc-800 border-zinc-600 text-zinc-300"
                : "bg-zinc-900 border-zinc-700 text-zinc-500 group-hover:border-zinc-600 group-hover:text-zinc-400"
            }`}
          >
            <FiChevronDown
              className={`w-3 h-3 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                open ? "rotate-180" : "rotate-0"
              }`}
            />
          </div>
        )}
      </button>

      {/* Animated content */}
      <div
        style={{
          height: height === undefined ? "auto" : `${height}px`,
          overflow: "hidden",
          transition:
            "height 250ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease",
          opacity: open ? 1 : 0,
        }}
      >
        <div ref={contentRef}>
          <div
            className={`${childClassName} px-5 pb-5 pt-0 border-t border-zinc-800`}
          >
            <div className="pt-4">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
