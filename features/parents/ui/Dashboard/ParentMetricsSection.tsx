"use client";

import { Skeleton } from "@/shared/ui/skeleton";
import { HardDrive, BatteryCharging, Cpu } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface ParentMetricsSectionProps {
  hardwareData: any;
  isPending: boolean;
}

export function ParentMetricsSection({ hardwareData, isPending }: ParentMetricsSectionProps) {
  if (isPending) {
    return (
      <div className="grid gap-5 md:grid-cols-3">
        <Skeleton className="h-36 rounded-[var(--radius-lg)]" />
        <Skeleton className="h-36 rounded-[var(--radius-lg)]" />
        <Skeleton className="h-36 rounded-[var(--radius-lg)]" />
      </div>
    );
  }

  const hardwareInfo = hardwareData?.hardwareInfo || hardwareData?.data?.hardwareInfo || {};
  const realTimeStats = hardwareData?.realTimeStats || hardwareData?.data?.realTimeStats || {};

  const rawBattery = realTimeStats?.batteryLevel;
  const hasBattery = typeof rawBattery === "number";
  const batteryLevel = hasBattery ? Math.min(100, Math.max(0, Math.round(rawBattery))) : 0;

  const rawCpu = realTimeStats?.cpuUtilization;
  const hasCpu = typeof rawCpu === "number";
  const cpuUtilization = hasCpu ? Math.min(100, Math.max(0, Math.round(rawCpu))) : 0;

  // Storage calculation strictly from backend payload
  const rawStorageUsed = realTimeStats?.internalStorageUsed;
  const rawStorageFree = realTimeStats?.internalStorageFree;
  const rawTotalStorage =
    hardwareInfo?.internalStorageSize ??
    (typeof rawStorageUsed === "number" && typeof rawStorageFree === "number"
      ? rawStorageUsed + rawStorageFree
      : null);

  const hasStorage = typeof rawTotalStorage === "number" && rawTotalStorage > 0;
  const storageUsed = typeof rawStorageUsed === "number" ? rawStorageUsed : 0;
  const storageFree =
    typeof rawStorageFree === "number"
      ? rawStorageFree
      : hasStorage
        ? Math.max(0, rawTotalStorage - storageUsed)
        : 0;

  const toGB = (bytes: number) => (bytes / (1024 * 1024 * 1024)).toFixed(1);
  const usedPercent = hasStorage
    ? Math.min(100, Math.round((storageUsed / rawTotalStorage) * 100))
    : 0;
  const freePercent = hasStorage ? (storageFree / rawTotalStorage) * 100 : 0;

  const storageTone: "green" | "amber" | "coral" = !hasStorage
    ? "amber"
    : freePercent < 10
      ? "coral"
      : freePercent < 30
        ? "amber"
        : "green";

  const batteryTone: "green" | "amber" | "coral" = !hasBattery
    ? "amber"
    : batteryLevel >= 50
      ? "green"
      : batteryLevel >= 20
        ? "amber"
        : "coral";

  const cpuTone: "cyan" | "amber" | "coral" = !hasCpu
    ? "cyan"
    : cpuUtilization < 60
      ? "cyan"
      : cpuUtilization < 85
        ? "amber"
        : "coral";

  const barColors = {
    green: "bg-[var(--green)]",
    cyan: "bg-[var(--cyan)]",
    amber: "bg-[#FFB020]",
    coral: "bg-[var(--coral)]",
  };

  const badgeColors = {
    green: "border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--green)]",
    cyan: "border-[var(--info-border)] bg-[var(--info-tint)] text-[var(--cyan)]",
    amber: "border-[#FFB020]/35 bg-[#FFB020]/12 text-[#FFB020]",
    coral: "border-[var(--coral-border)] bg-[var(--coral-soft)] text-[var(--coral)]",
  };

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {/* Storage Card */}
      <div className="surface flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-wider text-[var(--text-3)] uppercase">
              Storage
            </p>
            {hasStorage ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-[var(--text-1)]">
                  {toGB(storageUsed)} GB
                </span>
                <span className="text-xs font-medium text-[var(--text-3)]">
                  / {toGB(rawTotalStorage)} GB
                </span>
              </div>
            ) : (
              <span className="text-2xl font-extrabold tracking-tight text-[var(--text-3)]">—</span>
            )}
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--green)]">
            <HardDrive className="h-5 w-5" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--card-fill)]">
            <div
              className={cn("h-full rounded-full transition-all duration-500", barColors[storageTone])}
              style={{ width: `${hasStorage ? usedPercent : 0}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-3)]">
              {hasStorage ? `${toGB(storageFree)} GB free` : "No storage data reported"}
            </span>
            {hasStorage && (
              <span className="font-mono font-semibold text-[var(--text-2)]">
                {usedPercent}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Battery Health Card */}
      <div className="surface flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-wider text-[var(--text-3)] uppercase">
              Battery Health
            </p>
            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  "text-2xl font-extrabold tracking-tight",
                  hasBattery ? "text-[var(--text-1)]" : "text-[var(--text-3)]"
                )}
              >
                {hasBattery ? `${batteryLevel}%` : "—"}
              </span>
            </div>
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
              badgeColors[batteryTone]
            )}
          >
            <BatteryCharging className="h-5 w-5" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--card-fill)]">
            <div
              className={cn("h-full rounded-full transition-all duration-500", barColors[batteryTone])}
              style={{ width: `${hasBattery ? batteryLevel : 0}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-3)]">
              {realTimeStats?.batteryHealth || (hasBattery ? "" : "No battery data reported")}
            </span>
            {realTimeStats?.batteryStatus && (
              <span className="font-mono font-semibold text-[var(--text-2)]">
                {realTimeStats.batteryStatus}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* CPU / System Performance Card */}
      <div className="surface flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-wider text-[var(--text-3)] uppercase">
              CPU Utilization
            </p>
            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  "text-2xl font-extrabold tracking-tight",
                  hasCpu ? "text-[var(--text-1)]" : "text-[var(--text-3)]"
                )}
              >
                {hasCpu ? `${cpuUtilization}%` : "—"}
              </span>
            </div>
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
              badgeColors[cpuTone]
            )}
          >
            <Cpu className="h-5 w-5" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--card-fill)]">
            <div
              className={cn("h-full rounded-full transition-all duration-500", barColors[cpuTone])}
              style={{ width: `${hasCpu ? cpuUtilization : 0}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-3)]">
              {hasCpu ? `${100 - cpuUtilization}% available` : "No CPU data reported"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
