import React, { useState, useEffect, useRef } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { NODE_API_URL } from "@/config/api";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "@/components/app-sidebar";
import GlobalCoachSidekick from "@/components/coach/GlobalCoachSidekick";
import SpotlightCommandPalette from "@/components/navigation/SpotlightCommandPalette";
import HeaderNavMenu from "@/components/navigation/HeaderNavMenu";
import ThemeToggle from "@/components/common/ThemeToggle";
import SystemHealthPill from "@/components/common/SystemHealthPill";
import { GENERALIZED_NAV_GROUPS, OVERVIEW_NAV_ITEM, isNavItemActive } from "@/config/navigationConfig";
import { isDemoSession } from "@/utils/authUtils";
import { Search, ChevronDown, LayoutGrid } from "lucide-react";

/**
 * Compact mobile/tablet dropdown switcher for generalized sections when the desktop header nav is hidden.
 */
function MobileHeaderSectionsDropdown({ currentPath }) {
  const [open, setOpen] = useState(false);
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  return (
    <div ref={menuRef} className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-xs font-medium text-ink transition-colors cursor-pointer"
      >
        <LayoutGrid className="w-3.5 h-3.5 text-indigo-ink" />
        <span className="hidden sm:inline">Sections</span>
        <ChevronDown
          className={`w-3 h-3 text-ink-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-72 max-h-[75vh] overflow-y-auto rounded-xl bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] p-2 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-150">
          <Link
            to={OVERVIEW_NAV_ITEM.url}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              isNavItemActive(OVERVIEW_NAV_ITEM.url, currentPath)
                ? "bg-indigo-soft text-ink border border-indigo-line"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            <OVERVIEW_NAV_ITEM.icon className="w-3.5 h-3.5 text-indigo-ink" />
            <span>{OVERVIEW_NAV_ITEM.title}</span>
          </Link>

          {GENERALIZED_NAV_GROUPS.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = expandedGroupId === group.id;
            const hasActive = group.items.some((i) => isNavItemActive(i.url, currentPath));
            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setExpandedGroupId(isExpanded ? null : group.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    hasActive || isExpanded
                      ? "bg-surface-2 text-ink"
                      : "text-ink-muted hover:text-ink hover:bg-surface-2/60"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <GroupIcon className="w-3.5 h-3.5 text-indigo-ink" />
                    <span>{group.label}</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-ink-subtle transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="ml-3 pl-2 border-l border-line space-y-0.5 py-0.5">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      const active = isNavItemActive(item.url, currentPath);
                      return (
                        <Link
                          key={item.url}
                          to={item.url}
                          onClick={() => setOpen(false)}
                          className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                            active
                              ? "bg-indigo-soft text-ink font-semibold"
                              : "text-ink-muted hover:text-ink hover:bg-surface-2/60"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <ItemIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.title}</span>
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-soft text-indigo-ink">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const location = useLocation();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [userName, setUserName] = useState("Candidate");

  // Load candidate info for header avatar
  useEffect(() => {
    if (isDemoSession()) {
      setUserName("Aarav Sharma");
      return;
    }

    try {
      const stored = localStorage.getItem("getplaced_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.name) setUserName(u.name);
      }
    } catch (e) {
      console.warn("Could not read stored user:", e);
    }

    axios
      .get(`${NODE_API_URL}/api/users/profile`, { withCredentials: true })
      .then((res) => {
        if (res.data?.name) setUserName(res.data.name);
      })
      .catch(() => {});
  }, [location.pathname]);

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "GP";

  // Keyboard shortcut Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getBreadcrumbTitle = () => {
    const segments = location.pathname.split("/").filter(Boolean);
    if (segments.length <= 1) return "Overview";
    const last = segments[segments.length - 1];
    return last
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden relative bg-canvas font-sans text-ink">
        {/* Sidebar */}
        <AppSidebar className="fixed h-full z-30" />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden relative bg-canvas min-w-0">
          {/* Top Universal App Header with Uniformly Distributed Generalized Dropdowns */}
          <header className="h-14 px-4 sm:px-6 bg-surface/85 backdrop-blur-md border-b border-line flex items-center justify-between gap-4 shrink-0 z-20">
            {/* Left: Sidebar trigger + Compact mobile switcher + Distributed Desktop Nav */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <SidebarTrigger className="p-1.5 rounded-lg border border-line bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover transition-colors cursor-pointer shrink-0" />

              {/* Mobile / Tablet Breadcrumb + Generalized Sections Dropdown */}
              <div className="flex lg:hidden items-center gap-2 min-w-0">
                <MobileHeaderSectionsDropdown currentPath={location.pathname} />
                <span className="font-heading font-semibold text-xs sm:text-sm text-ink truncate">
                  {getBreadcrumbTitle()}
                </span>
              </div>

              {/* Desktop Generalized Sections Uniformly Distributed */}
              <HeaderNavMenu
                currentPath={location.pathname}
                includeOverview
                className="hidden lg:flex flex-1 justify-evenly"
              />
            </div>

            {/* Right: Quick Search + Theme Toggle + Profile */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Open quick search"
                className="hidden sm:inline-flex items-center gap-2 px-2.5 xl:px-3 py-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-xs text-ink-muted hover:text-ink hover:border-line-strong transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Search tools...</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-line font-mono text-ink-subtle">
                  ⌘K
                </kbd>
              </button>

              <SystemHealthPill />

              <ThemeToggle />

              <Link
                to="/app/profile"
                className="w-8 h-8 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center font-mono font-bold text-xs hover:border-indigo-accent transition-colors shrink-0"
                title="View Profile Settings"
              >
                {initials}
              </Link>
            </div>
          </header>

          {/* Workspace full bleed vs standard page layout */}
          {location.pathname.startsWith("/app/coding/") || location.pathname.startsWith("/app/problems/") ? (
            <div className="flex-1 flex flex-col min-h-0 h-full w-full overflow-hidden p-0">
              <Outlet />
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 h-full overflow-y-auto">
              <div className="w-full max-w-[1400px] mx-auto p-4 sm:p-6 md:p-8 flex-1 min-w-0">
                <Outlet />
              </div>
            </div>
          )}

          {/* Spotlight Command Palette (Cmd + K) */}
          <SpotlightCommandPalette
            isOpen={commandPaletteOpen}
            onClose={() => setCommandPaletteOpen(false)}
          />

          {/* Omnipresent Integrated AI Coach Sidekick */}
          <GlobalCoachSidekick />
        </main>
      </div>
    </SidebarProvider>
  );
}
