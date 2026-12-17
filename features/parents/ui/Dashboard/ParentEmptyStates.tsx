"use client";

import Link from "next/link";
import { Plus, QrCode, User } from "lucide-react";

export function NoChildrenEmptyState() {
  return (
    <div className="surface flex flex-col items-center justify-center gap-4 rounded-[var(--radius-lg)] border-dashed border-[var(--card-line-strong)] p-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
        <User className="h-8 w-8" />
      </div>
      <div className="space-y-1.5">
        <h3 className="text-lg font-bold text-[var(--text-1)]">No children registered</h3>
        <p className="mx-auto max-w-sm text-sm text-[var(--text-2)]">
          Add your first child profile to begin managing their devices, setting healthy boundaries,
          and monitoring activity.
        </p>
      </div>
      <Link href="/children/add" className="btn-primary mt-2">
        <Plus className="h-4 w-4" /> Add child profile
      </Link>
    </div>
  );
}

export function UnpairedDeviceEmptyState({
  childName,
  onPairDevice,
}: {
  childName: string;
  onPairDevice: () => void;
}) {
  return (
    <div className="surface flex flex-col items-center justify-center gap-5 rounded-[var(--radius-lg)] border-dashed border-[var(--card-line-strong)] px-6 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent)]">
        <QrCode className="h-8 w-8" />
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className="text-lg font-bold text-[var(--text-1)]">Pair {childName}&apos;s device</h3>
        <p className="text-xs leading-relaxed text-[var(--text-2)]">
          Enroll an Android or iOS device using the Flentra Kids companion app to monitor live
          telemetry, set screen-time boundaries, block apps, and track location.
        </p>
      </div>
      <button type="button" onClick={onPairDevice} className="btn-primary cursor-pointer">
        <Plus className="h-4 w-4" />
        Pair new device
      </button>
    </div>
  );
}
