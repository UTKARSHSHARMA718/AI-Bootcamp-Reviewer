"use client";

import { useState } from "react";
import { TbMoodEmpty } from "react-icons/tb";
import { FaCircleInfo } from "react-icons/fa6";

import Loader from "@/common/components/Loader";
import ConfirmationModal from "@/common/components/ConfirmationModal";

import useGetUserDetails from "../hooks/useGetUserDetails";
import useGetAllSessionsOfUser from "../hooks/useGetAllSessionsOfUser";
import useDeleteUserSession from "../hooks/useDeleteUserSession";

import { SessionReportAccordion } from "./ReportsSection";
import { SYSTEM_MODE } from "@/common/types/system.types";
import { LightSessionDetails } from "../users.type";
import EvaluationCriteria from "./EvaluationCriteria";

/* ======================================================
   DESIGN TOKENS — tweak once, flows everywhere
   ====================================================== */
const token = {
  cardBase: "bg-white rounded-2xl border border-gray-100 shadow-sm",
  sectionWrap: "rounded-2xl border border-gray-100 bg-zinc-600 text-white shadow-sm",
  badge:
    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
  badgeGray: "bg-gray-100 text-gray-600",
  badgeBlue: "bg-blue-50 text-blue-700",
  label: "text-[10px] font-semibold uppercase tracking-widest text-gray-400",
  sectionTitle: "text-base font-semibold text-gray-800",
  divider: "border-t border-gray-100",
};

/* ====================================================== */
/* MAIN PAGE                                              */
/* ====================================================== */

interface Props {
  userId: string;
}

const UserDetailsPage: React.FC<Props> = ({ userId }) => {
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [isShowEvaluationCriteria, setIsShowEvaluationCriteria] =
    useState(false);

  const {
    data: userDetails,
    isLoading: isUserLoading,
    error: userError,
  } = useGetUserDetails({ userId });

  const {
    data: aiTrainingSessions,
    isLoading: isAiTrainingLoading,
    error: aiTrainingError,
    refetch: refetchAiTrainingSessions,
  } = useGetAllSessionsOfUser({ userId, mode: SYSTEM_MODE.AI_TRAINING });

  const {
    data: bootcampSessions,
    isLoading: isBootcampLoading,
    error: bootcampError,
    refetch: refetchBootcampSessions,
  } = useGetAllSessionsOfUser({ userId, mode: SYSTEM_MODE.BOOTCAMP });

  const { mutate: deleteSession, isPending: isDeletingSession } =
    useDeleteUserSession();

  const isLoading = isUserLoading || isAiTrainingLoading || isBootcampLoading;
  const error = userError || aiTrainingError || bootcampError;
  const user = userDetails?.data;

  const refetchAllSessions = async () => {
    await Promise.all([refetchAiTrainingSessions(), refetchBootcampSessions()]);
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[60vh]">
        <Loader size={40} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <StatusMessage
          variant="error"
          message="Failed to load user details. Please try again."
        />
      </div>
    );
  }

  return (
    <>
      <div className="py-10 px-4 sm:px-6 font-sans">
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          {/* ── User Card ─────────────────────────────────── */}
          <UserCard user={user} />

          {/* ── AI Training ───────────────────────────────── */}
          <SessionPanel
            title="AI Training Sessions"
            headerAction={
              <IconButton
                icon={<FaCircleInfo size={15} />}
                label="Evaluation Criteria"
                onClick={() => setIsShowEvaluationCriteria(true)}
              />
            }
            inProgress={aiTrainingSessions?.data?.inProgressSessions ?? []}
            completed={aiTrainingSessions?.data?.completedSessions ?? []}
            onDelete={setSelectedSessionId}
          />

          {/* ── Bootcamp ──────────────────────────────────── */}
          <SessionPanel
            title="Bootcamp Sessions"
            inProgress={bootcampSessions?.data?.inProgressSessions ?? []}
            completed={bootcampSessions?.data?.completedSessions ?? []}
            onDelete={setSelectedSessionId}
          />
        </div>
      </div>

      {/* ── Evaluation Criteria Modal ─────────────────────── */}
      {isShowEvaluationCriteria && (
        <EvaluationCriteria
          isOpen={isShowEvaluationCriteria}
          onClose={() => setIsShowEvaluationCriteria(false)}
        />
      )}

      {/* ── Delete Confirmation ───────────────────────────── */}
      <ConfirmationModal
        isOpen={!!selectedSessionId}
        onCancel={() => setSelectedSessionId("")}
        heading="Delete this session?"
        loading={isDeletingSession}
        confirmText="Delete"
        description="This action cannot be undone."
        onConfirm={() => {
          deleteSession(
            { sessionId: selectedSessionId },
            {
              onSuccess: async () => {
                setSelectedSessionId("");
                await refetchAllSessions();
              },
            },
          );
        }}
      />
    </>
  );
};

