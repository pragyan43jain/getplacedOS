import React, { useState } from "react";
import {
  History,
  TrendingUp,
  RotateCcw,
  X
} from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";
import GpButton from "@/components/gp/GpButton";

export default function ResumeVersionHistory({
  versions = [],
  onSelectVersion,
  onRevertVersion,
  onRestoreVersion
}) {
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [versionA, setVersionA] = useState(null);
  const [versionB, setVersionB] = useState(null);

  const handleOpenDiff = (verA, verB) => {
    setVersionA(verA);
    setVersionB(verB);
    setCompareModalOpen(true);
  };

  const getVerScore = (v) => {
    if (!v) return 0;
    const raw = v.atsScore ?? v.ats_score ?? v.fullEvaluation?.ats_score ?? v.fullEvaluation?.atsScore ?? v.score ?? 0;
    const num = Number(raw);
    return !isNaN(num) ? num : 0;
  };

  const getVerName = (v) => (v ? (v.name || v.filename || "Resume Snapshot") : "Resume Snapshot");
  const getVerTier = (v) => (v ? (v.tier || v.scoreTier || v.fullEvaluation?.score_tier || v.fullEvaluation?.scoreTier || "Evaluated") : "Evaluated");

  const getVerCategoryScores = (v) => {
    if (!v) return {};
    const raw = v.categoryScores || v.category_scores || v.fullEvaluation?.category_scores || v.fullEvaluation?.categoryScores || {};
    if (typeof raw !== "object" || raw === null) return {};
    return raw;
  };

  const baselineVersion = versions.length > 0 ? versions[versions.length - 1] : null;
  const latestVersion = versions.length > 0 ? versions[0] : null;
  const latestScore = latestVersion ? getVerScore(latestVersion) : 0;
  const baselineScore = baselineVersion ? getVerScore(baselineVersion) : 0;
  const overallImprovement = latestVersion && baselineVersion && !isNaN(latestScore - baselineScore) ? latestScore - baselineScore : 0;

  return (
    <div className="space-y-6 text-ink">
      
      {/* Overview Card */}
      <GpCard theme="surface" shadow="lg" rounded="2xl" className="p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
          <div className="space-y-1">
            <h2 className="text-sm font-mono font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-ink" />
              Version History &amp; Score Trajectory
            </h2>
            <p className="text-xs text-ink-muted font-sans">
              Review previous versions and track ATS improvements over time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {overallImprovement !== 0 && (
              <div className="px-3.5 py-1.5 bg-emerald-soft border border-emerald-line rounded-full flex items-center gap-1.5 text-xs text-emerald-ink font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>
                  {overallImprovement > 0 ? `+${overallImprovement}` : overallImprovement} pts since baseline
                </span>
              </div>
            )}

            {versions.length >= 2 && (
              <GpButton
                onClick={() => handleOpenDiff(versions[1], versions[0])}
                variant="stacked"
                size="sm"
              >
                Compare Latest vs Prior
              </GpButton>
            )}
          </div>
        </div>

        {/* Versions Timeline List */}
        <div className="space-y-3.5">
          {versions.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-subtle">
              No version history snapshots available yet.
            </div>
          ) : (
            versions.map((ver, idx) => {
              const isLatest = idx === 0;
              const vScore = getVerScore(ver);
              const vName = getVerName(ver);
              const vTier = getVerTier(ver);

              return (
                <div
                  key={ver.id || idx}
                  className={`border p-4 sm:p-5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                    isLatest
                      ? "bg-emerald-soft/40 border-emerald-line"
                      : "bg-surface-2/60 hover:bg-surface-hover border-line hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Score Dial Tag */}
                    <div className="w-14 h-14 rounded-xl bg-surface border border-line flex flex-col items-center justify-center shrink-0">
                      <span className="text-xl font-heading font-bold font-mono text-ink leading-none">
                        {vScore}
                      </span>
                      <span className="text-[9px] font-mono font-semibold text-ink-subtle uppercase mt-0.5">ATS</span>
                    </div>

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-heading font-semibold text-ink truncate">
                          {vName}
                        </h4>
                        {isLatest && (
                          <GpBadge theme="emerald" size="sm" dot>
                            Active Version
                          </GpBadge>
                        )}
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono font-medium uppercase rounded-full border ${
                          vScore >= 80
                            ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                            : "bg-amber-soft text-amber-ink border-amber-line"
                        }`}>
                          {vTier}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted font-mono">
                        <span>Role: {ver.targetRole || "Software Engineer"}</span>
                        <span>•</span>
                        <span>{ver.timestamp ? new Date(ver.timestamp).toLocaleString() : "Recently Saved"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectVersion(ver)}
                      className="px-3.5 py-1.5 bg-surface hover:bg-surface-hover border border-line hover:border-line-strong text-ink rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    >
                      Inspect
                    </button>

                    {!isLatest && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenDiff(ver, versions[0])}
                          className="px-3.5 py-1.5 bg-indigo-soft hover:bg-indigo-accent/20 border border-indigo-line text-indigo-ink rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          Diff vs Current
                        </button>
                        <button
                          type="button"
                          onClick={() => (onRestoreVersion ? onRestoreVersion(ver) : onRevertVersion(ver))}
                          className="flex items-center gap-1 px-3.5 py-1.5 bg-coral-soft hover:bg-coral-accent hover:text-white border border-coral-line text-coral-ink rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restore</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </GpCard>

      {/* Version Diffing Modal */}
      {compareModalOpen && versionA && versionB && (
        <div className="fixed inset-0 bg-overlay backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-surface border border-line-strong rounded-2xl max-w-xl w-full shadow-[var(--gp-shadow-lg)] overflow-hidden text-ink animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-surface-2 border-b border-line flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-ink" />
                Score Trajectory &amp; Category Diff
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="p-1.5 rounded-lg border border-line bg-surface hover:bg-coral-soft hover:border-coral-line hover:text-coral-ink text-ink-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Score Comparison Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-2 p-4 rounded-xl border border-line space-y-1">
                  <span className="text-[10px] font-mono font-semibold uppercase text-ink-subtle block">Baseline Version</span>
                  <h4 className="text-xs font-heading font-semibold text-ink truncate">{getVerName(versionA)}</h4>
                  <div className="text-3xl font-heading font-bold font-mono text-ink">{getVerScore(versionA)}</div>
                </div>

                <div className="bg-emerald-soft/40 p-4 rounded-xl border border-emerald-line space-y-1">
                  <span className="text-[10px] font-mono font-semibold uppercase text-emerald-ink block">Comparison Version</span>
                  <h4 className="text-xs font-heading font-semibold text-ink truncate">{getVerName(versionB)}</h4>
                  <div className="text-3xl font-heading font-bold font-mono text-ink flex items-center gap-2">
                    {getVerScore(versionB)}
                    <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full border ${
                      getVerScore(versionB) >= getVerScore(versionA)
                        ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                        : "bg-coral-soft text-coral-ink border-coral-line"
                    }`}>
                      {getVerScore(versionB) >= getVerScore(versionA) ? "+" : ""}
                      {getVerScore(versionB) - getVerScore(versionA)} pts
                    </span>
                  </div>
                </div>
              </div>

              {/* Category Score Diffs */}
              <div className="space-y-2.5 pt-1">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle block">
                  Category Score Breakdown Deltas:
                </span>
                {(() => {
                  const catA = getVerCategoryScores(versionA);
                  const catB = getVerCategoryScores(versionB);
                  const allKeys = Array.from(new Set([...Object.keys(catA), ...Object.keys(catB)]));
                  if (allKeys.length === 0) {
                    return (
                      <div className="text-xs text-ink-subtle py-2">
                        No category breakdown differences recorded for these versions.
                      </div>
                    );
                  }
                  return allKeys.map((key) => {
                    const valA = Number(catA[key]) || 0;
                    const valB = Number(catB[key]) || 0;
                    const diff = valB - valA;
                    const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between text-xs py-2.5 border-b border-line font-sans"
                      >
                        <span className="text-ink font-medium">{label}</span>
                        <div className="flex items-center gap-3 font-mono text-xs font-semibold">
                          <span className="text-ink-muted">
                            {valA}% → <strong className="text-ink">{valB}%</strong>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border ${
                              diff >= 0 ? "bg-emerald-soft text-emerald-ink border-emerald-line" : "bg-coral-soft text-coral-ink border-coral-line"
                            }`}
                          >
                            {diff >= 0 ? `+${diff}%` : `${diff}%`}
                          </span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              <div className="pt-3 border-t border-line flex justify-end">
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(false)}
                  className="px-4 py-2 bg-surface-2 hover:bg-surface-hover border border-line text-ink rounded-lg text-xs font-medium transition-colors cursor-pointer"
                >
                  Close Comparison
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
