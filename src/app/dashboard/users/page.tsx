import { DataTable } from "@/components/table/DataTable";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useGetAllUsers } from "@/server/actions/users/useUsers";
import { SlidingTabs } from "@/components/tabs/SlidingTabs";
import { TabIDS } from "@/types";
import { usersColumn } from "@/components/table/columns/userColumn";

import TableGlobalSearch from "@/components/table/TableGlobalSearch";
import SectionWrapper from "@/layouts/SectionWrapper";
import useEmptyState from "@/hooks/useEmptyState";

const tabIDs: any = [
  {
    label: "All Users",
    value: "all",
  },
  { label: "Pending Approval", value: "inactive" },
  { label: "Active Users", value: "active" },
  { label: "Suspended Users", value: "banned" },
];

function Users() {
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState([]);
  const [pageIndex, setPageIndex] = useState(() => {
    const savedPage = localStorage.getItem("usersPageIndex");
    return savedPage ? parseInt(savedPage, 10) : 0;
  });

  const { data: users, isError, error, isLoading: isFetchingUsers } = useGetAllUsers();

  const { emptyState } = useEmptyState({
    data: users,
    isError,
    error,
  });

  useEffect(() => {
    localStorage.setItem("usersPageIndex", pageIndex.toString());
  }, [pageIndex]);

  const [activeTab, setActiveTab] = useState<TabIDS>("all");

  const changeTab = useCallback((value: TabIDS) => {
    setActiveTab(value);
    setColumnFilters((prev: any) =>
      prev?.filter((filter: any) => filter.id !== "status")?.concat({ id: "status", value })
    );
    setPageIndex(0);
  }, []);

  const tableData = useMemo(() => {
    const usersArray = Array.isArray(users) ? users : [];
    return usersArray;
  }, [users]);

  const stats = useMemo(() => {
    const total = tableData.length;
    const active = tableData.filter((u: any) => u?.status?.toLowerCase() === "active").length;
    const pending = tableData.filter((u: any) => u?.status?.toLowerCase() === "inactive").length;
    const suspended = tableData.filter((u: any) => {
      const s = u?.status?.toLowerCase();
      return s === "suspended" || s === "banned";
    }).length;
    return { total, active, pending, suspended };
  }, [tableData]);

  return (
    <>
      <SectionWrapper headerTitle={"Users"}>
        <div className="flex-column gap-5">
          {/* KPI Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-xs">
              <p className="text-xs font-medium text-grey">Total Users</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{stats.total}</p>
            </div>
            <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-xs">
              <p className="text-xs font-medium text-grey">Active</p>
              <p className="mt-1 text-2xl font-bold text-green-600">{stats.active}</p>
            </div>
            <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-xs">
              <p className="text-xs font-medium text-grey">Pending Approval</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{stats.pending}</p>
            </div>
            <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-xs">
              <p className="text-xs font-medium text-grey">Suspended</p>
              <p className="mt-1 text-2xl font-bold text-red-600">{stats.suspended}</p>
            </div>
          </div>

          <TableGlobalSearch
            globalValue={globalFilter}
            placeholder="Search users by email address..."
            onInputChange={(value: string) => {
              setGlobalFilter(value);
              setPageIndex(0);
            }}
          />

          <div className="row-flex-start gap-4 w-fit border-b border-border-100">
            <SlidingTabs activeTab={activeTab} changeTab={changeTab} tabIDs={tabIDs} />
          </div>

          <DataTable
            columns={usersColumn}
            tableData={tableData}
            isLoading={isFetchingUsers}
            {...(isError || !tableData.length ? { emptyState } : {})}
            globalFilter={globalFilter}
            columnFilters={columnFilters}
            pageIndex={pageIndex}
            setPageIndex={setPageIndex}
          />
        </div>
      </SectionWrapper>
    </>
  );
}

export default Users;
