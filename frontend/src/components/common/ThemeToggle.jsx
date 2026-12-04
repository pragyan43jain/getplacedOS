import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/themeContext";

export default function ThemeToggle({ className = "", showLabel = false }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`gp-icon-pill inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-full border border-line bg-surface-2 hover:border-line-strong text-ink-muted hover:text-ink cursor-pointer select-none ${className}`}
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-amber-ink" />
      ) : (
        <Moon className="w-3.5 h-3.5 text-indigo-ink" />
      )}
      {showLabel && (
        <span className="text-xs font-medium">{isDark ? "Light" : "Dark"}</span>
      )}
    </button>
  );
}
