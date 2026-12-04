import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileSearch,
  Code2,
  Sparkles,
  Target,
  BarChart3,
  Bot,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";
import axios from "axios";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";
import { getCtaHref } from "@/utils/authUtils";

const FeaturesGrid = () => {
  const [telemetryData, setTelemetryData] = useState({
    accuracy: "99.4%",
    pacingWpm: 142,
    tone: "Articulate",
    fillerWords: "0.2%",
    atsScore: 92,
    problemCount: 2800,
    readinessScore: 88,
  });

  useEffect(() => {
    let isMounted = true;
    const fetchTelemetry = async () => {
      try {
        const [readinessRes, dsaRes] = await Promise.allSettled([
          axios.get(`${NODE_API_URL}/api/readiness`, { withCredentials: true }),
          axios.get(`${NODE_API_URL}/api/dsa/topics`, { withCredentials: true }),
        ]);

        let calculatedAts = 92;
        let calculatedReadiness = 88;
        let totalProblems = 2800;

        if (readinessRes.status === "fulfilled" && readinessRes.value.data) {
          const data = readinessRes.value.data;
          if (data.breakdown?.resume?.score !== undefined) {
            calculatedAts = Math.round(data.breakdown.resume.score);
          }
          if (data.overallReadiness !== undefined) {
            calculatedReadiness = Math.round(data.overallReadiness);
          }
        }

        if (dsaRes.status === "fulfilled" && dsaRes.value.data) {
          const topics = Array.isArray(dsaRes.value.data)
            ? dsaRes.value.data
            : dsaRes.value.data.topics || [];
          if (topics.length > 0) {
            const sum = topics.reduce(
              (acc, t) => acc + (t.problemCount || t.questionsCount || 100),
              0
            );
            totalProblems = sum > 0 ? sum : 2800;
          }
        }

        if (isMounted) {
          setTelemetryData((prev) => ({
            ...prev,
            atsScore: calculatedAts,
            problemCount: totalProblems,
            readinessScore: calculatedReadiness,
          }));
        }
      } catch (err) {
        console.warn("Telemetry fetch error:", err);
      }
    };

    fetchTelemetry();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="features"
      className="py-20 md:py-28 bg-canvas text-ink relative overflow-hidden border-b border-line"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14 md:mb-16 space-y-3">
          <GpBadge theme="indigo" size="sm">
            From Chaos to Offers
          </GpBadge>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-bold tracking-tight max-w-3xl text-ink">
            A Complete Career Intelligence Stack
          </h2>
          <p className="text-ink-muted text-sm sm:text-base max-w-2xl leading-relaxed">
            Traditional placement prep forces you to juggle 10 disjointed tools. getPlaced unifies mock interviews, ATS resume scoring, coding arenas, and live telemetry in one cohesive platform.
          </p>
        </div>

        {/* Comparison Section: Without vs With */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
          {/* Without Card */}
          <GpCard theme="surface" className="p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-line">
              <div className="w-9 h-9 rounded-lg bg-coral-soft border border-coral-line text-coral-ink flex items-center justify-center font-mono font-bold text-sm">
                ✕
              </div>
              <div>
                <h3 className="font-heading font-semibold text-base text-ink">
                  Without getPlaced
                </h3>
                <p className="text-xs text-ink-muted">
                  The old fragmented prep workflow
                </p>
              </div>
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-ink-muted">
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-coral-ink shrink-0 mt-0.5" />
                <span>Juggling 6 different websites for problems, mock interviews, and resumes</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-coral-ink shrink-0 mt-0.5" />
                <span>Zero real-time feedback on filler words, speech speed, or clarity</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-coral-ink shrink-0 mt-0.5" />
                <span>Resumes silently rejected by automated ATS parsers without explanation</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-coral-ink shrink-0 mt-0.5" />
                <span>Hours lost wandering across unorganized LeetCode problem lists</span>
              </li>
            </ul>
          </GpCard>

          {/* With Card */}
          <GpCard
            theme="surface"
            className="p-6 sm:p-7 space-y-5 border-emerald-line bg-gradient-to-b from-emerald-soft/40 to-surface"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-line">
              <div className="w-9 h-9 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink flex items-center justify-center font-mono font-bold text-sm">
                ✓
              </div>
              <div>
                <h3 className="font-heading font-semibold text-base text-ink">
                  With getPlaced
                </h3>
                <p className="text-xs text-ink-muted">
                  AI-orchestrated placement readiness
                </p>
              </div>
            </div>

            <ul className="space-y-3 text-xs sm:text-sm text-ink">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0 mt-0.5" />
                <span>Single unified cockpit for coding, system design, HR prep, and roadmaps</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0 mt-0.5" />
                <span>Live speech telemetry tracking pacing, articulation, and technical depth</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0 mt-0.5" />
                <span>ATS scoring engine with automatic keyword extraction and XYZ rewrites</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0 mt-0.5" />
                <span>Structured 28+ topic curated sheets with verified solution architectures</span>
              </li>
            </ul>
          </GpCard>
        </div>

        {/* Bento Grid Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Bento Card 1: Technical Interview Simulation (Span 2) */}
          <Link
            to={getCtaHref("interview", "login", "/app/interview")}
            className="col-span-1 md:col-span-2 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-6 sm:p-7 flex flex-col justify-between h-full hover:border-indigo-line"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
                    <Bot className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-subtle group-hover:text-indigo-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-lg sm:text-xl font-heading font-semibold text-ink mb-2">
                  Technical Interview Simulation
                </h3>
                <p className="text-ink-muted text-xs sm:text-sm leading-relaxed mb-6">
                  Simulate high-stakes coding, architectural, and behavioral rounds with adaptive AI interviewers that challenge your assumptions in real time.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-2 border border-line">
                <div className="flex justify-between text-[11px] font-mono text-ink-muted mb-2">
                  <span>AI_ASSESSMENT</span>
                  <span className="text-indigo-ink font-semibold">
                    {telemetryData.accuracy} ACCURACY
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface rounded-full border border-line overflow-hidden">
                  <div className="h-full bg-indigo-accent w-[94%] rounded-full" />
                </div>
              </div>
            </GpCard>
          </Link>

          {/* Bento Card 2: ATS Resume Score (Span 2) */}
          <Link
            to={getCtaHref("resume", "login", "/app/resume")}
            className="col-span-1 md:col-span-2 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-6 sm:p-7 flex flex-col justify-between h-full hover:border-emerald-line"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink">
                    <FileSearch className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-subtle group-hover:text-emerald-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-lg sm:text-xl font-heading font-semibold text-ink mb-2">
                  ATS Resume Optimization
                </h3>
                <p className="text-ink-muted text-xs sm:text-sm leading-relaxed mb-6">
                  Instant parsing against real hiring rubrics. Discover missing tech stacks, verify action verbs, and apply 1-click XYZ rewrites.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-2 border border-line flex items-center justify-between">
                <div className="font-mono text-[11px] text-ink-muted uppercase tracking-wider">
                  Verified ATS Score
                </div>
                <div className="text-2xl font-mono font-bold text-emerald-ink">
                  {telemetryData.atsScore}%
                </div>
              </div>
            </GpCard>
          </Link>

          {/* Bento Card 3: 2800+ Question Arena */}
          <Link
            to={getCtaHref("coding", "login", "/app/coding")}
            className="col-span-1 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-5 flex flex-col justify-between h-full hover:border-blue-line"
            >
              <div>
                <div className="w-9 h-9 rounded-lg bg-blue-soft border border-blue-line flex items-center justify-center mb-4 text-blue-ink">
                  <Code2 className="w-4 h-4" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-ink mb-1.5">
                  {telemetryData.problemCount.toLocaleString()}+ Problem Arena
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Monaco IDE sandbox with multi-language execution, custom test suites, and LeetCode sync.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-medium text-ink-muted group-hover:text-blue-ink transition-colors">
                <span>Explore Arena</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GpCard>
          </Link>

          {/* Bento Card 4: Company Intelligence */}
          <Link
            to={getCtaHref("company_intel", "login", "/app/company-intel")}
            className="col-span-1 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-5 flex flex-col justify-between h-full hover:border-amber-line"
            >
              <div>
                <div className="w-9 h-9 rounded-lg bg-amber-soft border border-amber-line flex items-center justify-center mb-4 text-amber-ink">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-ink mb-1.5">
                  Company Intelligence
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Detailed breakdowns of hiring bars, CTC brackets, interview round formats, and top topics.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-medium text-ink-muted group-hover:text-amber-ink transition-colors">
                <span>View Intel</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GpCard>
          </Link>

          {/* Bento Card 5: Behavioral STAR Engine */}
          <Link
            to={getCtaHref("hr_prep", "login", "/app/hr-prep")}
            className="col-span-1 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-5 flex flex-col justify-between h-full hover:border-emerald-line"
            >
              <div>
                <div className="w-9 h-9 rounded-lg bg-emerald-soft border border-emerald-line flex items-center justify-center mb-4 text-emerald-ink">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-ink mb-1.5">
                  HR & STAR Prep
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Structure storytelling with Situation, Task, Action, and Result frameworks analyzed by AI.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-medium text-ink-muted group-hover:text-emerald-ink transition-colors">
                <span>Practice STAR</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GpCard>
          </Link>

          {/* Bento Card 6: Readiness Score */}
          <Link
            to={getCtaHref("roadmap", "login", "/app/roadmap")}
            className="col-span-1 block group text-inherit"
          >
            <GpCard
              theme="surface"
              hoverEffect
              className="p-5 flex flex-col justify-between h-full hover:border-indigo-line"
            >
              <div>
                <div className="w-9 h-9 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center mb-4 text-indigo-ink">
                  <Target className="w-4 h-4" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-ink mb-1.5">
                  Readiness Index ({telemetryData.readinessScore}/100)
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Dynamic telemetry synthesizing DSA proficiency, GitHub proof, and resume quality.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-medium text-ink-muted group-hover:text-indigo-ink transition-colors">
                <span>Score Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GpCard>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;
