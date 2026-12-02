"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/shared/ui/skeleton";
import { useAppControl } from "@/features/app-control/model/useAppControl";
import { AppControlRow } from "@/features/app-control/ui/AppControlRow";

const UninstallAppModal = dynamic(
  () =>
    import("@/features/app-control/ui/UninstallAppModal").then((mod) => ({
      default: mod.UninstallAppModal,
    })),
  { ssr: false }
);

const AppControl = () => {
  const {
    apps,
    isPending,
    appToUninstall,
    isUninstallModalOpen,
    setIsUninstallModalOpen,
    isUninstalling,
    toggleApp,
    requestUninstall,
    confirmUninstall,
  } = useAppControl();

  return (
    <div className="detail-tab-panel animate-in fade-in-0 w-full duration-300">
      <div className="dd-section">
        <div className="dd-section-title">
          <span>Installed user apps</span>
          {!isPending && (
            <span className="text-[11px] font-bold tracking-wider text-[var(--text-3)] uppercase">
              {apps.length} apps
            </span>
          )}
        </div>

        <div className="surface" style={{ padding: "6px 22px" }}>
          {isPending ? (
            <div className="flex flex-col divide-y divide-[var(--card-line)] py-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3.5">
                    <Skeleton className="h-9 w-9 rounded-lg" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-10 rounded-full" />
                </div>
              ))}
            </div>
          ) : apps.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-3)]">
              No user applications installed on this device.
            </div>
          ) : (
            apps.map((app) => (
              <AppControlRow
                key={app.id}
                app={app}
                onToggle={toggleApp}
                onRequestUninstall={requestUninstall}
              />
            ))
          )}
        </div>
      </div>

      {isUninstallModalOpen && (
        <UninstallAppModal
          open={isUninstallModalOpen}
          onOpenChange={setIsUninstallModalOpen}
          app={appToUninstall}
          onConfirm={confirmUninstall}
          isLoading={isUninstalling}
        />
      )}
    </div>
  );
};

export default AppControl;
