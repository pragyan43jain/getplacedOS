import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Check } from "lucide-react";
import {
  GENERALIZED_NAV_GROUPS,
  OVERVIEW_NAV_ITEM,
  isNavItemActive,
} from "@/config/navigationConfig";

/**
 * Shared Generalized Header Navigation with Specialized Dropdown Menus.
 * Used by both the Workspace Header (Layout) and Public Navbar.
 */
export default function HeaderNavMenu({
  currentPath = "",
  includeOverview = true,
  resolveHref = (item) => item.url,
  className = "",
}) {
  const [openGroupId, setOpenGroupId] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpenGroupId(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenGroupId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenGroupId(null);
  }, [currentPath]);

  const overviewActive = includeOverview && isNavItemActive(OVERVIEW_NAV_ITEM.url, currentPath);

  return (
    <nav
      ref={containerRef}
      aria-label="Generalized navigation"
      className={`flex items-center gap-1 ${className}`}
    >
      {includeOverview && (
        <Link
          to={resolveHref(OVERVIEW_NAV_ITEM)}
          data-active={overviewActive ? "true" : "false"}
          className="gp-nav-pill text-xs font-medium"
        >
          <span className="gp-nav-slider" aria-hidden="true" />
          <span className="gp-nav-icon-slot">
            <OVERVIEW_NAV_ITEM.icon
              className={`gp-nav-icon w-3.5 h-3.5 ${
                overviewActive ? "text-indigo-ink" : "text-ink-subtle"
              }`}
            />
          </span>
          <span className="gp-nav-label">{OVERVIEW_NAV_ITEM.title}</span>
        </Link>
      )}

      {GENERALIZED_NAV_GROUPS.map((group) => {
        const GroupIcon = group.icon;
        const isOpen = openGroupId === group.id;
        const hasActiveChild = group.items.some((item) =>
          isNavItemActive(item.url, currentPath)
        );

        return (
          <div key={group.id} className="relative">
            <button
              type="button"
              onClick={() => setOpenGroupId(isOpen ? null : group.id)}
              aria-expanded={isOpen}
              aria-haspopup="menu"
              data-active={hasActiveChild ? "true" : "false"}
              data-open={isOpen ? "true" : "false"}
              className="gp-nav-pill text-xs font-medium"
            >
              <span className="gp-nav-slider" aria-hidden="true" />
              <span className="gp-nav-icon-slot">
                <GroupIcon
                  className={`gp-nav-icon w-3.5 h-3.5 ${
                    hasActiveChild || isOpen ? "text-indigo-ink" : "text-ink-subtle"
                  }`}
                />
              </span>
              <span className="gp-nav-label">{group.label}</span>
              <ChevronDown
                className={`gp-nav-chevron w-3 h-3 text-ink-subtle ${
                  isOpen ? "rotate-180 text-indigo-ink" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div
                role="menu"
                className={`absolute top-full mt-2 w-72 rounded-xl bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 ${
                  group.id === "academics" || group.id === "careers"
                    ? "right-0 xl:left-0 xl:right-auto"
                    : "left-0"
                }`}
              >
                <div className="px-2.5 py-1.5 border-b border-line mb-1">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
                    {group.label} · Specialized
                  </span>
                </div>

                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const active = isNavItemActive(item.url, currentPath);
                    return (
                      <Link
                        key={item.url}
                        role="menuitem"
                        to={resolveHref(item)}
                        onClick={() => setOpenGroupId(null)}
                        className={`flex items-start gap-2.5 p-2 rounded-lg transition-colors group ${
                          active
                            ? "bg-indigo-soft border border-indigo-line text-ink"
                            : "hover:bg-surface-hover border border-transparent text-ink"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                            active
                              ? "bg-indigo-accent text-white border-indigo-accent"
                              : "bg-surface-2 text-ink-muted border-line group-hover:text-indigo-ink group-hover:border-indigo-line"
                          }`}
                        >
                          <ItemIcon className="w-3.5 h-3.5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-ink truncate group-hover:text-indigo-ink transition-colors">
                              {item.title}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {item.badge && (
                                <span
                                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold leading-none ${
                                    item.badge === "Live"
                                      ? "bg-emerald-soft text-emerald-ink border border-emerald-line"
                                      : "bg-indigo-soft text-indigo-ink border border-indigo-line"
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                              {active && <Check className="w-3 h-3 text-indigo-ink" />}
                            </div>
                          </div>
                          {item.desc && (
                            <p className="text-[11px] text-ink-muted truncate mt-0.5">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
