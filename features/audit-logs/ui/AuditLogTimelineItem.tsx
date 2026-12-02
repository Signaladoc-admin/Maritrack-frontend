"use client";

import type { AuditLogItem } from "@/entities/audit-log";
import { cn } from "@/shared/lib/utils";
import {
  formatLogTime,
  getActionMeta,
  getActorDisplay,
  getDeviceDisplay,
  getLogTitle,
} from "../lib/formatters";
import { AuditLogIcon } from "./AuditLogIcon";

interface AuditLogTimelineItemProps {
  log: AuditLogItem;
  onSelect: (log: AuditLogItem) => void;
}

export function AuditLogTimelineItem({ log, onSelect }: AuditLogTimelineItemProps) {
  const meta = getActionMeta(log.actionType);
  const title = getLogTitle(log);
  const actor = getActorDisplay(log);
  const deviceLabel = getDeviceDisplay(log);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(log)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(log);
        }
      }}
      className="timeline-item group -mx-3 cursor-pointer rounded-xl px-3 transition-colors hover:bg-[var(--card-hover)]"
    >
      <div className={cn("tl-icon", meta.tone)}>
        <AuditLogIcon actionType={log.actionType} />
      </div>

      <div className="tl-body">
        <div className="tl-title flex flex-wrap items-center gap-2">
          <span>{title}</span>
          <span
            className={cn(
              "inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold tracking-wide",
              meta.badgeClass
            )}
          >
            {meta.badgeLabel}
          </span>
        </div>
        <div className="tl-meta">{[meta.label, deviceLabel, actor].filter(Boolean).join(" · ")}</div>
      </div>

      <div className="tl-time flex items-center gap-2">
        <span>{formatLogTime(log.createdAt)}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-70"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </div>
    </div>
  );
}
