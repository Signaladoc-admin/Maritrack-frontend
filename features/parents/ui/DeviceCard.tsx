"use client";

import { useDeviceDetail } from "@/features/device/model/useDeviceDetail";
import { Smartphone, BatteryCharging, ArrowRight } from "lucide-react";
import React from "react";

const DeviceCard = ({
  device,
  childName,
  onClick,
  hardwareData: initialHardwareData,
}: {
  device: any;
  childName?: string;
  onClick: () => void;
  hardwareData?: any;
}) => {
  const deviceId = device?.deviceId || device?.mdmId || device?.mdmDeviceId || device?.id || "";

  const { data: fetchedHardwareData } = useDeviceDetail(deviceId, "hardware", {
    enabled: !!deviceId && !initialHardwareData,
  });

  const hardwareData = initialHardwareData || fetchedHardwareData;
  const rawBattery =
    hardwareData?.data?.realTimeStats?.batteryLevel ??
    hardwareData?.realTimeStats?.batteryLevel ??
    null;
  const batteryLevel = typeof rawBattery === "number" ? Math.round(rawBattery) : null;

  const manufacturer =
    device?.manufacturer ||
    hardwareData?.deviceDetails?.manufacturer ||
    (hardwareData?.data as any)?.manufacturer ||
    "";
  const modelName =
    device?.model ||
    hardwareData?.deviceDetails?.model ||
    (hardwareData?.data as any)?.model ||
    "";
  const deviceModelDisplay =
    [manufacturer, modelName].filter(Boolean).join(" · ") || device?.serialNumber || "—";

  const status: string | null =
    device?.deviceStatus ||
    hardwareData?.deviceDetails?.deviceStatus ||
    (device as any)?.status ||
    null;
  const isOnline = status === "ACTIVE";

  const osType =
    device?.operatingSystem ||
    hardwareData?.deviceDetails?.operatingSystem ||
    hardwareData?.data?.osType ||
    (hardwareData?.deviceDetails as any)?.osType ||
    device?.osType ||
    "—";

  return (
    <div
      onClick={onClick}
      className="surface group flex h-full cursor-pointer flex-col justify-between rounded-[var(--radius-lg)] p-6 transition-all hover:border-[var(--card-line-strong)]"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[var(--text-1)] transition-colors group-hover:text-[var(--accent)]">
                {childName ? `${childName}'s Device` : deviceModelDisplay}
              </h4>
              <p className="text-xs text-[var(--text-3)]">{deviceModelDisplay}</p>
            </div>
          </div>

          {status && (
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-bold ${
                isOnline
                  ? "border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--green)]"
                  : "border-[var(--coral-border)] bg-[var(--coral-soft)] text-[var(--coral)]"
              }`}
            >
              {status}
            </span>
          )}
        </div>

        <div className="my-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--card-line)] bg-[var(--card-fill)] p-3">
            <div className="mb-1 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
              Battery
            </div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--text-1)]">
              <BatteryCharging className="h-4 w-4 text-[var(--green)]" />
              <span>{batteryLevel !== null ? `${batteryLevel}%` : "—"}</span>
            </div>
          </div>
          <div className="rounded-lg border border-[var(--card-line)] bg-[var(--card-fill)] p-3">
            <div className="mb-1 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
              OS
            </div>
            <div className="truncate text-sm font-bold text-[var(--text-1)]">{osType}</div>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[var(--card-line)] pt-4">
        <span className="text-xs font-medium text-[var(--text-2)]">Manage device controls</span>
        <span className="flex items-center gap-1 text-xs font-bold text-[var(--green)] transition-transform group-hover:translate-x-0.5">
          View details <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
};

export default DeviceCard;