export default UserDetailsPage;

/* ======================================================
   USER CARD
   ====================================================== */

function UserCard({ user }: Readonly<{ user: any }>) {
  const initials = user?.name?.charAt(0)?.toUpperCase() ?? "?";
  const profiles = user?.userProfiles
    ?.map((up: any) => up.profile?.title)
    .join(", ");
  const modes = user?.modes?.join(", ");

  return (
    <div className={token.cardBase}>
      {/* Avatar + name */}
      <div className="flex items-center gap-4 p-6">
        <Avatar initials={initials} />

        <div className="min-w-0">
          <h2 className="text-xl font-bold text-gray-900 leading-snug truncate">
            {user?.name}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 truncate">{user?.email}</p>
        </div>

        {/* Mode badges — pushed to the right on larger screens */}
        {user?.modes?.length > 0 && (
          <div className="hidden sm:flex ml-auto gap-1.5 flex-wrap justify-end">
            {user.modes.map((mode: string) => (
              <span key={mode} className={`${token.badge} ${token.badgeBlue}`}>
                {mode}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={token.divider} />

      {/* Info rows */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-gray-100 rounded-b-2xl overflow-hidden">
        <InfoCell label="Email" value={user?.email} />
        <InfoCell label="Profile" value={profiles} />
        <InfoCell label="Modes" value={modes} />
      </div>
    </div>
  );
}

/* ======================================================
   SESSION PANEL
   ====================================================== */

interface SessionPanelProps {
  title: string;
  headerAction?: React.ReactNode;
  inProgress: LightSessionDetails[];
  completed: LightSessionDetails[];
  onDelete: (id: string) => void;
}

function SessionPanel({
  title,
  headerAction,
  inProgress,
  completed,
  onDelete,
}: Readonly<SessionPanelProps>) {
  return (
    <div className={`${token.sectionWrap} p-5 flex flex-col gap-4`}>
      {/* Panel header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {headerAction}
      </div>

      {/* In Progress — only shown when non-empty */}
      {inProgress.length > 0 && (
        <SessionGroup
          title="In Progress"
          sessions={inProgress}
          onDelete={onDelete}
          accent="amber"
        />
      )}

      {/* Completed */}
      <SessionGroup
        title="Completed"
        sessions={completed}
        onDelete={onDelete}
        accent="green"
      />
    </div>
  );
}

/* ======================================================
   SESSION GROUP
   ====================================================== */

type Accent = "amber" | "green" | "gray";

const accentMap: Record<Accent, string> = {
  amber: "bg-amber-50 text-amber-700",
  green: "bg-green-50 text-green-700",
  gray: token.badgeGray,
};

interface SessionGroupProps {
  title: string;
  sessions: LightSessionDetails[];
  onDelete: (id: string) => void;
  accent?: Accent;
}

function SessionGroup({
  title,
  sessions,
  onDelete,
  accent = "gray",
}: Readonly<SessionGroupProps>) {
  const isEmpty = sessions.length === 0;

  return (
    <div className={`${token.cardBase} bg-transparent! overflow-hidden`}>
      {/* Group header */}
      <div className="flex items-center gap-2.5 px-2 py-3 border-b border-gray-50">
        <h3 className={`${token.sectionTitle} text-white!`}>{title}</h3>
        <span className={`${token.badge} ${accentMap[accent]}`}>
          {sessions.length}
        </span>
      </div>

      {/* Body */}
      <div className="p-3">
        {isEmpty ? (
          <EmptyState label="No sessions available" />
        ) : (
          <div className="flex flex-col gap-2">
            {sessions.map((session) => (
              <SessionReportAccordion
                key={session.id}
                sessionNumber={session.sessionNumber}
                session={session}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================================================
   REUSABLE ATOMS
   ====================================================== */

/** Circular avatar with initials */
function Avatar({ initials }: Readonly<{ initials: string }>) {
  return (
    <div className="w-14 h-14 shrink-0 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-xl font-bold text-gray-600 select-none">
      {initials}
    </div>
  );
}

/** Info cell used inside the User Card grid */
function InfoCell({ label, value }: Readonly<{ label: string; value?: string }>) {
  return (
    <div className="bg-white px-5 py-4">
      <p className={token.label}>{label}</p>
      <p className="text-sm font-medium text-gray-800 mt-1 truncate">
        {value ?? <span className="text-gray-400">—</span>}
      </p>
    </div>
  );
}

/** Standalone info row (kept for backward compat if needed elsewhere) */
export function InfoRow({ label, value }: Readonly<{ label: string; value?: string }>) {
  return (
    <div>
      <p className={token.label}>{label}</p>
      <p className="text-gray-800 mt-1 text-sm">{value ?? "—"}</p>
    </div>
  );
}

/** Empty-state placeholder */
function EmptyState({ label }: Readonly<{ label: string }>) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-gray-400">
      <TbMoodEmpty size={28} />
      <p className="text-sm">{label}</p>
    </div>
  );
}

/** Ghost icon button with optional text label */
function IconButton({
  icon,
  label,
  onClick,
}: Readonly<{
  icon: React.ReactNode;
  label?: string;
  onClick: () => void;
}>) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-white hover:text-gray-900 hover:bg-white border border-transparent hover:border-gray-200 transition-all duration-150"
    >
      {label && <span className="hidden sm:inline">{label}</span>}
      {icon}
    </button>
  );
}

/** Error / info status message */
function StatusMessage({
  variant,
  message,
}: Readonly<{
  variant: "error" | "info";
  message: string;
}>) {
  const styles =
    variant === "error"
      ? "bg-red-50 border border-red-100 text-red-600"
      : "bg-blue-50 border border-blue-100 text-blue-700";

  return (
    <div className={`rounded-xl px-5 py-4 text-sm font-medium ${styles}`}>
      {message}
    </div>
  );
}

const reportData = {
  candidate_name: "Ashutosh Sharma",
  final_score: 6.7,
  verdict: "Maybe – Second Round",
  scorecard: {
    introduction: { score: 8, section_weight: 1 },
    project_deep_dive: { score: 6.2, section_weight: 3 },
    topic_average: { score: 6.7, section_weight: 6 },
    overall_passed: 1,
  },
  introduction: {
    scores: {
      clarity_of_communication: 8,
      confidence_and_tone: 7,
      relevance_of_background: 8,
      conciseness: 9,
    },
    intro_score: 8,
    introduction_passed: 1,
    introduction_feedback:
      "Your introduction was clear, concise, and relevant to an AI backend role, highlighting backend systems and AI integrations effectively. To improve further, briefly include one concrete project outcome or impact to make it more compelling.",
  },
  project: {
    scores: {
      technical_depth: 7,
      ownership_and_impact: 6,
      problem_solving_approach: 7,
      decision_rationale: 6,
      lessons_learned: 4,
    },
    project_score: 6.2,
    project_passed: 1,
    project_feedback:
      "You demonstrated solid understanding of a document ingestion pipeline and scaling challenges, especially around OCR bottlenecks and async design. To improve, emphasize your individual contributions more clearly and reflect on trade-offs or lessons learned.",
  },
  topic_average: {
    scores: {
      conceptual_accuracy: 7.6,
      depth_of_explanation: 6.8,
      real_world_application: 6,
      handling_followups: 6,
    },
    score: 6.7,
  },
  detailed_feedback: {
    strengths: [
      {
        section_or_topic: "Introduction",
        topicId: null,
        feedback:
          "Clear, concise, and relevant introduction aligned well with AI backend development, showing good communication and focus.",
      },
      {
        section_or_topic: "Project",
        topicId: null,
        feedback:
          "Demonstrated good understanding of system design concepts like async processing, queue-based architecture, and handling bottlenecks in OCR pipelines.",
      },
      {
        section_or_topic: "What is AI ?",
        topicId: "1",
        feedback:
          "You clearly explained AI from a systems perspective, correctly emphasizing pipelines, infrastructure, and feedback loops beyond just models.",
      },
      {
        section_or_topic: "What is LLM",
        topicId: "2",
        feedback:
          "Strong explanation of LLM architecture, including Transformers, embeddings, and output layers, showing solid conceptual clarity and structure.",
      },
      {
        section_or_topic: "How Transformers Work?",
        topicId: "3",
        feedback:
          "You accurately described self-attention using query, key, and value vectors, demonstrating good foundational understanding of Transformer mechanics.",
      },
      {
        section_or_topic: "LLM Limitations",
        topicId: "4",
        feedback:
          "You identified key real-world limitations like hallucinations, latency, and cost, showing awareness of production challenges in LLM systems.",
      },
    ],
    areas_of_improvement: [
      {
        section_or_topic: "RAG",
        topicId: "5",
        feedback:
          "You started strong on RAG fundamentals but struggled with dense vs sparse retrieval and context window handling. Focus on clearly differentiating retrieval methods and understanding system behavior when limits are exceeded.",
      },
    ],
  },
};
