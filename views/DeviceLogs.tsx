"use client";

import dynamic from "next/dynamic";
import Pagination from "@/shared/ui/Table/Pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { useDeviceLogsPage } from "@/features/audit-logs/model/useDeviceLogsPage";
import { AuditLogFilterRail } from "@/features/audit-logs/ui/AuditLogFilterRail";
import { AuditLogTimelineItem } from "@/features/audit-logs/ui/AuditLogTimelineItem";
import { AuditLogIcon } from "@/features/audit-logs/ui/AuditLogIcon";

const AuditLogDetailModal = dynamic(
  () => import("@/features/audit-logs/ui/AuditLogDetailModal"),
  { ssr: false }
);

export default function DeviceLogs() {
  const {
    normalizedFilter,
    searchQuery,
    currentPage,
    totalPages,
    counts,
    filteredLogs,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
    selectedLogId,
    activeLog,
    additionalPayload,
    singleLogData,
    isLoadingSingleLog,
    isSingleLogError,
    singleLogError,
    refetchSingleLog,
    handleFilterChange,
    handleSearchChange,
    handlePageChange,
    handleSelectLog,
    handleCloseModal,
  } = useDeviceLogsPage();

  return (
    <section className="page active" id="page-logs">
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <div className="flex items-center gap-3">
              <h1>Device logs</h1>
              {!isLoading && (
                <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent)]">
                  {counts.all} total
                </span>
              )}
            </div>
            <p>Audit trail of device creation and enrollment across your fleet.</p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="icon-btn-square cursor-pointer"
            aria-label="Refresh logs"
            title="Refresh logs"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(isFetching && "animate-spin")}
            >
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.5 9a9 9 0 0114.85-3.36L23 10M1 14l4.65 4.36A9 9 0 0020.5 15" />
            </svg>
          </button>
        </div>
      </div>

      <div className="dd-layout" style={{ gridTemplateColumns: "228px 1fr" }}>
        <AuditLogFilterRail
          activeFilter={normalizedFilter}
          counts={counts}
          onFilterChange={handleFilterChange}
        />

        <div className="surface" style={{ padding: "16px 24px" }}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-line)] pb-3.5">
            <div className="text-xs font-semibold tracking-wider text-[var(--text-3)] uppercase">
              {normalizedFilter === "ALL"
                ? "All Device Audit Logs (DEVICE_ENROLLED, CREATE_DEVICE)"
                : `Filtered by: ${normalizedFilter}`}
            </div>

            <div className="search-wrap toolbar-search" style={{ width: "260px" }}>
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
                placeholder="Search device logs..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3.5 border-b border-[var(--card-line)] py-3 last:border-b-0"
                >
                  <Skeleton className="h-[34px] w-[34px] shrink-0 rounded-[10px]" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3 rounded" />
                    <Skeleton className="h-3 w-1/3 rounded" />
                  </div>
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <p className="text-sm font-medium text-[var(--coral)]">
                {(error as any)?.message || "Failed to load device audit logs."}
              </p>
              <button type="button" onClick={() => refetch()} className="btn-primary cursor-pointer">
                Retry
              </button>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <div className="tl-icon mb-1">
                <AuditLogIcon actionType={normalizedFilter === "ALL" ? undefined : normalizedFilter} />
              </div>
              <p className="text-sm font-semibold text-[var(--text-1)]">No audit logs found</p>
              <p className="max-w-sm text-xs text-[var(--text-3)]">
                {searchQuery
                  ? "No device logs matched your search query. Try clearing your filter or search term."
                  : "Device enrollment and creation events will appear here as devices are added to your fleet."}
              </p>
            </div>
          ) : (
            <>
              <div className="timeline" id="logTimeline">
                {filteredLogs.map((log) => (
                  <AuditLogTimelineItem key={log.id} log={log} onSelect={handleSelectLog} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-4 border-t border-[var(--card-line)] pt-2">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedLogId && (
        <AuditLogDetailModal
          selectedLogId={selectedLogId}
          activeLog={activeLog}
          additionalPayload={additionalPayload}
          hasFullData={Boolean(singleLogData)}
          isLoading={isLoadingSingleLog}
          isError={isSingleLogError}
          errorMessage={(singleLogError as any)?.message}
          onRetry={() => refetchSingleLog()}
          onClose={handleCloseModal}
        />
      )}
    </section>
  );
}
