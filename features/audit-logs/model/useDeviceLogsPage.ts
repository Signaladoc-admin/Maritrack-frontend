"use client";

import { useMemo, useState } from "react";
import { useQueryState } from "nuqs";
import { useDebounce } from "use-debounce";
import { AuditLogItem, useAuditLog, useAuditLogs } from "@/entities/audit-log";
import {
  ActionFilter,
  extractAdditionalPayload,
  getActorDisplay,
  getDeviceDisplay,
  getLogTitle,
} from "../lib/formatters";

export function useDeviceLogsPage() {
  const [actionFilter, setActionFilter] = useQueryState("actionType", { defaultValue: "ALL" });
  const [searchQuery, setSearchQuery] = useQueryState("search", { defaultValue: "" });
  const [pageParam, setPageParam] = useQueryState("page", { defaultValue: "1" });
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [selectedLogPreview, setSelectedLogPreview] = useState<AuditLogItem | null>(null);

  const [debouncedSearch] = useDebounce(searchQuery, 350);
  const currentPage = Math.max(1, parseInt(pageParam) || 1);

  const normalizedFilter: ActionFilter =
    actionFilter === "DEVICE_ENROLLED" || actionFilter === "CREATE_DEVICE"
      ? actionFilter
      : "ALL";

  const {
    data: auditLogsRes,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAuditLogs({
    actionType: normalizedFilter,
    page: currentPage,
    limit: 20,
    search: debouncedSearch || undefined,
  });

  const {
    data: singleLogData,
    isLoading: isLoadingSingleLog,
    isError: isSingleLogError,
    error: singleLogError,
    refetch: refetchSingleLog,
  } = useAuditLog(selectedLogId);

  const activeLog: AuditLogItem | null = singleLogData || selectedLogPreview;
  const rawLogs = auditLogsRes?.logs || [];

  const filteredLogs = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return rawLogs;
    return rawLogs.filter((log) => {
      return (
        getLogTitle(log).toLowerCase().includes(q) ||
        getActorDisplay(log).toLowerCase().includes(q) ||
        (getDeviceDisplay(log) || "").toLowerCase().includes(q) ||
        (log.actionType || "").toLowerCase().includes(q) ||
        (log.id || "").toLowerCase().includes(q)
      );
    });
  }, [rawLogs, debouncedSearch]);

  const counts = auditLogsRes?.counts ?? {
    all: auditLogsRes?.total ?? rawLogs.length,
    DEVICE_ENROLLED: rawLogs.filter((l) => l.actionType === "DEVICE_ENROLLED").length,
    CREATE_DEVICE: rawLogs.filter((l) => l.actionType === "CREATE_DEVICE").length,
  };

  const totalPages = auditLogsRes?.totalPages || 1;
  const additionalPayload = useMemo(() => extractAdditionalPayload(activeLog), [activeLog]);

  const handleFilterChange = (nextFilter: ActionFilter) => {
    setActionFilter(nextFilter);
    setPageParam("1");
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPageParam("1");
  };

  const handleSelectLog = (log: AuditLogItem) => {
    setSelectedLogPreview(log);
    setSelectedLogId(log.id);
  };

  const handleCloseModal = () => {
    setSelectedLogId(null);
    setSelectedLogPreview(null);
  };

  return {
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
    handlePageChange: (nextPage: number) => setPageParam(String(nextPage)),
    handleSelectLog,
    handleCloseModal,
  };
}
