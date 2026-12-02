import { format } from "date-fns";
import type { AuditLogItem, DeviceAuditActionType } from "@/entities/audit-log";

export type ActionFilter = "ALL" | DeviceAuditActionType;

export interface ActionMeta {
  label: string;
  badgeLabel: string;
  tone: "tone-green" | "tone-cyan" | "tone-coral";
  badgeClass: string;
}

const ACTION_CONFIG: Record<string, ActionMeta> = {
  DEVICE_ENROLLED: {
    label: "Device enrolled",
    badgeLabel: "DEVICE_ENROLLED",
    tone: "tone-green",
    badgeClass:
      "border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--green)]",
  },
  CREATE_DEVICE: {
    label: "Device created",
    badgeLabel: "CREATE_DEVICE",
    tone: "tone-cyan",
    badgeClass:
      "border border-[rgba(5,224,229,0.3)] bg-[rgba(5,224,229,0.12)] text-[var(--cyan)]",
  },
};

const KNOWN_LOG_KEYS = new Set([
  "id",
  "_id",
  "actionType",
  "action",
  "description",
  "message",
  "entityType",
  "resourceType",
  "entityId",
  "resourceId",
  "targetId",
  "deviceId",
  "userId",
  "performedById",
  "businessId",
  "ipAddress",
  "userAgent",
  "status",
  "user",
  "performedBy",
  "actor",
  "device",
  "metadata",
  "details",
  "oldValue",
  "newValue",
  "changes",
  "createdAt",
  "updatedAt",
  "deleted",
  "deletedAt",
]);

export function getActionMeta(actionType?: string): ActionMeta {
  if (actionType && ACTION_CONFIG[actionType]) {
    return ACTION_CONFIG[actionType];
  }
  return {
    label: actionType ? actionType.replace(/_/g, " ") : "Device activity",
    badgeLabel: actionType || "LOG",
    tone: "tone-cyan",
    badgeClass: "border border-[var(--card-line)] bg-[var(--card-fill)] text-[var(--text-2)]",
  };
}

export function formatLogTime(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM, h:mm a");
  } catch {
    return dateStr;
  }
}

export function formatFullDateTime(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy, h:mm:ss a");
  } catch {
    return dateStr;
  }
}

export function getActorDisplay(log?: AuditLogItem | null): string {
  if (!log) return "Flentra System";
  const actor = log.user || log.performedBy || log.actor;
  if (actor) {
    const fullName = `${actor.firstName || ""} ${actor.lastName || ""}`.trim();
    if (fullName) return fullName;
    if (actor.email) return actor.email;
  }
  if (typeof log.performedByName === "string" && log.performedByName) return log.performedByName;
  if (typeof log.userEmail === "string" && log.userEmail) return log.userEmail;
  if (log.userId) return `User (${log.userId.slice(0, 8)}…)`;
  return "Flentra System";
}

export function getDeviceDisplay(log?: AuditLogItem | null): string | null {
  if (!log) return null;
  const dev = log.device;
  if (dev) {
    const modelName =
      dev.name ||
      [dev.manufacturer, dev.model].filter(Boolean).join(" ").trim() ||
      dev.serialNumber ||
      dev.imei ||
      dev.mdmDeviceId ||
      dev.id;
    if (modelName) return modelName;
  }
  const meta =
    log.metadata && typeof log.metadata === "object"
      ? log.metadata
      : log.details && typeof log.details === "object"
        ? log.details
        : null;
  if (meta) {
    const fromMeta =
      meta.deviceName ||
      meta.model ||
      meta.deviceModel ||
      meta.serialNumber ||
      meta.imei ||
      meta.mdmDeviceId ||
      meta.deviceId;
    if (fromMeta) return String(fromMeta);
  }
  if (log.deviceId) return `Device ${log.deviceId}`;
  if (log.entityId) return `${log.entityType || "Entity"} ${log.entityId}`;
  return null;
}

export function getLogTitle(log: AuditLogItem): string {
  if (log.description && typeof log.description === "string") return log.description;
  if (log.message && typeof log.message === "string") return log.message;
  if (typeof log.details === "string" && log.details) return log.details;

  const deviceLabel = getDeviceDisplay(log);
  if (log.actionType === "DEVICE_ENROLLED") {
    return deviceLabel ? `${deviceLabel} enrolled in MDM` : "New device enrolled in MDM";
  }
  if (log.actionType === "CREATE_DEVICE") {
    return deviceLabel ? `${deviceLabel} created` : "New device record created";
  }
  const meta = getActionMeta(log.actionType);
  return deviceLabel ? `${meta.label} — ${deviceLabel}` : meta.label;
}

export function extractAdditionalPayload(log: AuditLogItem | null): Record<string, any> | null {
  if (!log) return null;
  const base: Record<string, any> = {};
  if (log.metadata && typeof log.metadata === "object") Object.assign(base, log.metadata);
  if (log.details && typeof log.details === "object") Object.assign(base, log.details);
  if (log.changes && typeof log.changes === "object") base.changes = log.changes;
  if (log.newValue && typeof log.newValue === "object") base.newValue = log.newValue;
  if (log.oldValue && typeof log.oldValue === "object") base.oldValue = log.oldValue;
  Object.entries(log).forEach(([key, val]) => {
    if (!KNOWN_LOG_KEYS.has(key) && val !== undefined && val !== null && val !== "") {
      base[key] = val;
    }
  });
  return Object.keys(base).length > 0 ? base : null;
}
