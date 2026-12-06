import CustomButton from "@/components/reuseables/CustomButton";
import { ConfirmActionModal } from "@/components/reuseables/ConfirmActionModal";
import { truncateString } from "@/lib";
import { useMutateUser, useNotifyUser } from "@/server/actions/users/useUsers";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

type PendingUserAction =
  | { kind: "mutate"; type: MutateUserActionType }
  | { kind: "notify" }
  | null;

export const UserTableAction = ({ userInfo }: { userInfo: UserResponse }) => {
  const { mutateAsync: mutateUser, isPending } = useMutateUser();
  const { mutateAsync: notifyUser, isPending: isNotifying } = useNotifyUser();

  const [pendingAction, setPendingAction] = useState<PendingUserAction>(null);

  const fullName = `${userInfo?.first_name || "Unknown"} ${userInfo?.last_name || ""}`.trim();
  const location =
    [userInfo?.city, userInfo?.state, userInfo?.country].filter(Boolean).join(", ") || "N/A";

  const info = useMemo(
    () => [
      {
        label: "Age",
        value: userInfo?.dob ? dayjs().diff(dayjs(userInfo.dob), "year") : "N/A",
      },
      {
        label: "Faith",
        value: userInfo?.faith || "N/A",
      },
      {
        label: "Occupation",
        value: userInfo?.occupation || "N/A",
      },
      {
        label: "Location",
        value: location,
      },
      {
        label: "Payment Status",
        value: userInfo?.paid ? "Paid" : "Not Paid",
      },
    ],
    [userInfo, location]
  );

  const handleConfirm = async () => {
    if (!pendingAction) return;

    try {
      if (pendingAction.kind === "notify") {
        await notifyUser({
          user_id: userInfo.id,
          email: userInfo.email,
        });
      } else {
        await mutateUser({
          user_id: userInfo.id,
          email: userInfo.email,
          type: pendingAction.type,
        });
      }
      setPendingAction(null);
    } catch {
      // Errors are handled by the mutation hooks' toast notifications
    }
  };

  const isSuspended = userInfo.status === "suspended" || userInfo.status === "banned";
  const isApproved = userInfo.status === "active";
  const approveAction: MutateUserActionType = isApproved ? "Un-Approve" : "Approve";
  const suspendAction: MutateUserActionType = isSuspended ? "Un-Suspend" : "Suspend";

  const modalConfig = useMemo(() => {
    if (!pendingAction) return null;

    if (pendingAction.kind === "notify") {
      return {
        title: "Notify User",
        description: (
          <>
            Send a notification email to{" "}
            <span className="font-semibold text-foreground">{fullName}</span> (
            <span className="text-foreground">{userInfo.email}</span>)?
          </>
        ),
        confirmLabel: "Send Notification",
        variant: "warning" as const,
        isLoading: isNotifying,
      };
    }

    const actionMap: Record<
      MutateUserActionType,
      {
        title: string;
        description: string;
        confirmLabel: string;
        variant: "success" | "warning" | "danger";
      }
    > = {
      Approve: {
        title: "Approve User",
        description: `approve ${fullName}? Their profile will become active and visible in discovery.`,
        confirmLabel: "Approve",
        variant: "success",
      },
      "Un-Approve": {
        title: "Un-Approve User",
        description: `un-approve ${fullName}? Their profile will be moved back to pending approval.`,
        confirmLabel: "Un-Approve",
        variant: "warning",
      },
      Suspend: {
        title: "Suspend User",
        description: `suspend ${fullName}? They will no longer be able to access the app.`,
        confirmLabel: "Suspend",
        variant: "danger",
      },
      "Un-Suspend": {
        title: "Un-Suspend User",
        description: `un-suspend ${fullName}? Their account access will be restored.`,
        confirmLabel: "Un-Suspend",
        variant: "success",
      },
    };

    const meta = actionMap[pendingAction.type];
    return {
      title: meta.title,
      description: `Are you sure you want to ${meta.description}`,
      confirmLabel: meta.confirmLabel,
      variant: meta.variant,
      isLoading: isPending,
    };
  }, [pendingAction, fullName, userInfo.email, isNotifying, isPending]);

  return (
    <>
      <div className="flex-column gap-3 w-full min-w-[280px] max-w-[460px]">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground truncate">{fullName}</h3>
          <p className="text-xs text-grey truncate">
            {userInfo.email ? truncateString(userInfo.email, 45) : "N/A"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 rounded-lg border border-border-100 bg-background-100/40 p-3">
          {info.map((item) => (
            <div key={item.label} className="flex items-baseline gap-2 text-xs min-w-0">
              <span className="shrink-0 font-medium text-grey">{item.label}:</span>
              <span
                className={cn(
                  "min-w-0 break-words font-semibold text-foreground",
                  item.label === "Payment Status" &&
                    (item.value === "Paid" ? "text-green-600" : "text-red-500")
                )}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <Link to={`/users/${userInfo.id}`} className="w-full">
            <CustomButton title="View" variant="badge" size="badge" className="w-full" />
          </Link>
          <CustomButton
            title="Notify"
            variant="badge"
            size="badge"
            className="w-full bg-accent"
            onClick={() => setPendingAction({ kind: "notify" })}
            disabled={isNotifying || isPending}
          />
          <CustomButton
            title={approveAction}
            variant="badge"
            size="badge"
            className={cn("w-full", isApproved ? "bg-amber-500 hover:bg-amber-600" : "bg-green-600 hover:bg-green-700")}
            onClick={() => setPendingAction({ kind: "mutate", type: approveAction })}
            disabled={isNotifying || isPending}
          />
          <CustomButton
            title={suspendAction}
            size="badge"
            variant="badge"
            className={cn("w-full", isSuspended ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700")}
            onClick={() => setPendingAction({ kind: "mutate", type: suspendAction })}
            disabled={isNotifying || isPending}
          />
        </div>
      </div>

      {modalConfig && (
        <ConfirmActionModal
          open={Boolean(pendingAction)}
          onClose={() => setPendingAction(null)}
          onConfirm={handleConfirm}
          title={modalConfig.title}
          description={modalConfig.description}
          confirmLabel={modalConfig.confirmLabel}
          variant={modalConfig.variant}
          isPending={modalConfig.isLoading}
        />
      )}
    </>
  );
};
