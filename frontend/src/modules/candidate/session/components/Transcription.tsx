"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { FiMessageSquare } from "react-icons/fi";

type TranscriptItem = {
  role: "user" | "bot";
  text?: string;
  message?: string;
  id?: string;
};

interface TranscriptProps {
  transcripts: TranscriptItem[];
  className?: string;
}

const Transcript: React.FC<TranscriptProps> = ({ transcripts, className }) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [transcripts]);

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl shadow-xl shadow-black/40 p-4 flex flex-col flex-1 min-h-0 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_2px_rgba(52,211,153,0.4)]" />
          <p className="text-xs font-semibold tracking-widest uppercase text-zinc-400">
            Transcript
          </p>
        </div>
        {transcripts.length > 0 && (
          <span className="text-xs text-zinc-600 tabular-nums">
            {transcripts.length} message{transcripts.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollContainerRef}
        className={clsx(
          className,
          "flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto",
          "scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800 pr-1",
        )}
      >
        {transcripts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-600">
            <FiMessageSquare className="w-7 h-7 opacity-40" />
            <p className="text-sm text-zinc-600">No transcript available</p>
          </div>
        )}

        {transcripts.map((item, index) => {
          const isUser = item.role === "user";

          return (
            <div
              key={item?.text ?? item?.id ?? index}
              className={clsx(
                "flex w-full",
                isUser ? "justify-end" : "justify-start",
              )}
            >
              {/* Bot avatar dot */}
              {!isUser && (
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center mt-1 mr-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                </div>
              )}

              <div
                className={clsx(
                  "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                  isUser
                    ? "bg-zinc-100 text-zinc-900 rounded-br-sm shadow-sm"
                    : "bg-zinc-800 text-zinc-200 border border-zinc-700/60 rounded-bl-sm shadow-md shadow-black/20",
                )}
              >
                <p
                  className={clsx(
                    "text-[10px] font-bold mb-1 tracking-wider uppercase",
                    isUser ? "text-zinc-400" : "text-zinc-500",
                  )}
                >
                  {isUser ? "You" : "Reviewer"}
                </p>
                <p>{item?.text || item?.message}</p>
              </div>

              {/* User avatar dot */}
              {isUser && (
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-200 border border-zinc-300 flex items-center justify-center mt-1 ml-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Transcript;
