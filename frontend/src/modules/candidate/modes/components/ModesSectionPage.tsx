"use client";

import { useMemo, useState } from "react";
import { SYSTEM_MODE } from "@/common/types/system.types";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/common/config/constant";
import useGetSessions from "../../session/hooks/useGetSessions";
import Loader from "@/common/components/Loader";
import { SessionStatus } from "@/common/types/user.types";

export default function ModesSectionPage() {
  const [selectedMode, setSelectedMode] = useState<SYSTEM_MODE | null>(null);
  const router = useRouter();
  const { data: sessionsData, isLoading: sessionsLoading } = useGetSessions({
    mode: undefined,
    status: SessionStatus.CREATED,
  });

  const [aiTrainingSessions, bootcampSessions] = useMemo(() => {
    const aiTrainingSessions =
      sessionsData?.data?.sessions?.filter(
        (session) => session.type === SYSTEM_MODE.AI_TRAINING,
      ) || [];
    const bootcampSessions =
      sessionsData?.data?.sessions?.filter(
        (session) => session.type === SYSTEM_MODE.BOOTCAMP,
      ) || [];

    return [aiTrainingSessions, bootcampSessions];
  }, [sessionsData?.data?.sessions?.length]);

  const handleContinue = () => {
    if (selectedMode === SYSTEM_MODE.AI_TRAINING) {
      router.push(ROUTES.CANDIDATE.AI_TRAINING.SESSION);
    } else {
      router.push(ROUTES.CANDIDATE.BOOTCAMP.SESSION);
    }
  };

  const hasAiSessions = aiTrainingSessions.length > 0;
  const hasBootcampSessions = bootcampSessions.length > 0;

  const modes = [
    {
      label: "AI Training Mode",
      description: "Adaptive sessions powered by AI",
      icon: "🤖",
      value: SYSTEM_MODE.AI_TRAINING,
      hasSession: hasAiSessions,
    },
    {
      label: "Bootcamp Mode",
      description: "Intensive structured practice",
      icon: "⚡",
      value: SYSTEM_MODE.BOOTCAMP,
      hasSession: hasBootcampSessions,
    },
  ];

  if (sessionsLoading) {
    return <div className="min-h-screen flex justify-center items-center">
      <Loader />;
    </div>
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4">
      <div className="w-full max-w-[420px] bg-white border border-zinc-200 rounded-[20px] p-10 relative overflow-hidden shadow-xl shadow-zinc-100">
        {/* Subtle ambient glow - light version */}
        <div className="absolute -top-20 -left-16 w-56 h-56 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 text-[11px] font-medium tracking-widest uppercase px-3 py-1 rounded-full mb-5">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
          {" "}
          Session setup
        </div>

        <h1 className="font-semibold text-zinc-900 text-2xl leading-tight mb-1.5">
          Choose your mode
        </h1>
        <p className="text-sm text-zinc-600 mb-7">
          Select how you'd like to train today. You can switch modes anytime.
        </p>

        {/* Mode cards */}
        <div className="flex flex-col gap-2.5 mb-6">
          {modes.map((mode) => {
            const active = selectedMode === mode.value;
            return (
              <button
                key={mode.value}
                type="button"
                onClick={() => setSelectedMode(mode.value)}
                className={` relative flex items-center gap-3 text-left rounded-[14px] px-5 py-4 border transition-all duration-150 outline-none
                  ${
                    active
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                  }`}
              >
                {/* Icon */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-colors duration-150 ${
                    active
                      ? "bg-indigo-100 text-indigo-600"
                      : "bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {mode.icon}
                </div>
                {/* Notification */}
                {mode.hasSession && (
                  <span className="absolute right-0 -top-2 bg-red-500 rounded-full w-6 h-6 text-xs font-bold text-white flex justify-center items-center">
                    +1
                  </span>
                )}

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-zinc-900 mb-0.5">
                    {mode.label}
                  </span>
                  <span
                    className={`text-xs transition-colors duration-150 ${
                      active ? "text-indigo-600" : "text-zinc-500"
                    }`}
                  >
                    {mode.description}
                  </span>
                </div>

                {/* Radio indicator */}
                <div
                  className={`w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center flex-shrink-0 transition-all duration-150 ${
                    active
                      ? "border-indigo-500 bg-indigo-500"
                      : "border-zinc-300"
                  }`}
                >
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={handleContinue}
          disabled={!selectedMode}
          className="w-full py-3.5 rounded-xl text-sm font-medium transition-all duration-150 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]"
        >
          Continue
        </button>

        <div className="h-px bg-zinc-100 my-5" />
        <p className="text-center text-[11px] text-zinc-500">
          Your progress is saved automatically
        </p>
      </div>
    </div>
  );
}
