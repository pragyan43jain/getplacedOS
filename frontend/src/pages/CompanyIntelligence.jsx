import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  Building2,
  Search,
  Clock,
  ExternalLink,
  Brain,
  Code2,
  Award,
  Cpu,
  Layers,
  ArrowRight,
  ChevronRight,
  Globe,
  Zap,
  TrendingUp,
  DollarSign,
  Sparkles,
  CheckCircle2,
  Briefcase,
  Compass,
  AlertTriangle,
  RotateCcw,
  GraduationCap,
} from "lucide-react";
import { PY_API_URL } from "@/config/api";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import GpToggle from "@/components/gp/GpToggle";
import CompanyLogo from "@/components/common/CompanyLogo";
import { CURATED_COMPANIES } from "@/data/curatedCompanies";

function FrequencyBadge({ value }) {
  const map = {
    "Very High": { bg: "bg-coral-soft", text: "text-coral-ink", border: "border-coral-line" },
    High: { bg: "bg-amber-soft", text: "text-amber-ink", border: "border-amber-line" },
    Medium: { bg: "bg-emerald-soft", text: "text-emerald-ink", border: "border-emerald-line" },
  };
  const s = map[value] || { bg: "bg-surface-2", text: "text-ink-muted", border: "border-line" };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider border ${s.bg} ${s.text} ${s.border}`}
    >
      {value}
    </span>
  );
}

export default function CompanyIntelligence() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCompany = searchParams.get("company") || "Google";

  const [searchQuery, setSearchQuery] = useState(initialCompany);
  const [companyIntel, setCompanyIntel] = useState(null);
  const [_featuredCompanies, setFeaturedCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  const containerRef = useRef(null);
  const contentRef = useRef(null);

  const fetchFeaturedCompanies = useCallback(async () => {
    try {
      const res = await axios.get(`${PY_API_URL}/api/company/featured`);
      if (res.data?.companies) setFeaturedCompanies(res.data.companies);
    } catch (e) {
      console.warn("Could not fetch featured companies:", e);
      setFeaturedCompanies([]);
    }
  }, []);

  const fetchCompanyIntelligence = useCallback(async (companyName) => {
    if (!companyName?.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${PY_API_URL}/api/company/intelligence`, {
        params: { company: companyName.trim() },
      });
      setCompanyIntel(res.data);
      setSearchQuery(res.data.name || companyName);
      setSearchParams({ company: companyName.trim() }, { replace: true });
    } catch (e) {
      console.error("Failed to load company intelligence:", e);
      setError(
        e.response?.data?.detail ||
        e.response?.data?.message ||
        e.message ||
        `Could not retrieve dossier for "${companyName}". Please verify the company name or check your network connection.`
      );
      setCompanyIntel(null);
    } finally {
      setLoading(false);
    }
  }, [setSearchParams]);

  useEffect(() => {
    fetchCompanyIntelligence(initialCompany);
    fetchFeaturedCompanies();
  }, [initialCompany, fetchCompanyIntelligence, fetchFeaturedCompanies]);

  useGSAP(() => {
    if (contentRef.current && companyIntel) {
      gsap.fromTo(
        contentRef.current.querySelectorAll(".bento-item"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }
      );
    }
  }, [companyIntel, activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) fetchCompanyIntelligence(searchQuery.trim());
  };

  const tabs = [
    { id: "all",      label: "Full Dossier",       icon: Layers  },
    { id: "rounds",   label: "Interview Rounds",    icon: Clock   },
    { id: "patterns", label: "DSA Matrix",          icon: Code2   },
    { id: "culture",  label: "Values & Behaviour",  icon: Award   },
    { id: "stack",    label: "Tech Stack",           icon: Cpu    },
  ];

  return (
    <main
      ref={containerRef}
      className="min-h-screen bg-canvas text-ink overflow-x-hidden w-full font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* ── Top Header Bar ── */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-line">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-muted">
                Company Intelligence
              </div>
              <h2 className="text-base font-heading font-bold text-ink">
                Engineering Hiring Dossiers
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GpButton
              variant="secondary"
              size="sm"
              icon={false}
              onClick={() => navigate(`/app/interview?company=${encodeURIComponent(companyIntel?.name || searchQuery || "Google")}`)}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                <Brain className="w-4 h-4" /> Mock Interview
              </span>
            </GpButton>
            <GpButton
              variant="indigo"
              size="sm"
              icon={false}
              onClick={() => navigate("/app/coding")}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                <Code2 className="w-4 h-4" /> Coding Arena
              </span>
            </GpButton>
          </div>
        </header>

        {/* ── Sub-nav Quick Links ── */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {[
            { to: "/app/interview", label: "AI Mock Interview", icon: Brain, active: false },
            { to: "/app/hr-prep", label: "HR & Leadership Prep", icon: Award, active: false },
            { to: "/app/company-intel", label: "Company Intelligence", icon: Building2, active: true },
            { to: "/app/can-i-apply", label: "Can I Apply?", icon: Sparkles, active: false },
            { to: "/app/jobs", label: "Job Recommendations", icon: Briefcase, active: false },
          ].map((navItem) => {
            const NavIcon = navItem.icon;
            return (
              <Link
                key={navItem.to}
                to={navItem.to}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium font-sans transition-colors flex items-center gap-2 border ${
                  navItem.active
                    ? "bg-cta text-cta-fg border-transparent font-semibold"
                    : "bg-surface text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                }`}
              >
                <NavIcon className="w-3.5 h-3.5" />
                <span>{navItem.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* ── Hero Search Section ── */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <GpBadge theme="indigo" size="sm">
              Verified Hiring Intelligence
            </GpBadge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-ink tracking-tight leading-[1.1]">
              Technical Hiring Intelligence &amp; Evaluation Standards
            </h1>
            <p className="text-sm sm:text-base text-ink-muted font-sans leading-relaxed">
              Engineering dossiers covering algorithmic pattern frequency, system design expectations, culture evaluation, and production tech stacks.
            </p>
          </div>

          {/* Search Card */}
          <GpCard
            theme="surface"
            shadow="lg"
            className="p-4 sm:p-5"
          >
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search company — Google, Stripe, Uber, Microsoft, Notion, Amazon..."
                  className="w-full bg-surface-2 text-ink placeholder:text-ink-subtle border border-line rounded-lg pl-10 pr-4 py-2 text-sm font-sans font-medium focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors"
                />
              </div>
              <GpButton
                type="submit"
                variant="stacked"
                size="md"
                disabled={loading}
                icon={false}
                className="w-full sm:w-auto shrink-0"
              >
                <span className="flex items-center justify-center gap-2 font-semibold">
                  {loading ? "Loading..." : "View Dossier"} <ArrowRight className="w-4 h-4" />
                </span>
              </GpButton>
            </form>

            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-line">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-muted mr-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-ink" /> 20 Calibrated Companies:
              </span>
              {CURATED_COMPANIES.map((comp) => {
                const isSelected =
                  companyIntel?.slug === comp.slug ||
                  companyIntel?.name?.toLowerCase() === comp.name.toLowerCase();
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => fetchCompanyIntelligence(comp.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium font-sans transition-colors border cursor-pointer ${
                      isSelected
                        ? "bg-cta text-cta-fg border-transparent font-semibold"
                        : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                    }`}
                  >
                    <CompanyLogo company={comp.name} size="xs" bordered={false} className="bg-transparent" />
                    <span>{comp.name}</span>
                  </button>
                );
              })}
            </div>
          </GpCard>
        </section>

        {/* ── Error Banner State ── */}
        {error && !loading && (
          <GpCard
            theme="coral"
            shadow="lg"
            className="p-6 sm:p-8 space-y-4"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface border border-coral-line flex items-center justify-center text-coral-ink shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-heading font-semibold text-base text-ink">
                    Company Intelligence Restricted to Curated Whitelist
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {error}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <GpButton
                  variant="stacked"
                  size="sm"
                  icon={false}
                  onClick={() => fetchCompanyIntelligence("Google")}
                  className="w-full sm:w-auto"
                >
                  <span className="flex items-center justify-center gap-1.5 font-semibold">
                    <RotateCcw className="w-3.5 h-3.5" /> Reset to Google
                  </span>
                </GpButton>
              </div>
            </div>

            <div className="pt-3 border-t border-coral-line space-y-2">
              <span className="font-mono font-semibold text-xs text-ink-muted block">
                Select one of the 20 supported premier technology companies:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {CURATED_COMPANIES.map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => fetchCompanyIntelligence(comp.name)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface hover:bg-surface-hover text-ink text-xs font-medium border border-line transition-colors cursor-pointer"
                  >
                    <CompanyLogo company={comp.name} size="xs" bordered={false} className="bg-transparent" />
                    <span>{comp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </GpCard>
        )}

        {/* ── Dossier Content ── */}
        {companyIntel && !loading && (
          <section ref={contentRef} className="space-y-6">
            {/* Company Banner Bento Card */}
            <GpCard
              theme="surface"
              shadow="lg"
              className="bento-item p-6 sm:p-8 space-y-6 overflow-hidden"
            >
              {/* Identity Row */}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-line">
                <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                  <CompanyLogo
                    company={companyIntel.name}
                    size="xl"
                    className="w-16 h-16 text-2xl"
                  />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
                        {companyIntel.name}
                      </h2>
                      <GpBadge theme="indigo">
                        {companyIntel.tier || "Tier-1 Tech"}
                      </GpBadge>
                      {(companyIntel.avg_package_lpa || companyIntel.avgPackageLpa) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-soft border border-amber-line text-xs font-mono font-semibold text-amber-ink">
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>Avg CTC: ₹{companyIntel.avg_package_lpa || companyIntel.avgPackageLpa} LPA</span>
                        </span>
                      )}
                      {(companyIntel.min_cgpa || companyIntel.minCgpa) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-soft border border-emerald-line text-xs font-mono font-semibold text-emerald-ink">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>Min CGPA: {companyIntel.min_cgpa || companyIntel.minCgpa}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
                      <span>{companyIntel.industry}</span>
                      <span>•</span>
                      <span>HQ: {companyIntel.headquarters || "Global"}</span>
                      <span>•</span>
                      <span>Founded {companyIntel.founded || "N/A"}</span>
                      {companyIntel.ctc_range && (
                        <>
                          <span>•</span>
                          <span className="text-ink font-semibold">CTC Range: {companyIntel.ctc_range}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <GpButton
                    variant="indigo"
                    size="sm"
                    icon={false}
                    onClick={() => navigate(`/app/interview?company=${encodeURIComponent(companyIntel.name || searchQuery)}`)}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Brain className="w-4 h-4" /> Start Mock Session
                    </span>
                  </GpButton>
                  <GpButton
                    variant="secondary"
                    size="sm"
                    icon={false}
                    onClick={() => navigate(`/app/hr-prep?company=${encodeURIComponent(companyIntel.name || searchQuery)}`)}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Award className="w-4 h-4" /> HR Prep
                    </span>
                  </GpButton>
                </div>
              </div>

              {/* 4 Snapshot Dossier Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    tab: "all",
                    icon: Globe,
                    headerStyle: "bg-amber-soft text-amber-ink border-amber-line",
                    label: "Scale & Market",
                    meta: companyIntel.founded || "Global",
                    title: companyIntel.industry || "Cloud & Web Scale",
                    body: "Flagship distributed systems and digital platforms at enterprise and consumer scale.",
                    cta: "Explore Dossier",
                  },
                  {
                    tab: "stack",
                    icon: Cpu,
                    headerStyle: "bg-emerald-soft text-emerald-ink border-emerald-line",
                    label: "Tech Architecture",
                    meta: "Production",
                    title: companyIntel.tech_stack?.languages?.slice(0, 3).join(", ") || "Go, Java, C++",
                    body: companyIntel.tech_stack?.frameworks?.slice(0, 3).join(" • ") || "Microservices, distributed caching, cloud infra.",
                    cta: "View Tech Stack",
                  },
                  {
                    tab: "culture",
                    icon: Award,
                    headerStyle: "bg-indigo-soft text-indigo-ink border-indigo-line",
                    label: "Culture & Values",
                    meta: "Hiring Bar",
                    title: "Leadership Principles",
                    body: "STAR evaluation on ownership, customer obsession, and engineering excellence.",
                    cta: "Behavioral Standards",
                  },
                  {
                    tab: "rounds",
                    icon: Clock,
                    headerStyle: "bg-blue-soft text-blue-ink border-blue-line",
                    label: "Hiring Process",
                    meta: `${companyIntel.interview_rounds?.length || 4} Rounds`,
                    title: "OA → Tech → System → HR",
                    body: "Optimal Big-O problem solving, clean modular design, and behavioural alignment.",
                    cta: "Interview Rounds",
                  },
                ].map((tile) => {
                  const TileIcon = tile.icon;
                  return (
                    <div
                      key={tile.tab}
                      onClick={() => setActiveTab(tile.tab)}
                      className="p-4 rounded-xl bg-surface-2 border border-line hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider border ${tile.headerStyle}`}
                          >
                            <TileIcon className="w-3 h-3" />
                            <span>{tile.label}</span>
                          </span>
                          <span className="text-[11px] font-mono text-ink-subtle">
                            {tile.meta}
                          </span>
                        </div>
                        <h3 className="font-heading font-semibold text-sm text-ink line-clamp-1">
                          {tile.title}
                        </h3>
                        <p className="text-xs text-ink-muted font-sans leading-relaxed line-clamp-2">
                          {tile.body}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-line flex items-center justify-between text-xs font-medium text-indigo-ink">
                        <span>{tile.cta}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Culture Thesis / Hiring Bar Callout */}
              {companyIntel.culture_summary && (
                <div className="p-4 rounded-xl bg-indigo-soft/50 border border-indigo-line flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-ink block mb-1">
                      Engineering &amp; Hiring Principles
                    </span>
                    <p className="text-xs sm:text-sm text-ink leading-relaxed font-sans">
                      {companyIntel.culture_summary}
                    </p>
                  </div>
                </div>
              )}

              {/* Tab Navigation Filter Strip */}
              <div className="flex items-center gap-2 pt-4 border-t border-line overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium font-sans transition-colors border shrink-0 cursor-pointer ${
                        isSelected
                          ? "bg-cta text-cta-fg border-transparent font-semibold"
                          : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                      }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </GpCard>

            {/* ── Bento Grid Detail Sections ── */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* 1. INTERVIEW ROUNDS */}
              {(activeTab === "all" || activeTab === "rounds") && companyIntel.interview_rounds && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 lg:col-span-8 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-line">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-soft border border-blue-line flex items-center justify-center text-blue-ink">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-base text-ink">
                          Interview Round Structure
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Format, focus areas, and passing criteria
                        </p>
                      </div>
                    </div>
                    <GpBadge theme="blue">
                      {companyIntel.interview_rounds.length} Stages
                    </GpBadge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {companyIntel.interview_rounds.map((round, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-surface-2 border border-line space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider bg-surface text-ink px-2.5 py-0.5 rounded-full border border-line">
                            Stage {round.round || idx + 1}
                          </span>
                          <span className="text-xs font-mono text-ink-muted flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {round.duration || "45–60 min"}
                          </span>
                        </div>
                        <h4 className="font-heading font-semibold text-sm text-ink">
                          {round.title}
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle block">
                              Format
                            </span>
                            <span className="font-medium text-ink">{round.format}</span>
                          </div>
                          <div>
                            <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-subtle block">
                              Focus Areas
                            </span>
                            <span className="text-ink-muted leading-relaxed">{round.focus}</span>
                          </div>
                          {round.passing_criteria && (
                            <div className="pt-2 border-t border-line">
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-ink block mb-1">
                                Passing Bar
                              </span>
                              <p className="text-[11px] font-medium text-ink leading-relaxed bg-emerald-soft/60 p-2.5 rounded-lg border border-emerald-line">
                                {round.passing_criteria}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-line">
                    <span className="text-xs font-mono text-ink-muted">
                      Target Bar: Optimal Big-O • Clean Modular Architecture
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/app/interview?company=${encodeURIComponent(companyIntel.name || searchQuery)}`)}
                      className="text-xs font-semibold text-indigo-ink hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Practice Interview Simulation</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </GpCard>
              )}

              {(activeTab === "rounds" && (!companyIntel.interview_rounds || companyIntel.interview_rounds.length === 0)) && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 p-8 text-center space-y-2"
                >
                  <Clock className="w-8 h-8 text-ink-subtle mx-auto" />
                  <h4 className="font-heading font-semibold text-sm text-ink">No specific interview rounds documented yet</h4>
                  <p className="text-xs text-ink-muted max-w-sm mx-auto">Interview stages for {companyIntel.name} will appear as verified data is calibrated.</p>
                </GpCard>
              )}

              {/* 2. BEHAVIORAL EVALUATION */}
              {(activeTab === "all" || activeTab === "culture") && companyIntel.behavioral_questions && companyIntel.behavioral_questions.length > 0 && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 lg:col-span-4 p-6 sm:p-8 flex flex-col space-y-6"
                >
                  <div className="flex items-center gap-3 pb-4 border-b border-line">
                    <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
                      <Brain className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-base text-ink">
                        Behavioral Evaluation
                      </h3>
                      <p className="text-xs text-ink-muted">
                        Scenario questions and STAR framing
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 flex-1">
                    {companyIntel.behavioral_questions.map((bq, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-surface-2 border border-line space-y-2"
                      >
                        <p className="text-xs font-medium text-ink leading-relaxed italic">
                          "{bq.question}"
                        </p>
                        <div className="pt-2 border-t border-line">
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-ink block mb-1">
                            Strategic Framing
                          </span>
                          <p className="text-[11px] text-ink-muted leading-relaxed">
                            {bq.strategy}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-line">
                    <GpButton
                      variant="stacked"
                      fullWidth
                      icon={false}
                      onClick={() => navigate(`/app/hr-prep?company=${encodeURIComponent(companyIntel.name || searchQuery)}`)}
                    >
                      <span className="font-semibold">
                        Practice Behavioral Questions
                      </span>
                    </GpButton>
                  </div>
                </GpCard>
              )}

              {/* 3. DSA PATTERN MATRIX */}
              {(activeTab === "all" || activeTab === "patterns") && companyIntel.dsa_patterns && companyIntel.dsa_patterns.length > 0 && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 lg:col-span-7 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-line">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                        <Code2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-base text-ink">
                          DSA Pattern Frequency
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Data structure &amp; algorithm patterns tested in rounds
                        </p>
                      </div>
                    </div>
                    <GpBadge theme="amber">
                      LeetCode Mapped
                    </GpBadge>
                  </div>

                  <div className="space-y-3.5">
                    {companyIntel.dsa_patterns.map((pat, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-surface-2 border border-line space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-heading font-semibold text-sm text-ink">
                            {pat.pattern}
                          </h4>
                          <FrequencyBadge value={pat.frequency} />
                        </div>
                        {pat.sample_problems?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {pat.sample_problems.map((prob, pIdx) => (
                              <Link
                                key={pIdx}
                                to={`/app/coding?tab=practice&search=${encodeURIComponent(prob)}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface border border-line text-xs font-mono font-medium text-ink hover:bg-surface-hover hover:border-line-strong transition-colors"
                              >
                                <span>{prob}</span>
                                <ExternalLink className="w-3 h-3 text-ink-subtle" />
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </GpCard>
              )}

              {(activeTab === "patterns" && (!companyIntel.dsa_patterns || companyIntel.dsa_patterns.length === 0)) && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 p-8 text-center space-y-2"
                >
                  <Code2 className="w-8 h-8 text-ink-subtle mx-auto" />
                  <h4 className="font-heading font-semibold text-sm text-ink">No DSA patterns indexed yet</h4>
                  <p className="text-xs text-ink-muted max-w-sm mx-auto">Specific algorithmic matrix for {companyIntel.name} is currently being mapped.</p>
                </GpCard>
              )}

              {/* 4. PRODUCTION TECH STACK */}
              {(activeTab === "all" || activeTab === "stack") && companyIntel.tech_stack && Object.keys(companyIntel.tech_stack).length > 0 && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 lg:col-span-5 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center gap-3 pb-4 border-b border-line">
                    <div className="w-10 h-10 rounded-xl bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-base text-ink">
                        Production Tech Stack
                      </h3>
                      <p className="text-xs text-ink-muted">
                        Primary languages, frameworks, and infrastructure
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {Object.entries(companyIntel.tech_stack).map(([category, items]) => (
                      <div
                        key={category}
                        className="p-3.5 rounded-xl bg-surface-2 border border-line space-y-2"
                      >
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted block">
                          {category.replace(/_/g, " ")}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(items) &&
                            items.map((tech, tIdx) => (
                              <span
                                key={tIdx}
                                className="px-2.5 py-0.5 rounded-md bg-surface border border-line text-xs font-mono font-medium text-ink"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </GpCard>
              )}

              {(activeTab === "stack" && (!companyIntel.tech_stack || Object.keys(companyIntel.tech_stack).length === 0)) && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 p-8 text-center space-y-2"
                >
                  <Cpu className="w-8 h-8 text-ink-subtle mx-auto" />
                  <h4 className="font-heading font-semibold text-sm text-ink">Tech stack under analysis</h4>
                  <p className="text-xs text-ink-muted max-w-sm mx-auto">Production frameworks and architectures for {companyIntel.name} are being indexed.</p>
                </GpCard>
              )}

              {/* 5. CORE VALUES & PREPARATION ROADMAP */}
              {(activeTab === "all" || activeTab === "culture") && (
                <GpCard
                  theme="surface"
                  shadow="default"
                  className="bento-item md:col-span-12 p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-line">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-base text-ink">
                          Core Values &amp; Preparation Milestones
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Principles evaluated during debrief and preparation milestones
                        </p>
                      </div>
                    </div>
                    <GpButton
                      variant="secondary"
                      size="sm"
                      icon={false}
                      onClick={() => navigate("/app/roadmap")}
                    >
                      <span className="flex items-center gap-1.5 font-semibold">
                        View Roadmap <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </GpButton>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Core Values */}
                    <div className="space-y-3">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                        Evaluated Values &amp; Principles
                      </span>
                      <div className="space-y-2.5">
                        {companyIntel.core_values?.length > 0 ? (
                          companyIntel.core_values.map((val, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-surface-2 border border-line flex items-start gap-3"
                            >
                              <div className="w-6 h-6 rounded-full bg-amber-soft border border-amber-line flex items-center justify-center font-mono font-bold text-xs text-amber-ink shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-xs font-medium text-ink leading-relaxed">
                                {val}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 rounded-xl bg-surface-2 border border-line text-xs text-ink-muted">
                            Core values and leadership principles being indexed.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Prep Roadmap */}
                    <div className="space-y-3">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                        Actionable Preparation Milestones
                      </span>
                      <div className="space-y-2.5">
                        {companyIntel.preparation_roadmap?.length > 0 ? (
                          companyIntel.preparation_roadmap.map((step, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-emerald-soft/50 border border-emerald-line flex items-start gap-3"
                            >
                              <div className="w-6 h-6 rounded-full bg-surface border border-emerald-line flex items-center justify-center font-mono font-bold text-xs text-emerald-ink shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-xs font-medium text-ink leading-relaxed">
                                {step}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 rounded-xl bg-emerald-soft/50 border border-emerald-line text-xs text-ink-muted">
                            Custom milestone preparation schedule being indexed.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recent Highlights */}
                  {companyIntel.recent_highlights?.length > 0 && (
                    <div className="pt-6 border-t border-line space-y-3">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted block">
                        Recent Engineering Initiatives
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        {companyIntel.recent_highlights.map((h, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-surface-2 border border-line text-xs text-ink leading-relaxed"
                          >
                            {h}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </GpCard>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
