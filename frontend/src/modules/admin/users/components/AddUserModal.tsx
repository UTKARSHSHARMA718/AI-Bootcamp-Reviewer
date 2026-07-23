"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import CommonModal from "@/common/components/CommonModal";
import { Button } from "@/common/components/Button";
import { Input } from "@/common/components/Input";
import {
  CustomSelect,
  CustomSelectOption,
} from "@/common/components/CustomSelect";

import useAddUser from "../hooks/useAddUser";

import { SYSTEM_MODE } from "@/common/types/system.types";
import { User } from "../users.type";
import { LoginFormValues, loginSchema } from "../schema/auth.schema";
import useEditUser from "../hooks/useEditUser";
import useGetUserProfiles from "../../profiles/hooks/useGetProfiles";
import { getErrorMessage } from "@/common/api/client";

/* =======================================================
   Props
======================================================= */

interface Props {
  isOpen: boolean;
  onClose: () => void;

  /**
   * If user is passed -> Edit Mode
   * If null -> Add Mode
   */
  user?: User | null;

  /**
   * Optional update handler
   * Pass this from parent for edit API call
   */
  onUpdateUser?: (userId: string, payload: User) => Promise<void> | void;
}

/* =======================================================
   Component
======================================================= */

export default function AddUserModal({
  isOpen,
  onClose,
  user = null,
}: Readonly<Props>) {
  const queryClient = useQueryClient();

  const isEditMode = !!user;

  /* --------------------------------------------------- */
  /* Add User API */
  /* --------------------------------------------------- */
  const { mutate: addUser, isPending: isAddingUser } = useAddUser({
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      toast.success(data.data?.message || "User added successfully");
      onClose();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to add user");
    },
  });
  const { mutate: editUser, isPending: isEditingUser } = useEditUser({
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      toast.success(data.data?.message || "User updated successfully");
      onClose();
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to edit user");
    },
  });

  /* --------------------------------------------------- */
  /* Profiles API */
  /* --------------------------------------------------- */
  const { data: userProfiles } = useGetUserProfiles({
    page: 1,
    perPage: 100,
  });

  /* --------------------------------------------------- */
  /* Form */
  /* --------------------------------------------------- */
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      name: "",
      email: "",
      profileIds: [],
      yearOfExperience: 1,
      modes: [],
    },
  });

  /* --------------------------------------------------- */
  /* Fill form in Edit mode */
  /* --------------------------------------------------- */
  useEffect(() => {
    if (isOpen && user) {
      reset({
        name: user.name || "",
        email: user.email || "",
        profileIds: user.userProfiles.map((up) => up.profile.id) || [],
        yearOfExperience: user.yoe || 1,
        modes: user.modes || [],
      });
    }

    if (isOpen && !user) {
      reset({
        name: "",
        email: "",
        profileIds: [],
        yearOfExperience: 1,
        modes: [],
      });
    }
  }, [user, isOpen, reset]);

  /* --------------------------------------------------- */
  /* Options */
  /* --------------------------------------------------- */
  const profileOptions =
    userProfiles?.data?.profiles?.map((profile) => ({
      label: profile.title,
      value: profile.id,
    })) ?? [];

  const selectedProfile = watch("profileIds");

  /* --------------------------------------------------- */
  /* Submit */
  /* --------------------------------------------------- */
  const onSubmit = async (data: LoginFormValues) => {
    const payload = {
      name: data.name,
      email: data.email,
      profileIds: data.profileIds,
      yoe: data.yearOfExperience,
      modes: data.modes,
    };

    /* ---------------- Add ---------------- */
    if (!isEditMode) {
      addUser(payload);
      return;
    }

    /* ---------------- Edit ---------------- */
    editUser({ userId: user.id, ...payload });
  };

  const isLoading = isAddingUser || isEditingUser;

  const getState = () => {
    if (isLoading) {
      if (isEditMode) {
        return "Saving...";
      }
      return "Adding...";
    }

    if (isEditMode) {
      return "Save Changes";
    }

    return "Add User";
  };
  /* =================================================== */
  /* UI */
  /* =================================================== */

  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit User" : "Add User"}
      width="600px"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <Input
          label="Name"
          placeholder="Name"
          {...register("name")}
          error={errors.name}
        />

        {/* Email */}
        <Input
          label="Email"
          placeholder="Email"
          {...register("email")}
          error={errors.email}
        />

        {/* Profile */}
        {profileOptions.length > 0 && (
          <CustomSelect
            isMulti
            label="Profile"
            options={profileOptions}
            value={selectedProfile.map((id) => {
              const profile = profileOptions.find(
                (option) => option.value === id,
              );
              return profile || { label: id, value: id };
            })}
            onChange={(value) => {
              setValue(
                "profileIds",
                (value as CustomSelectOption[]).map((v) => v.value),
              );
            }}
            error={errors.profileIds?.message}
          />
        )}

        {/* Modes */}
        <CustomSelect
          isMulti
          label="Select Mode"
          placeholder="Choose mode"
          value={(watch("modes") || []).map((mode) => {
            return {
              label: mode,
              value: mode,
            };
          })}
          onChange={(values) =>
            setValue(
              "modes",
              (values as any)?.map((v: any) => v.value),
            )
          }
          error={errors.modes?.message}
          options={[
            {
              label: "AI Training",
              value: SYSTEM_MODE.AI_TRAINING,
            },
            {
              label: "Bootcamp",
              value: SYSTEM_MODE.BOOTCAMP,
            },
          ]}
        />

        {/* YOE */}
        <Input
          label="Year of Experience"
          type="number"
          placeholder="Years of Experience"
          {...register("yearOfExperience", {
            valueAsNumber: true,
          })}
          error={errors.yearOfExperience}
        />

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={isLoading}>
            {getState()}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
}
