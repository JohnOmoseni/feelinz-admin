import { useMemo, useState } from "react";
import { DataTable } from "@/components/table/DataTable";
import { showToast } from "@/lib/utils";
import { Modal } from "@/components/ui/components/Modal";
import { ColumnFiltersState } from "@tanstack/react-table";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import {
  useActivateStaff,
  useDeactivateStaff,
  useDeleteStaff,
  useGetAllStaff,
} from "@/server/actions/staffs/useStaff";
import { TableSearch } from "@/components/table/TableGlobalSearch";
import { staffColumn } from "@/components/table/columns/staffColumn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShieldCheck, Trash2, UserCheck, UserPlus, UserX, Users } from "lucide-react";

import SectionWrapper from "@/layouts/SectionWrapper";
import AddStaffForm from "@/components/forms/staff/AddStaffForm";
import useEmptyState from "@/hooks/useEmptyState";
import CustomButton from "@/components/reuseables/CustomButton";

function Staffs() {
  const [selectedRows, setSelectedRows] = useState<GetAllStaffType[]>([]);
  const [openModal, setOpenModal] = useState<
    false | "create-admin" | "confirm-activate" | "confirm-deactivate" | "confirm-delete"
  >(false);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pageIndex, setPageIndex] = useState(0);

  const { data: staffs, isError, error, isLoading, refetch } = useGetAllStaff();

  const activateMutation = useActivateStaff();
  const deactivateMutation = useDeactivateStaff();
  const deleteStaffMutation = useDeleteStaff();

  const isMutating =
    activateMutation.isPending ||
    deactivateMutation.isPending ||
    deleteStaffMutation.isPending;

  const { emptyState } = useEmptyState({
    data: staffs,
    isError,
    error,
    noResultTitle: "No Admins Found",
    noResultSubText: "Create an admin account to manage platform operations.",
  });

  const tableData = useMemo(() => staffs || [], [staffs]);

  const stats = useMemo(() => {
    const total = tableData.length;
    const active = tableData.filter((s) => s.status?.toLowerCase() === "active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [tableData]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPageIndex(0);
    setColumnFilters((prev) => {
      const withoutStatus = prev.filter((f) => f.id !== "status");
      if (value === "all") return withoutStatus;
      return [...withoutStatus, { id: "status", value }];
    });
  };

  const handleAction = async (id: "activate" | "deactivate" | "delete") => {
    const selectedIds = selectedRows.map((row) => row.userId).filter(Boolean);

    if (selectedIds.length === 0) {
      showToast("info", "No admins selected!");
      return;
    }

    try {
      if (id === "activate") {
        await activateMutation.mutateAsync(selectedIds);
      } else if (id === "deactivate") {
        await deactivateMutation.mutateAsync(selectedIds);
      } else if (id === "delete") {
        await deleteStaffMutation.mutateAsync(selectedIds);
        setOpenModal(false);
      }

      setSelectedRows([]);
      await refetch();
    } catch {
      // handled in mutation onError
    }
  };

  return (
    <>
      <SectionWrapper headerTitle="Admins">
        <div className="flex-column gap-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-border bg-background p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-foreground-100">Total Admins</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stats.total}</p>
              </div>
              <div className="size-10 rounded-full bg-background-100 flex items-center justify-center text-foreground">
                <Users className="size-5" />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-foreground-100">Active</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.active}</p>
              </div>
              <div className="size-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <ShieldCheck className="size-5" />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-foreground-100">Inactive</p>
                <p className="text-2xl font-bold text-foreground-100 mt-1">{stats.inactive}</p>
              </div>
              <div className="size-10 rounded-full bg-background-100 flex items-center justify-center text-foreground-100">
                <UserX className="size-5" />
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
              <TableSearch
                columnFilters={columnFilters}
                setColumnFilters={setColumnFilters}
                placeholder="Search by email..."
                filterBy="email"
              />

              <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                <SelectTrigger className="w-full sm:w-[150px] h-10">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <CustomButton
              title="Create Admin"
              icon={UserPlus}
              onClick={() => setOpenModal("create-admin")}
            />
          </div>

          {/* Bulk Action Bar */}
          {selectedRows.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-border bg-background-100/70 px-4 py-3">
              <p className="text-sm font-medium text-foreground">
                {selectedRows.length} {selectedRows.length === 1 ? "admin" : "admins"} selected
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => setOpenModal("confirm-activate")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-green-600/30 bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <UserCheck className="size-3.5" />
                  <span>Activate</span>
                </button>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => setOpenModal("confirm-deactivate")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-background-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <UserX className="size-3.5" />
                  <span>Deactivate</span>
                </button>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => setOpenModal("confirm-delete")}
                  className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}

          {/* Table */}
          <DataTable
            columnFilters={columnFilters}
            columns={staffColumn}
            tableData={tableData}
            setSelectedRows={setSelectedRows}
            isLoading={isLoading}
            pageIndex={pageIndex}
            setPageIndex={setPageIndex}
            {...(isError || !tableData.length ? { emptyState } : {})}
          />
        </div>
      </SectionWrapper>

      <Modal
        openModal={openModal === "create-admin"}
        setOpenModal={() => setOpenModal(false)}
        title="Create New Admin"
      >
        <div className="px-0.5">
          <AddStaffForm closeModal={() => setOpenModal(false)} />
        </div>
      </Modal>

      {(() => {
        const confirmAction =
          openModal === "confirm-activate"
            ? "activate"
            : openModal === "confirm-deactivate"
              ? "deactivate"
              : openModal === "confirm-delete"
                ? "delete"
                : null;

        const actionConfig = {
          activate: {
            title: "Activate Admin",
            description: "activate",
            note: "They will regain access to the admin dashboard.",
            label: "Activate",
            buttonClass: "bg-green-600 hover:bg-green-700 text-white",
            isPending: activateMutation.isPending,
          },
          deactivate: {
            title: "Deactivate Admin",
            description: "deactivate",
            note: "They will lose access to the admin dashboard until reactivated.",
            label: "Deactivate",
            buttonClass: "bg-foreground hover:bg-foreground/90 text-background",
            isPending: deactivateMutation.isPending,
          },
          delete: {
            title: "Delete Admin",
            description: "delete",
            note: "This action cannot be undone.",
            label: "Delete",
            buttonClass: "bg-red-600 hover:bg-red-700 text-white",
            isPending: deleteStaffMutation.isPending,
          },
        } as const;

        const config = confirmAction ? actionConfig[confirmAction] : null;

        return (
          <Modal
            openModal={Boolean(config)}
            setOpenModal={() => setOpenModal(false)}
            title={config?.title ?? ""}
          >
            {config && confirmAction && (
              <div className="flex flex-col gap-5 pt-2">
                <p className="text-sm text-foreground-100">
                  Are you sure you want to {config.description}{" "}
                  <span className="font-semibold text-foreground">{selectedRows.length}</span>{" "}
                  selected {selectedRows.length === 1 ? "admin" : "admins"}? {config.note}
                </p>

                <div className="flex items-center justify-end gap-3">
                  <CustomButton
                    title="Cancel"
                    type="button"
                    variant="outline"
                    onClick={() => setOpenModal(false)}
                    disabled={config.isPending}
                  />
                  <button
                    type="button"
                    disabled={config.isPending}
                    onClick={() => handleAction(confirmAction)}
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${config.buttonClass}`}
                  >
                    {config.isPending && <BtnLoader isLoading color="#ffffff" />}
                    <span>{config.label}</span>
                  </button>
                </div>
              </div>
            )}
          </Modal>
        );
      })()}
    </>
  );
}

export default Staffs;
