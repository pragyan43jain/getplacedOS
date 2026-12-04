import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Target,
  Building2,
  Briefcase,
  Code2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Layers,
  ShieldCheck,
  Flame,
  Compass,
  ChevronRight,
  HelpCircle,
  BookOpen,
  Trophy,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import { Skeleton } from "@/components/ui/skeleton";
import GpBadge from "@/components/gp/GpBadge";

export default function DsaRequirementComparison({
  initialData = null,
  targetCompany = "",
  targetJobRole = "",
  className = "",
}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchComparison = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const res = await axios.get(`${NODE_API_URL}/api/dsa/readiness-comparison`, {
        withCredentials: true,
      });
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error("Could not fetch DSA readiness comparison:", err);
      setError("Failed to load DSA readiness comparison. Please ensure you are logged in.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialData) {
      fetchComparison();
    } else {
      setData(initialData);
    }
  }, [initialData]);

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Skeleton className="h-48 w-full bg-surface-2 border border-line rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-36 bg-surface-2 border border-line rounded-xl" />
          <Skeleton className="h-36 bg-surface-2 border border-line rounded-xl" />
          <Skeleton className="h-36 bg-surface-2 border border-line rounded-xl" />
        </div>
        <Skeleton className="h-56 w-full bg-surface-2 border border-line rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`rounded-2xl bg-coral-soft border border-coral-line p-6 space-y-3 ${className}`}>
        <div className="flex items-center gap-2.5 text-coral-ink">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-heading font-semibold text-sm">Failed to Load DSA Comparison</h3>
        </div>
        <p className="text-xs text-ink-muted">{error}</p>
        <button
          type="button"
          onClick={() => fetchComparison(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface hover:bg-surface-hover text-xs font-mono font-medium text-ink border border-line cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!data) return null;

  const effectiveCompany = targetCompany || data.targetCompany;
  const effectiveRole = targetJobRole || data.targetJobRole;
  const isConnected = data.isConnected;
  const hasTarget = data.hasTarget;
  const overall = data.overallReadiness || {};
  const difficulties = data.difficulties || [];
  const totalComp = data.totalComparison || {};
  const roadmap = data.roadmap || {};

  const getDifficultyBadge = (status) => {
    if (status === "meets_requirement") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-medium font-mono">
          <CheckCircle2 className="w-3 h-3" />
          Meets Benchmark
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-medium font-mono">
        <AlertTriangle className="w-3 h-3" />
        Needs Improvement
      </span>
    );
  };

  return (
    <div className={`space-y-6 font-sans ${className}`}>
      {/* 1. Header Target Alignment Banner */}
      <div className="rounded-2xl bg-surface-2/60 border border-line p-6 md:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-ink flex items-center gap-1.5 font-semibold bg-indigo-soft px-3 py-1 rounded-full border border-indigo-line">
                <Target className="w-3.5 h-3.5" />
                Target Company Benchmark
              </span>
              <span className="text-[10px] px-2.5 py-1 rounded-full bg-surface text-ink-muted border border-line font-medium font-mono">
                {data.tierLabel || "Standard Benchmark"}
              </span>
              {isConnected ? (
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-medium font-mono">
                  LeetCode: @{data.leetcodeUser?.username}
                </span>
              ) : (
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-medium font-mono">
                  LeetCode Disconnected
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xl md:text-2xl font-heading font-bold text-ink">
              <span className="inline-flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-ink" />
                {effectiveCompany && effectiveCompany !== "Not Selected" ? effectiveCompany : "General Industry Target"}
              </span>
              <span className="text-ink-subtle">/</span>
              <span className="inline-flex items-center gap-2 text-ink-muted font-semibold text-lg md:text-xl">
                <Briefcase className="w-4 h-4 text-ink-muted" />
                {effectiveRole && effectiveRole !== "Not Selected" ? effectiveRole : "Software Engineer"}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-ink-muted max-w-2xl leading-relaxed font-sans">
              Comparison between your verified LeetCode problem difficulty mix and {effectiveCompany || "target company"}'s expected interview hiring bar.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => fetchComparison(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-hover border border-line hover:border-line-strong text-xs font-mono font-medium text-ink transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-indigo-ink" : ""}`} />
              <span>{refreshing ? "Syncing..." : "Refresh"}</span>
            </button>

            <Link
              to="/app/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-semibold rounded-lg bg-cta hover:bg-cta-hover text-cta-fg transition-colors cursor-pointer"
            >
              <span>{hasTarget ? "Change Target" : "Set Target"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Unset / Disconnected Callouts */}
      {!hasTarget && (
        <div className="rounded-xl bg-amber-soft border border-amber-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-ink">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-surface border border-amber-line text-amber-ink shrink-0 mt-0.5">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-heading font-semibold uppercase tracking-wider text-amber-ink">
                No Target Company Configured
              </h4>
              <p className="text-xs text-ink-muted mt-0.5 font-sans">
                Using default tech benchmarks. Set your target company in Profile to unlock company-tailored difficulty requirements.
              </p>
            </div>
          </div>
          <Link
            to="/app/profile"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-surface hover:bg-surface-hover text-ink border border-line hover:border-line-strong text-xs font-mono font-medium transition-colors shrink-0"
          >
            <span>Configure Target</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {!isConnected && (
        <div className="rounded-xl bg-indigo-soft border border-indigo-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-ink">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-surface border border-indigo-line text-indigo-ink shrink-0 mt-0.5">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-heading font-semibold uppercase tracking-wider text-indigo-ink">
                LeetCode Profile Not Connected
              </h4>
              <p className="text-xs text-ink-muted mt-0.5 font-sans">
                Connect your LeetCode username in Profile settings to sync your solved Easy, Medium, and Hard counts and verify your score.
              </p>
            </div>
          </div>
          <Link
            to="/app/profile"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-indigo-accent hover:bg-indigo-hover text-white text-xs font-mono font-semibold transition-colors shrink-0"
          >
            <span>Connect LeetCode</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3. Overall DSA Readiness Comparison Card */}
      <div className="rounded-2xl bg-surface border border-line p-6 md:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-ink" />
              <h3 className="text-xs font-heading font-semibold uppercase tracking-wider text-ink-muted">
                Overall DSA Readiness vs Company Bar
              </h3>
            </div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-4xl md:text-5xl font-heading font-bold text-ink tracking-tight">
                {overall.currentReadiness ?? 0}%
              </span>
              <span className="text-sm font-mono font-medium text-ink-muted">
                / Required {overall.requiredReadiness ?? 75}%
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-medium border ${
                  overall.status === "above_requirement" || overall.status === "meets_requirement"
                    ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                    : "bg-amber-soft text-amber-ink border-amber-line"
                }`}
              >
                {overall.netGapFormatted || "0%"} Gap
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-surface-2 border border-line px-5 py-3 rounded-xl text-xs font-mono shrink-0">
            <div>
              <span className="text-ink-subtle block text-[10px] font-medium uppercase">Your Score</span>
              <span className="text-ink font-heading font-bold text-base">{overall.currentReadiness ?? 0}%</span>
            </div>
            <div className="h-7 w-px bg-line" />
            <div>
              <span className="text-ink-subtle block text-[10px] font-medium uppercase">Target Bar</span>
              <span className="text-ink font-heading font-bold text-base">{overall.requiredReadiness ?? 75}%</span>
            </div>
            <div className="h-7 w-px bg-line" />
            <div>
              <span className="text-ink-subtle block text-[10px] font-medium uppercase">Total Solved</span>
              <span className="text-indigo-ink font-heading font-bold text-base">
                {totalComp.userTotal ?? 0} / {totalComp.requiredTotal ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar with Target Indicator */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono font-medium text-ink-muted">
            <span>Current: {overall.currentReadiness ?? 0}%</span>
            <span className="text-indigo-ink">
              Benchmark Target: {overall.requiredReadiness ?? 75}%
            </span>
          </div>
          <div className="relative w-full bg-surface-2 rounded-full h-3 overflow-hidden border border-line">
            {/* Target marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
              style={{ left: `${Math.min(100, Math.max(0, overall.requiredReadiness || 75))}%` }}
              title={`Target: ${overall.requiredReadiness}%`}
            />
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                (overall.currentReadiness || 0) >= (overall.requiredReadiness || 75)
                  ? "bg-emerald-accent"
                  : "bg-indigo-accent"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, overall.currentReadiness || 0))}%` }}
            />
          </div>
        </div>

        {/* Dynamic Status Improvement Message Banner */}
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
            overall.status === "above_requirement" || overall.status === "meets_requirement"
              ? "bg-emerald-soft border-emerald-line text-ink"
              : "bg-surface-2 border-line text-ink"
          }`}
        >
          <div
            className={`p-1.5 rounded-lg bg-surface border shrink-0 mt-0.5 ${
              overall.status === "above_requirement" || overall.status === "meets_requirement"
                ? "border-emerald-line text-emerald-ink"
                : "border-line text-indigo-ink"
            }`}
          >
            {overall.status === "above_requirement" || overall.status === "meets_requirement" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <TrendingUp className="w-4 h-4" />
            )}
          </div>
          <div className="space-y-0.5">
            <span className="font-heading font-semibold block text-xs uppercase tracking-wider text-ink">
              {overall.statusLabel || "DSA Readiness Assessment"}
            </span>
            <p className="text-ink-muted font-sans text-xs">
              {overall.dynamicMessage ||
                `Assess your algorithmic problem-solving readiness against ${effectiveCompany || "target company"} standards.`}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Primary Difficulty Benchmark Comparison Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-surface-2 border border-line text-indigo-ink">
              <Layers className="w-4 h-4" />
            </span>
            <h3 className="text-xs font-heading font-semibold uppercase tracking-wider text-ink">
              Problem Difficulty Benchmarks (Easy / Medium / Hard)
            </h3>
          </div>
          <span className="text-xs text-ink-muted font-mono font-medium bg-surface-2 border border-line px-2.5 py-0.5 rounded-full">
            {totalComp.userTotal ?? 0} / {totalComp.requiredTotal ?? 0} Solved
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {difficulties.map((item) => {
            const gap = item.gap ?? 0;
            const accent =
              item.key === "easy"
                ? { border: "border-emerald-line", bar: "bg-emerald-accent", text: "text-emerald-ink" }
                : item.key === "medium"
                ? { border: "border-amber-line", bar: "bg-amber-accent", text: "text-amber-ink" }
                : { border: "border-coral-line", bar: "bg-coral-accent", text: "text-coral-ink" };

            return (
              <div
                key={item.key}
                className={`border ${accent.border} bg-surface hover:bg-surface-hover rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-colors`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className={`text-base font-heading font-bold ${accent.text}`}>
                      {item.difficulty}
                    </h4>
                    {getDifficultyBadge(item.status)}
                  </div>

                  <div className="flex items-baseline justify-between font-mono bg-surface-2 p-3 rounded-xl border border-line">
                    <div className="space-y-0.5">
                      <span className="text-2xl sm:text-3xl font-heading font-bold text-ink">
                        {item.userValue}
                      </span>
                      <span className="text-xs text-ink-muted block"> / {item.requiredValue} benchmark</span>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-mono font-bold text-ink">
                        {item.gapFormatted}
                      </span>
                      <span className="text-[10px] text-ink-subtle font-medium block uppercase">Gap</span>
                    </div>
                  </div>

                  {/* Difficulty Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="w-full bg-surface-2 rounded-full h-2 overflow-hidden border border-line">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${accent.bar}`}
                        style={{ width: `${Math.min(100, Math.max(0, item.percentage || 0))}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-ink-muted">
                      <span>{item.percentage}% of target</span>
                      <span>
                        {gap < 0 ? `Needs ${Math.abs(gap)} more` : "Target satisfied"}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed font-sans">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-between">
                  <span className="text-[11px] text-ink-subtle font-mono">
                    {item.key === "medium"
                      ? "High Priority (Core)"
                      : item.key === "hard"
                      ? "Advanced Round"
                      : "Foundational"}
                  </span>
                  <Link
                    to="/app/dsa"
                    className="text-xs text-indigo-ink font-mono font-semibold inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Practice</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Actionable Roadmap & Milestone Targets */}
      <div className="rounded-2xl bg-surface-2/50 border border-line p-6 md:p-7 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-surface border border-line text-amber-ink">
              <Trophy className="w-4 h-4" />
            </span>
            <h3 className="text-xs font-heading font-semibold uppercase tracking-wider text-ink">
              Actionable Improvement Roadmap for {effectiveCompany || "Target Role"}
            </h3>
          </div>
          <span className="text-xs text-ink-muted font-mono font-medium bg-surface border border-line px-2.5 py-0.5 rounded-full">
            {roadmap.milestones?.length || 0} Milestones
          </span>
        </div>

        {/* Milestones Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roadmap.milestones?.map((milestone) => (
            <div
              key={milestone.id}
              className="bg-surface border border-line rounded-xl p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono font-medium border ${
                      milestone.badgeColor === "amber"
                        ? "bg-amber-soft text-amber-ink border-amber-line"
                        : milestone.badgeColor === "rose"
                        ? "bg-coral-soft text-coral-ink border-coral-line"
                        : milestone.badgeColor === "sky"
                        ? "bg-blue-soft text-blue-ink border-blue-line"
                        : "bg-emerald-soft text-emerald-ink border-emerald-line"
                    }`}
                  >
                    {milestone.priority} Priority
                  </span>
                  <span className="text-xs font-mono text-ink font-semibold">
                    {milestone.difficulty}
                  </span>
                </div>

                <h4 className="text-sm font-heading font-semibold text-ink">{milestone.title}</h4>
                <p className="text-xs text-ink-muted leading-relaxed font-sans">
                  {milestone.description}
                </p>
              </div>

              <div className="pt-2 border-t border-line flex items-center justify-between">
                <span className="text-[10px] text-ink-subtle font-mono">
                  {milestone.targetCount > 0 ? `Deficit: ${milestone.targetCount} problems` : "Mastery Met"}
                </span>
                <Link
                  to="/app/dsa"
                  className="text-xs text-indigo-ink hover:underline font-mono font-semibold inline-flex items-center gap-1"
                >
                  <span>Start Solving</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Priority Focus Topics */}
        {roadmap.priorityTopics && roadmap.priorityTopics.length > 0 && (
          <div className="space-y-3 pt-3 border-t border-line">
            <div className="flex items-center justify-between">
              <span className="text-xs font-heading font-semibold text-ink uppercase tracking-wider">
                Priority Topic Gaps
              </span>
              <span className="text-[10px] text-ink-subtle font-mono">Target Bar Deficits</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {roadmap.priorityTopics.slice(0, 3).map((topic) => (
                <div
                  key={topic.id}
                  className="p-3 rounded-xl bg-surface border border-line flex items-center justify-between text-xs font-mono"
                >
                  <div className="space-y-0.5 truncate pr-2">
                    <span className="font-heading font-semibold text-xs text-ink truncate block">
                      {topic.name}
                    </span>
                    <span className="text-[10px] text-ink-subtle truncate block">
                      {topic.category}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-semibold text-xs px-2 py-0.5 rounded-full border ${
                        topic.gap !== null && topic.gap < 0
                          ? "bg-amber-soft text-amber-ink border-amber-line"
                          : "bg-emerald-soft text-emerald-ink border-emerald-line"
                      }`}
                    >
                      {topic.gap !== null ? (topic.gap > 0 ? `+${topic.gap}` : topic.gap) : "—"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Items Checklist */}
        {roadmap.actionItems && roadmap.actionItems.length > 0 && (
          <div className="bg-surface border border-line rounded-xl p-4 space-y-2.5">
            <span className="text-xs font-heading font-semibold uppercase tracking-wider text-ink block">
              Recommended Next Steps
            </span>
            <ul className="space-y-2">
              {roadmap.actionItems.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2.5 text-xs text-ink font-sans">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-accent shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
