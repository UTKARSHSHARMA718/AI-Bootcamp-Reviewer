"use client";

import DataTable, { TableColumn } from "react-data-table-component";
import { useState, useEffect } from "react";
import clsx from "clsx";
import Loader from "./Loader";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
} from "@floating-ui/react";
import { createPortal } from "react-dom";

type RowAction<T> = {
  label: string;
  onClick: (row: T) => void;
};

type PaginationProps = {
  page?: number;
  perPage?: number;
  totalRows?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (newPerPage: number, page: number) => void;
};

type CommonTableProps<T> = Readonly<{
  className?: string;
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;

  title?: string;

  actionButton?: {
    label: string;
    onClick: () => void;
  };

  onRowClicked?: (row: T) => void;

  rowActions?: RowAction<T>[];

  pagination?: boolean;
  paginationOptions?: PaginationProps;

  enableScrollY?: boolean;
  scrollHeight?: string; // e.g. "400px"

  selectableRows?: boolean;
  selectableRowSelected?: (row: T) => boolean;
  onSelectedRowsChange?: (rows: T[]) => void;
  secondaryActionButton?: {
    label: string;
    onClick: () => void;
  };
  toggleCleared?: boolean;
}>;

const customStyles = {
  table: {
    style: {
      borderRadius: "12px",
      overflow: "hidden",
    },
  },
  headRow: {
    style: {
      backgroundColor: "#F9FAFB",
      borderBottom: "1px solid #E5E7EB",
      minHeight: "48px",
    },
  },
  headCells: {
    style: {
      fontSize: "13px",
      fontWeight: 600,
      color: "#6B7280",
      textTransform: "uppercase" as const,
    },
  },
  rows: {
    style: {
      minHeight: "60px",
      borderBottom: "1px solid #F1F5F9",
      "&:hover": {
        backgroundColor: "#F9FAFB",
        cursor: "pointer",
      },
    },
  },
  cells: {
    style: {
      fontSize: "14px",
      color: "#111827",
    },
  },
  pagination: {
    style: {
      borderTop: "1px solid #E5E7EB",
      padding: "12px",
    },
  },
};

export default function CommonTable<T>({
  columns,
  data,
  title,
  actionButton,
  rowActions,
  pagination = true,
  paginationOptions,
  className,
  onRowClicked,
  loading,
  enableScrollY,
  scrollHeight,
  secondaryActionButton,
  selectableRows,
  selectableRowSelected,
  onSelectedRowsChange,
  toggleCleared,
}: CommonTableProps<T>) {
  const [openRowId, setOpenRowId] = useState<number | null>(null);

  const actionColumn: TableColumn<T> | null = rowActions
    ? {
        name: "",
        width: "80px",
        cell: (row: any, index: number) => (
          <ActionCellWrapper
            row={row}
            index={index}
            openRowId={openRowId}
            setOpenRowId={setOpenRowId}
            rowActions={rowActions}
          />
        ),
      }
    : null;

  const finalColumns = actionColumn ? [...columns, actionColumn] : columns;

  return (
    <div className={clsx("w-full", className)}>
      {/* Header */}
      {(title || actionButton || secondaryActionButton) && (
        <div className="flex justify-between items-center mb-4 px-2">
          {title && (
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          )}
          <div className="flex items-center gap-2">
            {secondaryActionButton && (
              <button
                onClick={secondaryActionButton.onClick}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
              >
                {secondaryActionButton.label}
              </button>
            )}
            {actionButton && (
              <button
                onClick={actionButton.onClick}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                {actionButton.label}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <DataTable
          columns={finalColumns}
          data={data}
          onRowClicked={onRowClicked}
          pagination={pagination}
          paginationServer={pagination}
          paginationTotalRows={paginationOptions?.totalRows}
          paginationDefaultPage={paginationOptions?.page}
          paginationPerPage={paginationOptions?.perPage}
          onChangePage={paginationOptions?.onPageChange}
          onChangeRowsPerPage={paginationOptions?.onPerPageChange}
          selectableRows={selectableRows}
          selectableRowsComponentProps={{
            className: 'w-5 h-5'
          }}
          selectableRowSelected={selectableRowSelected}
          onSelectedRowsChange={(state) => {
            onSelectedRowsChange?.(state.selectedRows);
          }}
          clearSelectedRows={toggleCleared}
          highlightOnHover
          responsive
          progressPending={loading}
          fixedHeader={enableScrollY}
          fixedHeaderScrollHeight={
            enableScrollY ? (scrollHeight ?? "400px") : undefined
          }
          customStyles={customStyles}
          progressComponent={
            <div className="flex justify-center items-center p-6 min-h-100">
              <Loader size={40} />
            </div>
          }
        />
      </div>
    </div>
  );
}

function ActionCellWrapper({
  row,
  index,
  openRowId,
  setOpenRowId,
  rowActions,
}: Readonly<{
  row: any;
  index: number;
  openRowId: number | null;
  setOpenRowId: (id: number | null) => void;
  rowActions: RowAction<any>[];
}>) {
  const open = openRowId === index;

  const { refs, floatingStyles } = useFloating({
    placement: "bottom-end",
    strategy: "fixed",
    middleware: [offset(8), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const isPositioned =
    floatingStyles.top != null && floatingStyles.left != null;

  /**
   * Close on outside click
   */
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      const referenceEl:any = refs.reference.current;
      const floatingEl = refs.floating.current;

      if (referenceEl?.contains?.(target) || floatingEl?.contains?.(target)) {
        return;
      }

      setOpenRowId(null);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenRowId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, refs, setOpenRowId]);

  return (
    <>
      {/* Trigger */}
      <div ref={refs.setReference}>
        <button
          onClick={() => setOpenRowId(open ? null : index)}
          className={`
            w-9 h-9
            flex items-center justify-center
            rounded-xl
            border border-transparent
            transition-all duration-200
            active:scale-95

            ${
              open
                ? "bg-zinc-200 text-zinc-900 shadow-sm"
                : `
                  bg-zinc-100/70
                  text-zinc-600
                  hover:bg-zinc-200
                  hover:text-zinc-900
                `
            }
          `}
        >
          <span className="text-lg leading-none">⋮</span>
        </button>
      </div>

      {/* Dropdown */}
      {open &&
        createPortal(
          <div
            ref={refs.setFloating}
            style={{
              ...floatingStyles,
              position: "fixed",
              visibility: isPositioned ? "visible" : "hidden",
            }}
            className={`
              z-50 w-44
              overflow-hidden
              rounded-2xl

              border border-zinc-200/80
              bg-white/95
              backdrop-blur-xl

              shadow-[0_12px_40px_rgba(0,0,0,0.12)]

              origin-top-right
              transition-all duration-150

              animate-in fade-in zoom-in-95
            `}
          >
            <div className="py-1.5">
              {rowActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => {
                    action.onClick(row);
                    setOpenRowId(null);
                  }}
                  className="
                    group
                    w-full
                    flex items-center gap-3

                    px-4 py-2.5
                    text-sm font-medium
                    text-zinc-700

                    transition-all duration-150

                    hover:bg-zinc-100
                    hover:text-zinc-950

                    active:scale-[0.98]
                    cursor-pointer
                  "
                >
                  <span
                    className="
                      w-1.5 h-1.5
                      rounded-full
                      bg-zinc-400
                      transition-colors
                      group-hover:bg-zinc-700
                    "
                  />

                  {action.label}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
