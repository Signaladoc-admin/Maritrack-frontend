"use client";

import { cn } from "@/shared/lib/utils";
import type { ActionFilter } from "../lib/formatters";
import { AuditLogIcon } from "./AuditLogIcon";

interface AuditLogFilterRailProps {
  activeFilter: ActionFilter;
  counts: { all: number; DEVICE_ENROLLED: number; CREATE_DEVICE: number };
  onFilterChange: (filter: ActionFilter) => void;
}

const FILTER_OPTIONS: { id: ActionFilter; label: string; countKey: keyof AuditLogFilterRailProps["counts"] }[] = [
  { id: "ALL", label: "All activity", countKey: "all" },
  { id: "DEVICE_ENROLLED", label: "Device enrolled", countKey: "DEVICE_ENROLLED" },
  { id: "CREATE_DEVICE", label: "Create device", countKey: "CREATE_DEVICE" },
];

export function AuditLogFilterRail({
  activeFilter,
  counts,
  onFilterChange,
}: AuditLogFilterRailProps) {
  return (
    <div
      className="dd-rail filter-rail"
      style={{ position: "sticky", top: "100px" }}
      id="logFilters"
    >
      {FILTER_OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={cn("filter-chip", activeFilter === opt.id && "active")}
          onClick={() => onFilterChange(opt.id)}
        >
          <span className="fc-left">
            <AuditLogIcon actionType={opt.id === "ALL" ? undefined : opt.id} />
            {opt.label}
          </span>
          <span className="count">{counts[opt.countKey]}</span>
        </button>
      ))}
    </div>
  );
}
