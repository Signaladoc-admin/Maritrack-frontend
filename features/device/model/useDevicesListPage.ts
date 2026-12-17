"use client";

import { useState } from "react";
import { useQueryState } from "nuqs";
import { useDebounce } from "use-debounce";
import { useQueryClient } from "@tanstack/react-query";
import {
  DeviceAssignmentStatus,
  DeviceStatus,
  StaffDevice,
  deviceKeys,
  useDevices,
  useExportDevices,
} from "@/entities/device";
import { useAuth } from "@/shared/auth/AuthProvider";
import { useToast } from "@/shared/ui/toast";
import { BusinessRole, isRetailerRole } from "@/entities/user/model/user.schema";

export type BulkActionMode =
  | "message"
  | "wipe"
  | "lock"
  | "unlock"
  | "suspend"
  | "unsuspend"
  | null;

export const BULK_ACTION_CONFIG: Record<
  Exclude<BulkActionMode, null>,
  { title: string; buttonText: string; variant: "default" | "destructive" }
> = {
  message: { title: "Send Bulk Messages", buttonText: "Proceed to Compose Message", variant: "default" },
  wipe: { title: "Wipe Devices", buttonText: "Wipe Devices", variant: "destructive" },
  lock: { title: "Lock devices", buttonText: "Lock Devices", variant: "destructive" },
  unlock: { title: "Unlock devices", buttonText: "Unlock Devices", variant: "default" },
  suspend: { title: "Suspend apps", buttonText: "Suspend Apps", variant: "destructive" },
  unsuspend: { title: "Unsuspend apps", buttonText: "Unsuspend Apps", variant: "default" },
};

export function useDevicesListPage() {
  const [searchQuery, setSearchQuery] = useQueryState("search", { defaultValue: "" });
  const [selectedTab, setSelectedTab] = useQueryState("assignmentStatus", { defaultValue: "ALL" });
  const [selectedFilter, setSelectedFilter] = useQueryState("deviceStatus", { defaultValue: "" });
  const [page, setPage] = useQueryState("page", { defaultValue: "1" });
  const [debouncedSearchQuery] = useDebounce(searchQuery, 500);

  const currentPage = Math.max(1, parseInt(page) || 1);

  const { data: devicesRes, isLoading: isDevicesPending } = useDevices({
    page: currentPage,
    limit: 10,
    search: debouncedSearchQuery || undefined,
    assignmentStatus: selectedTab === "ALL" ? undefined : (selectedTab as DeviceAssignmentStatus),
    deviceStatus: selectedFilter === "" ? undefined : (selectedFilter as DeviceStatus),
  });

  const devices = devicesRes?.devices || [];
  const totalPages = devicesRes?.totalPages || 1;
  const totalDevices = devicesRes?.total;

  const { refetch: refetchExport, isFetching: exporting } = useExportDevices({ enabled: false });
  const { user } = useAuth();
  const isRetailer = isRetailerRole(user?.businessRole);
  const businessRole = user?.businessRole as BusinessRole;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isShowingNewDeviceModal, setIsShowingNewDeviceModal] = useState(false);
  const [isShowingAssignDeviceModal, setIsShowingAssignDeviceModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<StaffDevice | null>(null);
  const [selectedDevices, setSelectedDevices] = useState<StaffDevice[]>([]);
  const [bulkActionMode, setBulkActionMode] = useState<BulkActionMode>(null);
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isAppsModalOpen, setIsAppsModalOpen] = useState(false);
  const [clearSelectionTrigger, setClearSelectionTrigger] = useState(0);

  const resetBulkAction = () => {
    setBulkActionMode(null);
    setSelectedDevices([]);
    setClearSelectionTrigger((prev) => prev + 1);
  };

  const handleBulkActionSelect = (mode: Exclude<BulkActionMode, null>) => {
    if (selectedDevices.length === 0) {
      toast({
        title: "Action Required",
        message: "select a device for this action",
        type: "error",
      });
      return;
    }
    setBulkActionMode(mode);
  };

  const handleBulkProceed = () => {
    if (bulkActionMode === "message") setIsComposeModalOpen(true);
    else if (bulkActionMode === "suspend" || bulkActionMode === "unsuspend") setIsAppsModalOpen(true);
    else setIsConfirmModalOpen(true);
  };

  const handleDeviceAssigned = async () => {
    await Promise.all([
      selectedDevice?.id
        ? queryClient.invalidateQueries({ queryKey: deviceKeys.item(selectedDevice.id) })
        : Promise.resolve(),
      queryClient.invalidateQueries({ queryKey: deviceKeys.list({}) }),
    ]);
  };

  const handleExport = async () => {
    const result = await refetchExport();
    const link = result.data?.data?.link;
    if (!link) return;
    const a = document.createElement("a");
    a.href = link;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleAssignDevice = (device: StaffDevice) => {
    setIsShowingAssignDeviceModal(true);
    setSelectedDevice(device);
  };

  const handleShowToast = (message: string) => {
    toast({ title: "Device Assignment", message, type: "error" });
  };

  return {
    searchQuery,
    setSearchQuery,
    selectedTab,
    setSelectedTab,
    selectedFilter,
    setSelectedFilter,
    currentPage,
    totalPages,
    totalDevices,
    devices,
    isDevicesPending,
    exporting,
    isRetailer,
    businessRole,
    isShowingNewDeviceModal,
    setIsShowingNewDeviceModal,
    isShowingAssignDeviceModal,
    setIsShowingAssignDeviceModal,
    selectedDevice,
    selectedDevices,
    setSelectedDevices,
    bulkActionMode,
    isComposeModalOpen,
    setIsComposeModalOpen,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    isAppsModalOpen,
    setIsAppsModalOpen,
    clearSelectionTrigger,
    handlePageChange: (nextPage: number) => setPage(String(nextPage)),
    handleExport,
    handleAssignDevice,
    handleDeviceAssigned,
    handleShowToast,
    handleBulkActionSelect,
    handleBulkProceed,
    resetBulkAction,
  };
}
