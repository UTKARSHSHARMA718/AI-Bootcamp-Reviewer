"use client";

import { SYSTEM_MODE } from "@/common/types/system.types";
import useGetTopics from "@/modules/candidate/sessionForm/hooks/useGetTopics";
import { useState } from "react";
import TopicsTable from "./TopicsTable";
import AddTopicModal from "./AddNewTopicModal";
import ConfirmationModal from "@/common/components/ConfirmationModal";
import useDeleteTopic from "../hooks/useDeleteTopic";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { Topic } from "@/modules/candidate/sessionForm/sessions.types";
import { getErrorMessage } from "@/common/api/client";

const TopicsListing = ({ mode }: { mode: SYSTEM_MODE }) => {
  const [pagination, setPagination] = useState({
    page: 1,
    perPage: 10,
  });
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<Topic[]>([]);

  const { isLoading, data } = useGetTopics({
    page: pagination.page,
    perPage: pagination.perPage,
    mode: mode,
  });
  const { isPending, mutate: deleteTopic } = useDeleteTopic({
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Topic deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      setIsDeleteModalOpen(false);
      setSelectedTopics([]);
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(err?.response?.data?.message) ||
          "Failed to delete topic",
      );
    },
  });

  return (
    <div className="p-4">
      <TopicsTable
        loading={isLoading}
        data={data?.data?.topics || []}
        page={pagination.page}
        perPage={pagination.perPage}
        total={data?.data?.total || 0}
        onPageChange={(page) => {
          setPagination({ ...pagination, page });
        }}
        onPerPageChange={(newPerPage, page) =>
          setPagination({ ...pagination, perPage: newPerPage, page })
        }
        onAddTopic={() => setIsAddModalOpen(true)}
        onBulkDelete={() => setIsDeleteModalOpen(true)}
        onSelectedRowsChange={(state) => {
            setSelectedTopics(state);
        }}
        selectedRows={selectedTopics}
      />
      <AddTopicModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        mode={mode}
      />
      <ConfirmationModal
        heading="Delete Topics"
        description="This operation cannot be undone."
        loading={isPending}
        onConfirm={() => {
          if (selectedTopics.length) {
            deleteTopic({ topicIds: selectedTopics.map((t) => t.id) });
          }
        }}
        onCancel={() => setIsDeleteModalOpen(false)}
        isOpen={isDeleteModalOpen}
      />
    </div>
  );
};

export default TopicsListing;
