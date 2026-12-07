import React, { useState, useEffect } from "react";
import { LogOut, ChevronRight, ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { NODE_API_URL } from "@/config/api";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  GENERALIZED_NAV_GROUPS,
  OVERVIEW_NAV_ITEM,
  findActiveGroupId,
  isNavItemActive,
} from "@/config/navigationConfig";
import { isDemoSession, exitDemoSession } from "@/utils/authUtils";

export default function AppSidebar({ className = "" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const [userName, setUserName] = useState("Candidate");
  const [targetCompany, setTargetCompany] = useState("");

  // Track which generalized sections are expanded as dropdowns
  const [openGroups, setOpenGroups] = useState(() => {
    const activeId = findActiveGroupId(location.pathname);
    return activeId ? { [activeId]: true } : { strategy: true };
  });

  // Automatically expand the generalized parent when navigating to one of its specialized routes
  useEffect(() => {
    const activeId = findActiveGroupId(location.pathname);
    if (activeId) {
      setOpenGroups((prev) => (prev[activeId] ? prev : { ...prev, [activeId]: true }));
    }
  }, [location.pathname]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleNavClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  useEffect(() => {
    if (isDemoSession()) {
      setUserName("Aarav Sharma (Demo)");
      setTargetCompany("Microsoft");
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
        if (res.data?.targetCompany) setTargetCompany(res.data.targetCompany);
      })
      .catch(() => {});
  }, [location.pathname]);

  const isDemo = isDemoSession();

  const handleLogout = async () => {
    if (isDemo) {
      exitDemoSession();
      navigate("/login");
      return;
    }

    try {
      await axios.post(`${NODE_API_URL}/api/users/logout`, {}, { withCredentials: true });
      localStorage.removeItem("getplaced_token");
      localStorage.removeItem("getplaced_user");
      exitDemoSession();
      navigate("/login");
    } catch (err) {
      console.warn("Logout note:", err);
      localStorage.removeItem("getplaced_token");
      localStorage.removeItem("getplaced_user");
      exitDemoSession();
      navigate("/login");
    }
  };

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "GP";

  const overviewActive = isNavItemActive(OVERVIEW_NAV_ITEM.url, location.pathname);

  return (
    <Sidebar className={`border-r border-line bg-surface text-ink w-64 shrink-0 ${className}`}>
      <SidebarContent className="flex flex-col justify-between h-full bg-surface px-3 py-3.5 overflow-hidden">
        <div className="flex flex-col min-h-0 flex-1 space-y-3.5">
          {/* 1. Platform Brand Header */}
          <Link
            to="/app"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 px-2 py-1 group transition-all shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-cta text-cta-fg flex items-center justify-center font-mono font-bold text-xs group-hover:opacity-90 transition-opacity">
              GP
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-sm tracking-tight text-ink leading-none">
                get<span className="text-indigo-ink">Placed</span>
              </span>
              <span className="text-[10px] font-mono text-ink-subtle tracking-tight mt-0.5">
                Career OS v2
              </span>
            </div>
          </Link>

          {/* 2. Candidate Profile Card */}
          <Link
            to="/app/profile"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong transition-all group shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center font-mono font-bold text-[11px] shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-ink truncate group-hover:text-indigo-ink transition-colors">
                {userName}
              </div>
              <div className="text-[10px] font-mono text-ink-subtle truncate">
                {targetCompany ? `${targetCompany} Target` : "Candidate Profile"}
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>

          {/* 3. Generalized Navigation Sections with Dropdowns */}
          <div className="space-y-3 pt-1 flex-1 min-h-0 overflow-y-auto pr-0.5">
            <SidebarGroup className="p-0 space-y-1">
              <SidebarGroupLabel className="px-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-ink-subtle h-auto py-0.5">
                Workspace
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {/* Direct Overview Item */}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      className={`w-full flex items-center justify-start gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                        overviewActive
                          ? "bg-surface-2 text-ink font-semibold border border-line-strong shadow-[var(--gp-shadow-sm)]"
                          : "text-ink-muted hover:text-ink hover:bg-surface-2/60 border border-transparent"
                      }`}
                    >
                      <Link
                        to={OVERVIEW_NAV_ITEM.url}
                        onClick={handleNavClick}
                        className="flex items-center gap-2.5 w-full"
                      >
                        <OVERVIEW_NAV_ITEM.icon
                          className={`w-4 h-4 shrink-0 ${
                            overviewActive ? "text-indigo-ink" : "text-ink-subtle"
                          }`}
                        />
                        <span className="truncate">{OVERVIEW_NAV_ITEM.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  {/* Generalized Collapsible Dropdown Groups */}
                  {GENERALIZED_NAV_GROUPS.map((group) => {
                    const GroupIcon = group.icon;
                    const isOpen = Boolean(openGroups[group.id]);
                    const hasActiveChild = group.items.some((item) =>
                      isNavItemActive(item.url, location.pathname)
                    );

                    return (
                      <SidebarMenuItem key={group.id} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          aria-expanded={isOpen}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border ${
                            hasActiveChild
                              ? "bg-surface-2/80 text-ink border-line"
                              : "text-ink-muted hover:text-ink hover:bg-surface-2/60 border-transparent"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <GroupIcon
                              className={`w-4 h-4 shrink-0 ${
                                hasActiveChild ? "text-indigo-ink" : "text-ink-subtle"
                              }`}
                            />
                            <span className="truncate font-semibold">{group.label}</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-ink-subtle shrink-0 transition-transform duration-150 ${
                              isOpen ? "rotate-180 text-ink" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="ml-3 pl-2.5 border-l border-line space-y-0.5 py-0.5">
                            {group.items.map((item) => {
                              const ItemIcon = item.icon;
                              const active = isNavItemActive(item.url, location.pathname);

                              return (
                                <SidebarMenuButton
                                  key={item.url}
                                  asChild
                                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                                    active
                                      ? "bg-indigo-soft text-ink font-semibold border border-indigo-line"
                                      : "text-ink-muted hover:text-ink hover:bg-surface-2/70 border border-transparent"
                                  }`}
                                >
                                  <Link
                                    to={item.url}
                                    onClick={handleNavClick}
                                    className="flex items-center justify-between gap-2 w-full"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <ItemIcon
                                        className={`w-3.5 h-3.5 shrink-0 ${
                                          active ? "text-indigo-ink" : "text-ink-subtle"
                                        }`}
                                      />
                                      <span className="truncate">{item.title}</span>
                                    </div>
                                    {item.badge && (
                                      <span
                                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold shrink-0 tracking-tight leading-none ${
                                          item.badge === "Live"
                                            ? "bg-emerald-soft text-emerald-ink border border-emerald-line"
                                            : "bg-indigo-soft text-indigo-ink border border-indigo-line"
                                        }`}
                                      >
                                        {item.badge}
                                      </span>
                                    )}
                                  </Link>
                                </SidebarMenuButton>
                              );
                            })}
                          </div>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </div>
        </div>

        {/* Footer Logout Action */}
        <div className="pt-3 border-t border-line px-1 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-coral-ink hover:bg-coral-soft transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isDemo ? "Exit Demo & Sign In" : "Sign Out"}</span>
          </button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
