import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import gsap from "gsap";
import { Link } from "react-router-dom";
import {
  FolderGit2,
  GitFork,
  Star,
  Globe,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Code2,
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Check,
  ChevronRight,
  Play,
  X,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import GitHubConnectCard from "@/components/github/GitHubConnectCard";
import { getDevMentorCopy } from "@/utils/dynamicCopy";

const DEV_LEARNING_TRACKS = [
  {
    id: "microservices",
    title: "Microservices Architecture & Resilience",
    category: "System Design",
    level: "Advanced",
    duration: "4.5 hrs",
    targetRoute: "/app/roadmap?track=system-design",
    topics: ["Event-Driven Architectures", "Circuit Breaker Pattern", "Kafka / RabbitMQ", "Service Mesh Basics"],
    description: "Design decoupled distributed systems with high availability, idempotent consumer APIs, and graceful degradation.",
  },
  {
    id: "docker-k8s",
    title: "Docker Containerization & Kubernetes Orchestration",
    category: "DevOps & Cloud",
    level: "Intermediate",
    duration: "3.5 hrs",
    targetRoute: "/app/roadmap?track=devops",
    topics: ["Multi-Stage Dockerfiles", "Pod Scheduling & Services", "Ingress & TLS", "Helm Charts"],
    description: "Package production services into lightweight containers and deploy scalable clusters on cloud infrastructure.",
  },
  {
    id: "caching-db",
    title: "High-Throughput Caching & Database Indexing",
    category: "Backend & Data",
    level: "Intermediate",
    duration: "3.0 hrs",
    targetRoute: "/app/roadmap?track=backend",
    topics: ["Redis Write-Through / Cache-Aside", "B-Tree vs Hash Indexing", "Query Execution Plans", "Connection Pooling"],
    description: "Eliminate API latency bottlenecks by optimizing PostgreSQL / MySQL schema indexes and distributed Redis memory tiers.",
  },
  {
    id: "security-auth",
    title: "Production Authentication, OAuth2 & Security",
    category: "Security",
    level: "Intermediate",
    duration: "2.5 hrs",
    targetRoute: "/app/roadmap?track=security",
    topics: ["JWT Refresh Rotation", "OAuth2 PKCE Flow", "CSRF & CORS Hardening", "Rate Limiting & WAF"],
    description: "Implement enterprise-grade authentication with cryptographically secure token lifecycles and OWASP top-10 defense.",
  },
  {
    id: "frontend-perf",
    title: "React Enterprise Architecture & Web Performance",
    category: "Frontend",
    level: "Advanced",
    duration: "3.8 hrs",
    targetRoute: "/app/roadmap?track=frontend",
    topics: ["Code Splitting & Lazy Loading", "Core Web Vitals (LCP, INP, CLS)", "Server-Side Rendering (SSR)", "State Architecture"],
    description: "Build zero-layout-shift UI experiences with minimal JavaScript bundle sizes and sub-100ms interaction latency.",
  },
  {
    id: "ci-cd",
    title: "Automated CI/CD Pipelines & Testing Automation",
    category: "DevOps",
    level: "Intermediate",
    duration: "2.0 hrs",
    targetRoute: "/app/roadmap?track=ci-cd",
    topics: ["GitHub Actions Workflows", "Automated Linting & Test Suites", "Staging Environments", "Semantic Versioning"],
    description: "Automate continuous testing, image building, and zero-downtime deployment pipelines triggered on main branch merges.",
  },
];

export default function Development() {
  const containerRef = useRef(null);

  // Tab State: 'overview' | 'projects' | 'technologies' | 'requirements' | 'deployment' | 'learning'
  const [activeTab, setActiveTab] = useState("overview");

  // Dynamic Learning Tracks Progress State
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      const saved = localStorage.getItem("getplaced_dev_completed_topics");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleTopicCompletion = (trackId, topic) => {
    setCompletedTopics((prev) => {
      const trackSet = new Set(prev[trackId] || []);
      if (trackSet.has(topic)) {
        trackSet.delete(topic);
      } else {
        trackSet.add(topic);
      }
      const updated = { ...prev, [trackId]: Array.from(trackSet) };
      try {
        localStorage.setItem("getplaced_dev_completed_topics", JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const getTrackProgress = (track) => {
    const userTopics = completedTopics[track.id] || [];
    if (!track.topics || track.topics.length === 0) return 0;
    return Math.min(100, Math.round((userTopics.length / track.topics.length) * 100));
  };

  // Data State
  const [userProfile, setUserProfile] = useState(null);
  const [githubProfile, setGithubProfile] = useState(null);
  const [gapData, setGapData] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncingGithub, setSyncingGithub] = useState(false);

  // Deployment Tester State
  const [testUrl, setTestUrl] = useState("");
  const [testingUrl, setTestingUrl] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [selectedRepoModal, setSelectedRepoModal] = useState(null);

  // Fetch all initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, githubRes, gapRes, readinessRes] = await Promise.allSettled([
        axios.get(`${NODE_API_URL}/api/users/profile`, { withCredentials: true }),
        axios.get(`${NODE_API_URL}/api/github/profile`, { withCredentials: true }),
        axios.get(`${NODE_API_URL}/api/gap-analysis`, { withCredentials: true }),
        axios.get(`${NODE_API_URL}/api/readiness`, { withCredentials: true }),
      ]);

      if (profileRes.status === "fulfilled" && profileRes.value?.data) {
        setUserProfile(profileRes.value.data);
      }
      if (githubRes.status === "fulfilled" && githubRes.value?.data?.connected) {
        setGithubProfile(githubRes.value.data.profile);
      } else {
        setGithubProfile(null);
      }
      if (gapRes.status === "fulfilled" && gapRes.value?.data) {
        setGapData(gapRes.value.data);
      }
      if (readinessRes.status === "fulfilled" && readinessRes.value?.data) {
        setReadiness(readinessRes.value.data);
      }
    } catch (err) {
      console.error("Failed to load Development workspace data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // GSAP animation on tab change
  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(
        containerRef.current.querySelectorAll(".gsap-reveal"),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
      );
    }
  }, [activeTab, loading]);

  // Sync GitHub Trigger
  const handleRefreshGithub = async () => {
    setSyncingGithub(true);
    try {
      const res = await axios.post(`${NODE_API_URL}/api/github/sync`, {}, { withCredentials: true });
      if (res.data?.profile) {
        setGithubProfile(res.data.profile);
      }
      fetchData();
    } catch (err) {
      console.warn("GitHub sync failed:", err);
    } finally {
      setSyncingGithub(false);
    }
  };

  // Test Live URL
  const handleVerifyLiveUrl = async (e) => {
    if (e) e.preventDefault();
    if (!testUrl.trim()) return;

    setTestingUrl(true);
    setTestResult(null);
    try {
      const res = await axios.get(`${NODE_API_URL}/api/github/verify-live`, {
        params: { url: testUrl.trim() },
        withCredentials: true,
      });
      setTestResult(res.data);
    } catch (err) {
      setTestResult({
        isLive: false,
        statusCode: 0,
        responseTimeMs: null,
        message: err.response?.data?.message || "Failed to reach host or connection timed out.",
      });
    } finally {
      setTestingUrl(false);
    }
  };

  // Extract technologies and projects categories from gapData
  const technologiesCategory = useMemo(() => {
    return gapData?.categories?.find((c) => c.id === "technologies") || null;
  }, [gapData]);

  const projectsCategory = useMemo(() => {
    return gapData?.categories?.find((c) => c.id === "projects") || null;
  }, [gapData]);

  const projectScore =
    githubProfile?.projectScore ??
    readiness?.dimensions?.projects?.score ??
    (projectsCategory?.currentLevel ? Math.round(projectsCategory.currentLevel * 10) : null);

  const targetScore = readiness?.dimensions?.projects?.requiredScore ?? null;

  const devMentor = useMemo(() => {
    return getDevMentorCopy({
      projectScore,
      targetScore: targetScore || 70,
      repoCount: githubProfile?.publicReposCount || (githubProfile?.repositories ? githubProfile.repositories.length : 0),
      targetCompany: userProfile?.targetCompany,
      topFramework: githubProfile?.languages?.[0]?.languageName,
    });
  }, [projectScore, targetScore, githubProfile, userProfile]);

  return (
    <main className="overflow-x-hidden w-full max-w-full min-h-screen bg-canvas gp-dot-bg text-ink p-4 md:p-8 lg:p-10 font-sans selection:bg-indigo-soft selection:text-ink">
      <div ref={containerRef} className="max-w-6xl mx-auto space-y-8">
        
        {/* Workspace Top Header */}
        <header className="gsap-reveal flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-line pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-line text-ink-muted text-xs font-medium font-sans">
              <FolderGit2 className="w-3.5 h-3.5 text-indigo-ink" />
              <span>Engineering Portfolio &amp; Deployments</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-ink tracking-tight">
              {devMentor.heading}
            </h1>
            <p className="text-ink-muted text-xs sm:text-sm leading-relaxed max-w-2xl">
              {devMentor.subtitle}
            </p>
          </div>

          {/* Quick Actions & Status */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {githubProfile ? (
              <button
                type="button"
                onClick={handleRefreshGithub}
                disabled={syncingGithub}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-ink text-xs font-mono font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingGithub ? "animate-spin text-indigo-ink" : "text-ink-muted"}`} />
                <span>{syncingGithub ? "Syncing..." : `Sync @${githubProfile.username}`}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab("projects")}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-heading font-semibold shadow-[var(--gp-shadow-sm)] transition-colors cursor-pointer"
              >
                <FolderGit2 className="w-4 h-4" />
                <span>Connect GitHub</span>
              </button>
            )}

            <GpButton
              variant="secondary"
              size="sm"
              to="/app/roadmap"
            >
              View Tech Roadmap
            </GpButton>
          </div>
        </header>

        {/* 6 Workspace Pillar Tabs */}
        <nav className="gsap-reveal flex items-center gap-2 overflow-x-auto pb-2 font-sans text-xs no-scrollbar">
          {[
            { id: "overview", label: "Overview", icon: Layers },
            { id: "projects", label: "Projects & Repositories", icon: FolderGit2 },
            { id: "technologies", label: "Technology Profile", icon: Cpu },
            { id: "requirements", label: "Requirements & Evidence", icon: ShieldCheck },
            { id: "deployment", label: "Live Deployments", icon: Globe },
            { id: "learning", label: "Engineering Learning", icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium whitespace-nowrap transition-all border cursor-pointer ${
                  isActive
                    ? "bg-indigo-soft text-indigo-ink border-indigo-line shadow-[var(--gp-shadow-sm)]"
                    : "bg-surface hover:bg-surface-hover text-ink-muted hover:text-ink border-line hover:border-line-strong"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-indigo-ink" : "text-ink-subtle"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Quick Hero Banner */}
            <section className="gsap-reveal rounded-2xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] p-6 md:p-8 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <GpBadge theme="emerald" size="sm">
                      <Sparkles className="w-3 h-3" />
                      Project Readiness
                    </GpBadge>
                    <GpBadge theme="amber" size="sm">
                      15% Weight
                    </GpBadge>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl md:text-5xl font-heading font-bold font-mono text-ink tracking-tight">
                      {projectScore !== null ? projectScore : "Unassessed"}
                    </span>
                    {projectScore !== null && <span className="text-lg font-mono text-ink-subtle">/ 100</span>}

                    <div className="hidden sm:flex flex-col text-xs text-ink-muted pl-4 border-l border-line space-y-0.5 font-mono">
                      <div>
                        Target Bar: <span className="text-ink font-semibold">{targetScore !== null ? `${targetScore} / 100` : "N/A"}</span>
                      </div>
                      <div>
                        Status:{" "}
                        <span className={projectScore !== null && targetScore !== null && projectScore >= targetScore ? "text-emerald-ink font-semibold" : "text-coral-ink font-semibold"}>
                          {projectScore !== null && targetScore !== null
                            ? projectScore >= targetScore ? "Target Met" : `Gap: -${targetScore - projectScore} pts`
                            : "Unassessed"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-surface-2 border border-line rounded-xl p-4 max-w-xl text-xs text-ink-muted">
                    <Sparkles className="w-4 h-4 text-indigo-ink shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{devMentor.mentorTip}</p>
                  </div>
                </div>

                {/* Score vs Target Box */}
                <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-1 gap-3 bg-surface-2 border border-line p-4 rounded-xl shrink-0 text-xs">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6">
                    <span className="text-ink-muted text-[11px]">Portfolio Score</span>
                    <span className="font-mono font-bold text-ink">{projectScore !== null ? `${projectScore}%` : "Unassessed"}</span>
                  </div>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6 border-l lg:border-l-0 lg:border-t border-line pl-3 lg:pl-0 lg:pt-2">
                    <span className="text-ink-muted text-[11px]">Benchmark</span>
                    <span className="font-mono font-bold text-ink">{targetScore !== null ? `${targetScore}%` : "N/A"}</span>
                  </div>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-6 border-l lg:border-l-0 lg:border-t border-line pl-3 lg:pl-0 lg:pt-2">
                    <span className="text-ink-muted text-[11px]">Status</span>
                    <span className={`font-medium ${githubProfile ? "text-emerald-ink" : "text-ink-subtle"}`}>
                      {githubProfile ? "Verified Profile" : "Not Connected"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 pt-3 border-t border-line">
                <div className="flex justify-between text-[11px] font-mono text-ink-muted">
                  <span>Current: {projectScore !== null ? `${projectScore}%` : "Unassessed"}</span>
                  <span>Target Benchmark: {targetScore !== null ? `${targetScore}%` : "N/A"}</span>
                </div>
                <div className="relative w-full bg-surface-2 border border-line rounded-full h-2.5 overflow-hidden">
                  {targetScore !== null && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                      style={{ left: `${targetScore}%` }}
                      title={`Target Benchmark: ${targetScore}%`}
                    />
                  )}
                  <div
                    className="h-full rounded-full bg-indigo-accent transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, projectScore || 0))}%` }}
                  />
                </div>
              </div>
            </section>

            {/* 4 Bento Stat Cards */}
            <section className="gsap-reveal grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="p-5 rounded-xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] space-y-1.5">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider">Public Repos</span>
                  <span className="w-7 h-7 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
                    <FolderGit2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-heading font-bold font-mono text-ink">
                  {githubProfile?.publicReposCount || (githubProfile?.repositories ? githubProfile.repositories.length : 0)}
                </div>
                <p className="text-[11px] text-ink-muted">
                  {githubProfile?.originalReposCount || 0} original projects
                </p>
              </div>

              <div className="p-5 rounded-xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] space-y-1.5">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider">Total Stars</span>
                  <span className="w-7 h-7 rounded-lg bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                    <Star className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-heading font-bold font-mono text-ink">
                  {githubProfile?.totalStars || 0}
                </div>
                <p className="text-[11px] text-ink-muted">Across public repositories</p>
              </div>

              <div className="p-5 rounded-xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] space-y-1.5">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider">Downstream Forks</span>
                  <span className="w-7 h-7 rounded-lg bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink">
                    <GitFork className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-heading font-bold font-mono text-ink">
                  {githubProfile?.totalForks || 0}
                </div>
                <p className="text-[11px] text-ink-muted">Downstream repositories</p>
              </div>

              <div className="p-5 rounded-xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] space-y-1.5">
                <div className="flex items-center justify-between text-ink-subtle">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider">Top Tech Stack</span>
                  <span className="w-7 h-7 rounded-lg bg-blue-soft border border-blue-line flex items-center justify-center text-blue-ink">
                    <Code2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-heading font-bold text-ink truncate">
                  {githubProfile?.languages?.[0]?.languageName || "TypeScript"}
                </div>
                <p className="text-[11px] text-ink-muted">
                  {githubProfile?.languages?.length || 5} active languages
                </p>
              </div>
            </section>

            {/* Featured Projects Highlight */}
            <section className="gsap-reveal space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-ink fill-current" />
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                    Featured Repositories
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("projects")}
                  className="text-xs font-medium text-indigo-ink hover:underline flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>View all repositories</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {githubProfile?.topRepositories && githubProfile.topRepositories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {githubProfile.topRepositories.slice(0, 3).map((repo, idx) => (
                    <div
                      key={repo.githubId || idx}
                      className="bg-surface border border-line hover:border-line-strong shadow-[var(--gp-shadow-sm)] rounded-xl p-5 space-y-3 flex flex-col justify-between transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-heading font-semibold text-sm text-ink hover:text-indigo-ink truncate transition-colors"
                          >
                            {repo.name}
                          </a>
                          <span className="font-mono font-medium text-xs flex items-center gap-1 px-2 py-0.5 bg-amber-soft text-amber-ink rounded-md border border-amber-line shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            {repo.stars || 0}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                          {repo.description || "Production repository codebase."}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono pt-3 text-ink-muted border-t border-line">
                        <span>{repo.language || "TypeScript"}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRepoModal(repo)}
                            className="text-ink font-medium hover:bg-surface-hover px-2 py-1 rounded-md border border-line bg-surface-2 transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                          {repo.hasLiveDemo && repo.liveDemoUrl ? (
                            <a
                              href={repo.liveDemoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-ink font-medium hover:underline flex items-center gap-1"
                            >
                              <Globe className="w-3 h-3" />
                              <span>Live Demo</span>
                            </a>
                          ) : (
                            <a
                              href={repo.htmlUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-ink hover:underline font-medium flex items-center gap-1"
                            >
                              <span>Code</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-surface border border-dashed border-line-strong text-center space-y-3">
                  <FolderGit2 className="w-8 h-8 text-ink-muted mx-auto" />
                  <p className="text-xs text-ink-muted">
                    Connect your GitHub account to import and evaluate repositories.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("projects")}
                    className="px-5 py-2.5 bg-cta hover:bg-cta-hover text-cta-fg rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Connect GitHub
                  </button>
                </div>
              )}
            </section>

            {/* Quick Action Matrix Grid */}
            <section className="gsap-reveal grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                onClick={() => setActiveTab("technologies")}
                className="bg-surface border border-line hover:border-line-strong hover:bg-surface-hover rounded-xl p-5 space-y-3 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-amber-soft border border-amber-line text-amber-ink">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-heading font-semibold text-ink group-hover:text-indigo-ink transition-colors">
                      Technology Profile
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Compare verified technical proficiency against {userProfile?.targetJobRole || "Software Engineer"} benchmark requirements.
                </p>
              </div>

              <div
                onClick={() => setActiveTab("deployment")}
                className="bg-surface border border-line hover:border-line-strong hover:bg-surface-hover rounded-xl p-5 space-y-3 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink">
                      <Globe className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-heading font-semibold text-ink group-hover:text-indigo-ink transition-colors">
                      Live Deployments
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Test deployed project endpoints, check HTTP response codes, and verify latency.
                </p>
              </div>

              <div
                onClick={() => setActiveTab("learning")}
                className="bg-surface border border-line hover:border-line-strong hover:bg-surface-hover rounded-xl p-5 space-y-3 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-heading font-semibold text-ink group-hover:text-indigo-ink transition-colors">
                      Engineering Learning
                    </h4>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Curated learning tracks covering system design, containerization, caching, and CI/CD.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PROJECTS & REPOSITORIES */}
        {activeTab === "projects" && (
          <section className="gsap-reveal space-y-6">
            <GitHubConnectCard onProfileUpdate={() => fetchData()} />
          </section>
        )}

        {/* TAB 3: TECHNOLOGY PROFILE */}
        {activeTab === "technologies" && (
          <section className="gsap-reveal space-y-6">
            <div className="bg-surface border border-line rounded-2xl shadow-[var(--gp-shadow-sm)] p-6 md:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
                <div>
                  <div className="flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-indigo-ink" />
                    <h3 className="text-lg font-heading font-semibold text-ink">
                      Technology Proficiency
                    </h3>
                  </div>
                  <p className="text-xs text-ink-muted mt-1">
                    Evaluated technical proficiency against {userProfile?.targetJobRole || "Software Engineer"} requirements.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-ink-muted">Benchmark Bar:</span>
                  <GpBadge theme="amber" size="sm">
                    {userProfile?.targetCompany || "Tier-1 Tech"}
                  </GpBadge>
                </div>
              </div>

              {technologiesCategory?.items && technologiesCategory.items.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {technologiesCategory.items.map((skill) => {
                    const hasCurrent = skill.currentLevel !== null && skill.currentLevel !== undefined;
                    const gap = skill.gap;
                    const isAboveOrMeets = gap !== null && gap >= 0;

                    return (
                      <div
                        key={skill.id}
                        className="bg-surface-2 border border-line rounded-xl p-5 space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading font-semibold text-sm text-ink">{skill.name}</span>
                            <GpBadge
                              theme={skill.importance === "Required" ? "indigo" : "emerald"}
                              size="sm"
                            >
                              {skill.importance}
                            </GpBadge>
                          </div>

                          <div className="space-y-1.5 font-mono">
                            <div className="flex items-center justify-between text-xs text-ink-muted">
                              <span>
                                Level:{" "}
                                <strong className="text-ink font-semibold">
                                  {hasCurrent ? `${skill.currentLevel}/10` : "Unassessed"}
                                </strong>
                              </span>
                              <span>
                                Required: <strong className="text-ink font-semibold">{skill.requiredLevel}/10</strong>
                              </span>
                            </div>

                            <div className="w-full bg-surface border border-line rounded-full h-2 overflow-hidden relative">
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-ink z-10"
                                style={{ left: `${(skill.requiredLevel / 10) * 100}%` }}
                              />
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  hasCurrent ? (isAboveOrMeets ? "bg-indigo-accent" : "bg-amber-accent") : "bg-ink-subtle/30"
                                }`}
                                style={{ width: `${((skill.currentLevel || 0) / 10) * 100}%` }}
                              />
                            </div>
                          </div>

                          {skill.evidence && skill.evidence.length > 0 && (
                            <p className="text-xs text-ink-muted leading-relaxed font-sans pt-1">
                              {skill.evidence[0]}
                            </p>
                          )}
                        </div>

                        {skill.improvementSteps && skill.improvementSteps.length > 0 && (
                          <div className="text-xs text-ink-muted pt-3 border-t border-line font-sans">
                            <span className="text-indigo-ink font-mono font-semibold text-[10px] uppercase tracking-wider block mb-0.5">
                              Recommended Action
                            </span>
                            <p className="line-clamp-2">{skill.improvementSteps[0]}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-ink-muted font-mono">
                  Loading technology profile...
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 4: REQUIREMENTS & EVIDENCE */}
        {activeTab === "requirements" && (
          <section className="gsap-reveal space-y-6">
            <div className="bg-surface border border-line rounded-2xl shadow-[var(--gp-shadow-sm)] p-6 md:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-ink" />
                    <h3 className="text-lg font-heading font-semibold text-ink">
                      Requirements &amp; Evidence
                    </h3>
                  </div>
                  <p className="text-xs text-ink-muted mt-1">
                    Verified evidence from repositories, commit history, and coursework.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <GpBadge theme="emerald" size="sm">
                    Verified Evidence
                  </GpBadge>
                </div>
              </div>

              {projectsCategory?.items && projectsCategory.items.length > 0 ? (
                <div className="space-y-4">
                  {projectsCategory.items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-surface-2 border border-line rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h4 className="font-heading font-semibold text-sm text-ink">{item.name}</h4>
                        <div className="flex items-center gap-3 text-xs font-mono">
                          <span className="text-ink-muted">
                            Current:{" "}
                            <strong className="text-ink">
                              {item.currentLevel !== null ? `${item.currentLevel}/10` : "Pending"}
                            </strong>
                          </span>
                          <span className="text-ink-muted">
                            Required: <strong className="text-indigo-ink">{item.requiredLevel}/10</strong>
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                        <div className="space-y-1.5 bg-surface border border-line rounded-lg p-3.5">
                          <span className="text-[10px] uppercase font-mono font-semibold tracking-wider text-emerald-ink block">
                            Recorded Evidence
                          </span>
                          <ul className="space-y-1 text-ink-muted">
                            {item.evidence?.map((ev, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-emerald-ink shrink-0 mt-0.5" />
                                <span>{ev}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5 bg-surface border border-line rounded-lg p-3.5">
                          <span className="text-[10px] uppercase font-mono font-semibold tracking-wider text-indigo-ink block">
                            Recommended Actions
                          </span>
                          <ul className="space-y-1 text-ink-muted">
                            {item.improvementSteps?.map((step, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <ChevronRight className="w-3.5 h-3.5 text-indigo-ink shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-ink-muted font-mono">
                  Loading requirements...
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: LIVE DEPLOYMENTS */}
        {activeTab === "deployment" && (
          <section className="gsap-reveal space-y-6">
            {/* Live URL Tester Tool */}
            <div className="bg-surface border border-line rounded-2xl shadow-[var(--gp-shadow-sm)] p-6 md:p-8 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-ink" />
                  <h3 className="text-lg font-heading font-semibold text-ink">Live Deployment Health Probe</h3>
                </div>
                <p className="text-xs text-ink-muted max-w-xl">
                  Verify endpoint availability, SSL status, and response latency across deployed URLs.
                </p>
              </div>

              <form onSubmit={handleVerifyLiveUrl} className="flex flex-col sm:flex-row items-stretch gap-3 pt-2">
                <input
                  type="url"
                  value={testUrl}
                  onChange={(e) => setTestUrl(e.target.value)}
                  placeholder="https://your-project-demo.vercel.app"
                  className="flex-1 px-4 py-2.5 bg-surface-2 border border-line rounded-xl text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 font-mono transition-all"
                  required
                />
                <button
                  type="submit"
                  disabled={testingUrl || !testUrl.trim()}
                  className="px-6 py-2.5 bg-cta hover:bg-cta-hover disabled:opacity-50 text-cta-fg rounded-xl text-xs font-heading font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  {testingUrl ? "Probing..." : "Verify Endpoint"}
                </button>
              </form>

              {testResult && (
                <div
                  className={`p-4 rounded-xl border text-xs font-mono space-y-2 ${
                    testResult.isLive
                      ? "bg-emerald-soft border-emerald-line text-emerald-ink"
                      : "bg-coral-soft border-coral-line text-coral-ink"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1.5">
                      {testResult.isLive ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      {testResult.isLive ? "HTTP 200 OK — Endpoint Accessible" : "Unreachable / Host Failure"}
                    </span>
                    {testResult.responseTimeMs && (
                      <span className="font-bold">Latency: {testResult.responseTimeMs}ms</span>
                    )}
                  </div>
                  <p className="font-sans text-xs text-ink-muted">{testResult.message}</p>
                </div>
              )}
            </div>

            {/* Repositories with Live Demos List */}
            <div className="bg-surface border border-line rounded-2xl shadow-[var(--gp-shadow-sm)] p-6 md:p-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h4 className="text-xs uppercase font-mono font-semibold text-ink tracking-wider">
                  Detected Repository Deployments
                </h4>
                <GpBadge theme="amber" size="sm">
                  {githubProfile?.repositories?.filter((r) => r.hasLiveDemo).length || 0} Demos Detected
                </GpBadge>
              </div>

              {githubProfile?.repositories?.filter((r) => r.hasLiveDemo).length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {githubProfile.repositories
                    .filter((r) => r.hasLiveDemo)
                    .map((repo) => (
                      <div
                        key={repo.githubId}
                        className="bg-surface-2 border border-line rounded-xl p-5 space-y-3 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-heading font-semibold text-sm text-ink">{repo.name}</span>
                            <GpBadge theme="emerald" size="sm" dot>
                              Live
                            </GpBadge>
                          </div>
                          <p className="text-xs text-ink-muted mt-1 line-clamp-2">
                            {repo.description || "Production deployment."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-line text-xs font-mono">
                          <a
                            href={repo.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-ink hover:underline flex items-center gap-1 truncate mr-2"
                          >
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{repo.liveDemoUrl.replace(/^https?:\/\//, "")}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setTestUrl(repo.liveDemoUrl);
                              handleVerifyLiveUrl();
                            }}
                            className="text-xs text-ink hover:text-indigo-ink hover:underline shrink-0 cursor-pointer"
                          >
                            Test Probe
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-ink-muted font-mono space-y-2">
                  <Globe className="w-8 h-8 text-ink-subtle mx-auto" />
                  <p className="font-semibold text-ink">No repository descriptions contain live demo links yet.</p>
                  <p className="text-[11px] text-ink-subtle">
                    Include preview URLs in your repository homepage field or README to auto-detect.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 6: ENGINEERING LEARNING */}
        {activeTab === "learning" && (
          <section className="gsap-reveal space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-heading font-semibold uppercase tracking-wider text-ink">
                  Engineering System Tracks
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Curated modules for distributed systems, containerization, and infrastructure.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {DEV_LEARNING_TRACKS.map((track) => {
                const progressVal = getTrackProgress(track);
                const userTopics = new Set(completedTopics[track.id] || []);

                return (
                  <div
                    key={track.id}
                    className="bg-surface border border-line hover:border-line-strong shadow-[var(--gp-shadow-sm)] rounded-2xl p-6 space-y-4 flex flex-col justify-between transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <GpBadge theme="indigo" size="sm">
                          {track.category}
                        </GpBadge>
                        <span className="text-xs font-mono text-ink-subtle">{track.duration}</span>
                      </div>

                      <h4 className="text-sm font-heading font-semibold text-ink leading-snug">{track.title}</h4>
                      <p className="text-xs text-ink-muted leading-relaxed">{track.description}</p>

                      <div className="space-y-1.5 pt-1">
                        <div className="text-[10px] font-mono font-semibold uppercase text-ink-subtle tracking-wider">
                          Module Topics (Click to mark complete):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {track.topics.map((t, idx) => {
                            const isDone = userTopics.has(t);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleTopicCompletion(track.id, t)}
                                title={isDone ? "Mark topic incomplete" : "Mark topic complete"}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-medium border transition-colors flex items-center gap-1 cursor-pointer ${
                                  isDone
                                    ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                    : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                                }`}
                              >
                                {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                <span>{t}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3 border-t border-line">
                      <div className="flex justify-between text-xs font-mono text-ink-muted">
                        <span>Dynamic Progress</span>
                        <span className="text-indigo-ink font-semibold">{progressVal}%</span>
                      </div>
                      <div className="w-full bg-surface-2 border border-line rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-accent transition-all duration-300"
                          style={{ width: `${progressVal}%` }}
                        />
                      </div>
                      <Link
                        to={track.targetRoute || "/app/roadmap"}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-heading font-semibold transition-colors mt-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Start Track</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      </div>

      {/* Progressive Project Detail Modal */}
      {selectedRepoModal && (
        <div
          onClick={() => setSelectedRepoModal(null)}
          className="fixed inset-0 bg-overlay backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-line-strong rounded-2xl max-w-lg w-full shadow-[var(--gp-shadow-lg)] overflow-hidden text-ink animate-in zoom-in-95 duration-200"
          >
            {/* Modal Titlebar */}
            <div className="px-6 py-4 bg-surface-2 border-b border-line flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-indigo-ink" />
                  <h3 className="text-base font-heading font-semibold text-ink">
                    {selectedRepoModal.name}
                  </h3>
                  {selectedRepoModal.isFork && (
                    <GpBadge theme="amber" size="sm">
                      Fork
                    </GpBadge>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  {selectedRepoModal.description || "Production repository codebase."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRepoModal(null)}
                className="p-1.5 rounded-lg border border-line bg-surface hover:bg-coral-soft hover:border-coral-line hover:text-coral-ink text-ink-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Metrics Matrix */}
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs font-mono">
                <div className="p-3 bg-surface-2 rounded-xl border border-line">
                  <span className="text-[10px] text-ink-subtle block uppercase mb-0.5">Language</span>
                  <span className="text-sm font-semibold text-ink">{selectedRepoModal.language || "TypeScript"}</span>
                </div>
                <div className="p-3 bg-surface-2 rounded-xl border border-line">
                  <span className="text-[10px] text-ink-subtle block uppercase mb-0.5">Stars</span>
                  <span className="text-sm font-semibold text-ink">{selectedRepoModal.stars || 0}</span>
                </div>
                <div className="p-3 bg-surface-2 rounded-xl border border-line">
                  <span className="text-[10px] text-ink-subtle block uppercase mb-0.5">Forks</span>
                  <span className="text-sm font-semibold text-ink">{selectedRepoModal.forks || 0}</span>
                </div>
              </div>

              {/* Architecture Verdict */}
              <div className="p-4 bg-surface-2 border border-line rounded-xl space-y-1 text-xs">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-ink block">
                  Repository Assessment
                </span>
                <p className="text-ink-muted leading-relaxed text-xs">
                  {selectedRepoModal.isFork
                    ? "Open-source contribution and upstream repository fork."
                    : (selectedRepoModal.stars > 5 || selectedRepoModal.hasLiveDemo)
                    ? "Production project with verified architectural complexity."
                    : "Application repository. Add a live deployment URL to demonstrate availability."}
                </p>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
                {selectedRepoModal.hasLiveDemo && selectedRepoModal.liveDemoUrl && (
                  <a
                    href={selectedRepoModal.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Open Live Demo</span>
                  </a>
                )}
                <a
                  href={selectedRepoModal.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-ink text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>View on GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
