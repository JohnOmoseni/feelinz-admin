import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/reuseables/StatusBadge";

function getInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export const staffColumn: ColumnDef<GetAllStaffType>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label={`Select ${row.original?.name || "admin"}`}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Admin",
    cell: ({ row }) => (
      <div className="flex items-center gap-3 min-w-[160px]">
        <div className="size-8 rounded-full bg-secondary/10 text-foreground flex items-center justify-center text-xs font-semibold shrink-0">
          {getInitials(row.original?.name)}
        </div>
        <p className="table-data-sm font-medium text-foreground truncate">
          {row.original?.name}
        </p>
      </div>
    ),
    size: 140,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <p className="table-data-sm !lowercase text-foreground-100">{row.original?.email}</p>
    ),
  },
  {
    accessorKey: "roleName",
    header: "Role",
    cell: ({ row }) => (
      <span className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
        {row.original?.roleName || "-"}
      </span>
    ),
    enableColumnFilter: true,
    filterFn: (row, columnId, filterValue) => {
      const role = row.getValue(columnId) as string;
      if (!filterValue || filterValue.toLowerCase() === "all") return true;
      return role?.toLowerCase().includes(filterValue.toLowerCase());
    },
  },
  {
    accessorKey: "dateAdded",
    header: "Date added",
    cell: ({ row }) => (
      <p className="table-data-sm text-foreground-100">{row.original?.dateAdded}</p>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="flex min-w-[80px] max-sm:px-2">
        <StatusBadge status={row.original?.status} />
      </div>
    ),
    filterFn: (row, columnId, filterValue) => {
      const status = row.getValue(columnId) as string;
      if (!filterValue || filterValue.toLowerCase() === "all") return true;
      return status?.toLowerCase() === filterValue.toLowerCase();
    },
  },
];
