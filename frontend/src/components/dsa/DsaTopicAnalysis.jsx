import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Search,
  LayoutGrid,
  List,
  RefreshCw,
  AlertTriangle,
  HelpCircle,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import TopicSkillCard from "./TopicSkillCard";
import TopicSummaryHeader from "./TopicSummaryHeader";
import { Skeleton } from "@/components/ui/skeleton";

export default function DsaTopicAnalysis({
  initialData = null,
  targetCompany = "",
  targetJobRole = "",
}) {
  const [dsaData, setDsaData] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  // Filter and View States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [expandedRows, setExpandedRows] = useState({});

  const fetchDsaAnalysis = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    setAuthRequired(false);

    try {
      const res = await axios.get(`${NODE_API_URL}/api/dsa/topics`, {
        withCredentials: true,
      });
      if (res.data) {
        setDsaData(res.data);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setAuthRequired(true);
      } else {
        console.error("Could not fetch DSA topic analysis:", err);
        setError("Unable to load DSA topic analysis right now.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchDsaAnalysis();
    } else {
      setDsaData(initialData);
      setError("");
      setAuthRequired(false);
      setLoading(false);
    }
  }, [initialData]);

  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredTopics = useMemo(() => {
    if (!dsaData?.topics) return [];

    let list = [...dsaData.topics];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((t) => {
        const nameMatch = t.name?.toLowerCase().includes(q);
        const catMatch = t.category?.toLowerCase().includes(q);
        const descMatch = t.description?.toLowerCase().includes(q);
        const patternMatch = t.recommendedPatterns?.some((p) => p.toLowerCase().includes(q));
        return nameMatch || catMatch || descMatch || patternMatch;
      });
    }

    if (selectedCategory !== "all") {
      list = list.filter(
        (t) =>
          t.categoryId === selectedCategory ||
          t.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (statusFilter === "weakest") {
      list = list
        .filter((t) => t.gap !== null || t.requiredLevel !== null)
        .sort((a, b) => {
          if (a.gap !== null && b.gap !== null) return a.gap - b.gap;
          if (a.gap !== null) return -1;
          if (b.gap !== null) return 1;
          return (a.currentLevel || 0) - (b.currentLevel || 0);
        });
    } else if (statusFilter === "strongest") {
      list = list
        .filter((t) => t.currentLevel !== null)
        .sort(
          (a, b) =>
            (b.currentLevel || 0) - (a.currentLevel || 0) ||
            b.problemsSolved.total - a.problemsSolved.total
        );
    } else if (statusFilter === "needs_improvement") {
      list = list.filter((t) => t.gap !== null && t.gap < 0);
    } else if (statusFilter === "meets_requirement") {
      list = list.filter((t) => t.gap !== null && t.gap >= 0);
    } else if (statusFilter === "unassessed") {
      list = list.filter((t) => t.dataAvailability === "not_available" || t.currentLevel === null);
    }

    return list;
  }, [dsaData, searchQuery, selectedCategory, statusFilter]);

  const categoriesList = dsaData?.categories || [];

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-44 w-full bg-surface-2 border border-line rounded-xl" />
        <div className="flex justify-between items-center gap-4">
          <Skeleton className="h-9 w-64 bg-surface-2 border border-line rounded-lg" />
          <Skeleton className="h-9 w-48 bg-surface-2 border border-line rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full bg-surface-2 border border-line rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const effectiveCompany = targetCompany || dsaData?.targetCompany;
  const effectiveRole = targetJobRole || dsaData?.targetJobRole;

  return (
    <div className="space-y-5">
      {authRequired && !initialData && (
        <div className="rounded-xl bg-surface-2 border border-line p-4 text-ink-muted text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            Sign in and connect your LeetCode profile to unlock live topic-by-topic DSA calibration.
          </span>
          <button
            type="button"
            onClick={() => fetchDsaAnalysis(true)}
            className="px-3 py-1.5 bg-surface hover:bg-surface-hover text-ink border border-line rounded-lg text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
          >
            Refresh Status
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-coral-soft border border-coral-line p-3.5 text-coral-ink text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchDsaAnalysis(true)}
            className="px-3 py-1 bg-surface hover:bg-surface-hover text-ink border border-line rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Header Summary Banner */}
      <TopicSummaryHeader
        dsaData={dsaData}
        targetCompany={effectiveCompany}
        targetJobRole={effectiveRole}
      />

      {/* 2. Category Proficiency Overview Ribbon */}
      {categoriesList.length > 0 && (
        <div className="rounded-xl bg-surface-2/50 border border-line p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-surface border border-line text-indigo-ink">
                <Layers className="w-3.5 h-3.5" />
              </span>
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                Category Breakdown
              </h3>
            </div>
            <span className="text-[11px] text-ink-muted font-mono bg-surface border border-line px-2.5 py-0.5 rounded-full">
              {categoriesList.length} Categories
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {categoriesList.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? "all" : cat.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-soft text-ink border-indigo-line shadow-[var(--gp-shadow-sm)]"
                      : "bg-surface text-ink border-line hover:border-line-strong hover:bg-surface-hover"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-heading font-semibold truncate">{cat.name}</div>
                    <div className="text-[10px] font-mono text-ink-subtle">
                      {cat.totalProblemsSolved} solved
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between pt-1.5 border-t border-line font-mono text-[11px]">
                    <span className="text-[10px] text-ink-subtle">Avg</span>
                    <span
                      className={`font-semibold px-1.5 py-0.2 rounded border text-[10px] ${
                        isSelected
                          ? "bg-indigo-accent text-white border-indigo-accent"
                          : cat.averageLevel !== null
                          ? cat.averageLevel >= 8.0
                            ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                            : cat.averageLevel >= 6.5
                            ? "bg-blue-soft text-blue-ink border-blue-line"
                            : "bg-amber-soft text-amber-ink border-amber-line"
                          : "bg-surface-2 text-ink-subtle border-line"
                      }`}
                    >
                      {cat.averageLevel !== null ? `${cat.averageLevel}` : "—"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Search and Filtering Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-surface-2/50 border border-line p-3.5 rounded-xl">
        <div className="flex flex-1 items-center gap-2 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics (e.g. Trie, Dynamic Programming, BFS)..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface border border-line text-xs font-sans text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto shrink-0">
          {/* Status Filter Tabs */}
          <div className="flex items-center bg-surface border border-line p-1 rounded-lg text-xs font-mono gap-1">
            {[
              { id: "all", label: "All" },
              { id: "weakest", label: "Focus / Gaps" },
              { id: "strongest", label: "Strongest" },
              { id: "needs_improvement", label: "Needs Imp." },
              { id: "meets_requirement", label: "Meets Bar" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer text-[11px] font-medium ${
                  statusFilter === tab.id
                    ? "bg-surface-2 text-ink border border-line-strong"
                    : "text-ink-muted hover:text-ink border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* View Mode Toggle: Grid vs Table */}
          <div className="flex items-center bg-surface border border-line p-1 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-surface-2 text-ink border border-line-strong"
                  : "text-ink-subtle hover:text-ink border border-transparent"
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-surface-2 text-ink border border-line-strong"
                  : "text-ink-subtle hover:text-ink border border-transparent"
              }`}
              title="Compact Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Refresh Action */}
          <button
            type="button"
            onClick={() => fetchDsaAnalysis(true)}
            disabled={refreshing}
            className="p-2 rounded-lg bg-surface hover:bg-surface-hover border border-line hover:border-line-strong text-ink-muted hover:text-ink transition-colors cursor-pointer"
            title="Refresh analysis"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-indigo-ink" : ""}`} />
          </button>
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between text-xs font-mono text-ink-muted px-1">
        <span>
          Showing <span className="text-ink font-semibold">{filteredTopics.length}</span> topics
          {selectedCategory !== "all" ? ` in ${selectedCategory}` : ""}
          {statusFilter !== "all" ? ` (${statusFilter.replace("_", " ")})` : ""}
        </span>

        {(searchQuery || selectedCategory !== "all" || statusFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setStatusFilter("all");
            }}
            className="text-indigo-ink hover:underline cursor-pointer text-[11px] font-mono"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* 4. Display Topics: Grid View vs Table View */}
      {filteredTopics.length === 0 ? (
        <div className="rounded-xl bg-surface-2/50 border border-line p-10 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-surface border border-line text-ink-subtle flex items-center justify-center mx-auto">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-heading font-semibold text-ink">
            No topics match your current filter
          </h3>
          <p className="text-xs text-ink-muted max-w-sm mx-auto">
            Try adjusting your search keyword, category selection, or status filter.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => (
            <TopicSkillCard
              key={topic.id}
              topic={topic}
              targetCompany={effectiveCompany}
              targetJobRole={effectiveRole}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-line overflow-hidden bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-2/90 text-ink-muted font-sans font-semibold text-xs tracking-wide">
                  <th className="py-3.5 px-4">Topic &amp; Category</th>
                  <th className="py-3.5 px-3">Your Level</th>
                  <th className="py-3.5 px-3">Required Bar</th>
                  <th className="py-3.5 px-3">Status / Gap</th>
                  <th className="py-3.5 px-3">Confidence</th>
                  <th className="py-3.5 px-3">Solved Count</th>
                  <th className="py-3.5 px-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-mono text-ink">
                {filteredTopics.map((topic) => {
                  const isExpanded = Boolean(expandedRows[topic.id]);
                  return (
                    <React.Fragment key={topic.id}>
                      <tr className="hover:bg-surface-hover transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-sans font-semibold text-xs text-ink">
                            {topic.name}
                          </div>
                          <div className="text-[10px] text-ink-subtle">{topic.category}</div>
                        </td>

                        <td className="py-3 px-3 font-medium">
                          {typeof topic.currentLevel === "number" && !isNaN(topic.currentLevel) ? (
                            <span
                              className={`px-2 py-0.5 rounded-full border text-[11px] ${
                                topic.currentLevel >= 8.0
                                  ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                  : topic.currentLevel >= 6.5
                                  ? "bg-blue-soft text-blue-ink border-blue-line"
                                  : "bg-amber-soft text-amber-ink border-amber-line"
                              }`}
                            >
                              {topic.currentLevel.toFixed(1)} / 10
                            </span>
                          ) : (
                            <span className="text-ink-subtle">—</span>
                          )}
                        </td>

                        <td className="py-3 px-3 text-ink-muted">
                          {typeof topic.requiredLevel === "number" && !isNaN(topic.requiredLevel)
                            ? `${topic.requiredLevel.toFixed(1)} / 10`
                            : "—"}
                        </td>

                        <td className="py-3 px-3">
                          {typeof topic.gap === "number" && !isNaN(topic.gap) ? (
                            <span
                              className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                                topic.gap >= 0
                                  ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                  : topic.gap > -2.0
                                  ? "bg-amber-soft text-amber-ink border-amber-line"
                                  : "bg-coral-soft text-coral-ink border-coral-line"
                              }`}
                            >
                              {topic.gap > 0
                                ? `+${topic.gap.toFixed(1)} Above`
                                : topic.gap === 0
                                ? "Meets"
                                : `${topic.gap.toFixed(1)} Gap`}
                            </span>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-2 text-ink-subtle border border-line">
                              Unassessed
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 text-ink-muted">
                          {topic.confidence > 0 ? `${topic.confidence}%` : "—"}
                        </td>

                        <td className="py-3 px-3 text-ink">
                          {topic.problemsSolved?.total || 0}
                          {topic.problemsSolved?.total > 0 && (
                            <span className="text-[10px] text-ink-subtle block">
                              {topic.problemsSolved.medium}M · {topic.problemsSolved.hard}H
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleRowExpand(topic.id)}
                            className="p-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-surface-2/40 border-b border-line">
                          <td colSpan={7} className="p-4 sm:p-5 space-y-3 text-xs font-sans text-ink">
                            <p className="text-ink-muted text-xs">{topic.description}</p>
                            <div className="space-y-1">
                              <span className="text-[10px] font-mono text-ink-subtle font-semibold uppercase tracking-wider">
                                Evidence:
                              </span>
                              <ul className="list-disc list-inside space-y-0.5 text-ink-muted text-xs">
                                {topic.evidence?.map((e, idx) => (
                                  <li key={idx}>{e}</li>
                                ))}
                              </ul>
                            </div>
                            {topic.recommendedPatterns && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[10px]">
                                <span className="text-ink-subtle font-semibold">Patterns:</span>
                                {topic.recommendedPatterns.map((p, idx) => (
                                  <span
                                    key={idx}
                                    className="bg-surface px-2 py-0.5 rounded border border-line text-ink"
                                  >
                                    {p}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
