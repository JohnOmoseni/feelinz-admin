import { useQuery } from "@tanstack/react-query";
import { staffApi } from "@/server/actions/staffs";
import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { showToast } from "@/lib/utils";
import { extractErrorMessage } from "@/lib/errorUtils";
import dayjs from "dayjs";

// STAFFS ----------------------------------------------------------------
export const useGetAllStaff = () => {
  return useQuery({
    queryKey: ["staffs"],
    queryFn: () => staffApi.getAllStaff(),
    retry: false,
    select: (data): GetAllStaffType[] => {
      const list = Array.isArray(data?.data) ? data.data : [];
      return list.map((item: any) => ({
        userId: item.id || item.userId,
        name:
          item.full_name ||
          item.name ||
          [item.first_name, item.last_name].filter(Boolean).join(" ") ||
          "Unknown",
        email: item.email || "-",
        roleName: item.roles?.[0]?.name || item.roleName || item.role || "-",
        dateAdded: item.created_at
          ? dayjs(item.created_at).format("MMM D, YYYY")
          : item.dateAdded || "-",
        status: item.status,
      }));
    },
  });
};

// STAFFS MUTATION
// ACTIVATE STAFF
export const useActivateStaff = (): UseMutationResult<any, unknown, SELECTEDTYPE, unknown> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (selectedIds: SELECTEDTYPE) => staffApi.activateStaff(selectedIds),
    onError: (error) => {
      const message = extractErrorMessage(error, "Failed to activate admin");
      showToast("error", message);
    },
    onSuccess: (data) => {
      showToast("success", data?.message || "Admin(s) activated successfully");
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
    },
  });
};

// DEACTIVATE STAFF
export const useDeactivateStaff = (): UseMutationResult<any, unknown, SELECTEDTYPE, unknown> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (selectedIds: SELECTEDTYPE) => staffApi.deactivateStaff(selectedIds),
    onError: (error) => {
      const message = extractErrorMessage(error, "Failed to deactivate admin");
      showToast("error", message);
    },
    onSuccess: (data) => {
      showToast("success", data?.message || "Admin(s) deactivated successfully");
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
    },
  });
};

// DELETE STAFF
export const useDeleteStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (selectedIds: SELECTEDTYPE) => staffApi.deleteStaff(selectedIds),
    onError: (error) => {
      const message = extractErrorMessage(error, "Failed to delete admin");
      showToast("error", message);
    },
    onSuccess: (data) => {
      showToast("success", data?.message || "Admin(s) deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
    },
  });
};

// CREATE STAFF
export const useCreateAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAdminParams) => staffApi.createAdmin(data),
    onError: (error) => {
      const message = extractErrorMessage(error, "Error creating admin");
      showToast("error", message);
      throw error;
    },
    onSuccess: (data) => {
      const message = data?.message || "";
      showToast("success", message);
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
    },
  });
};

// UPDATE ROLE
export const useUpdateAccess = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateAccessParams) => staffApi.updateAccessLevel(data),
    onError: (error) => {
      const message = error?.message || `Error updating access level`;

      showToast("error", message);
    },
    onSuccess: (data) => {
      const message = data?.message || "";
      showToast("success", message);
      queryClient.invalidateQueries({ queryKey: ["staffs"] });
    },
  });
};
