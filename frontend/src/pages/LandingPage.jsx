import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Hero from "./Hero";
import FeaturesGrid from "./Feature";
import Footer from "./Footer";
import GpMarquee from "../components/gp/GpMarquee";
import GpBadge from "../components/gp/GpBadge";
import { getCtaHref } from "@/utils/authUtils";
import {
  ChevronDown,
  ArrowRight,
  Code2,
  FileText,
  BrainCog,
  ShieldCheck,
  Target,
  Zap,
} from "lucide-react";

/**
 * 5-Step Placement Workflow Section
 */
function WorkflowSection() {
  const steps = [
    {
      num: "01",
      title: "Set Ambition & Profile",
      desc: "Select your dream employer (e.g. Microsoft, Google) and target role to calibrate your benchmark roadmap.",
      icon: Target,
      cta: "roadmap",
      targetPath: "/app/roadmap",
    },
    {
      num: "02",
      title: "Master DSA Playlists",
      desc: "Solve structured topic sheets (Striver A2Z, Blind 75, SDE 180) with offline tutorials and Monaco IDE sandboxes.",
      icon: Code2,
      cta: "sheets",
      targetPath: "/app/sheets",
    },
    {
      num: "03",
      title: "Optimize ATS Resume",
      desc: "Audit your resume against company screening algorithms and apply 1-click XYZ impact rewrites.",
      icon: FileText,
      cta: "resume",
      targetPath: "/app/resume",
    },
    {
      num: "04",
      title: "Simulate Mock Interviews",
      desc: "Practice technical architecture and STAR behavioral questions with adaptive AI feedback.",
      icon: BrainCog,
      cta: "interview",
      targetPath: "/app/interview",
    },
    {
      num: "05",
      title: "Apply with Confidence",
      desc: "Match verified readiness against curated job openings and university eligibility criteria.",
      icon: ShieldCheck,
      cta: "jobs",
      targetPath: "/app/jobs",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-canvas text-ink border-b border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <GpBadge theme="indigo" size="sm">
            Proven Strategy
          </GpBadge>
          <h2 className="text-2xl sm:text-4xl font-heading font-bold text-ink tracking-tight">
            How getPlaced Works
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            A structured 5-step methodology taking engineering candidates from baseline calibration to Tier-1 offers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.num}
                to={getCtaHref(s.cta, "login", s.targetPath)}
                className="p-5 rounded-xl bg-surface border border-line hover:border-indigo-line hover:bg-surface-hover flex flex-col justify-between space-y-4 transition-all group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-semibold text-indigo-ink bg-indigo-soft border border-indigo-line px-2 py-0.5 rounded-md">
                      {s.num}
                    </span>
                    <Icon className="w-4 h-4 text-ink-muted group-hover:text-indigo-ink transition-colors" />
                  </div>

                  <h3 className="text-sm font-semibold text-ink group-hover:text-indigo-ink transition-colors">
                    {s.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-line flex items-center gap-1 text-[11px] font-mono font-medium text-ink-subtle group-hover:text-indigo-ink transition-colors">
                  <span>Explore Step</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Clean FAQ Section
 */
function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: "How does the AI Resume ATS Optimizer calculate its score?",
      a: "The optimizer parses your resume against specific company job descriptions and industry benchmarks. It scores keyword match density, XYZ formula quantification, and formatting readability out of 100.",
    },
    {
      q: "How is getPlaced different from regular LeetCode or YouTube playlists?",
      a: "getPlaced unifies all placement preparation dimensions in one workspace: 28 structured DSA sheets, AI resume ATS auditing, real-time mock interviews, and university VTOP cutoff intelligence.",
    },
    {
      q: "Can I practice coding problems directly in getPlaced?",
      a: "Yes. Our Coding Workspace includes an integrated Monaco IDE with multi-language execution (Python, C++, Java, JS) and instant test-case validation.",
    },
    {
      q: "Is candidate data kept private and secure?",
      a: "Yes. Candidate resumes, performance metrics, and interview transcripts are encrypted and completely private. We never share student data with public models.",
    },
    {
      q: "How does VTOP Academic Sync work?",
      a: "VTOP sync authenticates directly with your university student portal using encrypted session tokens to reflect authoritative CGPA, attendance records, and placement eligibility.",
    },
  ];

  return (
    <section id="faqs" className="py-20 md:py-28 bg-canvas text-ink border-b border-line">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2.5">
          <GpBadge theme="emerald" size="sm">
            Frequently Asked Questions
          </GpBadge>
          <h2 className="text-2xl sm:text-4xl font-heading font-bold text-ink tracking-tight">
            Everything You Need to Know
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Common questions about preparing for placement season with getPlaced.
          </p>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? "bg-surface border-line-strong"
                    : "bg-surface/60 border-line hover:border-line-strong"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer font-medium text-sm sm:text-base text-ink"
                >
                  <span>{faq.q}</span>
                  <div
                    className={`w-6 h-6 rounded-md bg-surface-2 border border-line flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-ink" : "text-ink-muted"
                    }`}
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 text-xs sm:text-sm text-ink-muted leading-relaxed border-t border-line">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Final Call-to-Action Banner
 */
function FinalCtaSection() {
  return (
    <section className="py-20 md:py-24 bg-canvas text-ink relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl border border-line-strong bg-surface p-8 sm:p-14 text-center overflow-hidden shadow-[var(--gp-shadow-lg)]">
          <div className="absolute inset-0 gp-hero-glow pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="w-11 h-11 rounded-xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center mx-auto">
              <Zap className="w-5 h-5" />
            </div>

            <h2 className="text-2xl sm:text-4xl font-heading font-bold tracking-tight text-ink leading-tight">
              Prepare smarter for your placement season.
            </h2>

            <p className="text-xs sm:text-sm text-ink-muted max-w-xl mx-auto leading-relaxed">
              Calibrate your target company roadmap, ship stronger resumes, and practice interview rounds inside one unified workspace.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={getCtaHref("general", "register")}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg font-semibold text-sm transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer"
              >
                <span>Get Started for Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line font-medium text-sm transition-colors"
              >
                <span>Sign In to Workspace</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden w-full max-w-full bg-canvas text-ink min-h-screen font-sans">
      <Navbar />
      <Hero />
      <GpMarquee />
      <FeaturesGrid />
      <WorkflowSection />
      <FaqSection />
      <FinalCtaSection />
      <Footer />
    </div>
  );
}
