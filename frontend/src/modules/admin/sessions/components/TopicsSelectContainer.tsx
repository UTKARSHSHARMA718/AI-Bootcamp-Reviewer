"use client";

import useGetTopics from "@/modules/candidate/sessionForm/hooks/useGetTopics";
import { TopicSelector } from "./TopicsSelect";
import { useEffect, useState } from "react";
import { Topic } from "@/modules/candidate/sessionForm/sessions.types";
import { SYSTEM_MODE } from "@/common/types/system.types";

export default function TopicsContainer({
  mode,
  onSelect,
  onSelectEntireSet,
  error,
}: Readonly<{
  mode: SYSTEM_MODE;
  onSelect: (selectedIds: string[]) => void;
  onSelectEntireSet: (val: boolean) => void;
  error?: string;
}>) {
  const [page, setPage] = useState(1);
  const [topicsList, setTopicsList] = useState<Topic[]>([]);

  const { data, isLoading } = useGetTopics({
    page,
    perPage: 50,
    mode,
  });

  const hasMore = Boolean(data?.data?.hasMore);

  // Reset on mode change
  useEffect(() => {
    setTopicsList([]);
    setPage(1);
  }, [mode]);

  // Append topics safely
  useEffect(() => {
    if (!data?.data?.topics) return;

    setTopicsList(
      (prev) =>
        page === 1
          ? data.data.topics // replace on first page
          : [...prev, ...data.data.topics], // append on scroll
    );
  }, [data?.data?.topics, page]);

  return (
    <TopicSelector
      error={error}
      topics={topicsList}
      hasMore={hasMore}
      isLoading={isLoading}
      loadMore={() => setPage((prev) => prev + 1)}
      onSelect={onSelect}
      onSelectEntireSet={onSelectEntireSet}
    />
  );
}
