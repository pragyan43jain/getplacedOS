import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function GpArrow({ className = "w-3.5 h-3.5" }) {
  return <ArrowRight className={className} />;
}

/**
 * Developer-Native Action Button Component
 */
export default function GpButton({
  children,
  to,
  href,
  onClick,
  type = "button",
  variant = "stacked",
  size = "md",
  icon = true,
  disabled = false,
  className = "",
  fullWidth = false,
}) {
  const sizePadding =
    {
      sm: "h-8 px-3 text-xs rounded-lg",
      md: "h-9 px-4 text-xs sm:text-sm rounded-lg",
      lg: "h-11 px-5 text-sm rounded-xl",
    }[size] || "h-9 px-4 text-xs sm:text-sm rounded-lg";

  let variantStyle =
    "bg-cta hover:bg-cta-hover text-cta-fg border border-transparent font-semibold shadow-[var(--gp-shadow-sm)]";

  if (variant === "indigo") {
    variantStyle =
      "bg-indigo-accent hover:bg-indigo-hover text-white border border-indigo-accent font-semibold shadow-[0_0_20px_rgba(99,102,241,0.28)]";
  } else if (variant === "emerald") {
    variantStyle =
      "bg-emerald-accent hover:opacity-90 text-white border border-emerald-accent font-semibold";
  } else if (variant === "stacked-yellow" || variant === "yellow") {
    variantStyle =
      "bg-amber-soft hover:bg-amber-accent/20 text-amber-ink border border-amber-line font-semibold";
  } else if (variant === "stacked-coral" || variant === "coral") {
    variantStyle =
      "bg-coral-soft hover:bg-coral-accent/20 text-coral-ink border border-coral-line font-semibold";
  } else if (variant === "secondary" || variant === "secondary-light") {
    variantStyle =
      "bg-surface-2 hover:bg-surface-hover text-ink border border-line hover:border-line-strong font-medium";
  } else if (variant === "outline") {
    variantStyle =
      "bg-transparent hover:bg-surface-2 text-ink border border-line-strong font-medium";
  } else if (variant === "ghost") {
    variantStyle =
      "bg-transparent hover:bg-surface-2 text-ink-muted hover:text-ink border border-transparent font-medium";
  } else if (variant === "pill") {
    variantStyle =
      "bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line rounded-full font-semibold";
  }

  const baseClasses = `inline-flex items-center justify-center gap-2 font-sans transition-all duration-150 select-none cursor-pointer active:scale-[0.98] ${
    disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
  } ${fullWidth ? "w-full" : ""} ${sizePadding} ${variantStyle} ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={baseClasses}>
        <span className="inline-flex items-center gap-1.5">{children}</span>
        {icon && <GpArrow className="w-3.5 h-3.5 shrink-0 opacity-85" />}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={onClick} className={baseClasses}>
        <span className="inline-flex items-center gap-1.5">{children}</span>
        {icon && <GpArrow className="w-3.5 h-3.5 shrink-0 opacity-85" />}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={baseClasses}
    >
      <span className="inline-flex items-center gap-1.5">{children}</span>
      {icon && <GpArrow className="w-3.5 h-3.5 shrink-0 opacity-85" />}
    </button>
  );
}
