"use client";

import { DownloadCloud } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Loader } from "@/shared/ui/loader";
import { cn } from "@/shared/lib/utils";
import type { BulkActionMode } from "../model/useDevicesListPage";
import { DevicesBulkActionsMenu } from "./DevicesBulkActionsMenu";

interface DevicesToolbarProps {
  selectedTab: string;
  onSelectTab: (tab: string) => void;
  totalDevices?: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedFilter: string;
  onSelectFilter: (val: string) => void;
  exporting: boolean;
  onExport: () => void;
  isRetailer: boolean;
  onSelectBulkAction: (mode: Exclude<BulkActionMode, null>) => void;
}

export function DevicesToolbar({
  selectedTab,
  onSelectTab,
  totalDevices,
  searchQuery,
  onSearchChange,
  selectedFilter,
  onSelectFilter,
  exporting,
  onExport,
  isRetailer,
  onSelectBulkAction,
}: DevicesToolbarProps) {
  return (
    <div className="table-head-row">
      <div className="tabs">
        <button
          type="button"
          className={cn("tab", selectedTab === "ALL" && "active")}
          onClick={() => onSelectTab("ALL")}
        >
          All assets{totalDevices !== undefined ? ` (${totalDevices})` : ""}
        </button>
        <button
          type="button"
          className={cn("tab", selectedTab === "RETURNED" && "active")}
          onClick={() => onSelectTab("RETURNED")}
        >
          Damaged & returned
        </button>
      </div>

      <div className="toolbar-right">
        <div className="search-wrap toolbar-search">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M21 21l-4.3-4.3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="text"
            placeholder="Search devices"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="dropdown-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="icon-btn-square cursor-pointer"
                aria-label="Filter devices"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                {selectedFilter !== "" && <span className="filter-dot" />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40 p-2">
              <p className="mb-4 px-2 text-sm font-semibold">Filter By:</p>
              <div className="space-y-1">
                {[
                  { value: "", label: "All" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "INACTIVE", label: "Inactive" },
                ].map((opt) => (
                  <DropdownMenuItem
                    key={opt.value || "ALL"}
                    onClick={() => onSelectFilter(opt.value)}
                    className={cn(
                      "flex items-center gap-2",
                      selectedFilter === opt.value &&
                        "bg-[var(--accent-tint)] font-bold text-[var(--accent)]"
                    )}
                  >
                    {opt.label}
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <button
          type="button"
          onClick={onExport}
          className="icon-btn-square flex cursor-pointer items-center justify-center"
          disabled={exporting}
          aria-label="Export devices"
        >
          {exporting ? <Loader /> : <DownloadCloud size={16} />}
        </button>

        {!isRetailer && <DevicesBulkActionsMenu onSelectAction={onSelectBulkAction} />}
      </div>
    </div>
  );
}
