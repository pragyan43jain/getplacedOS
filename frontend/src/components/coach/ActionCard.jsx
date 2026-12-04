import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Terminal,
  Layers,
  Target,
  Building2,
  FileText,
  Mic,
  Briefcase,
  GraduationCap,
  TrendingUp,
  Swords,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Award,
  Database,
  User,
  FolderGit2,
  BookOpen,
} from "lucide-react";

const DEFAULT_BTN_CLASS = "bg-cta hover:bg-cta-hover text-cta-fg font-semibold";

const TONE = {
  indigo: {
    badgeClass: "bg-indigo-soft text-indigo-ink border-indigo-line",
    accentBorder: "hover:border-indigo-line",
    iconBox: "bg-indigo-soft border-indigo-line text-indigo-ink",
  },
  emerald: {
    badgeClass: "bg-emerald-soft text-emerald-ink border-emerald-line",
    accentBorder: "hover:border-emerald-line",
    iconBox: "bg-emerald-soft border-emerald-line text-emerald-ink",
  },
  amber: {
    badgeClass: "bg-amber-soft text-amber-ink border-amber-line",
    accentBorder: "hover:border-amber-line",
    iconBox: "bg-amber-soft border-amber-line text-amber-ink",
  },
  blue: {
    badgeClass: "bg-blue-soft text-blue-ink border-blue-line",
    accentBorder: "hover:border-blue-line",
    iconBox: "bg-blue-soft border-blue-line text-blue-ink",
  },
  coral: {
    badgeClass: "bg-coral-soft text-coral-ink border-coral-line",
    accentBorder: "hover:border-coral-line",
    iconBox: "bg-coral-soft border-coral-line text-coral-ink",
  },
  neutral: {
    badgeClass: "bg-surface-2 text-ink-muted border-line",
    accentBorder: "hover:border-line-strong",
    iconBox: "bg-surface-2 border-line text-ink-muted",
  },
};

