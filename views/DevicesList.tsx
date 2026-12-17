"use client";

import dynamic from "next/dynamic";
import { getDevicesColumns } from "@/features/device/columns";
import DevicesTable from "@/features/business-users/users/ui/DevicesTable";
import BulkActionBar from "@/features/business-users/users/ui/BulkActionBar";
import type { StaffDevice } from "@/entities/device";
import {
  BULK_ACTION_CONFIG,
  useDevicesListPage,
} from "@/features/device/model/useDevicesListPage";
import { DevicesToolbar } from "@/features/device/ui/DevicesToolbar";

const NewDeviceModal = dynamic(
  () => import("@/features/business-users/users/ui/NewDeviceModal"),
  { ssr: false }
);
const ReassignDeviceModal = dynamic(
  () => import("@/features/business-users/users/ui/ReassignDeviceModal"),
  { ssr: false }
);
const BulkMessageModal = dynamic(
  () => import("@/features/business-users/users/ui/BulkMessageModal"),
  { ssr: false }
);
const BulkActionConfirmModal = dynamic(
  () => import("@/features/business-users/users/ui/BulkActionConfirmModal"),
  { ssr: false }
);
const SuspendAppsModal = dynamic(
  () => import("@/features/business-users/users/ui/SuspendAppsModal"),
  { ssr: false }
);

export default function DevicesList() {
  const {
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
    handlePageChange,
    handleExport,
    handleAssignDevice,
    handleDeviceAssigned,
    handleShowToast,
    handleBulkActionSelect,
    handleBulkProceed,
    resetBulkAction,
  } = useDevicesListPage();

  const bulkConfig = bulkActionMode ? BULK_ACTION_CONFIG[bulkActionMode] : null;

  return (
    <section className="page active" id="page-devices">
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <div className="flex items-center gap-3">
              <h1>Devices</h1>
              {totalDevices !== undefined && (
                <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  {totalDevices} total
                </span>
              )}
            </div>
            <p>Manage every device financed, leased, or issued to your fleet.</p>
          </div>
          {!isRetailer && (
            <button
              type="button"
              className="btn-primary cursor-pointer"
              onClick={() => setIsShowingNewDeviceModal(true)}
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              New device
            </button>
          )}
        </div>
      </div>

      <div className="surface table-panel">
        <DevicesToolbar
          selectedTab={selectedTab}
          onSelectTab={setSelectedTab}
          totalDevices={totalDevices}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedFilter={selectedFilter}
          onSelectFilter={setSelectedFilter}
          exporting={exporting}
          onExport={handleExport}
          isRetailer={isRetailer}
          onSelectBulkAction={handleBulkActionSelect}
        />

        {!isRetailer && bulkConfig && (
          <BulkActionBar
            selectedCount={selectedDevices.length}
            totalCount={devices.length}
            title={bulkConfig.title}
            buttonText={bulkConfig.buttonText}
            variant={bulkConfig.variant}
            onProceed={handleBulkProceed}
            onCancel={resetBulkAction}
          />
        )}

        <DevicesTable
          data={devices}
          columns={getDevicesColumns(handleAssignDevice, businessRole, handleShowToast)}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          isLoading={isDevicesPending}
          selectable={!isRetailer}
          disableRowClick={isRetailer}
          onRowSelect={(selected) => setSelectedDevices(selected as StaffDevice[])}
          clearSelectionTrigger={clearSelectionTrigger}
        />
      </div>

      {isShowingNewDeviceModal && (
        <NewDeviceModal open={isShowingNewDeviceModal} onOpenChange={setIsShowingNewDeviceModal} />
      )}

      {isShowingAssignDeviceModal && selectedDevice && (
        <ReassignDeviceModal
          open={isShowingAssignDeviceModal}
          onOpenChange={setIsShowingAssignDeviceModal}
          selectedDevice={selectedDevice}
          type="ASSIGN"
          refetch={handleDeviceAssigned}
        />
      )}

      {isComposeModalOpen && (
        <BulkMessageModal
          open={isComposeModalOpen}
          onOpenChange={setIsComposeModalOpen}
          selectedDevices={selectedDevices}
          onSuccess={resetBulkAction}
        />
      )}

      {isConfirmModalOpen && bulkActionMode && ["wipe", "lock", "unlock"].includes(bulkActionMode) && (
        <BulkActionConfirmModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          selectedDevices={selectedDevices}
          actionType={bulkActionMode as "wipe" | "lock" | "unlock"}
          onSuccess={resetBulkAction}
        />
      )}

      {isAppsModalOpen && bulkActionMode && ["suspend", "unsuspend"].includes(bulkActionMode) && (
        <SuspendAppsModal
          open={isAppsModalOpen}
          onOpenChange={setIsAppsModalOpen}
          selectedDevices={selectedDevices}
          actionType={bulkActionMode as "suspend" | "unsuspend"}
          onSuccess={resetBulkAction}
        />
      )}
    </section>
  );
}
