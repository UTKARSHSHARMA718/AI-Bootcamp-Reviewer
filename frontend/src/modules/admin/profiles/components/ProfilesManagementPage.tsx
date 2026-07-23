"use client";

import { useMemo, useState } from "react";
import type { TableColumn } from "react-data-table-component";
import { Button } from "@/common/components/Button";
import CommonTable from "@/common/components/DataTable";
import { Input } from "@/common/components/Input";
import CommonModal from "@/common/components/CommonModal";

import { useQueryClient } from "@tanstack/react-query";
import useGetUserProfiles from "../hooks/useGetProfiles";
import useCreateUserProfile from "../hooks/useCreateProfile";
import useUpdateProfile from "../hooks/useUpdateProfiles";
import useDeleteUserProfile from "../hooks/useDeleteProfile";
import { toast } from "react-toastify";
import { Profile } from "../profiles.types";
import useGetEvaluationCriterias from "../hooks/useGetEvaluationCriterias";
import {
  convertToSelectionOption,
  CustomSelect,
  CustomSelectOption,
} from "@/common/components/CustomSelect";
import ConfirmationModal from "@/common/components/ConfirmationModal";
import { getErrorMessage } from "@/common/api/client";

// ---------------- PAGE ----------------

export default function ProfilesManagementPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Profile | null>(null);
  const [isDeleteIdSelected, setIsDeleteIdSelected] = useState("");

  const [form, setForm] = useState({
    title: "",
    evaluationCriteria: {
      label: "",
      value: "",
    },
  });

  const { data, isLoading } = useGetUserProfiles({ page, perPage });
  const { data: evaluationCriterias, isLoading: isLoadingEvaluationCriterias } =
    useGetEvaluationCriterias();

  const createMutation = useCreateUserProfile({
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
      setOpen(false);
      resetForm();
      toast.success(res?.data?.message || "Profile created successfully");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message || "Failed to create profile"));
    },
  });

  const updateMutation = useUpdateProfile({
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["profiles"] });
      setOpen(false);
      resetForm();
      toast.success(res?.data?.message || "Profile updated successfully");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to update profile");
    },
  });

  const { mutate: deleteMutation, isPending: isDeletePending } =
    useDeleteUserProfile({
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: ["profiles"] });
        toast.success(res?.data?.message || "Profile deleted successfully");
        setIsDeleteIdSelected("");
      },
      onError: (err) => {
        toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to delete profile");
      },
    });

  const rows: Profile[] = useMemo(() => {
    return (
      data?.data?.profiles?.map((p) => ({
        id: p.id,
        title: p.title,
        evaluationCriteria: p.evaluationCriteria,
        createdAt: p.createdAt,
      })) || []
    );
  }, [data]);

  const columns: TableColumn<Profile>[] = [
    { name: "Title", selector: (row) => row.title },
    { name: "Evaluation Criteria", selector: (row) => row.evaluationCriteria },
    {
      name: "Created At",
      selector: (row) => {
        if (!row.createdAt) return "-";
        const date = new Date(row.createdAt);
        return Number.isNaN(date.getTime())
          ? row.createdAt
          : date.toLocaleString();
      },
    },
  ];

  const resetForm = () => {
    setEditing(null);
    setForm({
      title: "",
      evaluationCriteria: {
        label: "",
        value: "",
      },
    });
  };

  const openCreate = () => {
    resetForm();
    setOpen(true);
  };

  const openEdit = (row: Profile) => {
    setEditing(row);
    setForm({
      title: row.title,
      evaluationCriteria: {
        label: row.evaluationCriteria,
        value: row.evaluationCriteria,
      },
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;

    if (editing) {
      updateMutation.mutate({
        id: editing.id,
        title: form.title,
        evaluationCriteria: form.evaluationCriteria.value,
      });
    } else {
      createMutation.mutate({
        title: form.title,
        evaluationCriteria: form.evaluationCriteria.value,
      });
    }
  };

  const handleDelete = (row: Profile) => {
    setIsDeleteIdSelected(row.id);
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Profiles Management</h1>
          <p className="text-sm text-gray-500">
            Manage root profiles and sub-profiles
          </p>
        </div>
        <Button onClick={openCreate} className="max-w-36">
          + Add Profile
        </Button>
      </div>

      {/* Table */}
      <CommonTable<Profile>
        title="Profiles"
        data={rows}
        columns={columns}
        loading={isLoading}
        rowActions={[
          { label: "Edit", onClick: openEdit },
          { label: "Delete", onClick: handleDelete },
        ]}
        pagination
        paginationOptions={{
          page,
          perPage,
          totalRows: data?.data?.total || 0,
          onPageChange: setPage,
          onPerPageChange: (newPerPage) => {
            setPerPage(newPerPage);
            setPage(1);
          },
        }}
      />
      <ConfirmationModal
        heading="Delete Topics"
        isOpen={!!isDeleteIdSelected}
        onCancel={() => {
          setIsDeleteIdSelected("");
        }}
        onConfirm={() => {
          deleteMutation({ id: isDeleteIdSelected || "" });
        }}
        loading={isDeletePending}
        description="This action cannot be un-done"
      />

      {/* Modal */}
      <CommonModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit Profile" : "Create Profile"}
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={form.title}
            onChange={(e: any) =>
              setForm((s) => ({ ...s, title: e.target.value }))
            }
          />
          <CustomSelect
            label="Evaluation Criteria"
            options={
              convertToSelectionOption(
                evaluationCriterias?.data.criteria,
                "label",
                "label",
              ) as CustomSelectOption[]
            }
            onChange={(evaluation) => {
              if (evaluation) {
                setForm((s) => ({
                  ...s,
                  evaluationCriteria: evaluation as CustomSelectOption,
                }));
              }
            }}
            value={form.evaluationCriteria}
            isLoading={isLoadingEvaluationCriterias}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editing ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </CommonModal>
    </div>
  );
}
