"use client";

import CommonTable from "@/common/components/DataTable";
import { useRouter } from "next/navigation";
import { TableColumn } from "react-data-table-component";
import { User } from "../users.type";
import { ROUTES } from "@/common/config/constant";

const columns: TableColumn<User>[] = [
  {
    name: "Name",
    selector: (row) => row.name,
  },
  {
    name: "Email",
    selector: (row) => row.email,
  },
  {
    name: "Profiles",
    selector: (row) =>
      row.userProfiles.map((up) => up.profile.title).join(", "),
  },
  {
    name: "YOE",
    selector: (row) => row.yoe,
    center: true,
  },
  {
    name: "Modes",
    cell: (row) => (
      <div className="flex flex-wrap gap-1 py-1">
        {row.modes?.length ? (
          row.modes.map((mode) => (
            <span
              key={mode}
              className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700 font-medium"
            >
              {mode}
            </span>
          ))
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
      </div>
    ),
    grow: 1.5,
  },
];

export default function UsersDatatable({
  onAddUser,
  onDeleteUser,
  data,
  page,
  total,
  perPage,
  onPageChange,
  onPerPageChange,
  onLauchSession,
  loading,
  onEdit,
}: Readonly<{
  onAddUser: () => void;
  onDeleteUser: (user: User) => void;
  onEdit: (user: User) => void;
  onLauchSession: (user: User) => void;
  data: User[];
  page: number;
  total: number;
  perPage: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPerPageChange: (newPerPage: number, page: number) => void;
}>) {
  const router = useRouter();

  const handleRowClick = (row: User) => {
    router.push(ROUTES.ADMIN.USER_DETAILS(row.id));
  };

  return (
    <CommonTable<User>
      title="Admin User Management"
      className="cursor-pointer"
      columns={columns}
      data={data}
      loading={loading}
      actionButton={{
        label: "Add User",
        onClick: onAddUser,
      }}
      onRowClicked={handleRowClick}
      rowActions={[
        {
          label: "View",
          onClick: (row) => router.push(ROUTES.ADMIN.USER_DETAILS(row.id)),
        },
        {
          label: "Edit",
          onClick: (row) => onEdit(row),
        },
        {
          label: "Delete",
          onClick: (row) => onDeleteUser(row),
        },
      ]}
      paginationOptions={{
        page,
        perPage,
        totalRows: total,
        onPageChange,
        onPerPageChange,
      }}
    />
  );
}
