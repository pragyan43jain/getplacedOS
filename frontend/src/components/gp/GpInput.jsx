import React from "react";

/**
 * Developer-Native Form Input Component
 */
export default function GpInput({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  name,
  error,
  disabled = false,
  className = "",
  inputClassName = "",
  rows,
  as = "input",
  icon: Icon,
}) {
  const Component = as === "textarea" ? "textarea" : "input";

  return (
    <div className={`space-y-1.5 text-left ${className}`}>
      {label && (
        <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <Component
          type={as === "textarea" ? undefined : type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          rows={as === "textarea" ? rows || 3 : undefined}
          className={`w-full bg-surface-2 text-ink placeholder-ink-subtle border border-line rounded-lg px-3.5 py-2 text-sm font-sans transition-colors focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 disabled:opacity-50 ${
            Icon ? "pl-9" : ""
          } ${inputClassName}`}
        />
      </div>
      {error && (
        <p className="text-xs font-medium text-coral-ink mt-1">{error}</p>
      )}
    </div>
  );
}
