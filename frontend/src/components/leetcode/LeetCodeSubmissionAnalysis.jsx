import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Flame,
  Calendar,
  Zap,
  TrendingUp,
  Code2,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles,
  BarChart3,
  Trophy,
} from "lucide-react";
import { leetcodeService } from "@/services/leetcodeService";

export default function LeetCodeSubmissionAnalysis({
  initialData = null,
  onRefresh = null,
  showHeader = true,
  className = "",
}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'accepted' | 'failed'
  const [showAllRecent, setShowAllRecent] = useState(false);

  const fetchAnalysis = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const resData = await leetcodeService.getSubmissionAnalysis();

      if (resData) {
        setData(resData);
        if (onRefresh && resData.analysis) {
          onRefresh(resData);
        }
      }
    } catch (err) {
      console.error("Error fetching submission analysis:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load submission analysis. Please check your connection."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [onRefresh]);

  useEffect(() => {
    if (!initialData) {
      fetchAnalysis();
    } else {
      setData(initialData);
      setLoading(false);
    }
  }, [initialData, fetchAnalysis]);

  const handleSyncLatest = async () => {
    setRefreshing(true);
    setError("");
    try {
      await leetcodeService.syncProfile();
      await fetchAnalysis(true);
    } catch (err) {
      console.error("Error syncing LeetCode data:", err);
      setError(err.response?.data?.message || "Failed to sync latest stats from LeetCode.");
      setRefreshing(false);
    }
  };

  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      let date;
      const num = Number(timestamp);
      if (!isNaN(num) && num > 0) {
        date = new Date(num * 1000);
      } else {
        date = new Date(timestamp);
      }

      if (isNaN(date.getTime())) return "";

      const now = new Date();
      const diffMs = now - date;
      const diffSecs = Math.floor(diffMs / 1000);
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffSecs < 45) return "just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return "yesterday";
      if (diffDays < 30) return `${diffDays}d ago`;
      return date.toLocaleDateString("en-GB", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    } catch {
      return "";
    }
  };

  // Calendar 30-day activity heatmap data generator
  const recentDaysHeatmap = useMemo(() => {
    let calendarMap = data?.analysis?.consistency?.calendarMap;
    if (!calendarMap || typeof calendarMap !== "object" || Array.isArray(calendarMap)) {
      calendarMap = {};
    }
    const days = [];
    const now = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);

      const dayStartSec = Math.floor(d.getTime() / 1000);
      const dayEndSec = dayStartSec + 86400;

      let count = 0;
      for (const [tsStr, c] of Object.entries(calendarMap)) {
        const ts = Number(tsStr);
        if (ts >= dayStartSec && ts < dayEndSec) {
          count += Number(c) || 0;
        }
      }

      days.push({
        date: d,
        formatted: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        count,
        active: count > 0,
      });
    }

    return days;
  }, [data?.analysis?.consistency?.calendarMap]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-surface-2 rounded-lg animate-pulse border border-line" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-surface-2 rounded-xl animate-pulse border border-line" />
          ))}
        </div>
      </div>
    );
  }

  const isConnected = data?.connected && data?.analysis;
  const analysis = data?.analysis;

  if (!isConnected || !analysis) {
    return (
      <div className="bg-surface border border-line rounded-2xl p-8 text-center space-y-4 shadow-[var(--gp-shadow-sm)]">
        <div className="w-14 h-14 rounded-xl bg-amber-soft border border-amber-line text-amber-ink mx-auto flex items-center justify-center">
          <Code2 className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-heading font-semibold text-ink">No Connected LeetCode Profile</h3>
          <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
            Connect your LeetCode account in your Profile to unlock submission activity analytics,
            difficulty accuracy rates, consistency tracking, and pass/fail diagnostics.
          </p>
        </div>
        {error && (
          <div className="text-xs text-coral-ink font-mono font-medium bg-coral-soft border border-coral-line p-3 rounded-xl max-w-md mx-auto">
            {error}
          </div>
        )}
      </div>
    );
  }

  const {
    profile,
    overview,
    difficultyBreakdown,
    consistency,
    recentSubmissionsAnalysis,
    insights,
  } = analysis;

  // Filtered recent submissions
  const filteredRecentList = (recentSubmissionsAnalysis?.recentList || []).filter((sub) => {
    if (statusFilter === "accepted") return sub.isAccepted;
    if (statusFilter === "failed") return !sub.isAccepted;
    return true;
  });

  const displayedRecentList = showAllRecent
    ? filteredRecentList
    : filteredRecentList.slice(0, 8);

  return (
    <div className={`space-y-6 text-ink ${className}`}>
      {/* Header Banner */}
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-line p-5 sm:p-6 rounded-2xl shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-heading font-semibold text-lg sm:text-xl text-ink">
                  LeetCode Submission &amp; Consistency Analysis
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted mt-1 font-mono">
                <a
                  href={profile?.profileUrl || `https://leetcode.com/u/${profile?.username}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-ink hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <span>@{profile?.username}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {profile?.ranking && profile.ranking < 5000000 ? (
                  <span className="flex items-center gap-1 text-ink">
                    <Trophy className="w-3.5 h-3.5 text-amber-ink" />
                    Rank #{profile.ranking.toLocaleString()}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-ink-subtle">
                    <Trophy className="w-3.5 h-3.5" />
                    Unranked
                  </span>
                )}
                {consistency?.streak > 0 && (
                  <span className="flex items-center gap-1 bg-amber-soft text-amber-ink px-2 py-0.5 rounded-md border border-amber-line font-medium">
                    <Flame className="w-3.5 h-3.5" />
                    {consistency.streak}-Day Streak
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleSyncLatest}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line hover:border-line-strong text-xs font-mono font-medium cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-50"
              title="Refresh submission statistics from LeetCode"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Refreshing..." : "Refresh Stats"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 bg-coral-soft border border-coral-line text-coral-ink px-4 py-3 rounded-xl text-xs font-mono font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. KPI OVERVIEW: Accuracy, Volume & Efficiency */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Submissions Card */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-2.5 shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
              Total Submissions
            </span>
            <div className="w-7 h-7 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-3xl font-heading font-bold font-mono text-ink">
            {overview?.totalSubmissions?.toLocaleString() || 0}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono font-medium">
            <span className="text-emerald-ink flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {overview?.acceptedSubmissions?.toLocaleString() || 0} Accepted
            </span>
            <span className="text-coral-ink flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" />
              {overview?.rejectedSubmissions?.toLocaleString() || 0} Rejected
            </span>
          </div>
        </div>

        {/* Overall Acceptance Rate Card */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-2.5 shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
              Acceptance Rate
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-heading font-bold font-mono text-ink">
              {overview?.overallAcceptanceRate ?? 0}%
            </span>
            <span className="text-xs font-mono text-ink-muted">accuracy</span>
          </div>
          <div className="w-full bg-surface-2 rounded-full h-2 overflow-hidden border border-line">
            <div
              className="bg-indigo-accent h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, overview?.overallAcceptanceRate || 0))}%`,
              }}
            />
          </div>
        </div>

        {/* Efficiency Ratio Card */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-2.5 shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
              Efficiency
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-heading font-bold font-mono text-ink">
              {overview?.efficiencyRatio !== null ? `${overview.efficiencyRatio}x` : "N/A"}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-medium bg-surface-2 border border-line text-ink-muted">
              {overview?.efficiencyLabel || "Standard"}
            </span>
          </div>
          <p className="text-[10px] text-ink-muted font-mono truncate">
            {overview?.efficiencyRatio !== null
              ? `Avg ${overview.efficiencyRatio} subs / problem`
              : "No solved problems recorded"}
          </p>
        </div>

        {/* Practice Momentum & Consistency Card */}
        <div className="bg-surface border border-line rounded-xl p-5 space-y-2.5 shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
              Active Practice
            </span>
            <div className="w-7 h-7 rounded-lg bg-coral-soft border border-coral-line flex items-center justify-center text-coral-ink">
              <Flame className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-heading font-bold font-mono text-ink">
              {consistency?.activeDays || 0}
            </span>
            <span className="text-xs font-mono text-ink-muted">active days</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-ink flex items-center gap-1 font-medium">
              <Flame className="w-3 h-3 text-amber-ink" />
              {consistency?.streak || 0}-day streak
            </span>
            <span className="text-[10px] text-ink-subtle uppercase">
              Current Streak
            </span>
          </div>
        </div>
      </div>

      {/* 2. PER-DIFFICULTY ACCURACY CARDS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-ink" />
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
              Per-Difficulty Submission Accuracy
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Easy Card */}
          <div className="bg-emerald-soft border border-emerald-line rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-ink flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-accent" />
                Easy Problems
              </span>
              <span className="text-xs font-mono font-bold text-ink">
                {difficultyBreakdown?.easy?.solved || 0} Solved
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-surface border border-line p-2.5 rounded-lg text-xs font-mono">
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Submissions</div>
                <div className="text-ink font-semibold mt-0.5">
                  {difficultyBreakdown?.easy?.acceptedSubmissions || 0} /{" "}
                  {difficultyBreakdown?.easy?.totalSubmissions || 0}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Accuracy</div>
                <div className="text-emerald-ink font-bold mt-0.5">
                  {difficultyBreakdown?.easy?.acceptanceRate !== null
                    ? `${difficultyBreakdown.easy.acceptanceRate}%`
                    : "N/A"}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                <div
                  className="bg-emerald-accent h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, difficultyBreakdown?.easy?.acceptanceRate || 0)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Medium Card */}
          <div className="bg-amber-soft border border-amber-line rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-ink flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-accent" />
                Medium Problems
              </span>
              <span className="text-xs font-mono font-bold text-ink">
                {difficultyBreakdown?.medium?.solved || 0} Solved
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-surface border border-line p-2.5 rounded-lg text-xs font-mono">
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Submissions</div>
                <div className="text-ink font-semibold mt-0.5">
                  {difficultyBreakdown?.medium?.acceptedSubmissions || 0} /{" "}
                  {difficultyBreakdown?.medium?.totalSubmissions || 0}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Accuracy</div>
                <div className="text-amber-ink font-bold mt-0.5">
                  {difficultyBreakdown?.medium?.acceptanceRate !== null
                    ? `${difficultyBreakdown.medium.acceptanceRate}%`
                    : "N/A"}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                <div
                  className="bg-amber-accent h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, difficultyBreakdown?.medium?.acceptanceRate || 0)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Hard Card */}
          <div className="bg-coral-soft border border-coral-line rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-coral-ink flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-coral-accent" />
                Hard Problems
              </span>
              <span className="text-xs font-mono font-bold text-ink">
                {difficultyBreakdown?.hard?.solved || 0} Solved
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-surface border border-line p-2.5 rounded-lg text-xs font-mono">
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Submissions</div>
                <div className="text-ink font-semibold mt-0.5">
                  {difficultyBreakdown?.hard?.acceptedSubmissions || 0} /{" "}
                  {difficultyBreakdown?.hard?.totalSubmissions || 0}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-ink-subtle uppercase">Accuracy</div>
                <div className="text-coral-ink font-bold mt-0.5">
                  {difficultyBreakdown?.hard?.acceptanceRate !== null
                    ? `${difficultyBreakdown.hard.acceptanceRate}%`
                    : "N/A"}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                <div
                  className="bg-coral-accent h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, difficultyBreakdown?.hard?.acceptanceRate || 0)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. CONSISTENCY, STREAKS & ACTIVITY TIMELINE */}
      <div className="bg-surface border border-line rounded-2xl p-6 sm:p-7 space-y-5 shadow-[var(--gp-shadow-sm)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-ink" />
            <h4 className="text-sm font-heading font-semibold uppercase tracking-wider text-ink">
              Practice Consistency &amp; Habit Tracking
            </h4>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
            <Calendar className="w-3.5 h-3.5 text-indigo-ink" />
            <span>30-Day Activity Window</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Practice Cadence & Habit Metrics */}
          <div className="space-y-3 bg-surface-2 border border-line p-5 rounded-xl flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-ink" />
                <span>Habit Metrics</span>
              </div>
              <p className="text-[11px] text-ink-muted font-sans">
                Tracking daily practice continuity and problem-solving rhythm.
              </p>
            </div>

            <div className="pt-3 border-t border-line space-y-2 text-xs font-mono">
              <div className="flex justify-between items-center text-ink-muted">
                <span>Active Coding Days:</span>
                <span className="bg-surface text-ink px-2 py-0.5 rounded-md border border-line font-semibold">
                  {consistency?.activeDays || 0} days
                </span>
              </div>
              <div className="flex justify-between items-center text-ink-muted">
                <span>Current Streak:</span>
                <span className="bg-amber-soft text-amber-ink px-2 py-0.5 rounded-md border border-amber-line font-semibold">
                  {consistency?.streak || 0} days
                </span>
              </div>
              <div className="flex justify-between items-center text-ink-muted">
                <span>Problems Solved:</span>
                <span className="bg-surface text-ink px-2 py-0.5 rounded-md border border-line font-semibold">
                  {overview?.totalSolved || 0}
                </span>
              </div>
              <div className="flex justify-between items-center text-ink-muted">
                <span>Overall Accuracy:</span>
                <span className="bg-emerald-soft text-emerald-ink px-2 py-0.5 rounded-md border border-emerald-line font-semibold">
                  {overview?.overallAcceptanceRate || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* 30-Day Activity Heatmap */}
          <div className="lg:col-span-2 space-y-3 bg-surface-2 border border-line p-5 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-ink flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5 text-indigo-ink" />
                <span>Last 30 Days Activity Log</span>
              </div>
            </div>

            {/* Heatmap Grid */}
            <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-30 gap-1.5 pt-2">
              {recentDaysHeatmap.map((day, idx) => (
                <div
                  key={idx}
                  title={`${day.formatted}: ${day.count} submission${day.count === 1 ? "" : "s"}`}
                  className={`h-7 rounded-md border transition-all flex items-center justify-center text-[10px] font-mono font-semibold cursor-pointer ${
                    day.count >= 5
                      ? "bg-indigo-accent text-white border-indigo-accent"
                      : day.count >= 2
                      ? "bg-amber-soft text-amber-ink border-amber-line"
                      : day.count === 1
                      ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                      : "bg-surface text-ink-subtle border-line hover:bg-surface-hover"
                  }`}
                >
                  {day.count > 0 ? day.count : ""}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] text-ink-subtle font-mono pt-2">
              <span>30 days ago</span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                <span className="w-3 h-3 rounded bg-surface border border-line" />
                <span className="w-3 h-3 rounded bg-emerald-soft border border-emerald-line" />
                <span className="w-3 h-3 rounded bg-amber-soft border border-amber-line" />
                <span className="w-3 h-3 rounded bg-indigo-accent border border-indigo-accent" />
                <span>More</span>
              </div>
              <span>Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. RECENT SUBMISSIONS */}
      <div className="bg-surface border border-line rounded-2xl p-6 sm:p-7 space-y-4 shadow-[var(--gp-shadow-sm)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-ink" />
            <h4 className="text-sm font-heading font-semibold uppercase tracking-wider text-ink">
              Recent Submissions Quality
            </h4>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-ink-muted">Pass Rate:</span>
            <span className="px-3 py-0.5 rounded-full bg-emerald-soft border border-emerald-line text-emerald-ink font-semibold">
              {recentSubmissionsAnalysis?.acceptedCount || 0} /{" "}
              {recentSubmissionsAnalysis?.totalRecent || 0} (
              {recentSubmissionsAnalysis?.passRate || 0}%)
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center bg-surface-2 border border-line p-1 rounded-lg text-xs font-mono">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer font-medium ${
                statusFilter === "all" ? "bg-surface text-ink shadow-[var(--gp-shadow-sm)]" : "text-ink-muted hover:text-ink"
              }`}
            >
              All ({recentSubmissionsAnalysis?.recentList?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("accepted")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer font-medium ${
                statusFilter === "accepted" ? "bg-surface text-emerald-ink shadow-[var(--gp-shadow-sm)]" : "text-ink-muted hover:text-ink"
              }`}
            >
              Accepted ({recentSubmissionsAnalysis?.acceptedCount || 0})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("failed")}
              className={`px-3 py-1 rounded-md transition-all cursor-pointer font-medium ${
                statusFilter === "failed" ? "bg-surface text-coral-ink shadow-[var(--gp-shadow-sm)]" : "text-ink-muted hover:text-ink"
              }`}
            >
              Failed ({recentSubmissionsAnalysis?.rejectedCount || 0})
            </button>
          </div>

          <span className="text-[11px] text-ink-subtle font-mono hidden sm:inline">
            Showing {displayedRecentList.length} of {filteredRecentList.length}
          </span>
        </div>

        {/* Recent Submissions List */}
        {displayedRecentList.length > 0 ? (
          <div className="space-y-2.5">
            {displayedRecentList.map((sub, idx) => {
              const isAccepted = sub.isAccepted;
              return (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between text-xs py-3 px-4 rounded-xl bg-surface-2/60 hover:bg-surface-hover border border-line transition-colors gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isAccepted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-coral-ink shrink-0" />
                    )}

                    <div className="min-w-0">
                      {sub.titleSlug ? (
                        <a
                          href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink font-heading font-semibold truncate inline-flex items-center gap-1 hover:text-indigo-ink hover:underline"
                        >
                          <span>{sub.title}</span>
                          <ExternalLink className="w-3 h-3 text-ink-subtle" />
                        </a>
                      ) : (
                        <span className="text-ink font-heading font-semibold truncate">{sub.title}</span>
                      )}

                      <div className="text-[10px] text-ink-muted font-mono flex items-center gap-2 mt-0.5">
                        {sub.lang && (
                          <span className="px-1.5 py-0.2 rounded bg-surface border border-line">
                            {sub.lang}
                          </span>
                        )}
                        {sub.timestamp && <span>· {formatRelativeTime(sub.timestamp)}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="self-end sm:self-auto shrink-0">
                    <span
                      className={`text-[10px] px-2.5 py-1 rounded-full font-mono font-semibold border ${
                        isAccepted
                          ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                          : "bg-coral-soft text-coral-ink border-coral-line"
                      }`}
                    >
                      {sub.statusDisplay}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredRecentList.length > 8 && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllRecent((prev) => !prev)}
                  className="text-xs text-indigo-ink font-mono font-medium hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {showAllRecent ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Show Less</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Show All {filteredRecentList.length}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-ink-muted font-mono py-6 text-center bg-surface-2 rounded-xl border border-line">
            No submissions matching filter criteria.
          </div>
        )}
      </div>

      {/* 5. ACTIONABLE PLACEMENT INSIGHTS */}
      {insights && insights.length > 0 && (
        <div className="bg-surface border border-indigo-line rounded-2xl p-6 sm:p-7 space-y-4 shadow-[var(--gp-shadow-sm)]">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Sparkles className="w-4 h-4 text-indigo-ink" />
            <h4 className="text-sm font-heading font-semibold uppercase tracking-wider text-ink">
              Submission Insights &amp; Tactical Recommendations
            </h4>
          </div>
          <div className="space-y-2.5">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 text-xs text-ink font-mono bg-surface-2 border border-line p-3.5 rounded-xl"
              >
                <span className="text-indigo-ink font-bold shrink-0 text-sm">✦</span>
                <span className="leading-relaxed">{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
