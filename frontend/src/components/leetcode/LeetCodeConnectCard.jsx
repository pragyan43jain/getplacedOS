import React, { useState, useEffect } from "react";
import {
  Code2,
  ExternalLink,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Sparkles,
  Layers,
  Clock,
  ShieldCheck,
  Check,
  Activity,
  Award,
  Crown,
  Star,
  CheckCircle,
  XCircle,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ArrowLeftRight,
} from "lucide-react";
import { leetcodeService } from "@/services/leetcodeService";
import LeetCodeSubmissionAnalysis from "./LeetCodeSubmissionAnalysis";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

export default function LeetCodeConnectCard({ onProfileUpdate }) {
  const [profile, setProfile] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [showConfirmDisconnect, setShowConfirmDisconnect] = useState(false);
  const [isChangingAccount, setIsChangingAccount] = useState(false);
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [activeView, setActiveView] = useState("overview"); // 'overview' | 'submissions'

  const [inputUsername, setInputUsername] = useState("");
  const [changeUsernameInput, setChangeUsernameInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch connected profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await leetcodeService.getProfile();

      if (data?.connected && data?.profile) {
        setProfile(data.profile);
        setConnected(true);
      } else {
        setProfile(null);
        setConnected(false);
      }
    } catch (err) {
      console.error("Error fetching LeetCode profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (e, customUsername = null) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setErrorMsg("");
    setSuccessMsg("");

    const targetInput = (customUsername !== null ? customUsername : inputUsername).trim();
    if (!targetInput) {
      setErrorMsg("Please enter your LeetCode username or profile URL");
      return;
    }

    setConnecting(true);
    try {
      const data = await leetcodeService.connectProfile(targetInput);

      if (data?.profile) {
        setProfile(data.profile);
        setConnected(true);
        setInputUsername("");
        setChangeUsernameInput("");
        setIsChangingAccount(false);
        setSuccessMsg(
          data.message || `Successfully connected @${data.profile.username}!`
        );
        if (onProfileUpdate) onProfileUpdate(data.profile);
      }
    } catch (err) {
      console.error("Error connecting LeetCode account:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to connect LeetCode profile. Please check the username or URL."
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setSyncing(true);

    try {
      const data = await leetcodeService.syncProfile();

      if (data?.profile) {
        setProfile(data.profile);
        setSuccessMsg(data.message || "LeetCode stats refreshed successfully!");
        if (onProfileUpdate) onProfileUpdate(data.profile);
      }
    } catch (err) {
      console.error("Error syncing LeetCode stats:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to refresh LeetCode data. Please verify your connection."
      );
      fetchProfile();
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setDisconnecting(true);

    try {
      await leetcodeService.disconnectProfile();

      setProfile(null);
      setConnected(false);
      setShowConfirmDisconnect(false);
      setIsChangingAccount(false);
      setSuccessMsg("LeetCode profile disconnected successfully");
      if (onProfileUpdate) onProfileUpdate(null);
    } catch (err) {
      console.error("Error disconnecting LeetCode:", err);
      setErrorMsg(
        err.response?.data?.message || "Failed to disconnect LeetCode profile."
      );
    } finally {
      setDisconnecting(false);
    }
  };

  const formatFullDateTime = (dateStr) => {
    if (!dateStr) return "Not synced";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "Not synced";
      return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Not synced";
    }
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return "";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      const now = new Date();
      const diffMs = now - date;
      const diffSecs = Math.floor(diffMs / 1000);
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffSecs < 45) return "just now";
      if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
      if (diffDays === 1) return "yesterday";
      if (diffDays < 30) return `${diffDays} days ago`;
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    } catch {
      return "";
    }
  };

  const formatSubmissionTime = (ts) => {
    if (!ts) return "";
    try {
      const num = Number(ts);
      if (!isNaN(num) && num > 0) {
        return formatRelativeTime(new Date(num * 1000));
      }
      return formatRelativeTime(ts);
    } catch {
      return "";
    }
  };

  if (loading) {
    return (
      <div className="bg-surface border border-line rounded-2xl p-6 shadow-[var(--gp-shadow-sm)] space-y-4">
        <div className="h-6 w-48 bg-surface-2 rounded-lg animate-pulse border border-line" />
        <div className="h-28 w-full bg-surface-2 rounded-xl animate-pulse border border-line" />
      </div>
    );
  }

  // Extract structured and normalized fields safely
  const problemsSolved = profile?.problemsSolved || {
    total: profile?.totalSolved ?? 0,
    easy: profile?.easySolved ?? 0,
    medium: profile?.mediumSolved ?? 0,
    hard: profile?.hardSolved ?? 0,
  };

  const totalSolved = problemsSolved.total ?? profile?.totalSolved ?? 0;
  const easySolved = problemsSolved.easy ?? profile?.easySolved ?? 0;
  const mediumSolved = problemsSolved.medium ?? profile?.mediumSolved ?? 0;
  const hardSolved = problemsSolved.hard ?? profile?.hardSolved ?? 0;

  const totalQuestions = profile?.totalQuestions ?? 0;

  const submissions = profile?.submissions || {};
  const totalSubmissions =
    submissions.total !== undefined && submissions.total !== null
      ? submissions.total
      : null;
  const acceptedSubmissions =
    submissions.accepted !== undefined && submissions.accepted !== null
      ? submissions.accepted
      : null;
  const rejectedSubmissions =
    submissions.rejected !== undefined && submissions.rejected !== null
      ? submissions.rejected
      : null;
  const acceptanceRate =
    submissions.acceptanceRate !== undefined && submissions.acceptanceRate !== null
      ? submissions.acceptanceRate
      : (profile?.acceptanceRate !== undefined && profile?.acceptanceRate !== null
          ? profile.acceptanceRate
          : null);

  const contest = profile?.contest || {};
  const contestRating =
    contest.rating !== undefined && contest.rating !== null ? contest.rating : null;
  const contestGlobalRank =
    contest.globalRank !== undefined && contest.globalRank !== null
      ? contest.globalRank
      : null;
  const contestsAttended =
    contest.contestsAttended !== undefined && contest.contestsAttended !== null
      ? contest.contestsAttended
      : null;
  const contestBadge = contest.badge || null;

  const languages = Array.isArray(profile?.languages) ? profile.languages : [];
  const primaryLanguage =
    profile?.primaryLanguage?.name
      ? profile.primaryLanguage
      : languages.length > 0 && languages[0].problemsSolved > 0
      ? { name: languages[0].languageName, solved: languages[0].problemsSolved }
      : null;

  const recentSubmissions = Array.isArray(profile?.recentSubmissions)
    ? profile.recentSubmissions
    : [];

  const topicTags = Array.isArray(profile?.topicTags) ? profile.topicTags : [];

  const easyPct = totalSolved > 0 ? Math.round((easySolved / totalSolved) * 100) : 0;
  const mediumPct = totalSolved > 0 ? Math.round((mediumSolved / totalSolved) * 100) : 0;
  const hardPct =
    totalSolved > 0
      ? Math.max(0, 100 - easyPct - mediumPct)
      : 0;

  const maxLangCount =
    languages.length > 0
      ? Math.max(...languages.map((l) => Number(l.problemsSolved) || 0), 1)
      : 1;

  return (
    <div className="bg-surface border border-line rounded-2xl p-6 sm:p-7 shadow-[var(--gp-shadow-sm)] space-y-6 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink shrink-0">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-semibold text-lg text-ink">LeetCode Analytics</h3>
              {connected && (
                <GpBadge theme="emerald" size="sm" dot>
                  Connected
                </GpBadge>
              )}
            </div>
            {!connected && (
              <p className="text-xs text-ink-muted mt-0.5">
                Connect your public LeetCode profile to import problems, contest rating, and topic analytics.
              </p>
            )}
          </div>
        </div>

        {connected && (
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setIsChangingAccount((prev) => !prev);
                setErrorMsg("");
                setSuccessMsg("");
              }}
              disabled={syncing || disconnecting || connecting}
              className="px-3 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover hover:border-line-strong text-ink transition-colors text-xs font-mono font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              title="Connect a different LeetCode account"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-ink-muted" />
              <span className="hidden sm:inline">Change Account</span>
            </button>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing || disconnecting || connecting}
              className="px-3.5 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover hover:border-line-strong text-ink transition-colors text-xs font-mono font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              title="Fetch latest stats from LeetCode"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "Syncing..." : "Refresh Data"}</span>
            </button>

            {showConfirmDisconnect ? (
              <div className="flex items-center gap-1.5 bg-coral-soft border border-coral-line px-3 py-1 rounded-lg">
                <span className="text-xs font-medium text-coral-ink">Disconnect?</span>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="text-xs bg-coral-accent hover:opacity-90 text-white font-medium px-2.5 py-1 rounded-md transition cursor-pointer"
                >
                  {disconnecting ? "..." : "Yes"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmDisconnect(false)}
                  className="text-xs bg-surface hover:bg-surface-hover text-ink font-medium px-2 py-1 rounded-md border border-line transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirmDisconnect(true)}
                disabled={syncing || disconnecting || connecting}
                className="px-3 py-2 rounded-lg border border-line bg-surface-2 hover:bg-coral-soft hover:border-coral-line text-ink-muted hover:text-coral-ink transition-colors text-xs font-mono font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                title="Disconnect LeetCode profile"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Disconnect</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Change Account Inline Modal */}
      {connected && isChangingAccount && (
        <div className="bg-surface-2 border border-line rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-indigo-ink" />
              <span className="text-xs font-heading font-semibold text-ink">
                Switch LeetCode Account
              </span>
            </div>
            <span className="text-[11px] text-ink-muted font-mono">
              Current: @{profile?.username}
            </span>
          </div>

          <form
            onSubmit={(e) => handleConnect(e, changeUsernameInput)}
            className="flex flex-col sm:flex-row gap-2.5 pt-1"
          >
            <input
              type="text"
              value={changeUsernameInput}
              onChange={(e) => setChangeUsernameInput(e.target.value)}
              placeholder="e.g. username or profile URL"
              className="bg-surface border border-line focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 text-ink placeholder:text-ink-subtle rounded-lg px-4 py-2 text-xs font-mono focus:outline-none flex-1 transition-all"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={connecting || !changeUsernameInput.trim()}
                className="px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {connecting ? "Connecting..." : "Verify & Switch"}
              </button>
              <button
                type="button"
                onClick={() => setIsChangingAccount(false)}
                className="px-3 py-2 text-xs font-mono font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alerts & Messages */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-soft border border-emerald-line text-emerald-ink px-4 py-3 rounded-xl text-xs font-mono font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 bg-coral-soft border border-coral-line text-coral-ink px-4 py-3 rounded-xl text-xs font-mono font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Graceful sync failure alert */}
      {profile?.syncStatus === "failed" && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-soft border border-amber-line text-amber-ink p-4 rounded-xl text-xs font-mono font-medium">
          <div className="flex items-start sm:items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span>Unable to refresh live stats from LeetCode. Showing cached submission snapshot.</span>
              {profile.syncError && (
                <div className="text-[11px] text-ink-muted font-normal mt-0.5">
                  Reason: {profile.syncError}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-hover text-ink border border-line text-xs font-mono font-medium shrink-0 self-start sm:self-auto cursor-pointer transition-colors"
          >
            {syncing ? "Retrying..." : "Retry Sync"}
          </button>
        </div>
      )}

      {/* CONNECTED STATE DASHBOARD */}
      {connected && profile ? (
        <div className="space-y-6">
          {/* 1. LeetCode Profile Summary Banner */}
          <div className="bg-surface-2 border border-line rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink font-heading font-bold text-2xl font-mono shrink-0">
                {profile.username?.charAt(0)?.toUpperCase() || "L"}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-heading font-semibold text-lg sm:text-xl text-ink">
                    {profile.realName || profile.username}
                  </h3>
                  <a
                    href={profile.profileUrl || `https://leetcode.com/u/${profile.username}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-ink font-mono font-medium bg-indigo-soft px-2.5 py-0.5 rounded-full border border-indigo-line hover:underline transition-colors"
                    title="Open LeetCode profile in new tab"
                  >
                    <span>@{profile.username}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted mt-1.5 font-mono">
                  {profile.ranking && profile.ranking < 5000000 ? (
                    <span className="flex items-center gap-1 text-ink font-medium">
                      <Trophy className="w-3.5 h-3.5 text-amber-ink" />
                      Rank #{profile.ranking.toLocaleString()}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-ink-subtle">
                      <Trophy className="w-3.5 h-3.5" />
                      Unranked
                    </span>
                  )}

                  {contestRating !== null && (
                    <span className="flex items-center gap-1 text-ink font-medium">
                      <Award className="w-3.5 h-3.5 text-indigo-ink" />
                      Rating: {contestRating.toLocaleString()}
                    </span>
                  )}

                  {profile.lastSyncedAt && (
                    <span
                      className="flex items-center gap-1 text-ink-subtle"
                      title={formatFullDateTime(profile.lastSyncedAt)}
                    >
                      <Clock className="w-3 h-3" />
                      Last synced: {formatRelativeTime(profile.lastSyncedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Total Solved Overview Badge */}
            <div className="flex items-center gap-4 bg-surface border border-line px-5 py-3 rounded-xl shrink-0 self-start md:self-auto">
              <div className="space-y-0.5">
                <div className="text-[10px] uppercase font-mono font-semibold tracking-wider text-ink-subtle">
                  Total Solved
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-heading font-bold font-mono text-ink">
                    {totalSolved}
                  </span>
                  {totalQuestions > 0 && (
                    <span className="text-xs font-mono text-ink-subtle">
                      / {totalQuestions}
                    </span>
                  )}
                </div>
              </div>
              {acceptanceRate !== null && (
                <div className="pl-4 border-l border-line space-y-0.5">
                  <div className="text-[10px] uppercase font-mono font-semibold tracking-wider text-ink-subtle">
                    Accuracy
                  </div>
                  <div className="text-lg font-heading font-bold font-mono text-emerald-ink">
                    {acceptanceRate}%
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sub-view switcher tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => setActiveView("overview")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                activeView === "overview"
                  ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                  : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Overview &amp; Topic Strengths</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView("submissions")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                activeView === "submissions"
                  ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                  : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Submission Activity &amp; Consistency</span>
            </button>
          </div>

          {activeView === "submissions" ? (
            <LeetCodeSubmissionAnalysis showHeader={false} />
          ) : (
            <>
              {/* 2. Difficulty Distribution Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-ink" />
                    <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                      Difficulty Distribution
                    </h4>
                  </div>
                  <span className="text-xs text-ink-muted font-mono">
                    {totalSolved} problem{totalSolved === 1 ? "" : "s"} resolved
                  </span>
                </div>

                {/* Combined Multi-segment Bar */}
                {totalSolved > 0 && (
                  <div className="w-full h-2.5 bg-surface-2 rounded-full overflow-hidden flex border border-line">
                    <div
                      style={{ width: `${easyPct}%` }}
                      className="bg-emerald-accent transition-all duration-500 border-r border-surface last:border-r-0"
                      title={`Easy: ${easySolved} (${easyPct}%)`}
                    />
                    <div
                      style={{ width: `${mediumPct}%` }}
                      className="bg-amber-accent transition-all duration-500 border-r border-surface last:border-r-0"
                      title={`Medium: ${mediumSolved} (${mediumPct}%)`}
                    />
                    <div
                      style={{ width: `${hardPct}%` }}
                      className="bg-coral-accent transition-all duration-500"
                      title={`Hard: ${hardSolved} (${hardPct}%)`}
                    />
                  </div>
                )}

                {/* Individual Difficulty Breakdown Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Easy Card */}
                  <div className="bg-emerald-soft border border-emerald-line rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-ink flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-accent" />
                        Easy
                      </span>
                      <span className="text-sm font-mono font-bold text-ink">
                        {easySolved} Solved
                      </span>
                    </div>

                    <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                      <div
                        className="bg-emerald-accent h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            totalSolved > 0 ? (easySolved / totalSolved) * 100 : 0
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-emerald-ink font-mono font-medium">
                      <span>Share of Solved</span>
                      <span>{easyPct}%</span>
                    </div>
                  </div>

                  {/* Medium Card */}
                  <div className="bg-amber-soft border border-amber-line rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-ink flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-accent" />
                        Medium
                      </span>
                      <span className="text-sm font-mono font-bold text-ink">
                        {mediumSolved} Solved
                      </span>
                    </div>

                    <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                      <div
                        className="bg-amber-accent h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            totalSolved > 0 ? (mediumSolved / totalSolved) * 100 : 0
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-amber-ink font-mono font-medium">
                      <span>Share of Solved</span>
                      <span>{mediumPct}%</span>
                    </div>
                  </div>

                  {/* Hard Card */}
                  <div className="bg-coral-soft border border-coral-line rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold uppercase tracking-wider text-coral-ink flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-coral-accent" />
                        Hard
                      </span>
                      <span className="text-sm font-mono font-bold text-ink">
                        {hardSolved} Solved
                      </span>
                    </div>

                    <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                      <div
                        className="bg-coral-accent h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            totalSolved > 0 ? (hardSolved / totalSolved) * 100 : 0
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-coral-ink font-mono font-medium">
                      <span>Share of Solved</span>
                      <span>{hardPct}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Middle Section: Submission Activity & Contest & Rating */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Submission Activity Card */}
                <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-indigo-ink" />
                      <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                        Submission Activity
                      </h4>
                    </div>
                    {acceptanceRate !== null && (
                      <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-indigo-soft text-indigo-ink border border-indigo-line">
                        {acceptanceRate}% Success Rate
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Total Submissions</div>
                      <div className="text-base font-heading font-bold font-mono text-ink">
                        {totalSubmissions !== null ? totalSubmissions.toLocaleString() : "N/A"}
                      </div>
                    </div>

                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Accepted</div>
                      <div className="text-base font-heading font-bold font-mono text-emerald-ink">
                        {acceptedSubmissions !== null ? acceptedSubmissions.toLocaleString() : "N/A"}
                      </div>
                    </div>

                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5 col-span-2 sm:col-span-1">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Rejected / Other</div>
                      <div className="text-base font-heading font-bold font-mono text-coral-ink">
                        {rejectedSubmissions !== null ? rejectedSubmissions.toLocaleString() : "N/A"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contest & Rating Card */}
                <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-ink" />
                      <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                        Contest &amp; Rating
                      </h4>
                    </div>
                    {contestBadge ? (
                      <GpBadge theme="amber" size="sm">
                        <Crown className="w-3 h-3" />
                        {contestBadge}
                      </GpBadge>
                    ) : contestRating !== null ? (
                      <GpBadge theme="emerald" size="sm">Active Competitor</GpBadge>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Contest Rating</div>
                      <div className="text-base font-heading font-bold font-mono text-ink">
                        {contestRating !== null ? contestRating.toLocaleString() : "N/A"}
                      </div>
                    </div>

                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Global Rank</div>
                      <div className="text-base font-heading font-bold font-mono text-ink">
                        {contestGlobalRank !== null ? `#${contestGlobalRank.toLocaleString()}` : "N/A"}
                      </div>
                    </div>

                    <div className="bg-surface border border-line p-3 rounded-lg space-y-0.5 col-span-2 sm:col-span-1">
                      <div className="text-[10px] text-ink-subtle font-mono uppercase">Attended</div>
                      <div className="text-base font-heading font-bold font-mono text-ink">
                        {contestsAttended !== null ? `${contestsAttended} contests` : "N/A"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Programming Languages Card */}
              <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-indigo-ink" />
                    <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                      Programming Languages
                    </h4>
                  </div>
                  {primaryLanguage && (
                    <span className="text-xs font-mono font-medium bg-indigo-soft text-indigo-ink px-3 py-1 rounded-full border border-indigo-line">
                      Primary: <strong>{primaryLanguage.name}</strong> ({primaryLanguage.solved} solved)
                    </span>
                  )}
                </div>

                {languages.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {languages.map((lang, idx) => {
                      const isPrimary = primaryLanguage && lang.languageName === primaryLanguage.name;
                      const pct = totalSolved > 0
                        ? Math.round((lang.problemsSolved / totalSolved) * 100)
                        : Math.round((lang.problemsSolved / maxLangCount) * 100);

                      return (
                        <div
                          key={lang.languageName || idx}
                          className={`p-3.5 rounded-xl border transition-colors ${
                            isPrimary
                              ? "bg-indigo-soft border-indigo-line"
                              : "bg-surface border-line"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1.5 font-semibold">
                            <span className="text-ink flex items-center gap-1.5 font-heading">
                              {isPrimary && <Star className="w-3 h-3 text-indigo-ink fill-current" />}
                              {lang.languageName}
                            </span>
                            <span className="font-mono text-ink-muted">
                              {lang.problemsSolved} solved
                            </span>
                          </div>
                          <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500 bg-indigo-accent"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(8, (lang.problemsSolved / maxLangCount) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                          <div className="flex justify-end text-[10px] text-ink-subtle font-mono mt-1">
                            <span>{pct}% of profile</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-ink-muted font-mono py-4 text-center bg-surface rounded-xl border border-line">
                    No language data available.
                  </div>
                )}
              </div>

              {/* 5. Topic Strengths Section */}
              {topicTags.length > 0 && (
                <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-ink" />
                      <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                        Topic Strengths ({topicTags.length})
                      </h4>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(showAllTopics ? topicTags : topicTags.slice(0, 16)).map((tag, idx) => (
                      <div
                        key={tag.tagSlug || idx}
                        className="inline-flex items-center gap-2 bg-surface hover:bg-surface-hover border border-line hover:border-line-strong px-3 py-1 rounded-lg text-xs font-mono transition-colors"
                      >
                        <span className="text-ink">{tag.tagName}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-surface-2 border border-line text-ink-muted">
                          {tag.problemsSolved}
                        </span>
                      </div>
                    ))}
                  </div>

                  {topicTags.length > 16 && (
                    <div className="pt-2 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllTopics((prev) => !prev)}
                        className="text-xs text-indigo-ink font-mono font-medium hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {showAllTopics ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Show Less Topics</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Show All {topicTags.length} Topics</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 6. Recent Submissions Section */}
              <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-ink" />
                    <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                      Recent Submissions
                    </h4>
                  </div>
                </div>

                {recentSubmissions.length > 0 ? (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {recentSubmissions.map((sub, idx) => {
                      const isAccepted = sub.statusDisplay === "Accepted";
                      const isWrong = sub.statusDisplay === "Wrong Answer";
                      const isTLE = sub.statusDisplay === "Time Limit Exceeded";

                      return (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-center justify-between text-xs py-2.5 px-4 rounded-lg bg-surface border border-line hover:border-line-strong transition-colors gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isAccepted ? (
                              <CheckCircle className="w-4 h-4 text-emerald-ink shrink-0" />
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
                                  <span>{sub.title || sub.titleSlug}</span>
                                  <ExternalLink className="w-2.5 h-2.5 text-ink-subtle shrink-0" />
                                </a>
                              ) : (
                                <div className="text-ink font-semibold truncate">
                                  {sub.title || "Submission"}
                                </div>
                              )}
                              <div className="text-[10px] text-ink-muted font-mono flex items-center gap-2 mt-0.5">
                                {sub.lang && (
                                  <span className="px-1.5 py-0.2 rounded bg-surface-2 border border-line">
                                    {sub.lang}
                                  </span>
                                )}
                                {sub.timestamp && (
                                  <span>· {formatSubmissionTime(sub.timestamp)}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="self-end sm:self-auto shrink-0">
                            <span
                              className={`text-[10px] px-2.5 py-1 rounded-full font-mono font-semibold border ${
                                isAccepted
                                  ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                  : isWrong
                                  ? "bg-coral-soft text-coral-ink border-coral-line"
                                  : isTLE
                                  ? "bg-amber-soft text-amber-ink border-amber-line"
                                  : "bg-surface-2 text-ink-muted border-line"
                              }`}
                            >
                              {sub.statusDisplay || "Submitted"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-ink-muted font-mono py-6 text-center bg-surface rounded-xl border border-line">
                    No recent submissions recorded on public endpoint.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        /* DISCONNECTED STATE */
        <div className="bg-surface-2 border border-line rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h4 className="font-heading font-semibold text-base text-ink">
              Connect your LeetCode profile
            </h4>
            <p className="text-xs text-ink-muted leading-relaxed">
              Enter your public LeetCode username or profile link below. We query LeetCode’s public GraphQL endpoints to import your verified problem counts, difficulty breakdown, submission activity, contest ranking, and programming languages.
            </p>
          </div>

          <form onSubmit={handleConnect} className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputUsername}
                  onChange={(e) => setInputUsername(e.target.value)}
                  placeholder="Enter LeetCode username (e.g. tourist) or profile URL"
                  className="w-full bg-surface text-ink placeholder:text-ink-subtle border border-line focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 rounded-lg px-4 py-2.5 text-xs font-mono focus:outline-none transition-all"
                  disabled={connecting}
                />
              </div>

              <GpButton
                type="submit"
                disabled={connecting || !inputUsername.trim()}
                variant="stacked"
                size="md"
              >
                {connecting ? "Connecting..." : "Connect LeetCode"}
              </GpButton>
            </div>

            {connecting && (
              <div className="text-[11px] font-mono text-ink-muted flex items-center gap-2 bg-surface border border-line px-3 py-2 rounded-lg">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-ink shrink-0" />
                <span>Querying LeetCode public GraphQL: Verifying profile, solved counts, accuracy, and topic breakdown...</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-ink-muted pt-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-ink" />
                Public stats only
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-ink" />
                No password required
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
                Auto-updates readiness score
              </span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
