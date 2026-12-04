import React from "react";

/**
 * Developer-Native Segmented Switch
 */
export default function GpToggle({
  options = [],
  value,
  onChange,
  className = "",
}) {
  return (
    <div
      className={`inline-flex items-center p-1 bg-surface-2 border border-line rounded-xl select-none ${className}`}
    >
      {options.map((opt) => {
        const optValue = opt.value ?? opt.id ?? opt;
        const optLabel = opt.label ?? opt.name ?? opt;
        const isSelected = value === optValue;
        const badge = opt.badge;

        return (
          <button
            key={optValue}
            type="button"
            onClick={() => onChange(optValue)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium font-sans transition-all cursor-pointer ${
              isSelected
                ? "bg-surface text-ink border border-line-strong shadow-[var(--gp-shadow-sm)]"
                : "text-ink-muted hover:text-ink border border-transparent"
            }`}
          >
            <span>{optLabel}</span>
            {badge && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  isSelected
                    ? "bg-indigo-soft text-indigo-ink border border-indigo-line"
                    : "bg-surface text-ink-subtle border border-line"
                }`}
              >
                {badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
