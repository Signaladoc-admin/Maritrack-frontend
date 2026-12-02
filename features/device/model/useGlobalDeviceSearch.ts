"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDebounce } from "use-debounce";
import { useAuth } from "@/shared/auth/AuthProvider";
import { isRetailerRole } from "@/entities/user/model/user.schema";
import { useDevices, type StaffDevice } from "@/entities/device";
import { useParentChildren } from "@/entities/children/model/useChildren";
import type { Child } from "@/features/child-profile/model/types";

export type SearchMatchField = "IMEI" | "MAC" | "Serial" | "Device" | "User";

export interface GlobalDeviceSearchResult {
  id: string;
  targetHref: string;
  title: string;
  imei?: string | null;
  macAddress?: string | null;
  serialNumber?: string | null;
  operatingSystem?: string | null;
  deviceStatus?: string | null;
  assignee?: string | null;
  matchedFields: SearchMatchField[];
}

function normalizeToken(val?: string | null): string {
  return (val || "").toLowerCase().replace(/[:\-\s]/g, "");
}

function detectMatchedFields(
  query: string,
  fields: {
    imei?: string | null;
    macAddress?: string | null;
    serialNumber?: string | null;
    title?: string;
    assignee?: string | null;
  }
): SearchMatchField[] {
  const raw = query.trim().toLowerCase();
  const normalized = normalizeToken(query);
  if (!raw) return [];

  const matches: SearchMatchField[] = [];
  if (fields.imei && normalizeToken(fields.imei).includes(normalized)) matches.push("IMEI");
  if (fields.macAddress && normalizeToken(fields.macAddress).includes(normalized)) matches.push("MAC");
  if (fields.serialNumber && normalizeToken(fields.serialNumber).includes(normalized)) {
    matches.push("Serial");
  }
  if (fields.title && fields.title.toLowerCase().includes(raw)) matches.push("Device");
  if (fields.assignee && fields.assignee.toLowerCase().includes(raw)) matches.push("User");
  return matches;
}

export function useGlobalDeviceSearch({
  onMobileClose,
}: {
  onMobileClose?: () => void;
} = {}) {
  const router = useRouter();
  const { user } = useAuth();
  const isParent = user?.appRole === "PARENT";
  const isRetailer = isRetailerRole(user?.businessRole);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [debouncedQuery] = useDebounce(query.trim(), 300);
  const shouldFetchBusiness = !isParent && debouncedQuery.length >= 2;

  const { data: businessDevicesRes, isFetching: isFetchingBusiness } = useDevices(
    {
      search: debouncedQuery,
      limit: 8,
      page: 1,
    },
    {
      enabled: shouldFetchBusiness,
      staleTime: 30_000,
    }
  );

  const { data: parentChildrenRes, isLoading: isFetchingParent } = useParentChildren({
    enabled: isParent,
  });

  const results: GlobalDeviceSearchResult[] = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];

    if (isParent) {
      const children: Child[] = (parentChildrenRes?.data as Child[]) || [];
      const items: GlobalDeviceSearchResult[] = [];

      for (const child of children) {
        const dev = child.device;
        if (!dev) continue;
        const title = [dev.manufacturer, dev.model].filter(Boolean).join(" ") || "Device";
        const matchedFields = detectMatchedFields(trimmed, {
          imei: dev.imei,
          macAddress: dev.macAddress,
          serialNumber: dev.serialNumber,
          title,
          assignee: child.name,
        });

        if (matchedFields.length > 0) {
          const deviceTarget = dev.mdmId || dev.mdmDeviceId || dev.id;
          items.push({
            id: dev.id,
            targetHref: `/devices/${deviceTarget}?childId=${child.id}`,
            title,
            imei: dev.imei,
            macAddress: dev.macAddress,
            serialNumber: dev.serialNumber,
            operatingSystem: dev.operatingSystem,
            deviceStatus: dev.deviceStatus,
            assignee: child.name,
            matchedFields,
          });
        }
      }
      return items;
    }

    const devices: StaffDevice[] = businessDevicesRes?.devices || [];
    return devices.map((dev) => {
      const title = [dev.manufacturer, dev.model].filter(Boolean).join(" ") || "Device";
      const assignee = dev.currentUser
        ? `${dev.currentUser.firstName || ""} ${dev.currentUser.lastName || ""}`.trim() ||
          dev.currentUser.email
        : null;
      const deviceRouteId = dev.mdmId || dev.mdmDeviceId || dev.id;
      const targetHref = isRetailer
        ? `/devices?search=${encodeURIComponent(dev.serialNumber || dev.imei || trimmed)}`
        : `/devices/${deviceRouteId}`;

      return {
        id: dev.id,
        targetHref,
        title,
        imei: dev.imei,
        macAddress: dev.macAddress,
        serialNumber: dev.serialNumber,
        operatingSystem: dev.operatingSystem,
        deviceStatus: dev.deviceStatus,
        assignee,
        matchedFields: detectMatchedFields(trimmed, {
          imei: dev.imei,
          macAddress: dev.macAddress,
          serialNumber: dev.serialNumber,
          title,
          assignee,
        }),
      };
    });
  }, [query, isParent, isRetailer, businessDevicesRes, parentChildrenRes]);

  const isLoading = isParent
    ? isFetchingParent && query.trim().length >= 2
    : isFetchingBusiness || (query.trim().length >= 2 && query.trim() !== debouncedQuery);

  // Reset active highlight when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [results.length, debouncedQuery]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    onMobileClose?.();
  }, [onMobileClose]);

  const clearSearch = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    inputRef.current?.focus();
  }, []);

  const handleSelectResult = useCallback(
    (result: GlobalDeviceSearchResult) => {
      closeSearch();
      setQuery("");
      router.push(result.targetHref);
    },
    [closeSearch, router]
  );

  const handleViewAllInDevices = useCallback(() => {
    if (!query.trim()) return;
    const target = `/devices?search=${encodeURIComponent(query.trim())}`;
    closeSearch();
    router.push(target);
  }, [query, closeSearch, router]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isOpen && query.trim().length >= 2) {
      setIsOpen(true);
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[activeIndex]) {
        handleSelectResult(results[activeIndex]);
      } else if (!isParent && query.trim().length >= 2) {
        handleViewAllInDevices();
      }
    }
  };

  return {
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
  };
}
