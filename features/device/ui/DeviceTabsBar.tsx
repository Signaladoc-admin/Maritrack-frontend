"use client";

import { cn } from "@/shared/lib/utils";

interface DeviceTabsBarProps {
  activeTab: string;
  isAppControlActive: boolean;
  isRetailerAdmin: boolean;
  messageCount: number;
  onTabChange: (tab: string) => void;
}

export function DeviceTabsBar({
  activeTab,
  isAppControlActive,
  isRetailerAdmin,
  messageCount,
  onTabChange,
}: DeviceTabsBarProps) {
  return (
    <div className="dd-tabs-bar" id="ddTabs">
      <button
        type="button"
        className={cn("dd-tab-item", activeTab === "general" && "active")}
        onClick={() => onTabChange("general")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8M8 13h5" />
        </svg>
        General
      </button>

      <button
        type="button"
        className={cn("dd-tab-item", activeTab === "web-history" && "active")}
        onClick={() => onTabChange("web-history")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        Blocked websites
      </button>

      <button
        type="button"
        className={cn("dd-tab-item", isAppControlActive && "active")}
        onClick={() => onTabChange("appcontrol")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.4" />
          <rect x="14" y="3" width="7" height="7" rx="1.4" />
          <rect x="3" y="14" width="7" height="7" rx="1.4" />
          <rect x="14" y="14" width="7" height="7" rx="1.4" />
        </svg>
        App control
      </button>

      <button
        type="button"
        className={cn("dd-tab-item", activeTab === "location" && "active")}
        onClick={() => onTabChange("location")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        Location
      </button>

      <button
        type="button"
        className={cn("dd-tab-item", activeTab === "messages" && "active")}
        onClick={() => onTabChange("messages")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
        Messages
        {messageCount > 0 && (
          <span className="tab-badge" id="ddMsgBadge">
            {messageCount}
          </span>
        )}
      </button>

      <button
        type="button"
        className={cn("dd-tab-item", activeTab === "configuration" && "active")}
        onClick={() => onTabChange("configuration")}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1 1.55V21a2 2 0 01-4 0v-.09a1.7 1.7 0 00-1-1.55 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.7 1.7 0 00.34-1.87 1.7 1.7 0 00-1.55-1H3a2 2 0 010-4h.09a1.7 1.7 0 001.55-1 1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06a1.7 1.7 0 001.87.34H9a1.7 1.7 0 001-1.55V3a2 2 0 014 0v.09a1.7 1.7 0 001 1.55 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06a1.7 1.7 0 00-.34 1.87V9a1.7 1.7 0 001.55 1H21a2 2 0 010 4h-.09a1.7 1.7 0 00-1.55 1z" />
        </svg>
        Configuration
      </button>

      {!isRetailerAdmin && (
        <button
          type="button"
          className={cn("dd-tab-item", activeTab === "actions" && "active")}
          onClick={() => onTabChange("actions")}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
          </svg>
          Actions
        </button>
      )}
    </div>
  );
}
