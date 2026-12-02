"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { isRetailerRole } from "@/entities/user/model/user.schema";
import { useAuth } from "@/shared/auth/AuthProvider";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useDeviceMessages } from "@/entities/device";
import { useDeviceDetail } from "@/features/device/model/useDeviceDetail";
import type { MDMDeviceDetailsResponse } from "@/features/device/types";
import { useBusinessZone } from "@/features/mdm-sync/model/useMdmSync";
import { useParentChildren } from "@/entities/children/model/useChildren";
import type { Child } from "@/features/child-profile/model/types";

export function useDevicePage() {
  const router = useRouter();
  const params = useParams<{ device: string }>();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  const isRetailer = isRetailerRole(user?.businessRole);
  const isRetailerAdmin = user?.businessRole === "RETAILER_ADMIN";

  useEffect(() => {
    if (isRetailer) {
      router.replace("/devices");
    }
  }, [isRetailer, router]);

  const isParent = !isRetailer && user?.appRole === "PARENT";
  const mdmDeviceId = params.device;

  const { data: parentChildrenRes } = useParentChildren({ enabled: isParent });
  const childrenList: Child[] = (parentChildrenRes?.data as Child[]) || [];
  const queryChildId = searchParams?.get("childId");
  const linkedChild =
    childrenList.find(
      (c) =>
        (queryChildId && c.id === queryChildId) ||
        c.device?.mdmId === mdmDeviceId ||
        c.device?.mdmDeviceId === mdmDeviceId ||
        c.device?.id === mdmDeviceId
    ) || null;

  const handleBack = () => {
    if (isParent) {
      if (linkedChild?.id) {
        router.push(`/child/${linkedChild.id}`);
      } else if (queryChildId) {
        router.push(`/child/${queryChildId}`);
      } else {
        router.push("/children");
      }
    } else {
      router.push("/devices");
    }
  };

  const { data: hardwareData, isLoading: isLoadingHardwareData } = useDeviceDetail(
    mdmDeviceId,
    "hardware",
    { enabled: !!mdmDeviceId }
  );
  const deviceResponse: MDMDeviceDetailsResponse = hardwareData;
  const deviceDetails = deviceResponse?.deviceDetails;

  const { data: messagesData } = useDeviceMessages(deviceDetails?.id || mdmDeviceId || "", {
    limit: 1,
  });
  const messageCount =
    (messagesData as any)?.total ??
    (Array.isArray((messagesData as any)?.messages) ? (messagesData as any).messages.length : 0);

  const { data: businessZone } = useBusinessZone({ enabled: user?.appRole === "BUSINESS" });
  const zoneName = (deviceDetails as any)?.zone?.name || businessZone?.name || "-";

  const initialTab = searchParams?.get("tab") || "general";
  const rawInitialTab = initialTab === "app-control" ? "appcontrol" : initialTab;
  const normalizedInitialTab =
    isRetailerAdmin && rawInitialTab === "actions" ? "general" : rawInitialTab;

  const [activeTab, setActiveTab] = useState(normalizedInitialTab);
  const [showDelete, setShowDelete] = useState(false);
  const [showMarkAsReturned, setShowMarkAsReturned] = useState(false);
  const [showReassign, setShowReassign] = useState(false);

  const handleTabChange = (tab: string) => {
    if (isRetailerAdmin && tab === "actions") return;
    setActiveTab(tab);
    const deviceId = params?.device || "device-id";
    try {
      window.history.replaceState(null, "", `/devices/${deviceId}?tab=${tab}`);
    } catch {
      router.push(`/devices/${deviceId}?tab=${tab}`);
    }
  };

  const isAppControlActive = activeTab === "appcontrol" || activeTab === "app-control";

  return {
    user,
    isMobile,
    isRetailer,
    isRetailerAdmin,
    isParent,
    mdmDeviceId,
    isLoadingHardwareData,
    deviceResponse,
    deviceDetails,
    messageCount,
    zoneName,
    activeTab,
    isAppControlActive,
    showDelete,
    setShowDelete,
    showMarkAsReturned,
    setShowMarkAsReturned,
    showReassign,
    setShowReassign,
    handleBack,
    handleTabChange,
  };
}
