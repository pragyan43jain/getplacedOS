import React, { useState } from "react";
import { Menu, X, ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { getCtaHref } from "@/utils/authUtils";
import { GENERALIZED_NAV_GROUPS } from "@/config/navigationConfig";
import HeaderNavMenu from "@/components/navigation/HeaderNavMenu";
import ThemeToggle from "@/components/common/ThemeToggle";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [mobileGroupId, setMobileGroupId] = useState(null);

  const resolvePublicHref = (item) => getCtaHref(item.cta || "general", "login", item.url);

  return (
    <header className="fixed top-3 left-0 right-0 z-50 px-4 sm:px-6 max-w-6xl mx-auto">
      <nav className="bg-glass backdrop-blur-xl text-ink border border-line rounded-xl px-4 py-2 flex items-center justify-between gap-3 shadow-[var(--gp-shadow-md)] transition-colors">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group select-none no-underline shrink-0"
        >
          <div className="w-7 h-7 rounded-lg bg-cta text-cta-fg flex items-center justify-center font-mono font-bold text-xs tracking-tighter group-hover:opacity-90 transition-opacity">
            GP
          </div>
          <span className="text-base font-heading font-bold tracking-tight text-ink">
            get<span className="text-indigo-ink">Placed</span>
          </span>
        </Link>

        {/* Desktop Generalized Dropdown Links + Anchors (Uniformly Distributed) */}
        <div className="hidden lg:flex flex-1 items-center justify-evenly px-4 text-xs font-medium text-ink-muted">
          <a
            href="/#features"
            className="px-2.5 py-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2/70 transition-colors whitespace-nowrap"
          >
            Features
          </a>

          <HeaderNavMenu
            includeOverview={false}
            resolveHref={resolvePublicHref}
            className="flex-1 justify-evenly"
          />

          <a
            href="/#faqs"
            className="px-2.5 py-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2/70 transition-colors whitespace-nowrap"
          >
            FAQs
          </a>
        </div>

        {/* Action Buttons + Theme Toggle */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Link
            to="/login"
            className="text-xs font-medium text-ink-muted hover:text-ink px-3 py-1.5 rounded-lg hover:bg-surface-2 transition-colors whitespace-nowrap"
          >
            Log in
          </Link>
          <Link
            to={getCtaHref("general", "register")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer whitespace-nowrap"
          >
            <span>Start Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <div className="md:hidden">
            <ThemeToggle />
          </div>
          <button
            type="button"
            className="text-ink p-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover focus:outline-none cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Navigation"
          >
            {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer with Generalized Collapsible Dropdowns */}
      {isOpen && (
        <div className="mt-2 bg-surface text-ink border border-line-strong rounded-xl p-4 shadow-[var(--gp-shadow-lg)] flex flex-col space-y-1.5 lg:hidden max-h-[80vh] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150">
          <a
            href="/#features"
            onClick={() => setIsOpen(false)}
            className="font-medium text-xs px-2.5 py-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors"
          >
            Features
          </a>

          {GENERALIZED_NAV_GROUPS.map((group) => {
            const GroupIcon = group.icon;
            const expanded = mobileGroupId === group.id;
            return (
              <div key={group.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setMobileGroupId(expanded ? null : group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-ink hover:bg-surface-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <GroupIcon className="w-3.5 h-3.5 text-indigo-ink" />
                    <span>{group.label}</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-ink-subtle transition-transform ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {expanded && (
                  <div className="ml-3 pl-2.5 border-l border-line space-y-0.5 py-0.5">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <Link
                          key={item.url}
                          to={resolvePublicHref(item)}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <ItemIcon className="w-3.5 h-3.5 text-ink-subtle" />
                            <span>{item.title}</span>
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

          <a
            href="/#faqs"
            onClick={() => setIsOpen(false)}
            className="font-medium text-xs px-2.5 py-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors"
          >
            FAQs
          </a>

          <div className="pt-3 border-t border-line flex flex-col space-y-2">
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-2 text-xs font-medium text-ink border border-line rounded-lg bg-surface-2 hover:bg-surface-hover transition-colors"
            >
              Sign In
            </Link>
            <Link
              to={getCtaHref("general", "register")}
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-2 text-xs font-semibold bg-cta hover:bg-cta-hover text-cta-fg rounded-lg transition-colors"
            >
              Start Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
