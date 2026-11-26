"use client";

import { useEffect, useState } from "react";
import { ChildrenDropdown } from "@/features/dashboard/business/ui/ChildrenDropdown";
import { format } from "date-fns";
import { useDeviceDetail } from "@/features/device/model/useDeviceDetail";
import { useParentStore } from "@/shared/stores/user.store";
import { useGetChild, useDeleteChild } from "@/features/child-profile/model/useGetChildrenProfile";
import { Child as ChildType } from "@/features/child-profile/model/types";
import { AddEditChildModal } from "@/features/child-profile/ui/ChildDetailsModal";
import { DeleteChildModal } from "@/features/child-profile/ui/ChildDeleteModal";
import { IChildProfile } from "@/features/onboarding/personal/types";
import { ParentMetricsSection } from "@/features/parents/ui/Dashboard/ParentMetricsSection";
import { ParentDevicesSection } from "@/features/parents/ui/Dashboard/ParentDevicesSection";
import { ParentAppsSection } from "@/features/parents/ui/Dashboard/ParentAppsSection";
import { ParentQuickControls } from "@/features/parents/ui/Dashboard/ParentQuickControls";
import { ParentDashboardSkeleton } from "@/features/parents/ui/Dashboard/ParentDashboardSkeleton";
import { getInitials } from "@/shared/lib/utils";
import {
  Edit2Icon,
  Trash2Icon,
  Plus,
  Smartphone,
  User,
  ShieldCheck,
  BatteryCharging,
  ExternalLink,
  QrCode,
} from "lucide-react";
import { PairDeviceModal } from "@/shared/ui/Modal/Modals/PairDeviceModal";
import { useParentChildren } from "@/entities/children/model/useChildren";
import { useAuth } from "@/shared/auth/AuthProvider";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar/Avatar";

