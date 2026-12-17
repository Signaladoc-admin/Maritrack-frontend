"use client";

import { useEffect, useState } from "react";
import { useDeviceDetail } from "@/features/device/model/useDeviceDetail";
import { useParentStore } from "@/shared/stores/user.store";
import { useGetChild, useDeleteChild } from "@/features/child-profile/model/useGetChildrenProfile";
import type { Child as ChildType } from "@/features/child-profile/model/types";
import { useParentChildren } from "@/entities/children/model/useChildren";
import { useAuth } from "@/shared/auth/AuthProvider";

export function useParentDashboard() {
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);
  const [isPairNewDeviceModalOpen, setIsPairNewDeviceModalOpen] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const { selectedChildId, setSelectedChildId } = useParentStore();
  const { user } = useAuth();
  const { mutateAsync: deleteChild, isPending: isDeleting } = useDeleteChild();

  const { data: parentChildrenRes, isLoading: isFetchingChildren } = useParentChildren();
  const childrenList: ChildType[] = parentChildrenRes?.data ?? [];

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  useEffect(() => {
    if ((!selectedChildId || selectedChildId === "all") && childrenList.length > 0) {
      setSelectedChildId(childrenList[0].id);
    }
  }, [childrenList, selectedChildId, setSelectedChildId]);

  const { data: childData, isLoading: isLoadingChild } = useGetChild(
    selectedChildId && selectedChildId !== "all" ? selectedChildId : ""
  );

  const typedChild =
    (childData as ChildType | undefined) || childrenList.find((c) => c.id === selectedChildId);
  const device = typedChild?.device ?? null;
  const deviceId = device?.mdmId || device?.mdmDeviceId || device?.id || "";

  const { data: hardwareData, isPending: isHardwarePending } = useDeviceDetail(
    deviceId,
    "hardware",
    { enabled: !!deviceId }
  );

  const { data: appsData, isPending: isAppsPending } = useDeviceDetail(deviceId, "apps", {
    enabled: !!deviceId,
  });

  const handleDelete = async () => {
    if (!typedChild) return;
    await deleteChild(typedChild.id);
    setShowDelete(false);
    if (childrenList.length > 1) {
      const remaining = childrenList.filter((c) => c.id !== typedChild.id);
      setSelectedChildId(remaining[0]?.id || "");
    } else {
      setSelectedChildId("");
    }
  };

  const genderLabel =
    typedChild?.gender === "FEMALE"
      ? "Daughter"
      : typedChild?.gender === "MALE"
        ? "Son"
        : typedChild?.gender || "";

  const childMetaParts = [
    genderLabel,
    typedChild?.age != null ? `${typedChild.age} yrs` : "",
  ].filter(Boolean);

  const deviceStatus: string | null =
    device?.deviceStatus ||
    hardwareData?.deviceDetails?.deviceStatus ||
    (device as any)?.status ||
    null;

  const deviceLabel = [
    device?.manufacturer || hardwareData?.deviceDetails?.manufacturer,
    device?.model || hardwareData?.deviceDetails?.model,
  ]
    .filter(Boolean)
    .join(" ");

  const deviceOs =
    device?.operatingSystem ||
    hardwareData?.deviceDetails?.operatingSystem ||
    hardwareData?.data?.osType ||
    null;

  const rawBattery =
    hardwareData?.realTimeStats?.batteryLevel ??
    hardwareData?.data?.realTimeStats?.batteryLevel ??
    null;
  const batteryLevel = typeof rawBattery === "number" ? Math.round(rawBattery) : null;

  const isInitialLoading =
    (isFetchingChildren || isLoadingChild) && !typedChild && childrenList.length === 0;

  return {
    user,
    currentDate,
    childrenList,
    selectedChildId,
    childData,
    typedChild,
    device,
    deviceId,
    hardwareData,
    appsData,
    isFetchingChildren,
    isLoadingChild,
    isHardwarePending,
    isAppsPending,
    isInitialLoading,
    isDeleting,
    childMetaParts,
    deviceStatus,
    deviceLabel,
    deviceOs,
    batteryLevel,
    isPairNewDeviceModalOpen,
    setIsPairNewDeviceModalOpen,
    showEdit,
    setShowEdit,
    showDelete,
    setShowDelete,
    handleDelete,
  };
}
