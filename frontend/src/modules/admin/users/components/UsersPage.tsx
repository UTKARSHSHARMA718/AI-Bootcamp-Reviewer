"use client";

import UsersDatatable from "@/modules/admin/users/components/UsersDatatable";
import useUsersDatatable from "../hooks/useUsersDatatable";
import AddOrEditUserModal from "./AddUserModal";
import useGetUsers from "../hooks/useGetUsers";
import ConfirmationModal from "@/common/components/ConfirmationModal";
import useDeleteUser from "../hooks/useDeleteUser";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/common/api/client";

const UsersPage = () => {
  const queryClient = useQueryClient();
  const {
    isOpenAddUserModal,
    isSelectDeleteUser,
    pagination,
    isSelectEditUser,
    setIsSelectUserLaunchSession,
    setIsSelectEditUser,
    setPagination,
    setIsOpenAddUserModal,
    setIsSelectDeleteUser,
  } = useUsersDatatable();
  const { data, isFetching } = useGetUsers({
    page: pagination.page,
    perPage: pagination.perPage,
  });
  const { mutate, isPending } = useDeleteUser({
    onSuccess: (data) => {
      setIsSelectDeleteUser(null);
      toast.success(data.message);
      queryClient.invalidateQueries({
        queryKey: ["users", pagination.page, pagination.perPage],
      });
      toast.success(data.data?.message || "User deleted successfully");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err?.response?.data?.message) || "Failed to delete user");
    },
  });

  return (
    <div className="p-6">
      <UsersDatatable
        onLauchSession={(user) => setIsSelectUserLaunchSession(user)}
        loading={isFetching}
        page={pagination.page}
        perPage={pagination.perPage}
        total={data?.data?.total || 0}
        onPageChange={(page) => {
          setPagination({ ...pagination, page });
        }}
        onPerPageChange={(newPerPage, page) =>
          setPagination({ ...pagination, perPage: newPerPage, page })
        }
        onEdit={(user) => setIsSelectEditUser(user)}
        onDeleteUser={(user) => setIsSelectDeleteUser(user)}
        data={data?.data.users || []}
        onAddUser={() => setIsOpenAddUserModal(true)}
      />
      {isOpenAddUserModal && (
        <AddOrEditUserModal
          isOpen={isOpenAddUserModal}
          onClose={() => setIsOpenAddUserModal(false)}
        />
      )}
      {isSelectEditUser && (
        <AddOrEditUserModal
          isOpen={!!isSelectEditUser}
          onClose={() => setIsSelectEditUser(null)}
          user={isSelectEditUser}
        />
      )}
      {!!isSelectDeleteUser && (
        <ConfirmationModal
          isOpen={!!isSelectDeleteUser}
          loading={isPending}
          heading="Delete User"
          description={`Are you sure you want to delete user ${isSelectDeleteUser.email}? This action cannot be undone.`}
          onCancel={() => setIsSelectDeleteUser(null)}
          onConfirm={() => mutate({ userId: isSelectDeleteUser?.id || "" })}
        />
      )}
    </div>
  );
};

export default UsersPage;
