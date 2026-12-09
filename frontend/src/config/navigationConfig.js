import {
  Home,
  Briefcase,
  FileText,
  Terminal,
  GraduationCap,
  Target,
  Sparkles,
  Layers,
  FolderGit2,
  Compass,
  ShieldCheck,
  Building2,
  HelpCircle,
  TrendingUp,
  Swords,
  Award,
  BrainCog,
  BookOpen,
  Users,
} from "lucide-react";

export const OVERVIEW_NAV_ITEM = {
  id: "overview",
  title: "Overview",
  url: "/app",
  icon: Home,
  cta: "general",
  desc: "Placement readiness cockpit & skill gaps",
};

/**
 * Generalized navigation groups with their specialized child routes.
 * Shared across AppSidebar, Workspace Header (Layout), and Public Navbar.
 */
export const GENERALIZED_NAV_GROUPS = [
  {
    id: "strategy",
    label: "Strategy",
    icon: Target,
    items: [
      {
        title: "Career Roadmap",
        url: "/app/roadmap",
        icon: Target,
        cta: "roadmap",
        desc: "Personalized milestone sprints & calendar",
      },
      {
        title: "getPlaced Coach",
        url: "/app/coach",
        icon: Sparkles,
        badge: "AI",
        cta: "general",
        desc: "Interactive AI placement mentor & audit",
      },
      {
        title: "Profession Consult",
        url: "/app/consult",
        icon: Users,
        badge: "1st Free",
        cta: "general",
        desc: "1:1 industry mentors & readiness-briefed audits",
      },
      {
        title: "Progress Tracker",
        url: "/app/progress",
        icon: TrendingUp,
        cta: "general",
        desc: "Readiness trajectory & prep velocity",
      },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: Terminal,
    items: [
      {
        title: "Coding IDE",
        url: "/app/coding",
        icon: Terminal,
        cta: "coding",
        desc: "Monaco editor & multi-language runner",
      },
      {
        title: "Study Sheets",
        url: "/app/sheets",
        icon: Layers,
        cta: "sheets",
        desc: "28 curated DSA sheets & offline guides",
      },
      {
        title: "Dev Projects",
        url: "/app/development",
        icon: FolderGit2,
        cta: "general",
        desc: "GitHub portfolio & project strength audit",
      },
    ],
  },
  {
    id: "prep",
    label: "Prep & ATS",
    icon: FileText,
    items: [
      {
        title: "Resume ATS",
        url: "/app/resume",
        icon: FileText,
        cta: "resume",
        desc: "ATS scoring & 1-click XYZ rewrites",
      },
      {
        title: "AI Interview",
        url: "/app/interview",
        icon: BrainCog,
        badge: "AI",
        cta: "interview",
        desc: "Adaptive technical & speech mock rounds",
      },
      {
        title: "HR & Behavioral",
        url: "/app/hr-prep",
        icon: HelpCircle,
        cta: "hr_prep",
        desc: "STAR story bank & leadership prep",
      },
      {
        title: "Company Intel",
        url: "/app/company-intel",
        icon: Building2,
        cta: "company_intel",
        desc: "Hiring bars, CTC bands & interview formats",
      },
    ],
  },
  {
    id: "careers",
    label: "Careers",
    icon: Briefcase,
    items: [
      {
        title: "Jobs Market",
        url: "/app/jobs",
        icon: Briefcase,
        cta: "jobs",
        desc: "Matched software openings & hiring feed",
      },
      {
        title: "Role Fit AI",
        url: "/app/role-fit",
        icon: Compass,
        cta: "role_fit",
        desc: "Diagnostic role-match analysis",
      },
      {
        title: "Can I Apply?",
        url: "/app/can-i-apply",
        icon: ShieldCheck,
        cta: "can_i_apply",
        desc: "Company cutoff & eligibility verifier",
      },
      {
        title: "Placement Arena",
        url: "/app/arena",
        icon: Swords,
        cta: "coding",
        desc: "Weekly challenges & squad leaderboards",
      },
      {
        title: "Milestones",
        url: "/app/milestones",
        icon: Award,
        cta: "roadmap",
        desc: "Earned badges, streaks & prestige tiers",
      },
    ],
  },
  {
    id: "academics",
    label: "Academics",
    icon: GraduationCap,
    items: [
      {
        title: "Academics",
        url: "/app/academics",
        icon: GraduationCap,
        cta: "academics",
        desc: "CGPA target calculator & company cutoffs",
      },
      {
        title: "VTOP Sync",
        url: "/app/vtop",
        icon: BookOpen,
        badge: "Live",
        cta: "academics",
        desc: "Live attendance, grades & VHelp notes",
      },
    ],
  },
];

/**
 * Check if a nav item URL matches the current pathname (including legacy aliases).
 */
export function isNavItemActive(url, currentPath) {
  if (!currentPath) return false;
  if (url === "/app") {
    return currentPath === "/app" || currentPath === "/app/";
  }
  if (currentPath.startsWith(url)) {
    return true;
  }
  if (url === "/app/jobs" && currentPath.startsWith("/app/job")) {
    return true;
  }
  if (url === "/app/role-fit" && currentPath.startsWith("/app/which-role-fits-me")) {
    return true;
  }
  if (url === "/app/sheets" && (currentPath.startsWith("/app/dsa") || currentPath.startsWith("/app/library"))) {
    return true;
  }
  if (url === "/app/coding" && currentPath.startsWith("/app/problems")) {
    return true;
  }
  return false;
}

/**
 * Find the generalized group ID containing the currently active route.
 */
export function findActiveGroupId(currentPath) {
  const match = GENERALIZED_NAV_GROUPS.find((group) =>
    group.items.some((item) => isNavItemActive(item.url, currentPath))
  );
  return match?.id || null;
}
