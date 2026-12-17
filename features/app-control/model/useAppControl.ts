"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDeviceDetail } from "@/features/device/model/useDeviceDetail";
import { useBlockApp, useUnblockApp, useUninstallApp } from "@/features/mdm-sync/model/useMdmSync";

export interface InstalledApp {
  id: string;
  packageName: string;
  name: string;
  category: string;
  iconLetter: string;
  iconBg: string;
  enabled: boolean;
  disabled?: boolean;
}

const APP_PALETTE = ["#25D366", "#05E0E5", "#FF6857", "#8B5CF6", "#3B82F6", "#EC4899"];

export function useAppControl() {
  const params = useParams<{ device: string }>();
  const deviceId = params?.device || "";

  const { data, isPending } = useDeviceDetail(deviceId, "apps", {
    enabled: !!deviceId,
  });

  const blockAppMutation = useBlockApp();
  const unblockAppMutation = useUnblockApp();
  const uninstallAppMutation = useUninstallApp();

  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [appToUninstall, setAppToUninstall] = useState<InstalledApp | null>(null);
  const [isUninstallModalOpen, setIsUninstallModalOpen] = useState(false);

  useEffect(() => {
    if (data?.data?.apps && Array.isArray(data.data.apps)) {
      const userApps = data.data.apps.filter((app: any) => !app.systemApp);
      const mapped: InstalledApp[] = userApps.map((app: any, index: number) => {
        const name = app.appName || app.packageName || "App";
        return {
          id: app.id || app.packageName || `app-${index}`,
          packageName: app.packageName || app.id,
          name,
          category: app.category || app.packageName || "",
          iconLetter: name.slice(0, 1).toUpperCase(),
          iconBg: APP_PALETTE[index % APP_PALETTE.length],
          enabled: !app.blocked,
          disabled: false,
        };
      });
      setApps(mapped);
    }
  }, [data]);

  const toggleApp = (app: InstalledApp) => {
    if (app.disabled) return;
    const willEnable = !app.enabled;
    setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, enabled: willEnable } : a)));
    if (willEnable) {
      unblockAppMutation.mutate({ deviceId, packageName: app.packageName });
    } else {
      blockAppMutation.mutate({ deviceId, packageName: app.packageName });
    }
  };

  const requestUninstall = (app: InstalledApp) => {
    setAppToUninstall(app);
    setIsUninstallModalOpen(true);
  };

  const confirmUninstall = async () => {
    if (!appToUninstall || !deviceId) return;
    try {
      await uninstallAppMutation.mutateAsync({
        deviceId,
        packageName: appToUninstall.packageName,
      });
      setApps((prev) => prev.filter((a) => a.id !== appToUninstall.id));
      setIsUninstallModalOpen(false);
      setAppToUninstall(null);
    } catch {
      // Error toast is handled by hook
    }
  };

  return {
    apps,
    isPending,
    appToUninstall,
    isUninstallModalOpen,
    setIsUninstallModalOpen,
    isUninstalling: uninstallAppMutation.isPending,
    toggleApp,
    requestUninstall,
    confirmUninstall,
  };
}
