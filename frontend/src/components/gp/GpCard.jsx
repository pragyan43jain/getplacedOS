import React from "react";

/**
 * Developer-Native Surface Card Component
 * Crisp 1px hairline borders, subtle surface elevation, and semantic tint options.
 */
export default function GpCard({
  children,
  className = "",
  theme = "white", // "white" | "surface" | "elevated" | "light-yellow" | "light-purple" | "light-green" | "light-blue" | "pale-lime" | "dark"
  grid = false,
  shadow = "default", // "none" | "sm" | "default" | "lg" | "xl"
  rounded = "xl", // "lg" | "xl" | "2xl" | "3xl" | "none"
  hoverEffect = false,
  onClick,
}) {
  const themeBgMap = {
    white: "bg-surface text-ink border-line",
    surface: "bg-surface text-ink border-line",
    elevated: "bg-surface-2 text-ink border-line",
    "light-yellow": "bg-amber-soft text-ink border-amber-line",
    amber: "bg-amber-soft text-ink border-amber-line",
    "light-purple": "bg-indigo-soft text-ink border-indigo-line",
    indigo: "bg-indigo-soft text-ink border-indigo-line",
    "light-green": "bg-emerald-soft text-ink border-emerald-line",
    emerald: "bg-emerald-soft text-ink border-emerald-line",
    "light-blue": "bg-blue-soft text-ink border-blue-line",
    blue: "bg-blue-soft text-ink border-blue-line",
    "pale-lime": "bg-emerald-soft text-ink border-emerald-line",
    coral: "bg-coral-soft text-ink border-coral-line",
    dark: "bg-surface-2 text-ink border-line-strong",
    "dark-indigo": "bg-surface-2 text-ink border-indigo-line",
  };

  const shadowMap = {
    none: "",
    sm: "shadow-[var(--gp-shadow-sm)]",
    default: "shadow-[var(--gp-shadow-sm)]",
    lg: "shadow-[var(--gp-shadow-md)]",
    xl: "shadow-[var(--gp-shadow-lg)]",
    white: "shadow-[var(--gp-shadow-sm)]",
  };

  const roundedMap = {
    none: "rounded-none",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-2xl",
  };

  const roundedClass = roundedMap[rounded] || "rounded-xl";
  const shadowClass = shadowMap[shadow] ?? shadowMap.default;
  const bgClass = themeBgMap[theme] || themeBgMap.white;
  const gridClass = grid ? "gp-dot-bg" : "";

  return (
    <div
      onClick={onClick}
      className={`relative border ${bgClass} ${gridClass} ${shadowClass} ${roundedClass} ${
        hoverEffect
          ? "transition-all duration-150 hover:border-line-strong hover:bg-surface-hover"
          : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
