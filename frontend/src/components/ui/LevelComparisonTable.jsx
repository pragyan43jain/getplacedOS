import React, { useState, useMemo } from "react";
import {
  Code2,
  Layers,
  FolderGit2,
  FileText,
  GraduationCap,
  MessageSquare,
  BrainCog,
  Cpu,
  Sparkles,
  Search,
  X,
  Info,
  ChevronRight,
  Target,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatLevelComparison } from "@/utils/dynamicCopy";
import GpButton from "@/components/gp/GpButton";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";

const CATEGORY_ICONS = {
  dsa: Code2,
  DSA: Code2,
  technologies: Layers,
  Technologies: Layers,
  projects: FolderGit2,
  Projects: FolderGit2,
  resume: FileText,
  Resume: FileText,
  academics: GraduationCap,
  Academics: GraduationCap,
  communication: MessageSquare,
  Communication: MessageSquare,
  "hr-readiness": BrainCog,
  "HR Readiness": BrainCog,
  "technical-interview": Cpu,
  "Technical Interview": Cpu,
  "other-skills": Sparkles,
  "Other Relevant Skills": Sparkles,
  Other: Sparkles,
};

const CATEGORIES = [
  { id: "all", label: "All Categories" },
  { id: "DSA", label: "DSA", icon: Code2 },
  { id: "Technologies", label: "Technologies", icon: Layers },
  { id: "Projects", label: "Projects", icon: FolderGit2 },
  { id: "Resume", label: "Resume", icon: FileText },
  { id: "Academics", label: "Academics", icon: GraduationCap },
  { id: "Communication", label: "Communication", icon: MessageSquare },
  { id: "HR Readiness", label: "HR Readiness", icon: BrainCog },
  { id: "Technical Interview", label: "Technical Interview", icon: Cpu },
  { id: "Other Relevant Skills", label: "Other Skills", icon: Sparkles },
];

