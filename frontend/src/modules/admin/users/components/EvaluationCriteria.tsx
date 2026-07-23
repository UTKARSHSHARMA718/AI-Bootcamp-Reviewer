"use client";

import CommonModal from "@/common/components/CommonModal";
import React from "react";

type Criterion = {
  name: string;
  weight: number;
  description: string;
};

type SectionProps = {
  title: string;
  subtitle?: string;
  criteria?: Criterion[];
  formula?: string;
  accentColor?: string;
  badgeLabel?: string;
};

const maxWeight = 9;

const SectionCard: React.FC<SectionProps> = ({
  title,
  subtitle,
  criteria,
  formula,
  accentColor = "#6366f1",
  badgeLabel,
}) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm">
      {/* Card header accent strip */}
      <div className="h-1 w-full" style={{ background: accentColor }} />

      <div className="p-6 space-y-5">
        {/* Title row */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900 leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-gray-400 mt-0.5 font-medium uppercase tracking-wide">
                {subtitle}
              </p>
            )}
          </div>
          {badgeLabel && (
            <span
              className="shrink-0 text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full"
              style={{
                background: `${accentColor}14`,
                color: accentColor,
              }}
            >
              {badgeLabel}
            </span>
          )}
        </div>

        {/* Criteria list */}
        {criteria && (
          <div className="space-y-3">
            {criteria.map((c) => (
              <div key={c.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {c.name}
                  </span>
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: accentColor }}
                  >
                    ×{c.weight}
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {c.description}
                </p>
                {/* Weight bar */}
                <div className="h-1 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(c.weight / maxWeight) * 100}%`,
                      background: accentColor,
                      opacity: 0.6,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Formula pill */}
        {formula && (
          <div className="mt-2 rounded-lg border border-gray-100 bg-gray-50 px-4 py-2.5">
            <p className="text-[11px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
              Formula
            </p>
            <code className="text-xs text-gray-600 font-mono leading-relaxed break-all">
              {formula}
            </code>
          </div>
        )}
      </div>
    </div>
  );
};

const VerdictTable = () => {
  const rows = [
    {
      score: "8.5 – 10.0",
      verdict: "Strong hire",
      color: "#16a34a",
      bg: "#f0fdf4",
      dot: "#22c55e",
    },
    {
      score: "7.0 – 8.4",
      verdict: "Hire",
      color: "#15803d",
      bg: "#f0fdf4",
      dot: "#86efac",
    },
    {
      score: "5.5 – 6.9",
      verdict: "Maybe — second round",
      color: "#b45309",
      bg: "#fffbeb",
      dot: "#fcd34d",
    },
    {
      score: "Below 5.5",
      verdict: "No hire",
      color: "#b91c1c",
      bg: "#fef2f2",
      dot: "#fca5a5",
    },
  ];

  return (
    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm">
      <div className="h-1 w-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-400" />
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-gray-900 leading-snug">
              Verdict bands
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 font-medium uppercase tracking-wide">
              Score → hiring decision
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {rows.map((row) => (
            <div
              key={row.score}
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{ background: row.bg }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: row.dot }}
                />
                <span className="text-sm font-mono font-medium text-gray-500">
                  {row.score}
                </span>
              </div>
              <span
                className="text-sm font-semibold"
                style={{ color: row.color }}
              >
                {row.verdict}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FinalScoreCard = () => {
  const weights = [
    { label: "Introduction", short: "10%", flex: 1, color: "#a78bfa" },
    { label: "Project deep dive", short: "30%", flex: 3, color: "#818cf8" },
    { label: "Topic modules", short: "60%", flex: 6, color: "#6366f1" },
  ];

  return (
    <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm">
      <div className="h-1 w-full bg-indigo-500" />
      <div className="p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900 leading-snug">
            Final score calculation
          </h2>
          <p className="text-xs text-gray-400 mt-0.5 font-medium uppercase tracking-wide">
            Weighted average across sections
          </p>
        </div>

        {/* Visual weight bar */}
        <div>
          <div className="flex rounded-lg overflow-hidden h-7">
            {weights.map((w) => (
              <div
                key={w.label}
                className="flex items-center justify-center"
                style={{
                  flex: w.flex,
                  background: w.color,
                }}
              >
                <span className="text-[10px] font-bold text-white/90 tracking-wide">
                  {w.short}
                </span>
              </div>
            ))}
          </div>
          <div className="flex mt-2 gap-4 flex-wrap">
            {weights.map((w) => (
              <div key={w.label} className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-sm"
                  style={{ background: w.color }}
                />
                <span className="text-[11px] text-gray-500">{w.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Formula */}
        <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-2.5">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
            Formula
          </p>
          <code className="text-xs text-gray-600 font-mono">
            Final = (intro×1 + project×3 + topic_avg×6) / 10
          </code>
        </div>

        <p className="text-xs text-gray-400 leading-relaxed">
          Topics carry the most weight (60%), followed by project depth (30%),
          and introduction (10%).
        </p>
      </div>
    </div>
  );
};

const EvaluationCriteria = ({
  onClose,
  isOpen,
}: {
  onClose: () => void;
  isOpen: boolean;
}) => {
  return (
    <CommonModal
      isOpen={isOpen}
      title="Interview evaluation structure"
      onClose={onClose}
      className="w-full max-w-6xl bg-blue-950!"
      headerClassName="text-white! font-bold!"
      titleClassName="text-xl!"
      width="800px"
      isHideCloseButton
    >
      <div className="max-h-[85vh] overflow-y-auto">
        <div className="w-full px-4 sm:px-6 py-4 space-y-6">
          {/* Header */}
          <div className="pb-1 border-b border-gray-100">
            <p className="text-md text-gray-100">
              Three sections, each contributing to the final candidate score.
            </p>
          </div>

          {/* Section cards */}
          <div className="flex flex-col gap-4">
            <SectionCard
              title="1. Introduction — out of 10"
              subtitle="Soft skills & communication"
              badgeLabel="10% weight"
              accentColor="#a78bfa"
              criteria={[
                {
                  name: "Clarity of communication",
                  weight: 9,
                  description: "Clear sentences, minimal filler words",
                },
                {
                  name: "Confidence & tone",
                  weight: 7,
                  description: "Steady and natural delivery",
                },
                {
                  name: "Relevance of background",
                  weight: 8,
                  description: "Aligned with the role",
                },
                {
                  name: "Conciseness",
                  weight: 6,
                  description: "Under 2 minutes, no rambling",
                },
              ]}
              formula="(clarity×9 + confidence×7 + relevance×8 + conciseness×6) / 30"
            />

            <SectionCard
              title="2. Project deep dive — out of 10"
              subtitle="Depth, ownership & decision-making"
              badgeLabel="30% weight"
              accentColor="#818cf8"
              criteria={[
                {
                  name: "Technical depth",
                  weight: 9,
                  description: "Strong understanding beyond surface level",
                },
                {
                  name: "Ownership & impact",
                  weight: 9,
                  description: "Clear individual contributions",
                },
                {
                  name: "Problem-solving",
                  weight: 8,
                  description: "Handling challenges effectively",
                },
                {
                  name: "Decision rationale",
                  weight: 7,
                  description: "Why choices were made",
                },
                {
                  name: "Lessons learned",
                  weight: 5,
                  description: "Reflection on mistakes and growth",
                },
              ]}
              formula="(depth×9 + ownership×9 + problem_solving×8 + rationale×7 + lessons×5) / 38"
            />

            <SectionCard
              title="3. Topic modules — out of 10 each"
              subtitle="Technical evaluation per topic"
              badgeLabel="60% weight"
              accentColor="#6366f1"
              criteria={[
                {
                  name: "Conceptual accuracy",
                  weight: 9,
                  description: "Technically correct understanding",
                },
                {
                  name: "Depth of explanation",
                  weight: 8,
                  description: "Thorough vs surface-level answers",
                },
                {
                  name: "Real-world application",
                  weight: 7,
                  description: "Connection to practical usage",
                },
                {
                  name: "Handling follow-ups",
                  weight: 6,
                  description: "Ability to go deeper",
                },
              ]}
              formula="Per-topic = (accuracy×9 + depth×8 + application×7 + followup×6) / 30"
            />

            <FinalScoreCard />
            <VerdictTable />
          </div>
        </div>
      </div>
    </CommonModal>
  );
};

export default EvaluationCriteria;
