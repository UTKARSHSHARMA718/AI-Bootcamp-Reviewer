"use client";

import { useMemo, useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/common/components/Button";
import {
  CustomSelect,
  CustomSelectOption,
  convertToSelectionOption,
} from "@/common/components/CustomSelect";
import Loader from "@/common/components/Loader";
import ErrorCard from "@/common/components/ErrorCard";
import useGetUsers from "../../users/hooks/useGetUsers";
import { SYSTEM_MODE } from "@/common/types/system.types";
import useCreateSession from "@/modules/candidate/sessionForm/hooks/useCreateSession";
import { toast } from "react-toastify";
import TopicsContainer from "./TopicsSelectContainer";
import { FiCheck, FiFileText, FiList, FiSliders, FiUser } from "react-icons/fi";
import { getErrorMessage } from "@/common/api/client";

const selectSchema = z
  .object({
    label: z.string(),
    value: z.string(),
  })
  .nullable();

const schema = z
  .object({
    user: selectSchema,
    profile: selectSchema,
    mode: selectSchema,
    topics: z.object({
      items: z.array(z.string()),
      isSelectAll: z.boolean(),
    }),
  })
  .refine(
    (data) => {
      return data.topics.isSelectAll || data.topics.items.length > 0;
    },
    {
      message: "Select at least one topic or choose 'Select entire set'",
      path: ["topics"], // attach error to topics field
    },
  );

type FormValues = z.infer<typeof schema>;

const CreateSessionPage = () => {
  const {
    control,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const selectedUser = watch("user");
  const selectedMode = watch("mode");

  const [userPagination, setUserPagination] = useState({
    page: 1,
    perPage: 50,
  });
  const [userOptions, setUserOptions] = useState<CustomSelectOption[]>([]);
  const [hasMoreUsers, setHasMoreUsers] = useState(true);

  const {
    data: usersData,
    isLoading: usersLoading,
    error: usersError,
  } = useGetUsers(userPagination);

  const resetFormValues = () => {
    reset({
      mode: null,
      profile: null,
      topics: { items: [], isSelectAll: false },
      user: null,
    });
  };

  const { mutate: createSession, isPending: isCreatingSession } =
    useCreateSession({
      onSuccess: (data) => {
        toast.success(data?.message || "Session created successfully");
        resetFormValues();
      },
      onError: (error) => {
        toast.error(
          getErrorMessage(error?.response?.data?.message) || "Failed to create session",
        );
      },
    });

  useEffect(() => {
    const users = usersData?.data?.users || [];
    const newOptions = convertToSelectionOption(
      users,
      "name",
      "id",
    ) as CustomSelectOption[];
    setUserOptions((prev) => {
      const existing = new Set(prev.map((p) => p.value));
      const filtered = newOptions.filter((n) => !existing.has(n.value));
      return [...prev, ...filtered];
    });
    if (users.length < userPagination.perPage) setHasMoreUsers(false);
  }, [usersData]);

  useEffect(() => {
    reset((prev) => ({ ...prev, topics: { items: [], isSelectAll: false } }));
  }, [selectedMode?.value]);

  const handleUserScroll = () => {
    if (usersLoading || !hasMoreUsers) return;
    setUserPagination((prev) => ({ ...prev, page: prev.page + 1 }));
  };

  const users = usersData?.data?.users || [];

  const selectedUserData = useMemo(() => {
    return users.find((u: any) => u.id === selectedUser?.value);
  }, [selectedUser, users]);

  const profileOptions = useMemo(() => {
    if (!selectedUserData?.userProfiles) return [];
    const profilesArr = selectedUserData.userProfiles.map(
      (up: any) => up.profile,
    );
    return convertToSelectionOption(
      profilesArr,
      "title",
      "id",
    ) as CustomSelectOption[];
  }, [selectedUserData]);

  const modeOptions = useMemo(() => {
    if (!selectedUserData?.modes) return [];
    return selectedUserData.modes.map((mode: string) => ({
      label: mode,
      value: mode,
    }));
  }, [selectedUserData]);

  const onSubmit = (values: FormValues) => {
    createSession({
      mode: values.mode?.value as SYSTEM_MODE,
      topicIds: values.topics.items.length === 0 ? [] : values.topics.items,
      isSelectAll: values.topics.isSelectAll,
      profileId: values?.profile?.value || "",
      candidateId: values?.user?.value || "",
    });
  };

  /* Derive current step for the indicator */
  const currentStep = useMemo(() => {
    if (!selectedUser) return 0;
    if (!watch("profile")) return 1;
    if (!selectedMode) return 2;
    return 3;
  }, [selectedUser, selectedMode, watch("profile")]);

  /* -------------------------------------------------------------------------- */
  /* Loading / error states                                                      */
  /* -------------------------------------------------------------------------- */

  if (usersLoading && userPagination.page === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50/30">
        <div className="flex flex-col items-center gap-3">
          <Loader />
          <p className="text-sm text-slate-400 font-medium tracking-wide">
            Loading users…
          </p>
        </div>
      </div>
    );
  }

  if (usersError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50/30">
        <ErrorCard message="Failed to load users" />
      </div>
    );
  }

  /* -------------------------------------------------------------------------- */
  /* Render                                                                      */
  /* -------------------------------------------------------------------------- */

  return (
    <div className="flex-1 bg-linear-to-br from-slate-50 via-white to-indigo-50/40 flex justify-center px-4 py-8">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-4 tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <p>New Session</p>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Create a Session
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Fill in the details below to set up a new interview session.
          </p>
        </div>

        {/* Step indicator */}
        <StepIndicator current={currentStep} />

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm shadow-slate-200/60 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* USER */}
            <FieldRow icon={<FiUser className="w-4 h-4" />}>
              <Controller
                name="user"
                control={control}
                render={({ field }) => {
                  return (
                    <CustomSelect
                      label="User"
                      options={userOptions}
                      value={field.value}
                      onChange={(v) => {
                        field.onChange(v);
                        reset((prev) => ({
                          ...prev,
                          profile: null,
                          mode: null,
                          topics: { items: [], isSelectAll: false },
                        }));
                      }}
                      onMenuScrollToBottom={handleUserScroll}
                      isLoading={usersLoading}
                      error={errors.user?.message}
                    />
                  );
                }}
              />
            </FieldRow>

            {/* PROFILE — only shown when user is selected */}
            {selectedUser && (
              <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                <FieldRow icon={<FiFileText className="w-4 h-4" />}>
                  <Controller
                    name="profile"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        label="Profile"
                        options={profileOptions}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.profile?.message}
                      />
                    )}
                  />
                </FieldRow>
              </div>
            )}

            {/* MODE */}
            <FieldRow icon={<FiSliders className="w-4 h-4" />}>
              <Controller
                name="mode"
                control={control}
                render={({ field }) => (
                  <CustomSelect
                    label="Mode"
                    options={modeOptions}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.mode?.message}
                  />
                )}
              />
            </FieldRow>

            {/* TOPICS — only shown when mode is selected */}
            {!!selectedMode && (
              <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                <FieldRow icon={<FiList className="w-4 h-4" />}>
                  <Controller
                    name="topics"
                    control={control}
                    render={({ field }) => (
                      <TopicsContainer
                        error={errors.topics?.message}
                        mode={selectedMode?.value as SYSTEM_MODE}
                        onSelect={(selectedIds) => {
                          field.onChange({
                            ...field.value,
                            items: selectedIds,
                          });
                        }}
                        onSelectEntireSet={(val) =>
                          field.onChange({ ...field.value, isSelectAll: val })
                        }
                      />
                    )}
                  />
                </FieldRow>
              </div>
            )}

            {/* Divider */}
            <div className="pt-2 border-t border-slate-100" />

            {/* Submit */}
            <Button type="submit" loading={isCreatingSession}>
              {isCreatingSession ? "Creating…" : "Create Session"}
            </Button>
          </form>
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-slate-400 mt-6">
          All fields are required to proceed.
        </p>
      </div>
    </div>
  );
};

