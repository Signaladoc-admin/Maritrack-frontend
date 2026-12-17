"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Ban, Layers, Lock, MessageSquare, Trash2, Unlock } from "lucide-react";
import type { BulkActionMode } from "../model/useDevicesListPage";

interface DevicesBulkActionsMenuProps {
  onSelectAction: (mode: Exclude<BulkActionMode, null>) => void;
}

export function DevicesBulkActionsMenu({ onSelectAction }: DevicesBulkActionsMenuProps) {
  return (
    <div className="dropdown-wrap">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="icon-btn-square cursor-pointer" aria-label="Bulk actions">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="12" cy="5" r="1.4" />
              <circle cx="12" cy="12" r="1.4" />
              <circle cx="12" cy="19" r="1.4" />
            </svg>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-2">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
              Messaging
            </DropdownMenuLabel>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs"
              onClick={() => onSelectAction("message")}
            >
              <MessageSquare className="h-4 w-4 text-[var(--text-2)]" />
              <span>Bulk message</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1 border-[var(--card-line)]" />
          <DropdownMenuGroup>
            <DropdownMenuLabel className="mt-1 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
              General Actions
            </DropdownMenuLabel>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs"
              onClick={() => onSelectAction("lock")}
            >
              <Lock className="h-4 w-4 text-[var(--text-2)]" />
              <span>Lock device</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs"
              onClick={() => onSelectAction("unlock")}
            >
              <Unlock className="h-4 w-4 text-[var(--text-2)]" />
              <span>Unlock device</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs text-[var(--coral)] focus:text-[var(--coral)]"
              onClick={() => onSelectAction("wipe")}
            >
              <Trash2 className="h-4 w-4 text-[var(--coral)]" />
              <span>Wipe device</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1 border-[var(--card-line)]" />
          <DropdownMenuGroup>
            <DropdownMenuLabel className="mt-1 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
              App Management
            </DropdownMenuLabel>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs"
              onClick={() => onSelectAction("suspend")}
            >
              <Ban className="h-4 w-4 text-[var(--text-2)]" />
              <span>Suspend apps</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex cursor-pointer items-center gap-2 py-2 text-xs"
              onClick={() => onSelectAction("unsuspend")}
            >
              <Layers className="h-4 w-4 text-[var(--text-2)]" />
              <span>Unsuspend apps</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