export default function ParentDashboard() {
  const [currentDate, setCurrentDate] = useState<Date | undefined>(undefined);
  const [isPairNewDeviceModalOpen, setIsPairNewDeviceModalOpen] = useState(false);
  const [showEdit, setShowEdit] = useState<boolean>(false);
  const [showDelete, setShowDelete] = useState<boolean>(false);
  const { selectedChildId, setSelectedChildId } = useParentStore();

  const { mutateAsync: deleteChild, isPending: isDeleting } = useDeleteChild();

  const { data: parentChildrenRes, isLoading: isFetchingChildren } = useParentChildren();
  const childrenList: ChildType[] = parentChildrenRes?.data ?? [];

  // If no child is explicitly selected, pick the first child from backend list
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

  // Fetch device telemetry & installed apps from backend
  const { data: hardwareData, isPending: isHardwarePending } = useDeviceDetail(
    deviceId,
    "hardware",
    {
      enabled: !!deviceId,
    }
  );

  const { data: appsData, isPending: isAppsPending } = useDeviceDetail(deviceId, "apps", {
    enabled: !!deviceId,
  });

  const { user } = useAuth();

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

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

  if ((isFetchingChildren || isLoadingChild) && !typedChild && childrenList.length === 0) {
    return <ParentDashboardSkeleton />;
  }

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
  const isDeviceOnline = deviceStatus === "ACTIVE";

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

  return (
    <section className="page active space-y-6" id="page-parent-dashboard">
      {/* Page Header */}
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

      {/* When no children exist */}
      {childrenList.length === 0 && !isFetchingChildren && (
        <div className="surface flex flex-col items-center justify-center gap-4 rounded-[var(--radius-lg)] border-dashed border-[var(--card-line-strong)] p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
            <User className="h-8 w-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-[var(--text-1)]">No children registered</h3>
            <p className="mx-auto max-w-sm text-sm text-[var(--text-2)]">
              Add your first child profile to begin managing their devices, setting healthy
              boundaries, and monitoring activity.
            </p>
          </div>
          <Link href="/children/add" className="btn-primary mt-2">
            <Plus className="h-4 w-4" /> Add child profile
          </Link>
        </div>
      )}

      {/* Selected Child Info Card — Solid Light Green Background (No Gradient) */}
      {typedChild && (
        <div
          className="surface dd-hero"
          style={{
            background: "var(--accent-tint)",
            borderColor: "var(--accent-border)",
          }}
        >
          <div className="dd-hero-top">
            <div className="dd-hero-id">
              <div className="relative shrink-0">
                <Avatar className="h-16 w-16 border-2 border-[var(--accent-border)] bg-[var(--surface)]">
                  <AvatarImage src={typedChild.imageUrl ?? undefined} alt={typedChild.name} />
                  <AvatarFallback className="bg-[var(--surface)] text-base font-bold text-[var(--accent)]">
                    {getInitials(typedChild.name)}
                  </AvatarFallback>
                </Avatar>
                {deviceStatus && (
                  <span
                    className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--surface)]"
                    style={{
                      background: isDeviceOnline ? "#01DB5E" : "#FF6857",
                    }}
                  />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-extrabold tracking-tight text-[var(--text-1)]">
                    {typedChild.name}
                  </h2>
                  {childMetaParts.length > 0 && (
                    <span className="rounded-full border border-[var(--accent-border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-1)]">
                      {childMetaParts.join(" · ")}
                    </span>
                  )}
                </div>
                {(deviceLabel || device?.serialNumber) && (
                  <p className="mt-1 text-xs text-[var(--text-2)]">
                    {[deviceLabel, device?.serialNumber].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </div>

            <div className="dd-hero-actions">
              {device && deviceId && (
                <Link
                  href={`/devices/${deviceId}?childId=${typedChild.id}`}
                  className="dd-action-btn inline-flex items-center gap-1.5"
                  style={{
                    width: "auto",
                    padding: "0 14px",
                    height: "36px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    background: "var(--surface)",
                  }}
                >
                  <span>Manage device</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setShowEdit(true)}
                className="dd-action-btn cursor-pointer"
                style={{ background: "var(--surface)" }}
                aria-label="Edit child profile"
                title="Edit child profile"
              >
                <Edit2Icon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowDelete(true)}
                className="dd-action-btn cursor-pointer"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--coral-border)",
                  color: "var(--coral)",
                }}
                aria-label="Delete child profile"
                title="Delete child profile"
              >
                <Trash2Icon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {(deviceStatus || deviceLabel || deviceOs || batteryLevel !== null) && (
            <div className="dd-hero-chips">
              {deviceStatus && (
                <span className="dd-chip" style={{ background: "var(--surface)" }}>
                  <span
                    className="dot"
                    style={{
                      background: isDeviceOnline ? "#01DB5E" : "#FF6857",
                    }}
                  />
                  <span>{deviceStatus}</span>
                </span>
              )}

              {deviceLabel && (
                <span className="dd-chip" style={{ background: "var(--surface)" }}>
                  <Smartphone className="h-3.5 w-3.5" />
                  Device <b>{deviceLabel}</b>
                </span>
              )}

              {deviceOs && (
                <span className="dd-chip" style={{ background: "var(--surface)" }}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  OS <b>{deviceOs}</b>
                </span>
              )}

              {batteryLevel !== null && (
                <span className="dd-chip" style={{ background: "var(--surface)" }}>
                  <BatteryCharging className="h-3.5 w-3.5 text-[var(--green)]" />
                  Battery <b>{batteryLevel}%</b>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Child without paired device */}
      {typedChild && !device && (
        <div className="surface flex flex-col items-center justify-center gap-5 rounded-[var(--radius-lg)] border-dashed border-[var(--card-line-strong)] px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
            <QrCode className="h-8 w-8" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="text-lg font-bold text-[var(--text-1)]">
              Pair {typedChild.name}&apos;s device
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-2)]">
              Enroll an Android or iOS device using the Flentra Kids companion app to monitor live
              telemetry, set screen-time boundaries, block apps, and track location.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPairNewDeviceModalOpen(true)}
            className="btn-primary cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Pair new device
          </button>
        </div>
      )}

      {/* Child with paired device: Metrics + Main Grid + Quick Controls */}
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

      {/* Modals */}
      {typedChild && (
        <>
          <PairDeviceModal
            open={isPairNewDeviceModalOpen}
            onOpenChange={setIsPairNewDeviceModalOpen}
            childId={typedChild.id}
          />
          <AddEditChildModal
            open={showEdit}
            onOpenChange={setShowEdit}
            initialData={childData as IChildProfile}
          />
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
        </>
      )}
    </section>
  );
}
