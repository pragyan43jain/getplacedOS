import React from "react";
import { Bell } from "lucide-react";

/**
 * Developer-Native Telemetry Notification Card
 */
export default function GpNotification({
  tag = "Signal",
  time = "Now",
  title = "Readiness calibration synced",
  subtitle = "Telemetry updated across 4 placement pillars",
  className = "",
}) {
  return (
    <div
      className={`rounded-xl bg-surface border border-line p-3.5 shadow-[var(--gp-shadow-md)] space-y-1.5 ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
            <Bell className="w-3 h-3" />
          </span>
          <span className="uppercase tracking-wider font-semibold text-indigo-ink">
            {tag}
          </span>
        </div>
        <span>{time}</span>
      </div>
      <div className="font-semibold text-xs text-ink truncate">{title}</div>
      <div className="text-[11px] text-ink-muted truncate">{subtitle}</div>
    </div>
  );
}