export default function LevelComparisonTable({
  gapData,
  loading = false,
  targetCompany = "",
  targetJobRole = "",
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);

  const allItems = useMemo(() => {
    return gapData?.allItems || [];
  }, [gapData]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (selectedCategory !== "all") {
        if (selectedCategory === "Other Relevant Skills") {
          if (item.category !== "Other Relevant Skills" && item.category !== "Other") {
            return false;
          }
        } else if (
          item.category !== selectedCategory &&
          item.categoryId !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
      }

      if (statusFilter === "needs_improvement") {
        if (item.statusKey !== "needs_improvement") return false;
      } else if (statusFilter === "meets_or_above") {
        if (item.statusKey !== "meets" && item.statusKey !== "above") return false;
      } else if (statusFilter === "not_analyzed") {
        if (item.statusKey !== "not_analyzed") return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        const matchesEvidence = (item.evidence || []).some((e) =>
          e.toLowerCase().includes(query)
        );
        const matchesSteps = (item.improvementSteps || []).some((s) =>
          s.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesCategory && !matchesEvidence && !matchesSteps) {
          return false;
        }
      }

      return true;
    });
  }, [allItems, selectedCategory, statusFilter, searchQuery]);

  const summary = gapData?.summary || {
    totalItems: 0,
    analyzedItems: 0,
    meetsOrAboveCount: 0,
    needsImprovementCount: 0,
    notAnalyzedCount: 0,
    averageCurrentLevel: null,
    averageRequiredLevel: null,
    averageGap: null,
  };

  const getStatusBadgeTheme = (statusKey) => {
    switch (statusKey) {
      case "above":
      case "meets":
        return "mint";
      case "needs_improvement":
        return "coral";
      case "not_analyzed":
      default:
        return "yellow";
    }
  };

  if (loading) {
    return (
      <GpCard theme="surface" className="p-5 space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2">
            <div className="h-5 w-48 bg-surface-2 border border-line animate-pulse rounded-lg" />
            <div className="h-4 w-72 bg-surface-2 border border-line animate-pulse rounded-lg" />
          </div>
          <div className="h-9 w-40 bg-surface-2 border border-line animate-pulse rounded-lg" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 bg-surface-2 border border-line rounded-xl p-3 space-y-2 animate-pulse"
            />
          ))}
        </div>
      </GpCard>
    );
  }

  return (
    <section className="space-y-5 text-ink font-sans">
      {/* Top Header & Context Card */}
      <div className="rounded-xl bg-surface-2/40 border border-line p-4 sm:p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <GpBadge theme="indigo" size="sm">
                <Target className="w-3 h-3" />
                <span>Gap Analysis Engine · 0–10 Scale</span>
              </GpBadge>
            </div>
            <h2 className="text-lg md:text-xl font-heading font-semibold text-ink tracking-tight">
              Current Level vs Required Target Level
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
              Granular benchmark comparison across 9 placement dimensions calibrated for{" "}
              <span className="font-semibold text-ink">
                {gapData?.targetCompany || targetCompany || "Target Company"}
              </span>{" "}
              (
              <span className="font-medium text-indigo-ink">
                {gapData?.targetJobRole || targetJobRole || "Target Role"}
              </span>
              ).
            </p>
          </div>

          {/* Summary Stat Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 text-xs">
            <div className="bg-surface border border-line p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[11px] text-ink-muted uppercase tracking-wide font-semibold">Analyzed</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-heading font-bold text-ink">{summary.analyzedItems}</span>
                <span className="text-xs text-ink-subtle">/ {summary.totalItems}</span>
              </div>
            </div>

            <div className="bg-surface border border-emerald-line p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[11px] text-emerald-ink uppercase tracking-wide font-semibold">Meets / Exceeds</span>
              <div className="text-xl font-heading font-bold text-emerald-ink mt-1">
                {summary.meetsOrAboveCount}
              </div>
            </div>

            <div className="bg-surface border border-coral-line p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[11px] text-coral-ink uppercase tracking-wide font-semibold">Needs Work</span>
              <div className="text-xl font-heading font-bold text-coral-ink mt-1">
                {summary.needsImprovementCount}
              </div>
            </div>

            <div className="bg-surface border border-blue-line p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[11px] text-blue-ink uppercase tracking-wide font-semibold">Pending</span>
              <div className="text-xl font-heading font-bold text-blue-ink mt-1">
                {summary.notAnalyzedCount}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-4 border-t border-line">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skill, DSA topic, or framework..."
              className="w-full bg-surface border border-line rounded-lg pl-9 pr-8 py-2 text-xs text-ink placeholder-ink-subtle focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-surface p-1 rounded-lg border border-line text-xs overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === "all"
                  ? "bg-surface-2 text-ink border border-line-strong"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              All ({allItems.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("needs_improvement")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === "needs_improvement"
                  ? "bg-coral-soft text-coral-ink border border-coral-line"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              Needs Work ({summary.needsImprovementCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("meets_or_above")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === "meets_or_above"
                  ? "bg-emerald-soft text-emerald-ink border border-emerald-line"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              Meets / Above ({summary.meetsOrAboveCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("not_analyzed")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === "not_analyzed"
                  ? "bg-amber-soft text-amber-ink border border-amber-line"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              Pending ({summary.notAnalyzedCount})
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon || Code2;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                  isSelected
                    ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                    : "bg-surface text-ink-muted hover:text-ink border-line hover:border-line-strong"
                }`}
              >
                {cat.id !== "all" && <Icon className="w-3.5 h-3.5" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Table & Mobile Card List */}
      <div className="rounded-xl border border-line bg-surface overflow-hidden">
        {/* Desktop Tabular View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-line bg-surface-2/90 text-ink-muted font-sans font-semibold text-xs tracking-wide">
                <th className="py-3.5 px-4">Skill / Topic Area</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-4 min-w-[220px]">You vs Target (0–10)</th>
                <th className="py-3.5 px-3 text-center">To Close</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-ink-muted">
                    <div className="flex flex-col items-center justify-center space-y-2 max-w-sm mx-auto">
                      <Search className="w-7 h-7 text-ink-subtle" />
                      <p className="text-sm font-heading font-semibold text-ink">
                        No matching skills found
                      </p>
                      <p className="text-xs text-ink-muted">
                        Try adjusting your search keywords or resetting status &amp; category filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory("all");
                          setStatusFilter("all");
                          setSearchQuery("");
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 mt-2 rounded-lg bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Filters</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const Icon = CATEGORY_ICONS[item.category] || Layers;
                  const comparison = formatLevelComparison(
                    item.currentLevel,
                    item.requiredLevel,
                    item.gap
                  );
                  const badgeTheme = getStatusBadgeTheme(item.statusKey);

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className="hover:bg-surface-hover transition-colors cursor-pointer group font-sans"
                    >
                      <td className="py-3.5 px-4 font-medium text-ink">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-surface-2 border border-line flex items-center justify-center text-ink-muted group-hover:text-indigo-ink group-hover:border-indigo-line transition-colors shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-ink group-hover:text-indigo-ink transition-colors">
                              {item.name}
                            </div>
                            <div className="text-[10px] text-ink-subtle font-mono">
                              {item.importance}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-surface-2 text-ink-muted border border-line font-medium">
                            {item.category}
                          </span>
                          <span className="text-[10px] text-ink-subtle font-mono">
                            {item.sourceSignal ||
                              (item.category === "DSA"
                                ? "LeetCode GraphQL"
                                : item.category === "Technologies" || item.category === "Projects"
                                  ? "GitHub API"
                                  : item.category === "Resume"
                                    ? "FastAPI ATS Engine"
                                    : item.category === "Academics"
                                      ? "VTOP Live Sync"
                                      : "Company Benchmark")}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-baseline text-[11px] font-mono">
                            <span className="text-ink font-semibold">{comparison.youText}</span>
                            <span className="text-ink-subtle">{comparison.targetText}</span>
                          </div>

                          <div className="relative w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                              style={{ left: `${item.requiredLevel * 10}%` }}
                              title={`Target: ${item.requiredLevel}/10`}
                            />
                            {item.currentLevel !== null && (
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-300",
                                  comparison.isMet
                                    ? "bg-emerald-accent"
                                    : comparison.gapNumeric >= -2.0
                                    ? "bg-amber-accent"
                                    : "bg-coral-accent"
                                )}
                                style={{
                                  width: `${Math.min(100, Math.max(0, item.currentLevel * 10))}%`,
                                }}
                              />
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center font-mono">
                        <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-md border border-line bg-surface-2 text-ink">
                          {comparison.toCloseText}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <GpBadge theme={badgeTheme} size="sm">
                          {comparison.humanPhrase}
                        </GpBadge>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(item);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted group-hover:text-indigo-ink transition-colors p-1 cursor-pointer"
                        >
                          <span>Drill Down</span>
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Responsive Cards View */}
        <div className="md:hidden divide-y divide-line">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-ink-muted space-y-2">
              <Search className="w-6 h-6 text-ink-subtle mx-auto" />
              <p className="text-sm font-heading font-semibold text-ink">
                No matching skills found
              </p>
              <p className="text-xs text-ink-muted">Reset your filters to see full curriculum.</p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const Icon = CATEGORY_ICONS[item.category] || Layers;
              const comparison = formatLevelComparison(
                item.currentLevel,
                item.requiredLevel,
                item.gap
              );
              const badgeTheme = getStatusBadgeTheme(item.statusKey);

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="p-4 space-y-3 bg-surface hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-surface-2 border border-line flex items-center justify-center text-ink-muted shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-ink">{item.name}</h4>
                        <span className="text-[10px] text-ink-subtle font-mono">
                          {item.category} · {item.importance}
                        </span>
                      </div>
                    </div>

                    <GpBadge theme={badgeTheme} size="sm">
                      {comparison.humanPhrase}
                    </GpBadge>
                  </div>

                  <div className="space-y-1.5 bg-surface-2 p-3 rounded-lg border border-line">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-ink font-semibold">
                        {comparison.youText}
                        <span className="text-ink-subtle font-normal">
                          {" "}
                          / {comparison.targetText}
                        </span>
                      </span>

                      <span className="text-xs font-semibold text-ink">
                        {comparison.toCloseText}
                      </span>
                    </div>

                    <div className="relative w-full bg-surface rounded-full h-1.5 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                        style={{ left: `${item.requiredLevel * 10}%` }}
                      />
                      {item.currentLevel !== null && (
                        <div
                          className={cn(
                            "h-full rounded-full",
                            comparison.isMet
                              ? "bg-emerald-accent"
                              : comparison.gapNumeric >= -2.0
                              ? "bg-amber-accent"
                              : "bg-coral-accent"
                          )}
                          style={{
                            width: `${Math.min(100, Math.max(0, item.currentLevel * 10))}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-ink-muted pt-0.5 font-mono">
                    <span>Tap for recommendations</span>
                    <span className="inline-flex items-center gap-0.5 text-indigo-ink font-medium">
                      Details <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Interactive Drill-Down Modal */}
      {selectedItem &&
        (() => {
          const modalComparison = formatLevelComparison(
            selectedItem.currentLevel,
            selectedItem.requiredLevel,
            selectedItem.gap
          );
          const modalBadgeTheme = getStatusBadgeTheme(selectedItem.statusKey);

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-in fade-in"
              onClick={() => setSelectedItem(null)}
            >
              <div
                className="bg-surface border border-line-strong w-full max-w-xl rounded-2xl p-6 sm:p-7 space-y-5 shadow-[var(--gp-shadow-lg)] overflow-y-auto max-h-[90vh] text-ink"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
                      {React.createElement(CATEGORY_ICONS[selectedItem.category] || Layers, {
                        className: "w-5 h-5",
                      })}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <GpBadge theme="indigo" size="sm">
                          {selectedItem.category}
                        </GpBadge>
                        <span className="text-[11px] text-ink-subtle font-mono">
                          {selectedItem.importance}
                        </span>
                      </div>
                      <h3 className="text-base md:text-lg font-heading font-semibold text-ink mt-1">
                        {selectedItem.name}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Close drill down"
                    className="p-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Level Comparison Highlight Box */}
                <div className="bg-surface-2 border border-line rounded-xl p-4 sm:p-5 space-y-4 font-mono">
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-3 rounded-lg bg-surface border border-line">
                      <span className="text-[10px] text-ink-subtle block uppercase font-sans">
                        You
                      </span>
                      <span className="text-xl font-bold text-ink mt-0.5 block">
                        {selectedItem.currentLevel !== null
                          ? selectedItem.currentLevel.toFixed(1)
                          : "—"}
                      </span>
                      <span className="text-[10px] text-ink-subtle block">/ 10</span>
                    </div>

                    <div className="p-3 rounded-lg bg-surface border border-line">
                      <span className="text-[10px] text-ink-subtle block uppercase font-sans">
                        Target
                      </span>
                      <span className="text-xl font-bold text-ink mt-0.5 block">
                        {selectedItem.requiredLevel.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-ink-subtle block">/ 10</span>
                    </div>

                    <div className="p-3 rounded-lg bg-surface border border-line">
                      <span className="text-[10px] text-ink-subtle block uppercase font-sans">
                        To Close
                      </span>
                      <span className="text-base font-bold text-ink mt-1.5 block">
                        {modalComparison.toCloseText}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="relative w-full bg-surface rounded-full h-2 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                        style={{ left: `${selectedItem.requiredLevel * 10}%` }}
                        title={`Target: ${selectedItem.requiredLevel}/10`}
                      />
                      {selectedItem.currentLevel !== null && (
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            modalComparison.isMet
                              ? "bg-emerald-accent"
                              : modalComparison.gapNumeric >= -2.0
                              ? "bg-amber-accent"
                              : "bg-coral-accent"
                          )}
                          style={{
                            width: `${Math.min(100, Math.max(0, selectedItem.currentLevel * 10))}%`,
                          }}
                        />
                      )}
                    </div>

                    <div className="flex justify-between text-[10px] text-ink-subtle px-0.5">
                      <span>0.0</span>
                      <span>2.5</span>
                      <span>5.0</span>
                      <span>7.5</span>
                      <span>10.0</span>
                    </div>
                  </div>

                  <div className="text-center pt-1">
                    <GpBadge theme={modalBadgeTheme}>
                      {modalComparison.statusLabel} — {modalComparison.humanPhrase}
                    </GpBadge>
                  </div>
                </div>

                {/* Evidence Breakdown */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-indigo-ink" />
                    <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                      Why your score is{" "}
                      {selectedItem.currentLevel !== null
                        ? `${selectedItem.currentLevel}/10`
                        : "Unassessed"}
                    </h4>
                  </div>
                  <ul className="space-y-1.5 bg-surface-2 p-4 rounded-xl border border-line">
                    {selectedItem.evidence && selectedItem.evidence.length > 0 ? (
                      selectedItem.evidence.map((ev, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-ink-muted leading-relaxed"
                        >
                          <span className="text-indigo-ink font-mono">•</span>
                          <span>{ev}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-ink-subtle italic">
                        No specific evidence records available.
                      </li>
                    )}
                  </ul>
                </div>

                {/* Actionable Steps */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-ink" />
                    <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                      What you need to reach target bar
                    </h4>
                  </div>
                  <ul className="space-y-2 bg-surface-2 p-4 rounded-xl border border-line">
                    {selectedItem.improvementSteps && selectedItem.improvementSteps.length > 0 ? (
                      selectedItem.improvementSteps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs text-ink-muted leading-relaxed"
                        >
                          <div className="w-5 h-5 rounded-md bg-surface border border-line flex items-center justify-center text-[10px] font-mono font-semibold text-indigo-ink shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <span>{step}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-ink-subtle italic">
                        Continue practicing and building project depth.
                      </li>
                    )}
                  </ul>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
                  >
                    Close
                  </button>

                  <GpButton
                    variant="stacked"
                    size="sm"
                    to={selectedItem.actionLink || "/app/profile"}
                    onClick={() => setSelectedItem(null)}
                  >
                    {selectedItem.actionLabel || "Take Action"}
                  </GpButton>
                </div>
              </div>
            </div>
          );
        })()}
    </section>
  );
}
