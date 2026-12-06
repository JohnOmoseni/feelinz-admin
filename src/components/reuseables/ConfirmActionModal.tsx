import { ReactNode } from "react";
import { Modal } from "@/components/ui/components/Modal";
import CustomButton from "@/components/reuseables/CustomButton";
import { BtnLoader } from "@/components/fallback/FallbackLoader";
import { cn } from "@/lib/utils";

type ConfirmActionModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "success" | "warning" | "danger";
  isPending?: boolean;
};

const variantClasses: Record<NonNullable<ConfirmActionModalProps["variant"]>, string> = {
  default: "bg-foreground text-background hover:bg-foreground/90",
  success: "bg-green-600 text-white hover:bg-green-700",
  warning: "bg-amber-500 text-white hover:bg-amber-600",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function ConfirmActionModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  isPending = false,
}: ConfirmActionModalProps) {
  return (
    <Modal openModal={open} setOpenModal={() => !isPending && onClose()} title={title}>
      <div className="flex flex-col gap-5 pt-2">
        <div className="text-sm text-foreground-100 leading-relaxed">{description}</div>

        <div className="flex items-center justify-end gap-3">
          <CustomButton
            title={cancelLabel}
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          />
          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
              variantClasses[variant]
            )}
          >
            {isPending && <BtnLoader isLoading color="#ffffff" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

