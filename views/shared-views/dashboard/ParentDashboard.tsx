"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { ChildrenDropdown } from "@/features/dashboard/business/ui/ChildrenDropdown";
import type { IChildProfile } from "@/features/onboarding/personal/types";
import { ParentMetricsSection } from "@/features/parents/ui/Dashboard/ParentMetricsSection";
import { ParentDevicesSection } from "@/features/parents/ui/Dashboard/ParentDevicesSection";
import { ParentAppsSection } from "@/features/parents/ui/Dashboard/ParentAppsSection";
import { ParentQuickControls } from "@/features/parents/ui/Dashboard/ParentQuickControls";
import { ParentDashboardSkeleton } from "@/features/parents/ui/Dashboard/ParentDashboardSkeleton";
import { ParentChildHeroCard } from "@/features/parents/ui/Dashboard/ParentChildHeroCard";
import {
  NoChildrenEmptyState,
  UnpairedDeviceEmptyState,
} from "@/features/parents/ui/Dashboard/ParentEmptyStates";
import { useParentDashboard } from "@/features/parents/model/useParentDashboard";

const PairDeviceModal = dynamic(
  () =>
    import("@/shared/ui/Modal/Modals/PairDeviceModal").then((mod) => ({
      default: mod.PairDeviceModal,
    })),
  { ssr: false }
);
const AddEditChildModal = dynamic(
  () =>
    import("@/features/child-profile/ui/ChildDetailsModal").then((mod) => ({
      default: mod.AddEditChildModal,
    })),
  { ssr: false }
);
const DeleteChildModal = dynamic(
  () =>
    import("@/features/child-profile/ui/ChildDeleteModal").then((mod) => ({
      default: mod.DeleteChildModal,
    })),
  { ssr: false }
);

export default function ParentDashboard() {
  const {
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
  } = useParentDashboard();

  if (isInitialLoading) return <ParentDashboardSkeleton />;

  return (
    <section className="page active space-y-6" id="page-parent-dashboard">
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1>{user?.firstName ? `Hello, ${user.firstName}` : "Hello"}</h1>
              {childrenList.length > 0 && (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  {childrenList.length} {childrenList.length === 1 ? "child" : "children"}
                </span>
              )}
            </div>
            <p>{currentDate && format(currentDate, "EEEE, MMMM dd, yyyy")}</p>
          </div>
          {childrenList.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <ChildrenDropdown />
              <Link
                href="/children/add"
                className="btn-primary inline-flex items-center gap-1.5 text-xs"
              >
                <Plus className="h-4 w-4" />
                Add child
              </Link>
            </div>
          )}
        </div>
      </div>

      {childrenList.length === 0 && !isFetchingChildren && <NoChildrenEmptyState />}

      {typedChild && (
        <ParentChildHeroCard
          child={typedChild}
          childMetaParts={childMetaParts}
          deviceId={deviceId}
          hasDevice={Boolean(device)}
          deviceStatus={deviceStatus}
          deviceLabel={deviceLabel}
          deviceOs={deviceOs}
          batteryLevel={batteryLevel}
          onEdit={() => setShowEdit(true)}
          onDelete={() => setShowDelete(true)}
        />
      )}

      {typedChild && !device && (
        <UnpairedDeviceEmptyState
          childName={typedChild.name}
          onPairDevice={() => setIsPairNewDeviceModalOpen(true)}
        />
      )}

      {typedChild && device && (
        <div className="space-y-6">
          <ParentMetricsSection
            hardwareData={hardwareData}
            isPending={isHardwarePending && !!deviceId}
          />

          <div className="grid items-stretch gap-6 lg:grid-cols-2">
            <ParentDevicesSection
              device={device}
              deviceId={deviceId}
              childName={typedChild?.name}
              childId={typedChild?.id}
              hardwareData={hardwareData}
              isLoadingChild={isLoadingChild && !!selectedChildId && selectedChildId !== "all"}
              onPairDevice={() => setIsPairNewDeviceModalOpen(true)}
            />

            <ParentAppsSection
              appsData={appsData}
              isPending={isAppsPending && !!deviceId}
              deviceId={deviceId}
              childId={typedChild.id}
            />
          </div>

          <ParentQuickControls deviceId={deviceId} childId={typedChild.id} />
        </div>
      )}

      {typedChild && isPairNewDeviceModalOpen && (
        <PairDeviceModal
          open={isPairNewDeviceModalOpen}
          onOpenChange={setIsPairNewDeviceModalOpen}
          childId={typedChild.id}
        />
      )}

      {typedChild && showEdit && (
        <AddEditChildModal
          open={showEdit}
          onOpenChange={setShowEdit}
          initialData={childData as IChildProfile}
        />
      )}

      {typedChild && showDelete && (
        <DeleteChildModal
          open={showDelete}
          onOpenChange={setShowDelete}
          data={childData as IChildProfile}
          title="Are you sure you want to delete this child profile?"
          description={`Deleting ${typedChild?.name || "this child"}'s profile cannot be reverted. Are you sure?`}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
          onConfirm={handleDelete}
          variant="destructive"
        />
      )}
    </section>
  );
}
