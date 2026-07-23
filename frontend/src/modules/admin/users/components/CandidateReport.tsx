"use client";

import { Accordion } from "@/common/components/Accordian";
import {
  FaTableList,
  FaUser,
  FaDiagramProject,
  FaLayerGroup,
  FaCommentDots,
  FaCircleCheck,
  FaStar,
  FaArrowTrendUp,
  FaCheck,
  FaCircleArrowRight,
} from "react-icons/fa6";
import { FiAlertTriangle } from "react-icons/fi";

interface Props {
  data: ReportData;
  isCandidateView?: boolean;
}

export default function AiTrainingReport({
  data,
  isCandidateView,
}: Readonly<Props>) {
  const {
    final_score,
    verdict,
    scorecard,
    introduction,
    project,
    topic_average,
    detailed_feedback,
  } = data;

  const scorecardData = [
    {
      section: "Introduction",
      score: scorecard.introduction.score,
      weight: scorecard.introduction.section_weight,
    },
    {
      section: "Project Deep Dive",
      score: scorecard.project_deep_dive.score,
      weight: scorecard.project_deep_dive.section_weight,
    },
    {
      section: "Topic Average",
      score: scorecard.topic_average.score,
      weight: scorecard.topic_average.section_weight,
    },
  ];

  const mapScores = (scores: Record<string, number>) =>
    Object.entries(scores).map(([key, value]) => ({
      criterion: key.replaceAll("_", " "),
      score: value,
    }));

  const getComputedStyles = () => {
    if (final_score >= 8) return "#34d399";
    else if (final_score >= 5) return "#fbbf24";
    else return "#f87171";
  };

  /* ─── Candidate View ────────────────────────────────────────────── */
  if (isCandidateView) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 shadow-xl shadow-black/40 max-h-125 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20">
            <FiAlertTriangle className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-100">
              Areas of Improvement
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Key observations and suggestions
            </p>
          </div>
        </div>

        {/* Items */}
        <ul className="mt-4 space-y-2.5">
          {detailed_feedback?.areas_of_improvement?.map((item) => (
            <li
              key={item?.feedback}
              className="flex items-start gap-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-3.5 transition-colors"
            >
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <p className="text-sm leading-relaxed text-zinc-300">
                {item.feedback}
              </p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  /* ─── Full Report View ──────────────────────────────────────────── */
  return (
    <Accordion
      hideBtn
      className="p-0! border-0!"
      btnClassName="p-0!"
      childClassName="p-0!"
      header={
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-4 flex justify-between items-center shadow-lg shadow-black/30">
          {/* Verdict badge */}
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Verdict
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <FaCircleCheck size={10} className="text-emerald-400" />
              {verdict}
            </span>
          </div>

          {/* Score ring */}
          <div className="relative flex flex-col items-center justify-center w-16 h-16">
            {/* Decorative ring */}
            <svg
              className="absolute inset-0 w-full h-full -rotate-90"
              viewBox="0 0 64 64"
            >
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="#27272a"
                strokeWidth="4"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke={getComputedStyles()}
                strokeWidth="4"
                strokeDasharray={`${(final_score / 10) * 175.9} 175.9`}
                strokeLinecap="round"
              />
            </svg>
            <span className="text-lg font-bold text-zinc-100 leading-none z-10">
              {final_score}
            </span>
            <span className="text-[9px] text-zinc-500 z-10">/ 10</span>
          </div>
        </div>
      }
    >
      <div className="space-y-4 bg-transparent overflow-y-auto max-h-200 pt-1">
        {/* Scorecard */}
        <SectionCard
          title="Scorecard"
          icon={<FaTableList />}
          iconClass="bg-violet-500/10 text-violet-400 border border-violet-500/20"
        >
          <ReportTable
            columns={[
              { key: "section", label: "Section" },
              {
                key: "score",
                label: "Score",
                render: (row) => <ScoreChip score={row.score} />,
              },
              {
                key: "weight",
                label: "Weight",
                render: (row) => (
                  <span className="text-xs text-zinc-400 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded-full font-mono">
                    {row.weight}
                  </span>
                ),
              },
            ]}
            data={scorecardData}
          />
        </SectionCard>

        {/* Introduction */}
        <SectionCard
          title="Section 1 — Introduction"
          icon={<FaUser />}
          iconClass="bg-teal-500/10 text-teal-400 border border-teal-500/20"
        >
          <ReportTable
            columns={[
              {
                key: "criterion",
                label: "Criterion",
                render: (row) => (
                  <span className="capitalize text-zinc-300">
                    {row.criterion}
                  </span>
                ),
              },
              {
                key: "score",
                label: "Score",
                render: (row) => <ScoreChip score={row.score} />,
              },
            ]}
            data={mapScores(introduction.scores)}
          />
        </SectionCard>

        {/* Project Deep Dive */}
        <SectionCard
          title="Section 2 — Project Deep Dive"
          icon={<FaDiagramProject />}
          iconClass="bg-blue-500/10 text-blue-400 border border-blue-500/20"
        >
          <ReportTable
            columns={[
              {
                key: "criterion",
                label: "Criterion",
                render: (row) => (
                  <span className="capitalize text-zinc-300">
                    {row.criterion}
                  </span>
                ),
              },
              {
                key: "score",
                label: "Score",
                render: (row) => <ScoreChip score={row.score} />,
              },
            ]}
            data={mapScores(project.scores)}
          />
        </SectionCard>

        {/* Topic Modules */}
        <SectionCard
          title="Section 3 — Topic Modules"
          icon={<FaLayerGroup />}
          iconClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        >
          <ReportTable
            columns={[
              {
                key: "criterion",
                label: "Criterion",
                render: (row) => (
                  <span className="capitalize text-zinc-300">
                    {row.criterion}
                  </span>
                ),
              },
              {
                key: "score",
                label: "Score",
                render: (row) => <ScoreChip score={row.score} />,
              },
            ]}
            data={mapScores(topic_average.scores)}
          />
        </SectionCard>

        {/* Detailed Feedback */}
        <SectionCard
          title="Detailed Feedback"
          icon={<FaCommentDots />}
          iconClass="bg-orange-500/10 text-orange-400 border border-orange-500/20"
        >
          <div className="space-y-5">
            {/* Strengths */}
            <div>
              <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-3">
                <FaStar size={10} className="text-emerald-400" />
                Strengths
              </h3>
              {detailed_feedback.strengths?.length ? (
                <div className="space-y-2">
                  {detailed_feedback.strengths.map((item) => (
                    <div
                      key={item?.feedback}
                      className="flex items-start gap-3 text-sm text-zinc-300 bg-zinc-900 border border-zinc-800 border-l-emerald-500 border-l-2 rounded-lg px-3.5 py-3 leading-relaxed hover:border-zinc-700 transition-colors"
                    >
                      <FaCheck
                        size={11}
                        className="text-emerald-400 mt-0.5 shrink-0"
                      />
                      {item.feedback}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-zinc-600">No strengths available.</p>
              )}
            </div>

            {/* Areas of Improvement */}
            <div>
              <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-3">
                <FaArrowTrendUp size={10} className="text-orange-400" />
                Areas of Improvement
              </h3>
              <div className="space-y-2">
                {detailed_feedback.areas_of_improvement.map((item) => (
                  <div
                    key={`${item.section_or_topic}-${item.topicId}`}
                    className="flex items-start gap-3 text-sm text-zinc-300 bg-zinc-900 border border-zinc-800 border-l-orange-500 border-l-2 rounded-lg px-3.5 py-3 leading-relaxed hover:border-zinc-700 transition-colors"
                  >
                    <FaCircleArrowRight
                      size={11}
                      className="text-orange-400 mt-0.5 shrink-0"
                    />
                    {item.feedback}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>
    </Accordion>
  );
}

/* ─── ScoreChip ─────────────────────────────────────────────────────── */
function ScoreChip({ score }: Readonly<{ score: number }>) {
  let cls = "";
  if (score >= 8) {
    cls = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25";
  } else if (score >= 5) {
    cls = "bg-amber-500/10 text-amber-400 border border-amber-500/25";
  } else {
    cls = "bg-red-500/10 text-red-400 border border-red-500/25";
  }

  return (
    <span
      className={`inline-flex items-center text-xs font-semibold font-mono px-2.5 py-0.5 rounded-full ${cls}`}
    >
      {score} / 10
    </span>
  );
}

/* ─── SectionCard ────────────────────────────────────────────────────── */
export function SectionCard({
  title,
  icon,
  iconClass,
  children,
}: Readonly<{
  title: string;
  icon: React.ReactNode;
  iconClass?: string;
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-5 space-y-4 shadow-md shadow-black/20">
      <h2 className="flex items-center gap-2.5 text-sm font-semibold text-zinc-200">
        <span
          className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs ${iconClass}`}
        >
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </div>
  );
}

/* ─── ReportTable ────────────────────────────────────────────────────── */
type Column<T> = {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
};

interface Props2<T> {
  columns: Column<T>[];
  data: T[];
}

export function ReportTable<T>({ columns, data }: Readonly<Props2<T>>) {
  return (
    <div className="overflow-x-auto border border-zinc-800 rounded-xl">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900/60">
            {columns.map((col) => (
              <th
                key={col.label}
                className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-widest text-zinc-500"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row: any, i: number) => (
            <tr
              key={row?.id ?? i}
              className="border-t border-zinc-800/60 hover:bg-zinc-900/40 transition-colors"
            >
              {columns.map((col) => (
                <td key={col.label} className="px-4 py-3 text-zinc-300">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Types ──────────────────────────────────────────────────────────── */
export interface ScoreItem {
  score: number;
  section_weight?: number;
}

export interface SectionScores {
  [key: string]: number;
}

export interface DetailedFeedbackItem {
  section_or_topic: string;
  topicId: string | null;
  feedback: string;
}

export interface ReportData {
  candidate_name: string;
  final_score: number;
  verdict: string;

  scorecard: {
    introduction: ScoreItem;
    project_deep_dive: ScoreItem;
    topic_average: ScoreItem;
    overall_passed: number;
  };

  introduction: {
    scores: SectionScores;
    intro_score: number;
  };

  project: {
    scores: SectionScores;
    project_score: number;
  };

  topic_average: {
    scores: SectionScores;
    score: number;
  };

  detailed_feedback: {
    strengths: DetailedFeedbackItem[];
    areas_of_improvement: DetailedFeedbackItem[];
  };
}