export function getActionCardMeta(url = "") {
  if (!url) {
    return {
      type: "general",
      category: "ACTION",
      title: "Explore Platform Surface",
      description: "Navigate to this section to view details and update progress.",
      icon: Sparkles,
      ...TONE.neutral,
      btnText: "Open Surface",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/coding") || url.includes("/app/problems")) {
    const slug = (
      url.split("/app/coding/")[1] ||
      url.split("/app/problems/")[1] ||
      ""
    )
      .split("?")[0]
      .replace(/\/$/, "");

    const formattedTitle = slug
      ? `Solve: ${slug
          .split("-")
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
          .join(" ")}`
      : "Coding Sandbox";

    return {
      type: "coding",
      category: "CODING",
      title: formattedTitle,
      description: slug
        ? `Open problem #${slug} in the code editor with automated testcase runner.`
        : "Interactive coding editor with multi-language testcase runner.",
      icon: Terminal,
      ...TONE.emerald,
      btnText: slug ? "Open Problem" : "Launch Editor",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/sheets") || url.includes("/app/dsa")) {
    return {
      type: "dsa",
      category: "STUDY PLAN",
      title: "DSA Curricula & Problem Sheets",
      description: "Curated problem lists and topic tutorials with progress tracking.",
      icon: Layers,
      ...TONE.indigo,
      btnText: "View Curricula",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/roadmap")) {
    return {
      type: "roadmap",
      category: "ROADMAP",
      title: "Placement Roadmap",
      description: "Milestone sprints, weekly objectives, and study schedules.",
      icon: Target,
      ...TONE.indigo,
      btnText: "View Roadmap",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/milestones")) {
    return {
      type: "milestones",
      category: "MILESTONES",
      title: "Placement Milestones",
      description: "Track completion milestones and preparation velocity.",
      icon: Award,
      ...TONE.amber,
      btnText: "View Milestones",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/progress")) {
    return {
      type: "progress",
      category: "PROGRESS",
      title: "Readiness Tracker",
      description: "Track readiness score, velocity, and preparation metrics.",
      icon: TrendingUp,
      ...TONE.emerald,
      btnText: "View Progress",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/company-intel")) {
    return {
      type: "company",
      category: "COMPANY INTEL",
      title: "Company Hiring Intelligence",
      description: "Interview formats, topic distributions, and benchmark scores.",
      icon: Building2,
      ...TONE.blue,
      btnText: "View Intel",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/resume")) {
    return {
      type: "resume",
      category: "RESUME ATS",
      title: "Resume ATS Scanner",
      description: "Upload resume PDF to inspect ATS score and keyword matching.",
      icon: FileText,
      ...TONE.indigo,
      btnText: "Scan Resume",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/hr-prep")) {
    return {
      type: "hr",
      category: "BEHAVIORAL",
      title: "Behavioral & HR Preparation",
      description: "STAR method responses and leadership behavioral questions.",
      icon: BookOpen,
      ...TONE.amber,
      btnText: "Start Prep",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/interview")) {
    return {
      type: "interview",
      category: "MOCK INTERVIEW",
      title: "Mock Interview Simulator",
      description: "Simulated technical and behavioral practice with feedback.",
      icon: Mic,
      ...TONE.coral,
      btnText: "Start Interview",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/job") || url.includes("/app/jobs")) {
    return {
      type: "job",
      category: "JOB MATCHING",
      title: "Matching Tech Jobs",
      description: "Software engineering openings matching your skill profile.",
      icon: Briefcase,
      ...TONE.blue,
      btnText: "Browse Jobs",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/vtop")) {
    return {
      type: "vtop",
      category: "VTOP SYNC",
      title: "University VTOP Sync",
      description: "Sync university attendance, CGPA history, and grade records.",
      icon: Database,
      ...TONE.neutral,
      btnText: "Sync VTOP",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/academics")) {
    return {
      type: "academics",
      category: "ACADEMICS",
      title: "Academic Ledger",
      description: "Verify university CGPA cutoffs, credits, and eligibility status.",
      icon: GraduationCap,
      ...TONE.neutral,
      btnText: "View Academics",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/arena")) {
    return {
      type: "arena",
      category: "ARENA",
      title: "Coding Arena Contests",
      description: "Practice contests with timed evaluations and scoring.",
      icon: Swords,
      ...TONE.amber,
      btnText: "Enter Arena",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/profile")) {
    return {
      type: "profile",
      category: "PROFILE",
      title: "Candidate Profile",
      description: "Manage targets, connected profiles, and academic details.",
      icon: User,
      ...TONE.neutral,
      btnText: "Manage Profile",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/development")) {
    return {
      type: "development",
      category: "PROJECTS",
      title: "Development Projects",
      description: "Full-stack project specifications and architecture assignments.",
      icon: FolderGit2,
      ...TONE.indigo,
      btnText: "View Projects",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  if (url.includes("/app/coach") || url.includes("/onboarding")) {
    return {
      type: "coach",
      category: "CAREER COACH",
      title: "Career Coach Studio",
      description: "Interactive placement advisory, benchmark evaluation, and gap analysis.",
      icon: Sparkles,
      ...TONE.emerald,
      btnText: "Open Coach",
      btnClass: DEFAULT_BTN_CLASS,
    };
  }

  return {
    type: "general",
    category: "ACTION",
    title: "Explore Platform Surface",
    description: "Navigate to this section to view details and update progress.",
    icon: Sparkles,
    ...TONE.neutral,
    btnText: "Open Surface",
    btnClass: DEFAULT_BTN_CLASS,
  };
}

export default function ActionCard({
  url = "",
  customTitle,
  customDescription,
  action,
  onAction = () => {},
}) {
  const navigate = useNavigate();
  const targetUrl = url || action?.url || "";
  const title = customTitle || action?.label || action?.title;
  const description = customDescription || action?.description;

  const meta = getActionCardMeta(targetUrl);
  const Icon = meta.icon;
  const isInternal =
    targetUrl.startsWith("/app") ||
    (targetUrl.startsWith("/") && !targetUrl.startsWith("//"));

  const handleClick = (e) => {
    e.preventDefault();
    if (!targetUrl) return;
    onAction?.();
    if (isInternal) {
      navigate(targetUrl);
    } else {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick(e);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`my-2 p-3.5 rounded-xl bg-surface-2/80 border border-line ${meta.accentBorder} hover:bg-surface-hover transition-all duration-150 cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 select-none focus:outline-none focus:ring-2 focus:ring-indigo-accent/25`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${meta.iconBox}`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider font-semibold ${meta.badgeClass}`}
            >
              {meta.category}
            </span>
          </div>
          <h4 className="text-xs font-heading font-semibold text-ink tracking-tight group-hover:text-indigo-ink transition-colors truncate">
            {title || meta.title}
          </h4>
          <p className="text-[11px] text-ink-muted leading-relaxed max-w-xl break-words line-clamp-2 sm:line-clamp-none">
            {description || meta.description}
          </p>
        </div>
      </div>

      <div className="shrink-0 w-full sm:w-auto flex justify-end">
        <button
          type="button"
          onClick={handleClick}
          className={`w-full sm:w-auto text-xs px-3.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${meta.btnClass}`}
        >
          <span>{meta.btnText}</span>
          {isInternal ? (
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          ) : (
            <ExternalLink className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
