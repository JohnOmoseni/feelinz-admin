import { fallback_profile } from "@/constants/icons";
import { UserTableAction } from "./UserTableActions";
import { ColumnDef } from "@tanstack/react-table";
import { StatusBadge } from "@/components/reuseables/StatusBadge";
import { StatusType } from "@/types";

export const usersColumn: ColumnDef<UserResponse>[] = [
  {
    id: "profile_pic",
    header: "Verification Photos",
    cell: ({ row }) => {
      const userInfo = row.original;
      const profile_pic = userInfo?.avatar;
      const selfie_pic = userInfo?.selfie;
      return (
        <div className="grid grid-cols-2 gap-3 min-w-[260px] max-w-[340px]">
          <div className="flex-column gap-1.5">
            <span className="text-xs font-medium text-grey">Profile Picture</span>
            <img
              src={profile_pic || fallback_profile}
              alt={`${userInfo?.first_name || "User"} profile`}
              className="rounded-lg border border-border-100 w-full aspect-square max-w-[150px] object-cover bg-background-100"
            />
          </div>
          <div className="flex-column gap-1.5">
            <span className="text-xs font-medium text-grey">Selfie Photo</span>
            <img
              src={selfie_pic || fallback_profile}
              alt={`${userInfo?.first_name || "User"} selfie`}
              className="rounded-lg border border-border-100 w-full aspect-square max-w-[150px] object-cover bg-background-100"
            />
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: "User & Actions",
    cell: ({ row }) => {
      const userInfo = row.original;

      return <UserTableAction userInfo={userInfo} />;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status as StatusType;

      return <StatusBadge status={status} />;
    },
    enableColumnFilter: true,
    filterFn: (row, columnId, filterValue) => {
      const status = (row.getValue(columnId) as string)?.toLowerCase();
      const target = String(filterValue || "").toLowerCase();
      if (target === "all") return true;
      if (target === "banned") return status === "banned" || status === "suspended";

      return status === target;
    },
  },
];
