"use client";

import CommonTable from "@/common/components/DataTable";
import { Topic } from "@/modules/candidate/sessionForm/sessions.types";
import { TableColumn } from "react-data-table-component";

const columns: TableColumn<Topic>[] = [
  {
    name: "Name",
    selector: (row) => row.title,
  },
];

export default function TopicsTable({
  onAddTopic,
  onDeleteTopic,
  onBulkDelete,
  selectedRows,
  onSelectedRowsChange,
  data,
  page,
  total,
  perPage,
  loading,
  onPageChange,
  onPerPageChange,
  enableScrollY,
  scrollHeight,
  className,
  toggleCleared,
}: Readonly<{
  className?: string;
  onAddTopic?: () => void;
  onDeleteTopic?: (topic: Topic) => void;
  onBulkDelete?: (topics: Topic[]) => void;
  selectedRows: Topic[];
  onSelectedRowsChange?: (rows: Topic[]) => void;
  data: Topic[];
  page: number;
  total: number;
  perPage: number;
  loading: boolean;
  enableScrollY?: boolean;
  scrollHeight?: string;
  onPageChange: (page: number) => void;
  onPerPageChange: (newPerPage: number, page: number) => void;
  toggleCleared?: boolean;
}>) {
  return (
    <CommonTable<Topic>
      title="Topics Management"
      className={`${className} cursor-pointer`}
      toggleCleared={toggleCleared}
      columns={columns}
      data={data}
      loading={loading}
      enableScrollY={enableScrollY}
      scrollHeight={scrollHeight}
      selectableRows
      onSelectedRowsChange={(state) => {
        onSelectedRowsChange?.(state);
      }}
      actionButton={
        onAddTopic
          ? {
              label: "Add Topic",
              onClick: onAddTopic,
            }
          : undefined
      }
      secondaryActionButton={
        onBulkDelete && selectedRows?.length
          ? {
              label: `Delete (${selectedRows.length})`,
              onClick: () => onBulkDelete(selectedRows),
            }
          : undefined
      }
      rowActions={
        onDeleteTopic
          ? [
              {
                label: "Delete",
                onClick: (row) => onDeleteTopic(row),
              },
            ]
          : undefined
      }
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
