"use client";

import { ArrowRight, Loader2, Smartphone, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useGlobalDeviceSearch } from "../model/useGlobalDeviceSearch";

interface GlobalDeviceSearchProps {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

export function GlobalDeviceSearch({ searchOpen, setSearchOpen }: GlobalDeviceSearchProps) {
  const {
    query,
    setQuery,
    isOpen,
    setIsOpen,
    activeIndex,
    setActiveIndex,
    results,
    isLoading,
    isParent,
    inputRef,
    containerRef,
    clearSearch,
    handleSelectResult,
    handleViewAllInDevices,
    handleKeyDown,
  } = useGlobalDeviceSearch({
    onMobileClose: () => setSearchOpen(false),
  });

  const trimmed = query.trim();
  const showDropdown = isOpen && trimmed.length >= 2;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative transition-all",
        searchOpen ? "flex w-full" : "hidden sm:flex",
        "sm:max-w-[460px] sm:flex-1"
      )}
    >
      <div className="search-wrap w-full">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M21 21l-4.3-4.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search by serial number, IMEI, MAC, or model"
          aria-label="Global device search"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          autoComplete="off"
        />

        {isLoading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--accent)]" />
        ) : query ? (
          <button
            type="button"
            onClick={clearSearch}
            className="cursor-pointer rounded p-0.5 text-[var(--text-3)] transition-colors hover:text-[var(--text-1)]"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-[var(--card-line)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-3)] md:inline-block">
            ⌘K
          </kbd>
        )}

        {searchOpen && (
          <button
            type="button"
            className="ml-1 cursor-pointer p-1 sm:hidden"
            onClick={() => {
              setSearchOpen(false);
              setIsOpen(false);
            }}
            aria-label="Close search"
          >
            <X className="text-muted-foreground hover:text-foreground h-4 w-4" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {showDropdown && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+8px)] right-0 left-0 z-[100] overflow-hidden rounded-2xl border border-[var(--card-line-strong)] bg-[var(--surface)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--card-line)] px-4 py-2.5 text-[11px] font-semibold tracking-wider text-[var(--text-3)] uppercase">
            <span>Devices</span>
            {!isLoading && (
              <span>
                {results.length} {results.length === 1 ? "match" : "matches"}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--text-3)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
              <span>Searching devices by IMEI, MAC, or serial...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-xs font-semibold text-[var(--text-1)]">No devices found</p>
              <p className="mt-1 text-[11px] text-[var(--text-3)]">
                No match for &ldquo;{trimmed}&rdquo; across IMEI, MAC address, or serial number.
              </p>
            </div>
          ) : (
            <div className="max-h-80 divide-y divide-[var(--card-line)] overflow-y-auto">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                const isOnline = item.deviceStatus === "ACTIVE";

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelectResult(item)}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors",
                      isActive ? "bg-[var(--card-hover)]" : "hover:bg-[var(--card-fill)]"
                    )}
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
                      <Smartphone className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-xs font-bold text-[var(--text-1)]">
                          {item.title}
                        </span>
                        {item.operatingSystem && (
                          <span className="rounded-full border border-[var(--card-line)] bg-[var(--card-fill)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-2)]">
                            {item.operatingSystem}
                          </span>
                        )}
                        {item.deviceStatus && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--text-2)]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ background: isOnline ? "#01DB5E" : "#FF6857" }}
                            />
                            {item.deviceStatus}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--text-3)]">
                        {item.serialNumber && (
                          <span
                            className={cn(
                              item.matchedFields.includes("Serial") &&
                                "font-semibold text-[var(--accent)]"
                            )}
                          >
                            S/N: {item.serialNumber}
                          </span>
                        )}
                        {item.imei && (
                          <span
                            className={cn(
                              item.matchedFields.includes("IMEI") &&
                                "font-semibold text-[var(--accent)]"
                            )}
                          >
                            IMEI: {item.imei}
                          </span>
                        )}
                        {item.macAddress && (
                          <span
                            className={cn(
                              item.matchedFields.includes("MAC") &&
                                "font-semibold text-[var(--accent)]"
                            )}
                          >
                            MAC: {item.macAddress}
                          </span>
                        )}
                      </div>

                      {item.assignee && (
                        <div className="truncate text-[11px] text-[var(--text-2)]">
                          Assigned to: <span className="font-medium">{item.assignee}</span>
                        </div>
                      )}
                    </div>

                    <ArrowRight className="mt-2 h-3.5 w-3.5 shrink-0 text-[var(--text-3)]" />
                  </button>
                );
              })}
            </div>
          )}

          {!isParent && (
            <button
              type="button"
              onClick={handleViewAllInDevices}
              className="flex w-full cursor-pointer items-center justify-between border-t border-[var(--card-line)] bg-[var(--card-fill)] px-4 py-2.5 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--card-hover)]"
            >
              <span>Search all devices for &ldquo;{trimmed}&rdquo;</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
