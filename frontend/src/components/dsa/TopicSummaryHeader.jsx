import React from "react";
import { Link } from "react-router-dom";
import {
  Code2,
  Trophy,
  Target,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

const hasFiniteNumber = (value) =>
  value !== null && value !== undefined && Number.isFinite(Number(value));

export default function TopicSummaryHeader({ dsaData, targetCompany = "", targetJobRole = "" }) {
  const summary = dsaData?.summary || {};
  const leetcodeUser = dsaData?.leetcodeUser;
  const isConnected = dsaData?.isConnected;

  const overallLevel = summary.overallDsaLevel;
  const overallScore = summary.overallDsaScore;
  const coveragePercent = summary.coveragePercent || 0;
  const analyzedCount = summary.topicsAnalyzedCount || 0;
  const totalCount = summary.totalTopicsCount || 35;

  const strongest = summary.strongestTopics?.[0];
  const weakest = summary.largestGapTopic || summary.weakestTopics?.[0];

  return (
    <div className="rounded-xl bg-surface-2/50 border border-line p-5 md:p-6 space-y-5">
      {/* Top Banner Row: Overall Level & LeetCode Sync */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-ink flex items-center gap-1.5 font-medium bg-indigo-soft px-2.5 py-0.5 rounded-full border border-indigo-line">
              <Code2 className="w-3 h-3" />
              Topic Analysis
            </span>

            {isConnected ? (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-soft text-emerald-ink border border-emerald-line font-mono font-medium">
                <CheckCircle2 className="w-3 h-3" />
                LeetCode Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-soft text-amber-ink border border-amber-line font-mono font-medium">
                Standalone Mode
              </span>
            )}

            {(targetCompany || targetJobRole) && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-surface text-ink-muted border border-line font-mono font-medium flex items-center gap-1">
                <Target className="w-3 h-3 text-indigo-ink" />
                Target: {targetCompany || "Any"}
                {targetJobRole ? ` · ${targetJobRole}` : ""}
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl md:text-5xl font-bold font-mono tracking-tight text-ink">
                {hasFiniteNumber(overallLevel) ? Number(overallLevel).toFixed(1) : "—"}
              </span>
              <span className="text-sm font-mono text-ink-subtle">/ 10.0</span>
            </div>

            <div className="hidden sm:flex flex-col text-xs text-ink-muted pl-4 border-l border-line space-y-0.5 font-mono">
              <div className="text-ink font-semibold">
                {hasFiniteNumber(overallScore)
                  ? `${overallScore}/100 Placement Score`
                  : "Uncalculated"}
              </div>
              <div className="text-[11px] text-ink-subtle">
                {analyzedCount} of {totalCount} topics evaluated ({coveragePercent}%)
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-ink-muted max-w-xl leading-relaxed">
            {isConnected
              ? `Multi-topic proficiency derived from ${
                  leetcodeUser?.totalSolved || 0
                } solved problems on LeetCode (@${
                  leetcodeUser?.username
                }), weighted across difficulty tiers and algorithmic breadth.`
              : "Connect your public LeetCode handle in Profile to calculate dynamic topic proficiency and pinpoint company-specific skill gaps."}
          </p>
        </div>

        {/* LeetCode Sync / Connect Status Widget */}
        <div className="bg-surface border border-line p-4 sm:p-5 rounded-xl shrink-0 flex flex-col justify-between space-y-3 self-start lg:self-auto min-w-[270px]">
          {isConnected && leetcodeUser ? (
            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted text-[11px]">LeetCode Solved</span>
                <a
                  href={
                    leetcodeUser.profileUrl ||
                    `https://leetcode.com/u/${leetcodeUser.username}/`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-ink hover:underline font-semibold inline-flex items-center gap-1"
                >
                  <span>@{leetcodeUser.username}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Solved Big Numbers & Difficulty Breakdown Badges */}
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-2xl font-bold text-ink font-mono">
                  {leetcodeUser.totalSolved || 0}
                </span>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-soft text-emerald-ink border border-emerald-line font-semibold">
                    {leetcodeUser.easySolved || 0}E
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-soft text-amber-ink border border-amber-line font-semibold">
                    {leetcodeUser.mediumSolved || 0}M
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-coral-soft text-coral-ink border border-coral-line font-semibold">
                    {leetcodeUser.hardSolved || 0}H
                  </span>
                </div>
              </div>

              {leetcodeUser.ranking && (
                <div className="flex items-center justify-between text-ink-muted text-[11px] pt-2 border-t border-line">
                  <span>Global Rank</span>
                  <span className="text-ink font-semibold">
                    #{leetcodeUser.ranking.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-ink text-xs font-heading font-semibold">
                <Code2 className="w-4 h-4 text-indigo-ink" />
                <span>Connect LeetCode</span>
              </div>
              <p className="text-[11px] text-ink-muted leading-snug">
                Import verified problem statistics for automated topic gap detection.
              </p>
              <Link
                to="/app/profile"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-colors"
              >
                <span>Connect Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Highlights Grid: Strongest, Weakest / Largest Gap, Coverage */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-line">
        {/* Strongest Topic Card */}
        <div className="bg-surface border border-line rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-ink flex items-center gap-1 font-semibold">
              <Trophy className="w-3.5 h-3.5" />
              Strongest Topic
            </span>
            {strongest && (
              <span className="text-[10px] font-mono text-emerald-ink font-semibold px-2 py-0.5 rounded-full bg-emerald-soft border border-emerald-line">
                {hasFiniteNumber(strongest.currentLevel)
                  ? `${Number(strongest.currentLevel).toFixed(1)}/10`
                  : ""}
              </span>
            )}
          </div>

          {strongest ? (
            <div>
              <div className="text-sm font-heading font-semibold text-ink">{strongest.name}</div>
              <div className="text-[11px] text-ink-muted font-mono mt-0.5">
                {strongest.problemsSolved} solved · {strongest.category}
              </div>
            </div>
          ) : (
            <div className="text-xs text-ink-subtle italic">No topic data available yet</div>
          )}
        </div>

        {/* Weakest / Largest Gap Card */}
        <div className="bg-surface border border-line rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-coral-ink flex items-center gap-1 font-semibold">
              <AlertCircle className="w-3.5 h-3.5" />
              Priority Focus Area
            </span>
            {hasFiniteNumber(weakest?.gap) && (
              <span className="text-[10px] font-mono font-semibold text-coral-ink px-2 py-0.5 rounded-full bg-coral-soft border border-coral-line">
                {Number(weakest.gap) < 0 ? `${Number(weakest.gap).toFixed(1)} Gap` : "Target Met"}
              </span>
            )}
          </div>

          {weakest ? (
            <div>
              <div className="text-sm font-heading font-semibold text-ink">{weakest.name}</div>
              <div className="text-[11px] text-ink-muted font-mono mt-0.5">
                Level: {hasFiniteNumber(weakest.currentLevel) ? Number(weakest.currentLevel).toFixed(1) : "—"} · Req:{" "}
                {hasFiniteNumber(weakest.requiredLevel) ? Number(weakest.requiredLevel).toFixed(1) : "—"}
              </div>
            </div>
          ) : (
            <div className="text-xs text-ink-subtle italic">No target benchmark configured</div>
          )}
        </div>

        {/* Taxonomy Breadth Coverage Card */}
        <div className="bg-surface border border-line rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-ink flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Taxonomy Breadth
            </span>
            <span className="text-[10px] font-mono text-blue-ink font-semibold px-2 py-0.5 rounded-full bg-blue-soft border border-blue-line">
              {coveragePercent}%
            </span>
          </div>

          <div>
            <div className="text-sm font-heading font-semibold text-ink">
              {analyzedCount} of {totalCount} Topics
            </div>
            <div className="w-full bg-surface-2 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <div
                className="bg-indigo-accent h-full rounded-full transition-all duration-500"
                style={{ width: `${coveragePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
