"use client";

import Link from "next/link";
import {
  BatteryCharging,
  Edit2Icon,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Trash2Icon,
} from "lucide-react";
import type { Child as ChildType } from "@/features/child-profile/model/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar/Avatar";
import { getInitials } from "@/shared/lib/utils";

interface ParentChildHeroCardProps {
  child: ChildType;
  childMetaParts: string[];
  deviceId: string;
  hasDevice: boolean;
  deviceStatus: string | null;
  deviceLabel: string;
  deviceOs: string | null;
  batteryLevel: number | null;
  onEdit: () => void;
  onDelete: () => void;
}

export function ParentChildHeroCard({
  child,
  childMetaParts,
  deviceId,
  hasDevice,
  deviceStatus,
  deviceLabel,
  deviceOs,
  batteryLevel,
  onEdit,
  onDelete,
}: ParentChildHeroCardProps) {
  const isDeviceOnline = deviceStatus === "ACTIVE";
  const serialNumber = child.device?.serialNumber;

  return (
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
              <AvatarImage src={child.imageUrl ?? undefined} alt={child.name} />
              <AvatarFallback className="bg-[var(--surface)] text-base font-bold text-[var(--accent)]">
                {getInitials(child.name)}
              </AvatarFallback>
            </Avatar>
            {deviceStatus && (
              <span
                className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--surface)]"
                style={{ background: isDeviceOnline ? "#01DB5E" : "#FF6857" }}
              />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-extrabold tracking-tight text-[var(--text-1)]">
                {child.name}
              </h2>
              {childMetaParts.length > 0 && (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-1)]">
                  {childMetaParts.join(" · ")}
                </span>
              )}
            </div>
            {(deviceLabel || serialNumber) && (
              <p className="mt-1 text-xs text-[var(--text-2)]">
                {[deviceLabel, serialNumber].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </div>

        <div className="dd-hero-actions">
          {hasDevice && deviceId && (
            <Link
              href={`/devices/${deviceId}?childId=${child.id}`}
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
            onClick={onEdit}
            className="dd-action-btn cursor-pointer"
            style={{ background: "var(--surface)" }}
            aria-label="Edit child profile"
            title="Edit child profile"
          >
            <Edit2Icon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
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
                style={{ background: isDeviceOnline ? "#01DB5E" : "#FF6857" }}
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
  );
}
