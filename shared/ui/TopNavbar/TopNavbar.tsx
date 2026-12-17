"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";
import { cn, getInitials } from "@/shared/lib/utils";
import { useAuth } from "@/shared/auth/AuthProvider";
import { GlobalDeviceSearch } from "@/features/device/ui/GlobalDeviceSearch";

export default function TopNavbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const { user } = useAuth();
  const userInitials = user
    ? getInitials(`${user.firstName || ""} ${user.lastName || ""}`) || "U"
    : "U";

  return (
    <div className="topbar sticky top-0 z-50">
      {/* Mobile menu button */}
      <button
        type="button"
        className={cn(
          "text-muted-foreground hover:text-foreground mr-2 cursor-pointer p-1 md:hidden",
          searchOpen && "hidden"
        )}
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Global Device Search (IMEI, MAC, Serial, Model) */}
      <GlobalDeviceSearch searchOpen={searchOpen} setSearchOpen={setSearchOpen} />

      {/* Mobile Search Icon (when search is closed) */}
      {!searchOpen && (
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground ml-auto cursor-pointer p-1 sm:hidden"
          onClick={() => setSearchOpen(true)}
          aria-label="Open search"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M21 21l-4.3-4.3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}

      {/* Theme Toggle */}
      <div className={cn("ml-auto flex items-center gap-2 sm:ml-auto", searchOpen && "hidden sm:flex")}>
        <ThemeToggle variant="pill" className="hidden sm:inline-flex" />
        <ThemeToggle variant="icon" className="sm:hidden" />
      </div>

      {/* Avatar */}
      <Link
        href="/profile"
        className={cn(
          "topbar-avatar hidden cursor-pointer transition-opacity hover:opacity-80 sm:flex"
        )}
      >
        {userInitials}
      </Link>
    </div>
  );
}
