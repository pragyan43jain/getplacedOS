import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  CheckCircle2,
  Circle,
  BookOpen,
  Play,
  Terminal,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Filter,
  Sparkles,
  Layers,
  Zap,
  Target,
  Trophy,
  BarChart3,
  Bookmark,
  Share2,
  Code2
} from "lucide-react";
import { sheetsService } from "@/services/sheetsService";
import SheetArticleModal from "./SheetArticleModal";
import SheetVideoModal from "./SheetVideoModal";
import GpBadge from "@/components/gp/GpBadge";

export default function SheetViewer({ sheetId, onBack }) {
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [onlyRunnable, setOnlyRunnable] = useState(false);

  // Section accordions
  const [expandedSections, setExpandedSections] = useState({});

  // Modals
  const [activeArticleSlug, setActiveArticleSlug] = useState(null);
  const [videoModal, setVideoModal] = useState({ isOpen: false, url: "", title: "" });

  // Solved and bookmark state tracking
  const [solvedMap, setSolvedMap] = useState(() => sheetsService.getSolvedMap());
  const [bookmarksMap, setBookmarksMap] = useState(() => sheetsService.getBookmarks());

  // Listen for progress & bookmark updates and sync from cloud
  useEffect(() => {
    sheetsService.fetchProgressFromCloud();

    const handleProgressUpdate = (e) => {
      setSolvedMap(e.detail || sheetsService.getSolvedMap());
    };
    const handleBookmarksUpdate = (e) => {
      setBookmarksMap(e.detail || sheetsService.getBookmarks());
    };
    window.addEventListener("getplaced_sheet_progress_updated", handleProgressUpdate);
    window.addEventListener("getplaced_sheet_bookmarks_updated", handleBookmarksUpdate);
    return () => {
      window.removeEventListener("getplaced_sheet_progress_updated", handleProgressUpdate);
      window.removeEventListener("getplaced_sheet_bookmarks_updated", handleBookmarksUpdate);
    };
  }, []);

  // Fetch sheet details
  useEffect(() => {
    if (!sheetId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    sheetsService
      .getSheetDetails(sheetId)
      .then((data) => {
        if (isMounted) {
          setSheet(data);
          // Expand all sections by default
          const exp = {};
          data.sections?.forEach((sec, idx) => {
            exp[sec.section_id || `sec-${idx}`] = true;
          });
          setExpandedSections(exp);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.detail || "Failed to load sheet details.");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [sheetId]);

  const toggleSection = (secId) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId],
    }));
  };

  const handleToggleSolved = (problem) => {
    const key = problem.problem_name || problem.problem_id;
    sheetsService.toggleProblemSolved(key, {
      ...problem,
      sheet_id: sheetId,
    });
    setSolvedMap(sheetsService.getSolvedMap());
  };

  const handleToggleBookmark = (problem) => {
    const key = problem.problem_name || problem.problem_id;
    sheetsService.toggleBookmark(key, {
      ...problem,
      sheet_id: sheetId,
    });
    setBookmarksMap(sheetsService.getBookmarks());
  };

  // Calculate solved counts for this sheet
  const { totalInSheet, solvedInSheet, solvedPct } = useMemo(() => {
    if (!sheet || !sheet.sections) return { totalInSheet: 0, solvedInSheet: 0, solvedPct: 0 };

    let total = 0;
    let solved = 0;

    sheet.sections.forEach((sec) => {
      const probs = [];
      if (sec.subcategories) {
        sec.subcategories.forEach((sub) => probs.push(...(sub.problems || [])));
      } else if (sec.problems) {
        probs.push(...sec.problems);
      }

      probs.forEach((p) => {
        total++;
        const key = p.problem_name || p.problem_id;
        if (solvedMap[key]) solved++;
      });
    });

    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { totalInSheet: total, solvedInSheet: solved, solvedPct: pct };
  }, [sheet, solvedMap]);

  // Filter sections & problems
  const filteredSections = useMemo(() => {
    if (!sheet || !sheet.sections) return [];

    const q = searchQuery.toLowerCase().trim();

    return sheet.sections
      .map((sec) => {
        if (sec.subcategories) {
          const filteredSubcats = sec.subcategories
            .map((sub) => {
              const matchedProbs = (sub.problems || []).filter((p) => {
                const key = p.problem_name || p.problem_id;
                const isSolved = !!solvedMap[key];
                const isBookmarked = !!bookmarksMap[key];

                if (q && !p.problem_name.toLowerCase().includes(q)) return false;
                if (difficultyFilter !== "all" && p.difficulty?.toLowerCase() !== difficultyFilter.toLowerCase())
                  return false;
                if (statusFilter === "solved" && !isSolved) return false;
                if (statusFilter === "unsolved" && isSolved) return false;
                if (statusFilter === "bookmarked" && !isBookmarked) return false;
                if (onlyRunnable && !p.is_ide_runnable) return false;

                return true;
              });

              return {
                ...sub,
                problems: matchedProbs,
              };
            })
            .filter((sub) => sub.problems.length > 0);

          return {
            ...sec,
            subcategories: filteredSubcats,
            visibleCount: filteredSubcats.reduce((sum, s) => sum + s.problems.length, 0),
          };
        } else if (sec.problems) {
          const matchedProbs = (sec.problems || []).filter((p) => {
            const key = p.problem_name || p.problem_id;
            const isSolved = !!solvedMap[key];
            const isBookmarked = !!bookmarksMap[key];

            if (q && !p.problem_name.toLowerCase().includes(q)) return false;
            if (difficultyFilter !== "all" && p.difficulty?.toLowerCase() !== difficultyFilter.toLowerCase())
              return false;
            if (statusFilter === "solved" && !isSolved) return false;
            if (statusFilter === "unsolved" && isSolved) return false;
            if (statusFilter === "bookmarked" && !isBookmarked) return false;
            if (onlyRunnable && !p.is_ide_runnable) return false;

            return true;
          });

          return {
            ...sec,
            problems: matchedProbs,
            visibleCount: matchedProbs.length,
          };
        }
        return sec;
      })
      .filter((sec) => sec.visibleCount > 0);
  }, [sheet, searchQuery, difficultyFilter, statusFilter, onlyRunnable, solvedMap, bookmarksMap]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-accent border-t-transparent animate-spin" />
        <p className="text-xs font-mono font-medium text-ink-muted">Loading curriculum...</p>
      </div>
    );
  }

  if (error || !sheet) {
    return (
      <div className="py-20 text-center space-y-4 bg-surface border border-line rounded-2xl p-8">
        <h3 className="text-lg font-heading font-bold text-ink">Sheet Not Found</h3>
        <p className="text-xs text-ink-muted">{error || "Could not retrieve curriculum data."}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-mono font-semibold transition-colors cursor-pointer"
        >
          Return to Curricula Hub
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Navigation & Meta */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono font-medium text-ink bg-surface border border-line hover:border-line-strong hover:bg-surface-hover px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sheets</span>
        </button>

        {sheet.original_url && (
          <a
            href={sheet.original_url}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono font-medium text-ink-muted hover:text-indigo-ink transition-colors flex items-center gap-1.5 bg-surface-2 border border-line hover:border-line-strong px-3 py-1.5 rounded-lg"
          >
            <span>takeuforward.org</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Main Banner Card */}
      <div className="p-6 md:p-7 rounded-2xl bg-surface border border-line relative overflow-hidden space-y-6">
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono uppercase font-semibold px-2.5 py-0.5 rounded-full bg-indigo-soft text-indigo-ink border border-indigo-line">
                  {sheet.category_title || "DSA Sheet"}
                </span>
                <span className="text-[11px] font-mono font-medium text-ink-muted">
                  {sheet.total_sections} Sections · {sheet.total_problems} Problems & Lessons
                </span>
                {sheet.ide_runnable_count > 0 && (
                  <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line flex items-center gap-1">
                    <Terminal className="w-3 h-3" /> {sheet.ide_runnable_count} IDE Sandbox
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight leading-tight">
                {sheet.title}
              </h1>

              {sheet.description && (
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">{sheet.description}</p>
              )}
            </div>

            {/* Overall Completion Gauge Card */}
            <div className="p-5 rounded-xl bg-surface-2 border border-line shrink-0 min-w-[220px] space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-medium text-ink-muted">
                <span>Completion</span>
                <span className="font-heading font-bold text-sm text-ink">{solvedPct}%</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-surface border border-line overflow-hidden">
                <div
                  className="h-full bg-indigo-accent transition-all duration-500 rounded-full"
                  style={{ width: `${solvedPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                <span>{solvedInSheet} Solved</span>
                <span>{totalInSheet - solvedInSheet} Remaining</span>
              </div>
            </div>
          </div>

          {/* Difficulty Statistics Breakdown */}
          <div className="flex items-center gap-2.5 flex-wrap pt-3 border-t border-line text-xs font-mono">
            <span className="text-ink-muted font-medium">Difficulty Breakdown:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-medium">
              Easy: {sheet.difficulty_breakdown?.easy || 0}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-medium">
              Medium: {sheet.difficulty_breakdown?.medium || 0}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-coral-soft text-coral-ink border border-coral-line font-medium">
              Hard: {sheet.difficulty_breakdown?.hard || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-surface p-4 rounded-xl border border-line">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search problems in this sheet (e.g., Two Sum, DP, Subarray, Tree)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-2 border border-line rounded-lg pl-10 pr-4 py-2 text-xs font-sans text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Difficulty filter */}
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="bg-surface-2 border border-line text-xs font-mono font-medium text-ink rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-accent cursor-pointer"
          >
            <option value="all" className="bg-surface text-ink">All Difficulties</option>
            <option value="easy" className="bg-surface text-ink">Easy Only</option>
            <option value="medium" className="bg-surface text-ink">Medium Only</option>
            <option value="hard" className="bg-surface text-ink">Hard Only</option>
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-2 border border-line text-xs font-mono font-medium text-ink rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-accent cursor-pointer"
          >
            <option value="all" className="bg-surface text-ink">All Status</option>
            <option value="solved" className="bg-surface text-ink">Solved Only</option>
            <option value="unsolved" className="bg-surface text-ink">Unsolved Only</option>
            <option value="bookmarked" className="bg-surface text-ink">Bookmarked Only</option>
          </select>

          {/* Only Runnable toggle */}
          <button
            type="button"
            onClick={() => setOnlyRunnable(!onlyRunnable)}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
              onlyRunnable
                ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                : "bg-surface-2 text-ink-muted border-line hover:text-ink hover:bg-surface-hover"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>IDE Sandbox</span>
          </button>
        </div>
      </div>

      {/* Hierarchical Sections Accordions */}
      <div className="space-y-4">
        {filteredSections.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-surface border border-line space-y-3">
            <div className="w-11 h-11 rounded-xl bg-surface-2 border border-line text-ink-muted flex items-center justify-center mx-auto">
              <Filter className="w-5 h-5" />
            </div>
            <h4 className="text-base font-heading font-semibold text-ink">No Matching Problems</h4>
            <p className="text-xs text-ink-muted">Try clearing filters or search query to view all problems.</p>
          </div>
        ) : (
          filteredSections.map((sec, secIdx) => {
            const secKey = sec.section_id || `sec-${secIdx}`;
            const isExpanded = expandedSections[secKey] !== false;

            return (
              <div
                key={secKey}
                className="rounded-2xl bg-surface border border-line overflow-hidden transition-all"
              >
                {/* Section Header Trigger */}
                <button
                  type="button"
                  onClick={() => toggleSection(secKey)}
                  className={`w-full flex items-center justify-between p-4 sm:p-5 text-left bg-surface-2/60 hover:bg-surface-hover transition-colors cursor-pointer ${
                    isExpanded ? "border-b border-line" : ""
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    <span className="w-7 h-7 rounded-lg bg-surface border border-line flex items-center justify-center text-xs font-mono font-semibold text-ink shrink-0">
                      {secIdx + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-heading font-semibold text-ink truncate">{sec.section_name}</h3>
                      <span className="text-[11px] font-mono text-ink-muted">
                        {sec.visibleCount} problem{sec.visibleCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-7 h-7 rounded-lg bg-surface border border-line flex items-center justify-center text-ink-muted">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </div>
                  </div>
                </button>

                {/* Section Content */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-4 bg-surface">
                    {/* Render with subcategories */}
                    {sec.subcategories ? (
                      sec.subcategories.map((subcat, subIdx) => (
                        <div key={subcat.subcategory_id || `sub-${subIdx}`} className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-ink px-1 pt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-accent shrink-0" />
                            <span>{subcat.subcategory_name}</span>
                            <span className="text-[10px] text-ink-subtle font-normal">({subcat.problems.length})</span>
                          </div>

                          <div className="divide-y divide-line rounded-xl border border-line overflow-hidden bg-surface">
                            {subcat.problems.map((prob) => (
                              <ProblemRowItem
                                key={prob.problem_id || prob.problem_name}
                                problem={prob}
                                isSolved={!!solvedMap[prob.problem_name || prob.problem_id]}
                                isBookmarked={!!bookmarksMap[prob.problem_name || prob.problem_id]}
                                onToggleSolved={() => handleToggleSolved(prob)}
                                onToggleBookmark={() => handleToggleBookmark(prob)}
                                onOpenArticle={() => setActiveArticleSlug(prob.article_slug || prob.problem_name)}
                                onOpenVideo={(url) =>
                                   setVideoModal({ isOpen: true, url, title: prob.problem_name })
                                }
                              />
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      /* Direct problems without subcategories */
                      <div className="divide-y divide-line rounded-xl border border-line overflow-hidden bg-surface">
                        {sec.problems.map((prob) => (
                          <ProblemRowItem
                            key={prob.problem_id || prob.problem_name}
                            problem={prob}
                            isSolved={!!solvedMap[prob.problem_name || prob.problem_id]}
                            isBookmarked={!!bookmarksMap[prob.problem_name || prob.problem_id]}
                            onToggleSolved={() => handleToggleSolved(prob)}
                            onToggleBookmark={() => handleToggleBookmark(prob)}
                            onOpenArticle={() => setActiveArticleSlug(prob.article_slug || prob.problem_name)}
                            onOpenVideo={(url) =>
                              setVideoModal({ isOpen: true, url, title: prob.problem_name })
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Article Tutorial Modal */}
      {activeArticleSlug && (
        <SheetArticleModal
          slugOrId={activeArticleSlug}
          onClose={() => setActiveArticleSlug(null)}
          onOpenVideo={(url, title) => {
            setActiveArticleSlug(null);
            setVideoModal({ isOpen: true, url, title });
          }}
        />
      )}

      {/* Video Solution Modal */}
      {videoModal.isOpen && (
        <SheetVideoModal
          videoUrl={videoModal.url}
          title={videoModal.title}
          onClose={() => setVideoModal({ isOpen: false, url: "", title: "" })}
        />
      )}
    </div>
  );
}

// Single Problem Row Component
function ProblemRowItem({
  problem,
  isSolved,
  isBookmarked,
  onToggleSolved,
  onToggleBookmark,
  onOpenArticle,
  onOpenVideo,
}) {
  const diffLower = (problem.difficulty || "").toLowerCase();
  const diffBadgeStyle =
    diffLower === "easy"
      ? "bg-emerald-soft text-emerald-ink border border-emerald-line"
      : diffLower === "medium"
      ? "bg-amber-soft text-amber-ink border border-amber-line"
      : "bg-coral-soft text-coral-ink border border-coral-line";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 hover:bg-surface-hover transition-colors">
      {/* Left: Checkmark & Title */}
      <div className="flex items-center gap-3 min-w-0 pr-2">
        <button
          type="button"
          onClick={onToggleSolved}
          className="shrink-0 cursor-pointer p-0.5 rounded-lg transition-transform hover:scale-105 active:scale-95"
          title={isSolved ? "Mark as unsolved" : "Mark as completed"}
        >
          {isSolved ? (
            <div className="w-5 h-5 bg-emerald-soft border border-emerald-line rounded-md flex items-center justify-center text-emerald-ink">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          ) : (
            <div className="w-5 h-5 bg-surface-2 border border-line rounded-md flex items-center justify-center text-ink-subtle hover:text-ink">
              <Circle className="w-3.5 h-3.5" />
            </div>
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs sm:text-sm tracking-tight ${
                isSolved ? "text-ink-subtle line-through font-sans font-medium" : "text-ink font-sans font-semibold"
              }`}
            >
              {problem.problem_name}
            </span>

            <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full ${diffBadgeStyle}`}>
              {problem.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 flex-wrap">
        {/* Bookmark Toggle Button */}
        <button
          type="button"
          onClick={onToggleBookmark}
          className={`inline-flex items-center gap-1 p-2 rounded-lg border transition-colors cursor-pointer ${
            isBookmarked
              ? "bg-amber-soft text-amber-ink border-amber-line"
              : "bg-surface-2 text-ink-subtle border-line hover:text-ink hover:bg-surface-hover"
          }`}
          title={isBookmarked ? "Remove bookmark" : "Bookmark problem"}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} />
        </button>

        {/* Article Tutorial Reader Button */}
        {problem.has_article && (
          <button
            type="button"
            onClick={onOpenArticle}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink text-xs font-mono font-medium border border-indigo-line transition-colors cursor-pointer"
            title="Read complete offline tutorial & code snippets"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tutorial</span>
          </button>
        )}

        {/* Video Solution Button */}
        {problem.youtube_url && (
          <button
            type="button"
            onClick={() => onOpenVideo(problem.youtube_url)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-coral-soft hover:bg-coral-accent/20 text-coral-ink text-xs font-mono font-medium border border-coral-line transition-colors cursor-pointer"
            title="Watch video lecture"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Video</span>
          </button>
        )}

        {/* Solve in Live IDE Button */}
        {problem.is_ide_runnable && problem.leetcode_slug ? (
          <Link
            to={`/app/coding/${problem.leetcode_slug}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-mono font-semibold transition-colors"
            title="Open in getPlaced live Monaco IDE & sandbox runner"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Solve</span>
          </Link>
        ) : problem.leetcode_url ? (
          <a
            href={problem.leetcode_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink text-xs font-mono font-medium border border-line hover:border-line-strong transition-colors"
            title="Open problem on LeetCode"
          >
            <span>LeetCode</span>
            <ExternalLink className="w-3 h-3 text-ink-subtle" />
          </a>
        ) : problem.practice_url ? (
          <a
            href={problem.practice_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink text-xs font-mono font-medium border border-line hover:border-line-strong transition-colors"
          >
            <span>Practice</span>
            <ExternalLink className="w-3 h-3 text-ink-subtle" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
