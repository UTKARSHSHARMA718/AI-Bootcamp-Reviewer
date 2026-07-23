"use client";

import { useState } from "react";
import { Report } from "../users.type";
import { Markdown } from "@/common/components/Markdown";
import {
  FiCheckSquare,
  FiChevronDown,
  FiChevronUp,
  FiFileText,
  FiMessageSquare,
} from "react-icons/fi";

interface Props {
  report: Report | null;
}

const SessionReportDetails: React.FC<Props> = ({ report }) => {
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(
    {},
  );

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-14 text-zinc-600">
        <FiFileText className="w-8 h-8 opacity-40" />
        <p className="text-sm">Report not generated yet.</p>
      </div>
    );
  }

  const passCount = report.topicEvaluations.filter((t) => t.passed).length;
  const failCount = report.topicEvaluations.length - passCount;

  const toggleExpand = (topicId: string) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicId]: !prev[topicId],
    }));
  };

  return (
    <div className="space-y-5">
      {/* Overall Result + Summary row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Overall Result pill */}
        <div className="flex items-center gap-3 flex-1 min-w-0 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 shrink-0">
            Overall Result
          </p>
          <span
            className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide border ${
              report.overAllResult
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                : "bg-red-500/10 text-red-400 border-red-500/25"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                report.overAllResult ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
            {report.overAllResult ? "PASSED" : "FAILED"}
          </span>
        </div>

        {/* Pass / Fail counts */}
        <div className="flex gap-2.5">
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3.5 py-2.5 rounded-xl text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {passCount} Passed
          </div>
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-3.5 py-2.5 rounded-xl text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            {failCount} Failed
          </div>
        </div>
      </div>

      {/* Overall Feedback */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
          <FiMessageSquare className="w-2.75 h-2.75 text-zinc-500" />
          Overall Feedback
        </h3>
        <div className="text-sm text-zinc-300 leading-relaxed break-words whitespace-pre-line border-t border-zinc-800 pt-3">
          <Markdown>
            {report?.overAllFeedback || "No feedback available."}
          </Markdown>
        </div>
      </div>

      {/* Topic Evaluations */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
          <FiCheckSquare className="w-2.75 h-2.75 text-zinc-500" />
          Topic Evaluations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {report.topicEvaluations.map((topic) => {
            const expanded = expandedTopics[topic.topicId];
            const isLong = topic.topicFeedback?.length > 180;

            return (
              <div
                key={topic.topicId}
                className={`rounded-xl border bg-zinc-950 p-4 transition-all duration-150 hover:border-zinc-700 border-zinc-800`}
              >
                {/* Topic header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Colored left indicator */}
                    <span
                      className={`shrink-0 w-1 h-4 rounded-full mt-0.5 ${
                        topic.passed ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span className="font-semibold text-zinc-200 text-sm truncate max-w-48">
                      {topic.title}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${
                      topic.passed
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                        : "bg-red-500/10 text-red-400 border-red-500/25"
                    }`}
                  >
                    {topic.passed ? "PASS" : "FAIL"}
                  </span>
                </div>

                {/* Feedback */}
                <div className="mt-3 text-xs text-zinc-400 leading-relaxed break-words whitespace-pre-line border-t border-zinc-800 pt-3">
                  <p className={expanded ? "" : "line-clamp-3"}>
                    {topic.topicFeedback}
                  </p>

                  {isLong && (
                    <button
                      onClick={() => toggleExpand(topic.topicId)}
                      className="mt-2 text-[11px] font-semibold text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
                    >
                      {expanded ? (
                        <>
                          <FiChevronUp className="w-[10px] h-[10px]" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <FiChevronDown className="w-[10px] h-[10px] rotate-180" />
                          Read More
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SessionReportDetails;
