import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  BookOpen,
} from "lucide-react";

export default function TopicSkillCard({ topic, targetCompany = "", targetJobRole = "" }) {
  const [expanded, setExpanded] = useState(false);

  const getCategoryBadgeClass = (category) => {
    switch (category?.toLowerCase()) {
      case "core":
      case "graphs":
        return "bg-indigo-soft text-indigo-ink border-indigo-line";
      case "searching":
      case "algorithms":
      case "trees":
        return "bg-emerald-soft text-emerald-ink border-emerald-line";
      case "linked structures":
        return "bg-blue-soft text-blue-ink border-blue-line";
      case "dynamic programming":
        return "bg-amber-soft text-amber-ink border-amber-line";
      case "advanced":
        return "bg-coral-soft text-coral-ink border-coral-line";
      default:
        return "bg-surface-2 text-ink-muted border-line";
    }
  };

  const getGapBadge = () => {
    if (
      topic.dataAvailability === "not_available" ||
      typeof topic.currentLevel !== "number" ||
      isNaN(topic.currentLevel)
    ) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-surface-2 text-ink-subtle border border-line font-mono font-medium">
          Unassessed
        </span>
      );
    }

    if (typeof topic.gap !== "number" || isNaN(topic.gap)) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-soft text-blue-ink border border-blue-line font-mono font-medium">
          Assessed
        </span>
      );
    }

    if (topic.gap > 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-mono font-medium">
          <CheckCircle2 className="w-3 h-3" />
          +{topic.gap.toFixed(1)} Above Bar
        </span>
      );
    }

    if (topic.gap === 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-mono font-medium">
          <CheckCircle2 className="w-3 h-3" />
          Meets Bar
        </span>
      );
    }

    if (topic.gap > -2.0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-mono font-medium">
          <AlertTriangle className="w-3 h-3" />
          {topic.gap.toFixed(1)} Needs Imp.
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-coral-soft text-coral-ink border border-coral-line font-mono font-medium">
        <AlertCircle className="w-3 h-3" />
        {topic.gap.toFixed(1)} Major Gap
      </span>
    );
  };

  const getConfidenceBadge = () => {
    const conf = topic.confidence || 0;
    if (conf >= 80) {
      return (
        <span className="text-[10px] text-emerald-ink font-mono font-medium flex items-center gap-1 bg-emerald-soft border border-emerald-line px-2 py-0.5 rounded-full">
          <ShieldCheck className="w-3 h-3" />
          {conf}% High
        </span>
      );
    }
    if (conf >= 40) {
      return (
        <span className="text-[10px] text-blue-ink font-mono font-medium flex items-center gap-1 bg-blue-soft border border-blue-line px-2 py-0.5 rounded-full">
          <Sparkles className="w-3 h-3" />
          {conf}% Mod
        </span>
      );
    }
    if (conf > 0) {
      return (
        <span className="text-[10px] text-amber-ink font-mono font-medium flex items-center gap-1 bg-amber-soft border border-amber-line px-2 py-0.5 rounded-full">
          <HelpCircle className="w-3 h-3" />
          {conf}% Prelim
        </span>
      );
    }
    return <span className="text-[10px] text-ink-subtle font-mono">0% No Data</span>;
  };

  const totalSolved = topic.problemsSolved?.total || 0;
  const easySolved = topic.problemsSolved?.easy || 0;
  const medSolved = topic.problemsSolved?.medium || 0;
  const hardSolved = topic.problemsSolved?.hard || 0;

  return (
    <div
      className={`rounded-xl border transition-all duration-150 bg-surface ${
        expanded
          ? "border-line-strong shadow-[var(--gp-shadow-md)]"
          : "border-line hover:border-line-strong"
      }`}
    >
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-md border font-mono font-medium ${getCategoryBadgeClass(
                  topic.category
                )}`}
              >
                {topic.category}
              </span>

              {topic.importance === "Required" && (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-soft text-amber-ink border border-amber-line font-mono font-medium">
                  Required
                </span>
              )}
            </div>

            <h3 className="text-sm font-heading font-semibold text-ink tracking-tight truncate">
              {topic.name}
            </h3>
          </div>

          <div className="shrink-0">{getGapBadge()}</div>
        </div>

        {/* Level and Target Comparison */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-ink-subtle text-[11px]">Level:</span>
              <span className="font-semibold text-ink">
                {typeof topic.currentLevel === "number" && !isNaN(topic.currentLevel)
                  ? `${topic.currentLevel.toFixed(1)} / 10`
                  : "—"}
              </span>
            </div>

            {typeof topic.requiredLevel === "number" && !isNaN(topic.requiredLevel) ? (
              <div className="text-ink-subtle text-[11px]">
                Target: <span className="text-ink font-semibold">{topic.requiredLevel.toFixed(1)}</span>
              </div>
            ) : (
              <span className="text-ink-subtle text-[11px]">No target</span>
            )}
          </div>

          {/* Slim Dual Bar */}
          <div className="relative w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
            {topic.requiredLevel !== null && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                style={{ left: `${Math.min(100, topic.requiredLevel * 10)}%` }}
                title={`Target Benchmark: ${topic.requiredLevel}/10`}
              />
            )}
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                topic.currentLevel !== null &&
                topic.requiredLevel !== null &&
                topic.currentLevel >= topic.requiredLevel
                  ? "bg-emerald-accent"
                  : "bg-indigo-accent"
              }`}
              style={{
                width: `${
                  topic.currentLevel !== null
                    ? Math.min(100, Math.max(0, topic.currentLevel * 10))
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Metrics Row */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-line text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="text-ink font-medium">{totalSolved} solved</span>
            {totalSolved > 0 && (
              <span className="text-ink-subtle text-[10px]">
                ({medSolved}M · {hardSolved}H · {easySolved}E)
              </span>
            )}
          </div>

          <div className="shrink-0">{getConfidenceBadge()}</div>
        </div>

        {/* Expand / Collapse Button */}
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full pt-1 text-[11px] font-mono font-medium text-ink-muted hover:text-indigo-ink flex items-center justify-center gap-1 transition-colors cursor-pointer"
        >
          <span>{expanded ? "Hide Evidence & Patterns" : "View Evidence & Patterns"}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Accordion Panel */}
      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3.5 border-t border-line bg-surface-2/50 rounded-b-xl space-y-3.5 text-xs text-ink">
          {topic.description && (
            <p className="text-ink-muted text-xs leading-relaxed">{topic.description}</p>
          )}

          {/* Explainable Evidence */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted flex items-center gap-1 font-semibold">
              <Sparkles className="w-3 h-3 text-indigo-ink" />
              Evidence &amp; Activity
            </span>
            <ul className="space-y-1 text-ink-muted text-xs">
              {topic.evidence && topic.evidence.length > 0 ? (
                topic.evidence.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-indigo-ink font-mono">•</span>
                    <span>{point}</span>
                  </li>
                ))
              ) : (
                <li className="text-ink-subtle italic">No evidence recorded yet.</li>
              )}
            </ul>
          </div>

          {/* Recommended Practice Patterns */}
          {topic.recommendedPatterns && topic.recommendedPatterns.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted flex items-center gap-1 font-semibold">
                <BookOpen className="w-3 h-3" />
                Key Interview Patterns
              </span>
              <div className="flex flex-wrap gap-1.5">
                {topic.recommendedPatterns.map((pattern, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-surface text-ink border border-line font-mono"
                  >
                    {pattern}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Link */}
          <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
            <span className="text-[10px] text-ink-subtle font-mono">
              Target: {targetCompany || "Industry"} {targetJobRole ? `· ${targetJobRole}` : ""}
            </span>

            <a
              href={`https://leetcode.com/problemset/all/?topicSlugs=${encodeURIComponent(topic.id)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono font-medium text-indigo-ink hover:underline transition-colors cursor-pointer"
            >
              <span>Practice on LeetCode</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
