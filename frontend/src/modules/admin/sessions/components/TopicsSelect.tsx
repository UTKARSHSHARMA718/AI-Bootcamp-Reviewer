"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { FiCheck, FiLoader } from "react-icons/fi";

export interface Topic {
  id: string;
  title: string;
}

interface TopicSelectorProps {
  topics: Topic[];
  hasMore: boolean;
  loadMore: () => void;
  isLoading?: boolean;
  onSelect: (selectedIds: string[]) => void;
  onSelectEntireSet: (value: boolean) => void;
  className?: string;
  error?: string;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({
  topics,
  hasMore,
  loadMore,
  isLoading,
  onSelect,
  onSelectEntireSet,
  className,
  error,
}) => {
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];

      if (target.isIntersecting && hasMore && !isLoading) {
        loadMore();
      }
    },
    [hasMore, isLoading, loadMore],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      threshold: 1,
    });

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [handleObserver]);

  useEffect(() => {
    onSelect(Array.from(selectedTopics));
  }, [selectedTopics]);

  const toggleTopic = (id: string) => {
    if (selectAll) return;

    setSelectedTopics((prev) => {
      const updated = new Set(prev);

      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }

      return updated;
    });
  };

  const handleSelectAll = (value: boolean) => {
    setSelectAll(value);
    setSelectedTopics(new Set());
    onSelectEntireSet(value);
  };

  const selectedCount = selectedTopics.size;
  const totalCount = topics.length;

  const getCountBadge = () => {
    if (selectAll) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
          <FiCheck className="h-3 w-3" />
          All selected
        </span>
      );
    }

    if (selectedCount > 0) {
      return (
        <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">
          {selectedCount} selected
        </span>
      );
    }

    return <span className="text-xs text-slate-400">{totalCount} topics</span>;
  };

  const getScrollIndicator = () => {
    if (isLoading) {
      return (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FiLoader className="h-3.5 w-3.5 animate-spin" />
          Loading more…
        </div>
      );
    }

    if (hasMore) {
      return (
        <span className="text-xs tracking-wide text-slate-300">
          ↓ scroll for more
        </span>
      );
    }

    if (topics.length > 0) {
      return <span className="text-xs text-slate-300">All topics loaded</span>;
    }

    return null;
  };

  return (
    <div className={`overflow-hidden rounded-xl ${className ?? ""}`}>
      {/* Label above */}
      <p className="mb-2 text-sm font-medium text-slate-700">Topics</p>

      {/* Main container */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          {/* Select all toggle */}
          <label className="group flex cursor-pointer select-none items-center gap-2.5">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={selectAll}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="peer sr-only"
              />

              <div
                className={`
                  flex h-4 w-4 items-center justify-center rounded border-2 transition-all duration-150
                  ${
                    selectAll
                      ? "border-indigo-500 bg-indigo-500"
                      : "border-slate-300 bg-white group-hover:border-indigo-400"
                  }
                `}
              >
                {selectAll && <FiCheck className="h-2.5 w-2.5 text-white" />}
              </div>
            </div>
            <span className="text-xs font-medium text-slate-600 transition-colors group-hover:text-slate-800">
              Select entire topic set
            </span>
          </label>

          {/* Count badge */}
          <div className="flex items-center gap-1.5">{getCountBadge()}</div>
        </div>

        {/* Chips area */}
        <div className="scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent flex max-h-[260px] flex-wrap gap-2 overflow-y-auto p-3">
          {topics.map((topic) => {
            const isSelected = selectedTopics.has(topic.id);

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleTopic(topic.id)}
                disabled={selectAll}
                className={`
                  inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium leading-none transition-all duration-150
                  ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-500 text-white shadow-sm shadow-indigo-200"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                  }
                  ${
                    selectAll
                      ? "cursor-not-allowed opacity-40"
                      : "cursor-pointer"
                  }
                `}
              >
                {isSelected && <FiCheck className="h-3 w-3 shrink-0" />}
                {topic.title}
              </button>
            );
          })}

          {/* Infinite scroll observer */}
          <div
            ref={observerRef}
            className="flex w-full items-center justify-center py-2"
          >
            {getScrollIndicator()}
          </div>
        </div>

        {/* Footer */}
        {selectedCount > 0 && !selectAll && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2">
            <span className="text-xs text-slate-500">
              {selectedCount} of {totalCount} selected
            </span>

            <button
              type="button"
              onClick={() => setSelectedTopics(new Set())}
              className="text-xs font-medium text-slate-400 transition-colors hover:text-rose-500"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {!!error && <span className="p-2 text-sm text-red-500">{error}</span>}
    </div>
  );
};
