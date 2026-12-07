import React, { useEffect, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  Code2,
  FileText,
  GraduationCap,
  FolderGit2,
  X,
  Award,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import confetti from "canvas-confetti";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import LevelComparisonTable from "@/components/ui/LevelComparisonTable";
import DsaTopicAnalysis from "@/components/dsa/DsaTopicAnalysis";
import WhatToDoNext from "@/components/dashboard/WhatToDoNext";
import { SAMPLE_CANDIDATE_SNAPSHOT } from "@/data/sampleCandidateSnapshot";
import { isDemoSession, enterDemoSession, exitDemoSession } from "@/utils/authUtils";

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isOnboardingAudit = searchParams.get("onboarding") === "complete";

  const [userProfile, setUserProfile] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [gapData, setGapData] = useState(null);
  const [githubProfile, setGithubProfile] = useState(null);
  const [loading, setLoading] = useState(() => !isDemoSession());
  const [demoMode, setDemoMode] = useState(() => isDemoSession());

  // Multi-Pillar Placement Audit / Celebration Modal State
  const [showAuditModal, setShowAuditModal] = useState(isOnboardingAudit);

  // Trigger celebration confetti on arrival with ?onboarding=complete
  useEffect(() => {
    if (isOnboardingAudit) {
      setShowAuditModal(true);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#6366F1", "#10B981", "#F59E0B", "#60A5FA", "#FAFAFA"],
        });
      } catch {
        // Ignore confetti errors in headless browsers
      }
    }
  }, [isOnboardingAudit]);

  const handleDismissAuditModal = () => {
    setShowAuditModal(false);
    if (searchParams.has("onboarding")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("onboarding");
      setSearchParams(nextParams, { replace: true });
    }
  };

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && showAuditModal) {
        handleDismissAuditModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const containerRef = useRef(null);

  useEffect(() => {
    if (isDemoSession()) {
      setDemoMode(true);
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [profileRes, readinessRes, gapRes, ghRes] = await Promise.allSettled([
          axios.get(`${NODE_API_URL}/api/users/profile`, { withCredentials: true }),
          axios.get(`${NODE_API_URL}/api/readiness`, { withCredentials: true }),
          axios.get(`${NODE_API_URL}/api/gap-analysis`, { withCredentials: true }),
          axios.get(`${NODE_API_URL}/api/github/profile`, { withCredentials: true }),
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value?.data) {
          setUserProfile(profileRes.value.data);
        }
        if (
          readinessRes.status === "fulfilled" &&
          (readinessRes.value?.data?.readiness || readinessRes.value?.data)
        ) {
          setReadiness(readinessRes.value.data.readiness || readinessRes.value.data);
        }
        if (
          gapRes.status === "fulfilled" &&
          (gapRes.value?.data?.gapAnalysis || gapRes.value?.data)
        ) {
          setGapData(gapRes.value.data.gapAnalysis || gapRes.value.data);
        }
        if (
          ghRes.status === "fulfilled" &&
          (ghRes.value?.data?.profile || ghRes.value?.data)
        ) {
          setGithubProfile(ghRes.value.data.profile || ghRes.value.data);
        }
      } catch (err) {
        console.warn("Could not fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const activeUserProfile = demoMode ? SAMPLE_CANDIDATE_SNAPSHOT.userProfile : userProfile;
  const activeReadiness = demoMode ? SAMPLE_CANDIDATE_SNAPSHOT.readiness : readiness;
  const activeGapData = demoMode ? SAMPLE_CANDIDATE_SNAPSHOT.gapData : gapData;
  const activeGithubProfile = demoMode ? SAMPLE_CANDIDATE_SNAPSHOT.githubProfile : githubProfile;

  const overallScore = activeReadiness?.overallScore ?? null;
  const targetCompany = activeUserProfile?.targetCompany || activeReadiness?.targetCompany || "";
  const targetRole =
    activeUserProfile?.targetJobRole || activeUserProfile?.targetRole || activeReadiness?.targetJobRole || "";

  // 4 Core Pillar Metrics
  const codingScore = activeReadiness?.dimensions?.dsa?.score ?? null;
  const codingTarget = activeReadiness?.dimensions?.dsa?.requiredScore ?? 80;

  const devScore =
    (activeGithubProfile?.projectScore !== undefined && activeGithubProfile?.projectScore !== null
      ? activeGithubProfile.projectScore
      : activeReadiness?.dimensions?.projects?.score) ?? null;
  const devTarget = activeReadiness?.dimensions?.projects?.requiredScore ?? 75;

  const resumeScore =
    (activeUserProfile?.resumeScore !== undefined && activeUserProfile?.resumeScore !== null
      ? activeUserProfile.resumeScore
      : activeUserProfile?.resumeAnalysis?.ats_score ??
        activeUserProfile?.resumeAnalysis?.atsScore ??
        activeReadiness?.dimensions?.resume?.score) ?? null;
  const resumeTarget = activeReadiness?.dimensions?.resume?.requiredScore ?? 85;

  const hasCgpa =
    activeUserProfile?.cgpa !== null &&
    activeUserProfile?.cgpa !== undefined &&
    !isNaN(Number(activeUserProfile.cgpa));
  const academicScore = hasCgpa ? Number((activeUserProfile.cgpa * 10).toFixed(0)) : null;
  const academicTarget = 80;

  return (
    <div ref={containerRef} className="space-y-6 pb-20">
      {/* AI Onboarding Calibration Banner for new / uncalibrated candidates */}
      {userProfile && userProfile.onboardingCompleted === false && (
        <div className="relative rounded-2xl bg-surface border border-indigo-line p-6 sm:p-7 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[var(--gp-shadow-md)] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="absolute inset-0 gp-hero-glow pointer-events-none opacity-60" />
          <div className="relative z-10 space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <GpBadge theme="indigo" size="sm" dot>
                AI Calibration Pending
              </GpBadge>
              <span className="text-xs font-mono text-ink-muted">
                Step 1/6 Calibration
              </span>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-heading font-bold text-ink tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-ink shrink-0" />
                <span>Complete Your AI Placement Calibration</span>
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                Connect your target ambition, GitHub proof, LeetCode DSA, and academic baselines with your personal AI Career Coach to generate your personalized placement roadmap.
              </p>
            </div>
          </div>

          <div className="relative z-10 shrink-0 flex items-center gap-3">
            <GpButton to="/app/coach?onboarding=true" variant="indigo" size="md">
              Launch AI Placement Coach
            </GpButton>
          </div>
        </div>
      )}

      {/* Hero Career Readiness Banner */}
      <div className="bg-surface border border-line rounded-2xl p-6 sm:p-7 shadow-[var(--gp-shadow-sm)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <GpBadge theme={targetCompany ? "amber" : "neutral"} size="sm" dot={Boolean(targetCompany)}>
              {targetCompany ? `${targetCompany} Candidate` : "Ambition Pending"}
            </GpBadge>
            {demoMode && (
              <GpBadge theme="indigo" size="sm" dot>
                Sample Candidate Preview
              </GpBadge>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight">
              {overallScore !== null
                ? `${overallScore >= 80 ? "Interview Ready" : "Target Calibrating"} for ${
                    targetCompany || "Target Ambition"
                  }`
                : `Placement Calibration for ${targetCompany || "Target Ambition"}`}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted mt-1.5 leading-relaxed">
              Target role:{" "}
              <span className="font-semibold text-ink">
                {targetRole || "Role Not Specified"}
              </span>{" "}
              · Benchmark analysis calibrated across DSA, Projects, Resume ATS, and Academic Cutoffs.
            </p>
          </div>

          <div className="flex items-center gap-2.5 pt-1 flex-wrap">
            <Link
              to="/app/roadmap"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer"
            >
              <span>View Milestone Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/app/coach"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover hover:border-line-strong text-xs font-medium text-ink transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
              <span>Consult AI Coach</span>
            </Link>

            {!demoMode && overallScore === null && (
              <button
                type="button"
                onClick={() => {
                  enterDemoSession();
                  setDemoMode(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-indigo-line bg-indigo-soft hover:bg-indigo-accent/20 text-xs font-semibold text-indigo-ink transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Preview Sample Candidate</span>
              </button>
            )}

            {demoMode && (
              <button
                type="button"
                onClick={() => {
                  exitDemoSession();
                  setDemoMode(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit Sample Preview</span>
              </button>
            )}
          </div>
        </div>

        {/* Readiness Gauge Tile */}
        <div className="flex flex-col items-center justify-center p-5 rounded-xl bg-surface-2 border border-line min-w-[205px] shrink-0 text-center space-y-1.5">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Overall Readiness
          </span>
          <div className="text-4xl sm:text-5xl font-mono font-bold text-ink tracking-tight">
            {overallScore !== null ? `${overallScore}%` : "—"}
          </div>
          <span
            className={`text-xs font-mono font-medium ${
              overallScore !== null
                ? activeReadiness?.isProvisionalCoverage
                  ? "text-amber-ink"
                  : overallScore >= 80
                    ? "text-emerald-ink"
                    : "text-indigo-ink"
                : "text-ink-muted"
            }`}
          >
            {overallScore !== null
              ? activeReadiness?.overallStatus?.label ||
                (overallScore >= 80 ? "High Offer Probability" : "Competitive Standing")
              : "Calibration Pending"}
          </span>
          {activeReadiness?.activeWeightCoverage !== undefined && overallScore !== null && (
            <span className="text-[10px] font-mono text-ink-subtle">
              {activeReadiness.calibrationConfidence || "Moderate"} · {activeReadiness.activeWeightCoverage}% coverage
            </span>
          )}
        </div>
      </div>

      {/* Today's High-Yield Next Actions */}
      <WhatToDoNext userProfile={userProfile} readinessScore={overallScore} />

      {/* 4 Core Pillars Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pillar 1: Coding & DSA */}
        <div className="bg-surface border border-line hover:border-line-strong rounded-xl p-4 sm:p-5 space-y-3 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-ink truncate">Coding &amp; DSA</span>
            </div>
            <GpBadge
              theme={codingScore !== null ? (codingScore >= codingTarget ? "mint" : "yellow") : "neutral"}
              size="sm"
            >
              {codingScore !== null ? (codingScore >= codingTarget ? "Ready" : "Gap") : "Unassessed"}
            </GpBadge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-ink font-semibold">
                {codingScore !== null ? `${codingScore}%` : "Unassessed"}
              </span>
              <span className="text-ink-subtle">Target: {codingTarget}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-indigo-accent rounded-full transition-all duration-500"
                style={{
                  width: `${codingScore !== null ? Math.min(100, Math.max(0, codingScore)) : 0}%`,
                }}
              />
            </div>
          </div>

          <Link
            to="/app/coding"
            className="text-[11px] font-medium text-indigo-ink hover:underline flex items-center gap-1 pt-2 border-t border-line"
          >
            <span>Practice Problems</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Pillar 2: Dev & Projects */}
        <div className="bg-surface border border-line hover:border-line-strong rounded-xl p-4 sm:p-5 space-y-3 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-soft border border-blue-line text-blue-ink flex items-center justify-center shrink-0">
                <FolderGit2 className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-ink truncate">Projects &amp; GitHub</span>
            </div>
            <GpBadge
              theme={devScore !== null ? (devScore >= devTarget ? "mint" : "yellow") : "neutral"}
              size="sm"
            >
              {devScore !== null ? (devScore >= devTarget ? "Ready" : "Gap") : "Unassessed"}
            </GpBadge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-ink font-semibold">
                {devScore !== null ? `${devScore}%` : "Unassessed"}
              </span>
              <span className="text-ink-subtle">Target: {devTarget}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-blue-accent rounded-full transition-all duration-500"
                style={{
                  width: `${devScore !== null ? Math.min(100, Math.max(0, devScore)) : 0}%`,
                }}
              />
            </div>
          </div>

          <Link
            to="/app/development"
            className="text-[11px] font-medium text-blue-ink hover:underline flex items-center gap-1 pt-2 border-t border-line"
          >
            <span>Inspect Projects</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Pillar 3: Resume ATS */}
        <div className="bg-surface border border-line hover:border-line-strong rounded-xl p-4 sm:p-5 space-y-3 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-soft border border-amber-line text-amber-ink flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-ink truncate">Resume ATS</span>
            </div>
            <GpBadge
              theme={resumeScore !== null ? (resumeScore >= resumeTarget ? "mint" : "yellow") : "neutral"}
              size="sm"
            >
              {resumeScore !== null ? (resumeScore >= resumeTarget ? "Ready" : "Gap") : "Unassessed"}
            </GpBadge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-ink font-semibold">
                {resumeScore !== null ? `${resumeScore}%` : "Unassessed"}
              </span>
              <span className="text-ink-subtle">Target: {resumeTarget}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-amber-accent rounded-full transition-all duration-500"
                style={{
                  width: `${resumeScore !== null ? Math.min(100, Math.max(0, resumeScore)) : 0}%`,
                }}
              />
            </div>
          </div>

          <Link
            to="/app/resume"
            className="text-[11px] font-medium text-amber-ink hover:underline flex items-center gap-1 pt-2 border-t border-line"
          >
            <span>Optimize Bullets</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Pillar 4: Academics & CGPA */}
        <div className="bg-surface border border-line hover:border-line-strong rounded-xl p-4 sm:p-5 space-y-3 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-ink truncate">Academics</span>
            </div>
            <GpBadge
              theme={hasCgpa ? (academicScore >= academicTarget ? "mint" : "yellow") : "neutral"}
              size="sm"
            >
              {hasCgpa ? (academicScore >= academicTarget ? "Cutoff Clear" : "Below Cutoff") : "Pending"}
            </GpBadge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-ink font-semibold">
                {hasCgpa ? `${Number(activeUserProfile.cgpa).toFixed(2)} CGPA` : "Unset CGPA"}
              </span>
              <span className="text-ink-subtle">Cutoff: 8.00</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-emerald-accent rounded-full transition-all duration-500"
                style={{
                  width: `${academicScore !== null ? Math.min(100, Math.max(0, academicScore)) : 0}%`,
                }}
              />
            </div>
          </div>

          <Link
            to="/app/academics"
            className="text-[11px] font-medium text-emerald-ink hover:underline flex items-center gap-1 pt-2 border-t border-line"
          >
            <span>Check Eligibility</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Level Gap Analysis & Comparison Table */}
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
          <div>
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-ink" />
              <span>Placement Dimension Benchmarks</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Comparison between your verified credentials and{" "}
              {targetCompany || "target company"}&apos;s recruitment cutoff.
            </p>
          </div>

          <Link
            to="/app/profile"
            className="text-xs font-medium text-indigo-ink hover:underline"
          >
            Edit Ambition
          </Link>
        </div>

        <LevelComparisonTable
          gapData={activeGapData}
          loading={loading && !demoMode}
          targetCompany={targetCompany}
          targetJobRole={targetRole}
        />
      </div>

      {/* DSA Topic Mastery Breakdown */}
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
        <DsaTopicAnalysis
          initialData={demoMode ? SAMPLE_CANDIDATE_SNAPSHOT.dsaData : null}
          targetCompany={targetCompany}
          targetJobRole={targetRole}
        />
      </div>

      {/* Onboarding Completion Celebration / Audit Modal */}
      {showAuditModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) handleDismissAuditModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="w-full max-w-xl bg-surface border border-line-strong rounded-2xl p-6 sm:p-7 space-y-5 shadow-[var(--gp-shadow-lg)] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div className="space-y-1.5">
                <GpBadge theme="mint" size="sm" dot>
                  Calibration Complete
                </GpBadge>
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink tracking-tight">
                  Placement Profile Active
                </h2>
                <p className="text-xs text-ink-muted">
                  Your AI Career Coach has synthesized your target benchmark and readiness baseline.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDismissAuditModal}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-surface-2 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase font-medium text-ink-subtle tracking-wider">
                    Target Role &amp; Ambition
                  </span>
                  <div className="font-heading font-semibold text-base text-ink">
                    {targetCompany || "Target Ambition"} · {targetRole || "Target Role"}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-surface px-3.5 py-2 rounded-lg border border-line shrink-0">
                  <Award className="w-4 h-4 text-indigo-ink" />
                  <div>
                    <span className="text-[10px] font-mono text-ink-subtle block">Readiness</span>
                    <span className="font-mono font-bold text-base text-ink">
                      {overallScore !== null ? `${overallScore}%` : "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Pillars Calibrated */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 rounded-xl bg-surface-2 border border-line">
                  <span className="text-[10px] text-ink-subtle block">DSA Benchmark</span>
                  <span className="font-semibold text-ink">
                    {codingScore !== null ? `${codingScore}% score` : "Unassessed"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-2 border border-line">
                  <span className="text-[10px] text-ink-subtle block">Project Evidence</span>
                  <span className="font-semibold text-ink">
                    {devScore !== null ? `${devScore}% score` : "Unassessed"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-2 border border-line">
                  <span className="text-[10px] text-ink-subtle block">Resume ATS</span>
                  <span className="font-semibold text-ink">
                    {resumeScore !== null ? `${resumeScore}/100` : "Unassessed"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-surface-2 border border-line">
                  <span className="text-[10px] text-ink-subtle block">Academics</span>
                  <span className="font-semibold text-ink">
                    {hasCgpa ? `${Number(activeUserProfile.cgpa).toFixed(2)} CGPA` : "Unset"}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-soft border border-indigo-line text-xs text-ink font-medium flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-ink shrink-0" />
                <span>
                  Your personalized milestone roadmap and daily practice questions are ready.
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <GpButton
                onClick={handleDismissAuditModal}
                variant="stacked"
                size="md"
                className="w-full sm:flex-1"
              >
                Explore Career Dashboard
              </GpButton>

              <GpButton
                to="/app/roadmap"
                onClick={handleDismissAuditModal}
                variant="secondary"
                size="md"
                className="w-full sm:flex-1"
              >
                View Milestone Roadmap
              </GpButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
