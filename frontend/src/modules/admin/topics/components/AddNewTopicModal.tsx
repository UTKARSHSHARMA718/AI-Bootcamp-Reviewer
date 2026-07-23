"use client";

import { useState } from "react";
import CommonModal from "@/common/components/CommonModal";
import { Button } from "@/common/components/Button";
import { Input } from "@/common/components/Input";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";

import useAddNewTopic from "../hooks/useAddNewTopic";
import { SYSTEM_MODE } from "@/common/types/system.types";
import useBulkAddTopics from "../hooks/useBulkAddTopics";
import CsvUploadInput from "@/common/components/CsvUploadInput";
import { getErrorMessage } from "@/common/api/client";

/* -------------------------------------------------------------------------- */
/* Schema */
/* -------------------------------------------------------------------------- */

const topicSchema = z.object({
  name: z.string().min(2, "Topic name is required"),
  file: z
    .instanceof(File, {
      message: "Please upload a CSV file",
    })
    .refine((file) => file.size > 0, {
      message: "File cannot be empty",
    })
    .refine(
      (file) =>
        file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv"),
      {
        message: "Only CSV files are allowed",
      },
    )
    .optional(),
});

type TopicFormValues = z.infer<typeof topicSchema>;

/* -------------------------------------------------------------------------- */
/* Component */
/* -------------------------------------------------------------------------- */

export default function AddTopicModal({
  isOpen,
  onClose,
  mode,
}: Readonly<{
  isOpen: boolean;
  onClose: () => void;
  mode: SYSTEM_MODE;
}>) {
  const queryClient = useQueryClient();

  /* ------------------------------- Tab State ------------------------------ */
  const [activeTab, setActiveTab] = useState<"single" | "bulk">("single");

  /* ------------------------------- Form ---------------------------------- */
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    defaultValues: {
      name: "",
    },
  });
  const file = watch("file");

  /* --------------------------- Single Topic ------------------------------- */
  const { mutate: addNewTopic, isPending } = useAddNewTopic({
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Topic added successfully");
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      handleClose();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to add topic");
    },
  });

  const handleAddTopic = (data: TopicFormValues) => {
    addNewTopic({
      title: data.name,
      type: mode,
    });
  };

  /* ---------------------------- Bulk Upload ------------------------------- */
  const { mutate: bulkAddTopics, isPending: isBulkPending } = useBulkAddTopics({
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Topics uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      handleClose();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message || "Bulk upload failed"));
    },
  });

  const handleBulkUpload = () => {
    if(!file) {
      toast.error("Please upload a CSV file");
      return;
    }

    bulkAddTopics({ file: file as File, mode });
  };

  /* ------------------------------- Helpers -------------------------------- */
  const handleClose = () => {
    reset();
    setActiveTab("single");
    onClose();
  };

  const downloadSampleCSV = () => {
    const csvContent = "title\nReact\nNode.js\nSystem Design";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "sample_topics.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* -------------------------------------------------------------------------- */
  /* Render */
  /* -------------------------------------------------------------------------- */

  return (
    <CommonModal isOpen={isOpen} onClose={handleClose} title="Add Topic">
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <Button
          variant={activeTab === "single" ? "primary" : "secondary"}
          onClick={() => setActiveTab("single")}
        >
          Add Single
        </Button>
        <Button
          variant={activeTab === "bulk" ? "primary" : "secondary"}
          onClick={() => setActiveTab("bulk")}
        >
          Bulk Upload
        </Button>
      </div>

      {/* -------------------------- Single Form -------------------------- */}
      {activeTab === "single" && (
        <form onSubmit={handleSubmit(handleAddTopic)} className="space-y-4">
          <Input
            label="Topic Name"
            placeholder="Enter topic name"
            {...register("name")}
            error={errors.name}
          />

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending ? "Adding..." : "Add Topic"}
            </Button>
          </div>
        </form>
      )}

      {/* -------------------------- Bulk Upload -------------------------- */}
      {activeTab === "bulk" && (
        <div className="space-y-4">
          {/* Sample */}
          <div className="text-sm text-gray-500">
            Expected CSV format:
            <pre className="bg-gray-100 p-2 mt-1 rounded">
              {`title
React
Node.js
System Design`}
            </pre>
          </div>

          <Button variant="secondary" onClick={downloadSampleCSV}>
            Download Sample CSV
          </Button>

          {/* File Input */}
          <Controller
            name="file"
            control={control}
            render={({ field }) => (
              <CsvUploadInput
                file={field.value || null}
                setFile={field.onChange}
                error={errors.file}
              />
            )}
          />

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>

            <Button onClick={handleBulkUpload} disabled={isBulkPending}>
              {isBulkPending ? "Uploading..." : "Upload Topics"}
            </Button>
          </div>
        </div>
      )}
    </CommonModal>
  );
}
