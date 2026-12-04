import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  FolderGit2,
  ExternalLink,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Star,
  GitFork,
  Globe,
  Search,
  Sparkles,
  ShieldCheck,
  Code2,
  BookOpen,
  X,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  PHP: "#4F5D95",
  Ruby: "#701516",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Shell: "#89e051",
  R: "#198CE7",
  Scala: "#c22d40",
  Jupyter: "#DA5B0B",
};

export default function GitHubConnectCard({ onProfileUpdate }) {
  const [profile, setProfile] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [showConfirmDisconnect, setShowConfirmDisconnect] = useState(false);

  const [activeTab, setActiveTab] = useState("featured"); // 'featured' | 'all'
  const [inputUsername, setInputUsername] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Repository Explorer Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedType, setSelectedType] = useState("all"); // 'all' | 'original' | 'fork'
  const [sortBy, setSortBy] = useState("stars"); // 'stars' | 'updated' | 'pushed' | 'name' | 'size'
  const [selectedRepoModal, setSelectedRepoModal] = useState(null);

  // Fetch connected profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await axios.get(`${NODE_API_URL}/api/github/profile`, {
        withCredentials: true,
      });

      if (response.data?.connected && response.data?.profile) {
        setProfile(response.data.profile);
        setConnected(true);
      } else {
        setProfile(null);
        setConnected(false);
      }
    } catch (err) {
      console.error("Error fetching GitHub profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setErrorMsg("");
    setSuccessMsg("");

    const cleanInput = inputUsername.trim();
    if (!cleanInput) {
      setErrorMsg("Please enter your GitHub username or profile URL");
      return;
    }

    setConnecting(true);
    try {
      const response = await axios.post(
        `${NODE_API_URL}/api/github/connect`,
        { username: cleanInput },
        { withCredentials: true }
      );

      if (response.data?.profile) {
        setProfile(response.data.profile);
        setConnected(true);
        setInputUsername("");
        setSuccessMsg(
          response.data.message || `Successfully connected @${response.data.profile.username}!`
        );
        if (onProfileUpdate) onProfileUpdate(response.data.profile);
      }
    } catch (err) {
      console.error("Error connecting GitHub account:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to connect GitHub profile. Please check the username or profile URL."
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
      const response = await axios.post(
        `${NODE_API_URL}/api/github/sync`,
        {},
        { withCredentials: true }
      );

      if (response.data?.profile) {
        setProfile(response.data.profile);
        setSuccessMsg(response.data.message || "GitHub data refreshed successfully!");
        if (onProfileUpdate) onProfileUpdate(response.data.profile);
      }
    } catch (err) {
      console.error("Error syncing GitHub stats:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to refresh GitHub data. Please verify your connection."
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
      await axios.delete(`${NODE_API_URL}/api/github/disconnect`, {
        withCredentials: true,
      });

      setProfile(null);
      setConnected(false);
      setShowConfirmDisconnect(false);
      setSuccessMsg("GitHub account disconnected successfully");
      if (onProfileUpdate) onProfileUpdate(null);
    } catch (err) {
      console.error("Error disconnecting GitHub:", err);
      setErrorMsg(
        err.response?.data?.message || "Failed to disconnect GitHub profile."
      );
    } finally {
      setDisconnecting(false);
    }
  };

  // Filter and sort all repositories for Explorer tab
  const repositories = useMemo(() => profile?.repositories || [], [profile?.repositories]);
  const filteredRepositories = useMemo(() => {
    let list = [...repositories];

    // 1. Language Filter
    if (selectedLanguage !== "all") {
      list = list.filter(
        (r) => (r.language || "").toLowerCase() === selectedLanguage.toLowerCase()
      );
    }

    // 2. Type Filter
    if (selectedType === "original") {
      list = list.filter((r) => !r.isFork);
    } else if (selectedType === "fork") {
      list = list.filter((r) => r.isFork);
    }

    // 3. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((r) => {
        const nameMatch = (r.name || "").toLowerCase().includes(q);
        const descMatch = (r.description || "").toLowerCase().includes(q);
        const topicMatch = Array.isArray(r.topics) && r.topics.some((t) => t.toLowerCase().includes(q));
        return nameMatch || descMatch || topicMatch;
      });
    }

    // 4. Sort
    list.sort((a, b) => {
      if (sortBy === "stars") return (b.stars || 0) - (a.stars || 0);
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "size") return (b.size || 0) - (a.size || 0);
      if (sortBy === "pushed") {
        const aT = a.pushedAt ? new Date(a.pushedAt).getTime() : 0;
        const bT = b.pushedAt ? new Date(b.pushedAt).getTime() : 0;
        return bT - aT;
      }
      // default: updated
      const aT = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bT = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bT - aT;
    });

    return list;
  }, [repositories, selectedLanguage, selectedType, searchQuery, sortBy]);

  const topReposList = profile?.topRepositories || [];
  const languagesList = profile?.languages || [];

  if (loading) {
    return (
      <div className="bg-surface border border-line rounded-2xl p-6 shadow-[var(--gp-shadow-sm)] space-y-4">
        <div className="h-6 w-48 bg-surface-2 rounded-lg animate-pulse border border-line" />
        <div className="h-28 w-full bg-surface-2 rounded-xl animate-pulse border border-line" />
      </div>
    );
  }

  const projectScore = profile?.projectScore || 0;
  const getScoreBadgeTheme = (score) => {
    if (score >= 85) return "emerald";
    if (score >= 70) return "indigo";
    if (score >= 50) return "amber";
    return "coral";
  };

  return (
    <div className="bg-surface border border-line rounded-2xl p-6 sm:p-7 shadow-[var(--gp-shadow-sm)] space-y-6 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
            <FolderGit2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-semibold text-lg text-ink">GitHub Portfolio</h3>
              {connected && (
                <GpBadge theme="emerald" size="sm" dot>
                  Connected
                </GpBadge>
              )}
            </div>
            {!connected && (
              <p className="text-xs text-ink-muted mt-0.5">
                Import public repositories, language distribution, and project statistics.
              </p>
            )}
          </div>
        </div>

        {connected && (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleSync}
              disabled={syncing || disconnecting}
              className="px-3.5 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line hover:border-line-strong text-xs font-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              title="Fetch latest repositories from GitHub"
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
                disabled={syncing || disconnecting}
                className="px-3 py-2 rounded-lg border border-line bg-surface-2 hover:bg-coral-soft hover:border-coral-line text-ink-muted hover:text-coral-ink transition-colors text-xs font-mono font-medium cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                title="Disconnect GitHub account"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Disconnect</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Alerts */}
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
              <span>Unable to refresh GitHub repositories. Showing cached snapshot.</span>
              {profile.syncError && (
                <div className="text-[11px] text-ink-muted mt-0.5 font-normal">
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

      {/* DISCONNECTED STATE */}
      {!connected && (
        <div className="bg-surface-2 border border-line rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-ink" />
                <h3 className="font-heading font-semibold text-base text-ink">
                  Connect GitHub Account
                </h3>
              </div>
              <p className="text-xs text-ink-muted">
                Import public repositories to evaluate projects and language breakdown.
              </p>
            </div>

            <GpBadge theme="emerald" size="sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              Public Read-Only
            </GpBadge>
          </div>

          <form onSubmit={handleConnect} className="flex flex-col sm:flex-row items-stretch gap-3 pt-1">
            <div className="relative flex-1">
              <input
                type="text"
                value={inputUsername}
                onChange={(e) => setInputUsername(e.target.value)}
                placeholder="e.g. torvalds, @username, or https://github.com/username"
                className="w-full bg-surface text-ink placeholder:text-ink-subtle border border-line focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 rounded-lg px-4 py-2.5 text-xs font-mono focus:outline-none transition-all"
                disabled={connecting}
              />
              {inputUsername && (
                <button
                  type="button"
                  onClick={() => setInputUsername("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-subtle hover:text-ink p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <GpButton
              type="submit"
              disabled={connecting || !inputUsername.trim()}
              variant="stacked"
              size="md"
            >
              {connecting ? "Connecting..." : "Connect GitHub"}
            </GpButton>
          </form>
        </div>
      )}

      {/* CONNECTED STATE DASHBOARD */}
      {connected && profile && (
        <div className="space-y-6">
          {/* 1. Header Hero Card */}
          <div className="bg-surface-2 border border-line p-5 rounded-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={profile.avatarUrl || `https://github.com/${profile.username}.png`}
                  alt={profile.username}
                  className="w-14 h-14 rounded-xl border border-line-strong object-cover bg-surface shrink-0"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png";
                  }}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading font-semibold text-lg text-ink">
                      {profile.name || profile.username}
                    </h3>
                    <a
                      href={profile.profileUrl || `https://github.com/${profile.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono font-medium text-indigo-ink hover:underline inline-flex items-center gap-1 bg-indigo-soft px-2.5 py-0.5 rounded-full border border-indigo-line"
                    >
                      <span>@{profile.username}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {profile.bio && (
                    <p className="text-xs text-ink-muted mt-1 max-w-xl line-clamp-2">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>

              {/* Projects Score Badge */}
              <div className="bg-surface border border-line px-4 py-3 rounded-xl flex items-center gap-3.5 shrink-0 self-start md:self-auto">
                <div>
                  <div className="text-[10px] text-ink-subtle font-mono font-semibold uppercase tracking-wider">Projects Score</div>
                  <div className="text-2xl font-heading font-bold font-mono text-ink">
                    {projectScore}/100
                  </div>
                </div>
                <GpBadge theme={getScoreBadgeTheme(projectScore)}>
                  {profile.scoreTier || "Strong"}
                </GpBadge>
              </div>
            </div>
          </div>

          {/* 2. Portfolio Quick Metrics (4 Cards) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-surface-2 border border-line rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider">Total Repos</span>
                <BookOpen className="w-4 h-4 text-indigo-ink" />
              </div>
              <div className="text-2xl font-heading font-bold font-mono text-ink">
                {profile.publicReposCount || (profile.repositories ? profile.repositories.length : 0)}
              </div>
            </div>

            <div className="bg-surface-2 border border-line rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider">Original Projects</span>
                <FolderGit2 className="w-4 h-4 text-blue-ink" />
              </div>
              <div className="text-2xl font-heading font-bold font-mono text-ink">
                {profile.originalReposCount || 0}
              </div>
            </div>

            <div className="bg-surface-2 border border-line rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider">Total Stars</span>
                <Star className="w-4 h-4 text-amber-ink" />
              </div>
              <div className="text-2xl font-heading font-bold font-mono text-ink">
                {profile.totalStars || 0}
              </div>
            </div>

            <div className="bg-surface-2 border border-line rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-ink-subtle">
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider">Total Forks</span>
                <GitFork className="w-4 h-4 text-emerald-ink" />
              </div>
              <div className="text-2xl font-heading font-bold font-mono text-ink">
                {profile.totalForks || 0}
              </div>
            </div>
          </div>

          {/* 3. Top Languages Breakdown */}
          {languagesList.length > 0 && (
            <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-indigo-ink" />
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                    Language Distribution
                  </h4>
                </div>
              </div>

              {/* Multi-segment Colored Bar */}
              <div className="w-full h-2.5 bg-surface rounded-full overflow-hidden flex border border-line">
                {languagesList.slice(0, 7).map((lang, idx) => {
                  const color = LANGUAGE_COLORS[lang.languageName] || "#6366f1";
                  return (
                    <div
                      key={idx}
                      style={{ width: `${lang.percentage}%`, backgroundColor: color }}
                      className="h-full transition-all duration-500 border-r border-surface last:border-r-0"
                      title={`${lang.languageName}: ${lang.percentage}% (${lang.repoCount} repos)`}
                    />
                  );
                })}
              </div>

              {/* Language Pill Badges */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {languagesList.map((lang, idx) => {
                  const color = LANGUAGE_COLORS[lang.languageName] || "#6366f1";
                  return (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-line text-xs font-mono font-medium text-ink"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span>{lang.languageName}</span>
                      <span className="text-ink-muted text-[11px]">
                        {lang.percentage}% ({lang.repoCount})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Tab Switcher */}
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("featured")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                activeTab === "featured"
                  ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                  : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Featured Repositories ({topReposList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                activeTab === "all"
                  ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                  : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>All Repositories ({repositories.length})</span>
            </button>
          </div>

          {/* Tab 1: Featured Repositories Grid */}
          {activeTab === "featured" && (
            <div className="space-y-4">
              {topReposList.length === 0 ? (
                <div className="text-center py-10 bg-surface-2 rounded-xl border border-line text-ink-muted text-xs font-mono">
                  No public repositories found for this account.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topReposList.map((repo, idx) => (
                    <RepositoryCard
                      key={repo.githubId || idx}
                      repo={repo}
                      onSelectRepo={setSelectedRepoModal}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: All Repositories Explorer with Live Filters & Search */}
          {activeTab === "all" && (
            <div className="space-y-4">
              {/* Filter Controls Bar */}
              <div className="bg-surface-2 border border-line p-4 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search repositories..."
                      className="w-full pl-10 pr-8 py-2 bg-surface text-ink placeholder:text-ink-subtle border border-line focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 rounded-lg text-xs font-mono focus:outline-none transition-all"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-subtle hover:text-ink p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Language Filter */}
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="bg-surface border border-line rounded-lg text-xs font-mono text-ink px-3 py-2 focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="all" className="bg-surface text-ink">All Languages</option>
                    {languagesList.map((lang) => (
                      <option key={lang.languageName} value={lang.languageName} className="bg-surface text-ink">
                        {lang.languageName} ({lang.repoCount})
                      </option>
                    ))}
                  </select>

                  {/* Type Filter */}
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-surface border border-line rounded-lg text-xs font-mono text-ink px-3 py-2 focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="all" className="bg-surface text-ink">All Types</option>
                    <option value="original" className="bg-surface text-ink">Original Only</option>
                    <option value="fork" className="bg-surface text-ink">Forks Only</option>
                  </select>

                  {/* Sort Filter */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-surface border border-line rounded-lg text-xs font-mono text-ink px-3 py-2 focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="stars" className="bg-surface text-ink">Sort: Most Stars</option>
                    <option value="updated" className="bg-surface text-ink">Sort: Recently Updated</option>
                    <option value="pushed" className="bg-surface text-ink">Sort: Recently Pushed</option>
                    <option value="name" className="bg-surface text-ink">Sort: Name (A-Z)</option>
                    <option value="size" className="bg-surface text-ink">Sort: Codebase Size</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-subtle font-mono pt-2 border-t border-line">
                  <span>
                    Showing {filteredRepositories.length} of {repositories.length} repositories
                  </span>
                  {(searchQuery || selectedLanguage !== "all" || selectedType !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedLanguage("all");
                        setSelectedType("all");
                        setSortBy("stars");
                      }}
                      className="text-indigo-ink hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </div>

              {/* Filtered Repos Grid */}
              {filteredRepositories.length === 0 ? (
                <div className="text-center py-12 bg-surface-2 rounded-xl border border-line text-ink-muted text-xs font-mono space-y-2">
                  <p>No repositories matched your filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedLanguage("all");
                      setSelectedType("all");
                    }}
                    className="text-indigo-ink hover:underline cursor-pointer font-medium"
                  >
                    Clear search &amp; filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRepositories.map((repo, idx) => (
                    <RepositoryCard
                      key={repo.githubId || idx}
                      repo={repo}
                      onSelectRepo={setSelectedRepoModal}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Progressive Project Detail Modal */}
      {selectedRepoModal && (
        <div
          onClick={() => setSelectedRepoModal(null)}
          className="fixed inset-0 bg-overlay backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-line-strong rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-[var(--gp-shadow-lg)] relative text-ink"
          >
            <div className="flex items-start justify-between border-b border-line pb-3.5 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-indigo-ink shrink-0" />
                  <h3 className="text-base font-heading font-semibold text-ink">
                    {selectedRepoModal.name}
                  </h3>
                  {selectedRepoModal.isFork && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-2 text-ink-muted border border-line font-mono font-medium">
                      Fork
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  {selectedRepoModal.description || "Production repository codebase."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRepoModal(null)}
                className="w-8 h-8 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics Matrix */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
              <div className="p-3 bg-surface-2 rounded-xl border border-line">
                <span className="text-[10px] text-ink-subtle uppercase block mb-0.5">Language</span>
                <span className="font-semibold text-ink">{selectedRepoModal.language || "TypeScript"}</span>
              </div>
              <div className="p-3 bg-surface-2 rounded-xl border border-line">
                <span className="text-[10px] text-ink-subtle uppercase block mb-0.5">Stars</span>
                <span className="font-semibold text-ink">{selectedRepoModal.stars || 0}</span>
              </div>
              <div className="p-3 bg-surface-2 rounded-xl border border-line">
                <span className="text-[10px] text-ink-subtle uppercase block mb-0.5">Forks</span>
                <span className="font-semibold text-ink">{selectedRepoModal.forks || 0}</span>
              </div>
            </div>

            {/* Architecture Verdict */}
            <div className="p-4 bg-surface-2 border border-line rounded-xl space-y-1 text-xs">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-ink font-semibold block">
                Repository Assessment
              </span>
              <p className="text-ink-muted leading-relaxed text-xs">
                {selectedRepoModal.isFork
                  ? "Open-source contribution and upstream repository fork."
                  : (selectedRepoModal.stars > 5 || selectedRepoModal.hasLiveDemo)
                  ? "Production project with verified architectural complexity."
                  : "Application repository. Add a live demo URL to demonstrate availability."}
              </p>
            </div>

            {/* Topics */}
            {selectedRepoModal.topics && selectedRepoModal.topics.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase font-semibold text-ink-subtle block">Topics</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRepoModal.topics.map((t, i) => (
                    <span key={i} className="text-[10px] px-2.5 py-0.5 rounded-full bg-surface-2 text-ink-muted border border-line font-mono">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
              {selectedRepoModal.hasLiveDemo && selectedRepoModal.liveDemoUrl && (
                <a
                  href={selectedRepoModal.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Open Live Demo</span>
                </a>
              )}
              <a
                href={selectedRepoModal.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-ink text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-colors"
              >
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>View on GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RepositoryCard({ repo, onSelectRepo }) {
  const langColor = LANGUAGE_COLORS[repo.language] || "#6366f1";

  return (
    <div className="bg-surface-2/60 hover:bg-surface-hover border border-line hover:border-line-strong rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-3 transition-all group">
      <div className="space-y-2">
        {/* Title & Badges Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <FolderGit2 className="w-4 h-4 text-indigo-ink shrink-0" />
            <a
              href={repo.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-ink hover:text-indigo-ink truncate font-heading flex items-center gap-1 group-hover:underline"
            >
              <span>{repo.name}</span>
              <ExternalLink className="w-3 h-3 text-ink-subtle shrink-0" />
            </a>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] font-medium">
            {repo.isFork && (
              <span className="px-2 py-0.5 rounded-full bg-surface text-ink-muted border border-line">
                Fork
              </span>
            )}
            {repo.isArchived && (
              <span className="px-2 py-0.5 rounded-full bg-surface text-ink-muted border border-line">
                Archived
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
          {repo.description || <span className="italic text-ink-subtle">No description provided.</span>}
        </p>

        {/* Topics Pills */}
        {Array.isArray(repo.topics) && repo.topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {repo.topics.slice(0, 4).map((topic, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded-full bg-surface text-ink-muted border border-line font-mono"
              >
                #{topic}
              </span>
            ))}
            {repo.topics.length > 4 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-soft text-indigo-ink border border-indigo-line font-mono font-medium">
                +{repo.topics.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Metrics & Actions */}
      <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3 text-ink-muted">
          {repo.language && (
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: langColor }}
              />
              <span>{repo.language}</span>
            </span>
          )}

          <span className="flex items-center gap-1" title={`${repo.stars} stars`}>
            <Star className="w-3.5 h-3.5 text-amber-ink fill-current" />
            <span>{repo.stars || 0}</span>
          </span>

          {repo.forks > 0 && (
            <span className="flex items-center gap-1" title={`${repo.forks} forks`}>
              <GitFork className="w-3.5 h-3.5 text-ink-subtle" />
              <span>{repo.forks}</span>
            </span>
          )}
        </div>

        {/* Links */}
        <div className="flex items-center gap-2">
          {onSelectRepo && (
            <button
              type="button"
              onClick={() => onSelectRepo(repo)}
              className="text-ink hover:bg-surface-hover text-[11px] font-mono font-medium px-2.5 py-1 rounded-md border border-line bg-surface transition-colors cursor-pointer"
            >
              Details
            </button>
          )}

          {repo.hasLiveDemo && repo.liveDemoUrl && (
            <a
              href={repo.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-soft hover:bg-emerald-accent/20 text-emerald-ink border border-emerald-line text-[11px] font-medium transition-colors cursor-pointer"
            >
              <Globe className="w-3 h-3" />
              <span>Demo</span>
            </a>
          )}

          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface hover:bg-surface-hover text-ink border border-line text-[11px] font-medium transition-colors cursor-pointer"
          >
            <span>Code</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
