import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import {
  Search,
  Code2,
  CheckCircle2,
  Circle,
  Shuffle,
  Sparkles,
  Flame,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Zap,
  Trophy,
  BrainCircuit,
  ExternalLink,
  Layers,
  Terminal,
  ArrowRight,
  Activity,
  Play,
  Check,
  RotateCcw,
  Compass,
} from "lucide-react";
import { leetcodeService } from "@/services/leetcodeService";
import LeetCodeConnectCard from "@/components/leetcode/LeetCodeConnectCard";
import LeetCodeSubmissionAnalysis from "@/components/leetcode/LeetCodeSubmissionAnalysis";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import GpToggle from "@/components/gp/GpToggle";

const CURATED_LISTS = [
  { id: "all", label: "All Problems", icon: Layers },
  { id: "blind75", label: "Blind 75", icon: Flame, tag: "Array" },
  { id: "top150", label: "Top Interview 150", icon: Trophy, tag: "Hash Table" },
  { id: "dp", label: "Dynamic Programming", icon: BrainCircuit, tag: "Dynamic Programming" },
  { id: "trees", label: "Trees & Graphs", icon: Zap, tag: "Tree" },
];

export default function CodingArena() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || "overview";
  const initialTab = rawTab === "sheets" ? "overview" : rawTab;

  const containerRef = useRef(null);

  // Pillar Workspace Tab: 'overview' | 'practice' | 'submissions'
  const [workspaceTab, setWorkspaceTab] = useState(initialTab);

  // State for Problems Catalog
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total: 0, easy: 0, medium: 0, hard: 0 });
  const [tags, setTags] = useState([]);
  const [solvedMap, setSolvedMap] = useState({});
  const [leetcodeProfile, setLeetcodeProfile] = useState(null);

  // Filters & Pagination for Practice Tab
  const [activeCuratedTrack, setActiveCuratedTrack] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [sortBy, setSortBy] = useState("question_id");
  const [sortOrder, setSortOrder] = useState("asc");

  // Sync tab with URL query parameter
  const handleTabChange = (newTab) => {
    setWorkspaceTab(newTab);
    setSearchParams({ tab: newTab }, { replace: true });
  };

  // Load initial stats, tags, solved cache, and profile
  useEffect(() => {
    async function loadMetadata() {
      try {
        const [statsData, tagsData, profileData] = await Promise.all([
          leetcodeService.getStats().catch(() => ({ total: 0, easy: 0, medium: 0, hard: 0 })),
          leetcodeService.getTags().catch(() => []),
          leetcodeService.getProfile().catch(() => null),
        ]);
        if (statsData) setStats(statsData);
        if (tagsData) setTags(tagsData.slice(0, 25)); // Top 25 tags
        if (profileData?.connected && profileData?.profile) {
          setLeetcodeProfile(profileData.profile);
        }
      } catch (err) {
        console.error("Failed to load leetcode metadata:", err);
      }

      await leetcodeService.fetchWorkspaceState();
      setSolvedMap(leetcodeService.getSolvedProblems());
    }
    loadMetadata();
  }, []);

  // GSAP Tab Reveal
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current.querySelectorAll(".gsap-reveal"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
      );
    }
  }, [workspaceTab]);

  // Fetch problems on filter/page change
  useEffect(() => {
    let isCancelled = false;
    async function fetchProblemsList() {
      setLoading(true);
      setError(null);
      try {
        const data = await leetcodeService.getProblems({
          page,
          pageSize,
          search: searchQuery,
          difficulty: selectedDifficulty,
          tag:
            selectedTag !== "all"
              ? selectedTag
              : activeCuratedTrack !== "all"
              ? CURATED_LISTS.find((c) => c.id === activeCuratedTrack)?.tag
              : "",
          sortBy,
          sortOrder,
        });

        if (!isCancelled) {
          setProblems(data.problems || []);
          setTotalCount(data.total || 0);
          setTotalPages(data.total_pages || 1);
        }
      } catch (err) {
        if (!isCancelled) {
          setError("Failed to load problems. Please ensure backend services are running.");
          console.error(err);
        }
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchProblemsList();
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [page, pageSize, searchQuery, selectedDifficulty, selectedTag, activeCuratedTrack, sortBy, sortOrder]);

  // Solved Stats calculation - combine / prioritize verified LeetCode breakdown with local solvedMap
  const localSolvedList = useMemo(() => Object.values(solvedMap), [solvedMap]);
  const localSolvedEasy = useMemo(
    () => localSolvedList.filter((p) => p.difficulty?.toLowerCase() === "easy").length,
    [localSolvedList]
  );
  const localSolvedMed = useMemo(
    () => localSolvedList.filter((p) => p.difficulty?.toLowerCase() === "medium").length,
    [localSolvedList]
  );
  const localSolvedHard = useMemo(
    () => localSolvedList.filter((p) => p.difficulty?.toLowerCase() === "hard").length,
    [localSolvedList]
  );

  const totalSolvedCount = useMemo(() => {
    if (leetcodeProfile?.totalSolved !== undefined && leetcodeProfile?.totalSolved !== null) {
      return Math.max(leetcodeProfile.totalSolved, Object.keys(solvedMap).length);
    }
    return Object.keys(solvedMap).length;
  }, [leetcodeProfile, solvedMap]);

  const solvedEasy = useMemo(() => {
    if (leetcodeProfile?.easySolved !== undefined && leetcodeProfile?.easySolved !== null) {
      return Math.max(leetcodeProfile.easySolved, localSolvedEasy);
    }
    return localSolvedEasy;
  }, [leetcodeProfile, localSolvedEasy]);

  const solvedMed = useMemo(() => {
    if (leetcodeProfile?.mediumSolved !== undefined && leetcodeProfile?.mediumSolved !== null) {
      return Math.max(leetcodeProfile.mediumSolved, localSolvedMed);
    }
    return localSolvedMed;
  }, [leetcodeProfile, localSolvedMed]);

  const solvedHard = useMemo(() => {
    if (leetcodeProfile?.hardSolved !== undefined && leetcodeProfile?.hardSolved !== null) {
      return Math.max(leetcodeProfile.hardSolved, localSolvedHard);
    }
    return localSolvedHard;
  }, [leetcodeProfile, localSolvedHard]);

  // Handle Pick Random
  const handlePickRandom = async () => {
    try {
      const res = await leetcodeService.getRandomProblem({
        difficulty: selectedDifficulty !== "all" ? selectedDifficulty : "",
        tag: selectedTag !== "all" ? selectedTag : "",
      });
      if (res && res.task_id) {
        navigate(`/app/coding/${res.task_id}`);
      }
    } catch (err) {
      console.error("Pick random error:", err);
      navigate("/app/coding/two-sum");
    }
  };

  const getDifficultyBadgeTheme = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "mint";
      case "medium":
        return "yellow";
      case "hard":
        return "coral";
      default:
        return "light-purple";
    }
  };

  return (
    <main
      ref={containerRef}
      className="w-full min-w-0 font-sans selection:bg-indigo-soft selection:text-ink py-2 sm:py-4 overflow-x-hidden"
    >
      <div className="w-full max-w-6xl mx-auto space-y-8 min-w-0">
        
        {/* Workspace Top Header */}
        <header className="gsap-reveal flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-line pb-6">
          <div className="space-y-2 max-w-2xl">
            <GpBadge theme="light-purple" size="sm">
              Coding Practice & DSA Catalog
            </GpBadge>
            <h1 className="text-3xl sm:text-4xl font-heading font-bold text-ink tracking-tight">
              Coding Arena
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted font-sans leading-relaxed">
              Solve interview coding challenges with real-time test evaluations, topic gap tracking, and structured placement curricula.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <GpButton
              onClick={handlePickRandom}
              variant="stacked"
              size="sm"
              icon={false}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                <Shuffle className="w-3.5 h-3.5" /> Pick Random
              </span>
            </GpButton>
            <GpButton
              to="/app/coding/two-sum"
              variant="secondary"
              size="sm"
              icon={false}
            >
              <span className="flex items-center gap-1.5 font-medium">
                <Zap className="w-3.5 h-3.5 text-amber-ink" /> Daily Problem
              </span>
            </GpButton>
          </div>
        </header>

        {/* 3 Workspace Pillar Tabs */}
        <nav className="gsap-reveal inline-flex items-center p-1 bg-surface-2 border border-line rounded-xl overflow-x-auto max-w-full no-scrollbar">
          {[
            { id: "overview", label: "Overview", icon: Layers },
            { id: "practice", label: "Problem Catalog", icon: Terminal },
            { id: "submissions", label: "LeetCode Analysis", icon: Activity },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-sans transition-all shrink-0 cursor-pointer border ${
                  isActive
                    ? "bg-surface text-ink border-line-strong shadow-[var(--gp-shadow-sm)] font-semibold"
                    : "text-ink-muted hover:text-ink border-transparent font-medium"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-ink" : ""}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: OVERVIEW */}
        {workspaceTab === "overview" && (
          <div className="space-y-6">
            {/* Quick Hero Banner Card */}
            <GpCard
              theme="surface"
              shadow="default"
              rounded="2xl"
              className="gsap-reveal p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium uppercase tracking-wider bg-indigo-soft text-indigo-ink border border-indigo-line">
                      <Sparkles className="w-3.5 h-3.5" />
                      DSA Readiness Score
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-mono font-medium">
                      25% Weight
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-5xl sm:text-6xl font-heading font-bold text-ink tracking-tight">
                      {totalSolvedCount > 0
                        ? Math.min(100, Math.round((totalSolvedCount / 150) * 100))
                        : 0}
                    </span>
                    <span className="text-xl font-heading font-semibold text-ink-subtle">/ 100</span>

                    <div className="hidden sm:flex flex-col text-xs text-ink-muted pl-4 border-l border-line space-y-1 font-mono">
                      <div>
                        Target Benchmark: <span className="font-semibold text-ink">85 / 100</span>
                      </div>
                      <div>
                        Status: <span className="font-semibold text-emerald-ink bg-emerald-soft px-2 py-0.5 rounded border border-emerald-line">
                          {totalSolvedCount >= 120 ? "Competitive" : "In Progress"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-ink-muted max-w-xl leading-relaxed font-sans">
                    Evaluated across Arrays, Trees, Dynamic Programming, and Graph algorithms with automated testcase evaluation.
                  </p>
                </div>

                {/* Score vs Target Box */}
                <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-1 gap-3 bg-surface-2 border border-line p-4 rounded-xl shrink-0 text-xs font-mono">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6">
                    <span className="text-ink-subtle font-medium uppercase text-[10px]">Total Solved</span>
                    <span className="font-heading font-semibold text-ink text-sm">
                      {totalSolvedCount} / {stats.total || "2,800+"}
                    </span>
                  </div>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6 border-l lg:border-l-0 lg:border-t border-line pl-3 lg:pl-0 lg:pt-2">
                    <span className="text-ink-subtle font-medium uppercase text-[10px]">Target</span>
                    <span className="font-heading font-semibold text-ink text-sm">150 Problems</span>
                  </div>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6 border-l lg:border-l-0 lg:border-t border-line pl-3 lg:pl-0 lg:pt-2">
                    <span className="text-ink-subtle font-medium uppercase text-[10px]">Acceptance</span>
                    <span className="font-heading font-semibold text-emerald-ink text-sm">
                      {leetcodeProfile?.acceptanceRate ? `${leetcodeProfile.acceptanceRate}%` : totalSolvedCount > 0 ? "100%" : "Unassessed"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2 pt-4 border-t border-line">
                <div className="flex justify-between text-xs font-mono font-medium text-ink-muted">
                  <span>Solved: {totalSolvedCount} problems</span>
                  <span>Target Benchmark: 150 problems</span>
                </div>
                <div className="relative w-full bg-surface-2 rounded-full h-2.5 overflow-hidden border border-line">
                  <div
                    className="h-full rounded-full bg-indigo-accent transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(8, (totalSolvedCount / 150) * 100))}%` }}
                  />
                </div>
              </div>
            </GpCard>

            {/* 4 Bento Stat Cards with Semantic Accents */}
            <section className="gsap-reveal grid grid-cols-2 md:grid-cols-4 gap-4">
              <GpCard
                theme="surface"
                className="p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">Total Solved</div>
                  <div className="text-xl font-heading font-bold text-ink flex items-baseline gap-1 mt-0.5">
                    <span>{totalSolvedCount}</span>
                    <span className="text-xs font-normal text-ink-subtle">/ {stats.total}</span>
                  </div>
                </div>
              </GpCard>

              <GpCard
                theme="surface"
                className="p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink font-mono font-bold text-sm shrink-0">
                  E
                </div>
                <div>
                  <div className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">Easy Solved</div>
                  <div className="text-xl font-heading font-bold text-ink flex items-baseline gap-1 mt-0.5">
                    <span>{solvedEasy}</span>
                    <span className="text-xs font-normal text-ink-subtle">/ {stats.easy}</span>
                  </div>
                </div>
              </GpCard>

              <GpCard
                theme="surface"
                className="p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink font-mono font-bold text-sm shrink-0">
                  M
                </div>
                <div>
                  <div className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">Medium Solved</div>
                  <div className="text-xl font-heading font-bold text-ink flex items-baseline gap-1 mt-0.5">
                    <span>{solvedMed}</span>
                    <span className="text-xs font-normal text-ink-subtle">/ {stats.medium}</span>
                  </div>
                </div>
              </GpCard>

              <GpCard
                theme="surface"
                className="p-4 sm:p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-coral-soft border border-coral-line flex items-center justify-center text-coral-ink font-mono font-bold text-sm shrink-0">
                  H
                </div>
                <div>
                  <div className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">Hard Solved</div>
                  <div className="text-xl font-heading font-bold text-ink flex items-baseline gap-1 mt-0.5">
                    <span>{solvedHard}</span>
                    <span className="text-xs font-normal text-ink-subtle">/ {stats.hard}</span>
                  </div>
                </div>
              </GpCard>
            </section>

            {/* Quick Action Matrix Grid */}
            <section className="gsap-reveal grid grid-cols-1 md:grid-cols-2 gap-4">
              <GpCard
                theme="surface"
                hoverEffect={true}
                onClick={() => handleTabChange("practice")}
                className="p-5 sm:p-6 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <h4 className="font-heading font-semibold text-sm text-ink">
                      Problem Catalog
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed font-sans">
                  Browse catalog with difficulty filters, curated tracks, and interactive editor.
                </p>
              </GpCard>

              <GpCard
                theme="surface"
                hoverEffect={true}
                onClick={() => handleTabChange("submissions")}
                className="p-5 sm:p-6 space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                      <Activity className="w-4 h-4" />
                    </div>
                    <h4 className="font-heading font-semibold text-sm text-ink">
                      LeetCode Analysis
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed font-sans">
                  Deep-dive into acceptance accuracy, topic mastery, and active practice streaks.
                </p>
              </GpCard>
            </section>
          </div>
        )}

        {/* TAB 2: PROBLEM CATALOG (PRACTICE) */}
        {workspaceTab === "practice" && (
          <div className="space-y-6">
            {/* Curated Track Tabs */}
            <div className="gsap-reveal flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CURATED_LISTS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeCuratedTrack === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveCuratedTrack(tab.id);
                      setPage(1);
                      if (tab.id !== "all") setSelectedTag("all");
                    }}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-sans transition-all border shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-cta text-cta-fg border-transparent font-semibold shadow-[var(--gp-shadow-sm)]"
                        : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink hover:border-line-strong font-medium"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Filter and Search Bar Card */}
            <GpCard
              theme="surface"
              shadow="default"
              rounded="2xl"
              className="gsap-reveal p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-subtle" />
                  <input
                    type="text"
                    placeholder="Search problem title, tags, or ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2 bg-surface-2 border border-line rounded-lg text-xs font-sans text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
                  />
                </div>

                {/* Difficulty Buttons */}
                <div className="flex items-center gap-1 p-1 bg-surface-2 border border-line rounded-lg">
                  {["all", "Easy", "Medium", "Hard"].map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        setSelectedDifficulty(d.toLowerCase());
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-sans transition-all cursor-pointer border ${
                        selectedDifficulty === d.toLowerCase()
                          ? "bg-surface text-ink border-line-strong shadow-[var(--gp-shadow-sm)] font-semibold"
                          : "text-ink-muted hover:text-ink border-transparent font-medium"
                      }`}
                    >
                      {d === "all" ? "All Levels" : d}
                    </button>
                  ))}
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-2">
                  <select
                    value={`${sortBy}-${sortOrder}`}
                    onChange={(e) => {
                      const [sb, so] = e.target.value.split("-");
                      setSortBy(sb);
                      setSortOrder(so);
                    }}
                    className="px-3 py-2 bg-surface-2 border border-line rounded-lg text-xs font-medium font-sans text-ink focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="question_id-asc" className="bg-surface text-ink">Sort: ID (Ascending)</option>
                    <option value="question_id-desc" className="bg-surface text-ink">Sort: ID (Descending)</option>
                    <option value="difficulty-asc" className="bg-surface text-ink">Sort: Difficulty (Easy → Hard)</option>
                    <option value="difficulty-desc" className="bg-surface text-ink">Sort: Difficulty (Hard → Easy)</option>
                    <option value="title-asc" className="bg-surface text-ink">Sort: Title (A → Z)</option>
                  </select>
                </div>
              </div>

              {/* Topic Tag Chips */}
              {tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-line">
                  <span className="text-xs font-mono font-medium text-ink-muted flex items-center gap-1 mr-1">
                    <Filter className="w-3.5 h-3.5" /> Topics:
                  </span>
                  <button
                    onClick={() => {
                      setSelectedTag("all");
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-sans border transition-all cursor-pointer ${
                      selectedTag === "all"
                        ? "bg-indigo-soft text-indigo-ink border-indigo-line font-semibold"
                        : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                    }`}
                  >
                    All Topics
                  </button>
                  {tags.map(({ tag, count }) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSelectedTag(selectedTag === tag ? "all" : tag);
                        setPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs font-sans border flex items-center gap-1.5 transition-all cursor-pointer ${
                        selectedTag === tag
                          ? "bg-indigo-soft text-indigo-ink border-indigo-line font-semibold"
                          : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                      }`}
                    >
                      <span>{tag}</span>
                      <span className="text-[10px] font-mono opacity-75">({count})</span>
                    </button>
                  ))}
                </div>
              )}
            </GpCard>

            {/* Problems List Table Bento Card */}
            <GpCard
              theme="surface"
              shadow="default"
              rounded="2xl"
              className="gsap-reveal overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 sm:p-5 bg-surface-2/60 border-b border-line flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm font-heading font-semibold text-ink flex items-center gap-2">
                  <span>Problem Catalog</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface text-xs font-mono font-medium text-ink-muted border border-line">
                    Showing {problems.length} of {totalCount}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <span className="text-[11px] font-mono">Per page:</span>
                  {[20, 50, 100].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        setPageSize(sz);
                        setPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                        pageSize === sz
                          ? "bg-cta text-cta-fg border-transparent font-semibold"
                          : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="p-16 text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-mono font-medium text-ink-muted">Loading problem catalog...</p>
                </div>
              ) : error ? (
                <div className="p-12 text-center space-y-3">
                  <p className="text-coral-ink text-xs font-mono font-medium">{error}</p>
                  <GpButton
                    onClick={() => setPage(page)}
                    variant="secondary"
                    size="sm"
                    icon={false}
                  >
                    Retry
                  </GpButton>
                </div>
              ) : problems.length === 0 ? (
                <div className="p-16 text-center space-y-3">
                  <Code2 className="w-10 h-10 text-ink-subtle mx-auto" />
                  <h3 className="text-sm font-heading font-semibold text-ink">No matching problems found</h3>
                  <p className="text-xs text-ink-muted font-sans">Adjust your search query, difficulty, or tag filters.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-line text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider bg-surface-2/50">
                        <th className="py-3.5 px-4 w-14 text-center">Status</th>
                        <th className="py-3.5 px-4 w-16">#</th>
                        <th className="py-3.5 px-4">Title</th>
                        <th className="py-3.5 px-4 w-28">Difficulty</th>
                        <th className="py-3.5 px-4 hidden md:table-cell">Topics</th>
                        <th className="py-3.5 px-4 w-28 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line text-xs">
                      {problems.map((prob) => {
                        const isSolved = !!solvedMap[prob.task_id];
                        return (
                          <tr
                            key={prob.id}
                            className="hover:bg-surface-hover transition-colors group cursor-pointer"
                            onClick={() => navigate(`/app/coding/${prob.task_id}`)}
                          >
                            <td className="py-3.5 px-4 text-center">
                              {isSolved ? (
                                <div className="inline-flex items-center justify-center text-emerald-ink bg-emerald-soft border border-emerald-line rounded-full p-0.5" title="Solved">
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                              ) : (
                                <div className="inline-flex items-center justify-center text-ink-subtle">
                                  <Circle className="w-3.5 h-3.5" />
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 font-mono font-medium text-xs text-ink-muted">
                              {prob.question_id}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="space-y-0.5">
                                <Link
                                  to={`/app/coding/${prob.task_id}`}
                                  className="font-semibold text-ink group-hover:text-indigo-ink transition-colors flex items-center gap-2 text-sm"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <span>{prob.title}</span>
                                </Link>
                                {prob.preview && (
                                  <p className="text-xs text-ink-muted line-clamp-1 max-w-xl font-sans">
                                    {prob.preview}
                                  </p>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <GpBadge
                                theme={getDifficultyBadgeTheme(prob.difficulty)}
                                size="sm"
                              >
                                {prob.difficulty}
                              </GpBadge>
                            </td>

                            <td className="py-3.5 px-4 hidden md:table-cell">
                              <div className="flex flex-wrap gap-1.5 max-w-md">
                                {prob.tags?.slice(0, 3).map((t) => (
                                  <span
                                    key={t}
                                    className="px-2 py-0.5 bg-surface-2 text-ink-muted rounded-md text-[10px] font-mono font-medium border border-line"
                                  >
                                    {t}
                                  </span>
                                ))}
                                {prob.tags?.length > 3 && (
                                  <span className="px-1.5 py-0.5 text-ink-subtle text-[10px] font-mono">
                                    +{prob.tags.length - 3}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <Link
                                to={`/app/coding/${prob.task_id}`}
                                onClick={(e) => e.stopPropagation()}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold font-sans border transition-colors ${
                                  isSolved
                                    ? "bg-emerald-soft text-emerald-ink border-emerald-line hover:bg-emerald-accent/20"
                                    : "bg-indigo-soft text-indigo-ink border-indigo-line hover:bg-indigo-accent/20"
                                }`}
                              >
                                <span>{isSolved ? "Review" : "Solve"}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Footer */}
              <div className="p-4 border-t border-line bg-surface-2/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-ink-muted">
                <div>
                  Page <span className="text-ink font-semibold">{page}</span> of{" "}
                  <span className="text-ink font-semibold">{totalPages}</span> ({totalCount} total problems)
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1 || loading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface border border-line hover:bg-surface-hover hover:border-line-strong disabled:opacity-40 disabled:cursor-not-allowed text-ink transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      let pageNum =
                        page <= 3
                          ? i + 1
                          : page >= totalPages - 2
                          ? totalPages - 4 + i
                          : page - 2 + i;
                      if (pageNum < 1 || pageNum > totalPages) return null;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-8 h-8 rounded-lg font-mono text-xs border transition-colors cursor-pointer ${
                            page === pageNum
                              ? "bg-cta text-cta-fg border-transparent font-semibold"
                              : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages || loading}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface border border-line hover:bg-surface-hover hover:border-line-strong disabled:opacity-40 disabled:cursor-not-allowed text-ink transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </GpCard>
          </div>
        )}

        {/* TAB 3: SUBMISSIONS & LEETCODE ANALYTICS */}
        {workspaceTab === "submissions" && (
          <section className="gsap-reveal space-y-6">
            <LeetCodeConnectCard
              onProfileUpdate={(p) => {
                setLeetcodeProfile(p);
              }}
            />
          </section>
        )}

      </div>
    </main>
  );
}
