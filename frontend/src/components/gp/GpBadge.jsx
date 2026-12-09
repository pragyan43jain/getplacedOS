import React from "react";

/**
 * Developer-Native Status Badge Component
 */
export default function GpBadge({
  children,
  className = "",
  theme = "light-purple",
  size = "md",
  dot = false,
  shadow = false,
}) {
  const themeStyles =
    {
      "light-purple": "bg-indigo-soft text-indigo-ink border-indigo-line",
      purple: "bg-indigo-soft text-indigo-ink border-indigo-line",
      indigo: "bg-indigo-soft text-indigo-ink border-indigo-line",
      yellow: "bg-amber-soft text-amber-ink border-amber-line",
      "light-yellow": "bg-amber-soft text-amber-ink border-amber-line",
      amber: "bg-amber-soft text-amber-ink border-amber-line",
      mint: "bg-emerald-soft text-emerald-ink border-emerald-line",
      emerald: "bg-emerald-soft text-emerald-ink border-emerald-line",
      lime: "bg-emerald-soft text-emerald-ink border-emerald-line",
      blue: "bg-blue-soft text-blue-ink border-blue-line",
      coral: "bg-coral-soft text-coral-ink border-coral-line",
      gray: "bg-surface-2 text-ink-muted border-line",
      neutral: "bg-surface-2 text-ink-muted border-line",
      dark: "bg-surface-2 text-ink border-line-strong",
    }[theme] || "bg-indigo-soft text-indigo-ink border-indigo-line";

  const sizeStyles =
    {
      sm: "px-2 py-0.5 text-[11px]",
      md: "px-2.5 py-0.5 text-xs",
      lg: "px-3 py-1 text-xs",
    }[size] || "px-2.5 py-0.5 text-xs";

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-mono font-medium tracking-tight rounded-full border ${themeStyles} ${sizeStyles} ${
        shadow ? "shadow-[var(--gp-shadow-sm)]" : ""
      } ${className}`}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 animate-pulse" />
      )}
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{children}</span>
    </div>
  );
}
