import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  FileText,
  BrainCog,
  GraduationCap,
  ShieldCheck,
  Check,
} from "lucide-react";
import { getCtaFeature } from "@/config/ctaFeatures";
import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";
import ThemeToggle from "@/components/common/ThemeToggle";

/**
 * Developer-Native ATS Resume Preview Card
 */
function HomepageAtsResumePreview() {
  return (
    <div className="rounded-xl bg-surface border border-line p-5 sm:p-6 space-y-4 shadow-[var(--gp-shadow-md)]">
      <div className="flex items-center justify-between pb-3.5 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-soft border border-amber-line text-amber-ink flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">Resume ATS Audit</div>
            <div className="text-xs text-ink-muted">Software Engineering Benchmark</div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-ink leading-none">
            92<span className="text-xs text-ink-muted font-normal">/100</span>
          </div>
          <div className="text-[11px] font-mono font-medium text-emerald-ink mt-1">
            Score Passed
          </div>
        </div>
      </div>

      {/* XYZ Transformation Box */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono font-medium text-amber-ink">
          1-Click Google XYZ Formula Transformation (+6 pts)
        </div>
        <div className="p-3.5 rounded-lg bg-surface-2 border border-line space-y-1.5 text-xs leading-relaxed">
          <div className="text-ink-subtle line-through text-[11px] font-mono">
            Worked on backend APIs and improved performance.
          </div>
          <div className="text-ink font-medium text-xs">
            <span className="font-semibold text-emerald-ink">
              Engineered 8 REST microservices
            </span>{" "}
            in Node.js & Redis, reducing P99 latency by 42% at 10k RPM peak.
          </div>
        </div>
      </div>

      {/* Keywords */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {["TypeScript", "Distributed Systems", "Docker", "PostgreSQL", "System Design"].map((kw) => (
          <span
            key={kw}
            className="text-[11px] px-2.5 py-1 rounded-md bg-surface-2 text-ink border border-line flex items-center gap-1 font-mono"
          >
            <Check className="w-3 h-3 text-emerald-ink" />
            {kw}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Developer-Native DSA Sheets Preview Card
 */
function HomepageDsaSheetsPreview() {
  return (
    <div className="rounded-xl bg-surface border border-line p-5 sm:p-6 space-y-4 shadow-[var(--gp-shadow-md)]">
      <div className="flex items-center justify-between pb-3.5 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">28 Curated Study Sheets</div>
            <div className="text-xs text-ink-muted">3,150+ Structured Problems</div>
          </div>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        {[
          { title: "Striver A2Z DSA Course", count: "455 problems" },
          { title: "Blind 75 Curated LeetCode", count: "75 problems" },
          { title: "SDE Sheet (Top 180)", count: "180 problems" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-3 rounded-lg bg-surface-2 border border-line"
          >
            <span className="font-medium text-ink">{item.title}</span>
            <span className="text-[11px] text-ink-muted font-mono">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Developer-Native Mock Interview Preview Card
 */
function HomepageInterviewPreview() {
  return (
    <div className="rounded-xl bg-surface border border-line p-5 sm:p-6 space-y-4 shadow-[var(--gp-shadow-md)]">
      <div className="flex items-center justify-between pb-3.5 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-coral-soft border border-coral-line text-coral-ink flex items-center justify-center shrink-0">
            <BrainCog className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">Adaptive AI Mock Interview</div>
            <div className="text-xs text-ink-muted">Real-Time Speech & Technical Round</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-lg bg-surface-2 border border-line space-y-1">
          <div className="text-xs text-ink-muted">Speech Pacing</div>
          <div className="text-xl font-mono font-bold text-ink">142 WPM</div>
          <div className="text-[11px] font-mono text-emerald-ink">Optimal rhythm · Calm</div>
        </div>
        <div className="p-3.5 rounded-lg bg-surface-2 border border-line space-y-1">
          <div className="text-xs text-ink-muted">Filler Words</div>
          <div className="text-xl font-mono font-bold text-ink">0.2%</div>
          <div className="text-[11px] font-mono text-emerald-ink">High articulation</div>
        </div>
      </div>
    </div>
  );
}

/**
 * SplitAuthLayout component
 */
export default function SplitAuthLayout({ mode = "login" }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const ctaParam = searchParams.get("cta") || searchParams.get("feature") || "general";
  const [selectedCta, setSelectedCta] = useState(ctaParam);

  useEffect(() => {
    if (ctaParam) {
      setSelectedCta(ctaParam);
    }
  }, [ctaParam]);

  const isGeneralOverview = selectedCta === "general" || selectedCta === "default";
  const feature = getCtaFeature(selectedCta);
  const isRegister = mode === "register";

  return (
    <div className="min-h-screen w-full bg-canvas text-ink flex flex-col lg:flex-row overflow-x-hidden font-sans">
      {/* LEFT PANEL: Developer Showcase */}
      <div className="relative w-full lg:w-1/2 min-h-screen bg-canvas flex flex-col justify-between p-8 sm:p-12 lg:p-16 border-t lg:border-t-0 lg:border-r border-line overflow-y-auto order-2 lg:order-1">
        <div className="absolute inset-0 gp-grid-bg opacity-50 pointer-events-none" />
        <div className="relative z-10 space-y-8 w-full max-w-xl mx-auto">
          {/* Top Brand Header */}
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5 group select-none">
              <div className="w-8 h-8 rounded-lg bg-cta text-cta-fg flex items-center justify-center font-mono font-bold text-xs">
                GP
              </div>
              <span className="text-lg font-heading font-bold text-ink tracking-tight">
                get<span className="text-indigo-ink">Placed</span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                to="/"
                className="text-xs font-medium text-ink-muted hover:text-ink transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line hover:border-line-strong"
              >
                <span>Back to Home</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Headline & Description */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl font-heading font-bold text-ink tracking-tight leading-[1.14]">
              {isGeneralOverview
                ? "Everything you need to prepare for placements."
                : feature.title}
            </h1>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {isGeneralOverview
                ? "Build coding depth, optimize your resume ATS score, simulate real interview rounds, and track university eligibility — in one unified workspace."
                : feature.description}
            </p>
          </div>

          {/* Feature Cards or Contextual Preview */}
          {isGeneralOverview ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-surface border border-line space-y-2">
                <div className="w-8 h-8 rounded-lg bg-amber-soft border border-amber-line text-amber-ink flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-ink">
                  Resume ATS Optimizer
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  1-click Google XYZ formula bullet rewrites and keyword gap audits.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-line space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-ink">
                  DSA Sheets (28 Playlists)
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  3,150+ problems from Striver A2Z, Blind 75, and SDE 180.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-line space-y-2">
                <div className="w-8 h-8 rounded-lg bg-coral-soft border border-coral-line text-coral-ink flex items-center justify-center shrink-0">
                  <BrainCog className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-ink">
                  Adaptive AI Interviews
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Real-time speech pacing (WPM), filler words, and STAR scoring.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-surface border border-line space-y-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="text-sm font-semibold text-ink">
                  VTOP Academic Sync
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Official CGPA sync, safe bunks formula, and attendance alerts.
                </p>
              </div>
            </div>
          ) : (
            <div>
              {feature.previewType === "resume" && <HomepageAtsResumePreview />}
              {feature.previewType === "sheets" && <HomepageDsaSheetsPreview />}
              {feature.previewType === "interview" && <HomepageInterviewPreview />}
              {!["resume", "sheets", "interview"].includes(feature.previewType) && (
                <HomepageAtsResumePreview />
              )}
            </div>
          )}
        </div>

        {/* Bottom Assurance */}
        <div className="relative z-10 pt-8 mt-8 border-t border-line flex items-center justify-between text-xs text-ink-muted w-full max-w-xl mx-auto font-mono">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-ink" />
            <span>Private &amp; encrypted student workspace</span>
          </span>
          <span className="text-ink-subtle">TLS 1.3</span>
        </div>
      </div>

      {/* RIGHT PANEL: Auth Form */}
      <div className="w-full lg:w-1/2 min-h-screen bg-surface text-ink flex flex-col justify-center items-center p-6 sm:p-12 lg:p-16 overflow-y-auto order-1 lg:order-2">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Top Brand Header */}
          <div className="flex lg:hidden items-center justify-between pb-3 border-b border-line">
            <Link to="/" className="flex items-center gap-2 group select-none">
              <div className="w-7 h-7 rounded-lg bg-cta text-cta-fg flex items-center justify-center font-mono font-bold text-xs">
                GP
              </div>
              <span className="text-base font-heading font-bold text-ink tracking-tight">
                get<span className="text-indigo-ink">Placed</span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                to="/"
                className="text-xs font-medium text-ink-muted hover:text-ink transition-colors flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-line"
              >
                <span>Home</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-surface-2 border border-line w-full text-xs font-medium">
            <Link
              to={`/login${location.search}`}
              className={`flex-1 py-2 text-center rounded-lg transition-all ${
                !isRegister
                  ? "bg-surface text-ink font-semibold border border-line-strong shadow-[var(--gp-shadow-sm)]"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              Sign In
            </Link>
            <Link
              to={`/register${location.search}`}
              className={`flex-1 py-2 text-center rounded-lg transition-all ${
                isRegister
                  ? "bg-surface text-ink font-semibold border border-line-strong shadow-[var(--gp-shadow-sm)]"
                  : "text-ink-muted hover:text-ink border border-transparent"
              }`}
            >
              Create Account
            </Link>
          </div>

          {/* Form Header Label */}
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight">
              {isRegister ? "Create Account" : "Sign In"}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              {isRegister
                ? "Enter your details to create your candidate account."
                : "Enter your credentials to access your placement cockpit."}
            </p>
          </div>

          {/* Active Auth Form */}
          {isRegister ? <RegisterForm /> : <LoginForm />}

          {/* Minimal Terms Note */}
          <div className="text-center text-xs text-ink-subtle">
            Your privacy is protected. View{" "}
            <Link to="/privacy" className="underline text-ink-muted hover:text-ink transition-colors">
              Privacy Policy
            </Link>{" "}
            &amp;{" "}
            <Link to="/terms" className="underline text-ink-muted hover:text-ink transition-colors">
              Terms
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
