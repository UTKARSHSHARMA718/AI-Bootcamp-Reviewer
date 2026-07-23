"use client";

import { Button } from "@/common/components/Button";
import { SYSTEM_MODE } from "@/common/types/system.types";
import { useRouter } from "next/navigation";
import useGetSessions from "../hooks/useGetSessions";
import { toast } from "react-toastify";
import Loader from "@/common/components/Loader";
import ErrorCard from "@/common/components/ErrorCard";
import { SessionStatus } from "@/common/types/user.types";

export default function TrainingSessionPage({ mode }: Readonly<{ mode: SYSTEM_MODE }>) {
  const router = useRouter();
  const { data, isLoading, error } = useGetSessions({
    mode,
    status: SessionStatus.CREATED,
  });

  const sessions = data?.data?.sessions || [];
  const hasSessions = sessions.length > 0;

  const handleStartSession = () => {
    const sessionId = sessions[0]?.id;
    const modeSlug =
      mode === SYSTEM_MODE.AI_TRAINING ? "ai-training" : "bootcamp";

    if (sessionId) {
      router.push(`/candidate/${modeSlug}/session/${sessionId}`);
    } else {
      toast.warn(
        "No sessions available at the moment. Please try again later.",
      );
    }
  };

  /* ----------------------------- States ----------------------------- */

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <ErrorCard
          message={
            error.message || "Failed to load sessions. Please try again."
          }
        />
      </div>
    );
  }

  /* ----------------------------- UI ----------------------------- */

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl shadow-zinc-400/40 border border-zinc-200 p-10 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute -top-40 -left-20 w-[500px] h-[500px] bg-gradient-to-br from-indigo-300/30 via-violet-300/25 to-fuchsia-200/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-4xl mb-6">
            🚀
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-semibold text-gray-900">
            {hasSessions ? "Ready to Begin?" : "No Sessions Available"}
          </h1>

          {/* Subtext */}
          <p className="mt-3 text-gray-600 text-sm sm:text-base max-w-md mx-auto">
            {hasSessions
              ? "Start your session whenever you're ready. Make sure you are in a quiet place with a stable internet connection."
              : "There are currently no sessions assigned to you. Please check back later or contact your administrator."}
          </p>
        </div>

        {/* Info / Empty State */}
        {hasSessions ? (
          <div className="mt-10 space-y-4 rounded-2xl bg-zinc-50 border border-zinc-100 p-6">
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 flex-shrink-0" />
              <p className="text-sm text-gray-700">
                Keep your microphone and camera ready if required.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 flex-shrink-0" />
              <p className="text-sm text-gray-700">
                Ensure you have enough uninterrupted time to complete the
                session.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 flex-shrink-0" />
              <p className="text-sm text-gray-700">
                Once started, follow on-screen instructions carefully.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-300 p-6 text-center bg-gray-50">
            <p className="text-sm text-gray-600">
              We’ll notify you once a new session is available.
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="mt-10">
          <Button
            onClick={handleStartSession}
            disabled={!hasSessions}
            className="w-full py-3.5 text-base font-medium"
          >
            {hasSessions ? "Start Session" : "No Sessions Available"}
          </Button>
        </div>

        {/* Footer */}
        {hasSessions && (
          <p className="text-center text-xs text-zinc-500 mt-6">
            Your progress will be saved automatically
          </p>
        )}
      </div>
    </div>
  );
}
