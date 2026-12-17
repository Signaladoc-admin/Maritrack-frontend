"use client";

import type { AuditLogItem } from "@/entities/audit-log";
import Modal from "@/shared/ui/modal";
import { Skeleton } from "@/shared/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import {
  formatFullDateTime,
  getActionMeta,
  getActorDisplay,
  getDeviceDisplay,
  getLogTitle,
} from "../lib/formatters";
import { AuditLogIcon } from "./AuditLogIcon";

interface AuditLogDetailModalProps {
  selectedLogId: string | null;
  activeLog: AuditLogItem | null;
  additionalPayload: Record<string, any> | null;
  hasFullData: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onClose: () => void;
}

export default function AuditLogDetailModal({
  selectedLogId,
  activeLog,
  additionalPayload,
  hasFullData,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onClose,
}: AuditLogDetailModalProps) {
  return (
    <Modal
      isOpen={Boolean(selectedLogId)}
      onClose={onClose}
      title="Audit Log Details"
      subtitle={selectedLogId ? `Log ID: ${selectedLogId}` : undefined}
      className="sm:max-w-xl"
    >
      <div className="mt-2 space-y-4">
        {isLoading && !hasFullData && (
          <div className="space-y-2 rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3">
            <Skeleton className="h-4 w-1/2 rounded" />
            <Skeleton className="h-3 w-3/4 rounded" />
          </div>
        )}

        {isError && !hasFullData && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--coral-border)] bg-[var(--coral-tint)] p-3 text-xs text-[var(--coral)]">
            <span>{errorMessage || "Could not fetch additional details for this audit log."}</span>
            <button type="button" onClick={onRetry} className="shrink-0 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {activeLog && (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-4">
              <div className={cn("tl-icon", getActionMeta(activeLog.actionType).tone)}>
                <AuditLogIcon actionType={activeLog.actionType} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-1)]">
                    {getLogTitle(activeLog)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold",
                      getActionMeta(activeLog.actionType).badgeClass
                    )}
                  >
                    {getActionMeta(activeLog.actionType).badgeLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-3)]">
                  {formatFullDateTime(activeLog.createdAt)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                <div className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                  Action Type
                </div>
                <div className="mt-1 text-xs font-semibold text-[var(--text-1)]">
                  {activeLog.actionType || "-"}
                </div>
              </div>

              <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                <div className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                  Performed By
                </div>
                <div className="mt-1 text-xs font-semibold text-[var(--text-1)]">
                  {getActorDisplay(activeLog)}
                </div>
                {(activeLog.user?.email || activeLog.performedBy?.email) && (
                  <div className="mt-0.5 truncate text-[11px] text-[var(--text-3)]">
                    {activeLog.user?.email || activeLog.performedBy?.email}
                  </div>
                )}
              </div>

              {(getDeviceDisplay(activeLog) || activeLog.deviceId || activeLog.entityId) && (
                <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                  <div className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                    Target / Device
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[var(--text-1)]">
                    {getDeviceDisplay(activeLog) || activeLog.deviceId || activeLog.entityId}
                  </div>
                  {(activeLog.entityType || activeLog.resourceType) && (
                    <div className="mt-0.5 text-[11px] text-[var(--text-3)]">
                      Type: {activeLog.entityType || activeLog.resourceType}
                    </div>
                  )}
                </div>
              )}

              {(activeLog.ipAddress || activeLog.status) && (
                <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                  <div className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                    {activeLog.ipAddress ? "IP Address" : "Status"}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[var(--text-1)]">
                    {activeLog.ipAddress || activeLog.status}
                  </div>
                  {activeLog.ipAddress && activeLog.status && (
                    <div className="mt-0.5 text-[11px] text-[var(--text-3)]">
                      Status: {activeLog.status}
                    </div>
                  )}
                </div>
              )}
            </div>

            {activeLog.userAgent && (
              <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                <div className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                  User Agent
                </div>
                <div className="mt-1 break-all text-xs text-[var(--text-2)]">
                  {activeLog.userAgent}
                </div>
              </div>
            )}

            {additionalPayload && (
              <div className="rounded-xl border border-[var(--card-line)] bg-[var(--card-fill)] p-3.5">
                <div className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
                  Metadata & Details
                </div>
                <pre className="max-h-60 overflow-auto rounded-lg bg-black/20 p-3 text-xs leading-relaxed text-[var(--text-2)]">
                  {JSON.stringify(additionalPayload, null, 2)}
                </pre>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
