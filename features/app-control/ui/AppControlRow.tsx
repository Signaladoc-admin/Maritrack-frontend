"use client";

import { Trash2 } from "lucide-react";
import type { InstalledApp } from "../model/useAppControl";

interface AppControlRowProps {
  app: InstalledApp;
  onToggle: (app: InstalledApp) => void;
  onRequestUninstall: (app: InstalledApp) => void;
}

export function AppControlRow({ app, onToggle, onRequestUninstall }: AppControlRowProps) {
  return (
    <div className="app-row">
      <div className="app-icon" style={{ background: app.iconBg, color: "#FFFFFF" }}>
        {app.iconLetter}
      </div>
      <div className="app-body">
        <div className="app-name">{app.name}</div>
        <div className="app-cat">{app.category}</div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-medium text-[var(--text-3)] md:inline">
            {app.enabled ? "Active" : "Blocked"}
          </span>
          <label
            className="switch"
            title={app.enabled ? "Active (click to block)" : "Blocked (click to allow)"}
          >
            <input
              type="checkbox"
              checked={app.enabled}
              disabled={app.disabled}
              onChange={() => onToggle(app)}
            />
            <span className="track" />
          </label>
        </div>

        <button
          type="button"
          onClick={() => onRequestUninstall(app)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--card-line)] bg-[var(--card-fill)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-2)] transition-colors hover:border-[var(--coral-border)] hover:bg-[var(--coral-soft)] hover:text-[var(--coral)]"
          title={`Uninstall ${app.name}`}
          aria-label={`Uninstall ${app.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Uninstall</span>
        </button>
      </div>
    </div>
  );
}
