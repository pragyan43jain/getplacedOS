import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Code2,
  FileText,
  BrainCog,
  GraduationCap,
  ChevronRight,
  Terminal,
  CheckCircle2,
} from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";
import { getCtaHref, enterDemoSession } from "@/utils/authUtils";

export default function Hero() {
  const navigate = useNavigate();

  const handleOpenDemo = () => {
    enterDemoSession();
    navigate("/app");
  };
  return (
    <section className="relative w-full pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden bg-canvas text-ink border-b border-line">
      {/* Architectural Grid & Ambient Radial Spotlight */}
      <div
        className="absolute inset-0 gp-grid-bg pointer-events-none opacity-80"
        style={{
          maskImage: "radial-gradient(ellipse 75% 65% at 50% 25%, black 35%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 25%, black 35%, transparent 100%)",
        }}
      />
      <div className="absolute inset-0 gp-hero-glow pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Eyebrow Pill */}
          <Link
            to={getCtaHref("general", "register")}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-line hover:border-line-strong text-[11px] font-mono font-medium text-ink-muted hover:text-ink transition-all shadow-[var(--gp-shadow-sm)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent animate-pulse" />
            <span className="tracking-wider uppercase">Placement Operating System</span>
            <span className="text-line-strong">|</span>
            <span className="text-indigo-ink inline-flex items-center gap-0.5">
              Start Calibration <ChevronRight className="w-3 h-3" />
            </span>
          </Link>

          {/* Main Editorial Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-[56px] font-heading font-bold text-ink max-w-4xl tracking-tight leading-[1.08]">
            Everything you need to{" "}
            <span className="bg-gradient-to-r from-indigo-ink via-ink to-emerald-ink bg-clip-text text-transparent">
              prepare for placements.
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl font-normal leading-relaxed">
            Build coding depth, optimize your resume ATS score, simulate technical and HR rounds, and monitor university eligibility — unified in one developer-first cockpit.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <Link
              to={getCtaHref("general", "register")}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-sm font-semibold transition-all shadow-[var(--gp-shadow-sm)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Free Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleOpenDemo}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Live Demo Workspace</span>
            </button>

            <a
              href="#features"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-surface hover:bg-surface-hover text-ink border border-line hover:border-line-strong text-sm font-medium transition-all flex items-center justify-center gap-2"
            >
              <span>Explore Platform</span>
            </a>
          </div>

          {/* 4 Core Pillars Quick Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 w-full max-w-3xl text-left">
            <Link
              to={getCtaHref("sheets", "login", "/app/sheets")}
              className="p-3 rounded-xl bg-surface/90 border border-line hover:border-indigo-line hover:bg-surface flex items-center gap-2.5 transition-all group"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
                <Code2 className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink truncate group-hover:text-indigo-ink transition-colors">
                  DSA Playlists
                </div>
                <div className="text-[10px] font-mono text-ink-subtle">28 curated</div>
              </div>
            </Link>

            <Link
              to={getCtaHref("resume", "login", "/app/resume")}
              className="p-3 rounded-xl bg-surface/90 border border-line hover:border-amber-line hover:bg-surface flex items-center gap-2.5 transition-all group"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-soft border border-amber-line text-amber-ink flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink truncate group-hover:text-amber-ink transition-colors">
                  ATS Optimizer
                </div>
                <div className="text-[10px] font-mono text-ink-subtle">XYZ rewrite</div>
              </div>
            </Link>

            <Link
              to={getCtaHref("interview", "login", "/app/interview")}
              className="p-3 rounded-xl bg-surface/90 border border-line hover:border-coral-line hover:bg-surface flex items-center gap-2.5 transition-all group"
            >
              <div className="w-7 h-7 rounded-lg bg-coral-soft border border-coral-line text-coral-ink flex items-center justify-center shrink-0">
                <BrainCog className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink truncate group-hover:text-coral-ink transition-colors">
                  Mock Interviews
                </div>
                <div className="text-[10px] font-mono text-ink-subtle">AI adaptive</div>
              </div>
            </Link>

            <Link
              to={getCtaHref("academics", "login", "/app/academics")}
              className="p-3 rounded-xl bg-surface/90 border border-line hover:border-emerald-line hover:bg-surface flex items-center gap-2.5 transition-all group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink flex items-center justify-center shrink-0">
                <GraduationCap className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink truncate group-hover:text-emerald-ink transition-colors">
                  Academic Intel
                </div>
                <div className="text-[10px] font-mono text-ink-subtle">VTOP synced</div>
              </div>
            </Link>
          </div>

          {/* Developer Cockpit Product Preview Window */}
          <div className="w-full max-w-4xl pt-6">
            <div className="bg-surface border border-line-strong rounded-2xl overflow-hidden shadow-[var(--gp-shadow-lg)] text-left">
              {/* Window Chrome */}
              <div className="px-4 py-3 bg-surface-2/80 border-b border-line flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-coral-ink/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-ink/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-ink/60" />
                  </div>
                  <div className="ml-2 flex items-center gap-1.5 text-[11px] font-mono text-ink-muted truncate">
                    <Terminal className="w-3 h-3 text-indigo-ink shrink-0" />
                    <span className="truncate">getplaced-os / readiness — Microsoft SDE Track</span>
                  </div>
                </div>

                <Link
                  to={getCtaHref("roadmap", "login", "/app/roadmap")}
                  className="hover:opacity-90 transition-opacity shrink-0"
                >
                  <GpBadge theme="mint" size="sm" dot>
                    84% Target Readiness
                  </GpBadge>
                </Link>
              </div>

              {/* Metrics Grid */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                  <Link
                    to={getCtaHref("coding", "login", "/app/coding")}
                    className="p-4 rounded-xl bg-surface-2/70 hover:bg-surface-hover border border-line hover:border-indigo-line space-y-2 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-ink-muted font-medium">
                      <span>Coding & DSA</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-indigo-ink transition-opacity" />
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-mono font-bold text-ink">154</span>
                      <span className="text-[11px] font-mono text-indigo-ink">Solved · 84%</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface border border-line rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-accent w-[84%] rounded-full" />
                    </div>
                  </Link>

                  <Link
                    to={getCtaHref("resume", "login", "/app/resume")}
                    className="p-4 rounded-xl bg-surface-2/70 hover:bg-surface-hover border border-line hover:border-emerald-line space-y-2 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-ink-muted font-medium">
                      <span>Resume ATS</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-emerald-ink transition-opacity" />
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-mono font-bold text-ink">88 / 100</span>
                      <span className="text-[11px] font-mono text-emerald-ink">Verified</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface border border-line rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-accent w-[88%] rounded-full" />
                    </div>
                  </Link>

                  <Link
                    to={getCtaHref("academics", "login", "/app/academics")}
                    className="p-4 rounded-xl bg-surface-2/70 hover:bg-surface-hover border border-line hover:border-amber-line space-y-2 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-ink-muted font-medium">
                      <span>Academic Standing</span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-amber-ink transition-opacity" />
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-mono font-bold text-ink">8.84 CGPA</span>
                      <span className="text-[11px] font-mono text-emerald-ink">0 Arrears</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface border border-line rounded-full overflow-hidden">
                      <div className="h-full bg-amber-accent w-full rounded-full" />
                    </div>
                  </Link>
                </div>

                {/* Telemetry Console Line */}
                <div className="px-3.5 py-2.5 rounded-lg bg-canvas border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink shrink-0" />
                    <span>
                      <span className="text-ink font-semibold">Next High-Yield Action:</span>{" "}
                      Solve 2 Graph BFS/DFS problems to cross Tier-1 cutoff (+4% readiness)
                    </span>
                  </div>
                  <span className="text-indigo-ink shrink-0">⌘K Quick Jump</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
