"use client";

import { format } from "date-fns";
import { Trash2Icon, X } from "lucide-react";
import type { MDMDeviceDetailsResponse } from "../types";

interface DeviceHeroCardProps {
  deviceResponse: MDMDeviceDetailsResponse;
  mdmDeviceId: string;
  zoneName: string;
  appRole?: string;
  isRetailerAdmin: boolean;
  onOpenReassign: () => void;
  onOpenMarkAsReturned: () => void;
  onOpenDelete: () => void;
}

function formatDateTime(dateStr?: string | null) {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy, h:mm a");
  } catch {
    return "-";
  }
}

export function DeviceHeroCard({
  deviceResponse,
  mdmDeviceId,
  zoneName,
  appRole,
  isRetailerAdmin,
  onOpenReassign,
  onOpenMarkAsReturned,
  onOpenDelete,
}: DeviceHeroCardProps) {
  const deviceDetails = deviceResponse?.deviceDetails;
  const deviceStatus: string =
    (deviceDetails?.deviceStatus as string) || (deviceDetails as any)?.status || "UNKNOWN";
  const isStatusActive = deviceStatus === "ACTIVE";
  const isStatusPending = deviceStatus === "PENDING" || deviceStatus === "UNASSIGNED";

  return (
    <div className="surface dd-hero">
      <div className="dd-hero-top">
        <div className="dd-hero-id">
          <div className="dd-avatar" id="ddAvatar">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
              <rect x="7" y="2" width="10" height="20" rx="2" />
            </svg>
          </div>
          <div>
            <div className="dd-hero-title" id="ddTitle">
              {(deviceDetails as any)?.name ||
                deviceDetails?.model ||
                (deviceResponse?.data as any)?.model ||
                "Device"}
            </div>
            <div className="dd-hero-sub" id="ddDeviceId">
              {deviceDetails?.id || mdmDeviceId}
            </div>
          </div>
        </div>

        <div className="dd-hero-actions">
          <button
            type="button"
            className="dd-action-btn"
            aria-label="Refresh"
            onClick={() => window.location.reload()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.5 9a9 9 0 0114.85-3.36L23 10M1 14l4.65 4.36A9 9 0 0020.5 15" />
            </svg>
          </button>

          {appRole === "BUSINESS" && !isRetailerAdmin && (
            <>
              {deviceDetails?.assignmentStatus === "RETURNED" ? (
                <button
                  type="button"
                  className="dd-action-btn primary"
                  style={{
                    width: "auto",
                    padding: "0 14px",
                    height: "34px",
                    borderRadius: "9px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    gap: "6px",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                  onClick={onOpenReassign}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17 1l4 4-4 4" />
                    <path d="M3 11V9a4 4 0 014-4h14" />
                    <path d="M7 23l-4-4 4-4" />
                    <path d="M21 13v2a4 4 0 01-4 4H3" />
                  </svg>
                  <span>Reassign device</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="dd-action-btn"
                  style={{
                    width: "auto",
                    padding: "0 14px",
                    height: "34px",
                    borderRadius: "9px",
                    fontSize: "12.5px",
                    fontWeight: "600",
                    gap: "6px",
                    display: "inline-flex",
                    alignItems: "center",
                    borderColor: "var(--coral-border)",
                    color: "var(--coral)",
                  }}
                  onClick={onOpenMarkAsReturned}
                >
                  <X size={15} />
                  <span>Mark as returned</span>
                </button>
              )}
            </>
          )}

          {appRole === "PARENT" && (
            <button
              type="button"
              className="dd-action-btn"
              style={{ borderColor: "var(--coral-border)", color: "var(--coral)" }}
              aria-label="Delete"
              onClick={onOpenDelete}
            >
              <Trash2Icon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="dd-hero-chips">
        <span className="dd-chip" id="ddStatusChip">
          <span
            className="dot"
            id="ddStatusDot"
            style={{
              background: isStatusActive ? "#01DB5E" : isStatusPending ? "#FFB020" : "#FF6857",
            }}
          />
          <span id="ddStatusText">{deviceStatus}</span>
        </span>

        <span className="dd-chip">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          Zone <b id="ddZone">{zoneName}</b>
        </span>

        <span className="dd-chip">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <path d="M12 18h.01" />
          </svg>
          OS{" "}
          <b id="ddOperatingSystem">
            {deviceDetails?.operatingSystem || (deviceResponse?.data as any)?.osType || "-"}
          </b>
        </span>

        <span className="dd-chip">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" />
          </svg>
          Last seen{" "}
          <b id="ddLastSeen">
            {formatDateTime(deviceDetails?.lastSeenAt || deviceDetails?.updatedAt)}
          </b>
        </span>

        <span className="dd-chip">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M3 9h18M8 2v4M16 2v4" />
          </svg>
          Registered <b id="ddRegDate">{formatDateTime(deviceDetails?.createdAt)}</b>
        </span>
      </div>
    </div>
  );
}