export default CreateSessionPage;

/* -------------------------------------------------------------------------- */
/* Step indicator                                                               */
/* -------------------------------------------------------------------------- */

const steps = ["User", "Profile", "Mode", "Topics"];

const StepIndicator = ({ current }: { current: number }) => (
  <div className="flex items-center gap-2 mb-8">
    {steps.map((label, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <div key={label} className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`
                w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold
                transition-all duration-300
                ${done ? "bg-indigo-500 text-white shadow-md shadow-indigo-200" : ""}
                ${active ? "bg-white border-2 border-indigo-400 text-indigo-600 shadow shadow-indigo-100" : ""}
                ${!done && !active ? "bg-slate-100 border border-slate-200 text-slate-400" : ""}
              `}
            >
              {done ? (
               <FiCheck className="w-3.5 h-3.5" />
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-[10px] font-medium tracking-wide transition-colors duration-200
                ${active ? "text-indigo-600" : "text-indigo-400"}
              `}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`h-px w-8 mb-4 transition-all duration-500 ${done ? "bg-indigo-300" : "bg-slate-200"}`}
            />
          )}
        </div>
      );
    })}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Field wrapper with label + icon slot                                         */
/* -------------------------------------------------------------------------- */

const FieldRow = ({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="flex gap-3 items-start">
    <div className="mt-7 flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-400">
      {icon}
    </div>
    <div className="flex-1">{children}</div>
  </div>
);