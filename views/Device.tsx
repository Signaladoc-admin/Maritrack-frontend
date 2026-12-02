"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/shared/ui/skeleton";
import { DeviceHeaderSkeleton } from "./DeviceHeaderSkeleton";
import { useDevicePage } from "@/features/device/model/useDevicePage";
import { DeviceHeroCard } from "@/features/device/ui/DeviceHeroCard";
import { DeviceTabsBar } from "@/features/device/ui/DeviceTabsBar";

const TabFallback = () => <Skeleton className="h-72 w-full rounded-[var(--radius-lg)]" />;

const General = dynamic(() => import("./General"), { loading: TabFallback });
const WebHistory = dynamic(() => import("./WebHistory"), { loading: TabFallback });
const AppControl = dynamic(() => import("./AppControl"), { loading: TabFallback });
const LocationPage = dynamic(() => import("./Location"), { loading: TabFallback, ssr: false });
const Messages = dynamic(() => import("./Messages"), { loading: TabFallback });
const DeviceActions = dynamic(() => import("./DeviceActions"), { loading: TabFallback });
const DevicesConfigurationSetup = dynamic(
  () => import("@/features/parents/ui/DeviceConfigurationSetup"),
  { loading: TabFallback }
);

const ConfirmationModal = dynamic(
  () =>
    import("@/shared/ui/Modal/Modals/ConfirmationModal").then((mod) => ({
      default: mod.ConfirmationModal,
    })),
  { ssr: false }
);
const MarkAsReturnedModal = dynamic(
  () =>
    import("@/features/device/ui/MarkAsReturnedModal").then((mod) => ({
      default: mod.MarkAsReturnedModal,
    })),
  { ssr: false }
);
const ReassignDeviceModal = dynamic(
  () => import("@/features/business-users/users/ui/ReassignDeviceModal"),
  { ssr: false }
);

const Device = () => {
  const {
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
  } = useDevicePage();

  if (isRetailer) return null;
  if (isLoadingHardwareData) return <DeviceHeaderSkeleton isMobile={isMobile} />;

  return (
    <div className="flex min-h-[500px] w-full flex-col">
      <button type="button" className="dd-back-link" onClick={handleBack}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        {isParent ? "Back" : "Back to devices"}
      </button>

      <DeviceHeroCard
        deviceResponse={deviceResponse}
        mdmDeviceId={mdmDeviceId}
        zoneName={zoneName}
        appRole={user?.appRole}
        isRetailerAdmin={isRetailerAdmin}
        onOpenReassign={() => setShowReassign(true)}
        onOpenMarkAsReturned={() => setShowMarkAsReturned(true)}
        onOpenDelete={() => setShowDelete(true)}
      />

      <DeviceTabsBar
        activeTab={activeTab}
        isAppControlActive={isAppControlActive}
        isRetailerAdmin={isRetailerAdmin}
        messageCount={messageCount}
        onTabChange={handleTabChange}
      />

      <div className="dd-content">
        {activeTab === "general" && (
          <General
            deviceResponse={deviceResponse}
            onNavigateTab={handleTabChange}
            onOpenReassign={() => setShowReassign(true)}
          />
        )}
        {activeTab === "web-history" && <WebHistory />}
        {isAppControlActive && <AppControl />}
        {activeTab === "location" && <LocationPage />}
        {activeTab === "messages" && <Messages deviceId={deviceDetails?.id || mdmDeviceId} />}
        {activeTab === "configuration" && (
          <div className="mx-auto w-full max-w-2xl">
            <DevicesConfigurationSetup
              deviceId={mdmDeviceId}
              userId={deviceDetails?.currentUserId ?? undefined}
            />
          </div>
        )}
        {!isRetailerAdmin && activeTab === "actions" && <DeviceActions />}
      </div>

      {showDelete && (
        <ConfirmationModal
          open={showDelete}
          onOpenChange={setShowDelete}
          title="Are you sure you want to delete this device?"
          description="Deleting this device cannot be reverted. Are you sure?"
          confirmText="Delete"
          onConfirm={() => {}}
          variant="destructive"
        />
      )}

      {showMarkAsReturned && (
        <MarkAsReturnedModal
          open={showMarkAsReturned}
          onOpenChange={setShowMarkAsReturned}
          deviceResponse={deviceResponse}
        />
      )}

      {showReassign && (
        <ReassignDeviceModal
          open={showReassign}
          onOpenChange={setShowReassign}
          selectedDeviceMdmId={mdmDeviceId}
        />
      )}
    </div>
  );
};

export default Device;
